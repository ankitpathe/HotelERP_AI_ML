import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, Search, Bell, Shield, Radio, Sparkles, 
  ChevronDown, ExternalLink, CheckCircle2, AlertTriangle, 
  Info, X, Layers, PlusCircle, RefreshCw
} from 'lucide-react';

export default function AdminHeader({ onOpenMobileMenu, onRefresh, isRefreshing }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Module Name Mapper for breadcrumbs
  const getPageTitle = (path) => {
    if (path.includes('/admin/properties')) return { title: 'Hotel Merchants Registry', subtitle: 'Manage active hotel clients, licenses & instances' };
    if (path.includes('/admin/plans')) return { title: 'Plans & Pricing', subtitle: 'SaaS subscription packages, tiers & add-on features' };
    if (path.includes('/admin/billing')) return { title: 'Billing & Invoices', subtitle: 'Merchant recurring revenues, GST invoices & gateway telemetry' };
    if (path.includes('/admin/support')) return { title: 'Support Desk Tickets', subtitle: 'Multi-tenant priority escalation queue & merchant SLA' };
    if (path.includes('/admin/audit-logs')) return { title: 'System Audit Logs', subtitle: 'Super admin security actions, schema changes & API tracing' };
    if (path.includes('/admin/broadcast')) return { title: 'Broadcast Alerts', subtitle: 'Send real-time banner alerts & system notices to hotels' };
    if (path.includes('/admin/settings')) return { title: 'Master Platform Settings', subtitle: 'Cluster environment parameters, global payment keys & DB isolation' };
    return { title: 'Global SaaS Control Center', subtitle: 'Cross-tenant fleet telemetry, ARR metrics & platform health' };
  };

  const currentInfo = getPageTitle(location.pathname);

  const notifications = [
    {
      id: 1,
      type: 'success',
      title: 'New Hotel Onboarded',
      desc: 'Bayview Grand Resort Goa (TNT-1005) activated on Enterprise PRO.',
      time: '12m ago',
      read: false
    },
    {
      id: 2,
      type: 'warning',
      title: 'License Renewal Due',
      desc: 'Royal Orchid Suites renewal scheduled in 3 days (₹24,999/mo).',
      time: '45m ago',
      read: false
    },
    {
      id: 3,
      type: 'info',
      title: 'Automated Snapshot Complete',
      desc: 'Cross-tenant database backup finished with 0 error codes.',
      time: '2h ago',
      read: true
    }
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 py-3 select-none">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Hamburger & Dynamic Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                ROOT CONSOLE
              </span>
              <h1 className="text-sm lg:text-base font-bold text-white tracking-tight truncate">
                {currentInfo.title}
              </h1>
            </div>
            <p className="hidden md:block text-[11px] text-slate-400 font-medium truncate mt-0.5">
              {currentInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Quick Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-2">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotel merchants, GSTIN, invoices, logs... (Ctrl+K)"
              className="w-full bg-slate-900/90 hover:bg-slate-900 focus:bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl pl-9 pr-14 py-1.5 text-xs text-slate-200 placeholder-slate-500 transition-all focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
            />
            <kbd className="hidden sm:inline-flex absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-400 bg-slate-800 border border-slate-700 rounded shadow-xs">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Right: Telemetry pill, Notifications & Quick Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Cluster Status Telemetry Pill */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] font-mono">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300 font-medium">Node AP-SOUTH-01</span>
            <span className="text-slate-500">&bull;</span>
            <span className="text-emerald-400 font-bold">99.98% SLA</span>
          </div>

          {/* Refresh Control */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              title="Refresh SaaS Telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
            </button>
          )}

          {/* Quick Action: New Hotel Modal */}
          <button
            type="button"
            onClick={() => navigate('/admin/properties')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20 active:scale-95 transition-all cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Hotel</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-slate-950"></span>
            </button>

            {showNotifications && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowNotifications(false)} 
                />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 p-3 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-white">System Broadcasts</span>
                      <span className="text-[10px] font-mono bg-blue-500/20 text-blue-400 px-1.5 py-0.2 rounded font-bold">
                        2 NEW
                      </span>
                    </div>
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-500 hover:text-slate-300 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div 
                        key={n.id} 
                        className={`p-2.5 rounded-xl border text-xs transition-colors ${
                          n.read 
                            ? 'bg-slate-950/50 border-slate-800/60 text-slate-400' 
                            : 'bg-slate-950 border-blue-500/30 text-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-white text-xs">{n.title}</p>
                          <span className="text-[10px] font-mono text-slate-500 shrink-0">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{n.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-800 flex items-center justify-between">
                    <button 
                      onClick={() => {
                        setShowNotifications(false);
                        navigate('/admin/broadcast');
                      }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
                    >
                      Broadcast Console &rarr;
                    </button>
                    <span className="text-[10px] font-mono text-slate-500">Cluster: Active</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Super Admin Quick Avatar */}
          <div className="flex items-center gap-2 pl-1 border-l border-slate-800/80">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
              SA
            </div>
            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-bold text-white leading-none">Super Admin</p>
              <span className="text-[10px] font-mono text-emerald-400 font-medium">Tier-4 Root</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
