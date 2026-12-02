// ==============================================================================
// EVEREST PASAL - PRODUCT DETAIL PAGE
// Exact match to user mockup:
// - Title "Product Details"
// - Left Card: 4 vertical thumbnails + large studio preview image (Pure White card)
// - Right Card: Title, "Authentic Nepal" flag badge, 5 stars (88), Rs 9,000 + Rs 1,500 strikethrough + 40% OFF,
//   Choose variant (Small / Medium / Large), Quantity stepper, 3 action buttons (Add to Cart [Blue], Buy Now [Red], Wishlist [Outlined Blue])
// - White Tab Card: Details | Specifications | Origin | Shipping / Export | Reviews
// - White Overview Card: Full descriptive paragraph
// - White Details Specs Card: Product Name, Brand, Category, SKU key-value rows
// ==============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { Star, Heart } from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { useCart } from '../../context/CartContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { useRouter } from '../../router/index.js';

interface ProductReviewItem {
  id: string;
  userId?: string;
  reviewerName: string;
  reviewerAvatarUrl?: string | null;
  rating: number;
  reviewTitle?: string;
  reviewText: string;
  isPendingModeration?: boolean;
  images?: Array<{ url: string; publicId?: string }>;
  createdAt: string;
}

interface Offer {
  id: string;
  sku: string;
  title: string;
  price: number | string;
  compareAtPrice?: number | string | null;
  currency: string;
  status: string;
  stockQuantity: number;
}

interface ProductDetail {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  brand?: string;
  status?: string;
  category?: string;
  sku?: string;
  media?: Array<{ url: string; altText?: string }>;
  offers?: Offer[];
  rating?: number;
  reviewCount?: number;
  discountPercentage?: number;
  originCountry?: string;
}

