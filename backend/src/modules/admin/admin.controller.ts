// ==============================================================================
// EVEREST PASAL - ADMIN CONTROL CENTER CONTROLLER
// Express handlers for Platform metrics, Vendor governance, Customer mgmt & Audits
// ==============================================================================

import { Request, Response } from 'express';
import { adminService } from './admin.service.js';
import { sendSuccess, sendError } from '../../types/context.js';
import { query, execute } from '../../db.js';

export async function getPlatformMetricsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPlatformMetrics();
    sendSuccess(res, data, 'Platform metrics retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_METRICS_FAILED', err.message, 500);
  }
}

export async function listVendorsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { page, limit, search, status } = req.query;
    const result = await adminService.listVendors({
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      search: search as string,
      status: status as string,
    });
    sendSuccess(res, result, 'Vendors retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_VENDORS_FAILED', err.message, 500);
  }
}

export async function createVendorAdminHandler(req: Request, res: Response): Promise<void> {
  try {
    const newVendor = await adminService.createVendor(req.body);
    sendSuccess(res, newVendor, 'Vendor created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_VENDOR_FAILED', err.message, 400);
  }
}

export async function updateVendorStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const actorId = (req as any).user?.id || 'SYSTEM_ADMIN';
    const updated = await adminService.updateVendorStatus(String(id), String(status), actorId);
    sendSuccess(res, updated, `Vendor status updated to ${status}`, 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_VENDOR_STATUS_FAILED', err.message, 400);
  }
}

export async function listVendorApplicationsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { page, limit, search, status } = req.query;
    const result = await adminService.listVendorApplications({
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      search: search as string,
      status: status as string,
    });
    sendSuccess(res, result, 'Vendor applications retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_VENDOR_APPLICATIONS_FAILED', err.message, 500);
  }
}

export async function getVendorApplicationDetailHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const result = await adminService.getVendorApplicationDetail(String(id));
    if (!result) {
      sendError(res, 'APPLICATION_NOT_FOUND', 'Vendor application not found', 404);
      return;
    }
    sendSuccess(res, result, 'Vendor application detail retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_APPLICATION_DETAIL_FAILED', err.message, 500);
  }
}

export async function reviewVendorApplicationHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { action, message } = req.body;
    const reviewer = (req as any).user?.fullName || 'Rajesh Sharma';
    const result = await adminService.reviewVendorApplication(String(id), String(action), message, reviewer);
    sendSuccess(res, result, `Application action ${action} executed successfully`, 200);
  } catch (err: any) {
    sendError(res, 'REVIEW_APPLICATION_FAILED', err.message, 400);
  }
}

export async function getPendingVendorsHandler(req: Request, res: Response): Promise<void> {
  try {
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';
    const rows = await query(
      `SELECT * FROM ep_merchant.tb_ep_merchant_vendor_merchant_master 
       WHERE company_code = $1 AND approval_status = 'PENDING_VERIFICATION' AND active = true 
       ORDER BY created_at ASC;`,
      [companyCode]
    );
    sendSuccess(res, rows, 'Pending vendors retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_PENDING_VENDORS_FAILED', err.message, 500);
  }
}

export async function approveVendorHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';

    await execute(
      `UPDATE ep_merchant.tb_ep_merchant_vendor_merchant_master 
       SET approval_status = 'APPROVED', publish = true, updated_at = clock_timestamp() 
       WHERE company_code = $1 AND id = $2::uuid;`,
      [companyCode, id]
    );
    sendSuccess(res, { id, status: 'APPROVED' }, 'Vendor approved successfully', 200);
  } catch (err: any) {
    sendError(res, 'APPROVE_VENDOR_FAILED', err.message, 400);
  }
}

export async function rejectVendorHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';

    await execute(
      `UPDATE ep_merchant.tb_ep_merchant_vendor_merchant_master 
       SET approval_status = 'REJECTED', publish = false, updated_at = clock_timestamp() 
       WHERE company_code = $1 AND id = $2::uuid;`,
      [companyCode, id]
    );
    sendSuccess(res, { id, status: 'REJECTED' }, 'Vendor rejected', 200);
  } catch (err: any) {
    sendError(res, 'REJECT_VENDOR_FAILED', err.message, 400);
  }
}

export async function suspendVendorHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const companyCode = (req as any).context?.companyCode || 'EP_NEPAL';

    await execute(
      `UPDATE ep_merchant.tb_ep_merchant_vendor_merchant_master 
       SET approval_status = 'SUSPENDED', publish = false, updated_at = clock_timestamp() 
       WHERE company_code = $1 AND id = $2::uuid;`,
      [companyCode, id]
    );
    sendSuccess(res, { id, status: 'SUSPENDED' }, 'Vendor suspended', 200);
  } catch (err: any) {
    sendError(res, 'SUSPEND_VENDOR_FAILED', err.message, 400);
  }
}

export async function listCustomersHandler(req: Request, res: Response): Promise<void> {
  try {
    const { page, limit, search, status, timeframe } = req.query;
    const result = await adminService.listCustomers({
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      search: search as string,
      status: status as string,
      timeframe: timeframe as string,
    });
    sendSuccess(res, result, 'Customers retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_CUSTOMERS_FAILED', err.message, 500);
  }
}

export async function createCustomerHandler(req: Request, res: Response): Promise<void> {
  try {
    const newCust = await adminService.createCustomer(req.body);
    sendSuccess(res, newCust, 'Customer created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_CUSTOMER_FAILED', err.message, 400);
  }
}

