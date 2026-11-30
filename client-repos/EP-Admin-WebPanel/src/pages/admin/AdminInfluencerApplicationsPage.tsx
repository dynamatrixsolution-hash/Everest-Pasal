import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  X,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  Video,
  ShieldCheck,
  Send,
  UserCheck,
  Check
} from 'lucide-react';
import { exportToCsv } from '../../utils/documentExport.js';
import { ApiClient } from '../../api/client.js';

interface Application {
  id: string;
  name: string;
  handle: string;
  city: string;
  avatarColor: string;
  platform: 'Instagram' | 'TikTok' | 'YouTube';
  followers: string;
  engagementRate: string;
  category: string;
  submittedTime: string;
  status: 'Pending review' | 'Approved' | 'Rejected';
  quote: string;
  nepalAudiencePct: string;
  profileVerified: boolean;
  email?: string;
  phone?: string;
}

const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-1',
    name: 'Anjali Bhandari',
    handle: '@anjali.beauty',
    city: 'Kathmandu',
    avatarColor: '#E63946',
    platform: 'Instagram',
    followers: '72,400',
    engagementRate: '5.8% ER',
    category: 'Beauty & lifestyle',
    submittedTime: '31 Oct · 16:40',
    status: 'Pending review',
    quote: 'I create affordable beauty routines for Nepali audiences and would love to join Tihar Glow.',
    nepalAudiencePct: '82%',
    profileVerified: true,
    email: 'anjali.bhandari@example.test',
    phone: '+977-9841209876'
  },
  {
    id: 'app-2',
    name: 'Roshan Magar',
    handle: '@roshan.outdoors',
    city: 'Pokhara',
    avatarColor: '#0B4EA2',
    platform: 'TikTok',
    followers: '156,000',
    engagementRate: '7.1% ER',
    category: 'Travel & outdoor',
    submittedTime: '31 Oct · 14:10',
    status: 'Pending review',
    quote: 'Showcasing authentic trekking gear and outdoor essentials tested across the Himalayas.',
    nepalAudiencePct: '88%',
    profileVerified: true,
    email: 'roshan.outdoors@example.test',
    phone: '+977-9856012345'
  },
  {
    id: 'app-3',
    name: 'Sneha Joshi',
    handle: '@sneha.cooks',
    city: 'Lalitpur',
    avatarColor: '#10B981',
    platform: 'YouTube',
    followers: '48,500',
    engagementRate: '4.9% ER',
    category: 'Food & home',
    submittedTime: '30 Oct · 11:25',
    status: 'Pending review',
    quote: 'Nepali traditional recipes and modern kitchen appliances review for young homemakers.',
    nepalAudiencePct: '91%',
    profileVerified: true,
    email: 'sneha.cooks@example.test',
    phone: '+977-9801122334'
  },
  {
    id: 'app-4',
    name: 'Kiran Nepal',
    handle: '@kiran.gadgets',
    city: 'Biratnagar',
    avatarColor: '#8B5CF6',
    platform: 'YouTube',
    followers: '91,200',
    engagementRate: '4.2% ER',
    category: 'Technology',
    submittedTime: '30 Oct · 09:50',
    status: 'Pending review',
    quote: 'In-depth gadget unboxings and smartphones reviews in Nepali with honest buyer advice.',
    nepalAudiencePct: '85%',
    profileVerified: true,
    email: 'kiran.gadgets@example.test',
    phone: '+977-9812345678'
  },
  {
    id: 'app-5',
    name: 'Samiksha KC',
    handle: '@samiksha.fits',
    city: 'Kathmandu',
    avatarColor: '#F59E0B',
    platform: 'Instagram',
    followers: '34,800',
    engagementRate: '5.6% ER',
    category: 'Fitness & wellness',
    submittedTime: '29 Oct · 15:20',
    status: 'Pending review',
    quote: 'Daily workout routines, yoga gear, and organic health supplements in Kathmandu.',
    nepalAudiencePct: '79%',
    profileVerified: true,
    email: 'samiksha.fits@example.test',
    phone: '+977-9843998877'
  },
  {
    id: 'app-6',
    name: 'Aayush Rana',
    handle: '@aayush.daily',
    city: 'Chitwan',
    avatarColor: '#06B6D4',
    platform: 'TikTok',
    followers: '86,500',
    engagementRate: '3.8% ER',
    category: 'Lifestyle',
    submittedTime: '29 Oct · 10:15',
    status: 'Pending review',
    quote: 'University lifestyle and student tech bargains accessible across Narayangarh and Pokhara.',
    nepalAudiencePct: '84%',
    profileVerified: true,
    email: 'aayush.daily@example.test',
    phone: '+977-9865123456'
  }
];

