// ==============================================================================
// EVEREST PASAL - CUSTOMER ACCOUNT PORTAL (MY ACCOUNT)
// Full Interactive Implementation Matching All Design Mockups (Images 1 - 10)
// Themes: Himalayan Blue (#0B4EA2), Nepali Crimson (#E63946), Warm Stone (#FAF8F5)
// ==============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Package,
  Tag,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Star,
  Pencil,
  Upload,
  X,
  Paperclip,
  Send,
  FileText,
  Clock,
  Truck,
  MessageSquare,
  AlertCircle,
  Headphones,
  Heart,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useCart } from '../../context/CartContext.js';
import { useRouter, Link } from '../../router/index.js';
import { ApiClient } from '../../api/client.js';
import { exportToCsv, uploadImageFile } from '../../utils/documentExport.js';
import { DatePickerInput } from '../../components/Common/DatePickerInput.js';

type AccountTab =
  | 'overview'
  | 'profile'
  | 'addresses'
  | 'orders'
  | 'wishlist'
  | 'reviews'
  | 'payments'
  | 'notifications'
  | 'supports';

type OrderSubTab = 'pending' | 'completed' | 'cancelled' | 'history';

interface OrderItem {
  id: string;
  productId?: string;
  listingVariantId?: string;
  sku: string;
  productName: string;
  merchantName?: string;
  variantName?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  image?: string;
  category?: string;
}

interface MockOrder {
  id: string;
  orderNumber: string;
  placedDate: string;
  deliveredDate?: string;
  deliveryDuration?: string;
  cancelledDate?: string;
  cancellationReason?: string;
  refundStatus?: string;
  refundAmount?: number | null;
  rawStatus: string;
  isCancellable: boolean;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  title: string;
  items: OrderItem[];
  paymentMethod: string;
  paymentStatus: string;
  subtotalAmount?: number;
  discountAmount?: number;
  shippingAmount?: number;
  taxAmount?: number;
  couponCode?: string | null;
  totalAmount: number;
  shippingAddress: string;
  deliveryCity: string;
  statusBadgeText: string;
  statusBadgeType: 'delivered' | 'cancelled' | 'pending' | 'shipped';
  amountSubtext: 'Total paid' | 'Refunded' | 'Not charged' | 'Total' | 'Pending' | 'Cancelled';
  vendorOrders?: any[];
  customer?: any;
  address?: any;
}

interface AddressItem {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  area: string;
  isDefault?: boolean;
}

interface WishlistItem {
  id: string;
  brand: string;
  name: string;
  rating: number;
  reviewsCount: number;
  price: number;
  originalPrice: number;
  discountPct: number;
  image: string;
  category: string;
}

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  type: 'ORDER' | 'PAYMENT' | 'CANCELLATION' | 'REFUND' | 'REVIEW' | 'SUPPORT' | 'PROMO' | 'SYSTEM';
  read: boolean;
}

interface PaymentTransaction {
  id: string;
  paymentIntentId?: string;
  transactionId?: string;
  transactionReference?: string;
  orderId?: string;
  orderNumber: string;
  productName: string;
  date: string;
  method: string;
  methodType: 'visa' | 'esewa' | 'khalti' | 'cod' | 'other';
  amount: number;
  isRefund?: boolean;
  status: 'Completed' | 'Pending' | 'Refunded' | 'Failed';
}

interface SupportAttachment {
  id?: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  publicId?: string;
}

interface SupportTicket {
  id: string;
  ticketNumber: string;
  orderNumber?: string;
  title: string;
  preview: string;
  category: 'Order Issue' | 'Payment' | 'Product Inquiry' | 'Other' | 'Delivery & Tracking' | 'Return & Refund' | 'Order Issues';
  status: 'Awaiting Reply' | 'In Progress' | 'Open' | 'Resolved';
  updatedAt: string;
  createdAt?: string;
  hasNotificationDot?: boolean;
  messages: Array<{
    id: string;
    sender: 'user' | 'agent' | 'system';
    senderName: string;
    timestamp: string;
    content: string;
  }>;
  attachments?: SupportAttachment[];
  assignedAgent?: string;
  attachmentName?: string;
}

interface ReviewItem {
  id: string;
  productId?: string;
  productName: string;
  orderDate: string;
  orderNumber: string;
  rating: number;
  reviewTitle?: string;
  reviewText: string;
  reviewedDate: string;
  moderationStatus?: string;
  isModerationPending?: boolean;
  images?: Array<{ url: string; publicId?: string }>;
  image: string;
}

