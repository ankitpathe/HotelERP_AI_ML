import React, { useState, useMemo } from 'react';
import { 
  Building2, Search, Filter, Plus, CheckCircle2, 
  AlertTriangle, Clock, X, ExternalLink, ShieldAlert, 
  ShieldCheck, RefreshCw, MoreVertical, Phone, Mail, 
  MapPin, BedDouble, IndianRupee, Key, Lock, ArrowUpRight,
  TrendingUp, Users, Calendar, SlidersHorizontal, ChevronRight,
  Check, Power, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const INITIAL_PROPERTIES = [
  {
    id: 'HTL-101',
    name: 'Grand Imperial Palace',
    city: 'Jaipur, Rajasthan',
    owner: 'Vikramaditya Roy',
    phone: '+91 98290 11223',
    email: 'roy@grandimperial.com',
    rooms: 54,
    staffCount: 16,
    plan: 'Enterprise',
    billingCycle: 'Annual',
    mrr: 8999,
    status: 'ACTIVE',
    validTill: '28 Oct 2027',
    lastActive: 'Just now',
    turnoverToday: 48500,
    shiftStatus: 'Morning Shift Open',
    cloudNode: 'Cluster-01 (AP-SOUTH)'
  },
  {
    id: 'HTL-102',
    name: 'Sea Mist Residency',
    city: 'Calangute, Goa',
    owner: 'Alok Fernandes',
    phone: '+91 98221 44556',
    email: 'fernandes@seamistgoa.com',
    rooms: 28,
    staffCount: 9,
    plan: 'Professional',
    billingCycle: 'Monthly',
    mrr: 4999,
    status: 'ACTIVE',
    validTill: '14 Nov 2026',
    lastActive: '5m ago',
    turnoverToday: 24200,
    shiftStatus: 'Shift Closed (Night Audit Done)',
    cloudNode: 'Cluster-02 (AP-WEST)'
  },
  {
    id: 'HTL-103',
    name: 'Valley View Inn',
    city: 'Manali, Himachal Pradesh',
    owner: 'Sanjay Thakur',
    phone: '+91 94180 88990',
    email: 'thakur@valleyviewmanali.in',
    rooms: 18,
    staffCount: 6,
    plan: 'Starter',
    billingCycle: 'Trial',
    mrr: 2499,
    status: 'TRIAL',
    validTill: '06 Nov 2026',
    lastActive: '12m ago',
    turnoverToday: 12400,
    shiftStatus: 'Front Desk Active',
    cloudNode: 'Cluster-01 (AP-SOUTH)'
  },
  {
    id: 'HTL-104',
    name: 'Hotel Royal Orchid',
    city: 'Indore, Madhya Pradesh',
    owner: 'Pradeep Sharma',
    phone: '+91 98260 77112',
    email: 'sharma@royalorchidindore.com',
    rooms: 42,
    staffCount: 12,
    plan: 'Professional',
    billingCycle: 'Monthly',
    mrr: 4999,
    status: 'PAYMENT_DUE',
    validTill: '31 Oct 2026',
    lastActive: '1h ago',
    turnoverToday: 31000,
    shiftStatus: 'Day Shift Active',
    cloudNode: 'Cluster-01 (AP-SOUTH)'
  },
  {
    id: 'HTL-105',
    name: 'The Urban Loft Suites',
    city: 'Bengaluru, Karnataka',
    owner: 'Kavita Nair',
    phone: '+91 98450 33445',
    email: 'kavita@urbanloftblr.com',
    rooms: 32,
    staffCount: 11,
    plan: 'Enterprise',
    billingCycle: 'Annual',
    mrr: 8999,
    status: 'ACTIVE',
    validTill: '12 Jan 2027',
    lastActive: '2m ago',
    turnoverToday: 62000,
    shiftStatus: 'Front Desk & POS Active',
    cloudNode: 'Cluster-02 (AP-WEST)'
  },
  {
    id: 'HTL-106',
    name: 'Hilltop Heritage Resort',
    city: 'Shimla, Himachal Pradesh',
    owner: 'Rajesh Bakshi',
    phone: '+91 94181 22334',
    email: 'contact@hilltopshimla.com',
    rooms: 36,
    staffCount: 10,
    plan: 'Professional',
    billingCycle: 'Monthly',
    mrr: 4999,
    status: 'SUSPENDED',
    validTill: '15 Sep 2026',
    lastActive: '45d ago',
    turnoverToday: 0,
    shiftStatus: 'Terminal Locked (Suspended)',
    cloudNode: 'Cluster-01 (AP-SOUTH)'
  }
];

export default function PropertiesList() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState('ALL');

  // Modals & Drawers
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [actionMenuPropertyId, setActionMenuPropertyId] = useState(null);

  // Sub-Action Modals
  const [extendValidityModalProperty, setExtendValidityModalProperty] = useState(null);
  const [changePlanModalProperty, setChangePlanModalProperty] = useState(null);
  const [resetPasswordModalProperty, setResetPasswordModalProperty] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // New Onboarding Form State
  const [newProp, setNewProp] = useState({
    name: '',
    id: '',
    city: '',
    owner: '',
    phone: '',
    email: '',
    rooms: 25,
    plan: 'Professional',
    initialValidity: '14 Days Free Trial'
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered List
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const matchSearch = 
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.phone.includes(searchQuery);

      const matchStatus = 
        selectedStatusTab === 'ALL' ||
        (selectedStatusTab === 'ACTIVE' && p.status === 'ACTIVE') ||
        (selectedStatusTab === 'TRIAL' && p.status === 'TRIAL') ||
        (selectedStatusTab === 'DUE' && p.status === 'PAYMENT_DUE') ||
        (selectedStatusTab === 'SUSPENDED' && p.status === 'SUSPENDED');

      return matchSearch && matchStatus;
    });
  }, [properties, searchQuery, selectedStatusTab]);

  // Actions
  const handleToggleStatus = (id) => {
    setProperties(prev => prev.map(p => {
      if (p.id === id) {
        const next = p.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        showToast(next === 'SUSPENDED' ? `Account ${p.id} (${p.name}) suspended` : `Account ${p.id} restored to Active`);
        return { 
          ...p, 
          status: next,
          shiftStatus: next === 'SUSPENDED' ? 'Terminal Locked (Suspended)' : 'Front Desk Active'
        };
      }
      return p;
    }));
    setActionMenuPropertyId(null);
  };

  const handleExtendValidity = (propertyId, days) => {
    setProperties(prev => prev.map(p => {
      if (p.id === propertyId) {
        const newValidity = `+${days} Days Extended (${new Date(Date.now() + days * 86400000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })})`;
        return { ...p, validTill: newValidity, status: p.status === 'PAYMENT_DUE' ? 'ACTIVE' : p.status };
      }
      return p;
    }));
    showToast(`Extended validity by ${days} days for ${propertyId}`);
    setExtendValidityModalProperty(null);
    setActionMenuPropertyId(null);
  };

  const handleChangePlanTier = (propertyId, newPlan) => {
    const planMRRs = {
      Starter: 2499,
      Professional: 4999,
      Enterprise: 8999
    };
    setProperties(prev => prev.map(p => {
      if (p.id === propertyId) {
        return { ...p, plan: newPlan, mrr: planMRRs[newPlan] || p.mrr };
      }
      return p;
    }));
    showToast(`Plan updated to ${newPlan} for ${propertyId}`);
    setChangePlanModalProperty(null);
    setActionMenuPropertyId(null);
  };

  const handleResetPassword = (property) => {
    showToast(`Master PIN & temporary password reset instructions sent to ${property.phone} (${property.owner})`);
    setResetPasswordModalProperty(null);
    setActionMenuPropertyId(null);
  };

  const handleImpersonateLogin = (property) => {
    showToast(`Starting Super Admin impersonation session for ${property.name} (${property.id})`);
    navigate('/admin/dashboard');
  };

  const handleCreateProperty = (e) => {
    e.preventDefault();
    const generatedId = newProp.id.trim() ? newProp.id.trim().toUpperCase() : `HTL-${Math.floor(100 + Math.random() * 900)}`;
    const created = {
      id: generatedId,
      name: newProp.name,
      city: newProp.city,
      owner: newProp.owner,
      phone: newProp.phone,
      email: newProp.email || `${generatedId.toLowerCase()}@hotel.moliaan.com`,
      rooms: Number(newProp.rooms) || 20,
      staffCount: Math.max(2, Math.round(Number(newProp.rooms) * 0.4)),
      plan: newProp.plan,
      billingCycle: 'Trial',
      mrr: newProp.plan === 'Enterprise' ? 8999 : newProp.plan === 'Professional' ? 4999 : 2499,
      status: 'TRIAL',
      validTill: newProp.initialValidity || '14 Days Free',
      lastActive: 'Just registered',
      turnoverToday: 0,
      shiftStatus: 'Provisioning Terminal',
      cloudNode: 'Cluster-01 (AP-SOUTH)'
    };
    setProperties([created, ...properties]);
    setIsOnboardModalOpen(false);
    setNewProp({ name: '', id: '', city: '', owner: '', phone: '', email: '', rooms: 25, plan: 'Professional', initialValidity: '14 Days Free Trial' });
    showToast(`Hotel ${created.name} (${created.id}) successfully onboarded!`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 select-none bg-[#0b1120] text-slate-200 min-h-screen pb-16">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 border border-blue-500/40 text-white shadow-2xl text-xs font-semibold animate-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-black text-white tracking-tight">Hotel Merchants Directory</h1>
            <span className="text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-lg">
              {properties.length} Properties
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Manage onboarding, subscriptions, validity locks, and tenant access
          </p>
        </div>

        <button
          onClick={() => setIsOnboardModalOpen(true)}
          className="h-10 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/25 active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4"/>
          <span>Onboard New Hotel</span>
        </button>
      </div>

      {/* KPI Overview Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Total Onboarded Hotels</span>
          <span className="text-xl font-black text-white block mt-0.5">
            {properties.length} Properties
          </span>
          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {properties.filter(p => p.status === 'ACTIVE').length} Active Clients
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Total Active Rooms</span>
          <span className="text-xl font-black text-white block mt-0.5 font-mono">
            {properties.reduce((a, b) => a + b.rooms, 0)} Rooms
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Avg {Math.round(properties.reduce((a, b) => a + b.rooms, 0) / (properties.length || 1))} rooms / property
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Active SaaS MRR</span>
          <span className="text-xl font-black text-emerald-400 block mt-0.5 font-mono">
            ₹ {properties.filter(p => p.status === 'ACTIVE').reduce((a, b) => a + b.mrr, 0).toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Annual: ₹ {((properties.filter(p => p.status === 'ACTIVE').reduce((a, b) => a + b.mrr, 0) * 12) / 100000).toFixed(2)} Lakhs ARR
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Expiring This Week</span>
          <span className="text-xl font-black text-amber-400 block mt-0.5 font-mono">
            {properties.filter(p => p.status === 'PAYMENT_DUE' || p.status === 'TRIAL').length} Hotels
          </span>
          <span className="text-[10px] text-amber-400 font-bold mt-1 block">
            {properties.filter(p => p.status === 'PAYMENT_DUE').length} Overdue &bull; {properties.filter(p => p.status === 'TRIAL').length} On Trial
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-88">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"/>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hotel name, code, owner, city, phone..."
            className="w-full h-10 pl-9 pr-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 transition-colors font-medium"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: 'All Properties', count: properties.length },
            { id: 'ACTIVE', label: 'Active Subscriptions', count: properties.filter(p => p.status === 'ACTIVE').length },
            { id: 'TRIAL', label: 'On Free Trial', count: properties.filter(p => p.status === 'TRIAL').length },
            { id: 'DUE', label: 'Payment Due / Grace', count: properties.filter(p => p.status === 'PAYMENT_DUE').length },
            { id: 'SUSPENDED', label: 'Suspended Accounts', count: properties.filter(p => p.status === 'SUSPENDED').length }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatusTab(tab.id)}
              className={`h-8 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedStatusTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800/80'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                selectedStatusTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Hotels Master Table (Zero Horizontal Scroll with Clean Inner Wrapper) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs text-slate-300 min-w-[760px]">
            <thead className="bg-slate-900/90 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px] tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Hotel Merchant</th>
                <th className="py-3 px-4">Owner & Contact</th>
                <th className="py-3 px-4">Rooms / Staff</th>
                <th className="py-3 px-4">Plan & MRR</th>
                <th className="py-3 px-4">Access Status</th>
                <th className="py-3 px-4">Validity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredProperties.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-slate-500">
                    <Building2 className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <span>No hotel merchant found matching your query criteria.</span>
                  </td>
                </tr>
              ) : (
                filteredProperties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/50 transition-colors group">
                    
                    {/* Hotel Name & Code */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center font-bold text-xs text-blue-400 shrink-0">
                          {p.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedProperty(p)}
                            className="font-bold text-white hover:text-blue-400 transition-colors text-left truncate max-w-[200px] block cursor-pointer"
                          >
                            {p.name}
                          </button>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5 truncate">
                            {p.id} &bull; {p.city}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Owner & Phone */}
                    <td className="py-3.5 px-4">
                      <span className="block text-slate-200 font-semibold">{p.owner}</span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{p.phone}</span>
                    </td>

                    {/* Rooms / Staff */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-white block">{p.rooms} Rooms</span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{p.staffCount} Staff Online</span>
                    </td>

                    {/* Plan Tier */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                        p.plan === 'Enterprise'
                          ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                          : p.plan === 'Professional'
                          ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      }`}>
                        {p.plan}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono block mt-1 font-semibold">
                        ₹ {p.mrr.toLocaleString('en-IN')}/mo
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                        p.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                        p.status === 'TRIAL' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                        p.status === 'PAYMENT_DUE' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' :
                        'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          p.status === 'ACTIVE' ? 'bg-emerald-400' :
                          p.status === 'TRIAL' ? 'bg-amber-400 animate-pulse' :
                          p.status === 'PAYMENT_DUE' ? 'bg-rose-400 animate-ping' :
                          'bg-slate-500'
                        }`} />
                        {p.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Validity Expiry */}
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-mono text-slate-200 block">{p.validTill}</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">Ping: {p.lastActive}</span>
                    </td>

                    {/* Actions Menu */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 relative">
                        {/* 1-Click Impersonate */}
                        <button
                          type="button"
                          onClick={() => handleImpersonateLogin(p)}
                          className="h-7 px-2.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                          title="Open Hotel ERP in Super Admin Impersonation Session"
                        >
                          <ExternalLink className="w-3 h-3"/>
                          <span>Login</span>
                        </button>

                        {/* More Menu Toggle */}
                        <button
                          type="button"
                          onClick={() => setActionMenuPropertyId(actionMenuPropertyId === p.id ? null : p.id)}
                          className="w-7 h-7 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg flex items-center justify-center transition-colors border border-slate-800 cursor-pointer"
                        >
                          <MoreVertical className="w-3.5 h-3.5"/>
                        </button>

                        {/* Dropdown Menu */}
                        {actionMenuPropertyId === p.id && (
                          <>
                            <div 
                              className="fixed inset-0 z-30" 
                              onClick={() => setActionMenuPropertyId(null)} 
                            />
                            <div className="absolute right-0 top-8 w-52 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-1.5 z-40 text-left space-y-1 animate-in fade-in zoom-in-95 duration-150">
                              
                              <button
                                type="button"
                                onClick={() => { setSelectedProperty(p); setActionMenuPropertyId(null); }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-900 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0"/>
                                <span>Full Hotel Profile</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => { setExtendValidityModalProperty(p); setActionMenuPropertyId(null); }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-900 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0"/>
                                <span>Extend Trial / Validity</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => { setChangePlanModalProperty(p); setActionMenuPropertyId(null); }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-900 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400 shrink-0"/>
                                <span>Change Plan Tier</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStatus(p.id)}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] flex items-center gap-2 cursor-pointer font-medium ${
                                  p.status === 'ACTIVE' 
                                    ? 'text-rose-400 hover:bg-rose-500/10' 
                                    : 'text-emerald-400 hover:bg-emerald-500/10'
                                }`}
                              >
                                {p.status === 'ACTIVE' ? (
                                  <>
                                    <Lock className="w-3.5 h-3.5 shrink-0"/>
                                    <span>Suspend Account</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0"/>
                                    <span>Restore Account</span>
                                  </>
                                )}
                              </button>

                              <div className="border-t border-slate-800 my-1" />

                              <button
                                type="button"
                                onClick={() => { setResetPasswordModalProperty(p); setActionMenuPropertyId(null); }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-amber-400 hover:bg-amber-500/10 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Key className="w-3.5 h-3.5 shrink-0"/>
                                <span>Reset Owner Password</span>
                              </button>

                            </div>
                          </>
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

      {/* Drill-Down Property Detail Drawer / Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
                  <Building2 className="w-5 h-5"/>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{selectedProperty.name}</h3>
                  <p className="text-[11px] text-slate-400 font-mono">{selectedProperty.id} &bull; {selectedProperty.city}</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>

            {/* Quick 2x2 Telemetry Cards */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-mono">Owner / GM</span>
                <span className="font-bold text-white block">{selectedProperty.owner}</span>
                <span className="text-[10px] text-slate-400 font-mono block">{selectedProperty.phone}</span>
                <span className="text-[10px] text-slate-500 block truncate">{selectedProperty.email}</span>
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-mono">Today's ERP Turnover</span>
                <span className="font-bold text-emerald-400 block font-mono text-sm">
                  ₹ {selectedProperty.turnoverToday.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block">{selectedProperty.rooms} Rooms Active</span>
                <span className="text-[10px] text-emerald-400 font-semibold block">{selectedProperty.shiftStatus}</span>
              </div>
            </div>

            {/* Extended Telemetry Info */}
            <div className="p-3.5 bg-slate-900/40 border border-slate-800 rounded-xl space-y-2 text-xs font-medium">
              <div className="flex justify-between text-slate-400">
                <span>Subscription Plan:</span>
                <span className="font-bold text-white">{selectedProperty.plan} ({selectedProperty.billingCycle})</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Monthly Platform Fee:</span>
                <span className="font-bold text-emerald-400 font-mono">₹ {selectedProperty.mrr.toLocaleString('en-IN')}/month</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Staff Count / Logins:</span>
                <span className="font-mono text-slate-200">{selectedProperty.staffCount} Accounts Configured</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Assigned Cloud Node:</span>
                <span className="font-mono text-blue-400">{selectedProperty.cloudNode}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Account Validity:</span>
                <span className="font-mono text-slate-300">{selectedProperty.validTill}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Last Terminal Ping:</span>
                <span className="font-mono text-emerald-400">{selectedProperty.lastActive}</span>
              </div>
            </div>

            {/* Impersonate Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleImpersonateLogin(selectedProperty)}
                className="flex-1 h-11 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-600/30 cursor-pointer active:scale-95 transition-all"
              >
                <ExternalLink className="w-4 h-4"/>
                <span>Launch Merchant ERP Session</span>
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="h-11 px-4 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Onboard New Hotel Modal */}
      {isOnboardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                  <Building2 className="w-4 h-4"/>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Onboard New Hotel Merchant</h3>
                  <p className="text-[10px] text-slate-400">Deploy isolated schema and owner credentials</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsOnboardModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Hotel / Property Name *</label>
                <input
                  type="text"
                  required
                  value={newProp.name}
                  onChange={(e) => setNewProp({ ...newProp, name: e.target.value })}
                  placeholder="e.g. Radhika Grand Resort"
                  className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Property Code</label>
                  <input
                    type="text"
                    value={newProp.id}
                    onChange={(e) => setNewProp({ ...newProp, id: e.target.value })}
                    placeholder="e.g. HTL-107 (Auto)"
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Total Rooms *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newProp.rooms}
                    onChange={(e) => setNewProp({ ...newProp, rooms: e.target.value })}
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">City & State *</label>
                  <input
                    type="text"
                    required
                    value={newProp.city}
                    onChange={(e) => setNewProp({ ...newProp, city: e.target.value })}
                    placeholder="e.g. Pune, MH"
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 font-medium"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Plan Tier</label>
                  <select
                    value={newProp.plan}
                    onChange={(e) => setNewProp({ ...newProp, plan: e.target.value })}
                    className="w-full h-9 px-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 text-xs cursor-pointer"
                  >
                    <option value="Starter">Starter (₹2,499/mo)</option>
                    <option value="Professional">Professional (₹4,999/mo)</option>
                    <option value="Enterprise">Enterprise (₹8,999/mo)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Owner / GM Full Name *</label>
                <input
                  type="text"
                  required
                  value={newProp.owner}
                  onChange={(e) => setNewProp({ ...newProp, owner: e.target.value })}
                  placeholder="e.g. Nilesh Deshmukh"
                  className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    value={newProp.phone}
                    onChange={(e) => setNewProp({ ...newProp, phone: e.target.value })}
                    placeholder="+91 98200..."
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Initial Validity</label>
                  <select
                    value={newProp.initialValidity}
                    onChange={(e) => setNewProp({ ...newProp, initialValidity: e.target.value })}
                    className="w-full h-9 px-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 text-xs cursor-pointer"
                  >
                    <option value="14 Days Free Trial">14 Days Free Trial</option>
                    <option value="30 Days Grace">30 Days Grace</option>
                    <option value="1 Year Paid License">1 Year Paid License</option>
                  </select>
                </div>
              </div>

              <div className="p-2.5 bg-blue-950/30 border border-blue-900/40 rounded-xl text-[11px] text-blue-300">
                <span className="font-bold">Automated Deployment:</span> Activates PostgreSQL schema with isolated RLS, provisions merchant admin PIN, and assigns cluster node.
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md shadow-blue-600/30 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4"/>
                  <span>Deploy & Activate Merchant Account</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Extend Trial / Validity Modal */}
      {extendValidityModalProperty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Extend Account Validity</h3>
              </div>
              <button 
                type="button"
                onClick={() => setExtendValidityModalProperty(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Grant additional access validity or grace period for <strong className="text-white">{extendValidityModalProperty.name}</strong> ({extendValidityModalProperty.id}).
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleExtendValidity(extendValidityModalProperty.id, 30)}
                className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-white flex items-center justify-between transition-all cursor-pointer"
              >
                <span>+30 Days Free Grace</span>
                <span className="text-[10px] font-mono text-emerald-400">1 Month</span>
              </button>

              <button
                type="button"
                onClick={() => handleExtendValidity(extendValidityModalProperty.id, 90)}
                className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-white flex items-center justify-between transition-all cursor-pointer"
              >
                <span>+90 Days Extension</span>
                <span className="text-[10px] font-mono text-blue-400">Quarterly</span>
              </button>

              <button
                type="button"
                onClick={() => handleExtendValidity(extendValidityModalProperty.id, 365)}
                className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-xs font-bold text-white flex items-center justify-between transition-all cursor-pointer"
              >
                <span>+1 Year Enterprise License</span>
                <span className="text-[10px] font-mono text-purple-400">Annual</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setExtendValidityModalProperty(null)}
              className="w-full py-2 bg-slate-900 hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-400 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Change Plan Tier Modal */}
      {changePlanModalProperty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Change Plan Tier</h3>
              </div>
              <button 
                type="button"
                onClick={() => setChangePlanModalProperty(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Select new subscription package tier for <strong className="text-white">{changePlanModalProperty.name}</strong>.
            </p>

            <div className="space-y-2">
              {[
                { name: 'Starter', price: '₹2,499/mo', desc: 'Up to 30 rooms, basic front desk' },
                { name: 'Professional', price: '₹4,999/mo', desc: 'Up to 60 rooms, POS & KOT' },
                { name: 'Enterprise', price: '₹8,999/mo', desc: 'Unlimited rooms, multi-counter, API' },
              ].map((tier) => (
                <button
                  key={tier.name}
                  type="button"
                  onClick={() => handleChangePlanTier(changePlanModalProperty.id, tier.name)}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    changePlanModalProperty.plan === tier.name
                      ? 'bg-blue-600/20 border-blue-500/50 text-white'
                      : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                  }`}
                >
                  <div>
                    <span className="font-bold text-xs block">{tier.name}</span>
                    <span className="text-[10px] text-slate-400">{tier.desc}</span>
                  </div>
                  <span className="font-mono font-bold text-xs text-emerald-400 shrink-0">{tier.price}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setChangePlanModalProperty(null)}
              className="w-full py-2 bg-slate-900 hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-400 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Reset Password Confirmation Modal */}
      {resetPasswordModalProperty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">Reset Owner Master Password</h3>
              </div>
              <button 
                type="button"
                onClick={() => setResetPasswordModalProperty(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Generate a temporary root authorization code and dispatch reset link to owner:
            </p>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Hotel:</span>
                <span className="text-white">{resetPasswordModalProperty.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Owner:</span>
                <span className="text-white">{resetPasswordModalProperty.owner}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone:</span>
                <span className="text-emerald-400">{resetPasswordModalProperty.phone}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleResetPassword(resetPasswordModalProperty)}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Dispatch Reset SMS
              </button>
              <button
                type="button"
                onClick={() => setResetPasswordModalProperty(null)}
                className="py-2.5 px-4 bg-slate-900 hover:bg-slate-850 text-slate-400 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