export async function updateCustomerStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await adminService.updateCustomerStatus(String(id), String(status));
    sendSuccess(res, updated, `Customer status updated to ${status}`, 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_CUSTOMER_STATUS_FAILED', err.message, 400);
  }
}

export async function listAuditEventsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { page, limit, eventType } = req.query;
    const result = await adminService.listAuditEvents({
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      eventType: eventType as string,
    });
    sendSuccess(res, result.data, 'Audit events retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_AUDIT_EVENTS_FAILED', err.message, 500);
  }
}

// ==============================================================================
// SYSTEM ADMIN DASHBOARD HANDLERS (Sequential Screens 1 - 6)
// ==============================================================================

export async function getDashboardOverviewHandler(req: Request, res: Response): Promise<void> {
  try {
    const timeframe = (req.query.timeframe as string) || '30_days';
    const data = await adminService.getOverviewData(timeframe);
    sendSuccess(res, data, 'Admin overview telemetry retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_OVERVIEW_FAILED', err.message, 500);
  }
}

export async function getDashboardSalesSummaryHandler(req: Request, res: Response): Promise<void> {
  try {
    const timeframe = (req.query.timeframe as string) || 'monthly';
    const data = await adminService.getSalesSummaryData(timeframe);
    sendSuccess(res, data, 'Sales summary telemetry retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_SALES_SUMMARY_FAILED', err.message, 500);
  }
}

export async function getDashboardOrdersSummaryHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getOrdersSummaryData(req.query);
    sendSuccess(res, data, 'Orders summary telemetry retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_ORDERS_SUMMARY_FAILED', err.message, 500);
  }
}

export async function getDashboardRevenueSummaryHandler(req: Request, res: Response): Promise<void> {
  try {
    const timeframe = (req.query.timeframe as string) || 'all_time';
    const data = await adminService.getRevenueSummaryData(timeframe);
    sendSuccess(res, data, 'Revenue summary telemetry retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_REVENUE_SUMMARY_FAILED', err.message, 500);
  }
}

export async function getDashboardPendingApprovalsHandler(req: Request, res: Response): Promise<void> {
  try {
    const type = (req.query.type as string) || 'all';
    const search = (req.query.search as string) || '';
    const data = await adminService.getPendingApprovalsData(type, search);
    sendSuccess(res, data, 'Pending approvals retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_PENDING_APPROVALS_FAILED', err.message, 500);
  }
}

export async function approveDashboardPendingHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const actorId = (req as any).user?.id || 'SUPER_ADMIN';
    const result = await adminService.approvePendingRequest(id, actorId);
    sendSuccess(res, result, 'Request approved successfully', 200);
  } catch (err: any) {
    sendError(res, 'APPROVE_REQUEST_FAILED', err.message, 400);
  }
}

export async function rejectDashboardPendingHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const { reason } = req.body;
    const actorId = (req as any).user?.id || 'SUPER_ADMIN';
    const result = await adminService.rejectPendingRequest(id, reason, actorId);
    sendSuccess(res, result, 'Request rejected', 200);
  } catch (err: any) {
    sendError(res, 'REJECT_REQUEST_FAILED', err.message, 400);
  }
}

export async function batchApproveDashboardPendingHandler(req: Request, res: Response): Promise<void> {
  try {
    const { ids } = req.body;
    const actorId = (req as any).user?.id || 'SUPER_ADMIN';
    const result = await adminService.batchApprovePendingRequests(ids || [], actorId);
    sendSuccess(res, result, 'Selected requests approved', 200);
  } catch (err: any) {
    sendError(res, 'BATCH_APPROVE_FAILED', err.message, 400);
  }
}

export async function getDashboardAlertsHandler(req: Request, res: Response): Promise<void> {
  try {
    const channel = (req.query.channel as string) || 'all';
    const type = (req.query.type as string) || 'all';
    const search = (req.query.search as string) || '';
    const data = await adminService.getAlertsNotificationsData(channel, type, search);
    sendSuccess(res, data, 'Alerts & notifications retrieved', 200);
  } catch (err: any) {
    sendError(res, 'FETCH_ALERTS_FAILED', err.message, 500);
  }
}

export async function markAlertReadHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const result = await adminService.markAlertRead(id);
    sendSuccess(res, result, 'Alert marked as read', 200);
  } catch (err: any) {
    sendError(res, 'MARK_ALERT_READ_FAILED', err.message, 400);
  }
}

export async function snoozeAlertHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const { duration } = req.body;
    const result = await adminService.snoozeAlert(id, duration);
    sendSuccess(res, result, 'Alert snoozed', 200);
  } catch (err: any) {
    sendError(res, 'SNOOZE_ALERT_FAILED', err.message, 400);
  }
}

export async function markAllAlertsReadHandler(req: Request, res: Response): Promise<void> {
  try {
    const result = await adminService.markAllAlertsRead();
    sendSuccess(res, result, 'All alerts marked as read', 200);
  } catch (err: any) {
    sendError(res, 'MARK_ALL_ALERTS_READ_FAILED', err.message, 400);
  }
}

// ==============================================================================
// PRODUCT & CATALOG MANAGEMENT CONTROLLERS
// ==============================================================================

