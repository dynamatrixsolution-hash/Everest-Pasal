// ==============================================================================
// EVEREST PASAL - VENDOR BRANCHES & OUTLET HUBS
// Connected to /api/v1/vendor/branches (PostgreSQL 18 ep_inventory + merchant settings)
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from '../../router/index.js';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { GitBranch, Plus, MapPin, Users, Zap, Building2, Download, Search, RefreshCw, Power } from 'lucide-react';

interface BranchItem {
  id: string;
  name: string;
  code: string;
  location: string;
  type: string;
  staffCount: number;
  activeCounters: number;
  status: string;
}

export const VendorBranchesPage: React.FC = () => {
  const { navigate } = useRouter();
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [newBranch, setNewBranch] = useState({
    name: '',
    code: '',
    location: '',
    type: 'RETAIL_STORE',
    staffCount: 2,
    activeCounters: 1,
  });

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const res = await ApiClient.get<any>('/api/v1/vendor/branches');
      const list = res?.data?.branches || res?.branches || [];
      setBranches(Array.isArray(list) ? list : []);
    } catch (err: any) {
      console.warn('Failed to load vendor branches:', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const filteredBranches = useMemo(() => {
    return branches.filter((b) => {
      if (typeFilter !== 'ALL' && b.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.name.toLowerCase().includes(q) ||
          b.code.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [branches, searchQuery, typeFilter]);

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranch.name.trim() || !newBranch.code.trim()) return;
    try {
      setSubmitting(true);
      const res = await ApiClient.post<any>('/api/v1/vendor/branches', newBranch);
      const created = res?.data || res;
      if (created?.id) {
        setBranches((prev) => [created, ...prev]);
      } else {
        await fetchBranches();
      }
      setShowAddModal(false);
      setNewBranch({ name: '', code: '', location: '', type: 'RETAIL_STORE', staffCount: 2, activeCounters: 1 });
      showNotice(`Branch "${newBranch.name}" opened and saved to PostgreSQL.`);
    } catch (err: any) {
      showNotice(err?.message || 'Failed to create branch');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (b: BranchItem) => {
    const nextStatus = b.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      await ApiClient.patch(`/api/v1/vendor/branches/${b.id}/status`, { status: nextStatus });
      setBranches((prev) => prev.map((item) => (item.id === b.id ? { ...item, status: nextStatus } : item)));
      showNotice(`${b.name} marked as ${nextStatus}.`);
    } catch (err: any) {
      showNotice(err?.message || 'Failed to update branch status');
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'Everest-Pasal-Vendor-Branches',
      title: 'Vendor Store Branches & Warehouse Outlets',
      headers: ['Branch Code', 'Name', 'Location', 'Type', 'Staff', 'POS Counters', 'Status'],
      rows: filteredBranches.map((b) => [
        b.code,
        b.name,
        b.location,
        b.type.replace('_', ' '),
        b.staffCount,
        b.activeCounters,
        b.status,
      ]),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {toast && (
        <div className="alert alert-success" style={{ fontSize: '13px', fontWeight: 600 }}>
          {toast}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#04382c', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <GitBranch size={22} color="#0B4EA2" /> Multi-Branch & Store Outlets
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', marginBottom: 0 }}>
            Manage brick-and-mortar retail outlets, fulfillment warehouses, and regional depots
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExport}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={15} /> Export
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
            style={{ backgroundColor: '#0B4EA2', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} /> Open New Branch
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="card" style={{ padding: '14px 16px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search branch name, code, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff' }}
        >
          <option value="ALL">All Branch Types</option>
          <option value="RETAIL_STORE">Retail Store</option>
          <option value="WAREHOUSE_DEPOT">Warehouse Depot</option>
          <option value="EXPRESS_COUNTER">Express Counter</option>
        </select>
        <button type="button" className="btn btn-secondary btn-sm" onClick={fetchBranches} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          Loading store branches from PostgreSQL...
        </div>
      ) : filteredBranches.length === 0 ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          No store branches match your current filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
          {filteredBranches.map((b) => (
            <div key={b.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span className="badge badge-info" style={{ fontSize: '10px' }}>{b.code}</span>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginTop: '4px', marginBottom: 0 }}>{b.name}</h3>
                  <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <MapPin size={12} /> {b.location}
                  </div>
                </div>
                <span className={`badge ${b.status === 'OPEN' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', borderTop: '1px solid #f1f5f9', paddingTop: '10px', marginTop: '6px', fontSize: '12px', color: '#475569' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={13} /> <strong>{b.staffCount}</strong> Staff
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Zap size={13} /> <strong>{b.activeCounters}</strong> POS
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Building2 size={13} /> <strong>{b.type.replace('_', ' ')}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigate('/vendor/inventory')}
                  style={{ flex: 1 }}
                >
                  Inventory
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigate('/vendor/pos')}
                  style={{ flex: 1 }}
                >
                  POS
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => handleToggleStatus(b)}
                  title={b.status === 'OPEN' ? 'Temporarily close branch' : 'Reopen branch'}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <Power size={12} /> {b.status === 'OPEN' ? 'Close' : 'Open'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '24px', width: '480px', maxWidth: '100%' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px 0', color: '#0F172A' }}>Open New Store Branch / Depot</h3>
            <form onSubmit={handleAddBranch} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Branch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lalitpur Hub Store"
                  value={newBranch.name}
                  onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Branch Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. LLT-01"
                    value={newBranch.code}
                    onChange={(e) => setNewBranch({ ...newBranch, code: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Staff Count</label>
                  <input
                    type="number"
                    min={1}
                    value={newBranch.staffCount}
                    onChange={(e) => setNewBranch({ ...newBranch, staffCount: Number(e.target.value) || 1 })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Location / Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pulchowk, Lalitpur"
                  value={newBranch.location}
                  onChange={(e) => setNewBranch({ ...newBranch, location: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Branch Type</label>
                <select
                  className="form-control"
                  value={newBranch.type}
                  onChange={(e) => setNewBranch({ ...newBranch, type: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                >
                  <option value="RETAIL_STORE">Retail Flagship Store</option>
                  <option value="WAREHOUSE_DEPOT">Warehouse & Dispatch Depot</option>
                  <option value="EXPRESS_COUNTER">Express Pickup Counter</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} style={{ padding: '8px 18px', borderRadius: '6px', border: 'none', background: '#0B4EA2', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}>
                  {submitting ? 'Opening...' : 'Open Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
