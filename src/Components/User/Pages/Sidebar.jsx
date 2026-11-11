import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';
import {
  checkPermission,
  getRoleDisplayInfo,
} from '../../../Config/rbacConfig';
import {
  Home,
  UserCheck,
  CalendarCheck,
  UtensilsCrossed,
  ChefHat,
  Package,
  Truck,
  Sparkles,
  Wrench,
  CreditCard,
  DollarSign,
  BarChart3,
  UserCog,
  Settings,
  Building2,
  ChevronDown,
  Bell,
  LogOut,
  X,
} from 'lucide-react';

export const Sidebar = ({ className = '', isCollapsed = false, setIsCollapsed = null, onClose = null, hideHeader = false }) => {
  const { setActiveModal } = useHotelContext();
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: Home, shortcut: 'Alt+1' },
    { id: 'front-desk', path: '/front-desk', label: 'Front Desk', icon: UserCheck, shortcut: 'Alt+2' },
    { id: 'reservations', path: '/reservations', label: 'Bookings', icon: CalendarCheck, shortcut: 'Alt+3' },
    { id: 'restaurant-pos', path: '/restaurant-pos', label: 'Restaurant Billing', icon: UtensilsCrossed, shortcut: 'Alt+5' },
    { id: 'kitchen-kot', path: '/kitchen-kot', label: 'Kitchen Orders', icon: ChefHat, shortcut: 'Alt+6', badge: 'Live' },
    { id: 'inventory', path: '/inventory', label: 'Stock & Items', icon: Package, shortcut: 'Alt+7' },
    { id: 'suppliers', path: '/purchase', label: 'Suppliers / Vendors', icon: Truck, shortcut: 'Alt+P' },
    { id: 'housekeeping', path: '/housekeeping', label: 'Room Cleaning', icon: Sparkles, shortcut: 'Alt+8' },
    { id: 'maintenance', path: '/maintenance', label: 'Repairs & Fixes', icon: Wrench, shortcut: 'Alt+9' },
    { id: 'payments', path: '/payments', label: 'Cash Register', icon: CreditCard, shortcut: 'Alt+0' },
    { id: 'expenses', path: '/expenses', label: 'Daily Expenses', icon: DollarSign, shortcut: 'Alt+E' },
    { id: 'reports', path: '/reports', label: 'Business Reports', icon: BarChart3, shortcut: 'Alt+R' },
    { id: 'staff', path: '/staff', label: 'Staff & Logins', icon: UserCog, shortcut: 'Alt+U' },
    { id: 'settings', path: '/settings', label: 'Hotel Settings', icon: Settings, shortcut: 'Alt+S' },
  ];

  // RBAC Filter: Strictly only render navigation links permitted for the authenticated user's role
  const visibleNavItems = useMemo(() => {
    return navItems.filter((item) => checkPermission(user?.role, item.path));
  }, [user?.role]);

  const handleNavClick = (item) => {
    if (item.modal) {
      setActiveModal(item.modal);
    }
    if (typeof onClose === 'function') {
      onClose();
    }
    navigate(item.path);
  };

  const roleInfo = getRoleDisplayInfo(user?.role);
  const initials = (user?.name || 'Rahul Sharma')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'RS';

  return (
    <aside
      className={`${
        isCollapsed ? 'w-16' : 'w-60'
      } bg-[#070D1E] text-slate-200 flex flex-col h-full z-40 border-r border-slate-800/80 select-none shadow-2xl flex-shrink-0 transition-all duration-300 relative overflow-hidden ${className}`}
    >
      {/* Decorative Wave at Bottom */}
      <div className="absolute -bottom-6 left-0 right-0 h-44 pointer-events-none opacity-35 overflow-hidden z-0">
        <svg viewBox="0 0 240 160" preserveAspectRatio="none" className="w-full h-full fill-blue-600/25">
          <path d="M0,90 C70,150 140,50 240,110 L240,160 L0,160 Z" />
        </svg>
      </div>
      {/* Brand Header */}
      {!hideHeader && (
        <div
          className={`h-16 border-b border-slate-800/70 flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          } bg-[#070D1E] flex-shrink-0 relative z-10`}
        >
          {isCollapsed ? (
            <div className="relative w-8 h-8 flex items-center justify-center shrink-0" title="MOLIAAN Hotel ERP">
              <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none">
                <path
                  d="M18 2 L33 10.5 V25.5 L18 34 L3 25.5 V10.5 Z"
                  fill="#0B132B"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                />
                <path
                  d="M10 24 V12 L18 20 L26 12 V24"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none">
                  <path
                    d="M18 2 L33 10.5 V25.5 L18 34 L3 25.5 V10.5 Z"
                    fill="#0B132B"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M10 24 V12 L18 20 L26 12 V24"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-[15px] font-black tracking-widest text-white leading-none block font-sans">
                  MOLIAAN
                </span>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase block mt-1">
                  Hotel ERP
                </span>
              </div>
            </div>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              title="Close Sidebar Menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Navigation List: Strictly filtered via RBAC */}
      <div className={`flex-1 min-h-0 overflow-y-auto dark-sidebar-scroll ${isCollapsed ? 'px-2' : 'px-3'} py-3 space-y-1 relative z-10`}>
        {!isCollapsed && (
          <div className="px-2 pt-1 pb-2 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              CORE OPERATIONS
            </span>
          </div>
        )}

        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path === '/dashboard' && location.pathname === '/') ||
            (item.id === 'reservations' &&
              (location.pathname === '/reservations' ||
                location.pathname === '/new-reservation' ||
                location.pathname === '/corporate-booking' ||
                location.pathname === '/reservation-calendar' ||
                location.pathname === '/tape-chart')) ||
            ((item.id === 'suppliers' || item.id === 'purchase') &&
              (location.pathname === '/purchase' ||
                location.pathname === '/suppliers' ||
                location.pathname === '/vendors' ||
                location.pathname === '/purchase/add-supplier' ||
                location.pathname === '/add-supplier' ||
                location.pathname === '/inventory/add-supplier')) ||
            (item.id === 'inventory' &&
              (location.pathname === '/inventory' ||
                location.pathname === '/inventory/stock-in' ||
                location.pathname === '/stock-in'));

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              title={`${item.label} (${item.shortcut})`}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'
              } rounded-xl text-xs font-medium transition-all group cursor-pointer active:scale-98 ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-colors shrink-0 ${
                  isActive ? 'text-white stroke-[2.2]' : 'text-slate-400 group-hover:text-white stroke-[1.8]'
                }`}
              />
              {!isCollapsed && (
                <div className="flex items-center justify-between flex-1 min-w-0">
                  <span className="truncate">{item.label}</span>
                  <div className="flex items-center gap-1.5 shrink-0 ml-auto pl-1">
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                          isActive
                            ? 'bg-blue-500/80 text-white'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.shortcut && (
                      <span
                        className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded transition-colors ${
                          isActive
                            ? 'bg-blue-500/40 text-blue-100 border border-blue-400/30'
                            : 'text-slate-400 group-hover:text-slate-200 border border-white/10 bg-white/[0.04]'
                        }`}
                      >
                        {item.shortcut}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Admin & Settings Section + User Profile Card */}
      <div className={`${isCollapsed ? 'p-2' : 'p-3'} border-t border-slate-800/80 bg-[#050915]/90 backdrop-blur-xs shrink-0 mt-auto select-none relative z-10`}>
        {!isCollapsed ? (
          <>
            <div className="px-1 mb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                ADMIN & SETTINGS
              </span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>

            {/* User Profile Card */}
            <div
              onClick={() => {
                if (typeof onClose === 'function') onClose();
                navigate('/settings');
              }}
              title="Open Settings & Account"
              className="bg-white/[0.04] hover:bg-white/[0.08] rounded-xl p-2.5 border border-white/[0.08] shadow-sm flex items-center justify-between transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs ring-1 ring-white/20 shadow-sm">
                    {initials}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#050915]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate group-hover:text-blue-300 transition-colors">
                    {user?.name || 'Rahul Sharma'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium truncate">
                    {roleInfo.title || 'General Manager'}
                  </p>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors shrink-0" />
            </div>

            {/* Bottom 3 Quick Actions: Settings, Notifications, Logout */}
            <div className="flex items-center justify-between px-1 pt-2.5 text-slate-400">
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  navigate('/settings');
                }}
                title="Hotel Master Settings"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Notifications"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] relative transition-all cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center leading-none ring-1.5 ring-[#050915]">
                  2
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  logout();
                }}
                title="Sign out (Desk Handover)"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-1">
            <div
              onClick={() => {
                if (typeof onClose === 'function') onClose();
                navigate('/settings');
              }}
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md relative cursor-pointer ring-1 ring-white/20"
              title={`${user?.name || 'Rahul Sharma'} (${roleInfo.title})`}
            >
              {initials}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#050915]" />
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof onClose === 'function') onClose();
                navigate('/settings');
              }}
              title="Settings"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof onClose === 'function') onClose();
                logout();
              }}
              title="Sign Out"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
