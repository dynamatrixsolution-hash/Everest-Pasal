// ==============================================================================
// EVEREST PASAL - CUSTOMER REPOSITORY (ep_customer + persistent preferences)
// ==============================================================================

import { query, execute } from '../db.js';

export class CustomerRepository {
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
  }

  async ensureProfileByUserId(userId: string): Promise<any | null> {
    const existing = await query<any>(
      `SELECT c.*, u.email, u.mobile_no, u.display_name
       FROM ep_customer.tb_ep_customer_profile_customer_master c
       JOIN ep_identity.tb_ep_identity_user_user_master u ON u.id = c.user_id
       WHERE c.company_code = $1 AND c.user_id = $2::uuid AND c.active = true
       LIMIT 1;`,
      [this.companyCode, userId]
    );
    if (existing[0]) return existing[0];

    const userRows = await query<any>(
      `SELECT id, email, mobile_no, display_name
       FROM ep_identity.tb_ep_identity_user_user_master
       WHERE company_code = $1 AND id = $2::uuid AND active = true
       LIMIT 1;`,
      [this.companyCode, userId]
    );
    if (!userRows[0]) return null;
    const u = userRows[0];
    const parts = String(u.display_name || 'Customer').trim().split(/\s+/);
    const firstName = parts[0] || 'Customer';
    const lastName = parts.slice(1).join(' ') || null;
    const customerCode = `CUST_${Date.now().toString().slice(-8)}`;

    const inserted = await query<any>(
      `INSERT INTO ep_customer.tb_ep_customer_profile_customer_master (
        id, company_code, customer_code, user_id, first_name, last_name, active, publish
      ) VALUES (
        gen_random_uuid(), $1, $2, $3::uuid, $4, $5, true, false
      ) RETURNING *;`,
      [this.companyCode, customerCode, userId, firstName, lastName]
    );
    return inserted[0]
      ? { ...inserted[0], email: u.email, mobile_no: u.mobile_no, display_name: u.display_name }
      : null;
  }

  async getProfileByUserId(userId: string): Promise<any | null> {
    const profile = await this.ensureProfileByUserId(userId);
    if (!profile) return null;

    const prefs = await this.getPreferences(userId);
    const dobRaw = prefs.dateOfBirth || (profile.date_of_birth ? new Date(profile.date_of_birth).toISOString().slice(0, 10) : '');
    const normalizedDob = /^\d{4}-\d{2}-\d{2}/.test(String(dobRaw)) ? String(dobRaw).slice(0, 10) : dobRaw;
    return {
      ...profile,
      avatarUrl: prefs.avatarUrl || '',
      avatarPublicId: prefs.avatarPublicId || '',
      fullName: profile.display_name || `${profile.first_name || ''} ${profile.last_name || ''}`.trim(),
      phone: profile.mobile_no || '',
      occupation: prefs.occupation || '',
      age: prefs.age || '',
      nationality: prefs.nationality || '',
      address: prefs.address || '',
      dateOfBirth: normalizedDob || '',
    };
  }

  async updateProfile(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      fullName?: string;
      phone?: string;
      email?: string;
      gender?: string;
      dateOfBirth?: Date | string;
      occupation?: string;
      age?: string;
      nationality?: string;
      address?: string;
      avatarUrl?: string;
      avatarPublicId?: string;
    }
  ): Promise<any> {
    let firstName = data.firstName;
    let lastName = data.lastName;
    if (data.fullName && !firstName) {
      const parts = String(data.fullName).trim().split(/\s+/);
      firstName = parts[0] || undefined;
      lastName = parts.slice(1).join(' ') || undefined;
    }

    const parsedDateStr = data.dateOfBirth ? String(data.dateOfBirth).trim() : '';
    const validSqlDate = /^\d{4}-\d{2}-\d{2}$/.test(parsedDateStr) ? parsedDateStr : null;

    const rows = await query(
      `UPDATE ep_customer.tb_ep_customer_profile_customer_master
       SET first_name = COALESCE($3, first_name),
           last_name = COALESCE($4, last_name),
           gender = COALESCE($5, gender),
           date_of_birth = COALESCE($6::date, date_of_birth),
           updated_at = clock_timestamp()
       WHERE company_code = $1 AND user_id = $2::uuid AND active = true
       RETURNING *;`,
      [
        this.companyCode,
        userId,
        firstName || null,
        lastName || null,
        data.gender || null,
        validSqlDate,
      ]
    );

    if (data.email !== undefined) {
      const normalizedEmail = String(data.email).trim().toLowerCase();
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new Error('Please provide a valid email address');
      }
      const existing = await query<{ id: string }>(
        `SELECT id FROM ep_identity.tb_ep_identity_user_user_master
         WHERE company_code = $1 AND LOWER(email) = LOWER($2) AND id <> $3::uuid
         LIMIT 1;`,
        [this.companyCode, normalizedEmail, userId]
      );
      if (existing.length > 0) {
        throw new Error('This email address is already registered to another account');
      }
      await execute(
        `UPDATE ep_identity.tb_ep_identity_user_user_master
         SET email = $3,
             updated_at = clock_timestamp()
         WHERE company_code = $1 AND id = $2::uuid;`,
        [this.companyCode, userId, normalizedEmail]
      );
    }

    if (data.fullName || data.phone) {
      await execute(
        `UPDATE ep_identity.tb_ep_identity_user_user_master
         SET display_name = COALESCE($3, display_name),
             mobile_no = COALESCE($4, mobile_no),
             updated_at = clock_timestamp()
         WHERE company_code = $1 AND id = $2::uuid;`,
        [this.companyCode, userId, data.fullName || null, data.phone || null]
      ).catch(() => {});
    }

    const prefPatch: Record<string, any> = {};
    if (data.avatarUrl !== undefined) prefPatch.avatarUrl = data.avatarUrl;
    if (data.avatarPublicId !== undefined) prefPatch.avatarPublicId = data.avatarPublicId;
    if (data.occupation !== undefined) prefPatch.occupation = data.occupation;
    if (data.age !== undefined) prefPatch.age = data.age;
    if (data.nationality !== undefined) prefPatch.nationality = data.nationality;
    if (data.address !== undefined) prefPatch.address = data.address;
    if (data.dateOfBirth !== undefined) prefPatch.dateOfBirth = parsedDateStr;

    if (Object.keys(prefPatch).length > 0) {
      await this.updatePreferences(userId, prefPatch);
    }

    const updatedProfile = (await this.getProfileByUserId(userId)) || rows[0] || null;

    // If the user saved a delivery address inside Edit Profile, ensure they have a real saved address record
    if (data.address && String(data.address).trim() && updatedProfile?.id) {
      const existingAddrs = await this.getAddresses(updatedProfile.id);
      const cleanAddr = String(data.address).trim();
      if (existingAddrs.length === 0) {
        await this.createAddress(updatedProfile.id, {
          addressType: 'HOME',
          recipientName: updatedProfile.fullName || 'Customer',
          phoneNo: updatedProfile.phone || '9800000000',
          addressLine1: cleanAddr,
          city: 'Kathmandu',
          isDefault: true,
        }).catch(() => {});
      }
    }

    return updatedProfile;
  }

  async getPreferences(userId: string): Promise<any> {
    const rows = await query<{ setting_value: string }>(
      `SELECT setting_value FROM ep_system.tb_ep_system_company_setting_master
       WHERE company_code = $1 AND setting_group = 'CUSTOMER_PREFS' AND setting_key = $2 AND active = true
       LIMIT 1;`,
      [this.companyCode, `user_${userId}`]
    ).catch(() => []);
    if (!rows[0]?.setting_value) {
      return {
        avatarUrl: '',
        avatarPublicId: '',
        wishlist: [],
        savedPayments: [],
        notificationSettings: {
          orderUpdates: true,
          promotions: true,
          securityAlerts: true,
          smsNotifications: true,
        },
        reviews: [],
      };
    }
    try {
      return JSON.parse(rows[0].setting_value);
    } catch {
      return { wishlist: [], savedPayments: [], notificationSettings: {}, reviews: [] };
    }
  }

  async updatePreferences(userId: string, patch: Record<string, any>): Promise<any> {
    const current = await this.getPreferences(userId);
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    await execute(
      `INSERT INTO ep_system.tb_ep_system_company_setting_master (
        id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
      ) VALUES (
        gen_random_uuid(), $1, 'CUSTOMER_PREFS', $2, $3, 'JSON', false, true, false
      )
      ON CONFLICT (company_code, setting_group, setting_key)
      DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = clock_timestamp(), active = true;`,
      [this.companyCode, `user_${userId}`, JSON.stringify(next)]
    );
    return next;
  }

  async getAddresses(customerId: string): Promise<any[]> {
    return await query(
      `SELECT * FROM ep_customer.tb_ep_customer_address_address_detail 
       WHERE company_code = $1 AND customer_id = $2::uuid AND active = true 
       ORDER BY is_default DESC, created_at DESC;`,
      [this.companyCode, customerId]
    );
  }

  async createAddress(customerId: string, address: {
    addressType?: string;
    recipientName: string;
    recipientPhone?: string;
    phoneNo?: string;
    addressLine1: string;
    addressLine2?: string;
    cityCode?: string;
    city?: string;
    postalCode?: string;
    latitude?: number;
    longitude?: number;
    isDefault?: boolean;
  }): Promise<any> {
    if (address.isDefault) {
      await execute(
        `UPDATE ep_customer.tb_ep_customer_address_address_detail 
         SET is_default = false 
         WHERE company_code = $1 AND customer_id = $2::uuid;`,
        [this.companyCode, customerId]
      );
    }

    const rows = await query(
      `INSERT INTO ep_customer.tb_ep_customer_address_address_detail (
        id, company_code, customer_id, address_type, recipient_name, recipient_phone,
        address_line1, address_line2, city_code, postal_code, latitude, longitude,
        is_default, active, publish
      ) VALUES (
        gen_random_uuid(), $1, $2::uuid, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, true, false
      ) RETURNING *;`,
      [
        this.companyCode,
        customerId,
        address.addressType || 'SHIPPING',
        address.recipientName,
        address.recipientPhone || address.phoneNo || '9800000000',
        address.addressLine1,
        address.addressLine2 || null,
        address.cityCode || address.city || 'KTM',
        address.postalCode || null,
        address.latitude || null,
        address.longitude || null,
        address.isDefault ?? false,
      ]
    );
    return rows[0];
  }

  async updateAddress(
    customerId: string,
    addressId: string,
    address: {
      addressType?: string;
      recipientName?: string;
      recipientPhone?: string;
      phoneNo?: string;
      addressLine1?: string;
      addressLine2?: string;
      cityCode?: string;
      city?: string;
      stateProvince?: string;
      postalCode?: string;
      isDefault?: boolean;
    }
  ): Promise<any | null> {
    if (address.isDefault) {
      await execute(
        `UPDATE ep_customer.tb_ep_customer_address_address_detail
         SET is_default = false
         WHERE company_code = $1 AND customer_id = $2::uuid;`,
        [this.companyCode, customerId]
      );
    }

    const rows = await query(
      `UPDATE ep_customer.tb_ep_customer_address_address_detail
       SET recipient_name = COALESCE($4, recipient_name),
           recipient_phone = COALESCE($5, recipient_phone),
           address_line1 = COALESCE($6, address_line1),
           address_line2 = COALESCE($7, address_line2),
           city_code = COALESCE($8, city_code),
           postal_code = COALESCE($9, postal_code),
           is_default = COALESCE($10, is_default),
           updated_at = clock_timestamp()
       WHERE company_code = $1 AND customer_id = $2::uuid AND id = $3::uuid AND active = true
       RETURNING *;`,
      [
        this.companyCode,
        customerId,
        addressId,
        address.recipientName || null,
        address.recipientPhone || address.phoneNo || null,
        address.addressLine1 || null,
        address.addressLine2 || address.stateProvince || null,
        address.cityCode || address.city || null,
        address.postalCode || null,
        address.isDefault ?? null,
      ]
    );
    return rows[0] || null;
  }

  async deleteAddress(customerId: string, addressId: string): Promise<void> {
    await execute(
      `UPDATE ep_customer.tb_ep_customer_address_address_detail 
       SET active = false, updated_at = clock_timestamp() 
       WHERE company_code = $1 AND customer_id = $2::uuid AND id = $3::uuid;`,
      [this.companyCode, customerId, addressId]
    );
  }

  async logProductView(customerId: string, productId: string): Promise<void> {
    await execute(
      `INSERT INTO ep_customer.tb_ep_customer_recent_product_view_log (
        id, company_code, customer_id, product_id, viewed_at, active, publish
      ) VALUES (
        gen_random_uuid(), $1, $2::uuid, $3::uuid, clock_timestamp(), true, false
      );`,
      [this.companyCode, customerId, productId]
    );
  }

  async getRecentProductViews(customerId: string, limit: number = 10): Promise<any[]> {
    return await query(
      `SELECT v.*, p.product_name, p.product_code 
       FROM ep_customer.tb_ep_customer_recent_product_view_log v
       JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = v.product_id
       WHERE v.company_code = $1 AND v.customer_id = $2::uuid AND v.active = true
       ORDER BY v.viewed_at DESC 
       LIMIT $3;`,
      [this.companyCode, customerId, limit]
    );
  }
}
