// ==============================================================================
// EVEREST PASAL - ORDER & FULFILLMENT SERVICE
// Direct integration with ep_commerce schema in PostgreSQL 18
// ==============================================================================

import { OrderRepository } from '../../repositories/order.repository.js';
import { CartRepository } from '../../repositories/cart.repository.js';
import { CustomerRepository } from '../../repositories/customer.repository.js';
import { CommsRepository } from '../../repositories/comms.repository.js';
import { OrderDomainError } from './order.errors.js';

export class OrderService {
  private orderRepo: OrderRepository;
  private cartRepo: CartRepository;
  private customerRepo: CustomerRepository;
  private commsRepo: CommsRepository;
  private companyCode: string;

  constructor(companyCode: string = 'EP_NEPAL', orderRepo?: OrderRepository, cartRepo?: CartRepository) {
    this.companyCode = companyCode;
    this.orderRepo = orderRepo || new OrderRepository(companyCode);
    this.cartRepo = cartRepo || new CartRepository(companyCode);
    this.customerRepo = new CustomerRepository(companyCode);
    this.commsRepo = new CommsRepository(companyCode);
  }

  private async ensureCustomerId(accountId: string): Promise<{ customerId: string; firstName: string }> {
    const profile = await this.customerRepo.ensureProfileByUserId(accountId);
    if (!profile?.id) {
      throw new OrderDomainError('CUSTOMER_NOT_FOUND', 'Customer account profile not found.', 404);
    }
    return {
      customerId: profile.id,
      firstName: profile.first_name || profile.display_name || 'Everest Customer',
    };
  }

  private mapOrderDto(o: any): any {
    const cust = o.customerProfile;
    const fullName = cust
      ? cust.display_name || `${cust.first_name || ''} ${cust.last_name || ''}`.trim()
      : o.address?.recipient_name || 'Everest Customer';

    return {
      id: o.id,
      orderNumber: o.order_no,
      placedAt: o.placed_at,
      createdAt: o.placed_at,
      status: o.order_status,
      orderStatus: o.order_status,
      paymentStatus: o.payment_status,
      paymentMethod: o.payment?.provider_code || 'COD',
      fulfillmentStatus: o.fulfillment_status,
      currency: o.currency_code || 'NPR',
      subtotalAmount: Number(o.subtotal_amount || 0),
      discountAmount: Number(o.discount_amount || 0),
      shippingAmount: Number(o.shipping_amount || 0),
      taxAmount: Number(o.tax_amount || 0),
      grandTotal: Number(o.grand_total || 0),
      couponCode: o.couponCode || null,
      cancellationReason: o.cancellation?.reason_text || null,
      cancelledAt: o.cancellation?.approved_at || o.cancellation?.created_at || null,
      refundStatus: o.refund?.status || null,
      refundAmount: o.refund ? Number(o.refund.amount || 0) : null,
      customer: cust
        ? {
            id: cust.customer_id,
            userId: cust.user_id,
            fullName,
            email: cust.email || null,
            phone: cust.mobile_no || null,
          }
        : null,
      address: o.address
        ? {
            addressType: o.address.address_type || 'SHIPPING',
            recipientName: o.address.recipient_name,
            recipientPhone: o.address.recipient_phone,
            addressLine1: o.address.address_line1,
            addressLine2: o.address.address_line2 || null,
            cityName: o.address.city_name,
            provinceName: o.address.province_name || null,
            postalCode: o.address.postal_code || null,
            countryCode: o.address.country_code || 'NPL',
          }
        : null,
      vendorOrders: (o.vendorOrders || []).map((vo: any) => ({
        id: vo.id,
        merchantId: vo.merchant_id,
        merchantName: vo.merchant_name || vo.store_name || 'Everest Direct',
        storeName: vo.store_name || vo.merchant_name || 'Everest Direct',
        panVatNo: vo.merchant_tax_no || null,
        merchantOrderNumber: vo.merchant_order_no,
        status: vo.status,
        subtotalAmount: Number(vo.subtotal_amount || 0),
        discountAmount: Number(vo.discount_amount || 0),
        taxAmount: Number(vo.tax_amount || 0),
        totalAmount: Number(vo.total_amount || 0),
      })),
      items: (o.items || []).map((it: any) => ({
        id: it.id,
        merchantOrderId: it.merchant_order_id,
        merchantId: it.merchant_id,
        merchantName: it.merchant_name || 'Everest Direct',
        productId: it.product_id,
        variantId: it.variant_id,
        listingVariantId: it.listing_variant_id,
        productName: it.product_name_snapshot,
        sku: it.sku_snapshot,
        imageUrl: it.image_url || null,
        quantity: Number(it.quantity || 0),
        unitPrice: Number(it.unit_price || 0),
        discountAmount: Number(it.discount_amount || 0),
        taxAmount: Number(it.tax_amount || 0),
        lineTotal: Number(it.line_total || 0),
      })),
      payment: o.payment
        ? {
            paymentIntentNo: o.payment.payment_intent_no,
            providerCode: o.payment.provider_code,
            providerName: o.payment.provider_name,
            status: o.payment.intent_status,
            transactionId: o.payment.transaction_id || null,
            providerTxnId: o.payment.provider_transaction_id || null,
            amount: Number(o.payment.amount || 0),
          }
        : null,
    };
  }

