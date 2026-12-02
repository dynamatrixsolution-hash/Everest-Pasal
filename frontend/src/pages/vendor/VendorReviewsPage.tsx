import React, { useEffect, useState, useMemo } from 'react';
import { Star, Search, MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { ApiClient } from '../../api/client.js';

interface VendorReview {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string;
  rating: number;
  reviewTitle: string | null;
  reviewText: string;
  moderationStatus: string;
  createdAtFormatted: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
}

export const VendorReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<VendorReview[]>([]);
  const [metrics, setMetrics] = useState({
    totalReviews: 0,
    averageRating: 0,
    fiveStarCount: 0,
    pendingCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState<'ALL' | '5' | '4' | '3' | '2' | '1'>('ALL');

  useEffect(() => {
    let isMounted = true;
    const loadReviews = async () => {
      try {
        const res = await ApiClient.get<any>('/api/v1/vendor/reviews');
        const payload = res?.data || res;
        if (!isMounted) return;
        if (Array.isArray(payload?.reviews)) {
          setReviews(payload.reviews);
        }
        if (payload?.metrics) {
          setMetrics({
            totalReviews: Number(payload.metrics.totalReviews || 0),
            averageRating: Number(payload.metrics.averageRating || 0),
            fiveStarCount: Number(payload.metrics.fiveStarCount || 0),
            pendingCount: Number(payload.metrics.pendingCount || 0),
          });
        }
      } catch {
        // keep empty state
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    loadReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (ratingFilter !== 'ALL' && String(r.rating) !== ratingFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.productTitle.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          (r.reviewTitle || '').toLowerCase().includes(q) ||
          r.reviewText.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reviews, ratingFilter, searchQuery]);

  return (
    <div style={{ padding: '24px 28px', maxWidth: '1280px', margin: '0 auto', fontFamily: "'Poppins', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.4px' }}>
            Reviews &amp; Ratings
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
            Verified customer ratings and feedback across your store products.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '22px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px 18px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Total Product Reviews</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>{metrics.totalReviews}</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px 18px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Average Store Rating</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{metrics.averageRating.toFixed(1)}</span>
            <Star size={20} fill="#F59E0B" color="#F59E0B" />
          </div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px 18px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>5-Star Reviews</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>{metrics.fiveStarCount}</div>
        </div>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px 18px' }}>
          <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Awaiting Moderation</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>{metrics.pendingCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '14px 18px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '400px' }}>
          <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by product, customer, or review text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '13px', outline: 'none' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {(['ALL', '5', '4', '3', '2', '1'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRatingFilter(r)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: ratingFilter === r ? '1px solid #0F172A' : '1px solid #E2E8F0',
                backgroundColor: ratingFilter === r ? '#0F172A' : '#FFFFFF',
                color: ratingFilter === r ? '#FFFFFF' : '#475569',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {r === 'ALL' ? 'All Ratings' : `${r} Stars`}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {isLoading ? (
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
          Loading customer reviews...
        </div>
      ) : filteredReviews.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <MessageSquare size={36} color="#94A3B8" />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 6px 0' }}>
            No product reviews yet
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Customer reviews submitted on your products will appear here automatically.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredReviews.map((rev) => {
            const isApproved = String(rev.moderationStatus || '').toUpperCase() === 'APPROVED';
            return (
              <div
                key={rev.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start',
                }}
              >
                <img
                  src={rev.productImage || '/images/hero_tea_coffee.jpg'}
                  alt={rev.productTitle}
                  style={{ width: '58px', height: '58px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #E2E8F0', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{rev.productTitle}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        By <strong style={{ color: '#1E293B' }}>{rev.customerName}</strong> · {rev.createdAtFormatted}
                      </div>
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 10px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: isApproved ? '#DCFCE7' : '#FEF3C7',
                        color: isApproved ? '#15803D' : '#B45309',
                      }}
                    >
                      {isApproved ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                      {isApproved ? 'Published' : 'Pending Moderation'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginTop: '8px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        fill={star <= rev.rating ? '#F59E0B' : 'none'}
                        color={star <= rev.rating ? '#F59E0B' : '#CBD5E1'}
                      />
                    ))}
                    {rev.reviewTitle && (
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', marginLeft: '8px' }}>
                        {rev.reviewTitle}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '13px', color: '#334155', margin: '8px 0 0 0', lineHeight: 1.5 }}>
                    {rev.reviewText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