export async function listCatalogProductsHandler(req: Request, res: Response): Promise<void> {
  try {
    const { page, limit, search, status, category, isApprovalsOnly } = req.query;
    const result = await adminService.listCatalogProducts({
      page: page ? parseInt(page as string, 10) : undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      search: search as string,
      status: status as string,
      category: category as string,
      isApprovalsOnly: isApprovalsOnly === 'true' || isApprovalsOnly === '1',
    });
    sendSuccess(res, result, 'Catalog products retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_CATALOG_PRODUCTS_FAILED', err.message, 500);
  }
}

export async function createCatalogProductHandler(req: Request, res: Response): Promise<void> {
  try {
    const prod = await adminService.createCatalogProduct(req.body);
    sendSuccess(res, prod, 'Product created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_PRODUCT_FAILED', err.message, 400);
  }
}

export async function updateCatalogProductHandler(req: Request, res: Response): Promise<void> {
  try {
    const sku = String(req.params.sku || req.params.id);
    const prod = await adminService.updateCatalogProduct(sku, req.body);
    sendSuccess(res, prod, 'Product updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_PRODUCT_FAILED', err.message, 400);
  }
}

export async function reviewCatalogProductHandler(req: Request, res: Response): Promise<void> {
  try {
    const sku = String(req.params.sku || req.params.id);
    const { decision, note } = req.body;
    const prod = await adminService.reviewCatalogProduct(sku, decision, note);
    sendSuccess(res, prod, `Product ${decision} processed successfully`, 200);
  } catch (err: any) {
    sendError(res, 'REVIEW_PRODUCT_FAILED', err.message, 400);
  }
}

export async function listCategoriesHandler(req: Request, res: Response): Promise<void> {
  try {
    const result = await adminService.listCategories(req.query);
    sendSuccess(res, result, 'Categories retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_CATEGORIES_FAILED', err.message, 500);
  }
}

export async function createCategoryHandler(req: Request, res: Response): Promise<void> {
  try {
    const cat = await adminService.createCategory(req.body);
    sendSuccess(res, cat, 'Category created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_CATEGORY_FAILED', err.message, 400);
  }
}

export async function updateCategoryHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const cat = await adminService.updateCategory(id, req.body);
    sendSuccess(res, cat, 'Category updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_CATEGORY_FAILED', err.message, 400);
  }
}

export async function listBrandsHandler(req: Request, res: Response): Promise<void> {
  try {
    const result = await adminService.listBrands(req.query);
    sendSuccess(res, result, 'Brands retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_BRANDS_FAILED', err.message, 500);
  }
}

export async function createBrandHandler(req: Request, res: Response): Promise<void> {
  try {
    const brand = await adminService.createBrand(req.body);
    sendSuccess(res, brand, 'Brand created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_BRAND_FAILED', err.message, 400);
  }
}

export async function updateBrandHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const brand = await adminService.updateBrand(id, req.body);
    sendSuccess(res, brand, 'Brand updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_BRAND_FAILED', err.message, 400);
  }
}

export async function listAttributesHandler(req: Request, res: Response): Promise<void> {
  try {
    const result = await adminService.listAttributes(req.query);
    sendSuccess(res, result, 'Attributes retrieved', 200, result.pagination);
  } catch (err: any) {
    sendError(res, 'FETCH_ATTRIBUTES_FAILED', err.message, 500);
  }
}

export async function createAttributeHandler(req: Request, res: Response): Promise<void> {
  try {
    const attr = await adminService.createAttribute(req.body);
    sendSuccess(res, attr, 'Attribute created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_ATTRIBUTE_FAILED', err.message, 400);
  }
}

export async function updateAttributeHandler(req: Request, res: Response): Promise<void> {
  try {
    const code = String(req.params.code || req.params.id);
    const attr = await adminService.updateAttribute(code, req.body);
    sendSuccess(res, attr, 'Attribute updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_ATTRIBUTE_FAILED', err.message, 400);
  }
}

// ==============================================================================
// INVENTORY CONTROLLER HANDLERS
// ==============================================================================
export async function getInventoryOverviewHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getInventoryOverview(req.query);
    sendSuccess(res, data, 'Inventory overview retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_INVENTORY_OVERVIEW_FAILED', err.message, 500);
  }
}

export async function getStockAvailabilityHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getStockAvailability(req.query);
    sendSuccess(res, data, 'Stock availability retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_STOCK_AVAILABILITY_FAILED', err.message, 500);
  }
}

export async function getStockAdjustmentsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getStockAdjustments(req.query);
    sendSuccess(res, data, 'Stock adjustments retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_STOCK_ADJUSTMENTS_FAILED', err.message, 500);
  }
}

export async function createStockAdjustmentHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.createStockAdjustment(req.body);
    sendSuccess(res, data, 'Stock adjustment created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_STOCK_ADJUSTMENT_FAILED', err.message, 400);
  }
}

export async function reviewStockAdjustmentHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const decision = req.body.decision || 'APPROVE';
    const data = await adminService.reviewStockAdjustment(id, decision);
    sendSuccess(res, data, `Stock adjustment ${decision} successfully`, 200);
  } catch (err: any) {
    sendError(res, 'REVIEW_STOCK_ADJUSTMENT_FAILED', err.message, 400);
  }
}

export async function getStockReservationsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getStockReservations(req.query);
    sendSuccess(res, data, 'Stock reservations retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_STOCK_RESERVATIONS_FAILED', err.message, 500);
  }
}

export async function getLowStockHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getLowStockItems(req.query);
    sendSuccess(res, data, 'Low stock items retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_LOW_STOCK_FAILED', err.message, 500);
  }
}

