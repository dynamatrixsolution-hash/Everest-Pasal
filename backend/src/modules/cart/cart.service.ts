// ==============================================================================
// EVEREST PASAL - CART SERVICE
// Direct integration with ep_commerce schema in PostgreSQL 18
// ==============================================================================

import { CartRepository } from '../../repositories/cart.repository.js';
import { CustomerRepository } from '../../repositories/customer.repository.js';
import { query } from '../../db.js';

export class CartService {
  private cartRepo: CartRepository;
  private customerRepo: CustomerRepository;
  private companyCode: string;

  constructor(cartRepo?: CartRepository, companyCode: string = 'EP_NEPAL') {
    this.companyCode = companyCode;
    this.cartRepo = cartRepo || new CartRepository(companyCode);
    this.customerRepo = new CustomerRepository(companyCode);
  }

  private async getOrCreateCustomerId(userId: string): Promise<string> {
    const profile = await this.customerRepo.ensureProfileByUserId(userId);
    if (!profile?.id) {
      throw new Error('Customer account not found.');
    }
    return profile.id;
  }

  public async getOrCreateActiveBasket(accountId: string): Promise<any> {
    const customerId = await this.getOrCreateCustomerId(accountId);
    const cart = await this.cartRepo.getOrCreateCart(customerId);

    // Map items to standard format expected by frontend & PROJECT.md §2
    const mappedItems = (cart.items || []).map((item: any) => ({
      id: item.id,
      offerId: item.listing_variant_id,
      productId: item.product_id,
      categoryId: item.category_id || null,
      merchantId: item.merchant_id,
      merchantName: item.merchant_name || item.store_name || 'Everest Direct',
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.price) || 0,
      totalPrice: (Number(item.price) || 0) * (Number(item.quantity) || 1),
      productName: item.product_name || 'Everest Item',
      sku: item.seller_sku,
      imageUrl: item.image_url || '/images/cat_smartwatch.jpg',
      stockAvailable: Number(item.stock_available ?? 50),
      offer: {
        id: item.listing_variant_id,
        title: item.product_name || 'Everest Item',
        price: Number(item.price) || 0,
        sku: item.seller_sku,
        product: {
          id: item.product_id,
          name: item.product_name || 'Everest Item',
          categoryId: item.category_id || null,
          media: item.image_url ? [{ url: item.image_url }] : [],
        },
        organization: {
          id: item.merchant_id,
          legalName: item.legal_name || item.merchant_name || 'Everest Direct',
          tradeName: item.store_name || item.merchant_name || 'Everest Direct',
        },
      },
    }));

    const totalAmount = mappedItems.reduce((acc: number, it: any) => acc + it.totalPrice, 0);
    const totalCount = mappedItems.reduce((acc: number, it: any) => acc + it.quantity, 0);

