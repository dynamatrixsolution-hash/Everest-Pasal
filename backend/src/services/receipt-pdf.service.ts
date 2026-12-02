// ==============================================================================
// EVEREST PASAL - SERVER-SIDE PDF RECEIPT SERVICE (pdfkit)
// Generates real binary %PDF- receipts for Orders (M1) & Payments (M4)
// Preserves 13% Nepal VAT-inclusive calculation & DB-recorded totals
// ==============================================================================

import PDFDocument from 'pdfkit';
import { query } from '../db.js';

export interface ReceiptCompanyInfo {
  name: string;
  legalName?: string;
  panVatNo: string;
  address?: string;
  email?: string;
  website?: string;
}

export interface ReceiptDocumentData {
  receiptType: 'ORDER_RECEIPT' | 'PAYMENT_RECEIPT';
  receiptNumber: string;
  issuedAt: Date | string;
  company?: ReceiptCompanyInfo;
  order: {
    id: string;
    orderNumber: string;
    placedAt: Date | string;
    status: string;
    paymentStatus: string;
    paymentMethod: string;
    fulfillmentStatus?: string;
    currency?: string;
    couponCode?: string | null;
    cancellationReason?: string | null;
    cancelledAt?: Date | string | null;
  };
  customer: {
    name: string;
    email?: string | null;
    phone?: string | null;
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    province?: string | null;
    country?: string | null;
  };
  vendors: Array<{
    merchantId: string;
    merchantName: string;
    storeName?: string | null;
    panVatNo?: string | null;
    merchantOrderNo?: string | null;
    status?: string | null;
    subtotal?: number;
    discountAmount?: number;
    totalAmount?: number;
  }>;
  items: Array<{
    productName: string;
    sku?: string | null;
    vendorName?: string | null;
    quantity: number;
    unitPrice: number;
    discountAmount?: number;
    taxAmount?: number;
    lineTotal: number;
  }>;
  totals: {
    subtotalAmount: number;
    discountAmount: number;
    shippingAmount: number;
    taxableAmount?: number;
    taxAmount: number;
    grandTotal: number;
    amountPaid?: number;
    refundAmount?: number;
    refundStatus?: string | null;
  };
  payment?: {
    transactionId?: string | null;
    paymentIntentNo?: string | null;
    providerName?: string | null;
    providerCode?: string | null;
    providerTxnId?: string | null;
    status?: string | null;
    txnType?: string | null;
    processedAt?: Date | string | null;
    amount?: number | null;
  };
}

const DEFAULT_COMPANY_INFO: ReceiptCompanyInfo = {
  name: 'Everest Pasal',
  legalName: 'Everest Pasal Pvt. Ltd.',
  panVatNo: '609821435',
  address: 'Durbar Marg, Kathmandu, Nepal',
  email: 'support@everestpasal.com',
  website: 'https://everestpasal.com',
};

export async function resolveCompanyReceiptBranding(
  companyCode: string = 'EP_NEPAL'
): Promise<ReceiptCompanyInfo> {
  try {
    const rows = await query<{
      company_name: string | null;
      legal_name: string | null;
      tax_registration_no: string | null;
      website_url: string | null;
      address_line1: string | null;
      city_code: string | null;
    }>(
      `SELECT c.company_name, c.legal_name, c.tax_registration_no, c.website_url,
              a.address_line1, a.city_code
       FROM ep_system.tb_ep_system_company_company_master c
       LEFT JOIN ep_system.tb_ep_system_company_company_address_detail a
         ON a.company_code = c.company_code AND a.active = true
       WHERE c.company_code = $1 AND c.active = true
       ORDER BY a.is_primary DESC NULLS LAST, a.created_at ASC NULLS LAST
       LIMIT 1;`,
      [companyCode]
    );
    const row = rows[0];
    if (!row) return { ...DEFAULT_COMPANY_INFO };

    const addressParts = [row.address_line1, row.city_code].filter(Boolean).join(', ');
    return {
      name: row.company_name || DEFAULT_COMPANY_INFO.name,
      legalName: row.legal_name || row.company_name || DEFAULT_COMPANY_INFO.legalName,
      panVatNo: row.tax_registration_no || DEFAULT_COMPANY_INFO.panVatNo,
      address: addressParts || DEFAULT_COMPANY_INFO.address,
      email: DEFAULT_COMPANY_INFO.email,
      website: row.website_url || DEFAULT_COMPANY_INFO.website,
    };
  } catch {
    return { ...DEFAULT_COMPANY_INFO };
  }
}