export async function getOutOfStockHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getOutOfStockItems(req.query);
    sendSuccess(res, data, 'Out of stock items retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_OUT_OF_STOCK_FAILED', err.message, 500);
  }
}

export async function getDamagedStockHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getDamagedStockItems(req.query);
    sendSuccess(res, data, 'Damaged stock items retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_DAMAGED_STOCK_FAILED', err.message, 500);
  }
}

export async function disposeDamagedStockHandler(req: Request, res: Response): Promise<void> {
  try {
    const sku = String(req.params.sku);
    const data = await adminService.disposeDamagedStock(sku, req.body);
    sendSuccess(res, data, 'Damaged stock disposition processed', 200);
  } catch (err: any) {
    sendError(res, 'DISPOSE_DAMAGED_STOCK_FAILED', err.message, 400);
  }
}

// ==============================================================================
// ORDER MANAGEMENT HANDLERS (Screens 23 & 24)
// ==============================================================================

export async function listAdminOrdersHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.listAdminOrders(req.query);
    sendSuccess(res, data, 'Admin orders retrieved', 200);
  } catch (err: any) {
    sendError(res, 'LIST_ADMIN_ORDERS_FAILED', err.message, 500);
  }
}

export async function createAdminOrderHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.createAdminOrder(req.body);
    sendSuccess(res, data, 'Order created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_ADMIN_ORDER_FAILED', err.message, 400);
  }
}

export async function listOrderExceptionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.listOrderExceptions(req.query);
    sendSuccess(res, data, 'Order exceptions retrieved', 200);
  } catch (err: any) {
    sendError(res, 'LIST_ORDER_EXCEPTIONS_FAILED', err.message, 500);
  }
}

export async function createOrderExceptionHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.createOrderException(req.body);
    sendSuccess(res, data, 'Order exception recorded', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_ORDER_EXCEPTION_FAILED', err.message, 400);
  }
}

export async function resolveOrderRefundHandler(req: Request, res: Response): Promise<void> {
  try {
    const orderId = String(req.params.id);
    const data = await adminService.resolveOrderRefund(orderId, req.body);
    sendSuccess(res, data, 'Order refund processed', 200);
  } catch (err: any) {
    sendError(res, 'RESOLVE_ORDER_REFUND_FAILED', err.message, 400);
  }
}

export async function resolveOrderPaymentHandler(req: Request, res: Response): Promise<void> {
  try {
    const orderId = String(req.params.id);
    const data = await adminService.resolveOrderPayment(orderId, req.body);
    sendSuccess(res, data, 'Order payment verified and updated', 200);
  } catch (err: any) {
    sendError(res, 'RESOLVE_ORDER_PAYMENT_FAILED', err.message, 400);
  }
}

// ==============================================================================
// PAYMENT MANAGEMENT HANDLERS (Screens 25, 26, 27)
// ==============================================================================

export async function listPaymentsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.listPayments(req.query);
    sendSuccess(res, data, 'Payments retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'LIST_PAYMENTS_FAILED', err.message, 500);
  }
}

export async function recordPaymentHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.recordPayment(req.body);
    sendSuccess(res, data, 'Payment recorded successfully', 201);
  } catch (err: any) {
    sendError(res, 'RECORD_PAYMENT_FAILED', err.message, 400);
  }
}

export async function getPaymentReconciliationHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPaymentReconciliation(req.query);
    sendSuccess(res, data, 'Payment reconciliation telemetry retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_PAYMENT_RECONCILIATION_FAILED', err.message, 500);
  }
}

export async function importBankStatementHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.importBankStatement(req.body);
    sendSuccess(res, data, 'Bank statement imported successfully', 200);
  } catch (err: any) {
    sendError(res, 'IMPORT_BANK_STATEMENT_FAILED', err.message, 400);
  }
}

export async function listPaymentGatewaysHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.listPaymentGateways(req.query);
    sendSuccess(res, data, 'Payment gateways retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'LIST_PAYMENT_GATEWAYS_FAILED', err.message, 500);
  }
}

export async function configurePaymentGatewayHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.configurePaymentGateway(id, req.body);
    sendSuccess(res, data, 'Payment gateway configured successfully', 200);
  } catch (err: any) {
    sendError(res, 'CONFIGURE_PAYMENT_GATEWAY_FAILED', err.message, 400);
  }
}

// ==============================================================================
// DELIVERY & LOGISTICS HANDLERS (Screen 28: Delivery Dashboard)
// ==============================================================================
export async function getDeliveryDashboardHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getDeliveryDashboard(req.query);
    sendSuccess(res, data, 'Delivery & logistics dashboard data retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_DELIVERY_DASHBOARD_FAILED', err.message, 500);
  }
}

export async function assignShipmentHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.assignShipment(req.body);
    sendSuccess(res, data, 'Shipment assigned successfully', 201);
  } catch (err: any) {
    sendError(res, 'ASSIGN_SHIPMENT_FAILED', err.message, 400);
  }
}

export async function updateShipmentStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.updateShipmentStatus(id, req.body);
    sendSuccess(res, data, 'Shipment status updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_SHIPMENT_STATUS_FAILED', err.message, 400);
  }
}

// ==============================================================================
// RETURNS & REFUNDS HANDLERS (Screens 29, 30, 31, 32, 33, 34)
// ==============================================================================
export async function getReturnRequestsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getReturnRequests(req.query);
    sendSuccess(res, data, 'Return requests retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'GET_RETURN_REQUESTS_FAILED', err.message, 500);
  }
}

