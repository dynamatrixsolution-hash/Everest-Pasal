// ==============================================================================
// EVEREST PASAL - VENDOR EXPENSES & CASH OUTFLOW MANAGEMENT
// Connected to /api/v1/vendor/expenses (PostgreSQL 18 persistent merchant ledger)
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';
import { Receipt, Plus, Building2, Download, Search, Trash2 } from 'lucide-react';

interface ExpenseItem {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  paidVia: string;
  status: string;
}

export const VendorExpensesPage: React.FC = () => {
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [newExp, setNewExp] = useState({
    category: 'Logistics & Packaging',
    description: '',
    amount: '',
    paidVia: 'ESEWA',
  });

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const res = await ApiClient.get<any>('/api/v1/vendor/expenses');
      const list = res?.data?.expenses || res?.expenses || [];
      setExpenses(Array.isArray(list) ? list : []);
    } catch (err: any) {
      console.warn('Failed to load vendor expenses:', err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          e.id.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [expenses, searchQuery, categoryFilter]);

  const totalExpense = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filteredExpenses]
  );

  const topCategoryLabel = useMemo(() => {
    if (expenses.length === 0) return 'None recorded';
    const sums: Record<string, number> = {};
    let grand = 0;
    for (const e of expenses) {
      const amt = Number(e.amount || 0);
      sums[e.category] = (sums[e.category] || 0) + amt;
      grand += amt;
    }
    const sorted = Object.entries(sums).sort((a, b) => b[1] - a[1]);
    if (!sorted[0] || grand === 0) return 'None recorded';
    return `${sorted[0][0]} (${((sorted[0][1] / grand) * 100).toFixed(1)}%)`;
  }, [expenses]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.description.trim() || !newExp.amount) return;
    try {
      setSubmitting(true);
      const res = await ApiClient.post<any>('/api/v1/vendor/expenses', {
        category: newExp.category,
        description: newExp.description.trim(),
        amount: Number(newExp.amount),
        paidVia: newExp.paidVia,
      });
      const created = res?.data || res;
      if (created?.id) {
        setExpenses((prev) => [created, ...prev]);
      } else {
        await fetchExpenses();
      }
      setShowAddModal(false);
      setNewExp({ category: 'Logistics & Packaging', description: '', amount: '', paidVia: 'ESEWA' });
      showNotice('Operating expense saved to PostgreSQL ledger.');
    } catch (err: any) {
      showNotice(err?.message || 'Failed to record expense');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await ApiClient.delete(`/api/v1/vendor/expenses/${id}`);
      setExpenses((prev) => prev.filter((item) => item.id !== id));
      showNotice(`Voucher ${id} removed.`);
    } catch (err: any) {
      showNotice(err?.message || 'Failed to delete expense');
    }
  };

  const handleExport = () => {
    openExportDialog({
      filename: 'Everest-Pasal-Vendor-Expenses',
      title: 'Vendor Operating Expense Ledger',
      headers: ['Voucher ID', 'Date', 'Category', 'Description', 'Payment Mode', 'Amount (NPR)', 'Status'],
      rows: filteredExpenses.map((e) => [
        e.id,
        e.date,
        e.category,
        e.description,
        e.paidVia,
        e.amount,
        e.status,
      ]),
      totals: { 'Total Operating Outflow': `NPR ${totalExpense.toLocaleString()}` },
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
            <Receipt size={22} color="#0B4EA2" /> Expense & Operating Cost Tracker
          </h1>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', marginBottom: 0 }}>
            Record store expenses, utility bills, packaging overheads, and petty cash outlays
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
            <Plus size={16} /> Record Expense
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Total Expenses (Filtered)</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#dc2626', marginTop: '4px' }}>
            NPR {totalExpense.toLocaleString()}
          </div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Highest Expense Category</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Building2 size={16} color="#475569" /> {topCategoryLabel}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '14px 16px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search voucher ID or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff' }}
        >
          <option value="ALL">All Categories</option>
          <option value="Rent & Premises">Rent & Premises</option>
          <option value="Logistics & Packaging">Logistics & Packaging</option>
          <option value="Utilities">Utilities</option>
          <option value="Petty Cash / Refreshments">Petty Cash / Refreshments</option>
          <option value="Marketing & Promotion">Marketing & Promotion</option>
        </select>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', fontSize: '13px' }}>
            <thead>
              <tr>
                <th>Voucher ID</th>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Payment Mode</th>
                <th>Amount (NPR)</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Loading operating expenses...
                  </td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    No expense vouchers found.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((e) => (
                  <tr key={e.id}>
                    <td><strong>{e.id}</strong></td>
                    <td style={{ color: '#64748b' }}>{e.date}</td>
                    <td><span className="badge badge-secondary">{e.category}</span></td>
                    <td>{e.description}</td>
                    <td>{e.paidVia}</td>
                    <td style={{ fontWeight: 800, color: '#dc2626' }}>- NPR {Number(e.amount).toLocaleString()}</td>
                    <td><span className="badge badge-success">{e.status}</span></td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(e.id)}
                        style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '4px' }}
                        title="Delete voucher"
                      >
                        <Trash2 size={14} />
                      </button>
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
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px 0', color: '#0F172A' }}>Record Operating Expense</h3>
            <form onSubmit={handleAddExpense} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Expense Category *</label>
                <select
                  className="form-control"
                  value={newExp.category}
                  onChange={(e) => setNewExp({ ...newExp, category: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                >
                  <option value="Rent & Premises">Rent & Premises</option>
                  <option value="Logistics & Packaging">Logistics & Packaging</option>
                  <option value="Utilities">Utilities & Internet</option>
                  <option value="Petty Cash / Refreshments">Petty Cash / Refreshments</option>
                  <option value="Marketing & Promotion">Marketing & Promotion</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Description / Note *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Courier packaging tape and bubble wraps"
                  value={newExp.description}
                  onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Amount (NPR) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="e.g. 2500"
                  value={newExp.amount}
                  onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Payment Mode</label>
                <select
                  className="form-control"
                  value={newExp.paidVia}
                  onChange={(e) => setNewExp({ ...newExp, paidVia: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', marginTop: '4px', boxSizing: 'border-box' }}
                >
                  <option value="ESEWA">eSewa Wallet</option>
                  <option value="FONEPAY">Fonepay QR</option>
                  <option value="BANK_TRANSFER">Bank Direct Transfer</option>
                  <option value="CASH">Cash Drawer</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting} style={{ padding: '8px 18px', borderRadius: '6px', border: 'none', background: '#0B4EA2', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}>
                  {submitting ? 'Saving...' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