  public async checkout(
    accountId: string,
    idempotencyKey: string,
    options: any
  ): Promise<any> {
    const { customerId, firstName } = await this.ensureCustomerId(accountId);

    const cart = await this.cartRepo.getOrCreateCart(customerId);
    if (!cart.items || cart.items.length === 0) {
      throw new OrderDomainError('EMPTY_CART', 'Your shopping cart is empty.', 400);
    }

    const paymentMethod = String(options.paymentGateway || options.paymentMethod || 'COD')
      .trim()
      .toUpperCase();

    const result = await this.orderRepo.createOrderFromCart({
      customerId,
      actorUserId: accountId,
      cartId: cart.id,
      idempotencyKey,
      addressId: options.addressId || options.shippingAddressId,
      newAddress: options.newAddress,
      recipientName: options.recipientName || firstName,
      recipientPhone: options.recipientPhone,
      addressLine1: options.addressLine1,
      addressLine2: options.addressLine2,
      cityName: options.cityName,
      provinceName: options.provinceName,
      postalCode: options.postalCode,
      paymentMethod,
      couponCode: options.couponCode,
      selectedItemIds: options.selectedItemIds,
      notes: options.notes,
    });

    if (!result.replayed) {
      // Soft-deactivate ONLY checked-out cart items after transaction commits
      await this.orderRepo.deactivateCartItems(cart.id, result.checkedOutCartItemIds);

      // Post-commit notification (best effort, never inside transaction)
      try {
        await this.commsRepo.createNotification({
          notificationType: 'IN_APP',
          title: `Order Placed: ${result.order.order_no}`,
          body: `Your order ${result.order.order_no} for NPR ${Number(result.order.grand_total).toLocaleString()} has been received (${result.order.order_status}).`,
          referenceType: 'ORDER',
          referenceId: result.order.id,
          recipients: [{ userId: accountId, communicationType: 'IN_APP' }],
        });
      } catch (err) {
        console.warn('[OrderService] Post-commit order notification failed:', (err as any)?.message);
      }

      // Post-commit audit activity log
      try {
        await this.customerRepo.recordActivityLog({
          userId: accountId,
          activityType: 'ORDER_PLACED',
          moduleCode: 'COMMERCE',
          referenceType: 'ORDER',
          referenceId: result.order.id,
          metadata: {
            orderNumber: result.order.order_no,
            grandTotal: Number(result.order.grand_total),
            paymentMethod,
            summary: `Placed order ${result.order.order_no} (NPR ${Number(result.order.grand_total).toLocaleString()})`,
          },
        });
      } catch (err) {
        console.warn('[OrderService] Post-commit audit log failed:', (err as any)?.message);
      }
    }

    const dto = this.mapOrderDto(result.order);
    Object.defineProperty(dto, '_replayed', {
      value: result.replayed,
      enumerable: false,
      configurable: true,
    });
    return dto;
  }

  public async getCustomerOrders(accountId: string): Promise<any[]> {
    const { customerId } = await this.ensureCustomerId(accountId);
    const orders = await this.orderRepo.getCustomerOrders(customerId);
    return orders.map((o) => this.mapOrderDto(o));
  }

  public async getOrderById(orderId: string, accountId?: string): Promise<any | null> {
    let customerId: string | undefined;
    if (accountId) {
      const resolved = await this.ensureCustomerId(accountId);
      customerId = resolved.customerId;
    }

    const order = await this.orderRepo.getOrderById(orderId, customerId);
    if (!order) return null;
    return this.mapOrderDto(order);
  }

  public async getVendorFulfillmentUnits(orgId: string, status?: string): Promise<any[]> {
    return this.orderRepo.getVendorFulfillmentUnits(orgId, status);
  }

  public async updateFulfillmentUnitStatus(
    unitId: string,
    orgId: string,
    status: string,
    details?: any,
    actorId?: string
  ): Promise<any> {
    return this.orderRepo.updateVendorFulfillmentStatus(unitId, orgId, status);
  }

  public async getAdminOrders(params: any): Promise<any> {
    return this.orderRepo.getAdminOrders(params);
  }

  public async cancelOrder(
    orderId: string,
    accountId: string,
    reason: string,
    isStaff: boolean = false,
    reasonCode: string = 'CUSTOMER_REQUEST'
  ): Promise<any> {
    let customerId: string | undefined;
    if (!isStaff) {
      const resolved = await this.ensureCustomerId(accountId);
      customerId = resolved.customerId;
    }

    const { order, customerUserId } = await this.orderRepo.cancelOrder(
      orderId,
      customerId,
      accountId,
      reason,
      reasonCode,
      isStaff
    );

    const mapped = this.mapOrderDto(order);
    const notifyUserId = customerUserId || accountId;

    // Post-commit cancellation notification
    try {
      await this.commsRepo.createNotification({
        notificationType: 'IN_APP',
        title: `Order Cancelled: ${mapped.orderNumber}`,
        body: `Order ${mapped.orderNumber} has been cancelled.${mapped.refundStatus ? ` Refund status: ${mapped.refundStatus}.` : ''}`,
        referenceType: 'CANCELLATION',
        referenceId: mapped.id,
        recipients: [{ userId: notifyUserId, communicationType: 'IN_APP' }],
      });
    } catch (err) {
      console.warn('[OrderService] Post-commit cancel notification failed:', (err as any)?.message);
    }

    // Post-commit audit activity log
    try {
      await this.customerRepo.recordActivityLog({
        userId: accountId,
        activityType: 'ORDER_CANCELLED',
        moduleCode: 'COMMERCE',
        referenceType: 'ORDER',
        referenceId: mapped.id,
        metadata: {
          orderNumber: mapped.orderNumber,
          reason: mapped.cancellationReason,
          summary: `Cancelled order ${mapped.orderNumber}`,
        },
      });
    } catch (err) {
      console.warn('[OrderService] Post-commit cancel audit log failed:', (err as any)?.message);
    }

    return mapped;
  }
}

export const orderService = new OrderService();