export async function createReturnRequestHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.createReturnRequest(req.body);
    sendSuccess(res, data, 'Return request created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_RETURN_REQUEST_FAILED', err.message, 400);
  }
}

export async function getReturnApprovalsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getReturnApprovals(req.query);
    sendSuccess(res, data, 'Return approvals queue retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_RETURN_APPROVALS_FAILED', err.message, 500);
  }
}

export async function approveReturnHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.approveReturn(id, req.body);
    sendSuccess(res, data, 'Return approved successfully', 200);
  } catch (err: any) {
    sendError(res, 'APPROVE_RETURN_FAILED', err.message, 400);
  }
}

export async function rejectReturnHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.rejectReturn(id, req.body);
    sendSuccess(res, data, 'Return rejected', 200);
  } catch (err: any) {
    sendError(res, 'REJECT_RETURN_FAILED', err.message, 400);
  }
}

export async function getReturnInspectionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getReturnInspections(req.query);
    sendSuccess(res, data, 'Return inspections retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_RETURN_INSPECTIONS_FAILED', err.message, 500);
  }
}

export async function submitInspectionHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.submitInspection(id, req.body);
    sendSuccess(res, data, 'Inspection decision recorded', 200);
  } catch (err: any) {
    sendError(res, 'SUBMIT_INSPECTION_FAILED', err.message, 400);
  }
}

export async function getRefundRequestsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getRefundRequests(req.query);
    sendSuccess(res, data, 'Refund authorization queue retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_REFUND_REQUESTS_FAILED', err.message, 500);
  }
}

export async function authorizeRefundHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.authorizeRefund(id, req.body);
    sendSuccess(res, data, 'Refund authorized successfully', 200);
  } catch (err: any) {
    sendError(res, 'AUTHORIZE_REFUND_FAILED', err.message, 400);
  }
}

export async function getRefundProcessingHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getRefundProcessing(req.query);
    sendSuccess(res, data, 'Refund payout monitor retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_REFUND_PROCESSING_FAILED', err.message, 500);
  }
}

export async function reconcilePayoutJobHandler(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id);
    const data = await adminService.reconcilePayoutJob(id, req.body);
    sendSuccess(res, data, 'Payout job reconciled', 200);
  } catch (err: any) {
    sendError(res, 'RECONCILE_PAYOUT_JOB_FAILED', err.message, 400);
  }
}

export async function getRefundHistoryHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getRefundHistory(req.query);
    sendSuccess(res, data, 'Refund history ledger retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_REFUND_HISTORY_FAILED', err.message, 500);
  }
}

// ============================================================================
// AGENT MANAGEMENT CONTROLLERS (Screens 35 - 41)
// ============================================================================

export async function getAgentsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgents(req.query);
    sendSuccess(res, data, 'Agents list retrieved successfully', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENTS_FAILED', err.message, 500);
  }
}

export async function getAgentByIdHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentById(String(req.params.id));
    if (!data) {
      sendError(res, 'AGENT_NOT_FOUND', 'Agent record not found', 404);
      return;
    }
    sendSuccess(res, data, 'Agent details retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_FAILED', err.message, 500);
  }
}

export async function updateAgentStatusHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.updateAgentStatus(String(req.params.id), req.body.status);
    sendSuccess(res, data, 'Agent status updated successfully', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_AGENT_STATUS_FAILED', err.message, 400);
  }
}

export async function createAgentHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.createAgent(req.body);
    sendSuccess(res, data, 'Agent created successfully', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_AGENT_FAILED', err.message, 400);
  }
}

export async function getAgentApplicationsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentApplications(req.query);
    sendSuccess(res, data, 'Agent applications retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_APPLICATIONS_FAILED', err.message, 500);
  }
}

export async function assignAgentApplicationHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.assignAgentApplication(String(req.params.id), req.body.reviewer);
    sendSuccess(res, data, 'Reviewer assigned to application', 200);
  } catch (err: any) {
    sendError(res, 'ASSIGN_APPLICATION_FAILED', err.message, 400);
  }
}

export async function getAgentApprovalsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentApprovals(req.query);
    sendSuccess(res, data, 'Agent approvals queue retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_APPROVALS_FAILED', err.message, 500);
  }
}

export async function approveAgentApplicationHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.approveAgentApplication(String(req.params.id), req.body.note);
    sendSuccess(res, data, 'Agent application approved', 200);
  } catch (err: any) {
    sendError(res, 'APPROVE_AGENT_FAILED', err.message, 400);
  }
}

export async function rejectAgentApplicationHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.rejectAgentApplication(String(req.params.id), req.body.reason);
    sendSuccess(res, data, 'Agent application rejected', 200);
  } catch (err: any) {
    sendError(res, 'REJECT_AGENT_FAILED', err.message, 400);
  }
}

export async function getAgentActivitiesHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentActivities(req.query);
    sendSuccess(res, data, 'Agent activity log retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_ACTIVITIES_FAILED', err.message, 500);
  }
}

export async function getAgentOrdersHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentOrders(req.query);
    sendSuccess(res, data, 'Agent orders retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_ORDERS_FAILED', err.message, 500);
  }
}

export async function getAgentCommissionsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentCommissions(req.query);
    sendSuccess(res, data, 'Agent commissions retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_COMMISSIONS_FAILED', err.message, 500);
  }
}

