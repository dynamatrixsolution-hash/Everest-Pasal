// ==============================================================================
// EVEREST PASAL - VENDOR SUPPLIER & VENDOR PARTNERS DIRECTORY
// Connected to /api/v1/vendor/suppliers (PostgreSQL 18 persistent directory)
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from '../../router/index.js';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { Truck, Plus, MapPin, Download, Search, CheckCircle } from 'lucide-react';

interface SupplierItem {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  location: string;
  suppliedCategory: string;
  pendingPayable: number;
  status: string;
}

export const VendorSuppliersPage: React.FC = () => {
  const { navigate } = useRouter();
  const [suppliers, setSuppliers] = useState<SupplierItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    location: '',
    suppliedCategory: 'Tea & Agro',
    pendingPayable: 0,
  });

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await ApiClient.get<any>('/api/v1/vendor/suppliers');
      const list = res?.data?.suppliers || res?.suppliers || [];
      setSuppliers(Array.isArray(list) ? list : []);
    } catch (err: any) {
      console.warn('Failed to load suppliers:', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const filteredSuppliers = useMemo(() => {
    if (!searchQuery.trim()) return suppliers;
    const q = searchQuery.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.suppliedCategory.toLowerCase().includes(q)
    );
  }, [suppliers, searchQuery]);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplier.name.trim()) return;
    try {
      setSubmitting(true);
      const res = await ApiClient.post<any>('/api/v1/vendor/suppliers', newSupplier);
      const created = res?.data || res;
      if (created?.id) {
        setSuppliers((prev) => [created, ...prev]);
      } else {
        await fetchSuppliers();
      }
      setShowAddModal(false);
      setNewSupplier({ name: '', contactPerson: '', phone: '', location: '', suppliedCategory: 'Tea & Agro', pendingPayable: 0 });
      showNotice(`Supplier "${newSupplier.name}" added to PostgreSQL.`);
    } catch (err: any) {
      showNotice(err?.message || 'Failed to add supplier');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSettlePayable = async (s: SupplierItem) => {
    try {
      await ApiClient.patch(`/api/v1/vendor/suppliers/${s.id}`, { pendingPayable: 0 });
      setSuppliers((prev) => prev.map((item) => (item.id === s.id ? { ...item, pendingPayable: 0 } : item)));
      showNotice(`Payable balance settled for ${s.name}.`);
    } catch (err: any) {
      showNotice(err?.message || 'Failed to settle balance');
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'Everest-Pasal-Vendor-Suppliers',
      title: 'Vendor Supplier & Artisan Cooperative Directory',
      headers: ['Supplier Name', 'Contact Person', 'Phone', 'Location', 'Category', 'Pending Payable (NPR)', 'Status'],
      rows: filteredSuppliers.map((s) => [
        s.name,
        s.contactPerson,
        s.phone,
        s.location,
        s.suppliedCategory,
        s.pendingPayable,
        s.status,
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
            <Truck size={22} color="#0B4EA2" /> Supplier & Artisan Guild Directory
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', marginBottom: 0 }}>
            Direct manufacturer partnerships, cooperative contacts, and procurement ledgers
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
            <Plus size={16} /> Add Supplier
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '14px 16px' }}>
        <div style={{ position: 'relative', maxWidth: '420px' }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search supplier, contact person, category, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', fontSize: '13px' }}>
            <thead>
              <tr>
                <th>Supplier / Artisan Partner</th>
                <th>Contact Person</th>
                <th>Phone</th>
                <th>Origin Location</th>
                <th>Supply Category</th>
                <th>Pending Payables</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Loading supplier directory...
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    No suppliers match your search.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.contactPerson}</td>
                    <td>{s.phone}</td>
                    <td style={{ color: '#64748b' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} /> {s.location}
                      </span>
                    </td>
                    <td><span className="badge badge-info">{s.suppliedCategory}</span></td>
                    <td>
                      {Number(s.pendingPayable) > 0 ? (
                        <span className="badge badge-warning">Payable: NPR {Number(s.pendingPayable).toLocaleString()}</span>
                      ) : (
                        <span className="badge badge-success">Settled (NPR 0)</span>
                      )}
                    </td>
                    <td><span className="badge badge-success">{s.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => navigate('/vendor/purchases')}
                        >
                          POs
                        </button>
                        {Number(s.pendingPayable) > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            style={{ backgroundColor: '#059669', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            onClick={() => handleSettlePayable(s)}
                          >
                            <CheckCircle size={12} /> Settle
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '24px', width: '480px', maxWidth: '100%' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px 0', color: '#0F172A' }}>Add Supplier / Cooperative</h3>
            <form onSubmit={handleAddSupplier} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Supplier Name *</label>
                <input
                  type="text"
                  required
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Contact Person</label>
                  <input
                    type="text"
                    value={newSupplier.contactPerson}
                    onChange={(e) => setNewSupplier({ ...newSupplier, contactPerson: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Phone Number</label>
                  <input
                    type="text"
                    value={newSupplier.phone}
                    onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Origin / Hub Location</label>
                  <input
                    type="text"
                    value={newSupplier.location}
                    onChange={(e) => setNewSupplier({ ...newSupplier, location: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Supply Category</label>
                  <input
                    type="text"
                    value={newSupplier.suppliedCategory}
                    onChange={(e) => setNewSupplier({ ...newSupplier, suppliedCategory: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} style={{ padding: '8px 18px', borderRadius: '6px', border: 'none', background: '#0B4EA2', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}>
                  {submitting ? 'Saving...' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
