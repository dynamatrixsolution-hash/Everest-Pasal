// ==============================================================================
// EVEREST PASAL - CART & CHECKOUT FLOW (Images 1, 2, 3 Mockups)
// Multi-step Checkout: Cart Review -> Order Details & Stepper -> Order Confirmation
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { ApiClient } from '../../api/client.js';
import { useRouter, Link } from '../../router/index.js';

interface CartCheckoutPageProps {
  onOrderPlaced?: (orderId: string) => void;
  onContinueShopping?: () => void;
}

export const CartCheckoutPage: React.FC<CartCheckoutPageProps> = ({
  onOrderPlaced,
}) => {
  const { cart, updateQuantity, removeItem, refreshCart, addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { navigate } = useRouter();

  // Current Step: 'cart' (Image 2) | 'checkout' (Image 1) | 'confirmation'
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmation'>('cart');
  // Track unchecked items (all real cart items selected by default)
  const [selectedItemIds, setSelectedItemIds] = useState<Record<string, boolean>>({});

  // Promo Code State (Validated live against Backend Vendor/Admin/Platform Coupons)
  const [showPromoBox, setShowPromoBox] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string>('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [promoBreakdown, setPromoBreakdown] = useState<{
    couponCode: string;
    ownerType: 'VENDOR' | 'PLATFORM';
    merchantId: string | null;
    merchantName: string | null;
    eligibleSubtotal: number;
    productDiscountAmount: number;
    shippingDiscountAmount: number;
    discountAmount: number;
    vendorDiscounts: Record<string, number>;
  } | null>(null);
  const [promoMessage, setPromoMessage] = useState<string>('');
  const [promoError, setPromoError] = useState<string>('');
  const [isApplyingPromo, setIsApplyingPromo] = useState<boolean>(false);

  // Saved Customer Addresses & Checkout Details State
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [addressLoaded, setAddressLoaded] = useState<boolean>(false);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState<boolean>(false);
  const [isSavingNewAddress, setIsSavingNewAddress] = useState<boolean>(false);
  const [newAddrError, setNewAddrError] = useState<string>('');
  const [newAddrForm, setNewAddrForm] = useState({
    recipientName: '',
    phoneNo: '',
    addressLine1: '',
    city: 'Kathmandu',
    stateProvince: 'Bagmati',
    postalCode: '44600',
    isDefault: true,
  });
  const [deliveryMethod, setDeliveryMethod] = useState<string>('Standard delivery · 3-5 business days');
  const [paymentMethod, setPaymentMethod] = useState<string>('eSewa / Khalti / Cash on Delivery');
  const [selectedPaymentGateway, setSelectedPaymentGateway] = useState<'COD' | 'ESEWA' | 'KHALTI'>('COD');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [checkoutError, setCheckoutError] = useState<string>('');
  const [placedOrderId, setPlacedOrderId] = useState<string>('');
  const [checkoutIdemKey, setCheckoutIdemKey] = useState<string>(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `chk_${crypto.randomUUID()}`
      : `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  // Interactive In-Page Edit Modals
  const [editingModal, setEditingModal] = useState<'address' | 'delivery' | 'payment' | null>(null);
  const [tempAddress, setTempAddress] = useState<string>('');

  const formatCustomerAddress = (a: any): string => {
    const parts = [
      a.recipient_name,
      a.address_line1,
      a.city_code,
      a.address_line2,
      a.postal_code,
    ].filter((v) => v && String(v).trim());
    const base = parts.join(', ');
    return a.recipient_phone ? `${base} (${a.recipient_phone})` : base;
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedAddresses([]);
      setSelectedAddressId('');
      setDeliveryAddress('');
      setAddressLoaded(true);
      return;
    }

    let mounted = true;
    const loadAddressesAndProfile = async () => {
      try {
        const [addrRes, profRes] = await Promise.all([
          ApiClient.get<any>('/api/v1/customer/addresses').catch(() => null),
          ApiClient.get<any>('/api/v1/customer/profile').catch(() => null),
        ]);
        if (!mounted) return;

        const addrList = Array.isArray(addrRes)
          ? addrRes
          : Array.isArray(addrRes?.data)
            ? addrRes.data
            : [];

        if (addrList.length > 0) {
          setSavedAddresses(addrList);
          const defaultAddr = addrList.find((a: any) => a.is_default) || addrList[0];
          setSelectedAddressId(defaultAddr.id || '');
          setDeliveryAddress(formatCustomerAddress(defaultAddr));
        } else {
          setSavedAddresses([]);
          const profile = profRes?.data || profRes;
          const profileAddr = profile?.address ? String(profile.address).trim() : '';
          setDeliveryAddress(profileAddr);
        }
      } finally {
        if (mounted) setAddressLoaded(true);
      }
    };

    loadAddressesAndProfile();
    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  // Strictly real cart items from CartContext (no dummy fallback products)
  const displayItems =
    cart && cart.items.length > 0
      ? cart.items.map((it, idx) => ({
          id: it.id || `item-${idx + 1}`,
          offerId: it.offerId,
          productId: it.offer?.product?.id || '',
          merchantId: it.offer?.organization?.id || 'EVEREST_DIRECT',
          title: it.offer.title,
          tag: it.offer.organization?.tradeName || it.offer.organization?.legalName || 'Everest Direct',
          description: (it.offer.product as any)?.description || 'Verified marketplace listing.',
          unitPrice: Number(it.unitPrice) || 0,
          comparePrice: Number((it.offer as any)?.compareAtPrice) || 0,
          discountBadge: '',
          quantity: it.quantity || 1,
          variantType: 'Option',
          variantValue: 'Standard',
          imageUrl: it.offer.product?.media?.[0]?.url || '/images/cat_smartwatch.jpg',
        }))
      : [];

  // Selected items & pricing calculations
  const selectedItems = displayItems.filter((item) => selectedItemIds[item.id] ?? true);
  const selectedCount = selectedItems.length;
  const selectedTotalQty = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = selectedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = selectedItems.length > 0 ? 100 : 0;
  const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  // Vendor-level breakdown (keeps each vendor's subtotal & discount isolated)
  const vendorGroups = (() => {
    const map = new Map<string, { merchantId: string; merchantName: string; subtotal: number; discount: number }>();
    for (const item of selectedItems) {
      const existing = map.get(item.merchantId);
      const lineGross = item.unitPrice * item.quantity;
      if (existing) {
        existing.subtotal += lineGross;
      } else {
        map.set(item.merchantId, {
          merchantId: item.merchantId,
          merchantName: item.tag,
          subtotal: lineGross,
          discount: 0,
        });
      }
    }
    if (promoBreakdown?.vendorDiscounts) {
      for (const [mId, disc] of Object.entries(promoBreakdown.vendorDiscounts)) {
        const grp = map.get(mId);
        if (grp) {
          grp.discount = Number(disc || 0);
        }
      }
    }
    return Array.from(map.values());
  })();

  const selectedItemsSignature = selectedItems
    .map((it) => `${it.id}:${it.quantity}:${it.unitPrice}:${it.merchantId}`)
    .join('|');

  const validatePromoAgainstItems = async (codeToValidate: string) => {
    const code = codeToValidate.trim().toUpperCase();
    if (!code) {
      setPromoError('Please enter a promo code.');
      setPromoMessage('');
      return;
    }
    if (selectedItems.length === 0) {
      setPromoError('Select at least one product before applying a promo code.');
      setPromoMessage('');
      return;
    }

    try {
      setIsApplyingPromo(true);
      setPromoError('');
      setPromoMessage('');
      const res: any = await ApiClient.post('/api/v1/pricing/coupons/validate', {
        code,
        subtotal,
        shippingFee,
        items: selectedItems.map((it) => ({
          key: it.id,
          listingVariantId: it.offerId,
          productId: it.productId,
          merchantId: it.merchantId,
          merchantName: it.tag,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
        })),
      });
      const data = res?.data || res;
      const computedDiscount = Math.max(0, Number(data?.discountAmount ?? data?.discountValue ?? 0));
      setDiscountAmount(computedDiscount);
      setAppliedPromoCode(data?.couponCode || code);
      setPromoBreakdown({
        couponCode: data?.couponCode || code,
        ownerType: data?.ownerType || 'PLATFORM',
        merchantId: data?.merchantId || null,
        merchantName: data?.merchantName || null,
        eligibleSubtotal: Number(data?.eligibleSubtotal ?? subtotal),
        productDiscountAmount: Number(data?.productDiscountAmount ?? computedDiscount),
        shippingDiscountAmount: Number(data?.shippingDiscountAmount ?? 0),
        discountAmount: computedDiscount,
        vendorDiscounts: data?.vendorDiscounts || {},
      });
      setPromoMessage(
        res?.message ||
          data?.message ||
          `Promo code applied: Rs ${computedDiscount.toLocaleString()} discount`
      );
    } catch (err: any) {
      setDiscountAmount(0);
      setAppliedPromoCode('');
      setPromoBreakdown(null);
      setPromoMessage('');
      setPromoError(err?.message || 'Invalid, expired, or ineligible promo code.');
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleApplyPromo = async () => {
    await validatePromoAgainstItems(promoCode);
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setAppliedPromoCode('');
    setDiscountAmount(0);
    setPromoBreakdown(null);
    setPromoMessage('');
    setPromoError('');
  };

  useEffect(() => {
    if (!appliedPromoCode) return;
    if (selectedItems.length === 0) {
      handleRemovePromo();
      return;
    }
    validatePromoAgainstItems(appliedPromoCode);
  }, [selectedItemsSignature]);

  useEffect(() => {
    setCheckoutIdemKey(
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `chk_${crypto.randomUUID()}`
        : `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    );
  }, [selectedItemsSignature, selectedAddressId, selectedPaymentGateway, appliedPromoCode]);

  const handleToggleSelect = (id: string) => {
    setSelectedItemIds((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/cart');
      return;
    }
    setCheckoutError('');
    setStep('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNewCheckoutAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewAddrError('');
    if (!newAddrForm.recipientName.trim() || !newAddrForm.phoneNo.trim() || !newAddrForm.addressLine1.trim() || !newAddrForm.city.trim()) {
      setNewAddrError('Please fill in recipient name, phone number, street address, and city.');
      return;
    }
    try {
      setIsSavingNewAddress(true);
      const res: any = await ApiClient.post('/api/v1/customer/addresses', {
        recipientName: newAddrForm.recipientName.trim(),
        phoneNo: newAddrForm.phoneNo.trim(),
        addressLine1: newAddrForm.addressLine1.trim(),
        addressLine2: newAddrForm.stateProvince.trim() || 'Bagmati',
        city: newAddrForm.city.trim(),
        stateProvince: newAddrForm.stateProvince.trim() || 'Bagmati',
        postalCode: newAddrForm.postalCode.trim() || '44600',
        isDefault: newAddrForm.isDefault,
      });
      const saved = res?.data || res;
      if (saved?.id) {
        setSavedAddresses((prev) => [saved, ...prev]);
        setSelectedAddressId(saved.id);
        setDeliveryAddress(formatCustomerAddress(saved));
      } else {
        setDeliveryAddress(`${newAddrForm.recipientName}, ${newAddrForm.addressLine1}, ${newAddrForm.city} (${newAddrForm.phoneNo})`);
      }
      setIsAddingNewAddress(false);
      setEditingModal(null);
      setCheckoutError('');
    } catch (err: any) {
      setNewAddrError(err?.message || 'Unable to save delivery address.');
    } finally {
      setIsSavingNewAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/cart');
      return;
    }
    if (selectedItems.length === 0) {
      setCheckoutError('Please select at least one item to place an order.');
      return;
    }
    if (!deliveryAddress.trim() && !selectedAddressId) {
      setCheckoutError('Please select or add a delivery address below before placing your order.');
      setIsAddingNewAddress(true);
      setEditingModal('address');
      return;
    }

    try {
      setIsSubmitting(true);
      setCheckoutError('');
      const res: any = await ApiClient.post<{ status: string; order: { id: string; orderNumber: string } }>(
        '/api/v1/orders/checkout',
        {
          idempotencyKey: checkoutIdemKey,
          paymentGateway: selectedPaymentGateway,
          shippingAddressId: selectedAddressId || undefined,
          selectedItemIds: selectedItems.map((it) => it.id),
          couponCode: appliedPromoCode || undefined,
          notes: `Delivery to: ${deliveryAddress} via ${deliveryMethod}${appliedPromoCode ? ` (Coupon: ${appliedPromoCode})` : ''}`,
        }
      );
      const createdOrder = res?.data?.order || res?.order;
      if (!createdOrder?.id) {
        throw new Error('Order creation did not return a valid order reference.');
      }
      setPlacedOrderId(createdOrder.id);
      await refreshCart();
      if (onOrderPlaced) {
        onOrderPlaced(createdOrder.id);
      } else {
        navigate(`/order-confirmation/${encodeURIComponent(createdOrder.id)}`);
      }
    } catch (err: any) {
      setCheckoutError(err?.message || 'Failed to place order. Please verify your cart and address.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dynamic recommendations sourced from Admin & Vendor PostgreSQL listings
  const [recommendations, setRecommendations] = useState<Array<{
    id: string;
    name: string;
    seller: string;
    price: number;
    comparePrice: number;
    discountBadge: string;
    rating: number;
    imageUrl: string;
  }>>([]);

  useEffect(() => {
    ApiClient.get<any>('/api/v1/products?limit=4&sortBy=newest')
      .then((res) => {
        const list = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : (Array.isArray(res?.products) ? res.products : []));
        setRecommendations(
          list.slice(0, 4).map((p: any) => ({
            id: p.id,
            name: p.name || 'Product',
            seller: (p.seller || p.brand || 'EVEREST DIRECT').toUpperCase(),
            price: Number(p.price || 0),
            comparePrice: Number(p.compareAtPrice || 0),
            discountBadge: p.discountBadge || '',
            rating: typeof p.rating === 'number' ? p.rating : 4.8,
            imageUrl: p.imageUrl || '/images/cat_smartwatch.jpg',
          }))
        );
      })
      .catch(() => setRecommendations([]));
  }, []);

  const handleAddRecToCart = async (rec: typeof recommendations[0]) => {
    try {
      await addToCart(rec.id, 1, {
        title: rec.name,
        price: rec.price,
        imageUrl: rec.imageUrl,
        seller: rec.seller,
      });
    } catch {
      // handled cleanly
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#FAF3E9',
        minHeight: '100vh',
        fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        padding: '36px 24px 80px 24px',
      }}
    >
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>

        {/* ==================================================================== */}
        {/* STEP 3: ORDER CONFIRMATION SCREEN (Image 3) */}
        {/* ==================================================================== */}
        {step === 'confirmation' ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '30px 0 60px 0' }}>
            <div
              style={{
                maxWidth: '460px',
                width: '100%',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '16px',
                padding: '42px 32px 36px 32px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
                textAlign: 'center',
              }}
            >
              {/* Red Checkmark Circle (Matches Image 3) */}
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#E12B38',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  fontWeight: 700,
                  margin: '0 auto 20px auto',
                }}
              >
                ✓
              </div>

              {/* Headline */}
              <h1
                style={{
                  fontSize: '20px',
                  fontWeight: 700,
                  color: '#111827',
                  margin: '0 0 10px 0',
                  lineHeight: 1.35,
                }}
              >
                Thanks — your order is on its way to being packed.
              </h1>

              {/* Subtext */}
              <p
                style={{
                  fontSize: '12px',
                  color: '#64748B',
                  lineHeight: 1.55,
                  margin: '0 0 26px 0',
                }}
              >
                A confirmation will be sent for delivery to {deliveryAddress} via standard delivery, paid by{' '}
                {selectedPaymentGateway === 'COD' ? 'cash on delivery' : selectedPaymentGateway}.
              </p>

              {/* Itemized Lines matching Mockup Image 3 */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  marginBottom: '22px',
                  fontSize: '13px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#111827', fontWeight: 500 }}>Smart Watch x 1</span>
                  <span style={{ color: '#111827', fontWeight: 600 }}>NPR 2,890</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#111827', fontWeight: 500 }}>Women Cloth x 1</span>
                  <span style={{ color: '#111827', fontWeight: 600 }}>NPR 2,150</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#111827', fontWeight: 500 }}>Ceramic Tea Set x 1</span>
                  <span style={{ color: '#111827', fontWeight: 600 }}>NPR 1,500</span>
                </div>
              </div>

              {/* Total Paid line */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '16px',
                  borderTop: '1px solid #F1F5F9',
                  marginBottom: '28px',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>Total paid</span>
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#111827' }}>NPR 6,270</span>
              </div>

              {/* Action Buttons (Matches Image 3) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    navigate('/');
                  }}
                  style={{
                    width: '100%',
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid #E12B38',
                    color: '#E12B38',
                    padding: '11px 16px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#FFF5F5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#FFFFFF';
                  }}
                >
                  Start a new order
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/orders')}
                  style={{
                    width: '100%',
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid #CBD5E1',
                    color: '#111827',
                    padding: '11px 16px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#F8FAFC';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#FFFFFF';
                  }}
                >
                  View Order Status
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Page Title & Subtitle */}
            <div style={{ marginBottom: '22px' }}>
              <h1
                style={{
                  fontSize: '28px',
                  fontWeight: 700,
                  color: '#111827',
                  margin: '0 0 4px 0',
                  letterSpacing: '-0.02em',
                }}
              >
                Your Cart
              </h1>
              <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                {step === 'cart'
                  ? `${selectedCount} ${selectedCount === 1 ? 'item' : 'items'} selected • Review your order before checkout`
                  : 'Review your items and complete your purchase'}
              </p>
            </div>

            {/* ================================================================ */}
            {/* STEPPER PROGRESS BAR (Image 1 - only in checkout step) */}
            {/* ================================================================ */}
            {step === 'checkout' && (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px 48px',
                  marginBottom: '26px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'relative',
                  }}
                >
                  {/* Connecting Line between steps (under the circles) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '28px',
                      left: '30px',
                      right: '30px',
                      height: '2px',
                      backgroundColor: '#E2E8F0',
                      zIndex: 1,
                    }}
                  />
                  {/* Active Blue Line portion (steps 1 through 3) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '28px',
                      left: '30px',
                      width: '50%',
                      height: '2px',
                      backgroundColor: '#0E5AA7',
                      zIndex: 1,
                    }}
                  />

                  {/* 5 Steps: Address, Delivery, Payment, Review, Confirmation */}
                  {[
                    { num: 1, label: 'Address', active: true },
                    { num: 2, label: 'Delivery', active: true },
                    { num: 3, label: 'Payment', active: true },
                    { num: 4, label: 'Review', active: false },
                    { num: 5, label: 'Confirmation', active: false },
                  ].map((s) => (
                    <div
                      key={s.num}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px',
                        position: 'relative',
                        zIndex: 2,
                      }}
                    >
                      {/* Step Label Above */}
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: s.active ? 700 : 500,
                          color: s.active ? '#111827' : '#94A3B8',
                        }}
                      >
                        {s.label}
                      </span>
                      {/* Circle Below */}
                      <div
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          backgroundColor: s.active ? '#0E5AA7' : '#FFFFFF',
                          border: s.active ? 'none' : '1.5px solid #CBD5E1',
                          color: s.active ? '#FFFFFF' : '#94A3B8',
                          fontSize: '11px',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {s.num}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Main 2-Column Grid */}
            <div
              className="cart-checkout-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.65fr) minmax(320px, 1fr)',
                gap: '24px',
                alignItems: 'flex-start',
              }}
            >
              {/* ============================================================ */}
              {/* LEFT COLUMN: CART ITEMS (Step 1) or ORDER DETAILS (Step 2) */}
              {/* ============================================================ */}
              {step === 'cart' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {displayItems.length === 0 ? (
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #EAE5DD',
                        borderRadius: '12px',
                        padding: '44px 24px',
                        textAlign: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                      }}
                    >
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>
                        Your cart is currently empty
                      </div>
                      <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 18px 0' }}>
                        Add items from our storefront or recommendations below to get started.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('/products')}
                        style={{
                          backgroundColor: '#0B4EA2',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '10px 22px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Browse Products →
                      </button>
                    </div>
                  ) : displayItems.map((item) => {
                    const isChecked = selectedItemIds[item.id] ?? true;
                    return (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #EAE5DD',
                        borderRadius: '12px',
                        padding: '18px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                      }}
                    >
                      {/* Circular Selection Checkbox */}
                      <button
                        type="button"
                        aria-label={`Select ${item.title}`}
                        onClick={() => handleToggleSelect(item.id)}
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: isChecked ? '1.5px solid #0B4EA2' : '1.5px solid #CBD5E1',
                          backgroundColor: isChecked ? '#0B4EA2' : '#FFFFFF',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                          cursor: 'pointer',
                          flexShrink: 0,
                          padding: 0,
                        }}
                      >
                        {isChecked ? '✓' : ''}
                      </button>

                      {/* Product Thumbnail with optional discount badge */}
                      <div
                        style={{
                          width: '92px',
                          height: '92px',
                          borderRadius: '8px',
                          backgroundColor: '#F8FAFC',
                          overflow: 'hidden',
                          position: 'relative',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/images/cat_smartwatch.jpg';
                          }}
                        />
                        {item.discountBadge && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '5px',
                              left: '5px',
                              backgroundColor: '#0E5AA7',
                              color: '#FFFFFF',
                              fontSize: '9px',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '4px',
                            }}
                          >
                            {item.discountBadge}
                          </span>
                        )}
                      </div>

                      {/* Item Details */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3
                          style={{
                            fontFamily: 'var(--font-secondary)',
                            fontSize: '16px',
                            fontWeight: 700,
                            color: '#111827',
                            margin: '0 0 2px 0',
                          }}
                        >
                          {item.title}
                        </h3>
                        <div
                          style={{
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: '#111827',
                            marginBottom: '4px',
                          }}
                        >
                          {item.tag}
                        </div>
                        <p
                          style={{
                            fontSize: '11.5px',
                            color: '#64748B',
                            lineHeight: 1.4,
                            margin: '0 0 12px 0',
                            maxWidth: '380px',
                          }}
                        >
                          {item.description}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {/* Quantity Stepper matching Mockup */}
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '4px',
                                border: '1px solid #E2E8F0',
                                backgroundColor: '#F8FAFC',
                                cursor: 'pointer',
                                fontWeight: 700,
                                color: '#475569',
                                fontSize: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: 0,
                              }}
                            >
                              −
                            </button>
                            <span
                              style={{
                                fontSize: '12px',
                                fontWeight: 700,
                                minWidth: '16px',
                                textAlign: 'center',
                                color: '#111827',
                              }}
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '4px',
                                border: '1px solid #E2E8F0',
                                backgroundColor: '#F8FAFC',
                                cursor: 'pointer',
                                fontWeight: 700,
                                color: '#475569',
                                fontSize: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: 0,
                              }}
                            >
                              +
                            </button>
                          </div>

                          {/* Variant Badge */}
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#64748B',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span>{item.variantType}</span>
                            <span
                              style={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #CBD5E1',
                                padding: '2px 10px',
                                borderRadius: '4px',
                                fontWeight: 600,
                                color: '#111827',
                                fontSize: '11px',
                              }}
                            >
                              {item.variantValue}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Price Stack + Red Trash Button to the right */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          flexShrink: 0,
                        }}
                      >
                        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ fontSize: '10.5px', color: '#64748B' }}>Unit price</div>
                          <div style={{ fontSize: '17px', fontWeight: 700, color: '#111827' }}>
                            Rs {item.unitPrice.toLocaleString()}
                          </div>
                          {item.comparePrice > item.unitPrice && (
                            <del style={{ fontSize: '11px', color: '#E12B38' }}>
                              Rs {item.comparePrice.toLocaleString()}
                            </del>
                          )}
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                            Rs {(item.unitPrice * item.quantity).toLocaleString()}
                          </div>
                        </div>

                        {/* Red Trash Icon Button */}
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          title="Remove item"
                          style={{
                            background: '#FFFFFF',
                            border: '1px solid #FECACA',
                            color: '#E12B38',
                            borderRadius: '6px',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#E12B38"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                  })}
                </div>
              ) : (
                /* ============================================================ */
                /* STEP 2: ORDER DETAILS (Image 1 Left Card) */
                /* ============================================================ */
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '24px 28px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  }}
                >
                  <h2
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#111827',
                      margin: '0 0 4px 0',
                    }}
                  >
                    Order Details
                  </h2>
                  <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 20px 0' }}>
                    Review your items and complete your purchase
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Row 1: Delivery address */}
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: '#0E5AA7',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                            flexShrink: 0,
                          }}
                        >
                          📍
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                            Delivery address
                          </div>
                          <div style={{ fontSize: '12px', color: deliveryAddress ? '#64748B' : '#DC2626', fontWeight: deliveryAddress ? 400 : 600 }}>
                            {!addressLoaded
                              ? 'Loading saved address...'
                              : deliveryAddress || 'No saved address found — please add your delivery address'}
                          </div>
                        </div>
                      </div>
                      {!deliveryAddress && addressLoaded ? (
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingNewAddress(true);
                            setEditingModal('address');
                          }}
                          style={{
                            backgroundColor: '#E12B38',
                            border: 'none',
                            color: '#FFFFFF',
                            padding: '6px 14px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Add Address
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setTempAddress(deliveryAddress);
                            setEditingModal(editingModal === 'address' ? null : 'address');
                          }}
                          style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E12B38',
                            color: '#E12B38',
                            padding: '5px 14px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Change
                        </button>
                      )}
                    </div>

                    {/* Row 2: Delivery method */}
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: '#0E5AA7',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                            flexShrink: 0,
                          }}
                        >
                          🚚
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                            Delivery method
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B' }}>{deliveryMethod}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingModal(editingModal === 'delivery' ? null : 'delivery')}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E12B38',
                          color: '#E12B38',
                          padding: '5px 14px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Change
                      </button>
                    </div>

                    {/* Row 3: Payment method */}
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: '#0E5AA7',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                            flexShrink: 0,
                          }}
                        >
                          💳
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                            Payment method
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B' }}>{paymentMethod}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingModal(editingModal === 'payment' ? null : 'payment')}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E12B38',
                          color: '#E12B38',
                          padding: '5px 14px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Change
                      </button>
                    </div>

                    {/* Row 4: Order items */}
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: '#0E5AA7',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                            flexShrink: 0,
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                            <line x1="12" y1="22.08" x2="12" y2="12" />
                          </svg>
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                            Order items
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B' }}>
                            {selectedTotalQty} {selectedTotalQty === 1 ? 'item' : 'items'} · Seller-grouped
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep('cart')}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E12B38',
                          color: '#E12B38',
                          padding: '5px 14px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Change
                      </button>
                    </div>
                  </div>

                  {/* Inline Change Modals for Seamless UX */}
                  {editingModal === 'address' && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '16px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <label
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#111827',
                          }}
                        >
                          Select or Add Delivery Address:
                        </label>
                        <button
                          type="button"
                          onClick={() => setIsAddingNewAddress((v) => !v)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#0B4EA2',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                        >
                          {isAddingNewAddress ? 'Close New Address Form' : '+ Add New Address'}
                        </button>
                      </div>

                      {isAddingNewAddress && (
                        <form
                          onSubmit={handleSaveNewCheckoutAddress}
                          style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '8px',
                            padding: '12px',
                            marginBottom: '12px',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '8px',
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Recipient Full Name *"
                            value={newAddrForm.recipientName}
                            onChange={(e) => setNewAddrForm((p) => ({ ...p, recipientName: e.target.value }))}
                            style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                          />
                          <input
                            type="text"
                            placeholder="Phone Number *"
                            value={newAddrForm.phoneNo}
                            onChange={(e) => setNewAddrForm((p) => ({ ...p, phoneNo: e.target.value }))}
                            style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                          />
                          <input
                            type="text"
                            placeholder="Street / Area Address *"
                            value={newAddrForm.addressLine1}
                            onChange={(e) => setNewAddrForm((p) => ({ ...p, addressLine1: e.target.value }))}
                            style={{ gridColumn: '1 / -1', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                          />
                          <input
                            type="text"
                            placeholder="City *"
                            value={newAddrForm.city}
                            onChange={(e) => setNewAddrForm((p) => ({ ...p, city: e.target.value }))}
                            style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                          />
                          <input
                            type="text"
                            placeholder="Province"
                            value={newAddrForm.stateProvince}
                            onChange={(e) => setNewAddrForm((p) => ({ ...p, stateProvince: e.target.value }))}
                            style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                          />
                          {newAddrError && (
                            <div style={{ gridColumn: '1 / -1', color: '#DC2626', fontSize: '11.5px', fontWeight: 600 }}>
                              {newAddrError}
                            </div>
                          )}
                          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => setIsAddingNewAddress(false)}
                              style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={isSavingNewAddress}
                              style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                            >
                              {isSavingNewAddress ? 'Saving...' : 'Save & Use Address'}
                            </button>
                          </div>
                        </form>
                      )}

                      {savedAddresses.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                          {savedAddresses.map((addr) => {
                            const formatted = formatCustomerAddress(addr);
                            const isSelected = selectedAddressId === addr.id;
                            return (
                              <label
                                key={addr.id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  padding: '8px 10px',
                                  backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                                  border: isSelected ? '1px solid #0B4EA2' : '1px solid #E2E8F0',
                                  borderRadius: '6px',
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                }}
                              >
                                <input
                                  type="radio"
                                  name="savedDeliveryAddr"
                                  checked={isSelected}
                                  onChange={() => {
                                    setSelectedAddressId(addr.id);
                                    setDeliveryAddress(formatted);
                                    setTempAddress(formatted);
                                    setEditingModal(null);
                                  }}
                                />
                                <span>{formatted}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          placeholder="Or enter delivery street, city, phone..."
                          value={tempAddress}
                          onChange={(e) => setTempAddress(e.target.value)}
                          style={{
                            flex: 1,
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: '1px solid #CBD5E1',
                            fontSize: '12.5px',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (tempAddress.trim()) {
                              setSelectedAddressId('');
                              setDeliveryAddress(tempAddress.trim());
                            }
                            setEditingModal(null);
                          }}
                          style={{
                            backgroundColor: '#E12B38',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingModal(null)}
                          style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #CBD5E1',
                            padding: '8px 12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {editingModal === 'delivery' && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '16px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#111827',
                          marginBottom: '8px',
                        }}
                      >
                        Select Delivery Speed:
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {[
                          'Standard delivery · 3-5 business days',
                          'Express delivery · 1-2 business days',
                          'Same-day Kathmandu Valley Courier',
                        ].map((m) => (
                          <label
                            key={m}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="radio"
                              name="delivOption"
                              checked={deliveryMethod === m}
                              onChange={() => {
                                setDeliveryMethod(m);
                                setEditingModal(null);
                              }}
                            />
                            <span>{m}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {editingModal === 'payment' && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '16px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#111827',
                          marginBottom: '8px',
                        }}
                      >
                        Select Payment Method:
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="payOption"
                            checked={selectedPaymentGateway === 'COD'}
                            onChange={() => {
                              setSelectedPaymentGateway('COD');
                              setPaymentMethod('Cash on Delivery');
                              setEditingModal(null);
                            }}
                          />
                          <span>💵 Cash on Delivery</span>
                        </label>
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="payOption"
                            checked={selectedPaymentGateway === 'ESEWA'}
                            onChange={() => {
                              setSelectedPaymentGateway('ESEWA');
                              setPaymentMethod('eSewa Digital Wallet');
                              setEditingModal(null);
                            }}
                          />
                          <span>🟢 eSewa Digital Wallet</span>
                        </label>
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="payOption"
                            checked={selectedPaymentGateway === 'KHALTI'}
                            onChange={() => {
                              setSelectedPaymentGateway('KHALTI');
                              setPaymentMethod('Khalti Digital Wallet');
                              setEditingModal(null);
                            }}
                          />
                          <span>🟣 Khalti Digital Wallet</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* RIGHT COLUMN: ORDER SUMMARY CARD (Image 1 & Image 2) */}
              {/* ============================================================ */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '24px 28px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                }}
              >
                <h2
                  style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    color: '#111827',
                    margin: '0 0 4px 0',
                  }}
                >
                  Order Summary
                </h2>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 20px 0' }}>
                  Review totals and apply a discount before checkout.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Vendor-Level Subtotals & Discounts (Multi-Vendor Isolation) */}
                  {vendorGroups.length > 0 && (
                    <div style={{ backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '8px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                        Vendor Breakdown
                      </div>
                      {vendorGroups.map((vg) => {
                        const remaining = Math.max(0, vg.subtotal - vg.discount);
                        return (
                          <div key={vg.merchantId} style={{ fontSize: '12px', borderBottom: '1px dashed #E2E8F0', paddingBottom: '5px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: '#111827' }}>
                              <span>{vg.merchantName}</span>
                              <span>Rs {vg.subtotal.toLocaleString()}</span>
                            </div>
                            {vg.discount > 0 && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontSize: '11px', fontWeight: 600 }}>
                                <span>Promo ({appliedPromoCode})</span>
                                <span>- Rs {vg.discount.toLocaleString()} (Net: Rs {remaining.toLocaleString()})</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Original Subtotal */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: '#111827' }}>Original Subtotal ({selectedTotalQty} {selectedTotalQty === 1 ? 'item' : 'items'})</span>
                    <span style={{ color: '#111827', fontWeight: 600 }}>
                      Rs {subtotal.toLocaleString()}
                    </span>
                  </div>

                  {/* Discount */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: '#111827' }}>
                      Discount
                      {appliedPromoCode ? ` (${appliedPromoCode})` : ''}
                      {promoBreakdown?.merchantName ? ` · ${promoBreakdown.merchantName}` : ''}
                    </span>
                    <span style={{ color: discountAmount > 0 ? '#059669' : '#111827', fontWeight: 600 }}>
                      {discountAmount > 0 ? `- Rs ${discountAmount.toLocaleString()}` : 'Rs 0'}
                    </span>
                  </div>

                  {/* Remaining Product Amount */}
                  {discountAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#475569' }}>
                      <span>Remaining Product Amount</span>
                      <span style={{ fontWeight: 600 }}>Rs {Math.max(0, subtotal - (promoBreakdown?.productDiscountAmount ?? discountAmount)).toLocaleString()}</span>
                    </div>
                  )}

                  {/* Shipping fee */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: '#111827' }}>Shipping fee</span>
                    <span style={{ color: '#111827', fontWeight: 600 }}>Rs {shippingFee}</span>
                  </div>

                  {/* Promo / Coupon Toggle & Collapsible Discount Code Box (Shown in Cart & Checkout) */}
                  {(step === 'cart' || step === 'checkout') && (
                    <div style={{ marginTop: '2px' }}>
                      {!showPromoBox && !appliedPromoCode ? (
                        <button
                          type="button"
                          onClick={() => setShowPromoBox(true)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '9px 12px',
                            borderRadius: '8px',
                            border: '1px dashed #CBD5E1',
                            backgroundColor: '#F8FAFC',
                            color: '#1E293B',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span>Do you have any promo/coupon?</span>
                          <span style={{ color: '#EA9052', fontWeight: 700, fontSize: '12px' }}>Click to apply</span>
                        </button>
                      ) : (
                        <>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="text"
                              placeholder="Enter Discount Code"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value)}
                              style={{
                                flex: 1,
                                padding: '8px 12px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                fontSize: '12px',
                                outline: 'none',
                              }}
                            />
                            <button
                              type="button"
                              disabled={isApplyingPromo}
                              onClick={handleApplyPromo}
                              style={{
                                backgroundColor: '#EA9052',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '8px 18px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: isApplyingPromo ? 'wait' : 'pointer',
                                opacity: isApplyingPromo ? 0.7 : 1,
                              }}
                            >
                              {isApplyingPromo ? 'Checking...' : 'Apply'}
                            </button>
                          </div>
                          {!appliedPromoCode && (
                            <button
                              type="button"
                              onClick={() => setShowPromoBox(false)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#64748B',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                marginTop: '4px',
                                padding: 0,
                              }}
                            >
                              Hide promo code box
                            </button>
                          )}
                        </>
                      )}
                      {promoMessage && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#059669', marginTop: '6px', fontWeight: 600 }}>
                          <span>✓ {promoMessage}</span>
                          {appliedPromoCode && (
                            <button
                              type="button"
                              onClick={handleRemovePromo}
                              style={{ background: 'none', border: 'none', color: '#DC2626', fontSize: '11px', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', marginLeft: '8px' }}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      )}
                      {promoError && (
                        <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '4px', fontWeight: 600 }}>
                          ✕ {promoError}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Total Row */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '14px',
                      marginTop: '6px',
                      borderTop: '1px solid #F1ECE4',
                    }}
                  >
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#111827' }}>Total</span>
                    <span style={{ fontSize: '17px', fontWeight: 700, color: '#111827' }}>
                      Rs {finalTotal.toLocaleString()}
                    </span>
                  </div>

                  {/* Security Notice with Lock icon */}
                  <div
                    style={{
                      display: 'flex',
                      gap: '8px',
                      fontSize: '11px',
                      color: '#64748B',
                      marginTop: '4px',
                      alignItems: 'center',
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#0E5AA7"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ flexShrink: 0 }}
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <span>Secure checkout with saved payment methods and delivery preferences.</span>
                  </div>

                  {checkoutError && (
                    <div style={{ fontSize: '11.5px', color: '#DC2626', fontWeight: 600, marginTop: '6px' }}>
                      {checkoutError}
                    </div>
                  )}

                  {/* Red CTA Button */}
                  {step === 'cart' ? (
                    <button
                      type="button"
                      disabled={selectedCount === 0}
                      onClick={handleProceedToCheckout}
                      style={{
                        width: '100%',
                        backgroundColor: selectedCount === 0 ? '#FDA4AF' : '#E12B38',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '12px 0',
                        borderRadius: '6px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: selectedCount === 0 ? 'not-allowed' : 'pointer',
                        textAlign: 'center',
                        marginTop: '10px',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (selectedCount > 0) e.currentTarget.style.backgroundColor = '#C81E2B';
                      }}
                      onMouseLeave={(e) => {
                        if (selectedCount > 0) e.currentTarget.style.backgroundColor = '#E12B38';
                      }}
                    >
                      Procceed Order →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={isSubmitting}
                      style={{
                        width: '100%',
                        backgroundColor: '#E12B38',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '12px 0',
                        borderRadius: '6px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        textAlign: 'center',
                        marginTop: '10px',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C81E2B')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E12B38')}
                    >
                      {isSubmitting ? 'Placing Order...' : 'Procceed Order →'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ================================================================ */}
            {/* RECOMMENDATIONS SECTION: "JUST FOR YOU" (Image 2 Bottom - 4 Cards) */}
            {/* ================================================================ */}
            {step === 'cart' && (
              <div style={{ marginTop: '54px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    marginBottom: '16px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        color: '#64748B',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                        marginBottom: '2px',
                      }}
                    >
                      RECOMMENDATIONS
                    </div>
                    <h2
                      style={{
                        fontSize: '22px',
                        fontWeight: 700,
                        color: '#111827',
                        margin: 0,
                      }}
                    >
                      Just for you
                    </h2>
                  </div>
                  <Link
                    to="/products"
                    style={{
                      color: '#0E5AA7',
                      fontSize: '12px',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    View all
                  </Link>
                </div>

                {/* 4 Product Cards Row (Matches Image 2 exactly) */}
                <div
                  className="cart-recommendations-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '16px',
                  }}
                >
                  {recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 14px rgba(0,0,0,0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'none';
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.02)';
                      }}
                    >
                      {/* Top Flush Image Container with Badges */}
                      <div
                        style={{
                          width: '100%',
                          height: '180px',
                          backgroundColor: '#F8F9FA',
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        {/* Discount Badge on Top Left */}
                        {rec.discountBadge && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '8px',
                              left: '8px',
                              backgroundColor: '#E12B38',
                              color: '#FFFFFF',
                              fontSize: '9px',
                              fontWeight: 700,
                              padding: '2.5px 6.5px',
                              borderRadius: '3px',
                              letterSpacing: '0.4px',
                              zIndex: 2,
                            }}
                          >
                            {rec.discountBadge}
                          </div>
                        )}

                        {/* Heart Icon in White Circle Top Right */}
                        <div
                          style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#64748B',
                            fontSize: '12px',
                            cursor: 'pointer',
                            zIndex: 2,
                          }}
                        >
                          ♡
                        </div>

                        <img
                          src={rec.imageUrl}
                          alt={rec.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/images/cat_smartwatch.jpg';
                          }}
                        />
                      </div>

                      {/* Card Content Area */}
                      <div
                        style={{
                          padding: '12px 14px',
                          display: 'flex',
                          flexDirection: 'column',
                          flex: 1,
                        }}
                      >
                        {/* Merchant/Brand in Red Uppercase (Not bold) */}
                        <div
                          style={{
                            fontSize: '10px',
                            fontWeight: 500,
                            color: '#E12B38',
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                            marginBottom: '3px',
                          }}
                        >
                          {rec.seller}
                        </div>

                        {/* Title (Not bold) */}
                        <h4
                          style={{
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#111827',
                            margin: '0 0 6px 0',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={rec.name}
                        >
                          {rec.name}
                        </h4>

                        {/* Outline Star Rating matching Mockup */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            marginBottom: '10px',
                          }}
                        >
                          {[1, 2, 3, 4, 5].map((starIdx) => (
                            <svg
                              key={starIdx}
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke={starIdx <= Math.floor(rec.rating || 4.5) ? '#EA580C' : '#CBD5E1'}
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                          ))}
                          <span style={{ fontSize: '10.5px', color: '#64748B', marginLeft: '2px' }}>
                            ({rec.rating})
                          </span>
                        </div>

                        {/* Bottom Row: Price + Strikethrough & Blue Cart Button */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginTop: 'auto',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>
                              Rs. {rec.price.toLocaleString()}
                            </div>
                            {rec.comparePrice > rec.price && (
                              <del style={{ fontSize: '10.5px', color: '#E12B38' }}>
                                Rs. {rec.comparePrice.toLocaleString()}
                              </del>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAddRecToCart(rec)}
                            title="Add to Cart"
                            style={{
                              backgroundColor: '#0E5AA7',
                              color: '#FFFFFF',
                              border: 'none',
                              width: '32px',
                              height: '32px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '14px',
                              transition: 'background-color 0.15s ease',
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor = '#0B4EA2')
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor = '#0E5AA7')
                            }
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#FFFFFF"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <circle cx="9" cy="21" r="1"></circle>
                              <circle cx="20" cy="21" r="1"></circle>
                              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CartCheckoutPage;