export async function getAgentEarningsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentEarnings(req.query);
    sendSuccess(res, data, 'Agent earnings & payouts retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_EARNINGS_FAILED', err.message, 500);
  }
}

export async function reviewAgentPayoutHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.reviewAgentPayout(String(req.params.id), req.body);
    sendSuccess(res, data, 'Agent payout review saved', 200);
  } catch (err: any) {
    sendError(res, 'REVIEW_PAYOUT_FAILED', err.message, 400);
  }
}

// ==============================================================================
// Finance & Settlements Suite Handlers
// ==============================================================================

export async function getFinanceDashboardHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getFinanceDashboard(req.query);
    sendSuccess(res, data, 'Finance dashboard retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_FINANCE_DASHBOARD_FAILED', err.message, 500);
  }
}

export async function actOnFinanceSettlementHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.actOnFinanceSettlement(String(req.params.id), req.body);
    sendSuccess(res, data, 'Finance settlement action recorded', 200);
  } catch (err: any) {
    sendError(res, 'FINANCE_SETTLEMENT_ACTION_FAILED', err.message, 400);
  }
}

export async function getAgentSettlementsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentSettlements(req.query);
    sendSuccess(res, data, 'Agent settlements retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_SETTLEMENTS_FAILED', err.message, 500);
  }
}

export async function createAgentPayoutRequestHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.createAgentPayoutRequest(req.body);
    sendSuccess(res, data, 'Agent payout request saved', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_AGENT_PAYOUT_REQUEST_FAILED', err.message, 400);
  }
}

export async function getCommissionRulesHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getCommissionRules(req.query);
    sendSuccess(res, data, 'Commission rules retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_COMMISSION_RULES_FAILED', err.message, 500);
  }
}

export async function createCommissionRuleHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveCommissionRule(req.body);
    sendSuccess(res, data, 'Commission rule created', 201);
  } catch (err: any) {
    sendError(res, 'CREATE_COMMISSION_RULE_FAILED', err.message, 400);
  }
}

export async function updateCommissionRuleHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveCommissionRule(req.body, String(req.params.code));
    sendSuccess(res, data, 'Commission rule updated', 200);
  } catch (err: any) {
    sendError(res, 'UPDATE_COMMISSION_RULE_FAILED', err.message, 400);
  }
}

export async function getFinancialReportsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getFinancialReports(req.query);
    sendSuccess(res, data, 'Financial reports retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_FINANCIAL_REPORTS_FAILED', err.message, 500);
  }
}

export async function generateFinancialReportHandler(req: Request, res: Response): Promise<void> {
  try {
    const generatedBy = (req as any).user?.fullName || req.body?.generatedBy || 'Rajesh Sharma';
    const data = await adminService.generateFinancialReport({ ...req.body, generatedBy });
    sendSuccess(res, data, 'Financial report generated', 201);
  } catch (err: any) {
    sendError(res, 'GENERATE_FINANCIAL_REPORT_FAILED', err.message, 400);
  }
}

export async function getVendorSettlementsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getVendorSettlements(req.query);
    sendSuccess(res, data, 'Vendor settlements retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_VENDOR_SETTLEMENTS_FAILED', err.message, 500);
  }
}

export async function actOnVendorSettlementHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.actOnVendorSettlement(req.body);
    sendSuccess(res, data, 'Vendor settlement updated', 200);
  } catch (err: any) {
    sendError(res, 'ACT_VENDOR_SETTLEMENT_FAILED', err.message, 400);
  }
}

export async function getInfluencerSettlementsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getInfluencerSettlements(req.query);
    sendSuccess(res, data, 'Influencer settlements retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_INFLUENCER_SETTLEMENTS_FAILED', err.message, 500);
  }
}

export async function actOnInfluencerSettlementHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.actOnInfluencerSettlement(req.body);
    sendSuccess(res, data, 'Influencer settlement updated', 200);
  } catch (err: any) {
    sendError(res, 'ACT_INFLUENCER_SETTLEMENT_FAILED', err.message, 400);
  }
}

export async function getPayoutRequestsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPayoutRequests(req.query);
    sendSuccess(res, data, 'Payout requests retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_PAYOUT_REQUESTS_FAILED', err.message, 500);
  }
}

export async function savePayoutRequestHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.savePayoutRequest(req.body);
    sendSuccess(res, data, 'Payout request saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_PAYOUT_REQUEST_FAILED', err.message, 400);
  }
}

export async function getPayoutApprovalsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPayoutApprovals(req.query);
    sendSuccess(res, data, 'Payout approvals retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_PAYOUT_APPROVALS_FAILED', err.message, 500);
  }
}

export async function actOnPayoutApprovalHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.actOnPayoutApproval(req.body);
    sendSuccess(res, data, 'Payout approval decision recorded', 200);
  } catch (err: any) {
    sendError(res, 'ACT_PAYOUT_APPROVAL_FAILED', err.message, 400);
  }
}

export async function getSettlementHistoryHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSettlementHistory(req.query);
    sendSuccess(res, data, 'Settlement history retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_SETTLEMENT_HISTORY_FAILED', err.message, 500);
  }
}

export async function getPromotionsRegisterHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPromotionsRegister(req.query);
    sendSuccess(res, data, 'Promotions register retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_PROMOTIONS_FAILED', err.message, 500);
  }
}

