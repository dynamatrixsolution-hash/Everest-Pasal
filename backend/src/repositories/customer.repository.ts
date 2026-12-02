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

  private formatActivitySummary(row: any): string {
    const meta =
      row.metadata_json && typeof row.metadata_json === 'object'
        ? row.metadata_json
        : typeof row.metadata_json === 'string'
        ? (() => {
            try {
              return JSON.parse(row.metadata_json);
            } catch {
              return {};
            }
          })()
        : {};

    if (typeof meta?.summary === 'string' && meta.summary.trim()) {
      return meta.summary.trim();
    }
    if (typeof meta?.message === 'string' && meta.message.trim()) {
      return meta.message.trim();
    }

    const typeLabel = String(row.activityType || 'ACTIVITY')
      .toLowerCase()
      .replace(/_/g, ' ');
    const refLabel = row.referenceType
      ? ` (${String(row.referenceType).toLowerCase().replace(/_/g, ' ')})`
      : '';
    return `${typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1)}${refLabel}`;
  }

  async recordActivityLog(data: {
    userId?: string;
    activityType: string;
    moduleCode: string;
    referenceType?: string;
    referenceId?: string;
    ipAddress?: string;
    metadata?: any;
  }): Promise<void> {
    await execute(
      `INSERT INTO ep_audit.tb_ep_audit_activity_activity_log (
        id, company_code, user_id, activity_type, module_code, reference_type,
        reference_id, ip_address, metadata_json, activity_at, active, publish
      ) VALUES (
        gen_random_uuid(), $1, $2::uuid, $3, $4, $5, $6::uuid, $7::inet, $8::jsonb, clock_timestamp(), true, false
      );`,
      [
        this.companyCode,
        data.userId || null,
        data.activityType,
        data.moduleCode,
        data.referenceType || null,
        data.referenceId || null,
        data.ipAddress || null,
        data.metadata ? JSON.stringify(data.metadata) : null,
      ]
    );
  }

  async getOverview(userId: string): Promise<{
    stats: {
      totalOrders: number;
      ordersThisMonth: number;
      completedOrders: number;
      pendingOrders: number;
      cancelledOrders: number;
      totalSpending: number;
      currency: string;
      wishlistCount: number;
      reviewsCount: number;
      averageRating: number;
    };
    recentOrders: Array<{
      id: string;
      orderNumber: string;
      placedAt: string;
      status: string;
      paymentStatus: string;
      grandTotal: number;
      primaryItemName: string | null;
      primaryImageUrl: string | null;
    }>;
    recentActivities: Array<{
      id: string;
      activityType: string;
      moduleCode: string;
      referenceType: string | null;
      referenceId: string | null;
      activityAt: string;
      summary: string;
    }>;
  } | null> {
    const profile = await this.ensureProfileByUserId(userId);
    if (!profile) return null;
    const customerId = profile.id;

    const [orderStatsRows, refundRows, prefs, reviewRows, recentOrderRows, activityRows] =
      await Promise.all([
        query<any>(
          `SELECT
             COUNT(*)::int AS total_orders,
             COUNT(*) FILTER (WHERE placed_at >= date_trunc('month', CURRENT_TIMESTAMP))::int AS orders_this_month,
             COUNT(*) FILTER (WHERE UPPER(order_status) IN ('DELIVERED', 'COMPLETED'))::int AS completed_orders,
             COUNT(*) FILTER (WHERE UPPER(order_status) IN ('CANCELLED', 'REFUNDED'))::int AS cancelled_orders,
             COUNT(*) FILTER (WHERE UPPER(order_status) NOT IN ('DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUNDED'))::int AS pending_orders,
             COALESCE(SUM(
               CASE
                 WHEN UPPER(order_status) NOT IN ('CANCELLED', 'REFUNDED')
                  AND UPPER(payment_status) NOT IN ('REFUNDED')
                  AND (
                    UPPER(order_status) IN ('DELIVERED', 'COMPLETED')
                    OR UPPER(payment_status) IN ('PAID', 'SUCCEEDED', 'SETTLED')
                  )
                 THEN grand_total
                 ELSE 0
               END
             ), 0)::numeric AS eligible_order_spending
           FROM ep_commerce.tb_ep_commerce_ord_order_master
           WHERE company_code = $1 AND customer_id = $2::uuid AND active = true;`,
          [this.companyCode, customerId]
        ),
        query<{ refunded_total: number }>(
          `SELECT COALESCE(SUM(r.amount), 0)::numeric AS refunded_total
           FROM ep_payment.tb_ep_payment_refund_refund_master r
           JOIN ep_commerce.tb_ep_commerce_ord_order_master o ON o.id = r.order_id
           WHERE o.company_code = $1 AND o.customer_id = $2::uuid AND o.active = true
             AND r.active = true AND UPPER(r.status) IN ('COMPLETED', 'SUCCEEDED', 'PROCESSED')
             AND UPPER(o.order_status) NOT IN ('CANCELLED', 'REFUNDED');`,
          [this.companyCode, customerId]
        ),
        this.getPreferences(userId),
        query<{ reviews_count: number; average_rating: number }>(
          `SELECT COUNT(*)::int AS reviews_count,
                  COALESCE(ROUND(AVG(rating)::numeric, 1), 0)::float AS average_rating
           FROM ep_catalog.tb_ep_catalog_review_product_review_master
           WHERE company_code = $1 AND customer_id = $2::uuid AND active = true;`,
          [this.companyCode, customerId]
        ),
        query<any>(
          `SELECT o.id,
                  o.order_no AS "orderNumber",
                  o.placed_at AS "placedAt",
                  o.order_status AS status,
                  o.payment_status AS "paymentStatus",
                  o.grand_total::numeric AS "grandTotal",
                  first_item.product_name_snapshot AS "primaryItemName",
                  first_item.media_url AS "primaryImageUrl"
           FROM ep_commerce.tb_ep_commerce_ord_order_master o
           LEFT JOIN LATERAL (
             SELECT oi.product_name_snapshot,
                    (SELECT m.media_url
                     FROM ep_catalog.tb_ep_catalog_media_product_media_detail m
                     WHERE m.product_id = oi.product_id AND m.active = true
                     ORDER BY m.is_primary DESC, m.sort_order ASC
                     LIMIT 1) AS media_url
             FROM ep_commerce.tb_ep_commerce_ord_order_item_detail oi
             WHERE oi.order_id = o.id AND oi.active = true
             ORDER BY oi.created_at ASC
             LIMIT 1
           ) first_item ON true
           WHERE o.company_code = $1 AND o.customer_id = $2::uuid AND o.active = true
           ORDER BY o.placed_at DESC
           LIMIT 5;`,
          [this.companyCode, customerId]
        ),
        query<any>(
          `SELECT id,
                  activity_type AS "activityType",
                  module_code AS "moduleCode",
                  reference_type AS "referenceType",
                  reference_id AS "referenceId",
                  activity_at AS "activityAt",
                  metadata_json
           FROM ep_audit.tb_ep_audit_activity_activity_log
           WHERE company_code = $1 AND user_id = $2::uuid AND active = true
           ORDER BY activity_at DESC
           LIMIT 10;`,
          [this.companyCode, userId]
        ),
      ]);

    const orderStats = orderStatsRows[0] || {};
    const eligibleSpending = Number(orderStats.eligible_order_spending || 0);
    const refundedTotal = Number(refundRows[0]?.refunded_total || 0);
    const totalSpending = Math.max(0, Math.round((eligibleSpending - refundedTotal) * 100) / 100);

    const wishlistCount = Array.isArray(prefs?.wishlist) ? prefs.wishlist.length : 0;
    const revStats = reviewRows[0] || { reviews_count: 0, average_rating: 0 };

    return {
      stats: {
        totalOrders: Number(orderStats.total_orders || 0),
        ordersThisMonth: Number(orderStats.orders_this_month || 0),
        completedOrders: Number(orderStats.completed_orders || 0),
        pendingOrders: Number(orderStats.pending_orders || 0),
        cancelledOrders: Number(orderStats.cancelled_orders || 0),
        totalSpending,
        currency: 'NPR',
        wishlistCount,
        reviewsCount: Number(revStats.reviews_count || 0),
        averageRating: Number(revStats.average_rating || 0),
      },
      recentOrders: recentOrderRows.map((row) => ({
        id: row.id,
        orderNumber: row.orderNumber,
        placedAt: row.placedAt,
        status: row.status,
        paymentStatus: row.paymentStatus,
        grandTotal: Number(row.grandTotal || 0),
        primaryItemName: row.primaryItemName || null,
        primaryImageUrl: row.primaryImageUrl || null,
      })),
      recentActivities: activityRows.map((row) => ({
        id: row.id,
        activityType: row.activityType,
        moduleCode: row.moduleCode,
        referenceType: row.referenceType || null,
        referenceId: row.referenceId || null,
        activityAt: row.activityAt,
        summary: this.formatActivitySummary(row),
      })),
    };
  }

  async getReviewsByUserId(userId: string): Promise<any[]> {
    const profile = await this.ensureProfileByUserId(userId);
    if (!profile?.id) return [];

    const rows = await query<any>(
      `SELECT r.id,
              r.product_id AS "productId",
              r.order_item_id AS "orderItemId",
              r.rating::int AS rating,
              r.review_title AS "reviewTitle",
              r.review_text AS "reviewText",
              r.moderation_status AS "moderationStatus",
              r.publish,
              r.created_at AS "createdAt",
              r.updated_at AS "updatedAt",
              p.product_name AS "productName",
              (SELECT m.media_url
               FROM ep_catalog.tb_ep_catalog_media_product_media_detail m
               WHERE m.product_id = r.product_id AND m.active = true
               ORDER BY m.is_primary DESC, m.sort_order ASC
               LIMIT 1) AS "productImage",
              o.order_no AS "orderNumber",
              o.placed_at AS "orderDate",
              img.setting_value AS "imagesJson"
       FROM ep_catalog.tb_ep_catalog_review_product_review_master r
       JOIN ep_catalog.tb_ep_catalog_prd_product_master p ON p.id = r.product_id
       LEFT JOIN ep_commerce.tb_ep_commerce_ord_order_item_detail oi ON oi.id = r.order_item_id
       LEFT JOIN ep_commerce.tb_ep_commerce_ord_order_master o ON o.id = oi.order_id
       LEFT JOIN ep_system.tb_ep_system_company_setting_master img
         ON img.company_code = r.company_code
        AND img.setting_group = 'REVIEW_IMAGES'
        AND img.setting_key = r.id::text
        AND img.active = true
       WHERE r.company_code = $1
         AND r.customer_id = $2::uuid
         AND r.active = true
       ORDER BY r.created_at DESC;`,
      [this.companyCode, profile.id]
    );

    return rows.map((row) => {
      let images: Array<{ url: string; publicId?: string }> = [];
      if (row.imagesJson) {
        try {
          const parsed = JSON.parse(row.imagesJson);
          if (Array.isArray(parsed)) images = parsed;
        } catch {
          images = [];
        }
      }
      return {
        id: row.id,
        productId: row.productId,
        orderItemId: row.orderItemId || null,
        productName: row.productName || 'Product',
        productImage: row.productImage || '/images/cat_smartwatch.jpg',
        orderNumber: row.orderNumber || null,
        orderDate: row.orderDate || row.createdAt,
        rating: Number(row.rating || 0),
        reviewTitle: row.reviewTitle || '',
        reviewText: row.reviewText || '',
        moderationStatus: row.moderationStatus || 'PENDING',
        isModerationPending: String(row.moderationStatus || '').toUpperCase() !== 'APPROVED',
        images,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt || row.createdAt,
      };
    });
  }

  async updateReviewById(
    userId: string,
    reviewId: string,
    patch: {
      rating?: number;
      reviewTitle?: string | null;
      reviewText?: string;
      images?: Array<{ url: string; publicId?: string }>;
    }
  ): Promise<any> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(reviewId || ''))) {
      const err: any = new Error('Invalid review identifier.');
      err.statusCode = 400;
      throw err;
    }

    const profile = await this.ensureProfileByUserId(userId);
    if (!profile?.id) {
      const err: any = new Error('Customer profile not found.');
      err.statusCode = 404;
      throw err;
    }

    const existing = await query<any>(
      `SELECT id, customer_id, rating, review_title, review_text, moderation_status
       FROM ep_catalog.tb_ep_catalog_review_product_review_master
       WHERE company_code = $1 AND id = $2::uuid AND active = true
       LIMIT 1;`,
      [this.companyCode, reviewId]
    );

    if (!existing[0]) {
      const err: any = new Error('Review not found.');
      err.statusCode = 404;
      throw err;
    }

    if (existing[0].customer_id !== profile.id) {
      const err: any = new Error('You do not have permission to edit this review.');
      err.statusCode = 403;
      throw err;
    }

    const nextRating =
      patch.rating !== undefined ? Number(patch.rating) : Number(existing[0].rating);
    if (!Number.isInteger(nextRating) || nextRating < 1 || nextRating > 5) {
      const err: any = new Error('Rating must be a whole number between 1 and 5.');
      err.statusCode = 400;
      throw err;
    }

    const nextText =
      patch.reviewText !== undefined
        ? String(patch.reviewText).trim()
        : String(existing[0].review_text || '').trim();
    if (!nextText || nextText.length < 3) {
      const err: any = new Error('Review description must be at least 3 characters.');
      err.statusCode = 400;
      throw err;
    }
    if (nextText.length > 2000) {
      const err: any = new Error('Review description cannot exceed 2000 characters.');
      err.statusCode = 400;
      throw err;
    }

    const nextTitle =
      patch.reviewTitle !== undefined
        ? String(patch.reviewTitle || '').trim().slice(0, 180) || null
        : existing[0].review_title;

    // Respect moderation workflow: edited reviews require re-moderation instead of bypassing approval
    const nextModerationStatus = 'PENDING';

    await execute(
      `UPDATE ep_catalog.tb_ep_catalog_review_product_review_master
       SET rating = $3,
           review_title = $4,
           review_text = $5,
           moderation_status = $6,
           publish = false,
           updated_at = clock_timestamp(),
           updated_by = $7::uuid
       WHERE company_code = $1 AND id = $2::uuid;`,
      [this.companyCode, reviewId, nextRating, nextTitle, nextText, nextModerationStatus, userId]
    );

    if (Array.isArray(patch.images)) {
      const sanitizedImages = patch.images
        .filter((img) => img && typeof img.url === 'string' && img.url.trim().length > 0)
        .slice(0, 5)
        .map((img) => ({
          url: String(img.url).trim(),
          ...(img.publicId ? { publicId: String(img.publicId).trim() } : {}),
        }));

      await execute(
        `INSERT INTO ep_system.tb_ep_system_company_setting_master (
          id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
        ) VALUES (
          gen_random_uuid(), $1, 'REVIEW_IMAGES', $2, $3, 'JSON', false, true, false
        )
        ON CONFLICT (company_code, setting_group, setting_key)
        DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = clock_timestamp(), active = true;`,
        [this.companyCode, reviewId, JSON.stringify(sanitizedImages)]
      );
    }

    try {
      await this.recordActivityLog({
        userId,
        activityType: 'REVIEW_UPDATED',
        moduleCode: 'CATALOG',
        referenceType: 'REVIEW',
        referenceId: reviewId,
        metadata: {
          rating: nextRating,
          summary: `Updated product review (${nextRating}★)`,
        },
      });
    } catch {
      // non-fatal audit log
    }

    const all = await this.getReviewsByUserId(userId);
    return all.find((r) => r.id === reviewId) || null;
  }
}
