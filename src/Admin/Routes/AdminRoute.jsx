import React, { useState } from 'react';
import { Route, Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import AdminSidebar from '../Components/AdminSidebar';
import AdminHeader from '../Components/AdminHeader';
import AdminDashboard from '../Modules/AdminDashboard';
import PropertiesList from '../Modules/PropertiesList';
import SubscriptionPlans from '../Modules/SubscriptionPlans';
import BillingInvoices from '../Modules/BillingInvoices';
import SupportTickets from '../Modules/SupportTickets';
import AuditLogs from '../Modules/AuditLogs';
import BroadcastManager from '../Modules/BroadcastManager';
import AdminSettings from '../Modules/AdminSettings';
import { 
  Building2, CreditCard, Receipt, HelpCircle, 
  ShieldAlert, Bell, Settings, ArrowLeft, PlusCircle, 
  ExternalLink, Sparkles 
} from 'lucide-react';

/**
 * Enterprise Admin Layout Shell
 * Incorporates persistent desktop sidebar, mobile responsive slide-over drawer,
 * sticky top header, and fluid scroll viewport.
 */
export function AdminLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <div className="flex h-screen w-full max-w-full overflow-hidden bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* 1. Desktop Persistent Dark Sidebar (>= 1024px) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col h-full bg-slate-950 border-r border-slate-800/80 z-20">
        <AdminSidebar />
      </aside>

      {/* 2. Mobile Responsive Slide-Over Drawer (< 1024px) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Drawer panel */}
          <div className="relative w-[85%] max-w-xs bg-slate-950 h-full shadow-2xl flex flex-col z-10 border-r border-slate-800 animate-in slide-in-from-left duration-200">
            <AdminSidebar onClose={() => setIsMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* 3. Main Operational Viewport */}
      <div className="flex-1 flex flex-col h-full min-w-0 w-full max-w-full overflow-hidden bg-slate-950">
        
        {/* Sticky Global Admin Top Header */}
        <AdminHeader 
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Dynamic Page Scroll Viewport */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden w-full p-4 lg:p-6 bg-slate-950">
          <Outlet />
        </main>
      </div>

    </div>
  );
}

/**
 * Universal Module Placeholder Component for Admin Portal Submodules
 */
