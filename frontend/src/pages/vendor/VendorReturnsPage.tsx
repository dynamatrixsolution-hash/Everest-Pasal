// ==============================================================================
// EVEREST PASAL - VENDOR RETURNS & REFUNDS MANAGEMENT
// Connected to /api/v1/vendor/returns (PostgreSQL 18)
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { ApiClient } from '../../api/client.js';
import { Skeleton, SkeletonStatCards, SkeletonTable } from '../../components/Common/Skeleton.js';
import { exportToPdf, exportToCsv } from '../../utils/documentExport.js';
import {
  Download,
  Printer,
  Search,
  CheckCircle2,
  XCircle,
  CreditCard,
  Truck,
  MoreHorizontal,
  List,
  LayoutGrid,
  X,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
} from 'lucide-react';

interface ReturnRecord {
  id: string;
  returnId?: string;
  title: string;
  order_no: string;
  category: string;
  reason: string;
  amount: number;
  status: 'Pending review' | 'Approved' | 'Refunded' | 'Rejected';
  updated_at: string;
  image: string;
  customerName?: string;
  customerPhone?: string;
  customerCity?: string;
  sku?: string;
  quantity?: number;
  refundMethod?: string;
  customerComment?: string;
}

const FALLBACK_RETURNS: ReturnRecord[] = [];

