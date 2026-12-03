// ==============================================================================
// EVEREST PASAL - VENDOR PRODUCTS MANAGEMENT PAGE
// Exact pixel-perfect implementation of:
// 1. products-table-view.png (Table view with 5 KPI cards, multi-filters, bulk selection, 8 rows, pagination)
// 2. products-grid-view.png (Grid 4x2 view with cards, image, title, SKU, category, price, stock, status, sales)
// 3. products-quick-view-drawer.png (Slide-over drawer with 3 sales metrics, gallery, specs, description, actions)
// 4. products-delete-modal.png (Delete confirmation modal with warning banner on stock & pending orders)
// 5. products-empty-state.png (Empty state view with package icon, call to action, and guide link)
// Typography: Poppins font family
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { ApiClient } from '../../api/client.js';
import { useRouter } from '../../router/index.js';
import { Skeleton, SkeletonStatCards, SkeletonTable } from '../../components/Common/Skeleton.js';
import { uploadImageFile, exportToCsv } from '../../utils/documentExport.js';
import {
  UploadCloud,
  ImagePlus,
  Download,
  Upload,
  Search,
  Plus,
  MoreHorizontal,
  List,
  LayoutGrid,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Package,
  Tag,
} from 'lucide-react';

export interface VendorProduct {
  id: string;
  title: string;
  sku: string;
  category: string;
  price: number;
  sale_price?: number | null;
  original_price?: number | null;
  stock_units: number;
  stock_status: string;
  status: 'Published' | 'Pending review' | 'Draft' | 'Unpublished';
  approval_status: string;
  sales_count: number;
  revenue: number | string;
  brand: string;
  variants_count?: number;
  variants_label?: string;
  updated_at: string;
  image: string;
  images?: string[];
  isAuthenticNepal?: boolean;
  description?: string;
  total_sold?: number;
  last_30_days_sold?: number;
  pending_orders?: number;
}

export interface ProductMetrics {
  totalProducts: number;
  published: number;
  drafts: number;
  lowStock: number;
  pendingApproval: number;
}

const INITIAL_MOCK_PRODUCTS: VendorProduct[] = [
  {
    id: 'prd-001',
    title: 'Premium Basmati Rice',
    sku: 'EP-RICE-001',
    category: 'Groceries',
    price: 500,
    sale_price: 450,
    original_price: 500,
    stock_units: 124,
    stock_status: 'In stock',
    status: 'Published',
    approval_status: 'Approved',
    sales_count: 124,
    revenue: 'NPR 62K',
    brand: 'Himalayan Harvest',
    variants_label: '2 sizes (1kg, 5kg)',
    updated_at: 'Today, 10:32 AM',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
    ],
    description: 'Premium long-grain basmati rice sourced from the fertile plains of Nepal. Perfect for biryani, pulao, and everyday cooking.',
    total_sold: 124,
    last_30_days_sold: 42,
    pending_orders: 12,
  },
  {
    id: 'prd-002',
    title: 'Himalayan Organic Honey',
    sku: 'EP-HONEY-002',
    category: 'Food & Beverages',
    price: 850,
    stock_units: 45,
    stock_status: 'In stock',
    status: 'Published',
    approval_status: 'Approved',
    sales_count: 98,
    revenue: 'NPR 83.3K',
    brand: 'Annapurna Organics',
    variants_label: '500g Jar',
    updated_at: 'Today, 9:15 AM',
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80',
    ],
    description: 'Pure wildflower organic honey ethically gathered from high-altitude Himalayan beehives with natural enzymes and aroma.',
    total_sold: 98,
    last_30_days_sold: 34,
    pending_orders: 6,
  },
  {
    id: 'prd-003',
    title: 'Nepali Green Tea',
    sku: 'EP-TEA-003',
    category: 'Beverages',
    price: 280,
    original_price: 320,
    sale_price: 280,
    stock_units: 6,
    stock_status: 'Low stock',
    status: 'Published',
    approval_status: 'Approved',
    sales_count: 76,
    revenue: 'NPR 21.2K',
    brand: 'Ilam Tea Garden',
    variants_label: '250g Tin Canister',
    updated_at: 'Yesterday',
    image: '/images/hero_tea_coffee.jpg',
    images: [
      '/images/hero_tea_coffee.jpg',
    ],
    description: 'First flush organic orthodox green tea handpicked in the misty hills of Ilam. Rich in natural antioxidants.',
    total_sold: 76,
    last_30_days_sold: 22,
    pending_orders: 4,
  },
  {
    id: 'prd-004',
    title: 'Wireless Bluetooth Earbuds',
    sku: 'EP-ELEC-004',
    category: 'Electronics',
    price: 1500,
    stock_units: 54,
    stock_status: 'In stock',
    status: 'Published',
    approval_status: 'Approved',
    sales_count: 54,
    revenue: 'NPR 81K',
    brand: 'SoundCraft Nepal',
    variants_label: 'Matte Black',
    updated_at: 'Sep 14, 2026',
    image: '/images/cat_earbuds.jpg',
    images: [
      '/images/cat_earbuds.jpg',
    ],
    description: 'True wireless stereo earbuds with active environmental noise cancellation, IPX5 sweat resistance, and 28-hour playtime.',
    total_sold: 54,
    last_30_days_sold: 19,
    pending_orders: 8,
  },
  {
    id: 'prd-005',
    title: 'Cotton Kurta',
    sku: 'EP-CLOTH-005',
    category: 'Clothing',
    price: 700,
    stock_units: 32,
    stock_status: 'In stock',
    status: 'Pending review',
    approval_status: 'Pending',
    sales_count: 42,
    revenue: 'NPR 29.4K',
    brand: 'Kathmandu Weaves',
    variants_count: 3,
    variants_label: '3 variants (M, L, XL)',
    updated_at: 'Sep 13, 2026',
    image: '/images/cat_fashion.jpg',
    images: [
      '/images/cat_fashion.jpg',
    ],
    description: '100% breathable organic Nepali cotton hand-stitched everyday kurta featuring classic button collar and tailored cuffs.',
    total_sold: 42,
    last_30_days_sold: 15,
    pending_orders: 2,
  },
  {
    id: 'prd-006',
    title: 'Stainless Steel Water Bottle',
    sku: 'EP-HOME-006',
    category: 'Home & Kitchen',
    price: 450,
    stock_units: 0,
    stock_status: 'Out of stock',
    status: 'Published',
    approval_status: 'Approved',
    sales_count: 38,
    revenue: 'NPR 17.1K',
    brand: 'Everest Gear',
    variants_label: '750ml Vacuum Insulated',
    updated_at: 'Sep 12, 2026',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
    ],
    description: 'Double-walled vacuum insulated stainless steel canteen keeps beverages iced for 24 hours or steaming hot for 12 hours.',
    total_sold: 38,
    last_30_days_sold: 11,
    pending_orders: 0,
  },
  {
    id: 'prd-007',
    title: 'Organic Mustard Oil',
    sku: 'EP-OIL-007',
    category: 'Groceries',
    price: 350,
    stock_units: 89,
    stock_status: 'In stock',
    status: 'Draft',
    approval_status: 'Draft',
    sales_count: 0,
    revenue: 'NPR 0',
    brand: 'Terai Pure',
    variants_label: '1L Cold-Pressed Bottle',
    updated_at: 'Sep 11, 2026',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
    ],
    description: 'Traditional wood-pressed unfiltered yellow mustard seed oil cold-extracted without chemical preservatives.',
    total_sold: 0,
    last_30_days_sold: 0,
    pending_orders: 0,
  },
  {
    id: 'prd-008',
    title: 'Handmade Dhaka Topi',
    sku: 'EP-ACC-008',
    category: 'Accessories',
    price: 1200,
    stock_units: 15,
    stock_status: 'In stock',
    status: 'Unpublished',
    approval_status: 'Unpublished',
    sales_count: 28,
    revenue: 'NPR 33.6K',
    brand: 'Palpa Crafts',
    variants_label: 'Size: 58cm Traditional Weave',
    updated_at: 'Sep 10, 2026',
    image: '/images/product_dhaka_topi.jpg',
    images: [
      '/images/product_dhaka_topi.jpg',
    ],
    description: 'Authentic Palpali Dhaka fabric ceremonial cap handwoven on traditional wooden looms by master Nepali artisans.',
    total_sold: 28,
    last_30_days_sold: 8,
    pending_orders: 1,
  },
];

