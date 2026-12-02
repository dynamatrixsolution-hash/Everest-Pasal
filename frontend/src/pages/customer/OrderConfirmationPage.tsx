// ==============================================================================
// EVEREST PASAL - DEDICATED ORDER CONFIRMATION PAGE
// Fetches real order & payment details from PostgreSQL via /api/v1/orders/:id
// Refreshing never duplicates orders; enforces authenticated customer ownership
// ==============================================================================

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Package,
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowRight,
  Store,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.js';
import { useRouter } from '../../router/index.js';

interface OrderConfirmationPageProps {
  orderId: string;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ orderId }) => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { navigate } = useRouter();

  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingReceipt, setDownloadingReceipt] = useState<boolean>(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/order-confirmation/${orderId}`)}`);
      return;
    }

    let active = true;
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        const res: any = await ApiClient.get(`/api/v1/orders/${encodeURIComponent(orderId)}`);
        const fetched = res?.data?.order || res?.order || res?.data || null;
        if (!active) return;
        if (!fetched?.id) {
          setError('Order could not be found.');
          setOrder(null);
        } else {
          setOrder(fetched);
        }
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Unable to load order confirmation details.');
        setOrder(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrder();
    return () => {
      active = false;
    };
  }, [orderId, isAuthenticated, authLoading]);

  const handleDownloadReceipt = async () => {
    if (!order?.id) return;
    try {
      setDownloadingReceipt(true);
      setReceiptError(null);
      const safeOrderNo = String(order.orderNumber || order.id).replace(/[^a-zA-Z0-9_-]/g, '_');
      await ApiClient.downloadBinary(
        `/api/v1/orders/${encodeURIComponent(order.id)}/receipt`,
        `Everest-Pasal-Receipt-${safeOrderNo}.pdf`
      );
    } catch (err: any) {
      setReceiptError(err?.message || 'Failed to download receipt PDF.');
    } finally {
      setDownloadingReceipt(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div style={{ backgroundColor: '#FAF3E9', minHeight: '70vh', padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '48px 24px', border: '1px solid #EDE8E1' }}>
          <p style={{ fontSize: '15px', color: '#475569', margin: 0 }}>Loading your order confirmation...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ backgroundColor: '#FAF3E9', minHeight: '70vh', padding: '60px 20px' }}>
        <div style={{ maxWidth: '560px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '40px 28px', border: '1px solid #FECACA', textAlign: 'center' }}>
          <AlertTriangle size={42} color="#DC2626" style={{ marginBottom: '14px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: '0 0 8px 0' }}>
            Order Confirmation Unavailable
          </h2>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 24px 0' }}>
            {error || 'We could not retrieve this order.'}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
            >
              Go to My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              style={{ backgroundColor: '#FFFFFF', color: '#334155', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '10px 20px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const payStatusUpper = String(order.paymentStatus || '').toUpperCase();
  const isPaymentFailed = payStatusUpper === 'FAILED' || payStatusUpper === 'DECLINED';
  const isPaymentPending = !isPaymentFailed && !['PAID', 'SUCCEEDED', 'CAPTURED', 'SETTLED'].includes(payStatusUpper);

  const placedDateStr = new Date(order.placedAt || order.createdAt || Date.now()).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const addr = order.address;
  const vendorOrders: any[] = Array.isArray(order.vendorOrders) ? order.vendorOrders : [];
  const items: any[] = Array.isArray(order.items) ? order.items : [];

  return (
    <div style={{ backgroundColor: '#FAF3E9', minHeight: '80vh', padding: '36px 20px 72px 20px', fontFamily: "'Poppins', sans-serif" }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        {/* Header Status Card */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #EDE8E1', padding: '32px', marginBottom: '20px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            {isPaymentFailed ? (
              <AlertTriangle size={52} color="#DC2626" />
            ) : isPaymentPending ? (
              <Clock size={52} color="#D97706" />
            ) : (
              <CheckCircle2 size={52} color="#16A34A" />
            )}
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '0 0 8px 0' }}>
            {isPaymentFailed
              ? 'Order Created — Payment Failed'
              : 'Thank you! Your order has been placed.'}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 18px 0' }}>
            Order <strong>{order.orderNumber}</strong> placed on {placedDateStr}
          </p>

          <div style={{ display: 'inline-flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ backgroundColor: '#EDF4FC', color: '#0B4EA2', padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700 }}>
              Order Status: {String(order.orderStatus || order.status).replace(/_/g, ' ')}
            </span>
            <span
              style={{
                backgroundColor: isPaymentFailed ? '#FEE2E2' : isPaymentPending ? '#FEF3C7' : '#DCFCE7',
                color: isPaymentFailed ? '#DC2626' : isPaymentPending ? '#D97706' : '#16A34A',
                padding: '5px 12px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              Payment: {order.paymentMethod} ({order.paymentStatus})
            </span>
          </div>

          {receiptError && (
            <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginTop: '14px' }}>
              {receiptError}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '24px' }}>
            <button
              type="button"
              onClick={handleDownloadReceipt}
              disabled={downloadingReceipt}
              style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '10px 18px', fontSize: '13px', fontWeight: 700, cursor: downloadingReceipt ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
            >
              <Download size={15} />
              <span>{downloadingReceipt ? 'Generating PDF...' : 'Download Order Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/orders/${encodeURIComponent(order.orderNumber || order.id)}/track`)}
              style={{ backgroundColor: '#FFFFFF', color: '#0B4EA2', border: '1.5px solid #0B4EA2', borderRadius: '8px', padding: '9px 18px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
            >
              <Package size={15} />
              <span>View Order Details</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              style={{ backgroundColor: '#FFFFFF', color: '#334155', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '9px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Go to My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              style={{ backgroundColor: '#E12B38', color: '#FFFFFF', border: 'none', borderRadius: '8px', padding: '10px 18px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ShoppingBag size={15} />
              <span>Continue Shopping</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Customer, Delivery & Payment Info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #EDE8E1', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, color: '#111827', marginBottom: '10px' }}>
              <MapPin size={16} color="#0B4EA2" />
              <span>Customer & Delivery Address</span>
            </div>
            <div style={{ fontSize: '13px', color: '#1E293B', fontWeight: 600, marginBottom: '4px' }}>
              {order.customer?.fullName || addr?.recipientName || 'Customer'}
            </div>
            {(order.customer?.phone || addr?.recipientPhone) && (
              <div style={{ fontSize: '12.5px', color: '#64748B', marginBottom: '4px' }}>
                Phone: {addr?.recipientPhone || order.customer?.phone}
              </div>
            )}
            {order.customer?.email && (
              <div style={{ fontSize: '12.5px', color: '#64748B', marginBottom: '6px' }}>
                Email: {order.customer.email}
              </div>
            )}
            {addr ? (
              <div style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.5 }}>
                {addr.addressLine1}
                {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                {addr.cityName ? `, ${addr.cityName}` : ''}
                {addr.provinceName ? `, ${addr.provinceName}` : ''}
                {addr.postalCode ? ` (${addr.postalCode})` : ''}
              </div>
            ) : (
              <div style={{ fontSize: '12.5px', color: '#64748B' }}>Address on file</div>
            )}
          </div>

          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #EDE8E1', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 800, color: '#111827', marginBottom: '10px' }}>
              <CreditCard size={16} color="#0B4EA2" />
              <span>Payment & Vendor Breakdown</span>
            </div>
            <div style={{ fontSize: '12.5px', color: '#475569', marginBottom: '6px' }}>
              Method: <strong>{order.paymentMethod || 'COD'}</strong> · Status: <strong>{order.paymentStatus}</strong>
            </div>
            {order.payment?.paymentIntentNo && (
              <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '10px' }}>
                Payment Ref: {order.payment.paymentIntentNo}
              </div>
            )}
            {vendorOrders.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid #F1F5F9', paddingTop: '10px' }}>
                {vendorOrders.map((vo: any) => (
                  <div key={vo.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#334155' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Store size={13} color="#64748B" />
                      <span>{vo.storeName || vo.merchantName}</span>
                    </span>
                    <span style={{ fontWeight: 700 }}>Rs {Number(vo.totalAmount || 0).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Ordered Items & Totals */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #EDE8E1', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#111827', margin: '0 0 14px 0' }}>
            Ordered Items ({items.length})
          </h3>
          <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '18px' }}>
            {items.map((it: any, idx: number) => (
              <div
                key={it.id || idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderBottom: idx < items.length - 1 ? '1px solid #F1F5F9' : 'none',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#111827' }}>{it.productName}</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Sold by: {it.merchantName || 'Everest Direct'} · Qty: {it.quantity} × Rs {Number(it.unitPrice || 0).toLocaleString()}
                    {Number(it.discountAmount || 0) > 0 ? ` · Discount: -Rs ${Number(it.discountAmount).toLocaleString()}` : ''}
                  </div>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827', whiteSpace: 'nowrap' }}>
                  Rs {Number(it.lineTotal || 0).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div style={{ maxWidth: '340px', marginLeft: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
              <span>Subtotal</span>
              <span>Rs {Number(order.subtotalAmount || 0).toLocaleString()}</span>
            </div>
            {Number(order.discountAmount || 0) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A', fontWeight: 600 }}>
                <span>Promo Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>- Rs {Number(order.discountAmount).toLocaleString()}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
              <span>Delivery Charges</span>
              <span>Rs {Number(order.shippingAmount || 0).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B', fontSize: '12px' }}>
              <span>Included VAT (13%)</span>
              <span>Rs {Number(order.taxAmount || 0).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: '#111827', borderTop: '1.5px solid #E2E8F0', paddingTop: '10px', marginTop: '4px' }}>
              <span>Total Payable</span>
              <span>Rs {Number(order.grandTotal || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