export async function savePromotionActivityHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.savePromotionActivity(req.body);
    sendSuccess(res, data, 'Promotion activity saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_PROMOTION_FAILED', err.message, 400);
  }
}

export async function getCouponsRegisterHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getCouponsRegister(req.query);
    sendSuccess(res, data, 'Coupons retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_COUPONS_FAILED', err.message, 500);
  }
}

export async function saveCouponCodeHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveCouponCode(req.body);
    sendSuccess(res, data, 'Coupon saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_COUPON_FAILED', err.message, 400);
  }
}

export async function getDiscountRulesHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getDiscountRules(req.query);
    sendSuccess(res, data, 'Discount rules retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_DISCOUNT_RULES_FAILED', err.message, 500);
  }
}

export async function saveDiscountRuleHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveDiscountRule(req.body);
    sendSuccess(res, data, 'Discount rule saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_DISCOUNT_RULE_FAILED', err.message, 400);
  }
}

export async function getMarketingCampaignsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getMarketingCampaigns(req.query);
    sendSuccess(res, data, 'Marketing campaigns retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_MARKETING_CAMPAIGNS_FAILED', err.message, 500);
  }
}

export async function saveMarketingCampaignHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveMarketingCampaign(req.body);
    sendSuccess(res, data, 'Marketing campaign saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_MARKETING_CAMPAIGN_FAILED', err.message, 400);
  }
}

export async function getPromotionalOffersHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPromotionalOffers(req.query);
    sendSuccess(res, data, 'Promotional offers retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_PROMOTIONAL_OFFERS_FAILED', err.message, 500);
  }
}

export async function savePromotionalOfferHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.savePromotionalOffer(req.body);
    sendSuccess(res, data, 'Promotional offer saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_PROMOTIONAL_OFFER_FAILED', err.message, 400);
  }
}

// ==============================================================================
// Notifications & Communication Suite Handlers
// ==============================================================================

export async function getNotificationDashboardHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getNotificationDashboard(req.query);
    sendSuccess(res, data, 'Notification dashboard retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_NOTIFICATION_DASHBOARD_FAILED', err.message, 500);
  }
}

export async function actOnNotificationDashboardHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.actOnNotificationDashboard(req.body);
    sendSuccess(res, data, 'Notification action processed', 200);
  } catch (err: any) {
    sendError(res, 'ACT_NOTIFICATION_DASHBOARD_FAILED', err.message, 400);
  }
}

export async function getPushNotificationsHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getPushNotifications(req.query);
    sendSuccess(res, data, 'Push notifications retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_PUSH_NOTIFICATIONS_FAILED', err.message, 500);
  }
}

export async function savePushNotificationHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.savePushNotification(req.body);
    sendSuccess(res, data, 'Push notification saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_PUSH_NOTIFICATION_FAILED', err.message, 400);
  }
}

export async function getEmailTemplatesHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getEmailTemplates();
    sendSuccess(res, data, 'Email templates retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_EMAIL_TEMPLATES_FAILED', err.message, 500);
  }
}

export async function saveEmailTemplateHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveEmailTemplate(req.body);
    sendSuccess(res, data, 'Email template saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_EMAIL_TEMPLATE_FAILED', err.message, 400);
  }
}

export async function getSmsTemplatesHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSmsTemplates();
    sendSuccess(res, data, 'SMS templates retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_SMS_TEMPLATES_FAILED', err.message, 500);
  }
}

export async function saveSmsTemplateHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveSmsTemplate(req.body);
    sendSuccess(res, data, 'SMS template saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_SMS_TEMPLATE_FAILED', err.message, 400);
  }
}

export async function getWhatsAppTemplatesHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getWhatsAppTemplates();
    sendSuccess(res, data, 'WhatsApp templates retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_WHATSAPP_TEMPLATES_FAILED', err.message, 500);
  }
}

export async function saveWhatsAppTemplateHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveWhatsAppTemplate(req.body);
    sendSuccess(res, data, 'WhatsApp template saved', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_WHATSAPP_TEMPLATE_FAILED', err.message, 400);
  }
}

export async function getNotificationHistoryHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getNotificationHistory();
    sendSuccess(res, data, 'Notification history retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_NOTIFICATION_HISTORY_FAILED', err.message, 500);
  }
}

export async function getDeliveryLogsHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getDeliveryLogs();
    sendSuccess(res, data, 'Delivery logs retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_DELIVERY_LOGS_FAILED', err.message, 500);
  }
}

export async function retryDeliveryLogEventHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.retryDeliveryLogEvent(req.body);
    sendSuccess(res, data, 'Retry queued for delivery event', 200);
  } catch (err: any) {
    sendError(res, 'RETRY_DELIVERY_LOG_FAILED', err.message, 400);
  }
}

// ==============================================================================
// SUPPORT MANAGEMENT SUITE HANDLERS
// ==============================================================================

export async function getSupportDashboardHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSupportDashboard();
    sendSuccess(res, data, 'Support dashboard retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_SUPPORT_DASHBOARD_FAILED', err.message, 500);
  }
}

export async function getCustomerTicketsHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getCustomerTickets();
    sendSuccess(res, data, 'Customer tickets retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_CUSTOMER_TICKETS_FAILED', err.message, 500);
  }
}

export async function saveCustomerTicketHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveCustomerTicket(req.body);
    sendSuccess(res, data, 'Customer ticket updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_CUSTOMER_TICKET_FAILED', err.message, 400);
  }
}