export const AdminInfluencerApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [decisionApp, setDecisionApp] = useState<Application | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [requestInfoApp, setRequestInfoApp] = useState<Application | null>(null);
  const [requestNote, setRequestNote] = useState('');

  const fetchApplications = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      if (activeTab === 'pending') q.set('status', 'PENDING_REVIEW');
      if (activeTab === 'approved') q.set('status', 'APPROVED');
      if (activeTab === 'rejected') q.set('status', 'REJECTED');

      const res: any = await ApiClient.get(`/api/v1/growth/influencers/applications?${q.toString()}`);
      if (res?.data && res.data.length > 0) {
        const list: Application[] = res.data.map((r: any, idx: number) => ({
          id: r.id,
          name: r.display_name,
          handle: r.handle || `@${r.display_name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          city: 'Kathmandu',
          avatarColor: ['#E63946', '#0B4EA2', '#D97706', '#10B981', '#8B5CF6'][idx % 5],
          platform: (r.platform as any) || 'Instagram',
          followers: (Number(r.audience) || 50000).toLocaleString(),
          engagementRate: `${r.engagement_rate || 4.5}%`,
          category: r.category || 'Beauty & Lifestyle',
          submittedTime: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          status: r.status === 'APPROVED' ? 'Approved' : r.status === 'REJECTED' ? 'Rejected' : 'Pending review',
          quote: r.deactivation_reason || 'I create affordable lifestyle routines for Nepali audiences and would love to collaborate.',
          nepalAudiencePct: '82%',
          profileVerified: true,
          email: r.email,
          phone: r.mobile_no,
        }));
        setApplications(list);
      }
    } catch (e) {
      console.warn('Fallback for influencer applications fetch:', e);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [searchQuery, activeTab]);

  const handleReviewAction = async (appId: string, action: 'APPROVE' | 'REJECT' | 'REQUEST_INFO', note?: string) => {
    try {
      await ApiClient.patch(`/api/v1/growth/influencers/applications/${appId}/review`, { action, note });
      fetchApplications();
    } catch (e) {
      console.warn('Review action fallback:', e);
    }
    setIsDecisionModalOpen(false);
    setRequestInfoApp(null);
  };

  // Filtering
  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      // Tab
      if (activeTab === 'pending' && app.status !== 'Pending review') return false;
      if (activeTab === 'approved' && app.status !== 'Approved') return false;
      if (activeTab === 'rejected' && app.status !== 'Rejected') return false;

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = app.name.toLowerCase().includes(q);
        const matchHandle = app.handle.toLowerCase().includes(q);
        if (!matchName && !matchHandle) return false;
      }

      // Platform
      if (platformFilter !== 'ALL' && app.platform !== platformFilter) return false;

      // Category
      if (categoryFilter !== 'ALL' && app.category !== categoryFilter) return false;

      return true;
    });
  }, [applications, activeTab, searchQuery, platformFilter, categoryFilter]);

  const counts = {
    pending: applications.filter(a => a.status === 'Pending review').length,
    approved: applications.filter(a => a.status === 'Approved').length + 8, // historical 8 approved
    rejected: applications.filter(a => a.status === 'Rejected').length + 4, // historical 4 rejected
    all: applications.length + 12 // total 18
  };

  const spotlightApp = applications[0] || null;

  const handleApprove = (id: string) => {
    setApplications(applications.map(a => a.id === id ? { ...a, status: 'Approved' } : a));
    setIsDecisionModalOpen(false);
    setSelectedApp(null);
  };

  const handleReject = (id: string) => {
    setApplications(applications.map(a => a.id === id ? { ...a, status: 'Rejected' } : a));
    setIsDecisionModalOpen(false);
    setSelectedApp(null);
  };

  const handleExportCsv = () => {
    exportToCsv({
      filename: 'Everest-Pasal-Influencer-Applications.csv',
      title: 'Everest Pasal - Influencer Applications',
      headers: ['Applicant', 'Handle', 'City', 'Platform', 'Followers', 'Engagement Rate', 'Category', 'Submitted Time', 'Status'],
      rows: filteredApplications.map(a => [
        a.name,
        a.handle,
        a.city,
        a.platform,
        a.followers,
        a.engagementRate,
        a.category,
        a.submittedTime,
        a.status
      ])
    });
  };

  return (
    <div style={{ padding: '24px 32px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>Influencer Applications</h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
            Review creator applications, verify audience quality and grow the right partnerships.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleExportCsv}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '7px',
              fontSize: '13px',
              fontWeight: 500,
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            <Download size={14} />
            <span>Export</span>
          </button>
          <button
            onClick={() => setIsInviteModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              backgroundColor: '#0B4EA2',
              border: 'none',
              borderRadius: '7px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#FFFFFF',
              cursor: 'pointer'
            }}
          >
            <Plus size={15} />
            <span>+ Invite creator</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>18</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Applications received · Oct</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>6</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Pending review</div>
          <div style={{ fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '2px' }}>2 new in the last 48 hours</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>8</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Approved applications</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>4</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Rejected applications</div>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', lineHeight: '1.2' }}>1.8 days</div>
          <div style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>Average review time</div>
        </div>
      </div>

      {/* Main Table Card: Application review queue */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Application review queue</h2>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setActiveTab('pending')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'pending' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'pending' ? '#1D4ED8' : '#64748B'
                }}
              >
                Pending review · {counts.pending}
              </button>
              <button
                onClick={() => setActiveTab('approved')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'approved' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'approved' ? '#1D4ED8' : '#64748B'
                }}
              >
                Approved · {counts.approved}
              </button>
              <button
                onClick={() => setActiveTab('rejected')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'rejected' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'rejected' ? '#1D4ED8' : '#64748B'
                }}
              >
                Rejected · {counts.rejected}
              </button>
              <button
                onClick={() => setActiveTab('all')}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: activeTab === 'all' ? '#EFF6FF' : 'transparent',
                  color: activeTab === 'all' ? '#1D4ED8' : '#64748B'
                }}
              >
                All applications · {counts.all}
              </button>
            </div>
          </div>
          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Oldest pending application: 29 Oct 2026</span>
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search applicant or social handle"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 12px 7px 34px',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#1E293B',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <select
            value={platformFilter}
            onChange={e => setPlatformFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#334155',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL">All platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="YouTube">YouTube</option>
          </select>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#334155',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL">All categories</option>
            <option value="Beauty & lifestyle">Beauty & lifestyle</option>
            <option value="Travel & outdoor">Travel & outdoor</option>
            <option value="Food & home">Food & home</option>
            <option value="Technology">Technology</option>
            <option value="Fitness & wellness">Fitness & wellness</option>
            <option value="Lifestyle">Lifestyle</option>
          </select>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#334155',
              backgroundColor: '#FFFFFF'
            }}
          >
            <span>Oct 2026</span>
          </div>

          <button
            onClick={() => {
              setSearchQuery('');
              setPlatformFilter('ALL');
              setCategoryFilter('ALL');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              border: '1px solid #E2E8F0',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#64748B',
              backgroundColor: '#FFFFFF',
              cursor: 'pointer'
            }}
          >
            <SlidersHorizontal size={13} />
            <span>More filters</span>
          </button>
        </div>

        {/* Applications Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Applicant</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Platform / Audience</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Submitted</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '12px 20px', fontWeight: 600 }}>Review Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                    No applications found in this view.
                  </td>
                </tr>
              ) : (
                filteredApplications.map((app, idx) => (
                  <tr
                    key={app.id}
                    style={{
                      borderBottom: idx === filteredApplications.length - 1 ? 'none' : '1px solid #F1F5F9',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                  >
                    {/* Applicant */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: app.avatarColor,
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 600,
                            fontSize: '12px'
                          }}
                        >
                          {app.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: '#0F172A' }}>{app.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            {app.handle} · {app.city}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Platform / Audience */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{app.platform}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>
                        {app.followers} · {app.engagementRate}
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 500, color: '#334155' }}>{app.category}</div>
                    </td>

                    {/* Submitted */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{app.submittedTime}</div>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>2026 · NPT</div>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px 20px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor:
                            app.status === 'Approved' ? '#ECFDF5' : app.status === 'Rejected' ? '#FEE2E2' : '#FEF3C7',
                          color:
                            app.status === 'Approved' ? '#065F46' : app.status === 'Rejected' ? '#991B1B' : '#92400E',
                          border:
                            app.status === 'Approved'
                              ? '1px solid #A7F3D0'
                              : app.status === 'Rejected'
                              ? '1px solid #FECACA'
                              : '1px solid #FDE68A'
                        }}
                      >
                        {app.status}
                      </span>
                    </td>

                    {/* Review Actions */}
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          onClick={() => {
                            setDecisionApp(app);
                            setIsDecisionModalOpen(true);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#0B4EA2',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '12px'
                          }}
                        >
                          Approve / Reject
                        </button>
                        <span style={{ color: '#CBD5E1' }}>•</span>
                        <button
                          onClick={() => setSelectedApp(app)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#64748B',
                            fontWeight: 500,
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '12px'
                          }}
                        >
                          View application
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#64748B' }}>
            Showing 1-{filteredApplications.length} of {counts.pending} pending applications
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748B' }}>10 per page</span>
            <button
              disabled
              style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}
            >
              Previous
            </button>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#0F172A' }}>1 of 1</span>
            <button
              disabled
              style={{ padding: '4px 10px', border: '1px solid #E2E8F0', borderRadius: '5px', backgroundColor: '#FFFFFF', color: '#94A3B8', fontSize: '11px', cursor: 'not-allowed' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Split Section: Applicant Spotlight & Review Checklist */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        {/* Left: Applicant Spotlight */}
        {spotlightApp && (
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Applicant spotlight</h3>
              <span style={{ fontSize: '11px', color: '#94A3B8' }}>Most recent application</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '10px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>{spotlightApp.name}</div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  {spotlightApp.category} · {spotlightApp.city}
                </div>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '12px',
                  backgroundColor: '#FEF3C7',
                  color: '#92400E',
                  border: '1px solid #FDE68A'
                }}
              >
                {spotlightApp.status}
              </span>
            </div>

            <p style={{ fontSize: '12.5px', fontStyle: 'italic', color: '#475569', margin: '14px 0', lineHeight: '1.5' }}>
              "{spotlightApp.quote}"
            </p>

            <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', padding: '12px 0', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{spotlightApp.nepalAudiencePct}</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Nepal audience</div>
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{spotlightApp.engagementRate}</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Engagement rate</div>
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Check size={14} /> Verified
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Social profile</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setSelectedApp(spotlightApp)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#0B4EA2',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Review application
              </button>
              <button
                onClick={() => setRequestInfoApp(spotlightApp)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  border: '1px solid #CBD5E1',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Request information
              </button>
            </div>
          </div>
        )}

        {/* Right: Review Checklist */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', margin: 0 }}>Review checklist</h3>
            <span style={{ fontSize: '11px', color: '#94A3B8' }}>Partnership policy</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12.5px', color: '#334155' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={14} color="#10B981" />
              <span>Verify social profile ownership and contact details.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={14} color="#10B981" />
              <span>Check audience location, growth and authentic engagement.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={14} color="#10B981" />
              <span>Review recent content for brand and category fit.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={14} color="#10B981" />
              <span>Confirm commission terms before activating the creator.</span>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <a href="#policy" style={{ fontSize: '12px', color: '#0B4EA2', fontWeight: 600, textDecoration: 'none' }}>
              View application policy →
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94A3B8' }}>
        <span>Example data · 01 Nov 2026, 10:30 NPT · All amounts in NPR</span>
        <span>Everest Pasal / Operations</span>
      </div>

      {/* Decision Modal: Approve / Reject */}
      {isDecisionModalOpen && decisionApp && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setIsDecisionModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>Review Application: {decisionApp.name}</h3>
              <button onClick={() => setIsDecisionModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px', color: '#334155' }}>
              <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', marginBottom: '14px' }}>
                <div><strong>Creator:</strong> {decisionApp.name} ({decisionApp.handle})</div>
                <div style={{ marginTop: '4px' }}><strong>Audience:</strong> {decisionApp.followers} ({decisionApp.platform})</div>
                <div style={{ marginTop: '4px' }}><strong>Category:</strong> {decisionApp.category}</div>
              </div>
              <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#64748B' }}>
                Approving this application will convert the creator into an Active Influencer Partner, generate their tracking links, and issue their primary referral discount code.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => handleReject(decisionApp.id)}
                  style={{ padding: '8px 16px', backgroundColor: '#FEE2E2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Reject Application
                </button>
                <button
                  onClick={() => handleApprove(decisionApp.id)}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Approve Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Application Modal */}
      {selectedApp && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setSelectedApp(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '560px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: selectedApp.avatarColor, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                  {selectedApp.name.charAt(0)}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>{selectedApp.name}</h3>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{selectedApp.handle} · {selectedApp.city}</div>
                </div>
              </div>
              <button onClick={() => setSelectedApp(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px', fontSize: '13px' }}>
              <div style={{ fontStyle: 'italic', color: '#475569', marginBottom: '16px', padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px' }}>
                "{selectedApp.quote}"
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', color: '#334155', marginBottom: '16px' }}>
                <div><strong>Platform:</strong> {selectedApp.platform}</div>
                <div><strong>Followers:</strong> {selectedApp.followers}</div>
                <div><strong>Engagement Rate:</strong> {selectedApp.engagementRate}</div>
                <div><strong>Nepal Audience:</strong> {selectedApp.nepalAudiencePct}</div>
                <div><strong>Email:</strong> {selectedApp.email}</div>
                <div><strong>Phone:</strong> {selectedApp.phone}</div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    handleReject(selectedApp.id);
                  }}
                  style={{ padding: '8px 14px', backgroundColor: '#FEE2E2', color: '#991B1B', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Reject
                </button>
                <button
                  onClick={() => {
                    handleApprove(selectedApp.id);
                  }}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Approve Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Creator Modal */}
      {isInviteModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setIsInviteModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Invite Creator to Partner Program</h3>
              <button onClick={() => setIsInviteModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Creator Email or Handle *</label>
                <input
                  type="text"
                  placeholder="e.g. creator@example.test or @handle"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Target Campaign</label>
                <select style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box', backgroundColor: '#FFFFFF' }}>
                  <option>Tihar Glow 2026</option>
                  <option>Tech Week</option>
                  <option>Everyday Essentials</option>
                  <option>11.11 Mega Deals</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setIsInviteModalOpen(false)}
                  style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => setIsInviteModalOpen(false)}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Send Invitation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Information Modal */}
      {requestInfoApp && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setRequestInfoApp(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0F172A' }}>Request Info: {requestInfoApp.name}</h3>
              <button onClick={() => setRequestInfoApp(null)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Message to Applicant</label>
              <textarea
                rows={4}
                placeholder="Please provide your latest 30-day analytics screenshot showing Nepal geographic audience breakdown..."
                value={requestNote}
                onChange={e => setRequestNote(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #CBD5E1', borderRadius: '6px', fontSize: '12px', boxSizing: 'border-box' }}
              />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button
                  onClick={() => setRequestInfoApp(null)}
                  style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', color: '#475569', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => setRequestInfoApp(null)}
                  style={{ padding: '8px 18px', backgroundColor: '#0B4EA2', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Send Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminInfluencerApplicationsPage;
