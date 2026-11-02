import React, { useState, useMemo, useEffect } from 'react';
import { 
  Bell, Plus, Send, AlertTriangle, Sparkles, 
  CheckCircle2, Clock, X, Eye, ShieldAlert, 
  Building2, Users, Trash2, StopCircle, Radio,
  Search, Filter, Check, Calendar, AlertOctagon,
  Info, ExternalLink, ArrowRight, RefreshCw, Smartphone
} from 'lucide-react';

const INITIAL_BROADCASTS = [
  {
    id: 'BRD-401',
    title: 'Scheduled Cloud Maintenance — 04 Nov (02:00 AM - 04:00 AM IST)',
    message: 'Moliaan Central Database clusters will undergo minor kernel patching. Front desk offline sync mode will remain active with local caching.',
    type: 'CRITICAL_BANNER',
    scope: 'ALL_PROPERTIES',
    targetDetail: 'All 64 Active Hotels',
    status: 'ACTIVE',
    sentAt: '2026-11-02 10:00 AM',
    expiresAt: '2026-11-04 05:00 AM',
    reach: 64,
    deliveryRate: '100%',
    dismissible: false,
    author: 'Super Admin Root'
  },
  {
    id: 'BRD-400',
    title: 'New Feature: Quick WhatsApp E-Invoice Generation Active',
    message: 'You can now dispatch PDF checkout bills directly to guest WhatsApp with dynamic UPI QR code enabled in Hotel Settings.',
    type: 'FEATURE_UPDATE',
    scope: 'TIER_SPECIFIC',
    targetDetail: 'Professional & Enterprise Tiers (56 Hotels)',
    status: 'ACTIVE',
    sentAt: '2026-10-28 11:30 AM',
    expiresAt: '2026-11-15 11:59 PM',
    reach: 56,
    deliveryRate: '98.2%',
    dismissible: true,
    author: 'Product Engineering'
  },
  {
    id: 'BRD-399',
    title: 'Mandatory GST HSN/SAC Code Verification Due',
    message: 'Please ensure your SAC code 996331 is verified under Taxes & GST Rules before generating November monthly reports.',
    type: 'COMPLIANCE_NOTICE',
    scope: 'ALL_PROPERTIES',
    targetDetail: 'All 64 Active Hotels',
    status: 'EXPIRED',
    sentAt: '2026-10-15 09:00 AM',
    expiresAt: '2026-10-31 11:59 PM',
    reach: 64,
    deliveryRate: '100%',
    dismissible: true,
    author: 'Compliance & Legal'
  },
  {
    id: 'BRD-398',
    title: 'Scheduled Payment Gateway SSL Handshake Update',
    message: 'Razorpay and UPI AutoPay certificates will be rotated on Nov 08 at 03:00 AM IST. No downtime expected for front desk billing terminals.',
    type: 'SYSTEM_TIP',
    scope: 'ALL_PROPERTIES',
    targetDetail: 'All 64 Active Hotels',
    status: 'SCHEDULED',
    sentAt: '2026-11-08 03:00 AM',
    expiresAt: '2026-11-09 12:00 PM',
    reach: 64,
    deliveryRate: 'Pending',
    dismissible: true,
    author: 'Security Operations'
  },
  {
    id: 'BRD-397',
    title: 'High-Volume Banquet Billing Telemetry Overload Warning',
    message: 'Front desk terminal POS-02 reported anomalous queue buffer backlog. Please ensure local LAN router is power-cycled.',
    type: 'CRITICAL_BANNER',
    scope: 'TARGETED_HOTEL',
    targetDetail: 'Grand Imperial Palace (HTL-101)',
    status: 'REVOKED',
    sentAt: '2026-10-22 04:15 PM',
    expiresAt: '2026-10-23 11:59 PM',
    reach: 1,
    deliveryRate: '100%',
    dismissible: false,
    author: 'System Diagnostic Daemon'
  }
];

