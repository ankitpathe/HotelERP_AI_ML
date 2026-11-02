import React, { useState } from 'react';
import { 
  Building2, Users, CreditCard, TrendingUp, ShieldCheck, 
  Activity, ArrowUpRight, ArrowDownRight, Server, Database, 
  Cpu, CheckCircle2, AlertTriangle, Search, Filter, 
  ExternalLink, Eye, MoreVertical, RefreshCw, Download, 
  Plus, Radio, Key, Sparkles, Clock, Globe, ShieldAlert
} from 'lucide-react';

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState('30d');
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState(null);

  // New Merchant Form State
  const [newMerchant, setNewMerchant] = useState({
    name: '',
    code: '',
    city: '',
    rooms: '',
    plan: 'Enterprise PRO',
    adminEmail: ''
  });

  // Hotel Merchants Fleet State
  const [merchants, setMerchants] = useState([
    {
      id: 'TNT-1001',
      name: 'ABC Grand Hotel & Convention',
      city: 'Chhindwara, MP',
      rooms: 42,
      staff: 28,
      plan: 'Enterprise PRO',
      mrr: '₹24,999',
      status: 'HEALTHY',
      node: 'Cluster-01',
      lastSync: '1 min ago',
      occupancy: '92%'
    },
    {
      id: 'TNT-1002',
      name: 'Royal Orchid Suites & Banquets',
      city: 'Bhopal, MP',
      rooms: 68,
      staff: 45,
      plan: 'Enterprise PRO',
      mrr: '₹24,999',
      status: 'HEALTHY',
      node: 'Cluster-01',
      lastSync: 'Just now',
      occupancy: '88%'
    },
    {
      id: 'TNT-1003',
      name: 'The Heritage Palace & Resort',
      city: 'Udaipur, RJ',
      rooms: 110,
      staff: 82,
      plan: 'Enterprise PRO',
      mrr: '₹34,999',
      status: 'PROVISIONING',
      node: 'Cluster-02',
      lastSync: '3 mins ago',
      occupancy: '64%'
    },
    {
      id: 'TNT-1004',
      name: 'Green Palms Executive Inn',
      city: 'Nagpur, MH',
      rooms: 35,
      staff: 19,
      plan: 'Growth Suite',
      mrr: '₹14,999',
      status: 'HEALTHY',
      node: 'Cluster-01',
      lastSync: 'Just now',
      occupancy: '79%'
    },
    {
      id: 'TNT-1005',
      name: 'Bayview Grand Beach Resort',
      city: 'Calangute, Goa',
      rooms: 85,
      staff: 56,
      plan: 'Enterprise PRO',
      mrr: '₹24,999',
      status: 'HEALTHY',
      node: 'Cluster-02',
      lastSync: '2 mins ago',
      occupancy: '95%'
    },
    {
      id: 'TNT-1006',
      name: 'Silver Oak Boutique Stay',
      city: 'Indore, MP',
      rooms: 24,
      staff: 12,
      plan: 'Starter PMS',
      mrr: '₹7,999',
      status: 'GRACE_PERIOD',
      node: 'Cluster-01',
      lastSync: '14 mins ago',
      occupancy: '58%'
    }
  ]);

  // Live Audit Telemetry Stream
  const auditLogs = [
    {
      id: 1,
      event: 'Hotel Merchant Provisioned',
      details: 'Bayview Grand Beach Resort (TNT-1005) onboarded to Cluster-02 node',
      time: '14 mins ago',
      type: 'success'
    },
    {
      id: 2,
      event: 'Automated Snapshot Backup',
      details: 'Cold snapshot completed across 148 merchant schemas (0 errors)',
      time: '38 mins ago',
      type: 'system'
    },
    {
      id: 3,
      event: 'Plan Upgrade Executed',
      details: 'Royal Orchid Suites upgraded to Enterprise PRO (₹24,999/mo)',
      time: '1 hour ago',
      type: 'billing'
    },
    {
      id: 4,
      event: 'Security Access Guard',
      details: 'Super Admin root authentication logged from verified terminal (IP: 103.21.x.x)',
      time: '2 hours ago',
      type: 'security'
    }
  ];

  // Filtered merchants
  const filteredMerchants = merchants.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.city.toLowerCase().includes(searchFilter.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && m.status === statusFilter;
  });

  const handleAddMerchant = (e) => {
    e.preventDefault();
    if (!newMerchant.name || !newMerchant.city) return;

    const id = `TNT-${1000 + merchants.length + 1}`;
    const entry = {
      id,
      name: newMerchant.name,
      city: newMerchant.city,
      rooms: parseInt(newMerchant.rooms) || 30,
      staff: Math.round((parseInt(newMerchant.rooms) || 30) * 0.7),
      plan: newMerchant.plan,
      mrr: newMerchant.plan === 'Enterprise PRO' ? '₹24,999' : newMerchant.plan === 'Growth Suite' ? '₹14,999' : '₹7,999',
      status: 'PROVISIONING',
      node: 'Cluster-01',
      lastSync: 'Just now',
      occupancy: '0%'
    };

    setMerchants([entry, ...merchants]);
    setIsProvisionModalOpen(false);
    setNewMerchant({ name: '', code: '', city: '', rooms: '', plan: 'Enterprise PRO', adminEmail: '' });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* 1. Header Banner & Quick Filter Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 lg:p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-32 -bottom-16 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono text-[10px] font-bold">
                MOLIAAN ENTERPRISE SAAS
              </span>
              <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Multi-Tenant Fleet Live
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-black text-white tracking-tight mt-1">
              Global Platform Operations & Revenue Telemetry
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl font-medium leading-relaxed">
              Real-time monitoring across 148 licensed hotel merchants, multi-tenant Postgres schemas, 
              MRR subscription cashflow, and high-availability cloud infrastructure.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Time Period Filter Pills */}
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs font-semibold">
              {['7d', '30d', '90d', 'ytd'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeRange(t)}
                  className={`px-3 py-1 rounded-lg uppercase font-mono transition-all cursor-pointer ${
                    timeRange === t 
                      ? 'bg-blue-600 text-white shadow-xs font-bold' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Quick Provision Button */}
            <button
              type="button"
              onClick={() => setIsProvisionModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/25 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Provision Hotel</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Tier SaaS KPI Metrics Grid (6 Metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        
        {/* Metric 1: Active Hotel Merchants */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 relative group hover:border-blue-500/50 transition-all shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono">Hotel Merchants</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">148</span>
            <span className="text-[10px] font-bold text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +12.4%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
            <span className="text-emerald-400 font-bold">142</span> Active &bull; <span className="text-amber-400 font-bold">4</span> Setup
          </p>
        </div>

        {/* Metric 2: Monthly Recurring Revenue (MRR) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 relative group hover:border-emerald-500/50 transition-all shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono">Monthly ARR / MRR</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">₹18.45L</span>
            <span className="text-[10px] font-bold text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +16.8%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 font-mono">
            Annualized: <strong className="text-slate-200">₹2.21 Cr ARR</strong>
          </p>
        </div>

        {/* Metric 3: Total Managed Rooms & Keys */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 relative group hover:border-purple-500/50 transition-all shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono">Rooms Tracked</span>
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
              <Server className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">6,840</span>
            <span className="text-[10px] font-bold text-purple-400 font-mono">Keys</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 font-mono">
            Avg Fleet Occupancy: <strong className="text-emerald-400">88.2%</strong>
          </p>
        </div>

        {/* Metric 4: Platform Daily Invoiced Volume */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 relative group hover:border-amber-500/50 transition-all shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono">Daily Volume</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">₹48.2L</span>
            <span className="text-[10px] font-bold text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +8.1%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 font-mono">
            18,940 Folios & KOTs today
          </p>
        </div>

        {/* Metric 5: Active Concurrent Staff Sessions */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 relative group hover:border-indigo-500/50 transition-all shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono">Active Operators</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">1,420</span>
            <span className="text-[10px] font-bold text-emerald-400 font-mono">Online</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 font-mono">
            WebSocket sync: <strong className="text-emerald-400">99.99%</strong>
          </p>
        </div>

        {/* Metric 6: Cloud Infrastructure SLA */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 relative group hover:border-rose-500/50 transition-all shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider font-mono">Cluster SLA</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">99.98%</span>
            <span className="text-[10px] font-bold text-emerald-400 font-mono">18ms</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 font-mono truncate">
            0 Cross-Tenant Leakage
          </p>
        </div>

      </div>

      {/* 3. Mid Grid: SaaS Revenue & Tier Distribution + Infrastructure Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left 7 Cols: Revenue Growth & Plan Breakdown */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  SaaS Revenue & Subscription Tier Matrix
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Monthly recurring subscription revenue split across merchant pricing tiers
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                +16.8% MoM Growth
              </span>
            </div>

            {/* Monthly Trend Bars (Simulated high-density visual) */}
            <div className="mt-4 pt-2">
              <div className="flex items-end justify-between gap-3 h-36 px-2">
                {[
                  { month: 'May 26', mrr: 11.2, height: '48%' },
                  { month: 'Jun 26', mrr: 12.8, height: '56%' },
                  { month: 'Jul 26', mrr: 14.1, height: '64%' },
                  { month: 'Aug 26', mrr: 15.6, height: '72%' },
                  { month: 'Sep 26', mrr: 17.0, height: '82%' },
                  { month: 'Oct 26', mrr: 18.45, height: '94%', current: true },
                ].map((item) => (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-1.5 group">
                    <span className="text-[10px] font-mono text-slate-400 group-hover:text-white transition-colors">
                      ₹{item.mrr}L
                    </span>
                    <div className="w-full bg-slate-800/60 rounded-t-lg relative overflow-hidden h-28 flex items-end">
                      <div 
                        style={{ height: item.height }}
                        className={`w-full rounded-t-md transition-all duration-500 ${
                          item.current 
                            ? 'bg-gradient-to-t from-blue-600 to-indigo-500 shadow-lg shadow-blue-500/30' 
                            : 'bg-slate-700 hover:bg-slate-600'
                        }`}
                      />
                    </div>
                    <span className={`text-[10px] font-mono ${item.current ? 'text-blue-400 font-bold' : 'text-slate-500'}`}>
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tier Distribution Progress Bars */}
            <div className="mt-6 space-y-3 pt-3 border-t border-slate-800/80">
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" /> Enterprise PRO (₹24,999/mo)
                  </span>
                  <span className="font-mono text-slate-400 font-bold">64 Hotels (43%) &bull; ₹16.0L/mo</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div className="bg-indigo-500 h-full rounded-full w-[43%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500" /> Growth Suite (₹14,999/mo)
                  </span>
                  <span className="font-mono text-slate-400 font-bold">52 Hotels (35%) &bull; ₹7.8L/mo</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div className="bg-blue-500 h-full rounded-full w-[35%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Starter PMS (₹7,999/mo)
                  </span>
                  <span className="font-mono text-slate-400 font-bold">28 Hotels (19%) &bull; ₹2.2L/mo</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div className="bg-emerald-500 h-full rounded-full w-[19%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>Payment Gateway: <strong className="text-emerald-400">Razorpay Auto-Debit Enabled</strong></span>
            <span>Default GST: <strong className="text-slate-200">18% SAC 998313</strong></span>
          </div>
        </div>

        {/* Right 5 Cols: Cloud Infrastructure Telemetry */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  Cloud Node Telemetry
                </h2>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <Radio className="w-3 h-3 animate-pulse" /> CLUSTER ONLINE
              </span>
            </div>

            {/* Health Indicators */}
            <div className="space-y-3 mt-4">
              
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/70">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium flex items-center gap-2">
                    <Database className="w-3.5 h-3.5 text-blue-400" /> Multi-Tenant PostgreSQL Pool
                  </span>
                  <span className="font-mono font-bold text-blue-400">42 / 200 conns</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full w-[21%]" />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1.5">
                  <span>Avg Query: 2.1ms</span>
                  <span>Isolation: Strict RLS</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/70">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" /> Redis In-Memory KOT Bus
                  </span>
                  <span className="font-mono font-bold text-emerald-400">0.4ms Latency</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full w-[99%]" />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1.5">
                  <span>Cache Hit Rate: 99.8%</span>
                  <span>Memory: 1.2 GB / 4 GB</span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/70">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-purple-400" /> S3 Storage (Bills & Guest IDs)
                  </span>
                  <span className="font-mono font-bold text-purple-400">1.4 TB / 5 TB</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full w-[28%]" />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1.5">
                  <span>Daily Objects: +8,420 files</span>
                  <span>Encryption: AES-256</span>
                </div>
              </div>

            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">Wildcard SSL Certificate</p>
                <p className="text-[10px] text-slate-400 font-mono">*.moliaan.com &bull; Auto-renews via Let's Encrypt</p>
              </div>
            </div>
            <span className="text-emerald-400 font-mono font-bold text-xs shrink-0 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              289 Days
            </span>
          </div>
        </div>

      </div>

      {/* 4. Main Fleet: Multi-Tenant Hotel Merchants Registry Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">
                Hotel Merchants Fleet Registry
              </h2>
              <span className="text-[10px] font-mono bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded font-bold">
                {filteredMerchants.length} / {merchants.length} TENANTS
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live multi-tenant instances with isolated database schemas and dedicated PMS routes
            </p>
          </div>

          {/* Table Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search hotels, ID, city..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500 font-medium cursor-pointer"
            >
              <option value="ALL">All Status</option>
              <option value="HEALTHY">Healthy</option>
              <option value="PROVISIONING">Provisioning</option>
              <option value="GRACE_PERIOD">Grace Period</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                <th className="py-3 px-3">Hotel Merchant</th>
                <th className="py-3 px-3">SaaS Tier Plan</th>
                <th className="py-3 px-3">Capacity</th>
                <th className="py-3 px-3">Monthly Cashflow</th>
                <th className="py-3 px-3">Cloud Node</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredMerchants.map((hotel) => (
                <tr key={hotel.id} className="hover:bg-slate-800/40 transition-colors group">
                  {/* Name & ID */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center font-black text-xs text-blue-400 shrink-0">
                        {hotel.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-white text-xs truncate max-w-[200px]">{hotel.name}</p>
                          <span className="text-[9px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded shrink-0">
                            {hotel.id}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">{hotel.city}</p>
                      </div>
                    </div>
                  </td>

                  {/* Plan */}
                  <td className="py-3 px-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-semibold border ${
                      hotel.plan === 'Enterprise PRO'
                        ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                        : hotel.plan === 'Growth Suite'
                        ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                        : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {hotel.plan}
                    </span>
                  </td>

                  {/* Capacity */}
                  <td className="py-3 px-3 font-mono text-slate-300">
                    <div>
                      <span className="font-bold text-white">{hotel.rooms}</span> Rooms
                      <p className="text-[10px] text-slate-500">{hotel.staff} staff &bull; {hotel.occupancy} occ</p>
                    </div>
                  </td>

                  {/* MRR */}
                  <td className="py-3 px-3 font-mono">
                    <span className="font-bold text-emerald-400">{hotel.mrr}</span>
                    <p className="text-[10px] text-slate-500">Auto-debit active</p>
                  </td>

                  {/* Node */}
                  <td className="py-3 px-3 font-mono text-slate-400 text-[11px]">
                    <span className="text-slate-300 font-semibold">{hotel.node}</span>
                    <p className="text-[10px] text-slate-500">Sync: {hotel.lastSync}</p>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      hotel.status === 'HEALTHY'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : hotel.status === 'PROVISIONING'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        hotel.status === 'HEALTHY' ? 'bg-emerald-400' : hotel.status === 'PROVISIONING' ? 'bg-amber-400 animate-pulse' : 'bg-rose-400'
                      }`} />
                      {hotel.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMerchant(hotel)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                        title="Inspect Merchant Telemetry"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => alert(`Launching Super Admin session impersonating ${hotel.name} (${hotel.id})`)}
                        className="px-2 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-[10px] font-semibold transition-all cursor-pointer"
                        title="Impersonate PMS Console"
                      >
                        Launch PMS &rarr;
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Bottom Grid: Real-Time Audit Stream & Security Guard Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Real-time System Audit Stream (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                Super Admin Security & Audit Stream
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Live Webhook Log</span>
          </div>

          <div className="space-y-3 mt-3">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                  log.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                  log.type === 'billing' ? 'bg-indigo-500/10 text-indigo-400' :
                  log.type === 'security' ? 'bg-rose-500/10 text-rose-400' :
                  'bg-blue-500/10 text-blue-400'
                }`}>
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-white truncate">{log.event}</p>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{log.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{log.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global SaaS Platform Safeguards (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  Master Security Policies
                </h2>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                ENFORCED
              </span>
            </div>

            <div className="space-y-2.5 mt-3 text-xs">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Cross-Tenant Isolation</p>
                  <p className="text-[10px] text-slate-400">Postgres Row Level Security (RLS)</p>
                </div>
                <span className="text-emerald-400 font-mono font-bold text-[10px]">ACTIVE</span>
              </div>

              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Automated Cold Snapshot</p>
                  <p className="text-[10px] text-slate-400">Every 6 hours with 30-day retention</p>
                </div>
                <span className="text-emerald-400 font-mono font-bold text-[10px]">SCHEDULED</span>
              </div>

              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">API Rate Limiting Guard</p>
                  <p className="text-[10px] text-slate-400">600 req/min per merchant tenant</p>
                </div>
                <span className="text-blue-400 font-mono font-bold text-[10px]">PROTECTED</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-gradient-to-r from-blue-900/30 to-indigo-900/30 rounded-xl border border-blue-800/40 text-[11px] text-slate-300">
            <span className="font-bold text-white">Platform Health Note:</span> All 148 hotel merchant tenants are operating with 100% schema integrity and zero pending migration locks.
          </div>
        </div>

      </div>

      {/* 6. Modal: Provision New Hotel Tenant */}
      {isProvisionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Provision Hotel Merchant Tenant</h3>
                  <p className="text-[11px] text-slate-400">Deploy a dedicated schema and merchant credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProvisionModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddMerchant} className="space-y-3.5 mt-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Hotel Property Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grand Vista Resort & Spa"
                  value={newMerchant.name}
                  onChange={(e) => setNewMerchant({ ...newMerchant, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">City & State *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jaipur, RJ"
                    value={newMerchant.city}
                    onChange={(e) => setNewMerchant({ ...newMerchant, city: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Room Count</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 50"
                    value={newMerchant.rooms}
                    onChange={(e) => setNewMerchant({ ...newMerchant, rooms: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">SaaS Plan Tier</label>
                  <select
                    value={newMerchant.plan}
                    onChange={(e) => setNewMerchant({ ...newMerchant, plan: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Enterprise PRO">Enterprise PRO (₹24,999/mo)</option>
                    <option value="Growth Suite">Growth Suite (₹14,999/mo)</option>
                    <option value="Starter PMS">Starter PMS (₹7,999/mo)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Owner Admin Email</label>
                  <input
                    type="email"
                    placeholder="admin@hotelproperty.com"
                    value={newMerchant.adminEmail}
                    onChange={(e) => setNewMerchant({ ...newMerchant, adminEmail: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-950/30 border border-blue-900/40 rounded-xl text-[11px] text-blue-300">
                <span className="font-bold">Provisioning Notice:</span> Submitting creates tenant schema, assigns API key, and sets up billing gateway credentials automatically.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsProvisionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-md shadow-blue-600/30 cursor-pointer"
                >
                  Provision & Deploy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Modal: Inspect Selected Merchant Detail */}
      {selectedMerchant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center">
                  {selectedMerchant.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedMerchant.name}</h3>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded">
                    {selectedMerchant.id} &bull; {selectedMerchant.city}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMerchant(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                &times;
              </button>
            </div>

            <div className="space-y-2.5 mt-4 text-xs font-mono">
              <div className="flex justify-between p-2 rounded-lg bg-slate-950">
                <span className="text-slate-400">Subscription Tier:</span>
                <span className="text-indigo-400 font-bold">{selectedMerchant.plan}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950">
                <span className="text-slate-400">Recurring MRR:</span>
                <span className="text-emerald-400 font-bold">{selectedMerchant.mrr}/month</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950">
                <span className="text-slate-400">Managed Inventory:</span>
                <span className="text-white">{selectedMerchant.rooms} Rooms &bull; {selectedMerchant.staff} Staff</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950">
                <span className="text-slate-400">Assigned Cloud Node:</span>
                <span className="text-white">{selectedMerchant.node} (AP-SOUTH-01)</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-950">
                <span className="text-slate-400">Live Health Status:</span>
                <span className="text-emerald-400 font-bold">{selectedMerchant.status}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedMerchant(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  alert(`Impersonating PMS instance for ${selectedMerchant.name}`);
                  setSelectedMerchant(null);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 cursor-pointer"
              >
                Open Merchant PMS
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