function formatMoney(amount: number | null | undefined, currency: string = 'NPR'): string {
  const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `${currency} ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateValue(val: Date | string | null | undefined): string {
  if (!val) return '—';
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

export async function generateReceiptPdfBuffer(data: ReceiptDocumentData): Promise<Buffer> {
  const company = { ...DEFAULT_COMPANY_INFO, ...(data.company || {}) };
  const currency = data.order.currency || 'NPR';

  const subtotalAmount = Math.max(0, Number(data.totals.subtotalAmount) || 0);
  const discountAmount = Math.max(0, Number(data.totals.discountAmount) || 0);
  const shippingAmount = Math.max(0, Number(data.totals.shippingAmount) || 0);
  const grandTotal = Math.max(0, Number(data.totals.grandTotal) || 0);

  // 13% Nepal VAT-inclusive calculation preserved
  const netTaxInclusive = Math.max(0, subtotalAmount - discountAmount);
  const vatAmount =
    Number(data.totals.taxAmount) > 0
      ? Math.round(Number(data.totals.taxAmount) * 100) / 100
      : Math.round((netTaxInclusive - netTaxInclusive / 1.13) * 100) / 100;
  const taxableAmount =
    data.totals.taxableAmount !== undefined
      ? Math.round(Number(data.totals.taxableAmount) * 100) / 100
      : Math.round((netTaxInclusive - vatAmount) * 100) / 100;

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        info: {
          Title: `${company.name} Receipt - ${data.order.orderNumber}`,
          Author: company.legalName || company.name,
          Subject: `Tax & Order Receipt ${data.receiptNumber}`,
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err: Error) => reject(err));

      const pageLeft = 40;
      const pageRight = 555;
      const pageWidth = pageRight - pageLeft;

      // ------------------------------------------------------------------
      // 1. HEADER BANNER (Everest Pasal Branding)
      // ------------------------------------------------------------------
      doc.rect(pageLeft, 36, pageWidth, 74).fill('#0D47A1');
      doc.rect(pageLeft, 110, pageWidth, 4).fill('#E12B38');

      doc
        .fillColor('#FFFFFF')
        .font('Helvetica-Bold')
        .fontSize(20)
        .text(company.name, pageLeft + 16, 48, { width: 290 });

      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#DCE8FF')
        .text(
          `${company.legalName || company.name} | PAN/VAT: ${company.panVatNo}`,
          pageLeft + 16,
          73,
          { width: 310 }
        )
        .text(
          `${company.address || 'Kathmandu, Nepal'}${company.website ? ` | ${company.website}` : ''}`,
          pageLeft + 16,
          87,
          { width: 310 }
        );

      const receiptLabel =
        data.receiptType === 'PAYMENT_RECEIPT' ? 'PAYMENT RECEIPT' : 'OFFICIAL TAX RECEIPT';
      doc
        .fillColor('#FFFFFF')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(receiptLabel, pageLeft + 315, 48, { width: 185, align: 'right' });

      doc
        .font('Helvetica')
        .fontSize(8.5)
        .fillColor('#DCE8FF')
        .text(`Receipt #: ${data.receiptNumber}`, pageLeft + 315, 66, {
          width: 185,
          align: 'right',
        })
        .text(`Issued: ${formatDateValue(data.issuedAt)}`, pageLeft + 315, 80, {
          width: 185,
          align: 'right',
        })
        .text(`Order Status: ${data.order.status}`, pageLeft + 315, 93, {
          width: 185,
          align: 'right',
        });

      doc.y = 128;

      // ------------------------------------------------------------------
      // 2. ORDER / PAYMENT & CUSTOMER METADATA GRID
      // ------------------------------------------------------------------
      const gridTop = doc.y;
      const colGap = 15;
      const colWidth = (pageWidth - colGap) / 2;
      const leftX = pageLeft;
      const rightX = pageLeft + colWidth + colGap;

      // Left box: Order & Payment Details
      const orderBoxLines: Array<[string, string]> = [
        ['Order Number:', data.order.orderNumber],
        ['Order Date:', formatDateValue(data.order.placedAt)],
        ['Order Status:', data.order.status],
        ['Payment Method:', data.order.paymentMethod || 'COD'],
        ['Payment Status:', data.order.paymentStatus || 'PENDING'],
      ];
      if (data.order.fulfillmentStatus) {
        orderBoxLines.push(['Fulfillment:', data.order.fulfillmentStatus]);
      }
      if (data.payment?.transactionId || data.payment?.providerTxnId) {
        orderBoxLines.push([
          'Transaction ID:',
          String(data.payment.providerTxnId || data.payment.transactionId),
        ]);
      }
      if (data.payment?.paymentIntentNo) {
        orderBoxLines.push(['Payment Ref:', data.payment.paymentIntentNo]);
      }

      // Right box: Customer & Delivery Address
      const addrLines = [
        data.customer.addressLine1,
        data.customer.addressLine2,
        [data.customer.city, data.customer.province, data.customer.country]
          .filter(Boolean)
          .join(', '),
      ].filter(Boolean);

      const custBoxLines: Array<[string, string]> = [
        ['Customer:', data.customer.name || 'Valued Customer'],
        ['Phone:', data.customer.phone || '—'],
        ['Email:', data.customer.email || '—'],
        ['Delivery Address:', addrLines.join(', ') || '—'],
      ];

      const boxHeight = Math.max(orderBoxLines.length, custBoxLines.length) * 15 + 34;

      doc
        .roundedRect(leftX, gridTop, colWidth, boxHeight, 4)
        .fillAndStroke('#F8FAFC', '#CBD5E1');
      doc
        .roundedRect(rightX, gridTop, colWidth, boxHeight, 4)
        .fillAndStroke('#F8FAFC', '#CBD5E1');

      doc
        .fillColor('#0F172A')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text('ORDER & PAYMENT INFORMATION', leftX + 10, gridTop + 10);
      doc.text('CUSTOMER & BILLING / SHIPPING', rightX + 10, gridTop + 10);

      let ly = gridTop + 27;
      for (const [label, value] of orderBoxLines) {
        doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#475569').text(label, leftX + 10, ly, {
          width: 88,
        });
        doc.font('Helvetica').fontSize(8.5).fillColor('#0F172A').text(value, leftX + 98, ly, {
          width: colWidth - 108,
        });
        ly += 15;
      }

      let ry = gridTop + 27;
      for (const [label, value] of custBoxLines) {
        doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#475569').text(label, rightX + 10, ry, {
          width: 88,
        });
        doc.font('Helvetica').fontSize(8.5).fillColor('#0F172A').text(value, rightX + 98, ry, {
          width: colWidth - 108,
        });
        ry += label === 'Delivery Address:' && value.length > 35 ? 24 : 15;
      }

      doc.y = gridTop + boxHeight + 14;

      // ------------------------------------------------------------------
      // 3. VENDOR / STORE SUMMARY (Multi-vendor Marketplace)
      // ------------------------------------------------------------------
      if (data.vendors && data.vendors.length > 0) {
        doc
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .fillColor('#0F172A')
          .text('VENDOR / STORE DETAILS', pageLeft, doc.y);
        doc.y += 6;

        for (const v of data.vendors) {
          if (doc.y > 720) {
            doc.addPage();
            doc.y = 40;
          }
          const vLine = [
            v.storeName && v.storeName !== v.merchantName
              ? `${v.merchantName} (${v.storeName})`
              : v.merchantName,
            v.merchantOrderNo ? `Sub-Order: ${v.merchantOrderNo}` : null,
            v.panVatNo ? `PAN: ${v.panVatNo}` : null,
            v.status ? `Status: ${v.status}` : null,
            v.subtotal !== undefined ? `Subtotal: ${formatMoney(v.subtotal, currency)}` : null,
          ]
            .filter(Boolean)
            .join('  |  ');

          doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#334155')
            .text(`• ${vLine}`, pageLeft + 6, doc.y, { width: pageWidth - 12 });
          doc.y += 3;
        }
        doc.y += 10;
      }

      // ------------------------------------------------------------------
      // 4. LINE ITEMS TABLE
      // ------------------------------------------------------------------
      const drawItemsTableHeader = (yPos: number): number => {
        doc.rect(pageLeft, yPos, pageWidth, 22).fill('#1E293B');
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5);
        doc.text('#', pageLeft + 6, yPos + 7, { width: 20 });
        doc.text('Product / SKU', pageLeft + 26, yPos + 7, { width: 175 });
        doc.text('Vendor', pageLeft + 205, yPos + 7, { width: 95 });
        doc.text('Qty', pageLeft + 302, yPos + 7, { width: 32, align: 'right' });
        doc.text('Unit Price', pageLeft + 338, yPos + 7, { width: 65, align: 'right' });
        doc.text('Discount', pageLeft + 406, yPos + 7, { width: 52, align: 'right' });
        doc.text('Total', pageLeft + 460, yPos + 7, { width: 50, align: 'right' });
        return yPos + 24;
      };

      let tableY = drawItemsTableHeader(doc.y);

      const items = data.items || [];
      if (items.length === 0) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#64748B')
          .text('No line items recorded.', pageLeft + 8, tableY + 6);
        tableY += 24;
      } else {
        items.forEach((item, idx) => {
          if (tableY > 700) {
            doc.addPage();
            tableY = drawItemsTableHeader(40);
          }

          const rowBg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
          const skuLine = item.sku ? `SKU: ${item.sku}` : '';
          const rowHeight = skuLine ? 30 : 22;

          doc.rect(pageLeft, tableY, pageWidth, rowHeight).fill(rowBg);
          doc
            .moveTo(pageLeft, tableY + rowHeight)
            .lineTo(pageRight, tableY + rowHeight)
            .strokeColor('#E2E8F0')
            .lineWidth(0.5)
            .stroke();

          doc.fillColor('#0F172A').font('Helvetica').fontSize(8.5);
          doc.text(String(idx + 1), pageLeft + 6, tableY + 6, { width: 20 });
          doc
            .font('Helvetica-Bold')
            .text(item.productName || 'Item', pageLeft + 26, tableY + 5, {
              width: 175,
              ellipsis: true,
            });
          if (skuLine) {
            doc
              .font('Helvetica')
              .fontSize(7.5)
              .fillColor('#64748B')
              .text(skuLine, pageLeft + 26, tableY + 17, { width: 175, ellipsis: true });
          }

          doc.font('Helvetica').fontSize(8.5).fillColor('#334155');
          doc.text(item.vendorName || 'Everest Direct', pageLeft + 205, tableY + 6, {
            width: 95,
            ellipsis: true,
          });
          doc.text(String(item.quantity), pageLeft + 302, tableY + 6, {
            width: 32,
            align: 'right',
          });
          doc.text(Number(item.unitPrice || 0).toFixed(2), pageLeft + 338, tableY + 6, {
            width: 65,
            align: 'right',
          });
          doc.text(
            Number(item.discountAmount || 0) > 0
              ? `-${Number(item.discountAmount).toFixed(2)}`
              : '0.00',
            pageLeft + 406,
            tableY + 6,
            { width: 52, align: 'right' }
          );
          doc
            .font('Helvetica-Bold')
            .fillColor('#0F172A')
            .text(Number(item.lineTotal || 0).toFixed(2), pageLeft + 460, tableY + 6, {
              width: 50,
              align: 'right',
            });

          tableY += rowHeight;
        });
      }

      doc.y = tableY + 16;

      // ------------------------------------------------------------------
      // 5. FINANCIAL SUMMARY & CANCELLATION / REFUND STATUS
      // ------------------------------------------------------------------
      if (doc.y > 630) {
        doc.addPage();
        doc.y = 40;
      }

      const summaryStartY = doc.y;
      const summaryLeft = pageLeft + 265;
      const summaryWidth = pageWidth - 265;

      const summaryRows: Array<{ label: string; value: string; bold?: boolean }> = [
        { label: 'Items Subtotal', value: formatMoney(subtotalAmount, currency) },
      ];
      if (discountAmount > 0) {
        const promoSuffix = data.order.couponCode ? ` (${data.order.couponCode})` : '';
        summaryRows.push({
          label: `Discount${promoSuffix}`,
          value: `-${formatMoney(discountAmount, currency)}`,
        });
      } else if (data.order.couponCode) {
        summaryRows.push({
          label: `Promo Code (${data.order.couponCode})`,
          value: formatMoney(0, currency),
        });
      }
      summaryRows.push({
        label: 'Delivery / Shipping',
        value: formatMoney(shippingAmount, currency),
      });
      summaryRows.push({
        label: 'Taxable Amount (Excl. VAT)',
        value: formatMoney(taxableAmount, currency),
      });
      summaryRows.push({
        label: '13% Nepal VAT (Included)',
        value: formatMoney(vatAmount, currency),
      });
      summaryRows.push({
        label: 'TOTAL PAYABLE',
        value: formatMoney(grandTotal, currency),
        bold: true,
      });

      if (data.totals.amountPaid !== undefined && data.totals.amountPaid > 0) {
        summaryRows.push({
          label: 'Amount Paid',
          value: formatMoney(data.totals.amountPaid, currency),
        });
      }
      if (data.totals.refundAmount !== undefined && data.totals.refundAmount > 0) {
        summaryRows.push({
          label: `Refund (${data.totals.refundStatus || 'PENDING'})`,
          value: formatMoney(data.totals.refundAmount, currency),
        });
      }

      const summaryHeight = summaryRows.length * 18 + 20;
      doc
        .roundedRect(summaryLeft, summaryStartY, summaryWidth, summaryHeight, 4)
        .fillAndStroke('#F8FAFC', '#CBD5E1');

      let sy = summaryStartY + 10;
      for (const row of summaryRows) {
        if (row.bold) {
          doc
            .moveTo(summaryLeft + 10, sy - 3)
            .lineTo(summaryLeft + summaryWidth - 10, sy - 3)
            .strokeColor('#94A3B8')
            .lineWidth(0.75)
            .stroke();
        }
        doc
          .font(row.bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(row.bold ? 10 : 8.5)
          .fillColor(row.bold ? '#0D47A1' : '#334155')
          .text(row.label, summaryLeft + 10, sy, { width: 135 });
        doc
          .font(row.bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(row.bold ? 10 : 8.5)
          .fillColor(row.bold ? '#0D47A1' : '#0F172A')
          .text(row.value, summaryLeft + 145, sy, { width: summaryWidth - 155, align: 'right' });
        sy += 18;
      }

      // Left side of summary: Cancellation / Refund Notice if applicable
      if (data.order.status === 'CANCELLED' || data.order.cancellationReason || data.totals.refundStatus) {
        const noteBoxWidth = 248;
        doc
          .roundedRect(pageLeft, summaryStartY, noteBoxWidth, 90, 4)
          .fillAndStroke('#FEF2F2', '#FECACA');
        doc
          .font('Helvetica-Bold')
          .fontSize(9)
          .fillColor('#991B1B')
          .text('CANCELLATION / REFUND RECORD', pageLeft + 10, summaryStartY + 10);
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor('#7F1D1D')
          .text(
            `Status: ${data.order.status}${data.totals.refundStatus ? ` | Refund: ${data.totals.refundStatus}` : ''}`,
            pageLeft + 10,
            summaryStartY + 26,
            { width: noteBoxWidth - 20 }
          )
          .text(
            `Reason: ${data.order.cancellationReason || 'Cancelled upon request'}`,
            pageLeft + 10,
            summaryStartY + 41,
            { width: noteBoxWidth - 20 }
          );
        if (data.order.cancelledAt) {
          doc.text(
            `Cancelled At: ${formatDateValue(data.order.cancelledAt)}`,
            pageLeft + 10,
            summaryStartY + 66,
            { width: noteBoxWidth - 20 }
          );
        }
      }

      doc.y = Math.max(summaryStartY + summaryHeight + 22, doc.y + 20);

      // ------------------------------------------------------------------
      // 6. FOOTER
      // ------------------------------------------------------------------
      if (doc.y > 745) {
        doc.addPage();
        doc.y = 700;
      }
      doc
        .moveTo(pageLeft, doc.y)
        .lineTo(pageRight, doc.y)
        .strokeColor('#CBD5E1')
        .lineWidth(0.5)
        .stroke();

      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#64748B')
        .text(
          'Prices include 13% Nepal VAT where applicable. This is an official computer-generated receipt from Everest Pasal.',
          pageLeft,
          doc.y + 8,
          { width: pageWidth, align: 'center' }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export async function generateOrderReceiptPdf(
  order: any,
  companyCode: string = 'EP_NEPAL'
): Promise<Buffer> {
  const company = await resolveCompanyReceiptBranding(companyCode);

  const vendorMap = new Map<
    string,
    {
      merchantId: string;
      merchantName: string;
      storeName?: string | null;
      panVatNo?: string | null;
      merchantOrderNo?: string | null;
      status?: string | null;
      subtotal?: number;
    }
  >();

  for (const vo of order.vendorOrders || []) {
    vendorMap.set(vo.merchantId, {
      merchantId: vo.merchantId,
      merchantName: vo.merchantName || 'Everest Partner',
      storeName: vo.storeName || vo.merchantName || null,
      panVatNo: vo.panVatNo || null,
      merchantOrderNo: vo.merchantOrderNumber || vo.merchantOrderNo || null,
      status: vo.status || order.status,
      subtotal: Number(vo.subtotalAmount ?? vo.totalAmount ?? 0),
    });
  }

  if (vendorMap.size === 0) {
    for (const item of order.items || []) {
      const mId = item.merchantId || 'EVEREST_DIRECT';
      if (!vendorMap.has(mId)) {
        vendorMap.set(mId, {
          merchantId: mId,
          merchantName: item.merchantName || 'Everest Direct',
          status: order.status,
          subtotal: 0,
        });
      }
      const entry = vendorMap.get(mId)!;
      entry.subtotal = (entry.subtotal || 0) + Number(item.lineTotal || 0);
    }
  }

  const receiptData: ReceiptDocumentData = {
    receiptType: 'ORDER_RECEIPT',
    receiptNumber: `RCP-${order.orderNumber || String(order.id).slice(0, 8)}`,
    issuedAt: new Date(),
    company,
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      placedAt: order.placedAt || order.createdAt || new Date(),
      status: order.orderStatus || order.status || 'CONFIRMED',
      paymentStatus: order.paymentStatus || 'PENDING',
      paymentMethod: order.paymentMethod || 'COD',
      fulfillmentStatus: order.fulfillmentStatus,
      currency: order.currency || 'NPR',
      couponCode: order.couponCode || null,
      cancellationReason: order.cancellationReason || null,
      cancelledAt: order.cancelledAt || null,
    },
    customer: {
      name:
        order.customer?.fullName ||
        order.customer?.name ||
        order.address?.recipientName ||
        'Everest Customer',
      email: order.customer?.email || null,
      phone: order.customer?.phone || order.address?.recipientPhone || null,
      addressLine1: order.address?.addressLine1 || null,
      addressLine2: order.address?.addressLine2 || null,
      city: order.address?.cityName || null,
      province: order.address?.provinceName || null,
      country: order.address?.countryCode || 'NPL',
    },
    vendors: Array.from(vendorMap.values()),
    items: (order.items || []).map((it: any) => ({
      productName: it.productName || it.product_name_snapshot || 'Everest Item',
      sku: it.sku || it.sku_snapshot || null,
      vendorName: it.merchantName || 'Everest Direct',
      quantity: Number(it.quantity || 1),
      unitPrice: Number(it.unitPrice || 0),
      discountAmount: Number(it.discountAmount || 0),
      taxAmount: Number(it.taxAmount || 0),
      lineTotal: Number(it.lineTotal || 0),
    })),
    totals: {
      subtotalAmount: Number(order.subtotalAmount || 0),
      discountAmount: Number(order.discountAmount || 0),
      shippingAmount: Number(order.shippingAmount || 0),
      taxAmount: Number(order.taxAmount || 0),
      grandTotal: Number(order.grandTotal || 0),
      refundStatus: order.refundStatus || null,
      refundAmount: order.refundAmount !== undefined ? Number(order.refundAmount) : undefined,
    },
    payment: order.payment
      ? {
          transactionId: order.payment.transactionId || null,
          paymentIntentNo: order.payment.paymentIntentNo || null,
          providerCode: order.payment.providerCode || order.paymentMethod || null,
          providerTxnId: order.payment.providerTxnId || null,
          status: order.payment.status || order.paymentStatus || null,
        }
      : undefined,
  };

  return generateReceiptPdfBuffer(receiptData);
}

export async function generatePaymentReceiptPdf(
  order: any,
  paymentRecord: any,
  companyCode: string = 'EP_NEPAL'
): Promise<Buffer> {
  const company = await resolveCompanyReceiptBranding(companyCode);

  const receiptData: ReceiptDocumentData = {
    receiptType: 'PAYMENT_RECEIPT',
    receiptNumber: `PAY-${paymentRecord.paymentIntentNo || String(paymentRecord.paymentIntentId || order.id).slice(0, 8)}`,
    issuedAt: paymentRecord.processedAt || paymentRecord.createdAt || new Date(),
    company,
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      placedAt: order.placedAt || order.createdAt || new Date(),
      status: order.orderStatus || order.status || 'CONFIRMED',
      paymentStatus: paymentRecord.txnStatus || paymentRecord.intentStatus || order.paymentStatus || 'PENDING',
      paymentMethod: paymentRecord.providerName || paymentRecord.providerCode || order.paymentMethod || 'COD',
      fulfillmentStatus: order.fulfillmentStatus,
      currency: order.currency || 'NPR',
      couponCode: order.couponCode || null,
    },
    customer: {
      name:
        order.customer?.fullName ||
        order.customer?.name ||
        order.address?.recipientName ||
        'Everest Customer',
      email: order.customer?.email || null,
      phone: order.customer?.phone || order.address?.recipientPhone || null,
      addressLine1: order.address?.addressLine1 || null,
      addressLine2: order.address?.addressLine2 || null,
      city: order.address?.cityName || null,
      province: order.address?.provinceName || null,
      country: order.address?.countryCode || 'NPL',
    },
    vendors: (order.vendorOrders || []).map((vo: any) => ({
      merchantId: vo.merchantId,
      merchantName: vo.merchantName || vo.storeName || 'Everest Direct',
      storeName: vo.storeName || vo.merchantName,
      panVatNo: vo.panVatNo || null,
      merchantOrderNo: vo.merchantOrderNumber,
      status: vo.status,
      subtotal: Number(vo.subtotalAmount || 0),
      discountAmount: Number(vo.discountAmount || 0),
      totalAmount: Number(vo.totalAmount || 0),
    })),
    items: (order.items || []).map((it: any) => ({
      productName: it.productName || 'Everest Item',
      sku: it.sku || null,
      vendorName: it.merchantName || 'Everest Direct',
      quantity: Number(it.quantity || 1),
      unitPrice: Number(it.unitPrice || 0),
      discountAmount: Number(it.discountAmount || 0),
      taxAmount: Number(it.taxAmount || 0),
      lineTotal: Number(it.lineTotal || 0),
    })),
    totals: {
      subtotalAmount: Number(order.subtotalAmount || 0),
      discountAmount: Number(order.discountAmount || 0),
      shippingAmount: Number(order.shippingAmount || 0),
      taxAmount: Number(order.taxAmount || 0),
      grandTotal: Number(order.grandTotal || 0),
      amountPaid: Number(paymentRecord.amount ?? order.grandTotal ?? 0),
      refundStatus: order.refundStatus || null,
      refundAmount: order.refundAmount !== undefined ? Number(order.refundAmount) : undefined,
    },
    payment: {
      transactionId: paymentRecord.txnId || paymentRecord.paymentIntentId || null,
      paymentIntentNo: paymentRecord.paymentIntentNo || null,
      providerName: paymentRecord.providerName || null,
      providerCode: paymentRecord.providerCode || null,
      providerTxnId: paymentRecord.providerTxnId || null,
      status: paymentRecord.txnStatus || paymentRecord.intentStatus || order.paymentStatus || null,
      txnType: paymentRecord.txnType || 'SALE',
      processedAt: paymentRecord.processedAt || paymentRecord.createdAt || null,
      amount: Number(paymentRecord.amount || 0),
    },
  };

  return generateReceiptPdfBuffer(receiptData);
}
