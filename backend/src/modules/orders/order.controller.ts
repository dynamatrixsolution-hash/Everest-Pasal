// ==============================================================================
// EVEREST PASAL - ORDER & MULTI-VENDOR FULFILLMENT CONTROLLER
// Customer checkout, customer order tracking, vendor order fulfillment, and admin queries
// ==============================================================================

import { Request, Response } from 'express';
import { OrderService } from './order.service.js';
import { OrderDomainError } from './order.errors.js';
import { InsufficientStockError } from '../../repositories/inventory.repository.js';
import { generateOrderReceiptPdf } from '../../services/receipt-pdf.service.js';
import { sendSuccess, sendError } from '../../types/context.js';

const STAFF_ROLES = [
  'ADMIN',
  'SUPER_ADMIN',
  'OPERATOR',
  'PLATFORM_ADMIN',
  'FINANCE_ADMIN',
  'SUPPORT_AGENT',
];

function isStaffUser(user: any): boolean {
  if (!user || !Array.isArray(user.roles)) return false;
  return user.roles.some((r: any) =>
    STAFF_ROLES.includes(String(typeof r === 'string' ? r : r?.role || '').toUpperCase())
  );
}

export async function checkoutHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required to checkout', 401);
      return;
    }

    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const headerKey = req.headers['idempotency-key'];
    const rawHeaderKey = Array.isArray(headerKey) ? headerKey[0] : headerKey;
    const idempotencyKey = String(rawHeaderKey || req.body?.idempotencyKey || '').trim();

    const {
      addressId,
      shippingAddressId,
      newAddress,
      paymentGateway,
      paymentMethod,
      couponCode,
      selectedItemIds,
      notes,
      cartId,
      recipientName,
      recipientPhone,
      addressLine1,
      addressLine2,
      cityName,
      provinceName,
      postalCode,
    } = req.body || {};

    const order = await orderService.checkout(user.id, idempotencyKey, {
      cartId,
      addressId: addressId || shippingAddressId,
      newAddress,
      recipientName,
      recipientPhone: recipientPhone || user.phone,
      addressLine1,
      addressLine2,
      cityName,
      provinceName,
      postalCode,
      paymentGateway: paymentGateway || paymentMethod || 'COD',
      couponCode,
      selectedItemIds,
      notes,
    });

    const isReplayed = Boolean((order as any)?._replayed);
    if (isReplayed) {
      res.setHeader('X-Idempotent-Replay', 'true');
    }

    sendSuccess(
      res,
      { order },
      isReplayed ? 'Order retrieved from idempotent replay' : 'Order created successfully',
      201
    );
  } catch (err: any) {
    if (err instanceof InsufficientStockError) {
      sendError(res, err.code, err.message, 409);
      return;
    }
    if (err instanceof OrderDomainError) {
      sendError(res, err.code, err.message, err.statusCode);
      return;
    }
    sendError(res, 'CHECKOUT_FAILED', err.message || 'Checkout failed', 400);
  }
}

export async function getCustomerOrdersHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required', 401);
      return;
    }
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const orders = await orderService.getCustomerOrders(user.id);
    sendSuccess(res, { orders }, 'Orders retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_ORDERS_FAILED', err.message, 500);
  }
}

export async function getOrderByIdHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required', 401);
      return;
    }

    const id = req.params.id as string;
    const isStaff = isStaffUser(user);

    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const order = await orderService.getOrderById(id, isStaff ? undefined : user.id);
    if (!order) {
      sendError(res, 'NOT_FOUND', `Order "${id}" not found.`, 404);
      return;
    }

    sendSuccess(res, { order }, 'Order details retrieved', 200);
  } catch (err: any) {
    if (err instanceof OrderDomainError) {
      sendError(res, err.code, err.message, err.statusCode);
      return;
    }
    sendError(res, 'FETCH_ORDER_FAILED', err.message, 500);
  }
}

export async function getOrderReceiptHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required', 401);
      return;
    }

    const id = req.params.id as string;
    const isStaff = isStaffUser(user);

    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const order = await orderService.getOrderById(id, isStaff ? undefined : user.id);
    if (!order) {
      sendError(res, 'NOT_FOUND', `Order "${id}" not found.`, 404);
      return;
    }

    const pdfBuffer = await generateOrderReceiptPdf(order, companyCode);
    const safeOrderNo = String(order.orderNumber || order.id).replace(/[^a-zA-Z0-9_-]/g, '_');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Everest-Pasal-Receipt-${safeOrderNo}.pdf"`
    );
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Length', String(pdfBuffer.byteLength));
    res.status(200).send(pdfBuffer);
  } catch (err: any) {
    if (err instanceof OrderDomainError) {
      sendError(res, err.code, err.message, err.statusCode);
      return;
    }
    sendError(res, 'RECEIPT_GENERATION_FAILED', err.message || 'Failed to generate receipt', 500);
  }
}

export async function getVendorFulfillmentUnitsHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const vendorId = (req.query.organizationId as string) || user.vendorId || user.id;

    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const status = req.query.status as string | undefined;
    const fulfillmentUnits = await orderService.getVendorFulfillmentUnits(vendorId, status);
    sendSuccess(res, { fulfillmentUnits }, 'Vendor orders retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_VENDOR_ORDERS_FAILED', err.message, 500);
  }
}

export async function updateVendorFulfillmentStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const unitId = req.params.unitId as string;
    const { status, organizationId } = req.body;
    const orgId = organizationId || user.vendorId || user.id;

    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const updatedUnit = await orderService.updateFulfillmentUnitStatus(
      unitId,
      orgId,
      status as any,
      req.body,
      user.id
    );

    sendSuccess(res, { fulfillmentUnit: updatedUnit }, 'Fulfillment status updated', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_FULFILLMENT_FAILED', err.message, 400);
  }
}

export async function getAdminOrdersHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const { page, limit, status, search } = req.query;
    const result = await orderService.getAdminOrders({
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      status: status as any,
      search: search as string,
    });
    sendSuccess(res, result.orders, 'Admin orders retrieved', 200, { total: result.total });
  } catch (err: any) {
    sendError(res, 'FETCH_ADMIN_ORDERS_FAILED', err.message, 500);
  }
}

export async function cancelOrderHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const user = (req as any).user;
    if (!user) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required', 401);
      return;
    }

    const isStaff = isStaffUser(user);
    const { reason, reasonCode } = req.body || {};

    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const orderService = new OrderService(companyCode);

    const order = await orderService.cancelOrder(
      id,
      user.id,
      reason || '',
      isStaff,
      reasonCode || 'CUSTOMER_REQUEST'
    );
    sendSuccess(res, { order }, 'Order cancelled successfully.', 200);
  } catch (err: any) {
    if (err instanceof OrderDomainError) {
      sendError(res, err.code, err.message, err.statusCode);
      return;
    }
    sendError(res, 'CANCEL_ORDER_FAILED', err.message, 400);
  }
}