const TARGET_HOTELS = [
  { id: 'HTL-101', name: 'Grand Imperial Palace', city: 'Jaipur, Rajasthan' },
  { id: 'HTL-102', name: 'Sea Mist Residency', city: 'Calangute, Goa' },
  { id: 'HTL-104', name: 'Hotel Royal Orchid', city: 'Bhopal, MP' },
  { id: 'HTL-105', name: 'The Urban Loft Suites', city: 'Bengaluru, Karnataka' },
  { id: 'HTL-106', name: 'Hilltop Heritage Resort', city: 'Shimla, HP' },
  { id: 'HTL-107', name: 'Sunset Palms Beach Resort', city: 'Kovalam, Kerala' }
];

export default function BroadcastManager() {
  const [broadcasts, setBroadcasts] = useState(INITIAL_BROADCASTS);
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);
  const [previewBroadcast, setPreviewBroadcast] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');
  const [toastMessage, setToastMessage] = useState('');

  // New Broadcast Form State
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newType, setNewType] = useState('FEATURE_UPDATE');
  const [newScope, setNewScope] = useState('ALL_PROPERTIES');
  const [selectedTier, setSelectedTier] = useState('ENTERPRISE_ONLY');
  const [selectedHotelId, setSelectedHotelId] = useState('HTL-101');
  const [startDateTime, setStartDateTime] = useState('Immediate (Now)');
  const [expiryDays, setExpiryDays] = useState('7');
  const [isDismissible, setIsDismissible] = useState(true);

  // Toast message timeout
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // KPIs
  const kpis = useMemo(() => {
    const activeBroadcasts = broadcasts.filter(b => b.status === 'ACTIVE').length;
    const deliveredCount = 4892;
    const criticalBanners = broadcasts.filter(b => b.type === 'CRITICAL_BANNER' && b.status === 'ACTIVE').length;
    const scheduledCount = broadcasts.filter(b => b.status === 'SCHEDULED').length;

    return {
      activeBroadcasts,
      deliveredCount: deliveredCount.toLocaleString(),
      criticalBanners,
      scheduledCount
    };
  }, [broadcasts]);

  // Filtered broadcast items
  const filteredBroadcasts = useMemo(() => {
    return broadcasts.filter(b => {
      // 1. Tab Filter
      if (activeTab === 'ACTIVE' && b.status !== 'ACTIVE') return false;
      if (activeTab === 'CRITICAL' && b.type !== 'CRITICAL_BANNER') return false;
      if (activeTab === 'SCHEDULED' && b.status !== 'SCHEDULED') return false;
      if (activeTab === 'EXPIRED_REVOKED' && b.status !== 'EXPIRED' && b.status !== 'REVOKED') return false;

      // 2. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = b.id.toLowerCase().includes(q);
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchMsg = b.message.toLowerCase().includes(q);
        const matchTarget = b.targetDetail.toLowerCase().includes(q);
        if (!matchId && !matchTitle && !matchMsg && !matchTarget) {
          return false;
        }
      }

      return true;
    });
  }, [broadcasts, activeTab, searchQuery]);

  // Handlers
  const handleCreateBroadcast = (e) => {
    e.preventDefault();

    let detailStr = 'All 64 Active Hotels';
    let reachEstimate = 64;

    if (newScope === 'TIER_SPECIFIC') {
      if (selectedTier === 'ENTERPRISE_ONLY') {
        detailStr = 'Enterprise Tier Only (18 Hotels)';
        reachEstimate = 18;
      } else if (selectedTier === 'PROFESSIONAL_ONLY') {
        detailStr = 'Professional Tier Only (38 Hotels)';
        reachEstimate = 38;
      } else {
        detailStr = 'Starter Tier Only (8 Hotels)';
        reachEstimate = 8;
      }
    } else if (newScope === 'TARGETED_HOTEL') {
      const htl = TARGET_HOTELS.find(h => h.id === selectedHotelId) || TARGET_HOTELS[0];
      detailStr = `${htl.name} (${htl.id})`;
      reachEstimate = 1;
    }

    const created = {
      id: `BRD-${Math.floor(400 + Math.random() * 900)}`,
      title: newTitle,
      message: newMessage,
      type: newType,
      scope: newScope,
      targetDetail: detailStr,
      status: startDateTime.includes('Schedule') ? 'SCHEDULED' : 'ACTIVE',
      sentAt: '2026-11-02 15:00 PM',
      expiresAt: `In ${expiryDays} Days`,
      reach: reachEstimate,
      deliveryRate: startDateTime.includes('Schedule') ? 'Pending' : '100%',
      dismissible: isDismissible,
      author: 'Super Admin Root'
    };

    setBroadcasts([created, ...broadcasts]);
    setIsComposeModalOpen(false);
    setNewTitle('');
    setNewMessage('');
    setToastMessage(`Broadcast "${created.title}" successfully dispatched to ${detailStr}.`);
  };

  const handleRevokeBroadcast = (id) => {
    setBroadcasts(prev => prev.map(b => b.id === id ? { ...b, status: 'REVOKED' } : b));
    setToastMessage(`Broadcast ${id} has been deactivated immediately across all merchant terminals.`);
  };

  const handleDeleteBroadcast = (id) => {
    setBroadcasts(prev => prev.filter(b => b.id !== id));
    setToastMessage(`Broadcast record ${id} removed from audit archive.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-150">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md text-xs font-semibold animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-white tracking-tight">Broadcast Alerts & Notifications</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                <Radio className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
                <span>GLOBAL CHANNEL</span>
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                SOCKET-IO LIVE SYNC
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Push real-time banners, maintenance downtime alerts, and feature popups to hotel operator screens.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsComposeModalOpen(true)}
          className="h-10 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Compose Global Broadcast</span>
        </button>
      </div>

      {/* 4 Telemetry KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Active Live Broadcasts */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Broadcasts</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">{kpis.activeBroadcasts} Live Now</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-emerald-400 font-semibold">Displaying on Terminals</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Total Delivered Messages */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Delivered</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Send className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-blue-400 tracking-tight">{kpis.deliveredCount}</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-emerald-400 font-bold">99.4%</span>
              <span>merchant receipt confirmation</span>
            </div>
          </div>
        </div>

        {/* KPI 3: High-Priority Critical Banners */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Critical Banners</span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-rose-400 tracking-tight">{kpis.criticalBanners} Active</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-rose-400 font-bold">Sticky:</span>
              <span>Non-dismissible notices</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Total Scheduled Announcements */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Scheduled Queue</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">{kpis.scheduledCount} Queued</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-amber-400 font-bold">Automated:</span>
              <span>dispatches on timestamp</span>
            </div>
          </div>
        </div>

      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md space-y-4">
        
        {/* Filter Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ALL'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60'
              }`}
            >
              All Alerts ({broadcasts.length})
            </button>

            <button
              onClick={() => setActiveTab('ACTIVE')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'ACTIVE'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-emerald-400/90 hover:text-emerald-300 border border-emerald-500/20'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Active ({broadcasts.filter(b => b.status === 'ACTIVE').length})
            </button>

            <button
              onClick={() => setActiveTab('CRITICAL')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'CRITICAL'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-500/20'
                  : 'bg-slate-800/80 text-rose-400/90 hover:text-rose-300 border border-rose-500/20'
              }`}
            >
              Critical Banners ({broadcasts.filter(b => b.type === 'CRITICAL_BANNER').length})
            </button>

            <button
              onClick={() => setActiveTab('SCHEDULED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'SCHEDULED'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
                  : 'bg-slate-800/80 text-amber-400/90 hover:text-amber-300 border border-amber-500/20'
              }`}
            >
              Scheduled ({broadcasts.filter(b => b.status === 'SCHEDULED').length})
            </button>

            <button
              onClick={() => setActiveTab('EXPIRED_REVOKED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'EXPIRED_REVOKED'
                  ? 'bg-slate-700 text-white'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60'
              }`}
            >
              Expired / Revoked ({broadcasts.filter(b => b.status === 'EXPIRED' || b.status === 'REVOKED').length})
            </button>
          </div>
        </div>

        {/* Instant Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Broadcast ID, Title, Alert Message, or Target Property..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-24 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs px-1.5 py-0.5 rounded bg-slate-800"
            >
              Clear
            </button>
          )}
        </div>

      </div>

      {/* Main Broadcast Data Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md">
        
        {/* Table Title Bar */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Dispatched Broadcast Feed
            </h2>
            <span className="text-[11px] text-slate-500 font-mono">
              ({filteredBroadcasts.length} records shown)
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Real-time WebSocket heartbeat active</span>
          </div>
        </div>

        {/* Fluid Responsive Table Scroll Wrapper */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[980px]">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Broadcast ID & Type</th>
                <th className="py-3.5 px-4 min-w-[320px]">Title & Message Body</th>
                <th className="py-3.5 px-3">Target Scope</th>
                <th className="py-3.5 px-3">Schedule & Validity</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-sans">
              {filteredBroadcasts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <Bell className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                    <p className="font-semibold text-slate-400">No matching broadcast alerts found.</p>
                    <p className="text-xs text-slate-500 mt-1">Try modifying search filters or dispatch a new alert.</p>
                  </td>
                </tr>
              ) : (
                filteredBroadcasts.map((b) => {
                  const isCritical = b.type === 'CRITICAL_BANNER';
                  const isFeature = b.type === 'FEATURE_UPDATE';
                  const isCompliance = b.type === 'COMPLIANCE_NOTICE';
                  const isTip = b.type === 'SYSTEM_TIP';

                  return (
                    <tr 
                      key={b.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isCritical && b.status === 'ACTIVE' ? 'bg-rose-950/10' : ''
                      }`}
                    >
                      {/* 1. ID & Type Badge */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono font-bold text-white text-xs">
                          {b.id}
                        </div>
                        <div className="mt-1">
                          {isCritical && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                              <AlertOctagon className="w-2.5 h-2.5" />
                              CRITICAL BANNER
                            </span>
                          )}
                          {isFeature && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
                              <Sparkles className="w-2.5 h-2.5" />
                              FEATURE POPUP
                            </span>
                          )}
                          {isCompliance && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              COMPLIANCE
                            </span>
                          )}
                          {isTip && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              <Info className="w-2.5 h-2.5" />
                              SYSTEM TIP
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-1">
                          By: {b.author}
                        </div>
                      </td>

                      {/* 2. Title & Message */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-slate-100 text-xs">
                          {b.title}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 font-medium leading-relaxed">
                          {b.message}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            b.dismissible 
                              ? 'bg-slate-800 text-slate-400 border-slate-700' 
                              : 'bg-rose-950/40 text-rose-300 border-rose-500/30 font-bold'
                          }`}>
                            {b.dismissible ? 'Dismissible by Staff' : 'Sticky: Non-Dismissible'}
                          </span>
                        </div>
                      </td>

                      {/* 3. Target Scope */}
                      <td className="py-3.5 px-3 align-top">
                        <div className="font-semibold text-slate-200">
                          {b.targetDetail}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-500" />
                          <span>Scope: {b.scope}</span>
                        </div>
                        <div className="text-[10px] text-blue-400 font-medium mt-1">
                          Estimated Reach: {b.reach} Properties
                        </div>
                      </td>

                      {/* 4. Schedule & Timings */}
                      <td className="py-3.5 px-3 align-top font-mono">
                        <div className="text-xs text-slate-300 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{b.sentAt}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          Expires: <span className="text-slate-300">{b.expiresAt}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">
                          Delivery Rate: {b.deliveryRate}
                        </div>
                      </td>

                      {/* 5. Status Badge */}
                      <td className="py-3.5 px-3 align-top">
                        {b.status === 'ACTIVE' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            ACTIVE LIVE
                          </span>
                        )}
                        {b.status === 'SCHEDULED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <Clock className="w-3 h-3" />
                            SCHEDULED
                          </span>
                        )}
                        {b.status === 'EXPIRED' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">
                            EXPIRED
                          </span>
                        )}
                        {b.status === 'REVOKED' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            REVOKED
                          </span>
                        )}
                      </td>

                      {/* 6. Actions */}
                      <td className="py-3.5 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Preview Button */}
                          <button
                            onClick={() => setPreviewBroadcast(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
                            title="Preview Merchant View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>

                          {/* Revoke Button if Active */}
                          {b.status === 'ACTIVE' && (
                            <button
                              onClick={() => handleRevokeBroadcast(b.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 rounded-xl text-xs font-semibold transition-all"
                              title="Revoke / Deactivate Alert Immediately"
                            >
                              <StopCircle className="w-3.5 h-3.5" />
                              <span>Revoke</span>
                            </button>
                          )}

                          {/* Delete Button */}
                          <button
                            onClick={() => handleDeleteBroadcast(b.id)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border border-slate-700 rounded-xl transition-colors"
                            title="Delete Broadcast"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-medium text-slate-300">
              Merchant ERP client pings check for pending broadcasts every 30 seconds.
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Moliaan Notification Gateway v3.1
          </span>
        </div>

      </div>

      {/* Compose Broadcast Modal / Form */}
      {isComposeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Compose Merchant Broadcast Alert
                  </h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Configure alert severity, target merchant scope, and delivery schedule.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setIsComposeModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateBroadcast} className="flex-1 overflow-y-auto p-6 space-y-4">
              
              {/* Alert Title */}
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Broadcast Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Scheduled Cloud Maintenance — Tonight 02:00 AM IST"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>

              {/* Message Content */}
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                  Message Content / Operational Body *
                </label>
                <textarea
                  rows={3}
                  required
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Provide explicit instructions or operational details for front desk and billing operators..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium resize-none leading-relaxed"
                />
              </div>

              {/* Grid: Alert Type & Target Audience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Alert Type Selector */}
                <div>
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Alert Message Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="CRITICAL_BANNER">Critical Banner (Red Top Bar, High Urgency)</option>
                    <option value="FEATURE_UPDATE">Feature Announcement (Blue Popup Modal)</option>
                    <option value="COMPLIANCE_NOTICE">Compliance Notice (Amber Box / Tax Notice)</option>
                    <option value="SYSTEM_TIP">System Tip / Advisory (Subtle Banner)</option>
                  </select>
                </div>

                {/* Target Audience Scope */}
                <div>
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Target Audience Scope
                  </label>
                  <select
                    value={newScope}
                    onChange={(e) => setNewScope(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ALL_PROPERTIES">All Hotel Properties (Global Fleet - 64 Hotels)</option>
                    <option value="TIER_SPECIFIC">Specific Subscription Tier Only</option>
                    <option value="TARGETED_HOTEL">Targeted Single Hotel (Property Code)</option>
                  </select>
                </div>

              </div>

              {/* Dynamic Target Selectors */}
              {newScope === 'TIER_SPECIFIC' && (
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <label className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
                    Select Eligible Subscription Tier:
                  </label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ENTERPRISE_ONLY">Enterprise Tier Only (18 Hotels)</option>
                    <option value="PROFESSIONAL_ONLY">Professional Tier Only (38 Hotels)</option>
                    <option value="STARTER_ONLY">Starter Tier Only (8 Hotels)</option>
                  </select>
                </div>
              )}

              {newScope === 'TARGETED_HOTEL' && (
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
                  <label className="text-xs font-bold text-purple-400 uppercase tracking-wider block">
                    Select Target Merchant Property:
                  </label>
                  <select
                    value={selectedHotelId}
                    onChange={(e) => setSelectedHotelId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    {TARGET_HOTELS.map((htl) => (
                      <option key={htl.id} value={htl.id}>
                        {htl.name} — [{htl.id}] ({htl.city})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Schedule and Expiry Timing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Start Timing
                  </label>
                  <select
                    value={startDateTime}
                    onChange={(e) => setStartDateTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Immediate (Now)">Immediate (Now)</option>
                    <option value="Schedule for Tonight 02:00 AM IST">Schedule for Tonight (02:00 AM IST)</option>
                    <option value="Schedule for Tomorrow 09:00 AM IST">Schedule for Tomorrow (09:00 AM IST)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Display Validity / Auto-Expire
                  </label>
                  <select
                    value={expiryDays}
                    onChange={(e) => setExpiryDays(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="2">2 Days (Quick maintenance alert)</option>
                    <option value="7">7 Days (Standard announcement)</option>
                    <option value="14">14 Days (Feature release note)</option>
                    <option value="30">30 Days (Compliance / Tax change notice)</option>
                  </select>
                </div>
              </div>

              {/* Sticky / Dismissible Checkbox */}
              <label className="flex items-center gap-3 p-3 bg-slate-950/60 border border-slate-800 rounded-xl cursor-pointer hover:bg-slate-950 transition-colors">
                <input
                  type="checkbox"
                  checked={isDismissible}
                  onChange={(e) => setIsDismissible(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded bg-slate-800 border-slate-700 focus:ring-0"
                />
                <div>
                  <span className="text-xs font-semibold text-slate-200 block">
                    Allow hotel staff to dismiss / close alert
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Uncheck to force a persistent sticky banner that remains until manually revoked.
                  </span>
                </div>
              </label>

              {/* Submit / Cancel Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsComposeModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/20 transition-all flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Push Broadcast Instantly</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* High-Fidelity Merchant View Preview Modal */}
      {previewBroadcast && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-slate-100">
            
            {/* Preview Toolbar */}
            <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Hotel Terminal Display Simulation
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  {previewBroadcast.type}
                </span>
              </div>
              <button 
                onClick={() => setPreviewBroadcast(null)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated Hotel Screen Canvas */}
            <div className="p-6 bg-slate-950/90 space-y-4">
              
              <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Target Audience: <strong className="text-slate-200">{previewBroadcast.targetDetail}</strong></span>
                <span>Reach: {previewBroadcast.reach} Properties</span>
              </div>

              {/* 1. CRITICAL BANNER PREVIEW */}
              {previewBroadcast.type === 'CRITICAL_BANNER' && (
                <div className="rounded-2xl border-2 border-rose-500/50 bg-rose-950/40 p-4 shadow-xl space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider">
                      <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{previewBroadcast.title}</span>
                    </div>
                    {!previewBroadcast.dismissible && (
                      <span className="text-[9px] font-mono font-bold bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30 shrink-0">
                        STICKY ALERT
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-rose-200/90 leading-relaxed font-medium">
                    {previewBroadcast.message}
                  </p>
                  <div className="pt-2 flex items-center justify-between text-[10px] text-rose-300/80 font-mono">
                    <span>Moliaan Super Admin Alert #{previewBroadcast.id}</span>
                    <span>Valid until {previewBroadcast.expiresAt}</span>
                  </div>
                </div>
              )}

              {/* 2. FEATURE UPDATE PREVIEW */}
              {previewBroadcast.type === 'FEATURE_UPDATE' && (
                <div className="rounded-2xl border border-blue-500/40 bg-slate-900 p-5 shadow-2xl space-y-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">New Platform Feature</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{previewBroadcast.title}</h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {previewBroadcast.message}
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <button className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
                      Explore Feature Now
                    </button>
                    {previewBroadcast.dismissible && (
                      <button className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* 3. COMPLIANCE NOTICE PREVIEW */}
              {previewBroadcast.type === 'COMPLIANCE_NOTICE' && (
                <div className="rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 shadow-xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{previewBroadcast.title}</span>
                  </div>
                  <p className="text-xs text-amber-200/90 leading-relaxed font-medium">
                    {previewBroadcast.message}
                  </p>
                  <div className="pt-1 text-[10px] text-amber-400/80 font-mono">
                    Statutory Compliance Requirement • Mandatory Action
                  </div>
                </div>
              )}

              {/* 4. SYSTEM TIP PREVIEW */}
              {previewBroadcast.type === 'SYSTEM_TIP' && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 shadow-lg space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                    <Info className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{previewBroadcast.title}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {previewBroadcast.message}
                  </p>
                </div>
              )}

            </div>

            {/* Modal Close Footer */}
            <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Simulated in 100% merchant fidelity mode.
              </span>
              <button
                onClick={() => setPreviewBroadcast(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-colors"
              >
                Close Preview
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
