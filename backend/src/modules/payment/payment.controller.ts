import { Request, Response } from 'express';
import { PaymentRepository } from '../../repositories/payment.repository.js';
import { CustomerRepository } from '../../repositories/customer.repository.js';
import { OrderService } from '../orders/order.service.js';
import { generatePaymentReceiptPdf } from '../../services/receipt-pdf.service.js';
import { sendSuccess, sendError } from '../../types/context.js';

export async function getPaymentProvidersHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PaymentRepository(companyCode);
    const data = await repo.getProviders();
    sendSuccess(res, data, 'Payment providers retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_PAYMENT_PROVIDERS_FAILED', error.message, 500);
  }
}

export async function createPaymentIntentHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PaymentRepository(companyCode);

    const intent = await repo.createPaymentIntent({
      ...req.body,
      customerId: user ? user.id : req.body.customerId,
    });
    sendSuccess(res, intent, 'Payment intent created', 201);
  } catch (error: any) {
    sendError(res, 'CREATE_INTENT_FAILED', error.message, 400);
  }
}

export async function recordPaymentTransactionHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PaymentRepository(companyCode);

    const txn = await repo.recordTransaction(req.body);
    sendSuccess(res, txn, 'Payment transaction recorded', 201);
  } catch (error: any) {
    sendError(res, 'RECORD_TXN_FAILED', error.message, 400);
  }
}

export async function paymentWebhookHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PaymentRepository(companyCode);
    const providerCode = req.params.providerCode || req.body.providerCode || 'GENERIC';
    const externalEventId = req.headers['x-event-id'] as string || req.body.eventId || req.body.id;

    const { isDuplicate, event } = await repo.recordWebhookEvent({
      providerCode,
      eventType: req.body.eventType || req.body.type || 'PAYMENT_NOTIFICATION',
      externalEventId,
      payload: req.body,
      signature: req.headers['x-signature'] as string,
    });

    if (isDuplicate) {
      res.setHeader('X-Webhook-Duplicate', 'true');
      sendSuccess(res, { processed: true, duplicate: true }, 'Webhook event already processed (idempotent)', 200);
      return;
    }

    // Process event outcome
    sendSuccess(res, { processed: true, eventId: event.id }, 'Webhook processed successfully', 200);
  } catch (error: any) {
    sendError(res, 'WEBHOOK_FAILED', error.message, 500);
  }
}

export async function createRefundHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PaymentRepository(companyCode);

    const refund = await repo.createRefund({
      ...req.body,
      initiatedBy: user.id,
    });
    sendSuccess(res, refund, 'Refund initiated successfully', 201);
  } catch (error: any) {
    sendError(res, 'CREATE_REFUND_FAILED', error.message, 400);
  }
}

export async function getMyPaymentHistoryHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user?.id) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required', 401);
      return;
    }
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const customerRepo = new CustomerRepository(companyCode);
    const profile = await customerRepo.ensureProfileByUserId(user.id);
    if (!profile?.id) {
      sendSuccess(res, { transactions: [], summary: { totalSpent: 0, pendingAmount: 0, pendingCount: 0, refundedAmount: 0, refundedCount: 0 } }, 'No payment history found', 200);
      return;
    }

    const repo = new PaymentRepository(companyCode);
    const data = await repo.getCustomerPaymentHistory(profile.id);
    sendSuccess(res, data, 'Customer payment history retrieved', 200);
  } catch (error: any) {
    sendError(res, 'FETCH_PAYMENT_HISTORY_FAILED', error.message, 500);
  }
}

export async function getMyPaymentReceiptHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user?.id) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required', 401);
      return;
    }
    const paymentId = req.params.id as string;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const customerRepo = new CustomerRepository(companyCode);
    const profile = await customerRepo.ensureProfileByUserId(user.id);
    if (!profile?.id) {
      sendError(res, 'NOT_FOUND', 'Payment record not found', 404);
      return;
    }

    const repo = new PaymentRepository(companyCode);
    const paymentRecord = await repo.getCustomerPaymentById(paymentId, profile.id);
    if (!paymentRecord) {
      sendError(res, 'NOT_FOUND', 'Payment receipt not found or unauthorized', 404);
      return;
    }

    const orderService = new OrderService(companyCode);
    const order = await orderService.getOrderById(paymentRecord.orderId, user.id);
    if (!order) {
      sendError(res, 'NOT_FOUND', 'Related order not found', 404);
      return;
    }

    const pdfBuffer = await generatePaymentReceiptPdf(order, paymentRecord, companyCode);
    const safeRef = String(paymentRecord.paymentIntentNo || paymentRecord.txnId || paymentId).replace(/[^a-zA-Z0-9_-]/g, '_');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Everest-Pasal-Payment-Receipt-${safeRef}.pdf"`);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Length', String(pdfBuffer.byteLength));
    res.status(200).send(pdfBuffer);
  } catch (error: any) {
    sendError(res, 'PAYMENT_RECEIPT_FAILED', error.message || 'Failed to generate payment receipt', 500);
  }
}

export async function getCardTokenizationStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const repo = new PaymentRepository(companyCode);
    const providers = await repo.getProviders();
    const hasCardGateway = Boolean(
      process.env.STRIPE_SECRET_KEY ||
      process.env.CYBERSOURCE_KEY ||
      providers.some((p: any) => ['STRIPE', 'CYBERSOURCE', 'VISA_DIRECT'].includes(String(p.provider_code || '').toUpperCase()))
    );

    sendSuccess(
      res,
      {
        configured: hasCardGateway,
        provider: hasCardGateway ? 'CONFIGURED_GATEWAY' : null,
        supportedMethods: providers.map((p: any) => ({ code: p.provider_code, name: p.provider_name })),
        message: hasCardGateway
          ? 'Card tokenization is available.'
          : 'Card tokenization provider is not configured. Everest Pasal currently supports eSewa and Cash on Delivery; raw card numbers and CVVs are never stored.',
      },
      'Card tokenization status retrieved',
      200
    );
  } catch (error: any) {
    sendError(res, 'TOKENIZATION_STATUS_FAILED', error.message, 500);
  }
}

export async function saveCardMethodHandler(req: Request, res: Response): Promise<void> {
  // Never accept or store raw card numbers, CVVs, or PINs
  const body = req.body || {};
  if (body.cardNumber || body.pan || body.cvv || body.cvc || body.pin) {
    sendError(
      res,
      'RAW_CARD_DATA_REJECTED',
      'Raw card numbers, CVV, and PINs must never be transmitted to or stored by the application server. Use a payment gateway tokenization provider.',
      400
    );
    return;
  }

  const hasCardGateway = Boolean(process.env.STRIPE_SECRET_KEY || process.env.CYBERSOURCE_KEY);
  if (!hasCardGateway) {
    sendError(
      res,
      'TOKENIZATION_NOT_CONFIGURED',
      'Card tokenization provider is not configured in this environment. Configure a supported card gateway (e.g., Stripe or CyberSource) to save tokenized payment methods.',
      501
    );
    return;
  }

  sendError(res, 'TOKENIZATION_NOT_CONFIGURED', 'Card tokenization requires gateway client token.', 501);
}
