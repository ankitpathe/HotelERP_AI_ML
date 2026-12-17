import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Building2, CreditCard, Receipt, 
  HelpCircle, ShieldAlert, Bell, Settings, LogOut, X, Sparkles
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/admin/dashboard', label: 'Global Dashboard', icon: LayoutDashboard },
  { path: '/admin/properties', label: 'Hotel Merchants', icon: Building2 },
  { path: '/admin/plans', label: 'Plans & Pricing', icon: CreditCard },
  { path: '/admin/billing', label: 'Billing & Invoices', icon: Receipt },
  { path: '/admin/support', label: 'Support Tickets', icon: HelpCircle },
  { path: '/admin/audit-logs', label: 'System Audit Logs', icon: ShieldAlert },
  { path: '/admin/broadcast', label: 'Broadcast Alerts', icon: Bell },
  { path: '/admin/settings', label: 'Master Settings', icon: Settings },
];

export default function AdminSidebar({ onClose }) {
  const navigate = useNavigate();

  return (
    <div className="w-full h-full bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800/80 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="bg-white rounded-lg px-2 py-1 flex items-center justify-center">
            <img 
              src="/logo.png" 
              alt="Pench Hotel & Restaurant ERP" 
              className="h-8 w-auto object-contain max-w-[160px]" 
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/logo/logo.png";
              }}
            />
          </div>
          {onClose && (
            <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1 ml-1 shrink-0">
              <X className="w-5 h-5"/>
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0"/>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Super Admin Bottom Profile */}
      <div className="p-3 border-t border-slate-800/80">
        <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              SA
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">Super Admin</p>
              <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"/> Root Access
              </p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/login')} 
            className="text-slate-400 hover:text-rose-400 p-1.5 transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4"/>
          </button>
        </div>
      </div>
    </div>
  );
}