export async function getVendorTicketsHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getVendorTickets();
    sendSuccess(res, data, 'Vendor tickets retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_VENDOR_TICKETS_FAILED', err.message, 500);
  }
}

export async function saveVendorTicketHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveVendorTicket(req.body);
    sendSuccess(res, data, 'Vendor ticket updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_VENDOR_TICKET_FAILED', err.message, 400);
  }
}

export async function getAgentTicketsHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getAgentTickets();
    sendSuccess(res, data, 'Agent tickets retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_AGENT_TICKETS_FAILED', err.message, 500);
  }
}

export async function saveAgentTicketHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveAgentTicket(req.body);
    sendSuccess(res, data, 'Agent ticket updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_AGENT_TICKET_FAILED', err.message, 400);
  }
}

export async function getSupportComplaintsHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSupportComplaints();
    sendSuccess(res, data, 'Complaints retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_COMPLAINTS_FAILED', err.message, 500);
  }
}

export async function saveSupportComplaintHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveSupportComplaint(req.body);
    sendSuccess(res, data, 'Complaint updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_COMPLAINT_FAILED', err.message, 400);
  }
}

export async function getSupportDisputesHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSupportDisputes();
    sendSuccess(res, data, 'Disputes retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_DISPUTES_FAILED', err.message, 500);
  }
}

export async function saveSupportDisputeHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveSupportDispute(req.body);
    sendSuccess(res, data, 'Dispute updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_DISPUTE_FAILED', err.message, 400);
  }
}

export async function getSupportEscalationsHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSupportEscalations();
    sendSuccess(res, data, 'Escalations retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_ESCALATIONS_FAILED', err.message, 500);
  }
}

export async function saveSupportEscalationHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.saveSupportEscalation(req.body);
    sendSuccess(res, data, 'Escalation updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_ESCALATION_FAILED', err.message, 400);
  }
}

export async function getSupportHistoryHandler(_req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.getSupportHistory();
    sendSuccess(res, data, 'Support history retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_SUPPORT_HISTORY_FAILED', err.message, 500);
  }
}

export async function actOnSupportHistoryHandler(req: Request, res: Response): Promise<void> {
  try {
    const data = await adminService.actOnSupportHistory(req.body);
    sendSuccess(res, data, 'Support history review action recorded', 200);
  } catch (err: any) {
    sendError(res, 'ACT_SUPPORT_HISTORY_FAILED', err.message, 400);
  }
}

// ==============================================================================
// REPORTS & ANALYTICS SUITE HANDLER
// ==============================================================================

export async function getAnalyticsReportSuiteHandler(req: Request, res: Response): Promise<void> {
  try {
    const reportKey = String(req.params.reportKey || 'sales');
    const data = await adminService.getAnalyticsReportSuite(reportKey, req.query);
    sendSuccess(res, data, 'Analytics report retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_ANALYTICS_REPORT_FAILED', err.message, 500);
  }
}

// ==============================================================================
// USER & ACCESS MANAGEMENT SUITE HANDLERS
// ==============================================================================

export async function getUserAccessStateHandler(req: Request, res: Response): Promise<void> {
  try {
    const section = String(req.params.section || 'admin-users');
    const data = await adminService.getUserAccessState(section);
    sendSuccess(res, data, 'User and access state retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_USER_ACCESS_FAILED', err.message, 500);
  }
}

export async function saveUserAccessStateHandler(req: Request, res: Response): Promise<void> {
  try {
    const section = String(req.params.section || 'admin-users');
    const data = await adminService.saveUserAccessState(section, req.body);
    sendSuccess(res, data, 'User and access state updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_USER_ACCESS_FAILED', err.message, 400);
  }
}

// ==============================================================================
// SECURITY & AUDIT SUITE HANDLERS
// ==============================================================================

export async function getSecurityAuditStateHandler(req: Request, res: Response): Promise<void> {
  try {
    const section = String(req.params.section || 'audit-logs');
    const data = await adminService.getSecurityAuditState(section);
    sendSuccess(res, data, 'Security and audit state retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_SECURITY_AUDIT_FAILED', err.message, 500);
  }
}

export async function saveSecurityAuditStateHandler(req: Request, res: Response): Promise<void> {
  try {
    const section = String(req.params.section || 'audit-logs');
    const data = await adminService.saveSecurityAuditState(section, req.body);
    sendSuccess(res, data, 'Security and audit state updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_SECURITY_AUDIT_FAILED', err.message, 400);
  }
}

// ==============================================================================
// SYSTEM OPERATIONS SUITE HANDLERS
// ==============================================================================

export async function getSystemOpsStateHandler(req: Request, res: Response): Promise<void> {
  try {
    const section = String(req.params.section || 'overview');
    const data = await adminService.getSystemOpsState(section);
    sendSuccess(res, data, 'System operations state retrieved', 200);
  } catch (err: any) {
    sendError(res, 'GET_SYSTEM_OPS_FAILED', err.message, 500);
  }
}

export async function saveSystemOpsStateHandler(req: Request, res: Response): Promise<void> {
  try {
    const section = String(req.params.section || 'overview');
    const data = await adminService.saveSystemOpsState(section, req.body);
    sendSuccess(res, data, 'System operations state updated', 200);
  } catch (err: any) {
    sendError(res, 'SAVE_SYSTEM_OPS_FAILED', err.message, 400);
  }
}