    return {
      id: cart.id,
      customerId: cart.customer_id,
      items: mappedItems,
      subtotal: totalAmount,
      total: totalAmount,
      currency: cart.currency_code || 'NPR',
      itemCount: totalCount,
      totalItems: totalCount,
    };
  }

  public async addItem(accountId: string, offerId: string, quantity: number): Promise<any> {
    const customerId = await this.getOrCreateCustomerId(accountId);

    // Resolve offerId (listing_variant_id, variant_id, or product_id) to listing_variant_id
    let listingVariantId: string | null = null;
    const lvRows = await query<any>(
      `SELECT id FROM ep_merchant.tb_ep_merchant_prd_listing_variant_master 
       WHERE company_code = 'EP_NEPAL' AND (id = $1::uuid OR variant_id = $1::uuid) AND active = true LIMIT 1;`,
      [offerId]
    );
    if (lvRows[0]) {
      listingVariantId = lvRows[0].id;
    } else {
      const prdLv = await query<any>(
        `SELECT lv.id 
         FROM ep_merchant.tb_ep_merchant_prd_listing_variant_master lv
         LEFT JOIN ep_catalog.tb_ep_catalog_prd_product_variant_master v ON v.id = lv.variant_id
         LEFT JOIN ep_merchant.tb_ep_merchant_prd_listing_master l ON l.id = lv.listing_id
         WHERE lv.company_code = 'EP_NEPAL' AND (v.product_id = $1::uuid OR l.product_id = $1::uuid) AND lv.active = true LIMIT 1;`,
        [offerId]
      );
      if (prdLv[0]) {
        listingVariantId = prdLv[0].id;
      } else {
        // Auto-provision default listing variant if product exists in catalog master without one
        const prodRows = await query<any>(
          `SELECT id, product_code, product_name FROM ep_catalog.tb_ep_catalog_prd_product_master WHERE company_code = 'EP_NEPAL' AND id = $1::uuid AND active = true LIMIT 1;`,
          [offerId]
        );
        const prod = prodRows[0];
        if (!prod) {
          throw new Error('Product offer not found or inactive.');
        }

        let varRows = await query<any>(
          `SELECT id FROM ep_catalog.tb_ep_catalog_prd_product_variant_master WHERE company_code = 'EP_NEPAL' AND product_id = $1::uuid AND active = true LIMIT 1;`,
          [prod.id]
        );
        if (!varRows[0]) {
          varRows = await query<any>(
            `INSERT INTO ep_catalog.tb_ep_catalog_prd_product_variant_master (id, company_code, product_id, variant_code, variant_name, active, publish)
             VALUES (gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2, $3, true, true) RETURNING id;`,
            [prod.id, `${prod.product_code}_V1`, `${prod.product_name} Standard`]
          );
        }

        let listRows = await query<any>(
          `SELECT id FROM ep_merchant.tb_ep_merchant_prd_listing_master WHERE company_code = 'EP_NEPAL' AND product_id = $1::uuid AND active = true LIMIT 1;`,
          [prod.id]
        );
        if (!listRows[0]) {
          const mch = await query<any>(`SELECT id FROM ep_merchant.tb_ep_merchant_vendor_merchant_master WHERE company_code = 'EP_NEPAL' LIMIT 1;`);
          const str = await query<any>(`SELECT id FROM ep_merchant.tb_ep_merchant_store_store_master WHERE company_code = 'EP_NEPAL' LIMIT 1;`);
          if (mch[0] && str[0]) {
            listRows = await query<any>(
              `INSERT INTO ep_merchant.tb_ep_merchant_prd_listing_master (id, company_code, merchant_id, store_id, product_id, listing_code, approval_status, active, publish)
               VALUES (gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3::uuid, $4, 'APPROVED', true, true) RETURNING id;`,
              [mch[0].id, str[0].id, prod.id, `LST_${prod.product_code}`]
            );
          }
        }

        if (varRows[0] && listRows[0]) {
          const createdLv = await query<any>(
            `INSERT INTO ep_merchant.tb_ep_merchant_prd_listing_variant_master (id, company_code, listing_id, variant_id, seller_sku, condition_code, active, publish)
             VALUES (gen_random_uuid(), 'EP_NEPAL', $1::uuid, $2::uuid, $3, 'NEW', true, true) RETURNING id;`,
            [listRows[0].id, varRows[0].id, prod.product_code]
          );
          listingVariantId = createdLv[0]?.id || null;
        }
      }
    }

    if (!listingVariantId) {
      throw new Error('Could not resolve a purchasable variant for this product.');
    }

    const cart = await this.cartRepo.getOrCreateCart(customerId);
    await this.cartRepo.addItem(cart.id, listingVariantId, quantity);
    return this.getOrCreateActiveBasket(accountId);
  }

  public async updateItemQuantity(accountId: string, itemId: string, quantity: number): Promise<any> {
    const customerId = await this.getOrCreateCustomerId(accountId);
    const cart = await this.cartRepo.getOrCreateCart(customerId);
    const updated = await this.cartRepo.updateItemQuantity(itemId, quantity, cart.id);
    if (!updated) {
      throw new Error('Cart item not found.');
    }
    return this.getOrCreateActiveBasket(accountId);
  }

  public async removeItem(accountId: string, itemId: string): Promise<any> {
    const customerId = await this.getOrCreateCustomerId(accountId);
    const cart = await this.cartRepo.getOrCreateCart(customerId);
    const removed = await this.cartRepo.removeItem(itemId, cart.id);
    if (!removed) {
      throw new Error('Cart item not found.');
    }
    return this.getOrCreateActiveBasket(accountId);
  }

  public async clearCart(accountId: string): Promise<void> {
    const customerId = await this.getOrCreateCustomerId(accountId);
    const cart = await this.cartRepo.getOrCreateCart(customerId);
    await this.cartRepo.clearCart(cart.id);
  }
}

export const cartService = new CartService();