export const VendorProductsPage: React.FC = () => {
  const { navigate } = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Primary Data State
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [metrics, setMetrics] = useState<ProductMetrics>({
    totalProducts: 0,
    published: 0,
    drafts: 0,
    lowStock: 0,
    pendingApproval: 0,
  });

  // View States
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [showEmptyStateDemo, setShowEmptyStateDemo] = useState<boolean>(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedStock, setSelectedStock] = useState<string>('ALL');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [showMoreFilters, setShowMoreFilters] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalProductsCount, setTotalProductsCount] = useState<number>(0);

  // Dynamic Facets
  const DEFAULT_CATEGORIES = [
    'Electronics & Gadgets',
    'Authentic Nepali Handicrafts',
    'Groceries',
    'Food & Beverages',
    'Beverages',
    'Clothing',
    'Home & Kitchen',
    'Accessories',
  ];
  const [categoriesList, setCategoriesList] = useState<string[]>(DEFAULT_CATEGORIES);
  const [brandsList, setBrandsList] = useState<string[]>([]);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkModalType, setBulkModalType] = useState<'price' | 'category' | null>(null);
  const [bulkPriceValue, setBulkPriceValue] = useState<string>('');
  const [bulkCategoryValue, setBulkCategoryValue] = useState<string>('Groceries');

  // Modals & Drawers
  const [quickViewProduct, setQuickViewProduct] = useState<VendorProduct | null>(null);
  const [selectedDrawerImageIdx, setSelectedDrawerImageIdx] = useState<number>(0);
  const [deleteModalProduct, setDeleteModalProduct] = useState<VendorProduct | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<VendorProduct | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Add/Edit Form State
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    category: 'Groceries',
    brand: '',
    price: '',
    salePrice: '',
    stock: '',
    description: '',
    imageUrl: '',
    images: [] as string[],
    isAuthenticNepal: false,
    publish: true,
  });

  const productFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);

  const openCreateProductModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      sku: '',
      category: 'Groceries',
      brand: '',
      price: '',
      salePrice: '',
      stock: '',
      description: '',
      imageUrl: '',
      images: [],
      isAuthenticNepal: false,
      publish: true,
    });
    setIsAddModalOpen(true);
  };

  const openEditProductModal = (product: VendorProduct) => {
    const existingImages = Array.isArray(product.images) && product.images.length > 0
      ? product.images.filter(Boolean)
      : product.image
        ? [product.image]
        : [];
    setEditingProduct(product);
    setFormData({
      title: product.title || '',
      sku: product.sku || '',
      category: product.category || 'Groceries',
      brand: product.brand || '',
      price: String(product.price ?? ''),
      salePrice: product.sale_price ? String(product.sale_price) : '',
      stock: String(product.stock_units ?? 0),
      description: product.description || '',
      imageUrl: existingImages[0] || '',
      images: existingImages,
      isAuthenticNepal: Boolean(product.isAuthenticNepal),
      publish: product.status === 'Published',
    });
    setQuickViewProduct(null);
    setIsAddModalOpen(true);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      setIsUploadingImage(true);
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await uploadImageFile(file, { category: 'products' });
        if (res.url) {
          uploadedUrls.push(res.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setFormData((prev) => {
          const merged = [...prev.images, ...uploadedUrls];
          return {
            ...prev,
            images: merged,
            imageUrl: merged[0] || prev.imageUrl,
          };
        });
      }
    } catch (err: any) {
      alert(err?.message || 'Failed to upload product image(s)');
    } finally {
      setIsUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleExportProductsCsv = () => {
    if (!products.length) return;
    exportToCsv({
      filename: `Products_${new Date().toISOString().slice(0, 10)}.csv`,
      title: 'Everest Pasal - Merchant Product Catalog',
      headers: ['SKU', 'Product Title', 'Category', 'Price (NPR)', 'Sale Price (NPR)', 'Stock Units', 'Status', 'Sales Count'],
      rows: products.map((p) => [
        p.sku,
        p.title,
        p.category,
        String(p.price),
        String(p.sale_price || ''),
        String(p.stock_units),
        p.status,
        String(p.sales_count || 0),
      ]),
    });
  };

  // Fetch catalog categories once on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await ApiClient.get<any>('/api/v1/catalog/categories');
        const list = Array.isArray(res) ? res : Array.isArray(res?.categories) ? res.categories : [];
        const names = list
          .map((c: any) => c?.category_name || c?.name || c?.title)
          .filter((n: any): n is string => typeof n === 'string' && n.trim().length > 0);
        if (names.length > 0) {
          setCategoriesList((prev) => Array.from(new Set([...names, ...prev])));
        }
      } catch {
        // Keep defaults
      }
    };
    fetchCategories();
  }, []);

  const refreshProducts = async () => {
    try {
      const queryParams = new URLSearchParams({
        search: searchQuery,
        status: selectedStatus,
        category: selectedCategory,
        stock: selectedStock,
        brand: selectedBrand,
        sort: sortBy,
        page: String(currentPage),
        pageSize: String(pageSize),
      });
      if (minPrice.trim()) queryParams.set('minPrice', minPrice.trim());
      if (maxPrice.trim()) queryParams.set('maxPrice', maxPrice.trim());

      const res = await ApiClient.get<{
        metrics?: ProductMetrics;
        products?: VendorProduct[];
        facets?: { categories?: string[]; brands?: string[] };
        pagination?: { page: number; pageSize: number; total: number; totalPages: number };
      }>(`/api/v1/vendor/products?${queryParams.toString()}`);

      if (res && Array.isArray(res.products)) {
        setProducts(res.products);
      }
      if (res?.metrics) {
        setMetrics(res.metrics);
      }
      if (res?.facets?.categories?.length) {
        setCategoriesList((prev) => Array.from(new Set([...res.facets!.categories!, ...prev])));
      }
      if (res?.facets?.brands?.length) {
        setBrandsList(res.facets.brands);
      }
      if (res?.pagination) {
        setTotalPages(Math.max(1, res.pagination.totalPages || 1));
        setTotalProductsCount(res.pagination.total ?? 0);
      }
    } catch {
      setProducts(INITIAL_MOCK_PRODUCTS);
      setTotalPages(1);
      setTotalProductsCount(INITIAL_MOCK_PRODUCTS.length);
    } finally {
      setIsLoading(false);
    }
  };

  // Try fetching dynamic backend data if available, with graceful fallback
  useEffect(() => {
    refreshProducts();
  }, [searchQuery, selectedCategory, selectedStatus, selectedStock, selectedBrand, minPrice, maxPrice, sortBy, currentPage, pageSize]);

  const handleTogglePublish = async (product: VendorProduct) => {
    const nextPublish = product.status !== 'Published';
    try {
      await ApiClient.patch(`/api/v1/vendor/products/${product.id}`, { publish: nextPublish });
      await refreshProducts();
    } catch (err: any) {
      alert(err?.message || 'Failed to update product status');
    } finally {
      setOpenActionMenuId(null);
    }
  };

  const handleBulkStatus = async (publish: boolean) => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(selectedIds.map((id) => ApiClient.patch(`/api/v1/vendor/products/${id}`, { publish })));
      setSelectedIds([]);
      await refreshProducts();
    } catch (err: any) {
      alert(err?.message || 'Failed to update selected products');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(selectedIds.map((id) => ApiClient.delete(`/api/v1/vendor/products/${id}`)));
      setSelectedIds([]);
      await refreshProducts();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete selected products');
    }
  };

  const handleBulkUpdatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(bulkPriceValue);
    if (!numericPrice || numericPrice <= 0 || selectedIds.length === 0) return;
    try {
      await Promise.all(selectedIds.map((id) => ApiClient.patch(`/api/v1/vendor/products/${id}`, { price: numericPrice })));
      setBulkModalType(null);
      setBulkPriceValue('');
      setSelectedIds([]);
      await refreshProducts();
    } catch (err: any) {
      alert(err?.message || 'Failed to update price for selected products');
    }
  };

  const handleBulkChangeCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkCategoryValue || selectedIds.length === 0) return;
    try {
      await Promise.all(selectedIds.map((id) => ApiClient.patch(`/api/v1/vendor/products/${id}`, { category: bulkCategoryValue })));
      setBulkModalType(null);
      setSelectedIds([]);
      await refreshProducts();
    } catch (err: any) {
      alert(err?.message || 'Failed to update category for selected products');
    }
  };

  const handleDuplicateProduct = async (product: VendorProduct) => {
    try {
      await ApiClient.post('/api/v1/vendor/products', {
        title: `${product.title} (Copy)`,
        sku: `${product.sku}-COPY-${Date.now().toString().slice(-4)}`,
        category: product.category,
        brand: product.brand,
        price: product.price,
        salePrice: product.sale_price ?? undefined,
        stock: product.stock_units,
        description: product.description || '',
        imageUrl: product.image,
        images: product.images || [product.image],
        isAuthenticNepal: Boolean(product.isAuthenticNepal),
        publish: false,
      });
      setQuickViewProduct(null);
      await refreshProducts();
    } catch (err: any) {
      alert(err?.message || 'Failed to duplicate product');
    }
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        alert('CSV file must include a header row and at least one product row.');
        return;
      }
      const rows = lines.slice(1);
      let imported = 0;
      for (const line of rows) {
        const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        const title = cols[1] || cols[0];
        const price = Number(cols[3] || cols[2] || 0);
        if (!title || !price) continue;
        await ApiClient.post('/api/v1/vendor/products', {
          sku: cols[0] || undefined,
          title,
          category: cols[2] || 'Groceries',
          price,
          salePrice: cols[4] ? Number(cols[4]) : undefined,
          stock: cols[5] ? Number(cols[5]) : 10,
          publish: String(cols[6] || '').toLowerCase() === 'published',
        });
        imported += 1;
      }
      await refreshProducts();
      alert(`Imported ${imported} product(s) successfully.`);
    } catch (err: any) {
      alert(err?.message || 'Failed to import CSV products');
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  // Bulk Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredProducts.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  // Open Quick View Drawer
  const handleOpenQuickView = (product: VendorProduct) => {
    setQuickViewProduct(product);
    setSelectedDrawerImageIdx(0);
  };

  // Delete product action
  const handleConfirmDelete = async () => {
    if (!deleteModalProduct) return;
    try {
      await ApiClient.delete(`/api/v1/vendor/products/${deleteModalProduct.id}`);
    } catch {
      // Local state deletion fallback
    }
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== deleteModalProduct.id);
      setMetrics({
        totalProducts: next.length,
        published: next.filter((p) => p.status === 'Published').length,
        drafts: next.filter((p) => p.status === 'Draft').length,
        lowStock: next.filter((p) => p.stock_units > 0 && p.stock_units <= 10).length,
        pendingApproval: next.filter((p) => p.status === 'Pending review').length,
      });
      return next;
    });
    setSelectedIds((prev) => prev.filter((id) => id !== deleteModalProduct.id));
    if (quickViewProduct?.id === deleteModalProduct.id) {
      setQuickViewProduct(null);
    }
    setDeleteModalProduct(null);
  };

  // Add or Edit Product Form Submit
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price) {
      alert('Please fill in title and price.');
      return;
    }

    setIsSubmitting(true);
    const stockNum = formData.stock !== '' ? Number(formData.stock) : 10;
    const allImages = formData.images.length > 0
      ? formData.images
      : formData.imageUrl.trim()
        ? [formData.imageUrl.trim()]
        : ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80'];
    const primaryImage = allImages[0];

    if (editingProduct) {
      try {
        const updated = await ApiClient.put<any>(`/api/v1/vendor/products/${editingProduct.id}`, {
          title: formData.title,
          sku: formData.sku || editingProduct.sku,
          category: formData.category,
          brand: formData.brand,
          price: Number(formData.price),
          salePrice: formData.salePrice ? Number(formData.salePrice) : undefined,
          stock: stockNum,
          description: formData.description,
          imageUrl: primaryImage,
          images: allImages,
          isAuthenticNepal: formData.isAuthenticNepal,
          publish: formData.publish,
        });

        setProducts((prev) => {
          const next = prev.map((p) =>
            p.id === editingProduct.id
              ? {
                ...p,
                ...(updated || {}),
                title: formData.title,
                sku: formData.sku || p.sku,
                category: formData.category,
                brand: formData.brand || p.brand,
                price: Number(formData.price),
                sale_price: formData.salePrice ? Number(formData.salePrice) : null,
                stock_units: stockNum,
                stock_status: stockNum <= 0 ? 'Out of stock' : stockNum <= 10 ? 'Low stock' : 'In stock',
                status: formData.publish ? 'Published' : 'Draft',
                approval_status: formData.publish ? 'Approved' : 'Draft',
                image: primaryImage,
                images: allImages,
                isAuthenticNepal: formData.isAuthenticNepal,
                description: formData.description,
                updated_at: 'Just now',
              }
              : p
          );
          setMetrics({
            totalProducts: next.length,
            published: next.filter((p) => p.status === 'Published').length,
            drafts: next.filter((p) => p.status === 'Draft').length,
            lowStock: next.filter((p) => p.stock_units > 0 && p.stock_units <= 10).length,
            pendingApproval: next.filter((p) => p.status === 'Pending review').length,
          });
          return next;
        });
      } catch (err: any) {
        alert(err?.message || 'Failed to update product');
      } finally {
        setIsAddModalOpen(false);
        setEditingProduct(null);
        setIsSubmitting(false);
      }
      return;
    }

    const newProduct: VendorProduct = {
      id: `prd-${Date.now()}`,
      title: formData.title,
      sku: formData.sku || `EP-SKU-${Math.floor(100 + Math.random() * 900)}`,
      category: formData.category,
      price: Number(formData.price),
      sale_price: formData.salePrice ? Number(formData.salePrice) : null,
      stock_units: stockNum,
      stock_status: stockNum <= 0 ? 'Out of stock' : stockNum <= 10 ? 'Low stock' : 'In stock',
      status: formData.publish ? 'Published' : 'Draft',
      approval_status: formData.publish ? 'Approved' : 'Draft',
      sales_count: 0,
      revenue: 'NPR 0',
      brand: formData.brand || 'Everest Vendor',
      updated_at: 'Just now',
      image: primaryImage,
      images: allImages,
      isAuthenticNepal: formData.isAuthenticNepal,
      description: formData.description || 'Quality product listed on Everest Pasal.',
      total_sold: 0,
      last_30_days_sold: 0,
      pending_orders: 0,
    };

    try {
      const created = await ApiClient.post<any>('/api/v1/vendor/products', {
        title: formData.title,
        sku: newProduct.sku,
        category: formData.category,
        brand: formData.brand,
        price: Number(formData.price),
        salePrice: formData.salePrice ? Number(formData.salePrice) : undefined,
        stock: stockNum,
        description: formData.description,
        imageUrl: primaryImage,
        images: allImages,
        isAuthenticNepal: formData.isAuthenticNepal,
        publish: formData.publish,
      });
      if (created?.id) {
        newProduct.id = created.id;
      }
    } catch {
      // Local addition fallback
    }

    setProducts((prev) => {
      const next = [newProduct, ...prev];
      setMetrics({
        totalProducts: next.length,
        published: next.filter((p) => p.status === 'Published').length,
        drafts: next.filter((p) => p.status === 'Draft').length,
        lowStock: next.filter((p) => p.stock_units > 0 && p.stock_units <= 10).length,
        pendingApproval: next.filter((p) => p.status === 'Pending review').length,
      });
      return next;
    });
    setIsAddModalOpen(false);
    setEditingProduct(null);
    setIsSubmitting(false);
    setFormData({
      title: '',
      sku: '',
      category: 'Groceries',
      brand: '',
      price: '',
      salePrice: '',
      stock: '',
      description: '',
      imageUrl: '',
      images: [],
      isAuthenticNepal: false,
      publish: true,
    });
  };

  // Status Badge Renderer
  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('published')) {
      return (
        <span
          style={{
            backgroundColor: '#DCFCE7',
            color: '#16A34A',
            padding: '3px 10px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 600,
            display: 'inline-block',
          }}
        >
          Published
        </span>
      );
    }
    if (s.includes('pending')) {
      return (
        <span
          style={{
            backgroundColor: '#FEF3C7',
            color: '#D97706',
            padding: '3px 10px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 600,
            display: 'inline-block',
          }}
        >
          Pending review
        </span>
      );
    }
    if (s.includes('draft')) {
      return (
        <span
          style={{
            backgroundColor: '#F1F5F9',
            color: '#475569',
            padding: '3px 10px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 600,
            display: 'inline-block',
          }}
        >
          Draft
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#F1F5F9',
          color: '#475569',
          padding: '3px 10px',
          borderRadius: '12px',
          fontSize: '11px',
          fontWeight: 600,
          display: 'inline-block',
        }}
      >
        Unpublished
      </span>
    );
  };

  // Stock Dot Indicator
  const renderStockIndicator = (units: number) => {
    let dotColor = '#10B981'; // green
    let textColor = '#0F172A';

    if (units === 0) {
      dotColor = '#EF4444'; // red
      textColor = '#0F172A';
    } else if (units <= 10) {
      dotColor = '#F59E0B'; // amber/orange
      textColor = '#0F172A';
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: dotColor,
            flexShrink: 0,
          }}
        />
        <span style={{ fontWeight: 600, color: textColor, fontSize: '13px' }}>
          {units} units
        </span>
      </div>
    );
  };

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      if (!matchTitle && !matchSku && !matchCat) return false;
    }
    if (selectedCategory !== 'ALL' && p.category !== selectedCategory) {
      return false;
    }
    if (selectedStatus !== 'ALL') {
      if (selectedStatus === 'Published' && p.status !== 'Published') return false;
      if (selectedStatus === 'Pending review' && p.status !== 'Pending review') return false;
      if (selectedStatus === 'Draft' && p.status !== 'Draft') return false;
      if (selectedStatus === 'Unpublished' && p.status !== 'Unpublished') return false;
    }
    if (selectedStock === 'LOW' && (p.stock_units > 10 || p.stock_units === 0)) return false;
    if (selectedStock === 'OUT' && p.stock_units !== 0) return false;
    return true;
  });

  const isAllSelected = filteredProducts.length > 0 && selectedIds.length === filteredProducts.length;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Skeleton width="180px" height="28px" />
            <Skeleton width="280px" height="14px" style={{ marginTop: '6px' }} />
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Skeleton width="120px" height="38px" borderRadius="6px" />
            <Skeleton width="140px" height="38px" borderRadius="6px" />
          </div>
        </div>
        <SkeletonStatCards count={5} columns={5} />
        <SkeletonTable rows={8} columns={9} />
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        position: 'relative',
        fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: '#0F172A',
      }}
      onClick={() => openActionMenuId && setOpenActionMenuId(null)}
    >
      <input
        type="file"
        ref={csvInputRef}
        accept=".csv,text/csv"
        onChange={handleImportCsv}
        style={{ display: 'none' }}
      />

      {/* ========================================================================= */}
      {/* 1. TOP TITLE HEADER & ACTIONS */}
      {/* ========================================================================= */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#0F172A', margin: 0, letterSpacing: '-0.2px' }}>
            Products
          </h1>
          <p style={{ fontSize: '12.5px', color: '#64748B', margin: '2px 0 0 0' }}>
            Manage your catalog, pricing, inventory, and product listings.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              border: '1px solid #E2E8F0',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Import products
          </button>

          <button
            type="button"
            onClick={openCreateProductModal}
            style={{
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              border: '1px solid #EF4444',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Plus size={14} /> Add product
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TOP 5 KPI STAT CARDS (Compact Minimalist UI) */}
      {/* ========================================================================= */}
      {!showEmptyStateDemo && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '12px' }}>
          {/* Card 1: Total Products */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              padding: '12px 14px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.4px' }}>
              TOTAL PRODUCTS
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>
              {metrics.totalProducts}
            </div>
          </div>

          {/* Card 2: Published */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              padding: '12px 14px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.4px' }}>
                PUBLISHED
              </span>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#059669' }} />
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>
              {metrics.published}
            </div>
          </div>

          {/* Card 3: Drafts */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              padding: '12px 14px',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.4px' }}>
                DRAFTS
              </span>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#94A3B8' }} />
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>
              {metrics.drafts}
            </div>
          </div>

          {/* Card 4: Low Stock */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              padding: '12px 14px',
              border: '1px solid #FECACA',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#DC2626', letterSpacing: '0.4px' }}>
                LOW STOCK
              </span>
              <AlertTriangle size={14} color="#DC2626" />
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>
              {metrics.lowStock}
            </div>
          </div>

          {/* Card 5: Pending Approval */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              padding: '12px 14px',
              border: '1px solid #FDBA74',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.4px' }}>
                PENDING APPROVAL
              </span>
              <Clock size={14} color="#D97706" />
            </div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>
              {metrics.pendingApproval}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. SEARCH & FILTER TOOLBAR + VIEW SWITCHER */}
      {/* ========================================================================= */}
      {!showEmptyStateDemo && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px', flexWrap: 'wrap' }}>
              {/* Search Input Box */}
              <div style={{ position: 'relative', minWidth: '240px', flex: '0 1 280px' }}>
                <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Search products by name, SKU..."
                  value={searchQuery}
                  onChange={(e) => {
                    setCurrentPage(1);
                    setSearchQuery(e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 12px 7px 34px',
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12px',
                    outline: 'none',
                    color: '#0F172A',
                  }}
                />
              </div>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setCurrentPage(1);
                  setSelectedCategory(e.target.value);
                }}
                style={{
                  padding: '7px 12px',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="ALL">Category</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setCurrentPage(1);
                  setSelectedStatus(e.target.value);
                }}
                style={{
                  padding: '7px 12px',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="ALL">Status</option>
                <option value="Published">Published</option>
                <option value="Pending review">Pending review</option>
                <option value="Draft">Draft</option>
                <option value="Unpublished">Unpublished</option>
              </select>

              {/* Stock Filter */}
              <select
                value={selectedStock}
                onChange={(e) => {
                  setCurrentPage(1);
                  setSelectedStock(e.target.value);
                }}
                style={{
                  padding: '7px 12px',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="ALL">Stock</option>
                <option value="LOW_STOCK">Low Stock (≤10)</option>
                <option value="OUT_OF_STOCK">Out of Stock (0)</option>
                <option value="IN_STOCK">In Stock</option>
              </select>

              {/* Brand Filter */}
              <select
                value={selectedBrand}
                onChange={(e) => {
                  setCurrentPage(1);
                  setSelectedBrand(e.target.value);
                }}
                style={{
                  padding: '7px 12px',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="ALL">Brand</option>
                {brandsList.map((brand) => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowMoreFilters((prev) => !prev)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '20px',
                  border: showMoreFilters ? '1px solid #0B4EA2' : '1px solid #E2E8F0',
                  backgroundColor: showMoreFilters ? '#EFF6FF' : '#FFFFFF',
                  fontSize: '12px',
                  color: showMoreFilters ? '#0B4EA2' : '#475569',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Price range
              </button>

              <button
                type="button"
                onClick={() => setShowMoreFilters((prev) => !prev)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#475569',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                + More filters
              </button>
            </div>

            {/* Right Sort & View Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select
                value={sortBy}
                onChange={(e) => {
                  setCurrentPage(1);
                  setSortBy(e.target.value);
                }}
                style={{
                  padding: '7px 10px',
                  borderRadius: '5px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '12px',
                  color: '#0F172A',
                  fontWeight: 500,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="newest">Sort: Recently added</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="sales_desc">Top Selling</option>
                <option value="stock_asc">Lowest Stock</option>
              </select>

              {/* View Mode Switcher: Table vs Grid */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: viewMode === 'table' ? '#0B4EA2' : '#FFFFFF',
                    color: viewMode === 'table' ? '#FFFFFF' : '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  title="Table View"
                >
                  <List size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '5px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: viewMode === 'grid' ? '#0B4EA2' : '#FFFFFF',
                    color: viewMode === 'grid' ? '#FFFFFF' : '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  title="Grid View"
                >
                  <LayoutGrid size={15} />
                </button>
              </div>
            </div>
          </div>

          {showMoreFilters && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Price (NPR):</span>
              <input
                type="number"
                placeholder="Min price"
                value={minPrice}
                onChange={(e) => {
                  setCurrentPage(1);
                  setMinPrice(e.target.value);
                }}
                style={{ width: '110px', padding: '5px 8px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px', outline: 'none' }}
              />
              <span style={{ fontSize: '12px', color: '#94A3B8' }}>to</span>
              <input
                type="number"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => {
                  setCurrentPage(1);
                  setMaxPrice(e.target.value);
                }}
                style={{ width: '110px', padding: '5px 8px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px', outline: 'none' }}
              />
              {(minPrice || maxPrice || selectedBrand !== 'ALL' || selectedCategory !== 'ALL' || selectedStatus !== 'ALL' || selectedStock !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('ALL');
                    setSelectedStatus('ALL');
                    setSelectedStock('ALL');
                    setSelectedBrand('ALL');
                    setMinPrice('');
                    setMaxPrice('');
                    setCurrentPage(1);
                  }}
                  style={{
                    marginLeft: 'auto',
                    background: 'none',
                    border: 'none',
                    fontSize: '12px',
                    color: '#0B4EA2',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Reset all filters
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. BULK ACTION TOOLBAR (When items are selected) */}
      {/* ========================================================================= */}
      {!showEmptyStateDemo && selectedIds.length > 0 && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #0B4EA2',
            borderRadius: '6px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAll}
              style={{ accentColor: '#0B4EA2', cursor: 'pointer', width: '15px', height: '15px' }}
            />
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#0B4EA2' }}>
              {selectedIds.length} products selected
            </span>
            <span
              onClick={handleClearSelection}
              style={{ fontSize: '12px', color: '#0B4EA2', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Clear selection
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => handleBulkStatus(true)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '6px 12px',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#0F172A',
                cursor: 'pointer',
              }}
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus(false)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '6px 12px',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#0F172A',
                cursor: 'pointer',
              }}
            >
              Unpublish
            </button>
            <button
              type="button"
              onClick={() => {
                setBulkPriceValue('');
                setBulkModalType('price');
              }}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '6px 12px',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#0F172A',
                cursor: 'pointer',
              }}
            >
              Update price
            </button>
            <button
              type="button"
              onClick={() => {
                setBulkCategoryValue(categoriesList[0] || 'Groceries');
                setBulkModalType('category');
              }}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '6px 12px',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#0F172A',
                cursor: 'pointer',
              }}
            >
              Change category
            </button>
            <button
              type="button"
              onClick={handleExportProductsCsv}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '6px 12px',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#0F172A',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Download size={13} /> Export
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #DC2626',
                color: '#DC2626',
                padding: '6px 12px',
                borderRadius: '5px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MAIN VIEW AREA (Empty State vs Table View vs Grid View) */}
      {/* ========================================================================= */}
      {showEmptyStateDemo || filteredProducts.length === 0 ? (
        /* Empty State Card (matches media_1794159242271_cabce82b.png) */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '90px 24px',
            border: '1px solid #ECECEC',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '480px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
          }}
        >
          {/* Light Pink Circle with Red 3D Package Plus Icon */}
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: '#FFF1F2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
              <circle cx="18" cy="18" r="4" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2" />
              <path d="M18 16v4" stroke="#E11D48" strokeWidth="2" />
              <path d="M16 18h4" stroke="#E11D48" strokeWidth="2" />
            </svg>
          </div>

          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0' }}>
            Start building your catalog
          </h2>

          <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '440px', lineHeight: '1.5', margin: '0 0 24px 0' }}>
            Add your first product to start selling on Everest Pasal.
            <br />
            You can add products individually or import them in bulk.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              onClick={() => setIsAddModalOpen(true)}
              style={{
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 22px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(225, 29, 72, 0.25)',
              }}
            >
              + Add product
            </button>
            <button
              onClick={() => alert('Import CSV product catalog')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                border: '1px solid #E2E8F0',
                padding: '10px 22px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Import products
            </button>
          </div>

          <div style={{ marginTop: '24px' }}>
            <span
              onClick={() => alert('Opening product listing guidelines')}
              style={{
                fontSize: '13px',
                color: '#E11D48',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'none',
              }}
            >
              Need help? View our product listing guide →
            </span>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #E2E8F0', overflow: 'visible' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.4px', textAlign: 'left', backgroundColor: '#F8FAFC' }}>
                  <th style={{ padding: '10px 14px', width: '36px' }}>
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                      style={{ accentColor: '#0B4EA2', cursor: 'pointer', width: '15px', height: '15px' }}
                    />
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Product</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>SKU</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Category</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Price</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Stock</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Sales</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Updated</th>
                  <th style={{ padding: '10px 14px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const isChecked = selectedIds.includes(p.id);
                  const isMenuOpen = openActionMenuId === p.id;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => handleOpenQuickView(p)}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: isChecked ? '#F8FAFC' : '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      <td style={{ padding: '10px 14px' }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleToggleSelect(p.id, e as any)}
                          style={{ accentColor: '#0B4EA2', cursor: 'pointer', width: '15px', height: '15px' }}
                        />
                      </td>

                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={p.image}
                            alt={p.title}
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '4px',
                              objectFit: 'cover',
                              border: '1px solid #E2E8F0',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '13px', lineHeight: '1.3', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '220px' }} title={p.title}>
                              {p.title}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px' }}>
                              {p.brand || p.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '10px 12px', color: '#475569', fontSize: '12px' }}>
                        {p.sku}
                      </td>

                      <td style={{ padding: '10px 12px', color: '#334155', fontSize: '12px' }}>
                        {p.category}
                      </td>

                      <td style={{ padding: '10px 12px' }}>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>
                          NPR {p.price.toLocaleString()}
                        </div>
                        {p.original_price && p.original_price !== p.price && (
                          <div style={{ fontSize: '11px', color: '#94A3B8', textDecoration: 'line-through' }}>
                            NPR {p.original_price.toLocaleString()}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '10px 12px' }}>
                        {renderStockIndicator(p.stock_units)}
                      </td>

                      <td style={{ padding: '10px 12px' }}>
                        {renderStatusBadge(p.status)}
                      </td>

                      <td style={{ padding: '10px 12px', color: '#475569', fontSize: '12px' }}>
                        {p.sales_count > 0 ? `${p.sales_count} sold` : '—'}
                      </td>

                      <td style={{ padding: '10px 12px', color: '#64748B', fontSize: '12px' }}>
                        {p.updated_at}
                      </td>

                      <td style={{ padding: '10px 14px', textAlign: 'right', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setOpenActionMenuId(isMenuOpen ? null : p.id)}
                          style={{
                            background: 'none',
                            border: '1px solid transparent',
                            borderRadius: '4px',
                            color: '#64748B',
                            cursor: 'pointer',
                            padding: '4px 6px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          title="Actions"
                        >
                          <MoreHorizontal size={16} />
                        </button>

                        {isMenuOpen && (
                          <div
                            style={{
                              position: 'absolute',
                              right: '14px',
                              top: '38px',
                              zIndex: 50,
                              width: '160px',
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              borderRadius: '6px',
                              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                              padding: '4px',
                              textAlign: 'left',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                handleOpenQuickView(p);
                              }}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                border: 'none',
                                background: 'none',
                                fontSize: '12px',
                                color: '#334155',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                borderRadius: '4px',
                              }}
                            >
                              <Eye size={13} /> View details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                openEditProductModal(p);
                              }}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                border: 'none',
                                background: 'none',
                                fontSize: '12px',
                                color: '#334155',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                borderRadius: '4px',
                              }}
                            >
                              <Edit2 size={13} /> Edit product
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(p)}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                border: 'none',
                                background: 'none',
                                fontSize: '12px',
                                color: '#0B4EA2',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                borderRadius: '4px',
                              }}
                            >
                              <Copy size={13} /> {p.status === 'Published' ? 'Move to Draft' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionMenuId(null);
                                setDeleteModalProduct(p);
                              }}
                              style={{
                                width: '100%',
                                padding: '7px 10px',
                                border: 'none',
                                background: 'none',
                                fontSize: '12px',
                                color: '#DC2626',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                borderRadius: '4px',
                              }}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))', gap: '16px', alignItems: 'stretch' }}>
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => handleOpenQuickView(p)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                cursor: 'pointer',
              }}
            >
              <div style={{ height: '175px', width: '100%', position: 'relative', overflow: 'hidden', backgroundColor: '#F8FAFC' }}>
                <img
                  src={p.image}
                  alt={p.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>

              <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3
                  title={p.title}
                  style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#0F172A',
                    margin: '0 0 6px 0',
                    lineHeight: '1.3',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {p.title}
                </h3>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
                    {p.sku}
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#475569',
                      backgroundColor: '#F8FAFC',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      border: '1px solid #E2E8F0',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '120px',
                      flexShrink: 0,
                    }}
                  >
                    {p.category}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A' }}>
                      NPR {p.price.toLocaleString()}
                    </span>
                    {p.original_price && p.original_price !== p.price && (
                      <span style={{ fontSize: '11.5px', color: '#94A3B8', textDecoration: 'line-through' }}>
                        NPR {p.original_price.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: p.stock_units === 0 ? '#DC2626' : p.stock_units <= 10 ? '#D97706' : '#059669',
                      }}
                    />
                    <span style={{ fontWeight: 500, color: '#334155', fontSize: '12.5px' }}>
                      {p.stock_units} units
                    </span>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #E2E8F0', marginBottom: '10px' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  {p.status === 'Published' ? (
                    <span style={{ color: '#059669', fontWeight: 600, fontSize: '12.5px' }}>Published</span>
                  ) : (
                    renderStatusBadge(p.status)
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>
                      {p.sales_count > 0 ? `${p.sales_count} sold` : '—'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenQuickView(p);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '2px',
                        color: '#64748B',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      title="Product Details"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. PAGINATION FOOTER */}
      {/* ========================================================================= */}
      {!showEmptyStateDemo && filteredProducts.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '12px', color: '#64748B' }}>
            Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, totalProductsCount || filteredProducts.length)} of {totalProductsCount || metrics.totalProducts} products
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '5px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: currentPage === 1 ? '#CBD5E1' : '#64748B',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .slice(Math.max(0, currentPage - 3), Math.max(5, currentPage + 2))
              .map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    minWidth: '30px',
                    height: '30px',
                    padding: '0 8px',
                    borderRadius: '5px',
                    border: pageNum === currentPage ? '1px solid #DC2626' : '1px solid #E2E8F0',
                    backgroundColor: pageNum === currentPage ? '#DC2626' : '#FFFFFF',
                    color: pageNum === currentPage ? '#FFFFFF' : '#475569',
                    fontWeight: pageNum === currentPage ? 600 : 500,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {pageNum}
                </button>
              ))}
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '5px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: currentPage >= totalPages ? '#CBD5E1' : '#64748B',
                cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
            <span>Items per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setCurrentPage(1);
                setPageSize(Number(e.target.value));
              }}
              style={{
                padding: '4px 8px',
                borderRadius: '5px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                color: '#0F172A',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. PRODUCT QUICK VIEW DRAWER (matches media_1794159242270_9779ba63.png) */}
      {/* ========================================================================= */}
      {quickViewProduct && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            display: 'flex',
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
          }}
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            style={{
              width: '400px',
              maxWidth: '92vw',
              height: '100%',
              backgroundColor: '#FFFFFF',
              boxShadow: '-4px 0 24px rgba(0,0,0,0.14)',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Top Header: Badge + Close Icon */}
            <div style={{ padding: '20px 24px 12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {renderStatusBadge(quickViewProduct.status)}
              <button
                onClick={() => setQuickViewProduct(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#F1F5F9',
                  color: '#64748B',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✕
              </button>
            </div>

            {/* Product Title & SKU */}
            <div style={{ padding: '0 24px 16px 24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                {quickViewProduct.title}
              </h2>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                SKU: {quickViewProduct.sku}
              </div>
            </div>

            {/* SALES PERFORMANCE Section */}
            <div style={{ padding: '0 24px 16px 24px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', marginBottom: '8px' }}>
                SALES PERFORMANCE
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                <div style={{ backgroundColor: '#F8FAFC', borderRadius: '6px', padding: '10px 12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Total Sold</div>
                  <div style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', marginTop: '3px' }}>
                    {quickViewProduct.total_sold ?? quickViewProduct.sales_count ?? 0}
                  </div>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', borderRadius: '6px', padding: '10px 12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Revenue</div>
                  <div style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', marginTop: '3px' }}>
                    {typeof quickViewProduct.revenue === 'number'
                      ? `NPR ${quickViewProduct.revenue.toLocaleString()}`
                      : quickViewProduct.revenue || 'NPR 0'}
                  </div>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', borderRadius: '6px', padding: '10px 12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Last 30 Days</div>
                  <div style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', marginTop: '3px' }}>
                    {quickViewProduct.last_30_days_sold ?? 0}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Image + Gallery Thumbnails */}
            <div style={{ padding: '0 24px 18px 24px' }}>
              <div style={{ height: '190px', width: '100%', borderRadius: '6px', overflow: 'hidden', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', marginBottom: '8px' }}>
                <img
                  src={
                    quickViewProduct.images && quickViewProduct.images[selectedDrawerImageIdx]
                      ? quickViewProduct.images[selectedDrawerImageIdx]
                      : quickViewProduct.image
                  }
                  alt={quickViewProduct.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {quickViewProduct.images && quickViewProduct.images.length > 0 && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  {quickViewProduct.images.map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedDrawerImageIdx(idx)}
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '5px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: idx === selectedDrawerImageIdx ? '2px solid #0B4EA2' : '1px solid #E2E8F0',
                      }}
                    >
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Key-Value Specifications */}
            <div style={{ padding: '0 24px 20px 24px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Category</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{quickViewProduct.category}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Brand</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{quickViewProduct.brand}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Price</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>NPR {quickViewProduct.price.toLocaleString()}</span>
              </div>
              {quickViewProduct.sale_price && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Sale price</span>
                  <div>
                    <span style={{ color: '#94A3B8', textDecoration: 'line-through', fontSize: '12px', marginRight: '8px' }}>
                      NPR {quickViewProduct.price.toLocaleString()}
                    </span>
                    <span style={{ fontWeight: 800, color: '#0F172A' }}>
                      NPR {quickViewProduct.sale_price.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Stock</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>
                    {quickViewProduct.stock_units} units ({quickViewProduct.stock_status})
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Variants</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>
                  {quickViewProduct.variants_label || 'Single SKU'}
                </span>
              </div>
            </div>

            {/* DESCRIPTION Section */}
            <div style={{ padding: '0 24px 20px 24px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#64748B', marginBottom: '6px' }}>
                DESCRIPTION
              </div>
              <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', margin: 0 }}>
                {quickViewProduct.description || 'No product description provided.'}
              </p>
              <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '14px' }}>
                Last updated: {quickViewProduct.updated_at}
              </div>
            </div>

            {/* Sticky Bottom Drawer Actions */}
            <div
              style={{
                marginTop: 'auto',
                padding: '20px 24px',
                borderTop: '1px solid #ECECEC',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                backgroundColor: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => openEditProductModal(quickViewProduct)}
                  style={{
                    flex: 1,
                    backgroundColor: '#DC2626',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '9px 12px',
                    borderRadius: '5px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Edit product
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/product/${quickViewProduct.id}`)}
                  style={{
                    flex: 1,
                    backgroundColor: '#FFFFFF',
                    color: '#0B4EA2',
                    border: '1px solid #BFDBFE',
                    padding: '9px 12px',
                    borderRadius: '5px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <ExternalLink size={13} /> View in store
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleDuplicateProduct(quickViewProduct)}
                style={{
                  width: '100%',
                  backgroundColor: '#FFFBEB',
                  color: '#B45309',
                  border: '1px solid #FDE68A',
                  padding: '8px 12px',
                  borderRadius: '5px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Duplicate product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. PRODUCT DELETE CONFIRMATION MODAL (matches media_1794159242244_f29824fe.png) */}
      {/* ========================================================================= */}
      {deleteModalProduct && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
          }}
          onClick={() => setDeleteModalProduct(null)}
        >
          <div
            style={{
              width: '460px',
              maxWidth: '92vw',
              backgroundColor: '#FFFFFF',
              borderRadius: '7px',
              border: '1px solid #E2E8F0',
              padding: '22px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close Icon */}
            <button
              type="button"
              onClick={() => setDeleteModalProduct(null)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: 'none',
                border: 'none',
                color: '#64748B',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={18} />
            </button>

            {/* Red Circle with Trash Icon */}
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#FEE2E2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 10px 0' }}>
              Delete product?
            </h3>

            <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', margin: '0 0 18px 0' }}>
              Are you sure you want to delete <strong style={{ color: '#0F172A' }}>"{deleteModalProduct.title}"</strong>? This action cannot be undone. The product will be removed from your catalog and will no longer be visible to customers.
            </p>

            {/* Warning Alert Box */}
            <div
              style={{
                backgroundColor: '#FFF1F2',
                borderRadius: '8px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '12.5px',
                color: '#DC2626',
                marginBottom: '4px',
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span style={{ fontWeight: 500 }}>
                This product has {deleteModalProduct.stock_units} units in stock and {deleteModalProduct.pending_orders ?? 0} pending orders.
              </span>
            </div>

            {/* Horizontal line divider */}
            <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '22px -24px 18px -24px' }} />

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                onClick={() => setDeleteModalProduct(null)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  border: '1px solid #E2E8F0',
                  padding: '9px 20px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                style={{
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '9px 20px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: "'Poppins', sans-serif",
                  boxShadow: '0 2px 6px rgba(220, 38, 38, 0.2)',
                }}
              >
                Delete product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. ADD PRODUCT MODAL */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
          }}
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            style={{
              width: '740px',
              maxWidth: '94vw',
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '18px 22px 14px 22px', borderBottom: '1px solid #E2E8F0' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                  {editingProduct ? 'Edit product' : 'Add product'}
                </h2>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '3px 0 0 0' }}>
                  {editingProduct
                    ? 'Update catalog details, pricing, stock levels, and storefront visibility.'
                    : 'Create a new product listing with pricing, inventory, and product images.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setIsAddModalOpen(false); setEditingProduct(null); }}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '18px', alignItems: 'start' }}>
                {/* LEFT COLUMN: Basic Information & Description */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                    <Package size={14} color="#0B4EA2" />
                    <span>Product details</span>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Organic Mustard Oil 1L"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        SKU Code
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. EP-OIL-009"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Brand
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Himalayan Harvest"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', backgroundColor: '#FFFFFF', outline: 'none', color: '#0F172A' }}
                    >
                      {categoriesList.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Description
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Describe product features, materials, weight, or usage..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A', resize: 'vertical' }}
                    />
                  </div>
                </div>

                {/* RIGHT COLUMN: Pricing, Inventory & Media */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                    <Tag size={14} color="#0B4EA2" />
                    <span>Pricing & inventory</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Price (NPR) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="500"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Sale Price (NPR)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="Optional"
                        value={formData.salePrice}
                        onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="100"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none', color: '#0F172A' }}
                    />
                  </div>

                  {/* Product Images */}
                  <div>
                    <input
                      type="file"
                      multiple
                      ref={productFileInputRef}
                      onChange={handleProductImageUpload}
                      accept="image/png,image/jpeg,image/webp"
                      style={{ display: 'none' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155' }}>
                        Product Images ({formData.images.length})
                      </label>
                      <button
                        type="button"
                        onClick={() => productFileInputRef.current?.click()}
                        disabled={isUploadingImage}
                        style={{
                          backgroundColor: '#EFF6FF',
                          color: '#0B4EA2',
                          border: '1px solid #BFDBFE',
                          borderRadius: '5px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <ImagePlus size={12} /> {isUploadingImage ? 'Uploading...' : 'Upload Images'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="url"
                        placeholder="Paste image URL..."
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        style={{ flex: 1, minWidth: 0, boxSizing: 'border-box', padding: '7px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '12px', outline: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const url = formData.imageUrl.trim();
                          if (!url) return;
                          setFormData((prev) => ({
                            ...prev,
                            images: prev.images.includes(url) ? prev.images : [...prev.images, url],
                            imageUrl: '',
                          }));
                        }}
                        style={{
                          backgroundColor: '#F8FAFC',
                          color: '#0F172A',
                          border: '1px solid #E2E8F0',
                          borderRadius: '6px',
                          padding: '0 12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        Add URL
                      </button>
                    </div>

                    {formData.images.length > 0 && (
                      <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {formData.images.map((imgUrl, idx) => (
                          <div key={`${imgUrl}-${idx}`} style={{ position: 'relative', width: '48px', height: '48px' }}>
                            <img
                              src={imgUrl}
                              alt={`Product preview ${idx + 1}`}
                              style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '5px', border: idx === 0 ? '2px solid #EF4444' : '1px solid #E2E8F0' }}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  images: prev.images.filter((_, i) => i !== idx),
                                }))
                              }
                              title="Remove image"
                              style={{
                                position: 'absolute',
                                top: '-5px',
                                right: '-5px',
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                backgroundColor: '#EF4444',
                                color: '#FFFFFF',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: 0,
                              }}
                            >
                              <X size={10} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Listing Options */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
                    <label htmlFor="authenticNepalCheck" style={{ fontSize: '12px', color: '#1E293B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                      <input
                        type="checkbox"
                        id="authenticNepalCheck"
                        checked={formData.isAuthenticNepal}
                        onChange={(e) => setFormData({ ...formData, isAuthenticNepal: e.target.checked })}
                        style={{ accentColor: '#DC143C', cursor: 'pointer' }}
                      />
                      <svg width="11" height="13" viewBox="0 0 12 14" fill="none" aria-hidden="true">
                        <path d="M1 1H11L6 6.5H10.5L1 13V1Z" fill="#DC143C" stroke="#003893" strokeWidth="1.2" strokeLinejoin="round" />
                      </svg>
                      <span>Authentic Nepali Product badge</span>
                    </label>

                    <label htmlFor="publishCheck" style={{ fontSize: '12px', color: '#1E293B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                      <input
                        type="checkbox"
                        id="publishCheck"
                        checked={formData.publish}
                        onChange={(e) => setFormData({ ...formData, publish: e.target.checked })}
                        style={{ accentColor: '#EF4444', cursor: 'pointer' }}
                      />
                      <span>Publish to storefront immediately</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Listing Summary Strip */}
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                  gap: '10px',
                }}
              >
                <div>
                  <div style={{ fontSize: '10.5px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Category</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {formData.category || 'General'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Listing Price</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                    {formData.price ? `NPR ${Number(formData.price).toLocaleString()}` : '—'}
                    {formData.salePrice ? ` (Sale: NPR ${Number(formData.salePrice).toLocaleString()})` : ''}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Inventory</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>
                    {formData.stock !== '' ? `${formData.stock} units` : '10 units'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>Visibility</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: formData.publish ? '#059669' : '#64748B', marginTop: '2px' }}>
                    {formData.publish ? 'Published' : 'Draft'}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #E2E8F0', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                  {formData.publish ? 'Product will be live on the storefront after saving.' : 'Product will be saved as a draft.'}
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => { setIsAddModalOpen(false); setEditingProduct(null); }}
                    style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '8px 16px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', color: '#334155' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{ backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none', padding: '8px 18px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {isSubmitting ? 'Saving...' : editingProduct ? 'Save product' : 'Add product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 10. BULK UPDATE PRICE / CATEGORY MODAL */}
      {/* ========================================================================= */}
      {bulkModalType && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
          }}
          onClick={() => setBulkModalType(null)}
        >
          <div
            style={{
              width: '400px',
              maxWidth: '92vw',
              backgroundColor: '#FFFFFF',
              borderRadius: '7px',
              border: '1px solid #E2E8F0',
              padding: '20px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                {bulkModalType === 'price' ? 'Bulk Update Price' : 'Bulk Change Category'}
              </h3>
              <button
                type="button"
                onClick={() => setBulkModalType(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 14px 0' }}>
              Applying to {selectedIds.length} selected product(s).
            </p>
            <form onSubmit={bulkModalType === 'price' ? handleBulkUpdatePrice : handleBulkChangeCategory} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {bulkModalType === 'price' ? (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    New Price (NPR) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 550"
                    value={bulkPriceValue}
                    onChange={(e) => setBulkPriceValue(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '13px', outline: 'none' }}
                  />
                </div>
              ) : (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Target Category *
                  </label>
                  <select
                    value={bulkCategoryValue}
                    onChange={(e) => setBulkCategoryValue(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '13px', backgroundColor: '#FFFFFF', outline: 'none' }}
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setBulkModalType(null)}
                  style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '7px 14px', borderRadius: '5px', fontSize: '12.5px', fontWeight: 500, cursor: 'pointer', color: '#334155' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', padding: '7px 14px', borderRadius: '5px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Apply to {selectedIds.length} products
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