export const ProductDetailPage: React.FC<{ productId: string }> = ({ productId }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { navigate } = useRouter();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState<number>(0);
  const [selectedVariant, setSelectedVariant] = useState<string>('Small');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'origin' | 'shipping' | 'reviews'>('details');
  const [isWishlisted, setIsWishlisted] = useState<boolean>(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Real Reviews State from PostgreSQL
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(false);
  const [reviewStats, setReviewStats] = useState<{ averageRating: number; reviewCount: number }>({
    averageRating: 0,
    reviewCount: 0,
  });
  const [isWritingReview, setIsWritingReview] = useState<boolean>(false);
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewTitle, setNewReviewTitle] = useState<string>('');
  const [newReviewText, setNewReviewText] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewFormError, setReviewFormError] = useState<string | null>(null);

  // Fallback Gallery thumbnails matching the smartwatch mockup
  const fallbackGallery = [
    '/images/cat_smartwatch.jpg',
    '/images/cat_smartwatch.jpg',
    '/images/cat_smartwatch.jpg',
    '/images/cat_smartwatch.jpg',
  ];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await ApiClient.get<any>(`/api/v1/products/${productId}`).catch(() => null);
        const p = res?.product || res?.data || res;
        if (p && p.name) {
          const priceVal = Number(p.price || p.variants?.[0]?.sale_price || p.variants?.[0]?.list_price || 0);
          const compareVal = p.compareAtPrice && Number(p.compareAtPrice) > priceVal
            ? Number(p.compareAtPrice)
            : (p.variants?.[0]?.list_price && Number(p.variants[0].list_price) > priceVal ? Number(p.variants[0].list_price) : undefined);
          const discPct = compareVal && priceVal > 0 ? Math.round(((compareVal - priceVal) / compareVal) * 100) : undefined;
          const mappedOffers: Offer[] = Array.isArray(p.variants) && p.variants.length > 0
            ? p.variants.map((v: any) => ({
              id: v.listing_variant_id || v.id || p.id || productId,
              sku: v.seller_sku || v.variant_code || p.code || productId,
              title: v.variant_name || p.name,
              price: Number(v.sale_price || v.list_price || priceVal),
              compareAtPrice: v.list_price && Number(v.list_price) > Number(v.sale_price || 0) ? Number(v.list_price) : compareVal,
              currency: 'NPR',
              status: v.active === false ? 'INACTIVE' : 'ACTIVE',
              stockQuantity: Number(v.stockQuantity ?? 50),
            }))
            : [
              {
                id: p.id || productId,
                sku: p.code || 'EP-2026-001',
                title: p.name,
                price: priceVal,
                compareAtPrice: compareVal,
                currency: 'NPR',
                status: 'ACTIVE',
                stockQuantity: 50,
              },
            ];

          const rawMedia: Array<{ url: string; altText?: string }> = Array.isArray(p.media) && p.media.length > 0
            ? p.media.map((m: any) => ({ url: m.url || m.media_url, altText: m.altText || p.name })).filter((m: any) => Boolean(m.url))
            : (p.imageUrl ? [{ url: p.imageUrl, altText: p.name }] : []);

          setProduct({
            id: p.id || productId,
            name: p.name,
            brand: p.seller || p.brand || 'Everest Direct',
            category: p.category || 'General',
            sku: p.code || p.sku || p.id,
            description: p.description || '',
            rating: p.rating || 0,
            reviewCount: p.reviewCount || 0,
            discountPercentage: discPct,
            offers: mappedOffers,
            media: rawMedia.length > 0 ? rawMedia : undefined,
          });
        } else {
          setProduct(null);
        }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId]);

  const fetchReviews = useCallback(async () => {
    try {
      setReviewsLoading(true);
      const res: any = await ApiClient.get(`/api/v1/products/${encodeURIComponent(productId)}/reviews`).catch(() => null);
      const data = res?.data || res;
      if (data && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
        setReviewStats({
          averageRating: Number(data.averageRating || 0),
          reviewCount: Number(data.reviewCount ?? data.reviews.length ?? 0),
        });
      }
    } finally {
      setReviewsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsWishlisted(false);
      return;
    }
    ApiClient.get<any>('/api/v1/customer/preferences')
      .then((res) => {
        const prefs = res?.data || res;
        const list = Array.isArray(prefs?.wishlist) ? prefs.wishlist : [];
        const pid = product?.id || productId;
        setIsWishlisted(list.some((w: any) => w?.id === pid || w?.id === productId));
      })
      .catch(() => { });
  }, [isAuthenticated, product?.id, productId]);

  if (loading) {
    return (
      <div style={{ backgroundColor: '#FAF3E9', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
        <div>Loading product details...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ backgroundColor: '#FAF3E9', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center', color: '#475569' }}>
        <h1 style={{ fontFamily: 'var(--font-secondary)', fontSize: '26px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
          Product Not Found
        </h1>
        <p style={{ fontSize: '14px', marginBottom: '20px' }}>
          This product is unavailable or has not been published by a vendor or admin yet.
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
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const currentOffer = product.offers?.[0] || {
    id: product.id,
    sku: product.sku || product.id,
    price: 0,
    compareAtPrice: undefined,
  };

  const currentPrice = Number(currentOffer.price || 0);
  const comparePrice = currentOffer.compareAtPrice ? Number(currentOffer.compareAtPrice) : 0;
  const discountPercent = product.discountPercentage || 0;

  const galleryImages =
    product.media && product.media.length > 0
      ? product.media.map((m) => m.url)
      : fallbackGallery;

  const activeMainImage = galleryImages[selectedMediaIndex] || galleryImages[0];

  const handleAddToCart = async (goToCart: boolean = false) => {
    try {
      setIsAdding(true);
      await addToCart(currentOffer.id, quantity, {
        title: product.name,
        price: currentPrice,
        imageUrl: activeMainImage,
        seller: product.brand,
        sku: currentOffer.sku,
      });
      setFeedbackMsg(`Added ${quantity} item(s) to your cart!`);
      setTimeout(() => setFeedbackMsg(null), 3000);
      if (goToCart) {
        navigate('/cart');
      }
    } catch (err: any) {
      setFeedbackMsg(err?.message || 'Could not add item to cart');
      setTimeout(() => setFeedbackMsg(null), 3000);
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`);
      return;
    }
    try {
      setIsTogglingWishlist(true);
      const res: any = await ApiClient.get('/api/v1/customer/preferences').catch(() => null);
      const prefs = res?.data || res || {};
      const currentList: any[] = Array.isArray(prefs?.wishlist) ? prefs.wishlist : [];
      const exists = currentList.some((w) => w?.id === product.id || w?.id === productId);
      const nextList = exists
        ? currentList.filter((w) => w?.id !== product.id && w?.id !== productId)
        : [
          {
            id: product.id,
            offerId: currentOffer.id,
            brand: product.brand || 'EVEREST DIRECT',
            name: product.name,
            rating: reviewStats.averageRating || product.rating || 0,
            reviewsCount: reviewStats.reviewCount || product.reviewCount || 0,
            price: currentPrice,
            originalPrice: comparePrice > currentPrice ? comparePrice : currentPrice,
            discountPct: discountPercent,
            image: activeMainImage,
            category: product.category || 'General',
          },
          ...currentList,
        ];
      await ApiClient.put('/api/v1/customer/preferences', { wishlist: nextList });
      setIsWishlisted(!exists);
      setFeedbackMsg(!exists ? 'Saved to your wishlist!' : 'Removed from your wishlist.');
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      setFeedbackMsg(err?.message || 'Unable to update wishlist.');
      setTimeout(() => setFeedbackMsg(null), 3000);
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const handleSubmitProductReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`);
      return;
    }
    if (newReviewText.trim().length < 3) {
      setReviewFormError('Please write at least 3 characters for your review.');
      return;
    }
    try {
      setIsSubmittingReview(true);
      setReviewFormError(null);
      await ApiClient.post(`/api/v1/products/${encodeURIComponent(product.id)}/reviews`, {
        rating: newReviewRating,
        reviewTitle: newReviewTitle.trim(),
        reviewText: newReviewText.trim(),
      });
      setIsWritingReview(false);
      setNewReviewTitle('');
      setNewReviewText('');
      setNewReviewRating(5);
      setFeedbackMsg('Review submitted for moderation!');
      setTimeout(() => setFeedbackMsg(null), 3000);
      await fetchReviews();
    } catch (err: any) {
      setReviewFormError(err?.message || 'Unable to submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#FAF3E9',
        minHeight: '100vh',
        fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        padding: '24px 20px 60px 20px',
      }}
    >
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#0B4EA2',
            color: '#FFFFFF',
            padding: '12px 22px',
            borderRadius: '30px',
            fontWeight: 600,
            fontSize: '13.5px',
            boxShadow: '0 8px 24px rgba(11, 78, 162, 0.35)',
            zIndex: 9999,
          }}
        >
          ✓ {feedbackMsg}
        </div>
      )}

      <div style={{ maxWidth: '1180px', margin: '0 auto' }}>

        {/* Page Title: "Product Details" (Matches Image top) */}
        <h1
          style={{
            fontFamily: "'Lora', Georgia, serif",
            fontSize: '26px',
            fontWeight: 700,
            color: '#111827',
            marginBottom: '20px',
            letterSpacing: '-0.02em',
          }}
        >
          Product Details
        </h1>

        {/* ==================================================================== */}
        {/* TOP SECTION: MEDIA GALLERY (LEFT) + BUY BOX (RIGHT) */}
        {/* ==================================================================== */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.05fr 1fr',
            gap: '20px',
            marginBottom: '20px',
          }}
        >
          {/* 1. Left: Product Media Gallery Card (White Background) */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '14px',
              padding: '16px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              display: 'flex',
              gap: '14px',
              boxSizing: 'border-box',
            }}
          >
            {/* 4 Vertical Thumbnails on the left */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
              {galleryImages.slice(0, 4).map((imgUrl, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedMediaIndex(idx)}
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '8px',
                    backgroundColor: '#EBEAE8',
                    border: selectedMediaIndex === idx ? '2px solid #0B4EA2' : '1px solid #EDE8E1',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'border-color 0.15s ease',
                  }}
                >
                  <img
                    src={imgUrl}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/cat_smartwatch.jpg';
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Main Studio Image Container */}
            <div
              style={{
                flex: 1,
                minHeight: '290px',
                borderRadius: '12px',
                backgroundColor: '#EDEAE4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <img
                src={activeMainImage}
                alt={product.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  maxHeight: '320px',
                }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/images/cat_smartwatch.jpg';
                }}
              />
            </div>
          </div>

          {/* 2. Right: Product Purchase Card (White Background) */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '14px',
              padding: '22px 24px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
            }}
          >
            {/* Title & Authentic Nepal Flag Badge */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '10px',
                marginBottom: '6px',
              }}
            >
              <h2
                style={{
                  fontSize: '22px',
                  fontWeight: 700,
                  color: '#111827',
                  margin: 0,
                  lineHeight: 1.25,
                }}
              >
                {product.name}
              </h2>

              {/* Authentic Nepal Badge shown only for authentic Nepali products */}
              {Boolean((product as any).isAuthenticNepal) && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 10px',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: '#1E293B',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  <svg width="11" height="13" viewBox="0 0 12 14" fill="none" aria-hidden="true">
                    <path d="M1 1H11L6 6.5H10.5L1 13V1Z" fill="#DC143C" stroke="#003893" strokeWidth="1.2" strokeLinejoin="round" />
                  </svg>
                  <span>Authentic Nepal</span>
                </div>
              )}
            </div>

            {/* Ratings Row: 5 Lucide Stars + real review count */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '14px' }}>
              {[1, 2, 3, 4, 5].map((s) => {
                const filled = s <= Math.round(reviewStats.averageRating || product.rating || 0);
                return (
                  <Star
                    key={s}
                    size={14}
                    fill={filled ? '#F59E0B' : 'none'}
                    color={filled ? '#F59E0B' : '#CBD5E1'}
                  />
                );
              })}
              <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginLeft: '5px' }}>
                ({reviewStats.reviewCount})
              </span>
            </div>

            {/* Price Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <span style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>
                Rs {currentPrice.toLocaleString()}
              </span>
              {comparePrice > currentPrice && (
                <span style={{ fontSize: '12px', color: '#94A3B8', textDecoration: 'line-through' }}>
                  Rs {comparePrice.toLocaleString()}
                </span>
              )}
              {discountPercent > 0 && (
                <span
                  style={{
                    backgroundColor: '#E12B38',
                    color: '#FFFFFF',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '3px',
                  }}
                >
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Choose Variant: Small / Medium / Large */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Choose variant
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['Small', 'Medium', 'Large'].map((v) => {
                  const isSelected = selectedVariant === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      style={{
                        padding: '5px 14px',
                        borderRadius: '6px',
                        border: isSelected ? '1.5px solid #0B4EA2' : '1px solid #CBD5E1',
                        backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                        color: isSelected ? '#0B4EA2' : '#64748B',
                        fontSize: '11px',
                        fontWeight: isSelected ? 600 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div style={{ marginBottom: '22px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                Quantity
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  padding: '2px 10px',
                  gap: '14px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                >
                  −
                </button>
                <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#111827', minWidth: '14px', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* 3 Action Buttons: Add to Cart (Blue), Buy Now (Red), Wishlist (Outlined Blue) */}
            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
              {/* Add to Cart */}
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                disabled={isAdding}
                style={{
                  flex: 1,
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '10px 0',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: isAdding ? 'not-allowed' : 'pointer',
                  textAlign: 'center',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#083B7B')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B4EA2')}
              >
                {isAdding ? 'Adding...' : 'Add to Cart'}
              </button>

              {/* Buy Now */}
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                disabled={isAdding}
                style={{
                  flex: 1,
                  backgroundColor: '#E12B38',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '10px 0',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: isAdding ? 'not-allowed' : 'pointer',
                  textAlign: 'center',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C81E2B')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E12B38')}
              >
                Buy Now
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={isTogglingWishlist}
                style={{
                  flex: 1,
                  backgroundColor: isWishlisted ? '#EFF6FF' : '#FFFFFF',
                  color: '#0B4EA2',
                  border: '1.5px solid #0B4EA2',
                  padding: '10px 0',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: isTogglingWishlist ? 'wait' : 'pointer',
                  textAlign: 'center',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease',
                }}
              >
                <Heart size={13} fill={isWishlisted ? '#0B4EA2' : 'none'} color="#0B4EA2" />
                <span>{isWishlisted ? 'Wishlisted' : 'Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* TABS CARD (White background matching Image) */}
        {/* ==================================================================== */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #EDE8E1',
            borderRadius: '10px',
            padding: '12px 24px',
            display: 'flex',
            gap: '24px',
            marginBottom: '18px',
            overflowX: 'auto',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
          }}
        >
          {[
            { id: 'details', label: 'Details' },
            { id: 'specs', label: 'Specifications' },
            { id: 'origin', label: 'Origin' },
            { id: 'shipping', label: 'Shipping / Export' },
            { id: 'reviews', label: 'Reviews' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isActive ? '#0B4EA2' : '#64748B',
                  fontSize: '12px',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  padding: '2px 0',
                  position: 'relative',
                  borderBottom: isActive ? '2px solid #0B4EA2' : '2px solid transparent',
                  transition: 'color 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ==================================================================== */}
        {/* TAB CONTENT: SWITCHES BASED ON SELECTED TAB TO MATCH USER MOCKUPS */}
        {/* ==================================================================== */}

        {/* 1. DETAILS TAB (Overview + Details Specs) */}
        {activeTab === 'details' && (
          <>
            {/* OVERVIEW CARD */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #EDE8E1',
                borderRadius: '12px',
                padding: '24px 28px',
                marginBottom: '18px',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              }}
            >
              <h3
                style={{
                  fontSize: '15.5px',
                  fontWeight: 700,
                  color: '#111827',
                  margin: '0 0 10px 0',
                }}
              >
                Overview
              </h3>
              <p
                style={{
                  fontSize: '12px',
                  lineHeight: 1.6,
                  color: '#475569',
                  margin: 0,
                }}
              >
                {product.description ||
                  'A key objective is engaging digital marketing customers and allowing them to interact with the brand through servicing and delivery of digital media. Information is easy to access at a fast rate through the use of digital communications. Users with access to the Internet can use many digital mediums, such as Facebook, YouTube, Forums, and Email etc. Through Digital communications it creates a Multi-communication channel where information can be quickly exchanged around the world by anyone without any regard to whom they are.[28] Social segregation plays no part through social mediums due to lack of face to face communication and information being wide spread instead to a selective audience.'}
              </p>
            </div>

            {/* DETAILS CARD */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #EDE8E1',
                borderRadius: '12px',
                padding: '24px 28px',
                marginBottom: '40px',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              }}
            >
              <h3
                style={{
                  fontSize: '15.5px',
                  fontWeight: 700,
                  color: '#111827',
                  margin: '0 0 16px 0',
                }}
              >
                Details
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>Product Name</span>
                  <span style={{ color: '#111827', fontWeight: 700 }}>{product.name}</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>Brand</span>
                  <span style={{ color: '#111827', fontWeight: 700 }}>{product.brand || 'Everest Pasal'}</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    borderBottom: '1px solid #F1F5F9',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>Category</span>
                  <span style={{ color: '#111827', fontWeight: 700 }}>{product.category || 'Sports & Fitness'}</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#64748B' }}>SKU</span>
                  <span style={{ color: '#111827', fontWeight: 700 }}>{product.sku || 'EP-2026-001'}</span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 2. SPECIFICATIONS TAB (Image 2 Mockup) */}
        {activeTab === 'specs' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '12px',
              padding: '24px 28px',
              marginBottom: '40px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            }}
          >
            <h3
              style={{
                fontSize: '15.5px',
                fontWeight: 700,
                color: '#111827',
                margin: '0 0 16px 0',
              }}
            >
              Specifications
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Material</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Polyester Blend</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Color</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Navy Blue</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Size</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Small / Medium / Large</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Weight</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>450g</span>
              </div>
            </div>
          </div>
        )}

        {/* 3. ORIGIN TAB (Image 1 Mockup) */}
        {activeTab === 'origin' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '12px',
              padding: '24px 28px',
              marginBottom: '40px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            }}
          >
            <h3
              style={{
                fontSize: '15.5px',
                fontWeight: 700,
                color: '#111827',
                margin: '0 0 16px 0',
              }}
            >
              Origin
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Country</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Nepal</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>City</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Kathmandu</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Authenticity</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Verified Seller</span>
              </div>
            </div>
          </div>
        )}

        {/* 4. SHIPPING / EXPORT TAB (Image 4 Mockup) */}
        {activeTab === 'shipping' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '12px',
              padding: '24px 28px',
              marginBottom: '40px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            }}
          >
            <h3
              style={{
                fontSize: '15.5px',
                fontWeight: 700,
                color: '#111827',
                margin: '0 0 16px 0',
              }}
            >
              Shipping / Export
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Delivery Time</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>3-5 Business Days</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #F1F5F9',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Shipping Cost</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Free</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  fontSize: '12px',
                }}
              >
                <span style={{ color: '#64748B' }}>Export Eligibility</span>
                <span style={{ color: '#111827', fontWeight: 700 }}>Yes</span>
              </div>
            </div>
          </div>
        )}

        {/* 5. REVIEWS TAB (Dynamic PostgreSQL Reviews with OG Profile Pictures & Lucide Stars) */}
        {activeTab === 'reviews' && (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '12px',
              padding: '24px 28px',
              marginBottom: '40px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3
                  style={{
                    fontSize: '15.5px',
                    fontWeight: 700,
                    color: '#111827',
                    margin: '0 0 3px 0',
                  }}
                >
                  Customer Reviews ({reviews.length})
                </h3>
                <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Average rating:</span>
                  <span style={{ fontWeight: 700, color: '#111827' }}>{reviewStats.averageRating.toFixed(1)}</span>
                  <Star size={12} fill="#F59E0B" color="#F59E0B" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate(`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`);
                    return;
                  }
                  setIsWritingReview((v) => !v);
                  setReviewFormError(null);
                }}
                style={{
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {isWritingReview ? 'Cancel' : 'Write a Review'}
              </button>
            </div>

            {isWritingReview && (
              <form
                onSubmit={handleSubmitProductReview}
                style={{
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #EDE8E1',
                  borderRadius: '10px',
                  padding: '16px 18px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Your Rating
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setNewReviewRating(s)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                      >
                        <Star size={20} fill={s <= newReviewRating ? '#F59E0B' : 'none'} color={s <= newReviewRating ? '#F59E0B' : '#CBD5E1'} />
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Review title (optional)"
                  value={newReviewTitle}
                  onChange={(e) => setNewReviewTitle(e.target.value)}
                  maxLength={180}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginBottom: '10px', boxSizing: 'border-box' }}
                />

                <textarea
                  rows={3}
                  placeholder="Share your experience with this product..."
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginBottom: '10px', boxSizing: 'border-box' }}
                />

                {reviewFormError && (
                  <div style={{ color: '#DC2626', fontSize: '12px', marginBottom: '8px', fontWeight: 600 }}>
                    {reviewFormError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  style={{ backgroundColor: '#E12B38', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '8px 18px', fontSize: '12.5px', fontWeight: 700, cursor: isSubmittingReview ? 'wait' : 'pointer' }}
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {reviewsLoading ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                Loading reviews...
              </div>
            ) : reviews.length === 0 ? (
              <div style={{ padding: '28px 16px', textAlign: 'center', backgroundColor: '#FAF8F5', border: '1px solid #EDE8E1', borderRadius: '8px', color: '#64748B', fontSize: '13px' }}>
                No customer reviews yet for this product. Be the first to share your feedback!
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                  gap: '14px',
                }}
              >
                {reviews.map((rev) => {
                  const initials = String(rev.reviewerName || 'U')
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w.charAt(0).toUpperCase())
                    .join('');
                  return (
                    <div
                      key={rev.id}
                      style={{
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '16px',
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        {rev.reviewerAvatarUrl ? (
                          <img
                            src={rev.reviewerAvatarUrl}
                            alt={rev.reviewerName}
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '1px solid #E2E8F0',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              backgroundColor: '#EDF4FC',
                              color: '#0B4EA2',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12.5px',
                              fontWeight: 700,
                              border: '1px solid #BFDBFE',
                            }}
                          >
                            {initials || 'U'}
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={12}
                              fill={s <= Math.round(rev.rating) ? '#F59E0B' : 'none'}
                              color={s <= Math.round(rev.rating) ? '#F59E0B' : '#E2E8F0'}
                            />
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#111827' }}>
                          {rev.reviewerName}
                        </span>
                        {rev.isPendingModeration && (
                          <span style={{ backgroundColor: '#FEF3C7', color: '#D97706', fontSize: '9.5px', fontWeight: 700, padding: '1px 6px', borderRadius: '999px' }}>
                            Pending
                          </span>
                        )}
                      </div>

                      {rev.reviewTitle && (
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B', marginBottom: '4px' }}>
                          {rev.reviewTitle}
                        </div>
                      )}

                      <p style={{ fontSize: '11.5px', lineHeight: 1.5, color: '#475569', margin: 0 }}>
                        {rev.reviewText}
                      </p>

                      {rev.images && rev.images.length > 0 && (
                        <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                          {rev.images.map((img, i) => (
                            <img
                              key={i}
                              src={img.url}
                              alt={`Review ${i + 1}`}
                              style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #E2E8F0' }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
