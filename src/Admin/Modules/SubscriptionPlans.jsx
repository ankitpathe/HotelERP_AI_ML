import React, { useState } from 'react';
import { 
  CreditCard, Check, Plus, Edit3, Trash2, 
  Sparkles, ShieldCheck, Building2, Users, IndianRupee, 
  HelpCircle, AlertCircle, Copy, X, CheckCircle2, Sliders,
  Eye, EyeOff, Archive, Layers, Tag, Percent, ArrowUpRight,
  Headphones, Server, Zap
} from 'lucide-react';

const INITIAL_PLANS = [
  {
    id: 'plan_starter',
    name: 'Starter Tier',
    slug: 'starter',
    badge: 'Budget Hotels & Homestays',
    monthlyPrice: 2499,
    annualPrice: 24990,
    roomLimit: 20,
    activeSubscribers: 14,
    status: 'PUBLIC', // 'PUBLIC' | 'HIDDEN' | 'ARCHIVED'
    supportSla: 'Standard WhatsApp Support',
    gstApplicable: true,
    features: [
      { name: 'Front Desk & Room Rack', included: true },
      { name: 'Quick Guest Billing & Invoices', included: true },
      { name: 'Up to 3 Staff Terminal Logins', included: true },
      { name: 'Kitchen KOT Module', included: false },
      { name: 'Stock & Inventory Ledger', included: false },
      { name: 'Daily Reports & Tax Audit', included: false },
      { name: 'Standard WhatsApp Support', included: true }
    ]
  },
  {
    id: 'plan_pro',
    name: 'Professional Tier',
    slug: 'professional',
    badge: 'Most Popular',
    isPopular: true,
    monthlyPrice: 4999,
    annualPrice: 49990,
    roomLimit: 60,
    activeSubscribers: 42,
    status: 'PUBLIC',
    supportSla: 'Priority 24/7 Phone Support',
    gstApplicable: true,
    features: [
      { name: 'Front Desk & Room Rack', included: true },
      { name: 'Quick Guest Billing & Invoices', included: true },
      { name: 'Up to 15 Staff Terminal Logins', included: true },
      { name: 'Kitchen KOT Module', included: true },
      { name: 'Stock & Inventory Ledger', included: true },
      { name: 'Daily Reports & Tax Audit', included: true },
      { name: 'Priority 24/7 Phone Support', included: true }
    ]
  },
  {
    id: 'plan_enterprise',
    name: 'Enterprise Tier',
    slug: 'enterprise',
    badge: 'Luxury Resorts & Hotel Chains',
    monthlyPrice: 8999,
    annualPrice: 89990,
    roomLimit: 250,
    activeSubscribers: 18,
    status: 'PUBLIC',
    supportSla: 'Dedicated Account Manager',
    gstApplicable: true,
    features: [
      { name: 'Front Desk & Room Rack', included: true },
      { name: 'Quick Guest Billing & Invoices', included: true },
      { name: 'Unlimited Staff Terminal Logins', included: true },
      { name: 'Kitchen KOT Module', included: true },
      { name: 'Stock & Inventory Ledger', included: true },
      { name: 'Daily Reports & Tax Audit', included: true },
      { name: 'Dedicated Moliaan Account Manager', included: true }
    ]
  },
  {
    id: 'plan_custom',
    name: 'Custom Enterprise',
    slug: 'custom-enterprise',
    badge: 'Multi-Property Chains & Groups',
    monthlyPrice: 18999,
    annualPrice: 189990,
    roomLimit: 1000,
    activeSubscribers: 4,
    status: 'PUBLIC',
    supportSla: 'Dedicated SLA & 15-Min Response',
    gstApplicable: true,
    features: [
      { name: 'Front Desk & Room Rack', included: true },
      { name: 'Quick Guest Billing & Invoices', included: true },
      { name: 'Unlimited Staff Terminal Logins', included: true },
      { name: 'Kitchen KOT Module', included: true },
      { name: 'Stock & Inventory Ledger', included: true },
      { name: 'Daily Reports & Tax Audit', included: true },
      { name: 'Dedicated Cloud Node Isolation', included: true }
    ]
  }
];