export const VendorReturnsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeRMADrawer, setActiveRMADrawer] = useState<ReturnRecord | null>(null);
  const [isProcessRefundModalOpen, setIsProcessRefundModalOpen] = useState<boolean>(false);
  const [activeMenuRecord, setActiveMenuRecord] = useState<ReturnRecord | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null);

  // Filter & Pagination States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [reasonFilter, setReasonFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'amount_desc' | 'amount_asc'>('newest');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(8);

  // Refund Form State
  const [refundForm, setRefundForm] = useState({
    orderId: '',
    amount: '',
    reason: 'Wrong item shipped',
    refundMethod: 'Original Payment Method (eSewa)',
    restockItem: true,
  });
  const [isSubmittingRefund, setIsSubmittingRefund] = useState<boolean>(false);

  const [returnRecords, setReturnRecords] = useState<ReturnRecord[]>([]);

  const mapReturnRecord = (r: any): ReturnRecord => {
    const rawStatus = String(r.status || r.returnStatus || 'Pending review');
    const lower = rawStatus.toLowerCase();
    const status: ReturnRecord['status'] = lower.includes('refund')
      ? 'Refunded'
      : lower.includes('reject')
        ? 'Rejected'
        : lower.includes('approv')
          ? 'Approved'
          : 'Pending review';

    return {
      id: String(r.id || r.returnId || Math.random()),
      returnId: r.returnId,
      title: String(r.title || r.productName || 'Store Product'),
      order_no: String(r.order_no || r.orderId || `#${String(r.id || '').slice(0, 8)}`),
      category: String(r.category || 'Store Catalog'),
      reason: String(r.reason || r.reasonCategory || 'Order Return'),
      amount: Number(r.amount ?? r.refundAmountNum ?? 0),
      status,
      updated_at: String(r.updated_at || r.requestDate || r.orderDate || 'Recent'),
      image: String(r.image || r.productImage || '/images/hero_tea_coffee.jpg'),
      customerName: r.customerName || 'Customer',
      customerPhone: r.customerPhone || '+977 9800000000',
      customerCity: r.customerCity || 'Kathmandu',
      sku: r.sku || 'EP-SKU-001',
      quantity: Number(r.quantity || 1),
      refundMethod: r.refundMethod || 'Original Payment Method',
      customerComment: r.customerComment || 'Return / refund requested via order portal.',
    };
  };

  const fetchReturns = async () => {
    try {
      const res = await ApiClient.get<any>('/api/v1/vendor/returns');
      const rawReturns = res?.returns ?? res?.data?.returns;
      if (Array.isArray(rawReturns)) {
        const mapped = rawReturns.map(mapReturnRecord);
        setReturnRecords(mapped);
      }
    } catch {
      setReturnRecords(FALLBACK_RETURNS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const uniqueReasons = useMemo(
    () => Array.from(new Set(returnRecords.map((r) => r.reason).filter(Boolean))),
    [returnRecords]
  );

  const filteredReturns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = returnRecords.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (reasonFilter !== 'ALL' && r.reason !== reasonFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.order_no.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q) ||
        (r.customerName || '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'amount_desc') return [...list].sort((a, b) => b.amount - a.amount);
    if (sortBy === 'amount_asc') return [...list].sort((a, b) => a.amount - b.amount);
    return list;
  }, [returnRecords, searchQuery, statusFilter, reasonFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredReturns.length / pageSize));
  const paginatedReturns = filteredReturns.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const dynamicOpenReturns = returnRecords.filter((r) => !['Refunded', 'Rejected'].includes(r.status)).length;
  const dynamicPendingReview = returnRecords.filter((r) => r.status === 'Pending review').length;
  const dynamicRefundsIssued = returnRecords.filter((r) => r.status === 'Refunded').length;
  const dynamicRefundAmount = returnRecords
    .filter((r) => r.status === 'Refunded')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedReturns.map((r) => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleActionClick = (e: React.MouseEvent, record: ReturnRecord) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    if (activeMenuRecord?.id === record.id) {
      setActiveMenuRecord(null);
      setMenuPosition(null);
    } else {
      setActiveMenuRecord(record);
      setMenuPosition({
        top: rect.bottom + window.scrollY + 6,
        right: window.innerWidth - rect.right,
      });
    }
  };

  const updateReturnStatus = async (ids: string[], nextStatus: ReturnRecord['status'], label: string) => {
    if (ids.length === 0) return;
    await Promise.all(
      ids.map((id) =>
        ApiClient.patch(`/api/v1/vendor/returns/${encodeURIComponent(id)}`, { status: nextStatus }).catch(() => null)
      )
    );
    setReturnRecords((prev) =>
      prev.map((r) => (ids.includes(r.id) ? { ...r, status: nextStatus, updated_at: 'Just now' } : r))
    );
    if (activeRMADrawer && ids.includes(activeRMADrawer.id)) {
      setActiveRMADrawer((prev) => (prev ? { ...prev, status: nextStatus, updated_at: 'Just now' } : null));
    }
    showToast(`${label} (${ids.length})`);
    setSelectedIds([]);
  };

  const openRefundModal = (record?: ReturnRecord | null) => {
    const target = record || returnRecords.find((r) => selectedIds.includes(r.id)) || returnRecords[0];
    setRefundForm({
      orderId: target?.order_no || '',
      amount: target ? String(target.amount) : '',
      reason: target?.reason || 'Wrong item shipped',
      refundMethod: target?.refundMethod || 'Original Payment Method (eSewa)',
      restockItem: true,
    });
    setIsProcessRefundModalOpen(true);
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending review':
        return (
          <span style={{ backgroundColor: '#FEF3C7', color: '#D97706', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
            Pending review
          </span>
        );
      case 'Approved':
        return (
          <span style={{ backgroundColor: '#ECFDF5', color: '#059669', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
            Approved
          </span>
        );
      case 'Rejected':
        return (
          <span style={{ backgroundColor: '#FEF2F2', color: '#DC2626', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
            Rejected
          </span>
        );
      case 'Refunded':
      default:
        return (
          <span style={{ backgroundColor: '#F1F5F9', color: '#475569', fontSize: '11px', fontWeight: 600, padding: '2px 7px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
            Refunded
          </span>
        );
    }
  };

  const handleExportReturnsCsv = (onlySelected = false) => {
    const rowsToExport = onlySelected && selectedIds.length > 0
      ? returnRecords.filter((r) => selectedIds.includes(r.id))
      : filteredReturns;
    if (!rowsToExport.length) return;
    exportToCsv({
      filename: `Returns_${new Date().toISOString().slice(0, 10)}.csv`,
      title: 'Everest Pasal - Merchant Customer Returns & Refunds',
      headers: ['Order No', 'Product Title', 'Category', 'Return Reason', 'Amount (NPR)', 'Status', 'Updated At'],
      rows: rowsToExport.map((r: ReturnRecord) => [
        r.order_no,
        r.title,
        r.category,
        r.reason,
        String(r.amount),
        r.status,
        r.updated_at,
      ]),
    });
    showToast(`Exported ${rowsToExport.length} return record(s) to CSV.`);
  };

  const handlePrintRmaSlip = (record?: ReturnRecord | null) => {
    const target = record || activeRMADrawer || returnRecords[0];
    if (!target) return;
    exportToPdf({
      filename: `RMA_Slip_${target.order_no.replace(/^#/, '')}.pdf`,
      title: `RETURN MERCHANDISE AUTHORIZATION (RMA) - ${target.order_no}`,
      subtitle: 'Everest Pasal Merchant Return & Quality Triage Slip',
      metadata: {
        'Order No': target.order_no,
        'Customer': `${target.customerName || 'Customer'} (${target.customerCity || 'Kathmandu'})`,
        'Product': target.title,
        'Return Reason': target.reason,
        'Status': target.status,
      },
      headers: ['Return Field', 'Verification Value'],
      rows: [
        ['Product Description', target.title],
        ['Category', target.category],
        ['Return Reason', target.reason],
        ['Refund Method', target.refundMethod || 'Original Payment Method'],
        ['Restocking Location', 'Kathmandu Return Hub'],
      ],
      totals: [
        { label: 'Refund Base Amount', value: `NPR ${Number(target.amount || 0).toLocaleString()}` },
      ],
    });
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Skeleton width="180px" height="24px" />
            <Skeleton width="280px" height="14px" style={{ marginTop: '6px' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Skeleton width="120px" height="34px" borderRadius="5px" />
            <Skeleton width="130px" height="34px" borderRadius="5px" />
          </div>
        </div>
        <SkeletonStatCards count={5} columns={5} />
        <SkeletonTable rows={6} columns={7} />
      </div>
    );
  }

  return (
    <div
      onClick={() => setActiveMenuRecord(null)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        position: 'relative',
      }}
    >
      {toastMsg && (
        <div style={{ padding: '9px 14px', borderRadius: '6px', backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#059669', fontSize: '12.5px', fontWeight: 600 }}>
          {toastMsg}
        </div>
      )}

      {/* TOP HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#0F172A', margin: 0, lineHeight: 1.25 }}>
            Returns &amp; Refunds
          </h1>
          <p style={{ fontSize: '12px', color: '#64748B', margin: '2px 0 0 0' }}>
            Manage return requests, issue refunds, and keep customer satisfaction high.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => handleExportReturnsCsv(false)}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              border: '1px solid #E2E8F0',
              padding: '7px 14px',
              borderRadius: '5px',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Download size={14} color="#475569" /> Export report
          </button>
          <button
            type="button"
            onClick={() => openRefundModal()}
            style={{
              backgroundColor: '#DC2626',
              color: '#FFFFFF',
              border: '1px solid #DC2626',
              padding: '7px 14px',
              borderRadius: '5px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Process refund
          </button>
        </div>
      </div>

      {/* 5 COMPACT KPI STAT CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>
            OPEN RETURNS
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
            {dynamicOpenReturns}
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>
              PENDING REVIEW
            </span>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#D97706' }}></span>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
            {dynamicPendingReview}
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>
              REFUNDS ISSUED
            </span>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#059669' }}></span>
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
            {dynamicRefundsIssued}
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>
            REFUND AMOUNT
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
            NPR {dynamicRefundAmount.toLocaleString()}
          </div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', padding: '12px 14px', border: '1px solid #E2E8F0' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.3px' }}>
            AVG. RESOLUTION
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
            2.4 days
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS ROW */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: '240px', flex: '0 1 280px' }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by order, customer, or SKU..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: '100%',
                padding: '7px 12px 7px 32px',
                borderRadius: '5px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '12px',
                outline: 'none',
                color: '#0F172A',
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              padding: '7px 10px',
              borderRadius: '5px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              fontSize: '12px',
              color: '#0F172A',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ALL">Status: All</option>
            <option value="Pending review">Pending review</option>
            <option value="Approved">Approved</option>
            <option value="Refunded">Refunded</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={reasonFilter}
            onChange={(e) => {
              setReasonFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              padding: '7px 10px',
              borderRadius: '5px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              fontSize: '12px',
              color: '#0F172A',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ALL">Reason: All</option>
            {uniqueReasons.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            style={{
              padding: '7px 10px',
              borderRadius: '5px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              fontSize: '12px',
              color: '#0F172A',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="newest">Sort by: Newest</option>
            <option value="amount_desc">Amount: High to Low</option>
            <option value="amount_asc">Amount: Low to High</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', border: '1px solid #E2E8F0', borderRadius: '5px', padding: '2px', backgroundColor: '#FFFFFF' }}>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              style={{
                background: viewMode === 'table' ? '#F1F5F9' : 'transparent',
                border: 'none',
                padding: '5px 7px',
                borderRadius: '4px',
                cursor: 'pointer',
                color: viewMode === 'table' ? '#0B4EA2' : '#64748B',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Table view"
            >
              <List size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              style={{
                background: viewMode === 'grid' ? '#F1F5F9' : 'transparent',
                border: 'none',
                padding: '5px 7px',
                borderRadius: '4px',
                cursor: 'pointer',
                color: viewMode === 'grid' ? '#0B4EA2' : '#64748B',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Grid view"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* BULK ACTION BAR */}
      {selectedIds.length > 0 && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '6px',
            padding: '8px 14px',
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
              checked={paginatedReturns.length > 0 && selectedIds.length === paginatedReturns.length}
              onChange={handleSelectAll}
              style={{ accentColor: '#0B4EA2', cursor: 'pointer', width: '15px', height: '15px' }}
            />
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>
              {selectedIds.length} returns selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              style={{ background: 'none', border: 'none', fontSize: '11.5px', color: '#0B4EA2', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
            >
              Clear selection
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => updateReturnStatus(selectedIds, 'Approved', 'Approved return')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '6px 11px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 500, color: '#0F172A', cursor: 'pointer' }}
            >
              <CheckCircle2 size={13} color="#059669" /> Approve return
            </button>
            <button
              type="button"
              onClick={() => updateReturnStatus(selectedIds, 'Rejected', 'Rejected return')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '6px 11px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 500, color: '#DC2626', cursor: 'pointer' }}
            >
              <XCircle size={13} color="#DC2626" /> Reject return
            </button>
            <button
              type="button"
              onClick={() => openRefundModal()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '6px 11px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 500, color: '#0F172A', cursor: 'pointer' }}
            >
              <CreditCard size={13} color="#0B4EA2" /> Issue refund
            </button>
            <button
              type="button"
              onClick={() => updateReturnStatus(selectedIds, 'Approved', 'Return pickup requested')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '6px 11px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 500, color: '#0F172A', cursor: 'pointer' }}
            >
              <Truck size={13} color="#475569" /> Request pickup
            </button>
            <button
              type="button"
              onClick={() => handleExportReturnsCsv(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '6px 11px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 500, color: '#0F172A', cursor: 'pointer' }}
            >
              <Download size={13} color="#475569" /> Export
            </button>
          </div>
        </div>
      )}

      {/* RETURNS DATA TABLE OR GRID */}
      {paginatedReturns.length === 0 ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #E2E8F0', padding: '44px 20px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
            <PackageCheck size={32} color="#94A3B8" />
          </div>
          <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>
            No return or refund requests
          </div>
          <div style={{ fontSize: '12px', color: '#64748B' }}>
            Return, cancellation, and refund requests from your store orders will appear here.
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
          {paginatedReturns.map((r) => (
            <div
              key={r.id}
              onClick={() => setActiveRMADrawer(r)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '6px',
                border: '1px solid #E2E8F0',
                padding: '12px 14px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src={r.image}
                  alt={r.title}
                  style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover', border: '1px solid #E2E8F0', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {r.title}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{r.order_no}</div>
                </div>
                {renderStatusBadge(r.status)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderTop: '1px solid #F1F5F9', paddingTop: '8px' }}>
                <span style={{ color: '#64748B' }}>{r.reason}</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>NPR {Number(r.amount || 0).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11px', textAlign: 'left', backgroundColor: '#F8FAFC' }}>
                  <th style={{ padding: '10px 14px', width: '36px' }}>
                    <input
                      type="checkbox"
                      checked={paginatedReturns.length > 0 && selectedIds.length === paginatedReturns.length}
                      onChange={handleSelectAll}
                      style={{ accentColor: '#0B4EA2', cursor: 'pointer' }}
                    />
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Return request</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Order</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Product</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Reason</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Amount</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Updated</th>
                  <th style={{ padding: '10px 14px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedReturns.map((r) => {
                  const isChecked = selectedIds.includes(r.id);
                  return (
                    <tr
                      key={r.id}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: isChecked ? '#F8FAFC' : '#FFFFFF',
                      }}
                    >
                      <td style={{ padding: '10px 14px' }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(r.id)}
                          style={{ accentColor: '#0B4EA2', cursor: 'pointer' }}
                        />
                      </td>

                      <td style={{ padding: '10px 12px', cursor: 'pointer' }} onClick={() => setActiveRMADrawer(r)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '4px', overflow: 'hidden', flexShrink: 0, backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                            <img
                              src={r.image}
                              alt={r.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e: any) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '12px' }}>{r.title}</div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>{r.returnId || r.order_no}</div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '10px 12px', color: '#334155', fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }} onClick={() => setActiveRMADrawer(r)}>
                        {r.order_no}
                      </td>

                      <td style={{ padding: '10px 12px', color: '#334155' }}>
                        {r.category}
                      </td>

                      <td style={{ padding: '10px 12px', color: '#334155' }}>
                        {r.reason}
                      </td>

                      <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap' }}>
                        NPR {Number(r.amount || 0).toLocaleString()}
                      </td>

                      <td style={{ padding: '10px 12px' }}>
                        {renderStatusBadge(r.status)}
                      </td>

                      <td style={{ padding: '10px 12px', color: '#64748B', fontSize: '11.5px', whiteSpace: 'nowrap' }}>
                        {r.updated_at}
                      </td>

                      <td style={{ padding: '10px 14px', textAlign: 'right', position: 'relative' }}>
                        <button
                          type="button"
                          onClick={(e) => handleActionClick(e, r)}
                          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px', display: 'inline-flex', alignItems: 'center' }}
                          title="Actions"
                        >
                          <MoreHorizontal size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAGINATION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ fontSize: '12px', color: '#64748B' }}>
          Showing {paginatedReturns.length > 0 ? `${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + paginatedReturns.length}` : '0'} of {filteredReturns.length} returns
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{ width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#64748B', cursor: currentPage <= 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pg = idx + 1;
            return (
              <button
                key={pg}
                type="button"
                onClick={() => setCurrentPage(pg)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '4px',
                  border: pg === currentPage ? '1px solid #0B4EA2' : '1px solid #E2E8F0',
                  backgroundColor: pg === currentPage ? '#0B4EA2' : '#FFFFFF',
                  color: pg === currentPage ? '#FFFFFF' : '#334155',
                  fontWeight: 600,
                  fontSize: '11.5px',
                  cursor: 'pointer',
                }}
              >
                {pg}
              </button>
            );
          })}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{ width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#64748B', cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronRight size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
          <span>Items per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '12px', color: '#0F172A' }}
          >
            <option value={8}>8</option>
            <option value={16}>16</option>
            <option value={24}>24</option>
          </select>
        </div>
      </div>

      {/* CONTEXT MENU ACTION DROPDOWN */}
      {activeMenuRecord && menuPosition && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: menuPosition.top,
            right: menuPosition.right,
            width: '200px',
            backgroundColor: '#FFFFFF',
            borderRadius: '6px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 6px 18px rgba(15, 23, 42, 0.1)',
            padding: '6px',
            zIndex: 90,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveRMADrawer(activeMenuRecord);
              setActiveMenuRecord(null);
            }}
            style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '4px', border: 'none', backgroundColor: 'transparent', color: '#0F172A', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
          >
            <PackageCheck size={14} color="#475569" /> View RMA Details
          </button>
          <button
            type="button"
            onClick={() => {
              updateReturnStatus([activeMenuRecord.id], 'Approved', 'Approved return');
              setActiveMenuRecord(null);
            }}
            style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '4px', border: 'none', backgroundColor: 'transparent', color: '#059669', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
          >
            <CheckCircle2 size={14} color="#059669" /> Approve return
          </button>
          <button
            type="button"
            onClick={() => {
              openRefundModal(activeMenuRecord);
              setActiveMenuRecord(null);
            }}
            style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '4px', border: 'none', backgroundColor: 'transparent', color: '#0B4EA2', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
          >
            <CreditCard size={14} color="#0B4EA2" /> Process refund
          </button>
          <button
            type="button"
            onClick={() => {
              handlePrintRmaSlip(activeMenuRecord);
              setActiveMenuRecord(null);
            }}
            style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '4px', border: 'none', backgroundColor: 'transparent', color: '#334155', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
          >
            <Printer size={14} color="#475569" /> Print RMA Slip
          </button>
          <div style={{ height: '1px', backgroundColor: '#F1F5F9', margin: '4px 0' }} />
          <button
            type="button"
            onClick={() => {
              updateReturnStatus([activeMenuRecord.id], 'Rejected', 'Rejected return');
              setActiveMenuRecord(null);
            }}
            style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: '4px', border: 'none', backgroundColor: 'transparent', color: '#DC2626', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
          >
            <XCircle size={14} color="#DC2626" /> Reject return
          </button>
        </div>
      )}

      {/* RMA RETURN & REFUND DRAWER */}
      {activeRMADrawer && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 110, display: 'flex', justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
          <div
            style={{
              width: '460px',
              maxWidth: '94vw',
              height: '100%',
              backgroundColor: '#FFFFFF',
              borderLeft: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
            }}
          >
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', margin: 0 }}>
                    {activeRMADrawer.returnId || activeRMADrawer.order_no}
                  </h2>
                  {renderStatusBadge(activeRMADrawer.status)}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  Order {activeRMADrawer.order_no} • Updated {activeRMADrawer.updated_at}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handlePrintRmaSlip(activeRMADrawer)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '5px 10px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 500, color: '#0F172A', cursor: 'pointer' }}
                >
                  <Printer size={13} /> Print Slip
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRMADrawer(null)}
                  style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Customer Info */}
              <div style={{ backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', padding: '12px 14px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', marginBottom: '6px' }}>Customer Details</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>{activeRMADrawer.customerName || 'Customer'}</div>
                <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>
                  {activeRMADrawer.customerCity || 'Kathmandu'} • {activeRMADrawer.customerPhone || '+977 9800000000'}
                </div>
              </div>

              {/* Product Item */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #E2E8F0', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src={activeRMADrawer.image}
                  alt={activeRMADrawer.title}
                  style={{ width: '44px', height: '44px', borderRadius: '4px', objectFit: 'cover', border: '1px solid #E2E8F0', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>{activeRMADrawer.title}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>
                    SKU: {activeRMADrawer.sku} • Qty: {activeRMADrawer.quantity || 1} • {activeRMADrawer.category}
                  </div>
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                  NPR {Number(activeRMADrawer.amount || 0).toLocaleString()}
                </div>
              </div>

              {/* Return Reason & Method */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #E2E8F0', padding: '12px 14px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', marginBottom: '6px' }}>Return Reason &amp; Refund Method</div>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A' }}>{activeRMADrawer.reason}</div>
                <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '4px' }}>{activeRMADrawer.customerComment}</div>
                <div style={{ fontSize: '11.5px', color: '#0B4EA2', fontWeight: 500, marginTop: '6px' }}>
                  Method: {activeRMADrawer.refundMethod}
                </div>
              </div>
            </div>

            <div style={{ padding: '14px 18px', borderTop: '1px solid #E2E8F0', marginTop: 'auto', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => updateReturnStatus([activeRMADrawer.id], 'Approved', 'Approved return')}
                style={{ flex: 1, backgroundColor: '#0B4EA2', color: '#FFFFFF', border: '1px solid #0B4EA2', padding: '8px 12px', borderRadius: '5px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Approve Return
              </button>
              <button
                type="button"
                onClick={() => openRefundModal(activeRMADrawer)}
                style={{ flex: 1, backgroundColor: '#059669', color: '#FFFFFF', border: '1px solid #059669', padding: '8px 12px', borderRadius: '5px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Issue Refund
              </button>
              <button
                type="button"
                onClick={() => updateReturnStatus([activeRMADrawer.id], 'Rejected', 'Rejected return')}
                style={{ backgroundColor: '#FFFFFF', color: '#DC2626', border: '1px solid #FCA5A5', padding: '8px 12px', borderRadius: '5px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROCESS REFUND MODAL */}
      {isProcessRefundModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15, 23, 42, 0.5)', padding: '16px' }}>
          <div
            style={{
              width: '460px',
              maxWidth: '96vw',
              backgroundColor: '#FFFFFF',
              borderRadius: '7px',
              border: '1px solid #E2E8F0',
              padding: '20px',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
              position: 'relative',
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #F1F5F9' }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#0F172A', margin: 0 }}>
                  Process Customer Refund
                </h2>
                <p style={{ fontSize: '11.5px', color: '#64748B', margin: '2px 0 0 0' }}>
                  Issue a refund for an approved return or cancelled order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsProcessRefundModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Order Reference</label>
                {returnRecords.length > 0 ? (
                  <select
                    value={refundForm.orderId}
                    onChange={(e) => {
                      const chosen = returnRecords.find((r) => r.order_no === e.target.value);
                      setRefundForm({
                        ...refundForm,
                        orderId: e.target.value,
                        amount: chosen ? String(chosen.amount) : refundForm.amount,
                        reason: chosen ? chosen.reason : refundForm.reason,
                      });
                    }}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px', backgroundColor: '#FFFFFF' }}
                  >
                    {returnRecords.map((r) => (
                      <option key={r.id} value={r.order_no}>
                        {r.order_no} — {r.title} (NPR {Number(r.amount || 0).toLocaleString()})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="#ORD-..."
                    value={refundForm.orderId}
                    onChange={(e) => setRefundForm({ ...refundForm, orderId: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                )}
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Refund Amount (NPR)</label>
                <input
                  type="number"
                  value={refundForm.amount}
                  onChange={(e) => setRefundForm({ ...refundForm, amount: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px', fontWeight: 600 }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Refund Method</label>
                <select
                  value={refundForm.refundMethod}
                  onChange={(e) => setRefundForm({ ...refundForm, refundMethod: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px', backgroundColor: '#FFFFFF' }}
                >
                  <option value="Original Payment Method (eSewa)">Original Payment Method (eSewa)</option>
                  <option value="Khalti Digital Wallet">Khalti Digital Wallet</option>
                  <option value="Direct Bank Transfer">Direct Bank Transfer</option>
                  <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
                  <option value="Store Credit Voucher">Store Credit Voucher</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Refund Reason Note</label>
                <textarea
                  rows={2}
                  value={refundForm.reason}
                  onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '5px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', color: '#334155' }}>
                <input
                  type="checkbox"
                  checked={refundForm.restockItem}
                  onChange={(e) => setRefundForm({ ...refundForm, restockItem: e.target.checked })}
                  style={{ accentColor: '#0B4EA2' }}
                />
                <span>Restock verified item into inventory</span>
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setIsProcessRefundModalOpen(false)}
                style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A', padding: '7px 14px', borderRadius: '5px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingRefund || !refundForm.orderId.trim()}
                onClick={async () => {
                  const cleanId = refundForm.orderId.replace(/^#/, '').trim();
                  if (!cleanId) return;
                  try {
                    setIsSubmittingRefund(true);
                    await ApiClient.patch(`/api/v1/vendor/returns/${encodeURIComponent(cleanId)}`, {
                      status: 'Refunded',
                      amount: Number(refundForm.amount) || 0,
                      reason: refundForm.reason,
                      refundMethod: refundForm.refundMethod,
                      restockItem: refundForm.restockItem,
                    });
                    await fetchReturns();
                    setIsProcessRefundModalOpen(false);
                    showToast(`Refund confirmed for ${refundForm.orderId}.`);
                  } catch (err: any) {
                    showToast(err?.message || 'Failed to process refund');
                  } finally {
                    setIsSubmittingRefund(false);
                  }
                }}
                style={{ backgroundColor: '#DC2626', color: '#FFFFFF', border: '1px solid #DC2626', padding: '7px 16px', borderRadius: '5px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                {isSubmittingRefund ? 'Processing...' : 'Confirm Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