export const MyAccountPage: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const { addToCart } = useCart();
  const { query, navigate, path } = useRouter();

  // DEFAULT TAB IS OVERVIEW WHEN OPENING ACCOUNT (User requirement: show overview at first not profile)
  const getInitialTab = (): AccountTab => {
    const tabParam = query.get('tab') as AccountTab;
    if (tabParam) return tabParam;
    if (path === '/orders') return 'orders';
    if (path === '/wishlist') return 'wishlist';
    if (path === '/addresses') return 'addresses';
    if (path === '/payments') return 'payments';
    if (path === '/reviews') return 'reviews';
    if (path === '/supports' || path === '/support') return 'supports';
    return 'overview'; // Always default to Overview at first
  };

  const [activeTab, setActiveTab] = useState<AccountTab>(getInitialTab());
  const [orderSubTab, setOrderSubTab] = useState<OrderSubTab>(
    (query.get('subtab') as OrderSubTab) || 'pending'
  );
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Support Ticket Conversation View
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState<string>('');

  // Support Ticket Modal State
  const [isRaiseTicketModalOpen, setIsRaiseTicketModalOpen] = useState<boolean>(false);
  const [ticketCategory, setTicketCategory] = useState<'Order Issue' | 'Payment' | 'Product Inquiry' | 'Other'>('Order Issue');
  const [ticketSubject, setTicketSubject] = useState<string>('');
  const [ticketDescription, setTicketDescription] = useState<string>('');
  const [attachedFiles, setAttachedFiles] = useState<SupportAttachment[]>([]);
  const [replyAttachments, setReplyAttachments] = useState<SupportAttachment[]>([]);
  const [isUploadingSupportImage, setIsUploadingSupportImage] = useState<boolean>(false);
  const [supportUploadError, setSupportUploadError] = useState<string | null>(null);
  const [isSubmittingTicket, setIsSubmittingTicket] = useState<boolean>(false);
  const [supportLoading, setSupportLoading] = useState<boolean>(false);
  const [supportSearch, setSupportSearch] = useState<string>('');
  const [supportStatusFilter, setSupportStatusFilter] = useState<string>('ALL');

  // Payment filter states
  const [paymentSearch, setPaymentSearch] = useState<string>('');
  const [showPendingOnly, setShowPendingOnly] = useState<boolean>(false);
  const [showRefundsOnly, setShowRefundsOnly] = useState<boolean>(false);

  // Profile Form State
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || 'John Cena',
    occupation: 'WWE',
    dateOfBirth: 'March 15, 1985',
    age: '28 years old',
    gender: 'Male',
    nationality: 'USA',
    email: user?.email || 'john.cena@gmail.com',
    address: 'New York, United States',
    avatarUrl: '/images/vendor_avatar.jpg',
    memberSince: '2021',
  });

  // Addresses State (Strictly populated from PostgreSQL /api/v1/customer/addresses)
  const [addresses, setAddresses] = useState<AddressItem[]>([]);

  // Address Modal State (Matching Image 2 Exact Mockup)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);
  const [editingAddress, setEditingAddress] = useState<AddressItem | null>(null);
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: 'Pokhara',
    province: 'Gandaki',
    postalCode: '33700',
    isDefault: false,
  });

  // Wishlist Items State (Real PostgreSQL Data from /api/v1/customer/preferences)
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<boolean>(false);

  // Notifications State (Real PostgreSQL Data)
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState<boolean>(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);

  // Payment Transactions & Add Card Modal State (Real PostgreSQL Data)
  const [paymentTransactions, setPaymentTransactions] = useState<PaymentTransaction[]>([]);
  const [paymentSummary, setPaymentSummary] = useState<{
    totalSpent: number;
    pendingAmount: number;
    pendingCount: number;
    refundedAmount: number;
    refundedCount: number;
  }>({
    totalSpent: 0,
    pendingAmount: 0,
    pendingCount: 0,
    refundedAmount: 0,
    refundedCount: 0,
  });
  const [paymentsLoading, setPaymentsLoading] = useState<boolean>(false);
  const [paymentsError, setPaymentsError] = useState<string | null>(null);
  const [downloadingPaymentReceiptId, setDownloadingPaymentReceiptId] = useState<string | null>(null);
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState<boolean>(false);
  const [cardTokenizationStatus, setCardTokenizationStatus] = useState<{
    checked: boolean;
    configured: boolean;
    message: string;
  }>({ checked: false, configured: false, message: '' });
  const [cardForm, setCardForm] = useState({
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [cardFormError, setCardFormError] = useState<string | null>(null);
  const [isSubmittingCard, setIsSubmittingCard] = useState<boolean>(false);

  // Reviews State (Real PostgreSQL Data + Edit Review Modal)
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [editingReview, setEditingReview] = useState<ReviewItem | null>(null);
  const [editReviewForm, setEditReviewForm] = useState<{
    rating: number;
    reviewTitle: string;
    reviewText: string;
    images: Array<{ url: string; publicId?: string }>;
  }>({
    rating: 5,
    reviewTitle: '',
    reviewText: '',
    images: [],
  });
  const [isSavingReview, setIsSavingReview] = useState<boolean>(false);
  const [isUploadingReviewImage, setIsUploadingReviewImage] = useState<boolean>(false);
  const [editReviewError, setEditReviewError] = useState<string | null>(null);

  // Support Tickets State (Real PostgreSQL Data)
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Overview & Recommended Products State (Real PostgreSQL Data)
  const [overviewData, setOverviewData] = useState<{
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
  } | null>(null);
  const [overviewLoading, setOverviewLoading] = useState<boolean>(false);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<Array<{
    id: string;
    name: string;
    seller: string;
    price: number;
    comparePrice: number;
    discountBadge: string;
    rating: number;
    image: string;
  }>>([]);

  // Real Orders State
  const [liveOrders, setLiveOrders] = useState<MockOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [downloadingReceiptId, setDownloadingReceiptId] = useState<string | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<MockOrder | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isCancellingOrder, setIsCancellingOrder] = useState<boolean>(false);
  const [cancelOrderError, setCancelOrderError] = useState<string | null>(null);
  const [detailOrder, setDetailOrder] = useState<any | null>(null);
  const [detailOrderLoading, setDetailOrderLoading] = useState<boolean>(false);
  const [avatarPublicId, setAvatarPublicId] = useState<string>('');

  const mapOrderRecord = (o: any): MockOrder => {
    const rawStatus = String(o.orderStatus || o.order_status || 'PENDING').toUpperCase();
    const mappedStatus: MockOrder['status'] =
      rawStatus === 'DELIVERED' || rawStatus === 'COMPLETED'
        ? 'COMPLETED'
        : rawStatus === 'CANCELLED' || rawStatus === 'RETURNED' || rawStatus === 'REFUNDED'
          ? 'CANCELLED'
          : 'PENDING';
    const nonCancellable = ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'RETURNED', 'REFUNDED'];
    const isCancellable = !nonCancellable.includes(rawStatus);
    const addr = o.address;
    const shippingAddrStr = addr
      ? [addr.addressLine1, addr.cityName, addr.provinceName, addr.countryCode].filter(Boolean).join(', ')
      : o.shippingAddress || 'Address on file';
    const cityStr = addr?.cityName || o.deliveryCity || o.cityName || 'Nepal';
    const placedStr = new Date(o.placedAt || o.placed_at || o.createdAt || Date.now()).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const cancelledStr = o.cancelledAt
      ? new Date(o.cancelledAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : undefined;

    return {
      id: o.id,
      orderNumber: o.orderNumber || o.order_no || `#${String(o.id).slice(0, 8)}`,
      placedDate: placedStr,
      deliveredDate: mappedStatus === 'COMPLETED' ? placedStr : undefined,
      cancelledDate: cancelledStr,
      cancellationReason: o.cancellationReason || undefined,
      refundStatus: o.refundStatus || undefined,
      refundAmount: o.refundAmount ?? null,
      rawStatus,
      isCancellable,
      status: mappedStatus,
      title: o.items?.[0]?.productName || o.items?.[0]?.product_name || `Order ${o.orderNumber || o.order_no || ''}`,
      paymentMethod: o.paymentMethod || o.payment_method || 'COD',
      paymentStatus: o.paymentStatus || o.payment_status || 'PENDING',
      subtotalAmount: Number(o.subtotalAmount ?? 0),
      discountAmount: Number(o.discountAmount ?? 0),
      shippingAmount: Number(o.shippingAmount ?? 0),
      taxAmount: Number(o.taxAmount ?? 0),
      couponCode: o.couponCode || null,
      totalAmount: Number(o.grandTotal ?? o.grand_total ?? o.totalAmount ?? 0),
      shippingAddress: shippingAddrStr,
      deliveryCity: cityStr,
      statusBadgeText: rawStatus.replace(/_/g, ' '),
      statusBadgeType:
        mappedStatus === 'COMPLETED' ? 'delivered' : mappedStatus === 'CANCELLED' ? 'cancelled' : 'pending',
      amountSubtext:
        mappedStatus === 'CANCELLED'
          ? o.refundStatus
            ? 'Refunded'
            : 'Cancelled'
          : mappedStatus === 'COMPLETED'
            ? 'Total paid'
            : 'Total',
      vendorOrders: Array.isArray(o.vendorOrders) ? o.vendorOrders : [],
      customer: o.customer || null,
      address: addr || null,
      items: Array.isArray(o.items)
        ? o.items.map((it: any, idx: number) => ({
            id: it.id || `it-${idx}`,
            productId: it.productId,
            listingVariantId: it.listingVariantId,
            sku: it.sku || it.sellerSku || 'SKU',
            productName: it.productName || it.product_name || 'Product',
            merchantName: it.merchantName || 'Everest Direct',
            quantity: Number(it.quantity || 1),
            unitPrice: Number(it.unitPrice || it.unit_price || 0),
            totalPrice: Number(it.lineTotal || it.line_total || it.totalPrice || 0),
            image: it.imageUrl || undefined,
          }))
        : [],
    };
  };

  const fetchOverview = useCallback(async () => {
    if (!user?.id) return;
    try {
      setOverviewLoading(true);
      setOverviewError(null);
      const res: any = await ApiClient.get('/api/v1/customer/overview');
      const data = res?.data || res;
      if (data?.stats) {
        setOverviewData(data);
      }
    } catch (err: any) {
      setOverviewError(err?.message || 'Unable to load overview data.');
    } finally {
      setOverviewLoading(false);
    }
  }, [user?.id]);

  const fetchOrders = useCallback(async () => {
    if (!user?.id) return;
    try {
      setOrdersLoading(true);
      setOrdersError(null);
      const res: any = await ApiClient.get('/api/v1/orders/my-orders');
      const raw = res?.data?.orders || res?.orders || res?.data || [];
      if (Array.isArray(raw)) {
        setLiveOrders(raw.map(mapOrderRecord));
      } else {
        setLiveOrders([]);
      }
    } catch (err: any) {
      setOrdersError(err?.message || 'Unable to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, [user?.id]);

  const handleDownloadInvoice = async (order: MockOrder) => {
    if (!order?.id) return;
    try {
      setDownloadingReceiptId(order.id);
      const safeOrderNo = String(order.orderNumber || order.id).replace(/[^a-zA-Z0-9_-]/g, '_');
      await ApiClient.downloadBinary(
        `/api/v1/orders/${encodeURIComponent(order.id)}/receipt`,
        `Everest-Pasal-Receipt-${safeOrderNo}.pdf`
      );
      showToast(`Receipt downloaded for ${order.orderNumber}`);
    } catch (err: any) {
      showToast(err?.message || 'Unable to download order receipt.');
    } finally {
      setDownloadingReceiptId(null);
    }
  };

  const handleOpenCancelOrder = (order: MockOrder) => {
    setCancelTargetOrder(order);
    setCancelReason('');
    setCancelOrderError(null);
  };

  const handleConfirmCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTargetOrder) return;
    try {
      setIsCancellingOrder(true);
      setCancelOrderError(null);
      await ApiClient.post(`/api/v1/orders/${encodeURIComponent(cancelTargetOrder.id)}/cancel`, {
        reason: cancelReason.trim() || 'Cancelled by customer',
        reasonCode: 'CUSTOMER_REQUEST',
      });
      const cancelledNo = cancelTargetOrder.orderNumber;
      setCancelTargetOrder(null);
      setCancelReason('');
      showToast(`Order ${cancelledNo} cancelled successfully.`);
      await Promise.all([fetchOrders(), fetchOverview()]);
      if (detailOrder?.id === cancelTargetOrder.id) {
        const refreshed: any = await ApiClient.get(`/api/v1/orders/${encodeURIComponent(cancelTargetOrder.id)}`).catch(() => null);
        if (refreshed?.data?.order || refreshed?.order) {
          setDetailOrder(refreshed?.data?.order || refreshed?.order);
        }
      }
    } catch (err: any) {
      setCancelOrderError(err?.message || 'Unable to cancel this order.');
    } finally {
      setIsCancellingOrder(false);
    }
  };

  const handleOpenOrderDetails = async (order: MockOrder) => {
    try {
      setDetailOrderLoading(true);
      setDetailOrder(order);
      const res: any = await ApiClient.get(`/api/v1/orders/${encodeURIComponent(order.id)}`);
      const full = res?.data?.order || res?.order;
      if (full) {
        setDetailOrder(full);
      }
    } catch (err: any) {
      showToast(err?.message || 'Unable to load full order details.');
    } finally {
      setDetailOrderLoading(false);
    }
  };

  const handleOrderAgain = async (order: MockOrder) => {
    try {
      let added = 0;
      for (const it of order.items) {
        const offerOrProductId = it.listingVariantId || it.productId;
        if (!offerOrProductId) continue;
        await addToCart(offerOrProductId, Math.max(1, it.quantity || 1), {
          title: it.productName,
          price: it.unitPrice,
          imageUrl: it.image,
          seller: it.merchantName,
          sku: it.sku,
        });
        added += 1;
      }
      if (added > 0) {
        showToast(`Added ${added} item(s) to cart!`);
        navigate('/cart');
      } else {
        showToast('No reorderable items found in this order.');
      }
    } catch (err: any) {
      showToast(err?.message || 'Unable to add order items to cart.');
    }
  };

  const fetchReviews = useCallback(async () => {
    if (!user?.id) return;
    try {
      setReviewsLoading(true);
      setReviewsError(null);
      const res: any = await ApiClient.get('/api/v1/customer/reviews');
      const raw = res?.data?.reviews || res?.reviews || [];
      if (Array.isArray(raw)) {
        setReviewsList(
          raw.map((r: any) => ({
            id: r.id,
            productId: r.productId,
            productName: r.productName || 'Product',
            orderDate: r.orderDate
              ? new Date(r.orderDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
              : 'Verified Purchase',
            orderNumber: r.orderNumber || '—',
            rating: Number(r.rating || 0),
            reviewTitle: r.reviewTitle || '',
            reviewText: r.reviewText || '',
            reviewedDate: new Date(r.updatedAt || r.createdAt || Date.now()).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            moderationStatus: r.moderationStatus || 'PENDING',
            isModerationPending: Boolean(r.isModerationPending),
            images: Array.isArray(r.images) ? r.images : [],
            image: r.productImage || '/images/cat_smartwatch.jpg',
          }))
        );
      }
    } catch (err: any) {
      setReviewsError(err?.message || 'Unable to load reviews.');
    } finally {
      setReviewsLoading(false);
    }
  }, [user?.id]);

  const handleOpenEditReview = (rev: ReviewItem) => {
    setEditingReview(rev);
    setEditReviewForm({
      rating: Math.max(1, Math.min(5, Math.round(rev.rating || 5))),
      reviewTitle: rev.reviewTitle || '',
      reviewText: rev.reviewText || '',
      images: Array.isArray(rev.images) ? rev.images : [],
    });
    setEditReviewError(null);
  };

  const handleReviewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (editReviewForm.images.length >= 5) {
      setEditReviewError('Maximum 5 review images allowed.');
      return;
    }
    try {
      setIsUploadingReviewImage(true);
      setEditReviewError(null);
      const uploaded = await uploadImageFile(file, {
        category: 'reviews',
        entityType: 'REVIEW',
        entityId: editingReview?.id,
      });
      setEditReviewForm((prev) => ({
        ...prev,
        images: [...prev.images, { url: uploaded.url, publicId: uploaded.publicId }],
      }));
    } catch (err: any) {
      setEditReviewError(err?.message || 'Failed to upload review image.');
    } finally {
      setIsUploadingReviewImage(false);
      e.target.value = '';
    }
  };

  const handleSaveEditReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    const text = editReviewForm.reviewText.trim();
    if (editReviewForm.rating < 1 || editReviewForm.rating > 5) {
      setEditReviewError('Please select a rating from 1 to 5 stars.');
      return;
    }
    if (text.length < 3) {
      setEditReviewError('Review description must be at least 3 characters.');
      return;
    }

    try {
      setIsSavingReview(true);
      setEditReviewError(null);
      await ApiClient.patch(`/api/v1/customer/reviews/${encodeURIComponent(editingReview.id)}`, {
        rating: editReviewForm.rating,
        reviewTitle: editReviewForm.reviewTitle.trim(),
        reviewText: text,
        images: editReviewForm.images,
      });
      setEditingReview(null);
      showToast('Review updated! Submitted for moderation.');
      await Promise.all([fetchReviews(), fetchOverview()]);
    } catch (err: any) {
      setEditReviewError(err?.message || 'Unable to update review.');
    } finally {
      setIsSavingReview(false);
    }
  };

  const fetchPaymentHistory = useCallback(async () => {
    if (!user?.id) return;
    try {
      setPaymentsLoading(true);
      setPaymentsError(null);
      const res: any = await ApiClient.get('/api/v1/payments/my-history');
      const data = res?.data || res;
      const list = Array.isArray(data?.transactions) ? data.transactions : [];
      setPaymentTransactions(
        list.map((tx: any) => {
          const prov = String(tx.providerCode || tx.providerName || '').toLowerCase();
          const methodType: PaymentTransaction['methodType'] = prov.includes('esewa')
            ? 'esewa'
            : prov.includes('khalti')
              ? 'khalti'
              : prov.includes('visa') || prov.includes('card')
                ? 'visa'
                : prov.includes('cod')
                  ? 'cod'
                  : 'other';
          return {
            id: tx.id,
            paymentIntentId: tx.paymentIntentId,
            transactionId: tx.transactionId,
            transactionReference: tx.transactionReference,
            orderId: tx.orderId,
            orderNumber: tx.orderNumber || `#${String(tx.orderId || '').slice(0, 8)}`,
            productName: tx.productName || `Order ${tx.orderNumber || ''}`,
            date: new Date(tx.date || Date.now()).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            method: tx.providerName || tx.providerCode || 'Cash on Delivery',
            methodType,
            amount: Number(tx.amount || 0),
            isRefund: Boolean(tx.isRefund),
            status: tx.status || 'Pending',
          };
        })
      );
      if (data?.summary) {
        setPaymentSummary({
          totalSpent: Number(data.summary.totalSpent || 0),
          pendingAmount: Number(data.summary.pendingAmount || 0),
          pendingCount: Number(data.summary.pendingCount || 0),
          refundedAmount: Number(data.summary.refundedAmount || 0),
          refundedCount: Number(data.summary.refundedCount || 0),
        });
      }
    } catch (err: any) {
      setPaymentsError(err?.message || 'Unable to load payment history.');
    } finally {
      setPaymentsLoading(false);
    }
  }, [user?.id]);

  const handleOpenAddCardModal = async () => {
    setIsAddCardModalOpen(true);
    setCardFormError(null);
    setCardForm({ cardholderName: profileData.fullName || '', cardNumber: '', expiry: '', cvv: '' });
    try {
      const res: any = await ApiClient.get('/api/v1/payments/card-tokenization-status');
      const data = res?.data || res;
      setCardTokenizationStatus({
        checked: true,
        configured: Boolean(data?.configured),
        message:
          data?.message ||
          'Card tokenization provider is not configured on the server.',
      });
    } catch (err: any) {
      setCardTokenizationStatus({
        checked: true,
        configured: false,
        message: err?.message || 'Unable to verify card tokenization configuration.',
      });
    }
  };

  const handleSaveCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCardFormError(null);

    const digits = cardForm.cardNumber.replace(/\D/g, '');
    if (!cardForm.cardholderName.trim()) {
      setCardFormError('Cardholder name is required.');
      return;
    }
    if (digits.length < 13 || digits.length > 19) {
      setCardFormError('Please enter a valid 13–19 digit card number.');
      return;
    }
    // Luhn check
    let sum = 0;
    let dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let d = parseInt(digits[i], 10);
      if (dbl) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      dbl = !dbl;
    }
    if (sum % 10 !== 0) {
      setCardFormError('Card number failed validation check.');
      return;
    }
    const expMatch = cardForm.expiry.trim().match(/^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/);
    if (!expMatch) {
      setCardFormError('Enter expiry date in MM/YY format.');
      return;
    }
    const expMonth = parseInt(expMatch[1], 10);
    const expYear = expMatch[2].length === 2 ? 2000 + parseInt(expMatch[2], 10) : parseInt(expMatch[2], 10);
    const now = new Date();
    if (expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)) {
      setCardFormError('Card expiry date cannot be in the past.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardForm.cvv.trim())) {
      setCardFormError('Enter a valid 3 or 4 digit CVV.');
      return;
    }

    if (!cardTokenizationStatus.configured) {
      setCardFormError(
        cardTokenizationStatus.message ||
          'Card tokenization provider is not configured on the server. Raw card numbers cannot be stored.'
      );
      return;
    }

    try {
      setIsSubmittingCard(true);
      await ApiClient.post('/api/v1/payments/cards', {
        cardholderName: cardForm.cardholderName.trim(),
        last4: digits.slice(-4),
        expiryMonth: expMonth,
        expiryYear: expYear,
      });
      setIsAddCardModalOpen(false);
      showToast('Payment method saved.');
    } catch (err: any) {
      setCardFormError(err?.message || 'Unable to save card.');
    } finally {
      setIsSubmittingCard(false);
    }
  };

  const handleViewPaymentReceipt = async (tx: PaymentTransaction) => {
    try {
      setDownloadingPaymentReceiptId(tx.id);
      const refId = tx.paymentIntentId || tx.id;
      const safeOrder = String(tx.orderNumber || refId).replace(/[^a-zA-Z0-9_-]/g, '_');
      await ApiClient.downloadBinary(
        `/api/v1/payments/${encodeURIComponent(refId)}/receipt`,
        `Everest-Pasal-Payment-Receipt-${safeOrder}.pdf`
      );
      showToast(`Receipt downloaded for ${tx.orderNumber}`);
    } catch (err: any) {
      showToast(err?.message || 'Unable to download payment receipt.');
    } finally {
      setDownloadingPaymentReceiptId(null);
    }
  };

  const mapNotificationType = (n: any): NotificationItem['type'] => {
    const ref = String(n.reference_type || '').toUpperCase();
    const text = `${n.title || ''} ${n.body || ''}`.toLowerCase();
    if (ref === 'CANCELLATION' || text.includes('cancel')) return 'CANCELLATION';
    if (ref === 'REFUND' || text.includes('refund')) return 'REFUND';
    if (ref === 'PAYMENT' || text.includes('payment')) return 'PAYMENT';
    if (ref === 'REVIEW' || text.includes('review')) return 'REVIEW';
    if (ref === 'SUPPORT' || ref === 'TICKET' || text.includes('ticket')) return 'SUPPORT';
    if (ref === 'PROMOTION' || text.includes('sale') || text.includes('promo')) return 'PROMO';
    if (ref === 'ORDER' || text.includes('order')) return 'ORDER';
    return 'SYSTEM';
  };

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      setNotificationsLoading(true);
      setNotificationsError(null);
      const res: any = await ApiClient.get('/api/v1/notifications');
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setNotifications(
        list.map((n: any) => ({
          id: n.id,
          title: n.title || n.subject || 'Marketplace Update',
          description: n.message || n.body || '',
          timeAgo: new Date(n.created_at || Date.now()).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          type: mapNotificationType(n),
          read: Boolean(n.is_read ?? String(n.delivery_status || '').toUpperCase() === 'READ'),
        }))
      );
    } catch (err: any) {
      setNotificationsError(err?.message || 'Unable to load notifications.');
    } finally {
      setNotificationsLoading(false);
    }
  }, [user?.id]);

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await ApiClient.post(`/api/v1/notifications/${encodeURIComponent(id)}/read`, {});
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err: any) {
      showToast(err?.message || 'Unable to mark notification as read.');
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await ApiClient.post('/api/v1/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      showToast('All notifications marked as read');
    } catch (err: any) {
      showToast(err?.message || 'Unable to mark notifications as read.');
    }
  };

  const handleDismissNotification = async (id: string) => {
    try {
      await ApiClient.delete(`/api/v1/notifications/${encodeURIComponent(id)}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showToast('Notification dismissed');
    } catch (err: any) {
      showToast(err?.message || 'Unable to dismiss notification.');
    }
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const tabParam = query.get('tab') as AccountTab;
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [query]);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    ApiClient.get('/api/v1/customer/profile')
      .then((res: any) => {
        const p = res?.data || res;
        if (!active || !p) return;
        const nextFullName = p.fullName || p.display_name || [p.first_name, p.last_name].filter(Boolean).join(' ') || profileData.fullName;
        const rawDob = p.dateOfBirth || (p.date_of_birth ? String(p.date_of_birth).slice(0, 10) : '');
        const normalizedDob = /^\d{4}-\d{2}-\d{2}/.test(String(rawDob)) ? String(rawDob).slice(0, 10) : '';
        setProfileData((prev) => ({
          ...prev,
          fullName: nextFullName,
          email: p.email || prev.email,
          occupation: p.occupation || prev.occupation,
          age: p.age || prev.age,
          nationality: p.nationality || prev.nationality,
          address: p.address || prev.address,
          gender: p.gender ? (String(p.gender).toUpperCase() === 'FEMALE' ? 'Female' : String(p.gender).toUpperCase() === 'MALE' ? 'Male' : p.gender) : prev.gender,
          dateOfBirth: normalizedDob || prev.dateOfBirth,
          avatarUrl: p.avatarUrl || prev.avatarUrl,
          memberSince: p.created_at ? String(new Date(p.created_at).getFullYear()) : prev.memberSince,
        }));
        if (p.avatarUrl || p.fullName) {
          updateUserProfile({
            ...(p.avatarUrl ? { avatarUrl: p.avatarUrl } : {}),
            ...(nextFullName ? { fullName: nextFullName } : {}),
          });
        }
        if (p.avatarPublicId) setAvatarPublicId(p.avatarPublicId);
      })
      .catch(() => { });

    ApiClient.get('/api/v1/customer/addresses')
      .then((res: any) => {
        const list = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
        if (!active) return;
        setAddresses(
          list.map((a: any, i: number) => ({
            id: a.id,
            title: a.address_type === 'OFFICE' ? 'Office' : i === 0 ? 'Home' : 'Location',
            fullName: a.recipient_name || profileData.fullName,
            phone: a.recipient_phone || '',
            street: a.address_line1 || '',
            city: a.city_code || 'Kathmandu',
            province: a.address_line2 || 'Bagmati',
            postalCode: a.postal_code || '',
            area: [a.address_line2, a.city_code].filter(Boolean).join(', ') || 'Nepal',
            isDefault: Boolean(a.is_default),
          }))
        );
      })
      .catch(() => { });

    fetchOverview();
    fetchOrders();
    fetchReviews();
    fetchPaymentHistory();
    fetchNotifications();

    ApiClient.get('/api/v1/products?limit=4&sortBy=newest')
      .then((res: any) => {
        const list = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : (Array.isArray(res?.products) ? res.products : []));
        if (!active) return;
        setRecommendedProducts(
          list.slice(0, 4).map((p: any) => ({
            id: p.id,
            name: p.name || 'Product',
            seller: (p.seller || p.brand || 'EVEREST DIRECT').toUpperCase(),
            price: Number(p.price || 0),
            comparePrice: Number(p.compareAtPrice || 0),
            discountBadge: p.discountBadge || '',
            rating: typeof p.rating === 'number' ? p.rating : 4.8,
            image: p.imageUrl || '/images/cat_smartwatch.jpg',
          }))
        );
      })
      .catch(() => { });

    const loadSupportTickets = () => {
      setSupportLoading(true);
      ApiClient.get('/api/v1/support')
        .then((res: any) => {
          const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
          if (!active) return;
          setSupportTickets(
            list.map((t: any) => ({
              id: t.id,
              ticketNumber: t.ticket_no || `#${String(t.id).slice(0, 8)}`,
              orderNumber: t.reference_id ? `#${String(t.reference_id).slice(0, 8)}` : undefined,
              title: t.subject || 'Support Inquiry',
              preview: t.description || t.subject || '',
              category:
                t.category_code === 'PAYMENT_ISSUE'
                  ? 'Payment'
                  : t.category_code === 'PRODUCT_INQUIRY'
                    ? 'Product Inquiry'
                    : t.category_code === 'OTHER'
                      ? 'Other'
                      : 'Order Issue',
              status:
                t.status === 'RESOLVED' || t.status === 'CLOSED'
                  ? 'Resolved'
                  : t.status === 'IN_PROGRESS'
                    ? 'In Progress'
                    : 'Open',
              updatedAt: new Date(t.updated_at || t.created_at || Date.now()).toLocaleDateString('en-GB'),
              createdAt: t.created_at,
              messages: [],
              attachments: [],
            }))
          );
        })
        .catch(() => { })
        .finally(() => {
          if (active) setSupportLoading(false);
        });
    };
    loadSupportTickets();

    setWishlistLoading(true);
    ApiClient.get('/api/v1/customer/preferences')
      .then((res: any) => {
        const prefs = res?.data || res;
        if (!active || !prefs) return;
        setWishlistItems(Array.isArray(prefs.wishlist) ? prefs.wishlist : []);
      })
      .catch(() => { })
      .finally(() => {
        if (active) setWishlistLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const activeOrdersSource = liveOrders;

  const filteredOrders = (() => {
    let list: MockOrder[] = [];
    if (orderSubTab === 'pending') {
      list = activeOrdersSource.filter((o) => o.status === 'PENDING');
    } else if (orderSubTab === 'completed') {
      list = activeOrdersSource.filter((o) => o.status === 'COMPLETED');
    } else if (orderSubTab === 'cancelled') {
      list = activeOrdersSource.filter((o) => o.status === 'CANCELLED');
    } else {
      list = activeOrdersSource;
    }

    if (orderSearchQuery.trim()) {
      const q = orderSearchQuery.toLowerCase();
      return list.filter((order) => {
        const matchNumber = order.orderNumber.toLowerCase().includes(q);
        const matchTitle = order.title.toLowerCase().includes(q);
        const matchItem = order.items.some((i) => i.productName.toLowerCase().includes(q));
        return matchNumber || matchTitle || matchItem;
      });
    }

    return list;
  })();

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res: any = await ApiClient.patch('/api/v1/customer/profile', {
        fullName: profileData.fullName,
        email: profileData.email,
        occupation: profileData.occupation,
        dateOfBirth: profileData.dateOfBirth,
        age: profileData.age,
        gender: profileData.gender,
        nationality: profileData.nationality,
        address: profileData.address,
      });
      const saved = res?.data || res;
      if (saved) {
        setProfileData((prev) => ({
          ...prev,
          fullName: saved.fullName || prev.fullName,
          email: saved.email || prev.email,
          occupation: saved.occupation ?? prev.occupation,
          dateOfBirth: saved.dateOfBirth ?? prev.dateOfBirth,
          age: saved.age ?? prev.age,
          gender: saved.gender ?? prev.gender,
          nationality: saved.nationality ?? prev.nationality,
          address: saved.address ?? prev.address,
        }));
      }
      updateUserProfile({ fullName: profileData.fullName, email: profileData.email });
      setIsEditingProfile(false);
      showToast('Profile information saved to database!');
    } catch (err: any) {
      showToast(err?.message || 'Unable to save profile');
    }
  };

  const openTicketDetails = async (ticketId: string) => {
    setSelectedTicketId(ticketId);
    try {
      const res: any = await ApiClient.get(`/api/v1/support/${encodeURIComponent(ticketId)}`);
      const t = res?.data || res;
      if (!t?.id) return;
      const mappedMsgs = Array.isArray(t.messages)
        ? t.messages.map((m: any) => ({
            id: m.id,
            sender: m.sender_user_id === user?.id ? ('user' as const) : ('agent' as const),
            senderName: m.sender_user_id === user?.id ? 'You' : m.sender_name || 'Support Agent',
            timestamp: new Date(m.created_at || Date.now()).toLocaleString('en-GB', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            }),
            content: m.message_text || '',
          }))
        : [];
      const mappedAtts: SupportAttachment[] = Array.isArray(t.attachments)
        ? t.attachments.map((a: any) => ({
            id: a.id,
            fileName: a.file_name,
            fileUrl: a.file_url,
            mimeType: a.mime_type,
          }))
        : [];

      setSupportTickets((prev) =>
        prev.map((item) =>
          item.id === ticketId
            ? {
                ...item,
                messages: mappedMsgs,
                attachments: mappedAtts,
                createdAt: t.created_at || item.createdAt,
              }
            : item
        )
      );
    } catch (err: any) {
      showToast(err?.message || 'Unable to load ticket details.');
    }
  };

  const handleSupportImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'ticket' | 'reply'
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setSupportUploadError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    for (const f of files) {
      if (!validTypes.includes(f.type)) {
        setSupportUploadError('Only JPG, PNG, WebP, GIF, or SVG images are allowed.');
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        setSupportUploadError('Each image must be 10MB or smaller.');
        return;
      }
    }

    try {
      setIsUploadingSupportImage(true);
      const uploadedList: SupportAttachment[] = [];
      for (const f of files.slice(0, 5)) {
        const uploaded = await uploadImageFile(f, {
          category: 'support',
          entityType: 'SUPPORT_TICKET',
          entityId: selectedTicketId || undefined,
        });
        uploadedList.push({
          fileName: uploaded.fileName || f.name,
          fileUrl: uploaded.url,
          mimeType: f.type,
          publicId: uploaded.publicId,
        });
      }
      if (target === 'ticket') {
        setAttachedFiles((prev) => [...prev, ...uploadedList].slice(0, 5));
      } else {
        setReplyAttachments((prev) => [...prev, ...uploadedList].slice(0, 5));
      }
      showToast(`Uploaded ${uploadedList.length} image(s)`);
    } catch (err: any) {
      setSupportUploadError(err?.message || 'Image upload failed.');
    } finally {
      setIsUploadingSupportImage(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicketId) return;

    const text = replyMessage.trim();
    try {
      await ApiClient.post(`/api/v1/support/${encodeURIComponent(selectedTicketId)}/messages`, {
        messageBody: text,
        attachments: replyAttachments.map((a) => ({
          fileName: a.fileName,
          fileUrl: a.fileUrl,
          mimeType: a.mimeType,
        })),
      });
      setReplyMessage('');
      setReplyAttachments([]);
      await openTicketDetails(selectedTicketId);
      showToast('Your reply has been posted to the support thread.');
    } catch (err: any) {
      showToast(err?.message || 'Unable to send reply.');
    }
  };

  // Submit Support Ticket
  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketDescription.trim()) return;

    try {
      setIsSubmittingTicket(true);
      const ticketTypeCode =
        ticketCategory === 'Payment'
          ? 'PAYMENT_ISSUE'
          : ticketCategory === 'Product Inquiry'
            ? 'PRODUCT_INQUIRY'
            : ticketCategory === 'Other'
              ? 'OTHER'
              : 'ORDER_INQUIRY';
      const res: any = await ApiClient.post('/api/v1/support', {
        ticketType: ticketTypeCode,
        subject: ticketSubject.trim(),
        initialMessage: ticketDescription.trim(),
        attachments: attachedFiles.map((a) => ({
          fileName: a.fileName,
          fileUrl: a.fileUrl,
          mimeType: a.mimeType,
          publicId: a.publicId,
        })),
      });
      const data = res?.data || res;
      const newTicket: SupportTicket = {
        id: data?.id || `tkt-${Date.now()}`,
        ticketNumber: data?.ticket_no || `#TKT-${Date.now().toString().slice(-6)}`,
        title: ticketSubject.trim(),
        preview: ticketDescription.slice(0, 80),
        category: ticketCategory,
        status: 'Open',
        updatedAt: 'Updated just now',
        createdAt: data?.created_at || new Date().toISOString(),
        assignedAgent: 'Support Team',
        attachments: Array.isArray(data?.attachments)
          ? data.attachments.map((a: any) => ({
              id: a.id,
              fileName: a.file_name,
              fileUrl: a.file_url,
              mimeType: a.mime_type,
            }))
          : attachedFiles,
        messages: [
          {
            id: `m-${Date.now()}`,
            sender: 'user',
            senderName: 'You',
            timestamp: 'Just now',
            content: ticketDescription.trim(),
          },
        ],
      };

      setSupportTickets((prev) => [newTicket, ...prev]);
      setIsRaiseTicketModalOpen(false);
      setTicketSubject('');
      setTicketDescription('');
      setAttachedFiles([]);
      setSupportUploadError(null);
      showToast('Support ticket saved! Our team will assist you shortly.');
    } catch (err: any) {
      showToast(err?.message || 'Unable to create support ticket.');
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  // Save Location from Modal (Supports Add New & Edit Existing in PostgreSQL)
  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalFullName = addressForm.fullName.trim() || profileData.fullName || 'Customer';
    const finalStreet = addressForm.addressLine.trim();
    const finalCity = addressForm.city.trim() || 'Kathmandu';
    const finalProvince = addressForm.province.trim() || 'Bagmati';
    const finalPostalCode = addressForm.postalCode.trim() || '44600';
    const finalPhone = addressForm.phone.trim() || '9800000000';

    if (!finalStreet) {
      showToast('Please enter a street / delivery address.');
      return;
    }

    if (editingAddress) {
      try {
        const res: any = await ApiClient.patch(`/api/v1/customer/addresses/${editingAddress.id}`, {
          recipientName: finalFullName,
          phoneNo: finalPhone,
          addressLine1: finalStreet,
          addressLine2: finalProvince,
          city: finalCity,
          stateProvince: finalProvince,
          postalCode: finalPostalCode,
          isDefault: addressForm.isDefault,
        });
        const saved = res?.data || res;
        setAddresses((prev) =>
          prev.map((a) =>
            a.id === editingAddress.id
              ? {
                  ...a,
                  id: saved?.id || a.id,
                  fullName: finalFullName,
                  phone: finalPhone,
                  street: finalStreet,
                  city: finalCity,
                  province: finalProvince,
                  postalCode: finalPostalCode,
                  area: `${finalProvince}, ${finalCity}`,
                  isDefault: addressForm.isDefault,
                }
              : addressForm.isDefault
                ? { ...a, isDefault: false }
                : a
          )
        );
        showToast('Address updated in database!');
      } catch (err: any) {
        showToast(err?.message || 'Unable to update address');
        return;
      }
    } else {
      try {
        const res: any = await ApiClient.post('/api/v1/customer/addresses', {
          recipientName: finalFullName,
          phoneNo: finalPhone,
          addressLine1: finalStreet,
          addressLine2: finalProvince,
          city: finalCity,
          stateProvince: finalProvince,
          postalCode: finalPostalCode,
          isDefault: addresses.length === 0 ? true : addressForm.isDefault,
        });
        const saved = res?.data || res;
        const dbId = saved?.id || `addr-${Date.now()}`;
        const makeDefault = addresses.length === 0 ? true : addressForm.isDefault;

        const newAddr: AddressItem = {
          id: dbId,
          title: addresses.length === 0 ? 'Home' : addresses.length === 1 ? 'Office' : 'Location',
          fullName: finalFullName,
          phone: finalPhone,
          street: finalStreet,
          city: finalCity,
          province: finalProvince,
          postalCode: finalPostalCode,
          area: `${finalProvince}, ${finalCity}`,
          isDefault: makeDefault,
        };

        if (makeDefault) {
          setAddresses((prev) => [...prev.map((a) => ({ ...a, isDefault: false })), newAddr]);
        } else {
          setAddresses((prev) => [...prev, newAddr]);
        }
        showToast('New location saved to database!');
      } catch (err: any) {
        showToast(err?.message || 'Unable to save address');
        return;
      }
    }

    setIsAddressModalOpen(false);
    setEditingAddress(null);
    setAddressForm({
      fullName: '',
      phone: '',
      addressLine: '',
      city: 'Pokhara',
      province: 'Gandaki',
      postalCode: '33700',
      isDefault: false,
    });
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await ApiClient.delete(`/api/v1/customer/addresses/${id}`).catch(() => { });
    } catch { }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.');
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res: any = await ApiClient.patch('/api/v1/customer/profile', {
        fullName: profileData.fullName,
        email: profileData.email,
        occupation: profileData.occupation,
        dateOfBirth: profileData.dateOfBirth,
        age: profileData.age,
        gender: profileData.gender,
        nationality: profileData.nationality,
        address: profileData.address,
      });
      const saved = res?.data || res;
      if (saved) {
        setProfileData((prev) => ({
          ...prev,
          fullName: saved.fullName || prev.fullName,
          email: saved.email || prev.email,
          occupation: saved.occupation ?? prev.occupation,
          dateOfBirth: saved.dateOfBirth ?? prev.dateOfBirth,
          age: saved.age ?? prev.age,
          gender: saved.gender ?? prev.gender,
          nationality: saved.nationality ?? prev.nationality,
          address: saved.address ?? prev.address,
        }));
      }
      updateUserProfile({ fullName: profileData.fullName, email: profileData.email });
      setIsEditingProfile(false);
      showToast('Profile changes saved to database!');
    } catch (err: any) {
      showToast(err?.message || 'Unable to save profile changes');
    }
  };

  return (
    <div style={{ backgroundColor: '#FAF3E9', minHeight: 'calc(100vh - 200px)', padding: '28px 20px 60px 20px' }}>
      {/* Toast notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            padding: '12px 22px',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            zIndex: 9999,
            fontSize: '13.5px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span style={{ color: '#22c55e', fontSize: '16px' }}>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <div style={{ maxWidth: '1220px', margin: '0 auto' }}>
        {/* Breadcrumb Navigation */}
        <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '14px', display: 'flex', gap: '6px' }}>
          <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <span style={{ color: '#111827', fontWeight: 600 }}>
            {activeTab === 'reviews' ? 'My Reviews' : 'Profile'}
          </span>
        </div>

        {/* Page Title Section */}
        <div style={{ marginBottom: '24px' }}>
          <h1
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#111827',
              margin: '0 0 6px 0',
              letterSpacing: '-0.02em',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            {activeTab === 'reviews' ? 'My Reviews' : 'My Account'}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0 }}>
            Manage your profile, orders, and preferences
          </p>
        </div>

        {/* Main 2-Column Grid */}
        <div
          className="account-page-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '270px 1fr',
            gap: '24px',
            alignItems: 'start',
          }}
        >
          {/* ================================================================ */}
          {/* LEFT SIDEBAR NAVIGATION CARD                                     */}
          {/* ================================================================ */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #EDE8E1',
              padding: '32px 16px 24px 16px',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
            }}
          >
            {/* User Profile Thumbnail Summary */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '50%',
                  margin: '0 auto 12px auto',
                  overflow: 'hidden',
                  border: '2px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                  backgroundColor: '#1E293B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={profileData.avatarUrl}
                  alt={profileData.fullName}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: '0 0 3px 0' }}>
                {profileData.fullName}
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
                {profileData.email}
              </p>
            </div>

            {/* Sidebar Navigation Items */}
            <nav className="account-sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {[
                { id: 'overview' as AccountTab, label: 'Overview', icon: 'grid' },
                { id: 'profile' as AccountTab, label: 'Profile', icon: 'user' },
                { id: 'addresses' as AccountTab, label: 'Addresses', icon: 'map-pin' },
                { id: 'orders' as AccountTab, label: 'Orders', icon: 'package' },
                { id: 'wishlist' as AccountTab, label: 'My Wishlist', icon: 'heart' },
                { id: 'reviews' as AccountTab, label: 'Reviews', icon: 'star' },
                { id: 'payments' as AccountTab, label: 'Payments', icon: 'credit-card' },
                { id: 'notifications' as AccountTab, label: 'Notifications', icon: 'bell' },
                { id: 'supports' as AccountTab, label: 'Supports', icon: 'headset' },
              ].map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSelectedTicketId(null);
                      setIsEditingProfile(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '11px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: isActive ? '#EDF4FC' : 'transparent',
                      color: isActive ? '#0B4EA2' : '#334155',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '13.5px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      position: 'relative',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) (e.currentTarget.style.backgroundColor = '#F8FAFC');
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) (e.currentTarget.style.backgroundColor = 'transparent');
                    }}
                  >
                    {isActive && (
                      <span
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: '6px',
                          bottom: '6px',
                          width: '3.5px',
                          backgroundColor: '#0B4EA2',
                          borderRadius: '0 4px 4px 0',
                        }}
                      />
                    )}

                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px' }}>
                      {item.icon === 'grid' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="7" height="7"></rect>
                          <rect x="14" y="3" width="7" height="7"></rect>
                          <rect x="14" y="14" width="7" height="7"></rect>
                          <rect x="3" y="14" width="7" height="7"></rect>
                        </svg>
                      )}
                      {item.icon === 'user' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                      )}
                      {item.icon === 'map-pin' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                      )}
                      {item.icon === 'package' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="m7.5 4.27 9 5.15"></path>
                          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path>
                          <path d="m3.3 7 8.7 5 8.7-5"></path>
                          <path d="M12 22V12"></path>
                        </svg>
                      )}
                      {item.icon === 'heart' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                      )}
                      {item.icon === 'star' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                      )}
                      {item.icon === 'credit-card' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                          <line x1="1" y1="10" x2="23" y2="10"></line>
                        </svg>
                      )}
                      {item.icon === 'bell' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                        </svg>
                      )}
                      {item.icon === 'headset' && (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
                        </svg>
                      )}
                    </span>

                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.id === 'notifications' && unreadNotificationsCount > 0 && (
                      <span
                        style={{
                          backgroundColor: '#E63946',
                          color: '#FFFFFF',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '1px 7px',
                          borderRadius: '999px',
                          lineHeight: 1.4,
                        }}
                      >
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* ================================================================ */}
          {/* RIGHT MAIN CONTENT CONTAINER                                     */}
          {/* ================================================================ */}
          <div
            className={
              activeTab === 'overview' || activeTab === 'addresses'
                ? 'account-overview-container'
                : 'account-card-container'
            }
            style={
              activeTab === 'overview' || activeTab === 'addresses'
                ? { minHeight: '560px' }
                : {
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #EDE8E1',
                  padding: '28px 32px',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
                  minHeight: '560px',
                }
            }
          >
            {/* ============================================================== */}
            {/* TAB: OVERVIEW (Exact Match to Mockup Image)                    */}
            {/* ============================================================== */}
            {activeTab === 'overview' && (
              <div>
                {/* Overview Title */}
                <h2
                  style={{
                    fontSize: '22px',
                    fontWeight: 700,
                    color: '#111827',
                    margin: '0 0 18px 0',
                  }}
                >
                  Overview
                </h2>

                {/* 3 Stats Cards in a Row */}
                {overviewError && (
                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', marginBottom: '16px' }}>
                    {overviewError}
                  </div>
                )}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '16px',
                    marginBottom: '20px',
                  }}
                >
                  {/* Card 1: Total Orders & Status Breakdown */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '16px 20px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                      Total Orders
                    </div>
                    <div
                      style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        color: '#E12B38',
                        margin: '4px 0 2px 0',
                      }}
                    >
                      {overviewLoading && !overviewData ? '—' : overviewData?.stats?.totalOrders ?? 0}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>
                      {overviewData?.stats
                        ? `${overviewData.stats.completedOrders} completed · ${overviewData.stats.pendingOrders} pending · ${overviewData.stats.cancelledOrders} cancelled`
                        : '0 orders this month'}
                    </div>
                  </div>

                  {/* Card 2: Total Spending */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '16px 20px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                      Total Spending
                    </div>
                    <div
                      style={{
                        fontSize: '24px',
                        fontWeight: 700,
                        color: '#111827',
                        margin: '4px 0 2px 0',
                      }}
                    >
                      {overviewLoading && !overviewData
                        ? '—'
                        : `Rs. ${Number(overviewData?.stats?.totalSpending ?? 0).toLocaleString()}`}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>
                      {overviewData?.stats?.ordersThisMonth ?? 0} orders this month · {overviewData?.stats?.wishlistCount ?? 0} wishlist
                    </div>
                  </div>

                  {/* Card 3: Reviews Given */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '16px 20px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                      Reviews Given
                    </div>
                    <div
                      style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        color: '#111827',
                        margin: '4px 0 2px 0',
                      }}
                    >
                      {overviewLoading && !overviewData ? '—' : overviewData?.stats?.reviewsCount ?? 0}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>
                      Avg. rating: {(overviewData?.stats?.averageRating ?? 0).toFixed(1)} ★
                    </div>
                  </div>
                </div>

                {/* Section 1: RECENT ORDERS CARD */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    marginBottom: '20px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: '#64748B',
                      letterSpacing: '0.8px',
                      textTransform: 'uppercase',
                      marginBottom: '2px',
                    }}
                  >
                    RECENT ACTIVITY
                  </div>
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      color: '#111827',
                      margin: '0 0 12px 0',
                    }}
                  >
                    Recent Orders
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {overviewLoading && !overviewData ? (
                      <div style={{ padding: '16px 0', fontSize: '13px', color: '#64748B' }}>
                        Loading recent orders...
                      </div>
                    ) : !overviewData?.recentOrders || overviewData.recentOrders.length === 0 ? (
                      <div style={{ padding: '16px 0', fontSize: '13px', color: '#64748B' }}>
                        You have not placed any orders yet.
                      </div>
                    ) : (
                      overviewData.recentOrders.map((item, idx, arr) => {
                        const placedStr = new Date(item.placedAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        });
                        return (
                          <div
                            key={item.id}
                            onClick={() => setActiveTab('orders')}
                            style={{
                              padding: '12px 0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              borderBottom: idx < arr.length - 1 ? '1px solid #F1F5F9' : 'none',
                              cursor: 'pointer',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                              <div
                                style={{
                                  width: '42px',
                                  height: '42px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: '#F8FAFC',
                                  overflow: 'hidden',
                                  flexShrink: 0,
                                }}
                              >
                                <img
                                  src={item.primaryImageUrl || '/images/cat_smartwatch.jpg'}
                                  alt={item.primaryItemName || item.orderNumber}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = '/images/cat_smartwatch.jpg';
                                  }}
                                />
                              </div>
                              <div>
                                <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#111827' }}>
                                  {item.primaryItemName || `Order ${item.orderNumber}`}
                                </div>
                                <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                                  Order {item.orderNumber} · {placedStr} · {String(item.status || '').replace(/_/g, ' ')}
                                </div>
                              </div>
                            </div>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>
                              Rs. {Number(item.grandTotal || 0).toLocaleString()}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '14px' }}>
                    Showing {overviewData?.recentOrders?.length ?? 0} of {overviewData?.stats?.totalOrders ?? 0} orders
                  </div>
                </div>

                {/* Recent Activities from Audit Log (if any) */}
                {overviewData?.recentActivities && overviewData.recentActivities.length > 0 && (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '20px 24px',
                      marginBottom: '20px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#64748B',
                        letterSpacing: '0.8px',
                        textTransform: 'uppercase',
                        marginBottom: '2px',
                      }}
                    >
                      ACCOUNT LOG
                    </div>
                    <h3
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: '#111827',
                        margin: '0 0 12px 0',
                      }}
                    >
                      Recent Activities
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {overviewData.recentActivities.slice(0, 5).map((act) => (
                        <div
                          key={act.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '12.5px',
                            padding: '6px 0',
                            borderBottom: '1px solid #F8FAFC',
                          }}
                        >
                          <span style={{ color: '#1E293B', fontWeight: 500 }}>{act.summary}</span>
                          <span style={{ color: '#94A3B8', fontSize: '11.5px', flexShrink: 0, marginLeft: '12px' }}>
                            {new Date(act.activityAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section 2: RECOMMENDED PRODUCTS CARD (Picks For You) */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: '#64748B',
                      letterSpacing: '0.8px',
                      textTransform: 'uppercase',
                      marginBottom: '2px',
                    }}
                  >
                    PICKS FOR YOU
                  </div>
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      color: '#111827',
                      margin: '0 0 16px 0',
                    }}
                  >
                    Recommended Products
                  </h3>

                  <div
                    className="account-recommended-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '14px',
                    }}
                  >
                    {recommendedProducts.length === 0 ? (
                      <div style={{ gridColumn: '1 / -1', fontSize: '12.5px', color: '#64748B', padding: '12px 0' }}>
                        No product recommendations available right now.
                      </div>
                    ) : (
                      recommendedProducts.map((prod) => (
                      <div
                        key={prod.id}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          position: 'relative',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                        }}
                      >
                        {/* Image Container with Badges */}
                        <div
                          style={{
                            width: '100%',
                            height: '150px',
                            backgroundColor: '#F8FAFC',
                            position: 'relative',
                            overflow: 'hidden',
                          }}
                        >
                          {prod.discountBadge && (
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
                              {prod.discountBadge}
                            </div>
                          )}

                          <div
                            style={{
                              position: 'absolute',
                              top: '8px',
                              right: '8px',
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#64748B',
                              fontSize: '11px',
                              cursor: 'pointer',
                              zIndex: 2,
                            }}
                          >
                            ♡
                          </div>

                          <img
                            src={prod.image}
                            alt={prod.name}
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

                        {/* Content */}
                        <div
                          style={{
                            padding: '10px 12px',
                            display: 'flex',
                            flexDirection: 'column',
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              fontSize: '9.5px',
                              fontWeight: 500,
                              color: '#E12B38',
                              letterSpacing: '0.5px',
                              textTransform: 'uppercase',
                              marginBottom: '2px',
                            }}
                          >
                            {prod.seller}
                          </div>

                          <h4
                            style={{
                              fontSize: '12.5px',
                              fontWeight: 500,
                              color: '#111827',
                              margin: '0 0 5px 0',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={prod.name}
                          >
                            {prod.name}
                          </h4>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '3px',
                              marginBottom: '8px',
                            }}
                          >
                            <span style={{ color: '#F59E0B', fontSize: '9.5px' }}>★★★★★</span>
                            <span style={{ fontSize: '10px', color: '#64748B' }}>
                              ({prod.rating})
                            </span>
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginTop: 'auto',
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  fontSize: '13px',
                                  fontWeight: 600,
                                  color: '#111827',
                                }}
                              >
                                Rs. {prod.price.toLocaleString()}
                              </div>
                              {prod.comparePrice > prod.price && (
                                <del style={{ fontSize: '10px', color: '#E12B38' }}>
                                  Rs. {prod.comparePrice.toLocaleString()}
                                </del>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await addToCart(prod.id, 1, {
                                    title: prod.name,
                                    price: prod.price,
                                    imageUrl: prod.image,
                                    seller: prod.seller,
                                  });
                                  showToast(`Added ${prod.name} to cart!`);
                                } catch (err: any) {
                                  showToast(err?.message || 'Unable to add item to cart');
                                }
                              }}
                              title="Add to Cart"
                              style={{
                                backgroundColor: '#0E5AA7',
                                color: '#FFFFFF',
                                border: 'none',
                                width: '28px',
                                height: '28px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px',
                              }}
                            >
                              <svg
                                width="14"
                                height="14"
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
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: ADDRESSES (Matches Mockup Image 2 Exactly)               */}
            {/* ============================================================== */}
            {activeTab === 'addresses' && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '24px',
                  }}
                >
                  <div>
                    <h2
                      style={{
                        fontSize: '22px',
                        fontWeight: 700,
                        color: '#111827',
                        margin: '0 0 4px 0',
                        fontFamily: "'Playfair Display', Georgia, serif",
                      }}
                    >
                      My Addresses
                    </h2>
                    <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                      Manage your delivery addresses
                    </p>
                  </div>

                  {/* Red + Add Address Button (Matches Image 2) */}
                  <button
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressForm({
                        fullName: '',
                        phone: '',
                        addressLine: '',
                        city: 'Pokhara',
                        province: 'Gandaki',
                        postalCode: '33700',
                        isDefault: false,
                      });
                      setIsAddressModalOpen(true);
                    }}
                    style={{
                      backgroundColor: '#E12B38',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '9px 18px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(225, 43, 56, 0.25)',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = '#C81E2B')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = '#E12B38')
                    }
                  >
                    <span style={{ fontSize: '16px', lineHeight: 1 }}>+</span>
                    <span>Add Address</span>
                  </button>
                </div>

                {/* Address Cards List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {addresses.length === 0 && (
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '32px 24px',
                        textAlign: 'center',
                        color: '#64748B',
                        fontSize: '13.5px',
                      }}
                    >
                      You have no saved delivery addresses yet. Click <strong>+ Add Address</strong> above to save one for checkout.
                    </div>
                  )}
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '20px 24px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '16px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                      }}
                    >
                      <div>
                        {/* Title with Blue Location Pin Icon */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '10px',
                          }}
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#0E5AA7"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                          </svg>
                          <h3
                            style={{
                              fontSize: '15px',
                              fontWeight: 700,
                              color: '#111827',
                              margin: 0,
                            }}
                          >
                            {addr.title}
                          </h3>
                        </div>

                        {/* Indented Address Details */}
                        <div style={{ paddingLeft: '26px' }}>
                          <div
                            style={{
                              fontSize: '13.5px',
                              fontWeight: 700,
                              color: '#111827',
                              marginBottom: '3px',
                            }}
                          >
                            {addr.fullName}
                          </div>
                          <div
                            style={{
                              fontSize: '12.5px',
                              color: '#64748B',
                              marginBottom: '2px',
                            }}
                          >
                            {addr.phone}
                          </div>
                          <div
                            style={{
                              fontSize: '12.5px',
                              color: '#64748B',
                              marginBottom: '2px',
                            }}
                          >
                            {addr.street}
                          </div>
                          <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                            {addr.area}
                          </div>
                        </div>
                      </div>

                      {/* Right Action Icons: Blue Edit & Red Delete */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          onClick={() => {
                            setEditingAddress(addr);
                            setAddressForm({
                              fullName: addr.fullName,
                              phone: addr.phone,
                              addressLine: addr.street,
                              city: addr.city || 'Pokhara',
                              province: addr.province || 'Gandaki',
                              postalCode: addr.postalCode || '33700',
                              isDefault: !!addr.isDefault,
                            });
                            setIsAddressModalOpen(true);
                          }}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '6px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #BFDBFE',
                            color: '#0E5AA7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = '#EDF4FC')
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = '#FFFFFF')
                          }
                          title="Edit Address"
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#0E5AA7"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '6px',
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #FECACA',
                            color: '#E12B38',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = '#FEF2F2')
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = '#FFFFFF')
                          }
                          title="Delete Address"
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#E12B38"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: SUPPORTS (Support Center)                                 */}
            {/* ============================================================== */}
            {activeTab === 'supports' && !selectedTicketId && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: '0 0 4px 0' }}>
                      Support Center
                    </h2>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
                      Get help with your orders, payments, delivery, and more.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setTicketCategory('Order Issue');
                      setTicketSubject('');
                      setTicketDescription('');
                      setIsRaiseTicketModalOpen(true);
                    }}
                    style={{
                      backgroundColor: '#E63946',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '9px 18px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(230, 57, 70, 0.25)',
                    }}
                  >
                    + Raise New Ticket
                  </button>
                </div>

                {/* 6 Category Quick Topic Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px', marginBottom: '22px' }}>
                  {[
                    { label: 'Order Issues', desc: 'Delayed, missing, or...', Icon: Package },
                    { label: 'Delivery & Tracking', desc: 'Real-time courier up...', Icon: Truck },
                    { label: 'Payment Issues', desc: 'Refunds, secure che...', Icon: CreditCard },
                    { label: 'Return & Refund', desc: 'Returns process and...', Icon: RefreshCw },
                    { label: 'Product Inquiry', desc: 'Authenticity & produ...', Icon: Clock },
                    { label: 'Other Support', desc: 'Account issues or sp...', Icon: MessageSquare },
                  ].map((cat) => {
                    const TopicIcon = cat.Icon;
                    return (
                      <div
                        key={cat.label}
                        onClick={() => {
                          setTicketCategory(cat.label.includes('Payment') ? 'Payment' : cat.label.includes('Inquiry') ? 'Product Inquiry' : cat.label.includes('Other') ? 'Other' : 'Order Issue');
                          setIsRaiseTicketModalOpen(true);
                        }}
                        style={{
                          backgroundColor: '#FAF8F5',
                          border: '1px solid #EDE8E1',
                          borderRadius: '8px',
                          padding: '12px 10px',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ marginBottom: '6px', color: '#0B4EA2', display: 'flex', alignItems: 'center' }}>
                          <TopicIcon size={18} />
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#111827', marginBottom: '2px' }}>{cat.label}</div>
                        <div style={{ fontSize: '10px', color: '#64748B' }}>{cat.desc}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Metric Summary Bar */}
                <div style={{ display: 'flex', gap: '24px', padding: '12px 18px', backgroundColor: '#FAF8F5', borderRadius: '8px', border: '1px solid #EDE8E1', marginBottom: '18px', fontSize: '13px' }}>
                  <div>Total Tickets: <strong>{supportTickets.length}</strong></div>
                  <div>Open: <strong style={{ color: '#16A34A' }}>{supportTickets.filter((t) => t.status === 'Open').length}</strong></div>
                  <div>In Progress: <strong style={{ color: '#D97706' }}>{supportTickets.filter((t) => t.status === 'In Progress' || t.status === 'Awaiting Reply').length}</strong></div>
                  <div>Resolved: <strong style={{ color: '#64748B' }}>{supportTickets.filter((t) => t.status === 'Resolved').length}</strong></div>
                </div>

                {/* Search & Filter Bar */}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
                  <input
                    type="text"
                    placeholder="Search tickets..."
                    value={supportSearch}
                    onChange={(e) => setSupportSearch(e.target.value)}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                  <select
                    value={supportStatusFilter}
                    onChange={(e) => setSupportStatusFilter(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0B4EA2', fontWeight: 600 }}
                  >
                    <option value="ALL">Status: All</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                {/* Tickets List */}
                {supportLoading && supportTickets.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    Loading support tickets...
                  </div>
                ) : supportTickets.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '10px', color: '#64748B', fontSize: '13px' }}>
                    No support tickets yet. Click "+ Raise New Ticket" if you need assistance.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {supportTickets
                      .filter((tkt) => {
                        if (supportStatusFilter !== 'ALL' && tkt.status !== supportStatusFilter) return false;
                        if (supportSearch.trim()) {
                          const q = supportSearch.toLowerCase();
                          return (
                            tkt.title.toLowerCase().includes(q) ||
                            tkt.ticketNumber.toLowerCase().includes(q) ||
                            tkt.preview.toLowerCase().includes(q)
                          );
                        }
                        return true;
                      })
                      .map((tkt) => (
                        <div
                          key={tkt.id}
                          style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #EDE8E1',
                            borderRadius: '10px',
                            padding: '16px 20px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {tkt.hasNotificationDot && <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#E63946' }} />}
                              <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#0B4EA2' }}>{tkt.ticketNumber}</span>
                              {tkt.orderNumber && <span style={{ fontSize: '12px', color: '#64748B' }}>· Order: {tkt.orderNumber}</span>}
                            </div>

                            <span
                              style={{
                                backgroundColor: tkt.status === 'Awaiting Reply' ? '#FEF3C7' : tkt.status === 'In Progress' ? '#EDF4FC' : tkt.status === 'Open' ? '#DCFCE7' : '#F1F5F9',
                                color: tkt.status === 'Awaiting Reply' ? '#D97706' : tkt.status === 'In Progress' ? '#0B4EA2' : tkt.status === 'Open' ? '#16A34A' : '#64748B',
                                fontSize: '11px',
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: '12px',
                              }}
                            >
                              {tkt.status}
                            </span>
                          </div>

                          <h4 style={{ fontSize: '14.5px', fontWeight: 800, color: '#111827', margin: '0 0 4px 0' }}>
                            {tkt.title}
                          </h4>
                          <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 12px 0' }}>
                            {tkt.preview}
                          </p>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                              <span style={{ backgroundColor: '#FAF8F5', border: '1px solid #E2E8F0', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, color: '#475569' }}>
                                {tkt.category}
                              </span>
                              <span style={{ fontSize: '11.5px', color: '#94A3B8' }}>{tkt.updatedAt}</span>
                            </div>

                            <button
                              onClick={() => openTicketDetails(tkt.id)}
                              style={{
                                backgroundColor: '#FFFFFF',
                                color: '#0B4EA2',
                                border: '1px solid #CBD5E1',
                                borderRadius: '6px',
                                padding: '6px 14px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              View Conversation
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* TICKET CONVERSATION VIEW */}
            {activeTab === 'supports' && selectedTicketId && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <button
                    onClick={() => setSelectedTicketId(null)}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      padding: '6px 14px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0B4EA2',
                      cursor: 'pointer',
                    }}
                  >
                    ← Back to Supports
                  </button>

                  <div style={{ backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '6px', padding: '6px 14px', fontSize: '12.5px', color: '#64748B', flex: 1 }}>
                    Supports / {supportTickets.find((t) => t.id === selectedTicketId)?.ticketNumber}
                  </div>
                </div>

                {(() => {
                  const currentTicket = supportTickets.find((t) => t.id === selectedTicketId);
                  if (!currentTicket) return null;

                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: '20px', alignItems: 'start' }}>
                      <div>
                        <div style={{ border: '1.5px solid #0B4EA2', borderRadius: '10px', padding: '16px 20px', marginBottom: '18px', backgroundColor: '#FFFFFF' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 800, color: '#0B4EA2' }}>Ticket {currentTicket.ticketNumber}</span>
                            <span style={{ backgroundColor: '#FEF3C7', color: '#D97706', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '12px' }}>
                              {currentTicket.status}
                            </span>
                          </div>
                          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#111827', margin: '0 0 6px 0' }}>
                            {currentTicket.title}
                          </h3>
                          <div style={{ display: 'flex', gap: '10px', fontSize: '11.5px', color: '#64748B' }}>
                            <span style={{ backgroundColor: '#FAF8F5', border: '1px solid #E2E8F0', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                              {currentTicket.category}
                            </span>
                            <span>Opened Dec 15 2025 · Last action 1 hour ago</span>
                          </div>
                        </div>

                        <div style={{ border: '1px solid #EDE8E1', borderRadius: '12px', padding: '20px', backgroundColor: '#FFFFFF', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '420px', overflowY: 'auto' }}>
                          {currentTicket.messages.map((msg) => {
                            if (msg.sender === 'system') {
                              return (
                                <div key={msg.id} style={{ textAlign: 'center', margin: '6px 0' }}>
                                  <span style={{ backgroundColor: '#EDF4FC', color: '#0B4EA2', fontSize: '11.5px', fontWeight: 600, padding: '4px 14px', borderRadius: '20px' }}>
                                    {msg.content}
                                  </span>
                                </div>
                              );
                            }

                            const isUser = msg.sender === 'user';

                            return (
                              <div
                                key={msg.id}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: isUser ? 'flex-end' : 'flex-start',
                                }}
                              >
                                <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '4px' }}>
                                  <strong>{msg.senderName}</strong> · {msg.timestamp}
                                </div>

                                <div style={{ display: 'flex', gap: '8px', maxWidth: '85%' }}>
                                  {!isUser && (
                                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#111827', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, flexShrink: 0 }}>
                                      EP
                                    </div>
                                  )}

                                  <div
                                    style={{
                                      backgroundColor: isUser ? '#FFFFFF' : '#FAF8F5',
                                      border: isUser ? '1px solid #CBD5E1' : '1px solid #EDE8E1',
                                      borderRadius: '10px',
                                      padding: '12px 16px',
                                      fontSize: '13px',
                                      color: '#1E293B',
                                      lineHeight: 1.5,
                                    }}
                                  >
                                    {msg.content}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {replyAttachments.length > 0 && (
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                            {replyAttachments.map((att, idx) => (
                              <div key={idx} style={{ position: 'relative', width: '52px', height: '52px' }}>
                                <img src={att.fileUrl} alt={att.fileName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px', border: '1px solid #CBD5E1' }} />
                                <button
                                  type="button"
                                  onClick={() => setReplyAttachments((p) => p.filter((_, i) => i !== idx))}
                                  style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#E12B38', color: '#FFFFFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                  <X size={11} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <form onSubmit={handleSendReply} style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #CBD5E1', borderRadius: '25px', padding: '6px 14px', backgroundColor: '#FFFFFF' }}>
                          <input
                            type="text"
                            placeholder="Write your reply message..."
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px', padding: '4px' }}
                          />
                          <label title="Attach image" style={{ cursor: isUploadingSupportImage ? 'wait' : 'pointer', color: '#64748B', display: 'flex', alignItems: 'center' }}>
                            <Paperclip size={16} />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                              multiple
                              style={{ display: 'none' }}
                              disabled={isUploadingSupportImage}
                              onChange={(e) => handleSupportImageUpload(e, 'reply')}
                            />
                          </label>
                          <button type="submit" aria-label="Send reply" style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <Send size={14} />
                          </button>
                        </form>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderRadius: '10px', padding: '16px' }}>
                          <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#111827', margin: '0 0 12px 0' }}>Ticket Details</h4>
                          <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>RELATED ORDER</div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0B4EA2', marginBottom: '10px' }}>{currentTicket.orderNumber || 'General Inquiry'}</div>
                          <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>CREATED ON</div>
                          <div style={{ fontSize: '12.5px', color: '#1E293B', marginBottom: '10px' }}>
                            {currentTicket.createdAt ? new Date(currentTicket.createdAt).toLocaleString('en-GB') : currentTicket.updatedAt}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>ASSIGNED AGENT</div>
                          <div style={{ fontSize: '12.5px', color: '#1E293B' }}>{currentTicket.assignedAgent || 'Support Team'}</div>
                        </div>

                        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderRadius: '10px', padding: '16px' }}>
                          <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#111827', margin: '0 0 10px 0' }}>
                            Attachments ({currentTicket.attachments?.length || 0})
                          </h4>
                          {!currentTicket.attachments || currentTicket.attachments.length === 0 ? (
                            <div style={{ fontSize: '12px', color: '#94A3B8' }}>No attachments on this ticket.</div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {currentTicket.attachments.map((att, idx) => (
                                <a
                                  key={att.id || idx}
                                  href={att.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ backgroundColor: '#FAF8F5', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px 10px', fontSize: '12px', color: '#0B4EA2', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
                                >
                                  {att.fileUrl && (att.mimeType?.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(att.fileUrl)) ? (
                                    <img src={att.fileUrl} alt={att.fileName} style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }} />
                                  ) : (
                                    <FileText size={16} />
                                  )}
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att.fileName}</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>

                        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderRadius: '10px', padding: '16px' }}>
                          <h4 style={{ fontSize: '13px', fontWeight: 800, color: '#111827', margin: '0 0 8px 0' }}>Need immediate help?</h4>
                          <p style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.45, margin: 0 }}>
                            Our live support is online Sunday – Friday, 9:00 AM to 6:00 PM NPT. Email us at support@everestpasal.com
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: ORDERS (Matches All Mockup Images 1, 2, 3, 4 Exactly)    */}
            {/* ============================================================== */}
            {activeTab === 'orders' && (
              <div>
                {/* Header */}
                <div style={{ marginBottom: '22px' }}>
                  <h2
                    style={{
                      fontSize: '22px',
                      fontWeight: 700,
                      color: '#111827',
                      margin: '0 0 4px 0',
                      fontFamily: "'Playfair Display', Georgia, serif",
                    }}
                  >
                    My Orders
                  </h2>
                  <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                    Track and manage your purchases
                  </p>
                </div>

                {/* Subtab Navigation Bar with Rounded Outline & Active Blue Underline */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    marginBottom: '22px',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  {[
                    {
                      id: 'pending' as OrderSubTab,
                      label: orderSubTab === 'pending' ? 'Pending' : 'Upcoming',
                      color: orderSubTab === 'pending' ? '#D97706' : '#64748B',
                    },
                    {
                      id: 'completed' as OrderSubTab,
                      label: 'Completed',
                      color: '#16A34A',
                    },
                    {
                      id: 'cancelled' as OrderSubTab,
                      label: 'Cancelled',
                      color: '#DC2626',
                    },
                    {
                      id: 'history' as OrderSubTab,
                      label: 'Order History',
                      color: orderSubTab === 'history' ? '#0B4EA2' : '#64748B',
                    },
                  ].map((subTab) => {
                    const isSubActive = orderSubTab === subTab.id;
                    return (
                      <button
                        key={subTab.id}
                        onClick={() => setOrderSubTab(subTab.id)}
                        style={{
                          position: 'relative',
                          backgroundColor: 'transparent',
                          border: 'none',
                          padding: '12px 16px',
                          fontSize: '13px',
                          fontWeight: isSubActive ? 700 : 500,
                          color: subTab.color,
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = '#F8FAFC')
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = 'transparent')
                        }
                      >
                        <span>{subTab.label}</span>
                        {isSubActive && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: '68px',
                              height: '2.5px',
                              backgroundColor: '#0B4EA2',
                              borderRadius: '2px',
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input Field */}
                <div style={{ position: 'relative', width: '280px', marginBottom: '24px' }}>
                  <span
                    style={{
                      position: 'absolute',
                      left: '11px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#94A3B8',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Search orders or order IDs..."
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px 8px 32px',
                      borderRadius: '6px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                      color: '#111827',
                      outline: 'none',
                      backgroundColor: '#FFFFFF',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0B4EA2')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#E2E8F0')}
                  />
                </div>

                {/* Orders List */}
                {ordersError && (
                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                    {ordersError}
                  </div>
                )}

                {ordersLoading && activeOrdersSource.length === 0 ? (
                  <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B', fontSize: '13.5px' }}>
                    Loading your orders...
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '10px', color: '#64748B', fontSize: '13.5px' }}>
                    {orderSearchQuery.trim()
                      ? `No orders found matching "${orderSearchQuery}".`
                      : `No ${orderSubTab === 'history' ? '' : orderSubTab + ' '}orders found.`}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {filteredOrders.map((order, idx) => {
                      const firstItem = order.items[0];
                      const totalQty = order.items.reduce((sum, it) => sum + (it.quantity || 1), 0) || 1;
                      const extraItemsCount = Math.max(0, order.items.length - 1);

                      return (
                        <div
                          key={order.id}
                          style={{
                            paddingBottom: idx < filteredOrders.length - 1 ? '24px' : '8px',
                            marginBottom: idx < filteredOrders.length - 1 ? '24px' : '0',
                            borderBottom:
                              idx < filteredOrders.length - 1 ? '1px solid #F1F5F9' : 'none',
                          }}
                        >
                          {/* Order Header / Title */}
                          <div style={{ marginBottom: '16px' }}>
                            <h3
                              style={{
                                fontSize: '15px',
                                fontWeight: 700,
                                color: '#111827',
                                margin: '0 0 3px 0',
                              }}
                            >
                              Order {order.orderNumber}
                            </h3>
                            <div style={{ fontSize: '12px', color: '#64748B' }}>
                              Placed: {order.placedDate} · {order.title}
                              {extraItemsCount > 0 ? ` +${extraItemsCount} more` : ''}
                            </div>
                          </div>

                          {/* Product Summary Row */}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: '16px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                              {/* Product Thumbnail / Icon */}
                              <div
                                style={{
                                  width: '42px',
                                  height: '42px',
                                  borderRadius: '6px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: '#F8FAFC',
                                  overflow: 'hidden',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {firstItem?.image ? (
                                  <img
                                    src={firstItem.image}
                                    alt={firstItem.productName}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                ) : (
                                  <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#94A3B8"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="m7.5 4.27 9 5.15" />
                                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                                    <path d="m3.3 7 8.7 5 8.7-5" />
                                    <path d="M12 22V12" />
                                  </svg>
                                )}
                              </div>

                              {/* Product Title, Qty, Status */}
                              <div>
                                <h4
                                  style={{
                                    fontSize: '13.5px',
                                    fontWeight: 700,
                                    color: '#111827',
                                    margin: '0 0 3px 0',
                                  }}
                                >
                                  {firstItem?.productName || order.title}
                                  {extraItemsCount > 0 ? ` (+${extraItemsCount} more)` : ''}
                                </h4>
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: '#64748B',
                                    marginBottom: '3px',
                                  }}
                                >
                                  Qty: {totalQty} ·{' '}
                                  {order.status === 'CANCELLED'
                                    ? order.cancellationReason || 'Cancelled'
                                    : order.status === 'PENDING'
                                      ? `Delivering to ${order.deliveryCity}`
                                      : `Delivered to ${order.deliveryCity}`}
                                </div>
                                <div
                                  style={{
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color:
                                      order.statusBadgeType === 'cancelled'
                                        ? '#DC2626'
                                        : order.statusBadgeType === 'delivered'
                                          ? '#16A34A'
                                          : '#D97706',
                                  }}
                                >
                                  {order.statusBadgeText}
                                </div>
                              </div>
                            </div>

                            {/* Price & Subtext */}
                            <div style={{ textAlign: 'right' }}>
                              <div
                                style={{
                                  fontSize: '16px',
                                  fontWeight: 700,
                                  color: '#111827',
                                }}
                              >
                                Rs {order.totalAmount.toLocaleString()}
                              </div>
                              <div
                                style={{
                                  fontSize: '11.5px',
                                  color:
                                    order.status === 'CANCELLED' && order.refundStatus
                                      ? '#16A34A'
                                      : '#64748B',
                                  fontWeight:
                                    order.status === 'CANCELLED' && order.refundStatus ? 600 : 400,
                                }}
                              >
                                {order.amountSubtext}
                              </div>
                            </div>
                          </div>

                          {/* 4-Column Meta Details Grid */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(4, 1fr)',
                              gap: '12px',
                              padding: '12px 0 16px 0',
                              borderTop: '1px solid #F8FAFC',
                              marginBottom: '16px',
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                ORDER DATE
                              </div>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                {order.placedDate}
                              </div>
                            </div>

                            {order.status === 'CANCELLED' ? (
                              <>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    CANCELLED ON
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                    {order.cancelledDate || order.placedDate}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    REASON
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                    {order.cancellationReason || 'Customer request'}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    REFUND STATUS
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: order.refundStatus ? '#16A34A' : '#64748B' }}>
                                    {order.refundStatus || 'Not applicable'}
                                  </div>
                                </div>
                              </>
                            ) : (
                              <>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    ITEMS
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                    {totalQty} {totalQty === 1 ? 'item' : 'items'}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    PAYMENT
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                    {order.paymentMethod} · {order.paymentStatus}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    TOTAL AMOUNT
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                    Rs {order.totalAmount.toLocaleString()}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Action Buttons Row */}
                          <div
                            style={{
                              display: 'flex',
                              gap: '10px',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                            }}
                          >
                            {order.status === 'PENDING' && (
                              <button
                                onClick={() => navigate(`/orders/${encodeURIComponent(order.orderNumber || order.id)}/track`)}
                                style={{
                                  backgroundColor: '#E12B38',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '8px 22px',
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  boxShadow: '0 2px 4px rgba(225, 43, 56, 0.2)',
                                }}
                              >
                                Track Order
                              </button>
                            )}

                            {(order.status === 'COMPLETED' || order.status === 'CANCELLED') && (
                              <button
                                onClick={() => handleOrderAgain(order)}
                                style={{
                                  backgroundColor: '#E12B38',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '8px 22px',
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  boxShadow: '0 2px 4px rgba(225, 43, 56, 0.2)',
                                }}
                              >
                                Order Again
                              </button>
                            )}

                            <button
                              onClick={() => handleOpenOrderDetails(order)}
                              style={{
                                backgroundColor: '#FFFFFF',
                                color: '#0B4EA2',
                                border: '1.5px solid #0B4EA2',
                                borderRadius: '6px',
                                padding: '7px 20px',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              View Details
                            </button>

                            <button
                              onClick={() => handleDownloadInvoice(order)}
                              disabled={downloadingReceiptId === order.id}
                              style={{
                                backgroundColor: '#FFFFFF',
                                color: '#334155',
                                border: '1px solid #CBD5E1',
                                borderRadius: '6px',
                                padding: '7px 20px',
                                fontSize: '12.5px',
                                fontWeight: 500,
                                cursor: downloadingReceiptId === order.id ? 'wait' : 'pointer',
                                opacity: downloadingReceiptId === order.id ? 0.7 : 1,
                              }}
                            >
                              {downloadingReceiptId === order.id ? 'Downloading...' : 'Download Receipt'}
                            </button>

                            {order.status === 'COMPLETED' && (
                              <button
                                onClick={() => setActiveTab('reviews')}
                                style={{
                                  backgroundColor: '#FFFFFF',
                                  color: '#111827',
                                  border: '1.5px solid #0B4EA2',
                                  borderRadius: '6px',
                                  padding: '7px 20px',
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Write a Review
                              </button>
                            )}

                            {order.isCancellable && (
                              <button
                                onClick={() => handleOpenCancelOrder(order)}
                                style={{
                                  backgroundColor: '#FFFFFF',
                                  color: '#E12B38',
                                  border: '1.5px solid #E12B38',
                                  borderRadius: '6px',
                                  padding: '7px 20px',
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Footer Count */}
                <div
                  style={{
                    fontSize: '12.5px',
                    color: '#64748B',
                    marginTop: '28px',
                    paddingTop: '8px',
                  }}
                >
                  Showing {filteredOrders.length} of {activeOrdersSource.length} orders
                </div>

                {/* Cancel Order Confirmation Modal */}
                {cancelTargetOrder && (
                  <div
                    style={{
                      position: 'fixed',
                      inset: 0,
                      backgroundColor: 'rgba(15, 23, 42, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9998,
                      padding: '16px',
                    }}
                  >
                    <form
                      onSubmit={handleConfirmCancelOrder}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '24px',
                        width: '100%',
                        maxWidth: '440px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
                      }}
                    >
                      <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: 800, color: '#111827' }}>
                        Cancel Order {cancelTargetOrder.orderNumber}?
                      </h3>
                      <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#64748B' }}>
                        This will cancel your order, release reserved inventory, and initiate a refund if payment was already completed.
                      </p>

                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                        Cancellation Reason (optional)
                      </label>
                      <textarea
                        rows={3}
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="e.g., Ordered by mistake, changed delivery address, found another item..."
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          fontSize: '13px',
                          marginBottom: '12px',
                          boxSizing: 'border-box',
                        }}
                      />

                      {cancelOrderError && (
                        <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px' }}>
                          {cancelOrderError}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() => setCancelTargetOrder(null)}
                          disabled={isCancellingOrder}
                          style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #CBD5E1',
                            color: '#334155',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Keep Order
                        </button>
                        <button
                          type="submit"
                          disabled={isCancellingOrder}
                          style={{
                            backgroundColor: '#E12B38',
                            border: 'none',
                            color: '#FFFFFF',
                            padding: '8px 18px',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: 700,
                            cursor: isCancellingOrder ? 'wait' : 'pointer',
                            opacity: isCancellingOrder ? 0.7 : 1,
                          }}
                        >
                          {isCancellingOrder ? 'Cancelling...' : 'Confirm Cancellation'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Order Details Modal */}
                {detailOrder && (
                  <div
                    style={{
                      position: 'fixed',
                      inset: 0,
                      backgroundColor: 'rgba(15, 23, 42, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9998,
                      padding: '16px',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '24px',
                        width: '100%',
                        maxWidth: '640px',
                        maxHeight: '85vh',
                        overflowY: 'auto',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div>
                          <h3 style={{ margin: '0 0 2px 0', fontSize: '18px', fontWeight: 800, color: '#111827' }}>
                            Order {detailOrder.orderNumber}
                          </h3>
                          <div style={{ fontSize: '12px', color: '#64748B' }}>
                            Status: <strong>{detailOrder.orderStatus || detailOrder.rawStatus || detailOrder.status}</strong> · Payment: <strong>{detailOrder.paymentMethod} ({detailOrder.paymentStatus})</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetailOrder(null)}
                          style={{ background: 'none', border: 'none', fontSize: '20px', color: '#64748B', cursor: 'pointer' }}
                        >
                          ×
                        </button>
                      </div>

                      {detailOrderLoading && (
                        <div style={{ fontSize: '12.5px', color: '#64748B', marginBottom: '12px' }}>Refreshing order details...</div>
                      )}

                      {detailOrder.address && (
                        <div style={{ backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '8px', padding: '12px 14px', marginBottom: '14px', fontSize: '12.5px' }}>
                          <div style={{ fontWeight: 700, color: '#111827', marginBottom: '4px' }}>Delivery Address</div>
                          <div style={{ color: '#475569' }}>
                            {detailOrder.address.recipientName} ({detailOrder.address.recipientPhone}) — {detailOrder.address.addressLine1}
                            {detailOrder.address.cityName ? `, ${detailOrder.address.cityName}` : ''}
                            {detailOrder.address.provinceName ? `, ${detailOrder.address.provinceName}` : ''}
                          </div>
                        </div>
                      )}

                      <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden', marginBottom: '14px' }}>
                        {(detailOrder.items || []).map((it: any, i: number) => (
                          <div
                            key={it.id || i}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '10px 14px',
                              borderBottom: i < (detailOrder.items?.length || 0) - 1 ? '1px solid #F1F5F9' : 'none',
                              fontSize: '13px',
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 600, color: '#111827' }}>{it.productName}</div>
                              <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                                {it.merchantName || 'Everest Direct'} · Qty {it.quantity} × Rs {Number(it.unitPrice || 0).toLocaleString()}
                              </div>
                            </div>
                            <div style={{ fontWeight: 700, color: '#111827' }}>
                              Rs {Number(it.lineTotal ?? it.totalPrice ?? Number(it.unitPrice || 0) * Number(it.quantity || 1)).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                          <span>Subtotal</span>
                          <span>Rs {Number(detailOrder.subtotalAmount ?? detailOrder.totalAmount ?? 0).toLocaleString()}</span>
                        </div>
                        {Number(detailOrder.discountAmount || 0) > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A', fontWeight: 600 }}>
                            <span>Discount {detailOrder.couponCode ? `(${detailOrder.couponCode})` : ''}</span>
                            <span>- Rs {Number(detailOrder.discountAmount).toLocaleString()}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                          <span>Delivery</span>
                          <span>Rs {Number(detailOrder.shippingAmount ?? 0).toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#111827', borderTop: '1px solid #E2E8F0', paddingTop: '8px', marginTop: '4px' }}>
                          <span>Grand Total</span>
                          <span>Rs {Number(detailOrder.grandTotal ?? detailOrder.totalAmount ?? 0).toLocaleString()}</span>
                        </div>
                      </div>

                      {detailOrder.cancellationReason && (
                        <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px', color: '#991B1B', marginBottom: '14px' }}>
                          <strong>Cancellation Reason:</strong> {detailOrder.cancellationReason}
                          {detailOrder.refundStatus ? ` · Refund: ${detailOrder.refundStatus}` : ''}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() => handleDownloadInvoice(detailOrder)}
                          style={{
                            backgroundColor: '#0B4EA2',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '8px 16px',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Download Receipt PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailOrder(null)}
                          style={{
                            backgroundColor: '#FFFFFF',
                            color: '#334155',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            padding: '8px 16px',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: PAYMENTS */}
            {activeTab === 'payments' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: '0 0 4px 0' }}>Payment History</h2>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Track, filter, and manage your recent transactions</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => {
                        if (paymentTransactions.length === 0) {
                          showToast('No payment records to export.');
                          return;
                        }
                        exportToCsv({
                          filename: `Payment_History_${new Date().toISOString().slice(0, 10)}.csv`,
                          title: 'Everest Pasal - Customer Payment History',
                          headers: ['Transaction ID', 'Order No', 'Date', 'Payment Method', 'Amount (NPR)', 'Status'],
                          rows: paymentTransactions.map((tx) => [
                            tx.transactionId || tx.id,
                            tx.orderNumber,
                            tx.date,
                            tx.method,
                            tx.amount.toLocaleString(),
                            tx.status,
                          ]),
                        });
                        showToast('Exported payment history CSV');
                      }}
                      style={{ backgroundColor: '#FFFFFF', color: '#334155', border: '1px solid #CBD5E1', borderRadius: '6px', padding: '7px 16px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Export CSV
                    </button>
                    <button
                      onClick={handleOpenAddCardModal}
                      style={{ backgroundColor: '#EDF4FC', color: '#0B4EA2', border: '1px solid #BFDBFE', borderRadius: '6px', padding: '7px 14px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <CreditCard size={15} />
                      <span>Add Card</span>
                    </button>
                  </div>
                </div>

                {paymentsError && (
                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', marginBottom: '16px' }}>
                    {paymentsError}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderRadius: '12px', padding: '18px 20px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>TOTAL SPENT</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0 3px 0' }}>
                      Rs. {paymentSummary.totalSpent.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>Completed payments</div>
                  </div>
                  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderTop: '3px solid #F59E0B', borderRadius: '12px', padding: '18px 20px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>PENDING</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0 3px 0' }}>
                      Rs. {paymentSummary.pendingAmount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>{paymentSummary.pendingCount} transaction(s)</div>
                  </div>
                  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderTop: '3px solid #16A34A', borderRadius: '12px', padding: '18px 20px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>REFUNDED</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', margin: '2px 0 3px 0' }}>
                      Rs. {paymentSummary.refundedAmount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>{paymentSummary.refundedCount} refund(s)</div>
                  </div>
                </div>

                {/* Filter Controls */}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Search by order no, transaction ID, or method..."
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                    style={{ flex: 1, minWidth: '220px', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#334155', cursor: 'pointer' }}>
                    <input type="checkbox" checked={showPendingOnly} onChange={(e) => setShowPendingOnly(e.target.checked)} />
                    Pending only
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#334155', cursor: 'pointer' }}>
                    <input type="checkbox" checked={showRefundsOnly} onChange={(e) => setShowRefundsOnly(e.target.checked)} />
                    Refunds only
                  </label>
                </div>

                {paymentsLoading && paymentTransactions.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    Loading payment history...
                  </div>
                ) : paymentTransactions.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '10px', color: '#64748B', fontSize: '13px' }}>
                    No payment transactions found for your account yet.
                  </div>
                ) : (
                  <div style={{ border: '1px solid #EDE8E1', borderRadius: '10px', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#FAF8F5', borderBottom: '1px solid #EDE8E1', color: '#64748B', fontSize: '11px', fontWeight: 700, textAlign: 'left' }}>
                          <th style={{ padding: '12px 16px' }}>TRANSACTION / ORDER</th>
                          <th style={{ padding: '12px 16px' }}>DATE</th>
                          <th style={{ padding: '12px 16px' }}>METHOD</th>
                          <th style={{ padding: '12px 16px' }}>AMOUNT</th>
                          <th style={{ padding: '12px 16px' }}>STATUS</th>
                          <th style={{ padding: '12px 16px' }}>ACTION</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentTransactions
                          .filter((tx) => {
                            if (showPendingOnly && tx.status !== 'Pending') return false;
                            if (showRefundsOnly && !tx.isRefund && tx.status !== 'Refunded') return false;
                            if (paymentSearch.trim()) {
                              const q = paymentSearch.toLowerCase();
                              return (
                                tx.orderNumber.toLowerCase().includes(q) ||
                                (tx.transactionId || '').toLowerCase().includes(q) ||
                                tx.method.toLowerCase().includes(q) ||
                                tx.productName.toLowerCase().includes(q)
                              );
                            }
                            return true;
                          })
                          .map((tx) => {
                            const statusBg =
                              tx.status === 'Completed'
                                ? '#DCFCE7'
                                : tx.status === 'Pending'
                                  ? '#FEF3C7'
                                  : tx.status === 'Refunded'
                                    ? '#E0F2FE'
                                    : '#FEE2E2';
                            const statusColor =
                              tx.status === 'Completed'
                                ? '#16A34A'
                                : tx.status === 'Pending'
                                  ? '#D97706'
                                  : tx.status === 'Refunded'
                                    ? '#0369A1'
                                    : '#DC2626';
                            return (
                              <tr key={tx.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                <td style={{ padding: '14px 16px' }}>
                                  <div style={{ fontWeight: 700, color: '#111827' }}>Order {tx.orderNumber}</div>
                                  <div style={{ fontSize: '11px', color: '#64748B' }}>
                                    Ref: {tx.transactionId || tx.paymentIntentId || tx.id}
                                  </div>
                                </td>
                                <td style={{ padding: '14px 16px', color: '#64748B' }}>{tx.date}</td>
                                <td style={{ padding: '14px 16px' }}>{tx.method}</td>
                                <td style={{ padding: '14px 16px', fontWeight: 700 }}>Rs {tx.amount.toLocaleString()}</td>
                                <td style={{ padding: '14px 16px' }}>
                                  <span style={{ backgroundColor: statusBg, color: statusColor, padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700 }}>
                                    {tx.status}
                                  </span>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                  <button
                                    onClick={() => handleViewPaymentReceipt(tx)}
                                    disabled={downloadingPaymentReceiptId === tx.id}
                                    style={{ background: 'none', border: 'none', color: '#0B4EA2', fontSize: '12px', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                                  >
                                    {downloadingPaymentReceiptId === tx.id ? 'Generating...' : 'View receipt'}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Add Card Modal */}
                {isAddCardModalOpen && (
                  <div
                    style={{
                      position: 'fixed',
                      inset: 0,
                      backgroundColor: 'rgba(15, 23, 42, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9998,
                      padding: '16px',
                    }}
                  >
                    <form
                      onSubmit={handleSaveCardSubmit}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '24px',
                        width: '100%',
                        maxWidth: '440px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <CreditCard size={18} color="#0B4EA2" />
                          <span>Add Payment Card</span>
                        </h3>
                        <button type="button" onClick={() => setIsAddCardModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                          <X size={18} />
                        </button>
                      </div>

                      {cardTokenizationStatus.checked && !cardTokenizationStatus.configured && (
                        <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', color: '#92400E', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', marginBottom: '14px', lineHeight: 1.45 }}>
                          <strong>Payment Tokenization Notice:</strong> {cardTokenizationStatus.message}
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                            Cardholder Name
                          </label>
                          <input
                            type="text"
                            value={cardForm.cardholderName}
                            onChange={(e) => setCardForm((p) => ({ ...p, cardholderName: e.target.value }))}
                            placeholder="Full name on card"
                            style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                            Card Number
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardForm.cardNumber}
                            onChange={(e) => setCardForm((p) => ({ ...p, cardNumber: e.target.value }))}
                            placeholder="4242 4242 4242 4242"
                            maxLength={23}
                            style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                              Expiry (MM/YY)
                            </label>
                            <input
                              type="text"
                              value={cardForm.expiry}
                              onChange={(e) => setCardForm((p) => ({ ...p, expiry: e.target.value }))}
                              placeholder="12/28"
                              maxLength={7}
                              style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                              CVV
                            </label>
                            <input
                              type="password"
                              inputMode="numeric"
                              value={cardForm.cvv}
                              onChange={(e) => setCardForm((p) => ({ ...p, cvv: e.target.value }))}
                              placeholder="123"
                              maxLength={4}
                              style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                            />
                          </div>
                        </div>
                      </div>

                      {cardFormError && (
                        <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginTop: '12px' }}>
                          {cardFormError}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                        <button
                          type="button"
                          onClick={() => setIsAddCardModalOpen(false)}
                          style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', color: '#334155', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmittingCard}
                          style={{ backgroundColor: '#0B4EA2', border: 'none', color: '#FFFFFF', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, cursor: isSubmittingCard ? 'wait' : 'pointer' }}
                        >
                          {isSubmittingCard ? 'Validating...' : 'Save Card'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* TAB: REVIEWS */}
            {activeTab === 'reviews' && (
              <div>
                <div style={{ marginBottom: '22px' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: '0 0 4px 0' }}>My Reviews</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{reviewsList.length} review(s) submitted</p>
                </div>

                {reviewsError && (
                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', marginBottom: '16px' }}>
                    {reviewsError}
                  </div>
                )}

                {reviewsLoading && reviewsList.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    Loading your reviews...
                  </div>
                ) : reviewsList.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '10px', color: '#64748B', fontSize: '13px' }}>
                    You have not submitted any product reviews yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {reviewsList.map((rev) => (
                      <div key={rev.id} style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderRadius: '12px', padding: '18px 20px', display: 'flex', gap: '18px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ display: 'flex', gap: '18px', flex: 1 }}>
                          <div style={{ width: '70px', height: '70px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid #E2E8F0' }}>
                            <img src={rev.image} alt={rev.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
                              <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#111827', margin: 0 }}>{rev.productName}</h4>
                              {rev.moderationStatus && (
                                <span
                                  style={{
                                    backgroundColor: rev.isModerationPending ? '#FEF3C7' : '#DCFCE7',
                                    color: rev.isModerationPending ? '#D97706' : '#16A34A',
                                    fontSize: '10.5px',
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: '999px',
                                  }}
                                >
                                  {rev.isModerationPending ? 'Pending Moderation' : 'Approved'}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>
                              Ordered on: {rev.orderDate} · Order {rev.orderNumber} · Updated {rev.reviewedDate}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  size={14}
                                  fill={s <= Math.round(rev.rating) ? '#E63946' : 'none'}
                                  color="#E63946"
                                />
                              ))}
                              <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#E63946', marginLeft: '4px' }}>
                                {rev.rating.toFixed(1)}
                              </span>
                            </div>
                            {rev.reviewTitle && (
                              <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>
                                {rev.reviewTitle}
                              </div>
                            )}
                            <p style={{ fontSize: '13px', color: '#334155', margin: 0 }}>"{rev.reviewText}"</p>
                            {rev.images && rev.images.length > 0 && (
                              <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                                {rev.images.map((img, i) => (
                                  <img
                                    key={i}
                                    src={img.url}
                                    alt={`Review ${i + 1}`}
                                    style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #E2E8F0' }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenEditReview(rev)}
                          style={{
                            backgroundColor: '#FFFFFF',
                            color: '#0B4EA2',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            padding: '6px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            flexShrink: 0,
                          }}
                        >
                          <Pencil size={13} />
                          <span>Edit Review</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Edit Review Modal */}
                {editingReview && (
                  <div
                    style={{
                      position: 'fixed',
                      inset: 0,
                      backgroundColor: 'rgba(15, 23, 42, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9998,
                      padding: '16px',
                    }}
                  >
                    <form
                      onSubmit={handleSaveEditReview}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '24px',
                        width: '100%',
                        maxWidth: '480px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#111827' }}>
                          Edit Review — {editingReview.productName}
                        </h3>
                        <button type="button" onClick={() => setEditingReview(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                          <X size={18} />
                        </button>
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                          Star Rating
                        </label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setEditReviewForm((p) => ({ ...p, rating: starVal }))}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                            >
                              <Star
                                size={24}
                                fill={starVal <= editReviewForm.rating ? '#E63946' : 'none'}
                                color="#E63946"
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                          Review Title (optional)
                        </label>
                        <input
                          type="text"
                          value={editReviewForm.reviewTitle}
                          onChange={(e) => setEditReviewForm((p) => ({ ...p, reviewTitle: e.target.value }))}
                          placeholder="Summarize your experience"
                          maxLength={180}
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                        />
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                          Review Description
                        </label>
                        <textarea
                          rows={4}
                          value={editReviewForm.reviewText}
                          onChange={(e) => setEditReviewForm((p) => ({ ...p, reviewText: e.target.value }))}
                          placeholder="Share what you liked or disliked..."
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                        />
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                          Review Images (optional)
                        </label>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                          {editReviewForm.images.map((img, i) => (
                            <div key={i} style={{ position: 'relative', width: '56px', height: '56px' }}>
                              <img src={img.url} alt={`Upload ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px', border: '1px solid #E2E8F0' }} />
                              <button
                                type="button"
                                onClick={() => setEditReviewForm((p) => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}
                                style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#E12B38', color: '#FFFFFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                          {editReviewForm.images.length < 5 && (
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', border: '1px dashed #94A3B8', borderRadius: '6px', fontSize: '12px', color: '#0B4EA2', cursor: 'pointer', fontWeight: 600 }}>
                              <Upload size={14} />
                              <span>{isUploadingReviewImage ? 'Uploading...' : 'Add Photo'}</span>
                              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleReviewImageUpload} disabled={isUploadingReviewImage} />
                            </label>
                          )}
                        </div>
                      </div>

                      {editReviewError && (
                        <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px' }}>
                          {editReviewError}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() => setEditingReview(null)}
                          disabled={isSavingReview}
                          style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', color: '#334155', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingReview || isUploadingReviewImage}
                          style={{ backgroundColor: '#0B4EA2', border: 'none', color: '#FFFFFF', padding: '8px 18px', borderRadius: '6px', fontSize: '13px', fontWeight: 700, cursor: isSavingReview ? 'wait' : 'pointer' }}
                        >
                          {isSavingReview ? 'Saving...' : 'Update Review'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* TAB: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>Notifications</span>
                      {unreadNotificationsCount > 0 && (
                        <span style={{ backgroundColor: '#E63946', color: '#FFFFFF', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>
                          {unreadNotificationsCount} unread
                        </span>
                      )}
                    </h2>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Stay updated on your orders, payments, and account activity</p>
                  </div>
                  <button
                    onClick={handleMarkAllNotificationsRead}
                    disabled={unreadNotificationsCount === 0}
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: unreadNotificationsCount === 0 ? '#94A3B8' : '#0B4EA2',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      padding: '7px 16px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: unreadNotificationsCount === 0 ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <CheckCheck size={15} />
                    <span>Mark all as read</span>
                  </button>
                </div>

                {notificationsError && (
                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', marginBottom: '16px' }}>
                    {notificationsError}
                  </div>
                )}

                {notificationsLoading && notifications.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    Loading notifications...
                  </div>
                ) : notifications.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '10px', color: '#64748B', fontSize: '13px' }}>
                    You have no notifications right now.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {notifications.map((item) => {
                      const renderNotifIcon = () => {
                        switch (item.type) {
                          case 'ORDER':
                            return <Package size={17} color="#0B4EA2" />;
                          case 'PROMO':
                            return <Tag size={17} color="#E63946" />;
                          case 'PAYMENT':
                            return <CreditCard size={17} color="#16A34A" />;
                          case 'REFUND':
                          case 'CANCELLATION':
                            return <RefreshCw size={17} color="#D97706" />;
                          case 'REVIEW':
                            return <Star size={17} color="#E63946" />;
                          case 'SUPPORT':
                            return <Headphones size={17} color="#0B4EA2" />;
                          default:
                            return <Bell size={17} color="#475569" />;
                        }
                      };
                      return (
                        <div
                          key={item.id}
                          style={{
                            backgroundColor: item.read ? '#FFFFFF' : '#F8FBFF',
                            borderRadius: '12px',
                            border: !item.read ? '1.5px solid #0B4EA2' : '1px solid #EDE8E1',
                            padding: '16px 20px',
                            display: 'flex',
                            gap: '16px',
                            alignItems: 'flex-start',
                          }}
                        >
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              backgroundColor: item.type === 'PROMO' ? '#FEE2E2' : '#EDF4FC',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {renderNotifIcon()}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                              <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#111827', margin: 0 }}>{item.title}</h4>
                              {!item.read && (
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0B4EA2', display: 'inline-block' }} />
                              )}
                            </div>
                            <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 4px 0' }}>{item.description}</p>
                            <div style={{ fontSize: '11px', color: '#94A3B8' }}>{item.timeAgo}</div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                            {!item.read && (
                              <button
                                type="button"
                                onClick={() => handleMarkNotificationRead(item.id)}
                                title="Mark as read"
                                style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '6px', padding: '5px 10px', fontSize: '11.5px', fontWeight: 600, color: '#0B4EA2', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Check size={13} />
                                <span>Mark read</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDismissNotification(item.id)}
                              title="Dismiss notification"
                              style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '5px 8px', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: PROFILE (Matches Mockup Image)                            */}
            {/* ============================================================== */}
            {activeTab === 'profile' && (
              <div>
                {!isEditingProfile ? (
                  /* ========================================================== */
                  /* VIEW MODE: PROFILE INFORMATION (Matches Image Exactly)    */
                  /* ========================================================== */
                  <div>
                    {/* Header with Title, Subtitle, and Red Outlined Edit Profile Button */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '16px',
                      }}
                    >
                      <div>
                        <h2
                          style={{
                            fontSize: '18px',
                            fontWeight: 700,
                            color: '#111827',
                            margin: '0 0 4px 0',
                          }}
                        >
                          Profile Information
                        </h2>
                        <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                          Your personal details and contact information
                        </p>
                      </div>

                      {/* Edit Profile Button (Red Outline with Edit Icon) */}
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(true)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E12B38',
                          color: '#E12B38',
                          padding: '6px 14px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FFF5F5')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#E12B38"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        <span>Edit Profile</span>
                      </button>
                    </div>

                    {/* Centered Avatar and Name Block */}
                    <div style={{ textAlign: 'center', margin: '20px 0 28px 0' }}>
                      <div
                        style={{
                          width: '84px',
                          height: '84px',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          margin: '0 auto 10px auto',
                          border: '2px solid #E2E8F0',
                          backgroundColor: '#1E293B',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={profileData.avatarUrl}
                          alt={profileData.fullName}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <h3
                        style={{
                          fontSize: '18px',
                          fontWeight: 700,
                          color: '#111827',
                          margin: '0 0 4px 0',
                          lineHeight: 1.25,
                        }}
                      >
                        {profileData.fullName}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                        Member since {profileData.memberSince}
                      </p>
                    </div>

                    {/* Key-Value Details Rows (Matches Mockup Image Exactly) */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {[
                        { label: 'Full Name', value: profileData.fullName },
                        { label: 'Occupation', value: profileData.occupation },
                        { label: 'Date of Birth', value: profileData.dateOfBirth },
                        { label: 'Age', value: profileData.age },
                        { label: 'Gender', value: profileData.gender },
                        { label: 'Nationality', value: profileData.nationality },
                        { label: 'Email Address', value: profileData.email },
                        { label: 'Address', value: profileData.address },
                      ].map((item, idx, arr) => (
                        <div
                          key={item.label}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '13px 0',
                            borderBottom: idx < arr.length - 1 ? '1px solid #F1F5F9' : 'none',
                          }}
                        >
                          <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                            {item.label}
                          </span>
                          <span style={{ fontSize: '13px', color: '#111827', fontWeight: 500 }}>
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* ========================================================== */
                  /* EDIT MODE FORM (Matches Mockup Image Exactly)             */
                  /* ========================================================== */
                  <div>
                    {/* Header with Title and Blue Editing Pill Badge */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '26px',
                      }}
                    >
                      <div>
                        <h2
                          style={{
                            fontSize: '22px',
                            fontWeight: 700,
                            color: '#111827',
                            margin: '0 0 4px 0',
                          }}
                        >
                          Edit Profile
                        </h2>
                        <p style={{ fontSize: '12.5px', color: '#64748B', margin: 0 }}>
                          Update your personal details and contact information
                        </p>
                      </div>

                      {/* Blue Editing Pill Badge (Matches Image) */}
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          backgroundColor: '#EDF4FC',
                          color: '#0E5AA7',
                          padding: '5px 14px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        <span
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: '#0E5AA7',
                          }}
                        />
                        <span>Editing</span>
                      </div>
                    </div>

                    <form onSubmit={handleProfileSave}>
                      {/* Avatar Upload Center Section with Dark Blue Overlay Banner */}
                      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <div
                          style={{
                            position: 'relative',
                            display: 'inline-block',
                            width: '96px',
                            height: '96px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            border: '2px solid #E2E8F0',
                            backgroundColor: '#1E293B',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                          }}
                        >
                          <img
                            src={profileData.avatarUrl}
                            alt={profileData.fullName}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />

                          {/* Dark Blue Camera Change Overlay at bottom of Avatar (Matches Image) */}
                          <label
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              height: '38px',
                              backgroundColor: '#0A3871',
                              color: '#FFFFFF',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              gap: '2px',
                            }}
                            title="Change photo"
                          >
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#FFFFFF"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                              <circle cx="12" cy="13" r="4"></circle>
                            </svg>
                            <span style={{ fontSize: '9.5px', fontWeight: 600 }}>Change</span>
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={async (e) => {
                                if (e.target.files && e.target.files[0]) {
                                  const file = e.target.files[0];
                                  try {
                                    showToast('Uploading avatar to Cloudinary...');
                                    const uploaded = await uploadImageFile(file, {
                                      category: 'customers',
                                      previousPublicId: avatarPublicId || undefined,
                                      entityType: 'CUSTOMER_AVATAR',
                                      entityId: user?.id,
                                    });
                                    setProfileData((prev) => ({ ...prev, avatarUrl: uploaded.url }));
                                    updateUserProfile({ avatarUrl: uploaded.url });
                                    if (uploaded.publicId) setAvatarPublicId(uploaded.publicId);
                                    await ApiClient.patch('/api/v1/customer/profile', {
                                      avatarUrl: uploaded.url,
                                      avatarPublicId: uploaded.publicId,
                                    }).catch(() => { });
                                    showToast('Avatar uploaded & saved to Cloudinary!');
                                  } catch (err: any) {
                                    showToast(err?.message || 'Avatar upload failed');
                                  }
                                }
                              }}
                            />
                          </label>
                        </div>

                        <h3
                          style={{
                            fontSize: '18px',
                            fontWeight: 700,
                            color: '#111827',
                            margin: '8px 0 2px 0',
                          }}
                        >
                          {profileData.fullName}
                        </h3>
                        <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                          Member since {profileData.memberSince}
                        </p>
                      </div>

                      {/* 1. PERSONAL INFORMATION SECTION */}
                      <div style={{ marginBottom: '24px' }}>
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#111827',
                            letterSpacing: '0.8px',
                            textTransform: 'uppercase',
                            marginBottom: '14px',
                          }}
                        >
                          PERSONAL INFORMATION
                        </div>

                        {/* 2-Column Inputs Grid */}
                        <div
                          className="account-form-2col"
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '16px',
                            marginBottom: '16px',
                          }}
                        >
                          {/* Full Name */}
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#111827',
                                marginBottom: '6px',
                              }}
                            >
                              Full Name
                            </label>
                            <input
                              type="text"
                              value={profileData.fullName}
                              onChange={(e) =>
                                setProfileData({ ...profileData, fullName: e.target.value })
                              }
                              required
                              style={{
                                width: '100%',
                                padding: '11px 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                fontSize: '13px',
                                color: '#111827',
                                outline: 'none',
                                backgroundColor: '#FFFFFF',
                              }}
                            />
                          </div>

                          {/* Date of Birth */}
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#111827',
                                marginBottom: '6px',
                              }}
                            >
                              Date of Birth
                            </label>
                            <DatePickerInput
                              value={/^\d{4}-\d{2}-\d{2}$/.test(profileData.dateOfBirth) ? profileData.dateOfBirth : ''}
                              max={new Date().toISOString().slice(0, 10)}
                              onChange={(val) => {
                                let computedAge = profileData.age;
                                if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                                  const dob = new Date(val);
                                  const now = new Date();
                                  let yrs = now.getFullYear() - dob.getFullYear();
                                  const m = now.getMonth() - dob.getMonth();
                                  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) yrs--;
                                  if (yrs >= 0 && yrs <= 120) computedAge = `${yrs} years old`;
                                }
                                setProfileData({ ...profileData, dateOfBirth: val, age: computedAge });
                              }}
                              style={{ padding: '11px 16px', borderColor: '#E2E8F0' }}
                            />
                          </div>

                          {/* Occupation */}
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#111827',
                                marginBottom: '6px',
                              }}
                            >
                              Occupation
                            </label>
                            <input
                              type="text"
                              value={profileData.occupation}
                              onChange={(e) =>
                                setProfileData({ ...profileData, occupation: e.target.value })
                              }
                              style={{
                                width: '100%',
                                padding: '11px 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                fontSize: '13px',
                                color: '#111827',
                                outline: 'none',
                                backgroundColor: '#FFFFFF',
                              }}
                            />
                          </div>

                          {/* Age */}
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#111827',
                                marginBottom: '6px',
                              }}
                            >
                              Age
                            </label>
                            <input
                              type="text"
                              value={profileData.age}
                              onChange={(e) =>
                                setProfileData({ ...profileData, age: e.target.value })
                              }
                              style={{
                                width: '100%',
                                padding: '11px 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                fontSize: '13px',
                                color: '#111827',
                                outline: 'none',
                                backgroundColor: '#FFFFFF',
                              }}
                            />
                          </div>
                        </div>

                        {/* Gender Pill Selectors (Matches Mockup Image) */}
                        <div>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '12.5px',
                              fontWeight: 600,
                              color: '#111827',
                              marginBottom: '8px',
                            }}
                          >
                            Gender
                          </label>
                          <div style={{ display: 'flex', gap: '14px' }}>
                            {['Male', 'Female'].map((gen) => {
                              const isSelected = profileData.gender === gen;
                              return (
                                <div
                                  key={gen}
                                  onClick={() =>
                                    setProfileData({ ...profileData, gender: gen })
                                  }
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    padding: '10px 22px',
                                    borderRadius: '8px',
                                    border: isSelected
                                      ? '1.5px solid #0E5AA7'
                                      : '1px solid #E2E8F0',
                                    backgroundColor: '#FFFFFF',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    minWidth: '120px',
                                  }}
                                >
                                  <div
                                    style={{
                                      width: '18px',
                                      height: '18px',
                                      borderRadius: '50%',
                                      border: isSelected
                                        ? '2px solid #0E5AA7'
                                        : '1.5px solid #CBD5E1',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      backgroundColor: '#FFFFFF',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {isSelected && (
                                      <div
                                        style={{
                                          width: '8px',
                                          height: '8px',
                                          borderRadius: '50%',
                                          backgroundColor: '#0E5AA7',
                                        }}
                                      />
                                    )}
                                  </div>
                                  <span
                                    style={{
                                      fontSize: '13px',
                                      fontWeight: isSelected ? 600 : 500,
                                      color: isSelected ? '#111827' : '#64748B',
                                    }}
                                  >
                                    {gen}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* 2. CONTACT & LOCATION SECTION */}
                      <div style={{ marginBottom: '28px' }}>
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#111827',
                            letterSpacing: '0.8px',
                            textTransform: 'uppercase',
                            marginBottom: '14px',
                          }}
                        >
                          CONTACT & LOCATION
                        </div>

                        {/* 2-Column Inputs Grid */}
                        <div
                          className="account-form-2col"
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '16px',
                            marginBottom: '16px',
                          }}
                        >
                          {/* Email Address */}
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#111827',
                                marginBottom: '6px',
                              }}
                            >
                              Email Address
                            </label>
                            <input
                              type="email"
                              value={profileData.email}
                              onChange={(e) =>
                                setProfileData({ ...profileData, email: e.target.value })
                              }
                              required
                              style={{
                                width: '100%',
                                padding: '11px 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                fontSize: '13px',
                                color: '#111827',
                                outline: 'none',
                                backgroundColor: '#FFFFFF',
                              }}
                            />
                          </div>

                          {/* Nationality */}
                          <div>
                            <label
                              style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#111827',
                                marginBottom: '6px',
                              }}
                            >
                              Nationality
                            </label>
                            <input
                              type="text"
                              value={profileData.nationality}
                              onChange={(e) =>
                                setProfileData({ ...profileData, nationality: e.target.value })
                              }
                              style={{
                                width: '100%',
                                padding: '11px 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                fontSize: '13px',
                                color: '#111827',
                                outline: 'none',
                                backgroundColor: '#FFFFFF',
                              }}
                            />
                          </div>
                        </div>

                        {/* Address (Full Width) */}
                        <div>
                          <label
                            style={{
                              display: 'block',
                              fontSize: '12.5px',
                              fontWeight: 600,
                              color: '#111827',
                              marginBottom: '6px',
                            }}
                          >
                            Address
                          </label>
                          <input
                            type="text"
                            value={profileData.address}
                            onChange={(e) =>
                              setProfileData({ ...profileData, address: e.target.value })
                            }
                            required
                            style={{
                              width: '100%',
                              padding: '11px 16px',
                              borderRadius: '8px',
                              border: '1px solid #E2E8F0',
                              fontSize: '13px',
                              color: '#111827',
                              outline: 'none',
                              backgroundColor: '#FFFFFF',
                            }}
                          />
                        </div>
                      </div>

                      {/* Footer Actions (Matches Mockup Image) */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: '32px',
                          paddingTop: '12px',
                        }}
                      >
                        <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                          All fields marked are required to save your profile.
                        </p>

                        <div style={{ display: 'flex', gap: '12px' }}>
                          <button
                            type="button"
                            onClick={() => setIsEditingProfile(false)}
                            style={{
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              color: '#E12B38',
                              padding: '10px 28px',
                              borderRadius: '6px',
                              fontSize: '13px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor = '#FFF5F5')
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor = '#FFFFFF')
                            }
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            style={{
                              backgroundColor: '#E12B38',
                              border: 'none',
                              color: '#FFFFFF',
                              padding: '10px 32px',
                              borderRadius: '6px',
                              fontSize: '13px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'background-color 0.15s ease',
                              boxShadow: '0 2px 6px rgba(225, 43, 56, 0.25)',
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor = '#C81E2B')
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor = '#E12B38')
                            }
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}



            {activeTab === 'wishlist' && (
              <div>
                <div style={{ marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', margin: '0 0 4px 0' }}>My Wishlist</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{wishlistItems.length} item(s) saved to your wishlist</p>
                </div>

                {wishlistLoading && wishlistItems.length === 0 ? (
                  <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                    Loading your wishlist...
                  </div>
                ) : wishlistItems.length === 0 ? (
                  <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '10px' }}>
                    <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 14px 0' }}>
                      Your wishlist is empty. Save products you love while browsing!
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/products')}
                      style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '8px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Browse Products
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '18px' }}>
                    {wishlistItems.map((item) => (
                      <div key={item.id} style={{ backgroundColor: '#FFFFFF', border: '1px solid #EDE8E1', borderRadius: '12px', padding: '12px', position: 'relative' }}>
                        <div style={{ position: 'relative', height: '160px', backgroundColor: '#FBF9F6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px', overflow: 'hidden' }}>
                          {Number(item.discountPct || 0) > 0 && (
                            <span style={{ position: 'absolute', left: '8px', top: '8px', backgroundColor: '#E63946', color: '#FFFFFF', fontSize: '9.5px', fontWeight: 800, padding: '2px 6px', borderRadius: '3px', zIndex: 2 }}>
                              {item.discountPct}% OFF
                            </span>
                          )}
                          <button
                            type="button"
                            title="Remove from Wishlist"
                            aria-label="Remove from Wishlist"
                            onClick={async () => {
                              const nextList = wishlistItems.filter((w) => w.id !== item.id);
                              setWishlistItems(nextList);
                              try {
                                await ApiClient.put('/api/v1/customer/preferences', { wishlist: nextList });
                                showToast(`Removed ${item.name} from wishlist.`);
                                fetchOverview();
                              } catch (err: any) {
                                setWishlistItems(wishlistItems);
                                showToast(err?.message || 'Unable to update wishlist.');
                              }
                            }}
                            style={{
                              position: 'absolute',
                              right: '8px',
                              top: '8px',
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              zIndex: 2,
                              boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                            }}
                          >
                            <Heart size={14} fill="#E63946" color="#E63946" />
                          </button>
                          <img
                            src={item.image || '/images/cat_smartwatch.jpg'}
                            alt={item.name}
                            onClick={() => navigate(`/products/${encodeURIComponent(item.id)}`)}
                            style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', cursor: 'pointer' }}
                          />
                        </div>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: '#E63946', textTransform: 'uppercase' }}>{item.brand}</div>
                        <div
                          onClick={() => navigate(`/products/${encodeURIComponent(item.id)}`)}
                          style={{ fontSize: '13px', fontWeight: 700, color: '#111827', margin: '2px 0 8px 0', cursor: 'pointer' }}
                        >
                          {item.name}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#111827' }}>Rs. {Number(item.price || 0).toLocaleString()}</div>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={async () => {
                                const nextList = wishlistItems.filter((w) => w.id !== item.id);
                                setWishlistItems(nextList);
                                try {
                                  await ApiClient.put('/api/v1/customer/preferences', { wishlist: nextList });
                                  showToast(`Removed ${item.name} from wishlist.`);
                                  fetchOverview();
                                } catch (err: any) {
                                  setWishlistItems(wishlistItems);
                                  showToast(err?.message || 'Unable to update wishlist.');
                                }
                              }}
                              style={{ backgroundColor: '#FFFFFF', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '6px', padding: '6px 9px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              title="Add to Cart"
                              aria-label="Add to Cart"
                              onClick={async () => {
                                try {
                                  await addToCart((item as any).offerId || item.id, 1, {
                                    title: item.name,
                                    price: item.price,
                                    imageUrl: item.image,
                                    seller: item.brand,
                                  });
                                  showToast(`Added ${item.name} to cart!`);
                                } catch (err: any) {
                                  showToast(err?.message || 'Unable to add item to cart.');
                                }
                              }}
                              style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                              <ShoppingCart size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* 1. CREATE SUPPORT TICKET MODAL (EXACT MOCKUP IMAGE 1)              */}
      {/* ================================================================== */}
      {isRaiseTicketModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <div
            className="responsive-modal-box"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              padding: '32px',
              width: '90%',
              maxWidth: '560px',
              boxShadow: '0 20px 35px rgba(0,0,0,0.2)',
              position: 'relative',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '22px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: '0 0 6px 0' }}>
                  Create Support Ticket
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                  Please provide details about your issue so we can assist you better.
                </p>
              </div>

              {/* Close Button Circle (Exact Image 1) */}
              <button
                onClick={() => setIsRaiseTicketModalOpen(false)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#F1F5F9',
                  border: 'none',
                  color: '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
                title="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitTicket}>
              {/* Category Field with 4 Radio Cards */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#111827', marginBottom: '10px' }}>
                  Category
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                  {[
                    { id: 'Order Issue' as const, label: 'Order Issue' },
                    { id: 'Payment' as const, label: 'Payment' },
                    { id: 'Product Inquiry' as const, label: 'Product Inquiry' },
                    { id: 'Other' as const, label: 'Other' },
                  ].map((cat) => {
                    const isSelected = ticketCategory === cat.id;
                    return (
                      <div
                        key={cat.id}
                        onClick={() => setTicketCategory(cat.id)}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: isSelected ? '1.5px solid #0B4EA2' : '1px solid #D5CDC0',
                          borderRadius: '8px',
                          padding: '10px 8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {/* Radio Circle */}
                        <div
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            border: isSelected ? '5px solid #0B4EA2' : '1.5px solid #CBD5E1',
                            backgroundColor: '#FFFFFF',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontSize: '12px', fontWeight: isSelected ? 700 : 500, color: '#111827', whiteSpace: 'nowrap' }}>
                          {cat.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Subject Field */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#111827', marginBottom: '8px' }}>
                  Subject
                </label>
                <input
                  type="text"
                  placeholder="e.g. Missing item in my recent order"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E5DFD7',
                    backgroundColor: '#FAF7F2',
                    fontSize: '13.5px',
                    color: '#111827',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                  onBlur={(e) => (e.target.style.borderColor = '#E5DFD7')}
                />
              </div>

              {/* Description Field */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#111827', marginBottom: '8px' }}>
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Provide detailed information about your issue..."
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E5DFD7',
                    backgroundColor: '#FAF7F2',
                    fontSize: '13.5px',
                    color: '#111827',
                    outline: 'none',
                    resize: 'none',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                  onBlur={(e) => (e.target.style.borderColor = '#E5DFD7')}
                />
              </div>

              {/* Attachments (Optional) Dropzone */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: '#111827', marginBottom: '8px' }}>
                  Image Attachments (Optional, max 5 images, 10MB each)
                </label>
                <label
                  style={{
                    backgroundColor: '#FAF7F2',
                    border: '1.5px dashed #D5CDC0',
                    borderRadius: '8px',
                    padding: '16px',
                    textAlign: 'center',
                    cursor: isUploadingSupportImage ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    color: '#64748B',
                    fontSize: '13px',
                  }}
                >
                  <Upload size={18} color="#0B4EA2" />
                  <span>
                    {isUploadingSupportImage
                      ? 'Uploading image to Cloudinary...'
                      : 'Click to select JPG, PNG, WebP, or GIF images'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                    multiple
                    style={{ display: 'none' }}
                    disabled={isUploadingSupportImage}
                    onChange={(e) => handleSupportImageUpload(e, 'ticket')}
                  />
                </label>

                {supportUploadError && (
                  <div style={{ color: '#DC2626', fontSize: '12px', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={14} />
                    <span>{supportUploadError}</span>
                  </div>
                )}

                {attachedFiles.length > 0 && (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
                    {attachedFiles.map((att, idx) => (
                      <div key={idx} style={{ position: 'relative', width: '68px', height: '68px' }}>
                        <img
                          src={att.fileUrl}
                          alt={att.fileName}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid #CBD5E1' }}
                        />
                        <button
                          type="button"
                          onClick={() => setAttachedFiles((prev) => prev.filter((_, i) => i !== idx))}
                          title="Remove image"
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            backgroundColor: '#E12B38',
                            color: '#FFFFFF',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer Actions (Exact Image 1) */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px' }}>
                <button
                  type="button"
                  onClick={() => setIsRaiseTicketModalOpen(false)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#0B4EA2',
                    border: '1px solid #D5CDC0',
                    borderRadius: '8px',
                    padding: '10px 32px',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    minWidth: '130px',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#0B4EA2',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 32px',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    minWidth: '150px',
                  }}
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 2. ADD NEW LOCATION MODAL (EXACT MOCKUP IMAGE 1)                   */}
      {/* ================================================================== */}
      {isAddressModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
            backdropFilter: 'blur(2px)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddressModalOpen(false);
          }}
        >
          <div
            className="responsive-modal-box"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '28px 32px 24px 32px',
              width: '100%',
              maxWidth: '520px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
              position: 'relative',
              boxSizing: 'border-box',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '22px',
              }}
            >
              <div>
                <h2
                  style={{
                    fontSize: '22px',
                    fontWeight: 700,
                    color: '#111827',
                    margin: '0 0 5px 0',
                    fontFamily: "'Playfair Display', Georgia, serif",
                  }}
                >
                  {editingAddress ? 'Edit Location' : 'Add New Location'}
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                  Enter your delivery details so we can save this address for future orders.
                </p>
              </div>

              {/* Top Right Subtle Close Icon Button (Matches Image 1) */}
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px',
                  color: '#CBD5E1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'color 0.15s ease',
                  marginTop: '2px',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#64748B')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#CBD5E1')}
                title="Close"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSaveLocation}>
              {/* Full Name */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#111827',
                    marginBottom: '6px',
                  }}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. John Cena"
                  value={addressForm.fullName}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, fullName: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13px',
                    color: '#111827',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                  onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                />
              </div>

              {/* Phone Number */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#111827',
                    marginBottom: '6px',
                  }}
                >
                  Phone Number
                </label>
                <input
                  type="text"
                  placeholder="+977 9845XXXXXX"
                  value={addressForm.phone}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, phone: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13px',
                    color: '#111827',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                  onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                />
              </div>

              {/* Address Line */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#111827',
                    marginBottom: '6px',
                  }}
                >
                  Address Line
                </label>
                <input
                  type="text"
                  placeholder="Enter your full address"
                  value={addressForm.addressLine}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, addressLine: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13px',
                    color: '#111827',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                  onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                />
              </div>

              {/* City & State/Province Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                  marginBottom: '16px',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#111827',
                      marginBottom: '6px',
                    }}
                  >
                    City
                  </label>
                  <input
                    type="text"
                    placeholder="Pokhara"
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      fontSize: '13px',
                      color: '#111827',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                    onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#111827',
                      marginBottom: '6px',
                    }}
                  >
                    State/Province
                  </label>
                  <input
                    type="text"
                    placeholder="Gandaki"
                    value={addressForm.province}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, province: e.target.value })
                    }
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      fontSize: '13px',
                      color: '#111827',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                    onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                  />
                </div>
              </div>

              {/* Postal Code */}
              <div style={{ marginBottom: '18px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#111827',
                    marginBottom: '6px',
                  }}
                >
                  Postal Code
                </label>
                <input
                  type="text"
                  placeholder="33700"
                  value={addressForm.postalCode}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, postalCode: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13px',
                    color: '#111827',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#0B4EA2')}
                  onBlur={(e) => (e.target.style.borderColor = '#E2E8F0')}
                />
              </div>

              {/* Default Address Checkbox */}
              <div style={{ marginBottom: '24px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#111827',
                    marginBottom: '8px',
                  }}
                >
                  Default Address
                </label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, isDefault: e.target.checked })
                    }
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      accentColor: '#E12B38',
                      cursor: 'pointer',
                    }}
                  />
                  <span style={{ fontSize: '13px', color: '#111827', fontWeight: 500 }}>
                    Set as default address
                  </span>
                </label>
              </div>

              {/* Modal Footer Divider & Right-Aligned Buttons (Matches Image 1 Exactly) */}
              <div
                style={{
                  borderTop: '1px solid #F1F5F9',
                  paddingTop: '20px',
                  marginTop: '24px',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '12px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    color: '#E12B38',
                    padding: '10px 28px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = '#FFF5F5')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = '#FFFFFF')
                  }
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#E12B38',
                    border: 'none',
                    color: '#FFFFFF',
                    padding: '10px 32px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                    boxShadow: '0 2px 6px rgba(225, 43, 56, 0.25)',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = '#C81E2B')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = '#E12B38')
                  }
                >
                  Save Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