function AdminModuleStub({ title, subtitle, icon: Icon, badge, actionText, onAction, children }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-150">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-white tracking-tight">{title}</h1>
                {badge && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 font-medium">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/admin/dashboard')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>
            {actionText && (
              <button
                type="button"
                onClick={onAction}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/30 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{actionText}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}

// 2. Hotel Merchants Module Stub
export function HotelMerchantsModule() {
  return (
    <AdminModuleStub
      title="Hotel Merchants Registry"
      subtitle="Complete multi-tenant inventory, license keys, schema isolation, and hotel manager credentials."
      icon={Building2}
      badge="148 MERCHANTS"
      actionText="Provision Hotel"
      onAction={() => alert('Provisioning modal trigger')}
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center py-12">
        <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-white">Dedicated Hotel Merchants Directory Ready</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Full merchant registry view with license keys, PMS impersonation, and tenant database configurations.
        </p>
      </div>
    </AdminModuleStub>
  );
}

// 3. Plans & Pricing Module Stub
export function PlansPricingModule() {
  return (
    <AdminModuleStub
      title="Plans & Pricing Architecture"
      subtitle="Configure SaaS subscription packages, custom enterprise rates, module feature flags, and add-on limits."
      icon={CreditCard}
      badge="3 ACTIVE TIERS"
      actionText="Create New Plan"
      onAction={() => alert('New Plan Modal')}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { name: 'Starter PMS', price: '₹7,999/mo', desc: 'Up to 30 rooms, Front Desk, Housekeeping, Basic Reports.' },
          { name: 'Growth Suite', price: '₹14,999/mo', desc: 'Up to 60 rooms, Restaurant POS, KOT Kitchen, Inventory.' },
          { name: 'Enterprise PRO', price: '₹24,999/mo', desc: 'Unlimited rooms, Multi-counter POS, Accounting, API Access.' },
        ].map((plan) => (
          <div key={plan.name} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">{plan.name}</span>
            <p className="text-2xl font-black text-white">{plan.price}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{plan.desc}</p>
          </div>
        ))}
      </div>
    </AdminModuleStub>
  );
}

// 4. Billing & Invoices Module Stub
export function BillingInvoicesModule() {
  return (
    <AdminModuleStub
      title="SaaS Billing & Invoices"
      subtitle="Automated recurring subscription payments, GST tax invoices, and payment gateway webhooks."
      icon={Receipt}
      badge="₹18.45L MRR"
      actionText="Generate Batch Invoices"
      onAction={() => alert('Batch Invoice Generator')}
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center py-12">
        <Receipt className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-white">Central SaaS Billing Engine Active</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Automated Razorpay mandate debiting, GSTIN compliance invoices, and subscription reconciliations.
        </p>
      </div>
    </AdminModuleStub>
  );
}

// 5. Support Desk Module Stub
export function SupportDeskModule() {
  return (
    <AdminModuleStub
      title="Multi-Tenant Support Desk"
      subtitle="Escalation queue from hotel front desk operators, POS billing inquiries, and feature requests."
      icon={HelpCircle}
      badge="4 PENDING"
      actionText="New Ticket"
      onAction={() => alert('Create Ticket')}
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center py-12">
        <HelpCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-white">Hotel Operator Support Queue</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Live ticket feed with direct merchant tenant session linking and priority resolution SLA tracking.
        </p>
      </div>
    </AdminModuleStub>
  );
}

// 6. Audit Logs Module Stub
export function AuditLogsModule() {
  return (
    <AdminModuleStub
      title="System Audit & Security Logs"
      subtitle="Immutable cryptographic log of all super admin mutations, schema migrations, and permission grants."
      icon={ShieldAlert}
      badge="SECURE TIER-4"
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center py-12">
        <ShieldAlert className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-white">Immutable Platform Audit Trail</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Comprehensive tracing with IP addresses, timestamps, actor IDs, and differential JSON payloads.
        </p>
      </div>
    </AdminModuleStub>
  );
}

// 7. Broadcast Alerts Module Stub
export function BroadcastAlertsModule() {
  return (
    <AdminModuleStub
      title="Platform Broadcast Alerts"
      subtitle="Dispatch banner announcements, scheduled downtime notices, and feature releases to all hotel merchants."
      icon={Bell}
      badge="GLOBAL CHANNEL"
      actionText="Dispatch Broadcast"
      onAction={() => alert('Dispatch Broadcast Notice')}
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center py-12">
        <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-white">Emergency & Maintenance Broadcast Console</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Target broadcast messages to specific merchant tiers or broadcast system-wide across all terminals.
        </p>
      </div>
    </AdminModuleStub>
  );
}

// 8. Master Settings Module Stub
export function MasterSettingsModule() {
  return (
    <AdminModuleStub
      title="Master Platform Settings"
      subtitle="Cluster connection strings, payment gateway API keys, backup schedules, and global feature toggles."
      icon={Settings}
      badge="ROOT ACCESS"
    >
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-center py-12">
        <Settings className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-white">Master Cloud Configuration</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Configure multi-tenant RLS isolation policies, Redis caching ttl, AWS S3 buckets, and SSL renewals.
        </p>
      </div>
    </AdminModuleStub>
  );
}

/**
 * Top-Level Admin Route Tree Definition
 */
export const AdminRoute = (
  <Route path="admin" element={<AdminLayout />}>
    <Route index element={<Navigate to="/admin/dashboard" replace />} />
    <Route path="dashboard" element={<AdminDashboard />} />
    <Route path="properties" element={<PropertiesList />} />
    <Route path="plans" element={<SubscriptionPlans />} />
    <Route path="billing" element={<BillingInvoices />} />
    <Route path="support" element={<SupportTickets />} />
    <Route path="audit-logs" element={<AuditLogs />} />
    <Route path="broadcast" element={<BroadcastManager />} />
    <Route path="settings" element={<AdminSettings />} />
    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
  </Route>
);

export default AdminRoute;
