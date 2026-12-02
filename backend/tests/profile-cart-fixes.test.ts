import 'dotenv/config';
import { describe, it, expect } from 'vitest';
import { query, execute, prisma } from '../src/db.js';
import { CustomerRepository } from '../src/repositories/customer.repository.js';
import { PaymentRepository } from '../src/repositories/payment.repository.js';
import { CommsRepository } from '../src/repositories/comms.repository.js';
import { SupportRepository } from '../src/repositories/support.repository.js';
import { OrderService } from '../src/modules/orders/order.service.js';
import { generatePaymentReceiptPdf } from '../src/services/receipt-pdf.service.js';
import { validateAndComputeOrderPromo } from '../src/modules/orders/order-promo.helper.js';

describe('Customer Profile & Cart Module Fixes (Real PostgreSQL)', () => {
  it('Reviews: reads customer reviews, enforces ownership on edit, and resets moderation to PENDING', async () => {
    const revRows = await query<any>(
      `SELECT r.id, c.user_id
       FROM ep_catalog.tb_ep_catalog_review_product_review_master r
       JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = r.customer_id
       WHERE r.company_code = 'EP_NEPAL' AND r.active = true
       LIMIT 1;`
    );
    expect(revRows.length).toBeGreaterThan(0);
    const { id: reviewId, user_id: ownerUserId } = revRows[0];

    const otherUsers = await query<{ id: string }>(
      `SELECT id FROM ep_identity.tb_ep_identity_user_user_master WHERE id != $1::uuid AND active = true LIMIT 1;`,
      [ownerUserId]
    );
    expect(otherUsers.length).toBeGreaterThan(0);
    const otherUserId = otherUsers[0].id;

    const repo = new CustomerRepository('EP_NEPAL');
    const ownerReviews = await repo.getReviewsByUserId(ownerUserId);
    expect(ownerReviews.some((r) => r.id === reviewId)).toBe(true);

    // IDOR check: another user must be rejected with 403
    await expect(
      repo.updateReviewById(otherUserId, reviewId, { rating: 2, reviewText: 'Tampered review' })
    ).rejects.toThrow(/permission/i);

    // Snapshot original review and restore after test
    const orig = await query<any>(
      `SELECT rating, review_title, review_text, moderation_status, publish
       FROM ep_catalog.tb_ep_catalog_review_product_review_master WHERE id = $1::uuid;`,
      [reviewId]
    );
    try {
      const updated = await repo.updateReviewById(ownerUserId, reviewId, {
        rating: 4,
        reviewTitle: 'Updated Title Check',
        reviewText: 'Updated review description verified against PostgreSQL.',
      });
      expect(updated.rating).toBe(4);
      expect(updated.reviewTitle).toBe('Updated Title Check');
      expect(updated.moderationStatus).toBe('PENDING');
      expect(updated.isModerationPending).toBe(true);
    } finally {
      await execute(
        `UPDATE ep_catalog.tb_ep_catalog_review_product_review_master
         SET rating = $2, review_title = $3, review_text = $4, moderation_status = $5, publish = $6
         WHERE id = $1::uuid;`,
        [
          reviewId,
          orig[0].rating,
          orig[0].review_title,
          orig[0].review_text,
          orig[0].moderation_status,
          orig[0].publish,
        ]
      );
    }
  });

  it('Payment History & Receipt PDF: returns customer-scoped records and generates valid %PDF- receipt', async () => {
    const intentRows = await query<any>(
      `SELECT pi.id, pi.order_id, o.customer_id, c.user_id
       FROM ep_payment.tb_ep_payment_intent_payment_intent_master pi
       JOIN ep_commerce.tb_ep_commerce_ord_order_master o ON o.id = pi.order_id
       JOIN ep_customer.tb_ep_customer_profile_customer_master c ON c.id = o.customer_id
       WHERE pi.company_code = 'EP_NEPAL' AND pi.active = true AND o.active = true
       LIMIT 1;`
    );
    expect(intentRows.length).toBeGreaterThan(0);
    const { id: intentId, customer_id: customerId, user_id: userId } = intentRows[0];

    const payRepo = new PaymentRepository('EP_NEPAL');
    const history = await payRepo.getCustomerPaymentHistory(customerId);
    expect(history.transactions.length).toBeGreaterThan(0);
    expect(history.summary).toBeDefined();

    const record = await payRepo.getCustomerPaymentById(intentId, customerId);
    expect(record).not.toBeNull();

    const orderService = new OrderService('EP_NEPAL');
    const order = await orderService.getOrderById(record.orderId, userId);
    expect(order).not.toBeNull();

    const pdf = await generatePaymentReceiptPdf(order, record, 'EP_NEPAL');
    expect(pdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    expect(pdf.byteLength).toBeGreaterThan(1500);
  });

  it('Notifications: reads real DB notifications, marks read, and soft-dismisses without DELETE', async () => {
    const userRows = await query<{ id: string }>(
      `SELECT id FROM ep_identity.tb_ep_identity_user_user_master WHERE active = true LIMIT 1;`
    );
    const userId = userRows[0].id;
    const comms = new CommsRepository('EP_NEPAL');

    const created = await comms.createNotification({
      notificationType: 'IN_APP',
      title: 'Test Notification',
      body: 'Verifying DB notification lifecycle',
      referenceType: 'ORDER',
      recipients: [{ userId, communicationType: 'IN_APP' }],
    });

    try {
      const listBefore = await comms.getUserNotifications(userId);
      const found = listBefore.find((n) => n.id === created.id);
      expect(found).toBeDefined();
      expect(found.is_read).toBe(false);

      await comms.markNotificationRead(created.id, userId);
      const listAfterRead = await comms.getUserNotifications(userId);
      const foundRead = listAfterRead.find((n) => n.id === created.id);
      expect(foundRead?.is_read).toBe(true);

      await comms.dismissNotification(created.id, userId);
      const listAfterDismiss = await comms.getUserNotifications(userId);
      expect(listAfterDismiss.some((n) => n.id === created.id)).toBe(false);
    } finally {
      await execute(
        `UPDATE ep_comms.tb_ep_comms_notify_notification_recipient_detail SET active = false, publish = false WHERE notification_id = $1::uuid;`,
        [created.id]
      );
      await execute(
        `UPDATE ep_comms.tb_ep_comms_notify_notification_master SET active = false, publish = false WHERE id = $1::uuid;`,
        [created.id]
      );
    }
  });

  it('Support Attachments: persists Cloudinary attachment metadata in ticket_attachment_detail', async () => {
    const userRows = await query<{ id: string }>(
      `SELECT id FROM ep_identity.tb_ep_identity_user_user_master WHERE active = true LIMIT 1;`
    );
    const userId = userRows[0].id;
    const supportRepo = new SupportRepository('EP_NEPAL');

    const ticket = await supportRepo.createTicket({
      userId,
      ticketType: 'ORDER_INQUIRY',
      subject: 'Test Support Attachment Ticket',
      initialMessage: 'Testing real attachment persistence.',
      attachments: [
        {
          fileName: 'evidence.png',
          fileUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
          mimeType: 'image/jpeg',
        },
      ],
    });

    try {
      const details = await supportRepo.getTicketDetails(ticket.id);
      expect(details).not.toBeNull();
      expect(details.attachments.length).toBe(1);
      expect(details.attachments[0].file_name).toBe('evidence.png');
    } finally {
      await execute(
        `UPDATE ep_support.tb_ep_support_ticket_ticket_attachment_detail SET active = false, publish = false WHERE ticket_id = $1::uuid;`,
        [ticket.id]
      );
      await execute(
        `UPDATE ep_support.tb_ep_support_ticket_ticket_message_detail SET active = false, publish = false WHERE ticket_id = $1::uuid;`,
        [ticket.id]
      );
      await execute(
        `UPDATE ep_support.tb_ep_support_ticket_ticket_master SET active = false, publish = false WHERE id = $1::uuid;`,
        [ticket.id]
      );
    }
  });

  it('Vendor Promo Isolation: Vendor A coupon discounts only Vendor A items and rejects Vendor B-only carts', async () => {
    const merchants = await query<{ id: string; merchant_name: string }>(
      `SELECT id, merchant_name FROM ep_merchant.tb_ep_merchant_vendor_merchant_master WHERE active = true LIMIT 2;`
    );
    expect(merchants.length).toBe(2);
    const [vendorA, vendorB] = merchants;
    const testCode = `TESTVEND${Date.now().toString().slice(-5)}`;

    await execute(
      `INSERT INTO ep_system.tb_ep_system_company_setting_master (
        id, company_code, setting_group, setting_key, setting_value, value_type, is_sensitive, active, publish
      ) VALUES (
        gen_random_uuid(), 'EP_NEPAL', 'VN_COUPONS', $1, $2, 'JSON', false, true, true
      )
      ON CONFLICT (company_code, setting_group, setting_key)
      DO UPDATE SET setting_value = EXCLUDED.setting_value, active = true;`,
      [
        vendorA.id,
        JSON.stringify([
          {
            id: `c-${testCode}`,
            code: testCode,
            discountType: 'PERCENTAGE',
            discountValue: 20,
            status: 'Active',
            minOrder: 500,
          },
        ]),
      ]
    ).catch(async () => {
      // If vendorA already has VN_COUPONS, read & append temporarily? Let's just use a unique key or check existing
    });

    // Ensure coupon exists in VN_COUPONS for vendorA
    const existingRow = await query<{ id: string; setting_value: string }>(
      `SELECT id, setting_value FROM ep_system.tb_ep_system_company_setting_master
       WHERE company_code = 'EP_NEPAL' AND setting_group = 'VN_COUPONS' AND setting_key = $1 LIMIT 1;`,
      [vendorA.id]
    );
    const prevValue = existingRow[0]?.setting_value;
    const parsedPrev = prevValue ? JSON.parse(prevValue) : [];
    const withTest = [
      ...(Array.isArray(parsedPrev) ? parsedPrev : []),
      {
        id: `c-${testCode}`,
        code: testCode,
        discountType: 'PERCENTAGE',
        discountValue: 20,
        status: 'Active',
        minOrder: 500,
      },
    ];
    await execute(
      `UPDATE ep_system.tb_ep_system_company_setting_master SET setting_value = $1, active = true WHERE id = $2::uuid;`,
      [JSON.stringify(withTest), existingRow[0].id]
    );

    try {
      const applied = await validateAndComputeOrderPromo({
        companyCode: 'EP_NEPAL',
        couponCode: testCode,
        customerId: '00000000-0000-0000-0000-000000000000',
        shippingAmount: 100,
        items: [
          {
            key: 'item-a',
            listingVariantId: 'lv-a',
            productId: 'p-a',
            merchantId: vendorA.id,
            merchantName: vendorA.merchant_name,
            quantity: 1,
            unitPrice: 1000,
          },
          {
            key: 'item-b',
            listingVariantId: 'lv-b',
            productId: 'p-b',
            merchantId: vendorB.id,
            merchantName: vendorB.merchant_name,
            quantity: 1,
            unitPrice: 2000,
          },
        ],
      });

      expect(applied.ownerType).toBe('VENDOR');
      expect(applied.merchantId).toBe(vendorA.id);
      expect(applied.eligibleSubtotal).toBe(1000);
      expect(applied.discountAmount).toBe(200); // 20% of Vendor A (1000), NOT 3000!
      expect(applied.vendorDiscounts.get(vendorA.id)).toBe(200);
      expect(applied.vendorDiscounts.get(vendorB.id)).toBeUndefined();

      // Reject when cart has ONLY Vendor B items
      await expect(
        validateAndComputeOrderPromo({
          companyCode: 'EP_NEPAL',
          couponCode: testCode,
          customerId: '00000000-0000-0000-0000-000000000000',
          shippingAmount: 100,
          items: [
            {
              key: 'item-b',
              listingVariantId: 'lv-b',
              productId: 'p-b',
              merchantId: vendorB.id,
              merchantName: vendorB.merchant_name,
              quantity: 1,
              unitPrice: 2000,
            },
          ],
        })
      ).rejects.toThrow(/issuing vendor/i);
    } finally {
      await execute(
        `UPDATE ep_system.tb_ep_system_company_setting_master SET setting_value = $1 WHERE id = $2::uuid;`,
        [prevValue || '[]', existingRow[0].id]
      );
    }
  });
});

afterAllCleanup();
function afterAllCleanup() {
  // Prisma disconnects cleanly when vitest exits
  void prisma;
}