export default function SubscriptionPlans() {
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [billingCycle, setBillingCycle] = useState('MONTHLY'); // 'MONTHLY' | 'ANNUAL'
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalSaaSMrr = plans.reduce((acc, p) => acc + (p.monthlyPrice * p.activeSubscribers), 0);
  const totalSubscribers = plans.reduce((acc, p) => acc + p.activeSubscribers, 0);

  // Discount percentage helper
  const calculateDiscount = (monthly, annual) => {
    const fullYearCost = monthly * 12;
    if (!fullYearCost) return 0;
    const diff = fullYearCost - annual;
    return Math.max(0, Math.round((diff / fullYearCost) * 100));
  };

  const handleOpenEdit = (plan) => {
    setEditingPlan(plan ? { ...plan } : {
      id: `plan_${Date.now()}`,
      name: '',
      slug: '',
      badge: '',
      monthlyPrice: 3999,
      annualPrice: 39990,
      roomLimit: 40,
      activeSubscribers: 0,
      status: 'PUBLIC',
      supportSla: 'Priority 24/7 Phone Support',
      gstApplicable: true,
      features: [
        { name: 'Front Desk & Room Rack', included: true },
        { name: 'Quick Guest Billing & Invoices', included: true },
        { name: 'Multi Staff Logins', included: true },
        { name: 'Kitchen KOT Module', included: false },
        { name: 'Stock & Inventory Ledger', included: false },
        { name: 'Daily Reports & Tax Audit', included: false },
        { name: 'Standard WhatsApp Support', included: true }
      ]
    });
    setIsEditModalOpen(true);
  };

  const handleSavePlan = (e) => {
    e.preventDefault();
    if (plans.find(p => p.id === editingPlan.id)) {
      setPlans(plans.map(p => p.id === editingPlan.id ? editingPlan : p));
      showToast(`Updated specs for ${editingPlan.name}`);
    } else {
      setPlans([...plans, editingPlan]);
      showToast(`Created new plan: ${editingPlan.name}`);
    }
    setIsEditModalOpen(false);
  };

  const handleClonePlan = (plan) => {
    const cloneId = `plan_${Date.now()}`;
    const cloned = {
      ...plan,
      id: cloneId,
      name: `${plan.name} (Copy)`,
      slug: `${plan.slug}-copy`,
      activeSubscribers: 0,
      isPopular: false
    };
    setPlans([...plans, cloned]);
    showToast(`Cloned draft of ${plan.name}`);
  };

  const handleToggleVisibility = (planId) => {
    setPlans(plans.map(p => {
      if (p.id === planId) {
        const nextStatus = p.status === 'PUBLIC' ? 'HIDDEN' : p.status === 'HIDDEN' ? 'ARCHIVED' : 'PUBLIC';
        showToast(`${p.name} visibility changed to ${nextStatus}`);
        return { ...p, status: nextStatus };
      }
      return p;
    }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 select-none bg-[#0b1120] text-slate-200 min-h-screen pb-16">
      
      {/* Toast Alert */}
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
            <h1 className="text-xl lg:text-2xl font-black text-white tracking-tight">Subscription Plans & Pricing</h1>
            <span className="text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-lg">
              {plans.length} Active Tiers
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Configure hotel packaging, room capacities, modular feature locks, and pricing
          </p>
        </div>

        <button
          onClick={() => handleOpenEdit(null)}
          className="h-10 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/25 active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4"/>
          <span>Create New Tier</span>
        </button>
      </div>

      {/* Plan Performance KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Total Active Subscriptions</span>
          <span className="text-xl font-black text-white block mt-0.5 font-mono">{totalSubscribers} Hotels</span>
          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> 98.4% Retention Rate
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">SaaS MRR from Tiers</span>
          <span className="text-xl font-black text-emerald-400 block mt-0.5 font-mono">
            ₹ {totalSaaSMrr.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Annualized: ₹ {((totalSaaSMrr * 12) / 100000).toFixed(2)} Lakhs ARR
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Most Chosen Tier</span>
          <span className="text-xl font-black text-blue-400 block mt-0.5">Professional (54%)</span>
          <span className="text-[10px] text-slate-400 mt-1 block font-mono">42 Live Subscribers</span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">GST Application</span>
          <span className="text-xl font-black text-purple-400 block mt-0.5">18% GST Exclusive</span>
          <span className="text-[10px] text-purple-400 font-mono font-bold mt-1 block">SAC: 997331 (Cloud SaaS)</span>
        </div>
      </div>

      {/* Billing Switcher (Monthly vs Annual) with Automatic Calculator */}
      <div className="flex flex-col items-center justify-center pt-2 gap-2">
        <div className="p-1 bg-slate-950/90 border border-slate-800 rounded-2xl flex items-center gap-1 shadow-md">
          <button
            type="button"
            onClick={() => setBillingCycle('MONTHLY')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'MONTHLY'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('ANNUAL')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              billingCycle === 'ANNUAL'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Annual Billing</span>
            <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              Save Up to 17% (2 Months Free)
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid (Zero Horizontal Scroll with Clean Responsive Stacking) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan) => {
          const displayPrice = billingCycle === 'MONTHLY' ? plan.monthlyPrice : Math.round(plan.annualPrice / 12);
          const discountPct = calculateDiscount(plan.monthlyPrice, plan.annualPrice);
          const totalPlanMonthlyRevenue = plan.monthlyPrice * plan.activeSubscribers;

          return (
            <div
              key={plan.id}
              className={`relative bg-slate-950/80 border rounded-3xl p-5 flex flex-col justify-between transition-all duration-200 hover:border-slate-700 shadow-xl ${
                plan.isPopular 
                  ? 'border-blue-500/80 ring-1 ring-blue-500/30' 
                  : 'border-slate-800/80'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-0.5 rounded-full shadow-lg shadow-blue-500/30 border border-blue-400/30">
                  Most Popular
                </div>
              )}

              <div className="space-y-4">
                {/* Header & Status */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-white">{plan.name}</h3>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5 leading-snug">{plan.badge}</p>
                  </div>
                  
                  {/* Status Pill */}
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(plan.id)}
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg border flex items-center gap-1 cursor-pointer transition-colors ${
                      plan.status === 'PUBLIC'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                        : plan.status === 'HIDDEN'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                    }`}
                    title="Click to toggle Public / Hidden / Archived"
                  >
                    {plan.status === 'PUBLIC' ? <Eye className="w-2.5 h-2.5"/> : <EyeOff className="w-2.5 h-2.5"/>}
                    <span>{plan.status}</span>
                  </button>
                </div>

                {/* Pricing Number */}
                <div className="p-3 bg-slate-900/70 border border-slate-800 rounded-2xl">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-white font-mono">
                      ₹ {displayPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">/ month</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1 pt-1 border-t border-slate-800/60">
                    <span>
                      {billingCycle === 'ANNUAL' 
                        ? `Billed ₹${plan.annualPrice.toLocaleString('en-IN')}/yr`
                        : '+ 18% GST (SAC 997331)'}
                    </span>
                    {billingCycle === 'ANNUAL' && discountPct > 0 && (
                      <span className="text-emerald-400 font-bold">-{discountPct}% Off</span>
                    )}
                  </div>
                </div>

                {/* Plan Telemetry Strip */}
                <div className="p-2.5 bg-slate-900/40 border border-slate-800 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="flex items-center gap-1.5 text-[11px]">
                      <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0"/> Capacity:
                    </span>
                    <span className="font-bold text-white font-mono">
                      {plan.roomLimit >= 500 ? 'Unlimited Rooms' : `Up to ${plan.roomLimit} Rooms`}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-400">
                    <span className="flex items-center gap-1.5 text-[11px]">
                      <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0"/> Hotels Active:
                    </span>
                    <span className="font-bold text-emerald-400 font-mono">
                      {plan.activeSubscribers} Hotels
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-400">
                    <span className="flex items-center gap-1.5 text-[11px]">
                      <IndianRupee className="w-3.5 h-3.5 text-purple-400 shrink-0"/> Tier MRR:
                    </span>
                    <span className="font-bold text-white font-mono">
                      ₹ {totalPlanMonthlyRevenue.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-2 pt-1 border-t border-slate-800/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Operational Modules
                  </span>
                  <div className="space-y-1.5">
                    {plan.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        {feat.included ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0"/>
                        ) : (
                          <X className="w-3.5 h-3.5 text-slate-600 shrink-0"/>
                        )}
                        <span className={feat.included ? 'text-slate-300' : 'text-slate-600 line-through'}>
                          {feat.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Support SLA Pill */}
                <div className="p-2 rounded-xl bg-blue-950/20 border border-blue-900/30 flex items-center gap-2 text-[11px] text-blue-300">
                  <Headphones className="w-3.5 h-3.5 shrink-0 text-blue-400" />
                  <span className="truncate">{plan.supportSla}</span>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-4 mt-5 border-t border-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(plan)}
                  className="flex-1 h-9 bg-slate-900 hover:bg-slate-855 text-slate-200 font-bold text-xs rounded-xl border border-slate-800 hover:border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-400"/>
                  <span>Edit Tier Specs</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleClonePlan(plan)}
                  className="w-9 h-9 bg-slate-900 hover:bg-slate-855 text-slate-400 hover:text-white rounded-xl border border-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                  title="Clone Plan"
                >
                  <Copy className="w-3.5 h-3.5"/>
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Edit / Create Plan Modal */}
      {isEditModalOpen && editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                  <Sliders className="w-4 h-4"/>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    {editingPlan.name ? `Edit: ${editingPlan.name}` : 'Create New Subscription Plan'}
                  </h3>
                  <p className="text-[10px] text-slate-400">Configure pricing, capacity, module permissions and SLA</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Plan Name *</label>
                  <input
                    type="text"
                    required
                    value={editingPlan.name}
                    onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                    placeholder="e.g. Boutique Resort Plan"
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-medium"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Tagline / Target *</label>
                  <input
                    type="text"
                    required
                    value={editingPlan.badge}
                    onChange={(e) => setEditingPlan({ ...editingPlan, badge: e.target.value })}
                    placeholder="e.g. Medium 3-Star Hotels"
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Monthly Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingPlan.monthlyPrice}
                    onChange={(e) => setEditingPlan({ ...editingPlan, monthlyPrice: Number(e.target.value) })}
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-mono font-medium"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Annual Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingPlan.annualPrice}
                    onChange={(e) => setEditingPlan({ ...editingPlan, annualPrice: Number(e.target.value) })}
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-mono font-medium"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Room Limit *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPlan.roomLimit}
                    onChange={(e) => setEditingPlan({ ...editingPlan, roomLimit: Number(e.target.value) })}
                    className="w-full h-9 px-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-mono font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Support SLA</label>
                  <select
                    value={editingPlan.supportSla}
                    onChange={(e) => setEditingPlan({ ...editingPlan, supportSla: e.target.value })}
                    className="w-full h-9 px-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 text-xs cursor-pointer"
                  >
                    <option value="Standard WhatsApp Support">Standard WhatsApp Support</option>
                    <option value="Priority 24/7 Phone Support">Priority 24/7 Phone Support</option>
                    <option value="Dedicated Account Manager">Dedicated Account Manager</option>
                    <option value="Dedicated SLA & 15-Min Response">Dedicated SLA & 15-Min Response</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Visibility Status</label>
                  <select
                    value={editingPlan.status}
                    onChange={(e) => setEditingPlan({ ...editingPlan, status: e.target.value })}
                    className="w-full h-9 px-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 text-xs cursor-pointer"
                  >
                    <option value="PUBLIC">Public (Available for Purchase)</option>
                    <option value="HIDDEN">Hidden (Invite / Custom Only)</option>
                    <option value="ARCHIVED">Archived (Grandfathered)</option>
                  </select>
                </div>
              </div>

              {/* Tax & GST Compliance Checkbox */}
              <div className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">18% GST Compliance</span>
                  <span className="text-[10px] text-slate-400 font-mono">Applies SAC Code 997331 for B2B tax invoicing</span>
                </div>
                <input
                  type="checkbox"
                  checked={editingPlan.gstApplicable}
                  onChange={(e) => setEditingPlan({ ...editingPlan, gstApplicable: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded bg-slate-800 cursor-pointer"
                />
              </div>

              {/* Module Feature Toggles */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-[11px] font-bold text-slate-400 block font-mono">
                  Enforce Module Access Flags:
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {editingPlan.features.map((feat, idx) => (
                    <label key={idx} className="flex items-center justify-between p-2 bg-slate-900/60 border border-slate-800 rounded-xl cursor-pointer hover:bg-slate-900 transition-colors">
                      <span className="text-slate-300 font-medium">{feat.name}</span>
                      <input
                        type="checkbox"
                        checked={feat.included}
                        onChange={(e) => {
                          const updated = [...editingPlan.features];
                          updated[idx].included = e.target.checked;
                          setEditingPlan({ ...editingPlan, features: updated });
                        }}
                        className="w-4 h-4 text-blue-600 rounded bg-slate-800 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md shadow-blue-600/30 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4"/>
                  <span>Save Plan Parameters</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
