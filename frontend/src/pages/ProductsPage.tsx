// ==============================================================================
// EVEREST PASAL - ALL CATEGORIES & CATALOG BROWSE PAGE
// Pixel-perfect match to user category mockup:
// - Top "BROWSE / All Categories" with "Sort by: Best Match"
// - Left sidebar Filters: Category, Price Range slider, Brand, Rating, Seller, Delivery, Origin, Apply Filters button
// - 4-column Product Grid: Red discount pill, Red merchant tag, 13.5px title, 5-star rating, bold price + red strikethrough, blue 32x32px cart button
// - Bottom pagination bar: "Showing 1-15 of 248 items", pagination pills, items per page
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { ApiClient } from '../api/client.js';
import { useCart } from '../context/CartContext.js';
import { useRouter } from '../router/index.js';
import { Mountain, Loader2 } from 'lucide-react';

interface CatalogProduct {
  id: string;
  name: string;
  seller: string;
  rating: number;
  reviewsCount?: number;
  price: number;
  comparePrice?: number | null;
  discountBadge?: string | null;
  imageUrl: string;
  category?: string;
  categoryId?: string;
  description?: string;
}

interface CategoryItem {
  id: string;
  name: string;
  slug?: string;
}

// Catalog Page: Strictly renders real Admin & Vendor products from PostgreSQL
export const ProductsPage: React.FC = () => {
  const { addToCart } = useCart();
  const { navigate, query } = useRouter();

  // URL Query Parameters
  const initialCategory = query.get('categoryId') || query.get('category') || 'all';
  const initialSearch = query.get('search') || query.get('q') || '';

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1000000);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedSeller, setSelectedSeller] = useState<string>('');
  const [selectedDelivery, setSelectedDelivery] = useState<string>('');
  const [selectedOrigin, setSelectedOrigin] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('best-match');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(16);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // UI Interactive States
  const [isCategoryExpanded, setIsCategoryExpanded] = useState<boolean>(true);
  const [isBrandExpanded, setIsBrandExpanded] = useState<boolean>(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dynamic Data States
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync with URL query changes
  useEffect(() => {
    const cat = query.get('categoryId') || query.get('category') || 'all';
    if (cat !== selectedCategory) {
      setSelectedCategory(cat);
      setCurrentPage(1);
    }
  }, [query]);

  // Fetch categories strictly from backend API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await ApiClient.get<any>('/api/v1/categories');
        const list = res?.categories || (Array.isArray(res) ? res : []);
        setCategories(Array.isArray(list) ? list : []);
      } catch {
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  // Fetch published Admin & Vendor products strictly from backend API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(currentPage));
      params.set('limit', String(itemsPerPage));

      if (selectedCategory && selectedCategory !== 'all') {
        params.set('categoryId', selectedCategory);
      }
      if (initialSearch) {
        params.set('search', initialSearch);
      }
      if (sortBy === 'price-low' || sortBy === 'price-high' || sortBy === 'newest') {
        params.set('sortBy', sortBy);
      }

      const res = await ApiClient.get<any>(`/api/v1/products?${params.toString()}`);
      let dbProducts: any[] = [];
      if (Array.isArray(res)) {
        dbProducts = res;
      } else if (res && Array.isArray(res.data)) {
        dbProducts = res.data;
      } else if (res && Array.isArray(res.products)) {
        dbProducts = res.products;
      }

      const paginationMeta = (res as any)?.pagination || (res as any)?.meta;
      setTotalItems(Number(paginationMeta?.total ?? dbProducts.length));
      setTotalPages(Math.max(1, Number(paginationMeta?.totalPages ?? 1)));

      const mappedDb: CatalogProduct[] = dbProducts
        .map((p: any) => {
          const priceVal = Number(p.price || 0);
          const compareVal = p.compareAtPrice && Number(p.compareAtPrice) > priceVal ? Number(p.compareAtPrice) : null;
          return {
            id: p.id,
            name: p.name || p.title || 'Product',
            seller: p.seller || p.brand || 'Everest Direct',
            rating: typeof p.rating === 'number' ? p.rating : 4.8,
            reviewsCount: typeof p.reviewsCount === 'number' ? p.reviewsCount : undefined,
            price: priceVal,
            comparePrice: compareVal,
            discountBadge: p.discountBadge || null,
            imageUrl: p.imageUrl || p.image || '/images/cat_smartwatch.jpg',
            category: p.category,
            categoryId: p.categoryId,
            description: p.description,
          };
        })
        .filter((item) => {
          if (selectedBrand !== 'all' && item.seller.toLowerCase() !== selectedBrand.toLowerCase()) return false;
          if (selectedSeller && item.seller.toLowerCase() !== selectedSeller.toLowerCase()) return false;
          if (minPrice > 0 && item.price < minPrice) return false;
          if (maxPrice < 1000000 && item.price > maxPrice) return false;
          return true;
        });

      setProducts(mappedDb);
    } catch {
      setProducts([]);
      setTotalItems(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy, currentPage, itemsPerPage, initialSearch]);

  const handleResetFilters = () => {
    setMinPrice(0);
    setMaxPrice(1000000);
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSelectedRating(null);
    setSelectedSeller('');
    setSelectedDelivery('');
    setSelectedOrigin('');
    setSortBy('best-match');
    setCurrentPage(1);
    navigate('/categories');
  };

  const handleAddToCart = async (prod: CatalogProduct, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setAddingId(prod.id);
      await addToCart(prod.id, 1, {
        title: prod.name,
        price: prod.price,
        imageUrl: prod.imageUrl,
        seller: prod.seller,
      });
      setToastMessage(`Added "${prod.name}" to cart!`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      setToastMessage(err?.message || `Could not add "${prod.name}" to cart`);
      setTimeout(() => setToastMessage(null), 3000);
    } finally {
      setAddingId(null);
    }
  };

  const renderStars = (rating: number = 4.8) => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const isFilled = i <= Math.floor(rating);
          return (
            <svg
              key={i}
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill={isFilled ? '#F59E0B' : 'none'}
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          );
        })}
        <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 500, marginLeft: '3px' }}>
          ({rating.toFixed(1)})
        </span>
      </div>
    );
  };

  return (
    <div
      style={{
        backgroundColor: '#FAF3E9',
        minHeight: '100vh',
        fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#0B4EA2',
            color: '#ffffff',
            padding: '12px 22px',
            borderRadius: '30px',
            fontWeight: 600,
            fontSize: '13.5px',
            boxShadow: '0 8px 24px rgba(11, 78, 162, 0.35)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <span>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Catalog View Container */}
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 48px', boxSizing: 'border-box' }}>
        
        {/* 1. TOP SUBHEADER (Matches Image exactly) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '20px',
          }}
        >
          <div>
            <div
              style={{
                color: '#64748B',
                fontSize: '10.5px',
                fontWeight: 800,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                marginBottom: '2px',
              }}
            >
              BROWSE
            </div>
            <h1
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: '28px',
                fontWeight: 700,
                color: '#111827',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              All Categories
            </h1>
          </div>

          {/* Sort By Dropdown (Matches Image right side) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#475569', fontWeight: 500 }}>Sort By:</span>
            <div style={{ position: 'relative' }}>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  padding: '6px 28px 6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#1E293B',
                  outline: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                }}
              >
                <option value="best-match">Best Match</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
              <span
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  fontSize: '9px',
                  color: '#64748B',
                }}
              >
                ▼
              </span>
            </div>
          </div>
        </div>

        {/* 2. TWO-COLUMN LAYOUT: SIDEBAR FILTERS (Left) + PRODUCT GRID (Right) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '224px minmax(0, 1fr)',
            gap: '20px',
            alignItems: 'flex-start',
          }}
        >
          {/* ================================================================ */}
          {/* LEFT SIDEBAR FILTERS (Matches Image Left Card exactly) */}
          {/* ================================================================ */}
          <aside
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #EDE8E1',
              borderRadius: '14px',
              padding: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              boxSizing: 'border-box',
              width: '224px',
            }}
          >
            {/* Header: Filters + Reset all */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#111827' }}>Filters</span>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Reset all
              </button>
            </div>

            {/* 1. Category */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px' }}>
                CATEGORY
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryExpanded(!isCategoryExpanded)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0B4EA2',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>{isCategoryExpanded ? '− View Less' : '+ View More'}</span>
              </button>
              {isCategoryExpanded && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px', color: '#475569' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="catFilter"
                      checked={selectedCategory === 'all'}
                      onChange={() => setSelectedCategory('all')}
                      style={{ accentColor: '#0B4EA2' }}
                    />
                    <span>All Categories</span>
                  </label>
                  {categories.map((c) => (
                    <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="catFilter"
                        checked={selectedCategory === c.id || selectedCategory === c.name}
                        onChange={() => setSelectedCategory(c.id)}
                        style={{ accentColor: '#0B4EA2' }}
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Price Range */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '8px' }}>
                PRICE RANGE
              </div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '8px' }}>
                <div
                  style={{
                    flex: 1,
                    padding: '5px 6px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '11px',
                    color: '#1E293B',
                    fontWeight: 600,
                  }}
                >
                  Rs. {minPrice.toLocaleString()}
                </div>
                <span style={{ color: '#94A3B8', fontSize: '11px' }}>–</span>
                <div
                  style={{
                    flex: 1,
                    padding: '5px 6px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '11px',
                    color: '#1E293B',
                    fontWeight: 600,
                  }}
                >
                  Rs. {maxPrice.toLocaleString()}
                </div>
              </div>
              {/* Blue slider indicator matching Image */}
              <div style={{ position: 'relative', height: '14px', display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '100%', height: '3px', backgroundColor: '#E2E8F0', borderRadius: '2px' }} />
                <div style={{ position: 'absolute', left: '10%', right: '10%', height: '3px', backgroundColor: '#0B4EA2', borderRadius: '2px' }} />
                <div style={{ position: 'absolute', left: '8%', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#0B4EA2', border: '2px solid #FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                <div style={{ position: 'absolute', right: '8%', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#0B4EA2', border: '2px solid #FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
              </div>
            </div>

            {/* 3. Brand */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px' }}>
                BRAND
              </div>
              <button
                type="button"
                onClick={() => setIsBrandExpanded(!isBrandExpanded)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0B4EA2',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <span>{isBrandExpanded ? '− View Less' : '+ View More'}</span>
              </button>
              {isBrandExpanded && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px', color: '#475569' }}>
                  {Array.from(new Set(products.map((p) => p.seller).filter(Boolean))).map((b) => (
                    <label key={b} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={selectedBrand === b}
                        onChange={() => setSelectedBrand(selectedBrand === b ? 'all' : b)}
                        style={{ accentColor: '#0B4EA2' }}
                      />
                      <span>{b}</span>
                    </label>
                  ))}
                  {products.length === 0 && (
                    <span style={{ color: '#94A3B8', fontSize: '11px' }}>No brands loaded</span>
                  )}
                </div>
              )}
            </div>

            {/* 4. Rating */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '6px' }}>
                RATING
              </div>
              <div style={{ display: 'flex', gap: '4px', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <span
                    key={s}
                    onClick={() => setSelectedRating(s)}
                    style={{
                      fontSize: '15px',
                      color: selectedRating && s <= selectedRating ? '#F59E0B' : '#E2E8F0',
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            {/* 5. Seller */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                SELLER
              </div>
              <div style={{ position: 'relative' }}>
                <select
                  value={selectedSeller}
                  onChange={(e) => setSelectedSeller(e.target.value)}
                  style={{
                    width: '100%',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    padding: '7px 24px 7px 10px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '11px',
                    color: selectedSeller ? '#1E293B' : '#94A3B8',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">All sellers</option>
                  {Array.from(new Set(products.map((p) => p.seller).filter(Boolean))).map((seller) => (
                    <option key={seller} value={seller}>{seller}</option>
                  ))}
                </select>
                <span style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: '8px', color: '#94A3B8' }}>
                  ▼
                </span>
              </div>
            </div>

            {/* 6. Delivery */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                DELIVERY
              </div>
              <div style={{ position: 'relative' }}>
                <select
                  value={selectedDelivery}
                  onChange={(e) => setSelectedDelivery(e.target.value)}
                  style={{
                    width: '100%',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    padding: '7px 24px 7px 10px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '11px',
                    color: selectedDelivery ? '#1E293B' : '#94A3B8',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Select delivery...</option>
                  <option value="express">Express Delivery (Same Day)</option>
                  <option value="standard">Standard (1-2 Days)</option>
                  <option value="free">Free Delivery Eligible</option>
                </select>
                <span style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: '8px', color: '#94A3B8' }}>
                  ▼
                </span>
              </div>
            </div>

            {/* 7. Origin */}
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#64748B', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                ORIGIN
              </div>
              <div style={{ position: 'relative' }}>
                <select
                  value={selectedOrigin}
                  onChange={(e) => setSelectedOrigin(e.target.value)}
                  style={{
                    width: '100%',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    padding: '7px 24px 7px 10px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '11px',
                    color: selectedOrigin ? '#1E293B' : '#94A3B8',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Select origin...</option>
                  <option value="nepal">Made in Nepal</option>
                  <option value="himalayan">Himalayan Organic</option>
                  <option value="imported">Authorized Import</option>
                </select>
                <span style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: '8px', color: '#94A3B8' }}>
                  ▼
                </span>
              </div>
            </div>

            {/* Red Apply Filters Button (Matches Image exactly) */}
            <button
              type="button"
              onClick={() => {
                setCurrentPage(1);
                fetchProducts();
              }}
              style={{
                width: '100%',
                backgroundColor: '#E12B38',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 0',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(225, 43, 56, 0.25)',
                transition: 'background-color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C81E2B')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E12B38')}
            >
              Apply Filters
            </button>
          </aside>

          {/* ================================================================ */}
          {/* RIGHT PRODUCT GRID (Matches 4-box layout with Image exactly) */}
          {/* ================================================================ */}
          <div style={{ minWidth: 0 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748B' }}>
                <Mountain size={36} color="#0B4EA2" style={{ display: 'block', margin: '0 auto 8px' }} />
                <div>Loading categories &amp; products...</div>
              </div>
            ) : products.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #EDE8E1',
                  borderRadius: '14px',
                  padding: '56px 24px',
                  textAlign: 'center',
                  color: '#64748B',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>
                  No products found matching your selection
                </div>
                <div style={{ fontSize: '13px', marginBottom: '18px' }}>
                  Try clearing filters or check back after Admin/Vendors publish items in this category.
                </div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  style={{
                    backgroundColor: '#0B4EA2',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '9px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Show all products
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: '16px',
                }}
              >
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => navigate(`/products/${prod.id}`)}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #EDE8E1',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative',
                      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.02)',
                      cursor: 'pointer',
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow = '0 1px 4px rgba(0, 0, 0, 0.02)';
                    }}
                  >
                    {/* Top Flush Image Container with Red Discount Badge */}
                    <div
                      style={{
                        width: '100%',
                        height: '180px',
                        backgroundColor: '#F8F9FA',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {/* Discount Badge on Top Left (Matches Image) */}
                      {prod.discountBadge && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '8px',
                            left: '8px',
                            backgroundColor: '#E12B38',
                            color: '#FFFFFF',
                            fontSize: '9px',
                            fontWeight: 800,
                            padding: '2.5px 6.5px',
                            borderRadius: '3px',
                            letterSpacing: '0.4px',
                            zIndex: 2,
                          }}
                        >
                          {prod.discountBadge}
                        </div>
                      )}

                      <img
                        src={prod.imageUrl}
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

                    {/* Card Content Area (Matches Image typography & sizes) */}
                    <div
                      style={{
                        padding: '11px 12px 13px',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                      }}
                    >
                      {/* Merchant / Brand Name in Red Uppercase (Not bold) */}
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
                        {prod.seller}
                      </div>

                      {/* Product Title (Not bold) */}
                      <h3
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 500,
                          color: '#111827',
                          margin: '0 0 5px 0',
                          lineHeight: 1.25,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={prod.name}
                      >
                        {prod.name}
                      </h3>

                      {/* Star Rating */}
                      <div style={{ marginBottom: '8px' }}>
                        {renderStars(prod.rating)}
                      </div>

                      {/* Bottom Row: Price + Strikethrough (Left) & Blue Cart Button (Right) */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          marginTop: 'auto',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: '15px',
                              fontWeight: 800,
                              color: '#111827',
                              lineHeight: 1.1,
                            }}
                          >
                            Rs. {prod.price.toLocaleString()}
                          </div>
                          {prod.comparePrice && (
                            <div
                              style={{
                                fontSize: '10.5px',
                                color: '#E12B38',
                                textDecoration: 'line-through',
                                marginTop: '2px',
                                fontWeight: 500,
                              }}
                            >
                              Rs. {prod.comparePrice.toLocaleString()}
                            </div>
                          )}
                        </div>

                        {/* Blue 32x32px Cart Button (Matches Image exactly) */}
                        <button
                          type="button"
                          onClick={(e) => handleAddToCart(prod, e)}
                          disabled={addingId === prod.id}
                          aria-label="Add to cart"
                          style={{
                            backgroundColor: '#0B4EA2',
                            color: '#FFFFFF',
                            border: 'none',
                            width: '32px',
                            height: '32px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            flexShrink: 0,
                            transition: 'background-color 0.15s ease',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#083B7B')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#0B4EA2')}
                        >
                          {addingId === prod.id ? (
                            <span style={{ fontSize: '11px' }}>…</span>
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="9" cy="21" r="1"></circle>
                              <circle cx="20" cy="21" r="1"></circle>
                              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 3. BOTTOM PAGINATION BAR (Matches Image exactly) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '32px',
                paddingTop: '20px',
                borderTop: '1px solid #EBE5DB',
                fontSize: '11.5px',
                color: '#64748B',
              }}
            >
              {/* Left Item Count */}
              <div>
                {totalItems === 0
                  ? 'Showing 0 items'
                  : `Showing ${(currentPage - 1) * itemsPerPage + 1}-${Math.min(currentPage * itemsPerPage, totalItems)} of ${totalItems} items`}
              </div>

              {/* Center Pagination Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    color: '#64748B',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    style={{
                      backgroundColor: currentPage === pageNum ? '#E12B38' : '#FFFFFF',
                      color: currentPage === pageNum ? '#FFFFFF' : '#475569',
                      border: currentPage === pageNum ? 'none' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      padding: '4px 9px',
                      fontSize: '11.5px',
                      fontWeight: currentPage === pageNum ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    color: '#64748B',
                    cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                  }}
                >
                  ›
                </button>
              </div>

              {/* Right: Items per page dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Items per page:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '11px',
                    color: '#1E293B',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value={16}>16</option>
                  <option value={32}>32</option>
                  <option value={64}>64</option>
                </select>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
