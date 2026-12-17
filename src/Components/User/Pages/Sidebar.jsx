import React, { useMemo, useState } from 'react';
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
  ChevronRight,
  Bell,
  LogOut,
  X,
  BookOpen,
  BrainCircuit,
} from 'lucide-react';

export const Sidebar = ({ className = '', isCollapsed = false, setIsCollapsed = null, onClose = null, hideHeader = false }) => {
  const { setActiveModal } = useHotelContext();
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const [isStockDropdownOpen, setIsStockDropdownOpen] = useState(() => {
    return (
      location.pathname.startsWith('/inventory') ||
      location.pathname.startsWith('/recipes') ||
      location.pathname.startsWith('/suppliers') ||
      location.pathname.startsWith('/vendors') ||
      location.pathname.startsWith('/purchase')
    );
  });

  const navItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: Home, shortcut: 'Alt+1' },
    { id: 'front-desk', path: '/front-desk', label: 'Front Desk', icon: UserCheck, shortcut: 'Alt+2' },
    { id: 'reservations', path: '/bookings', label: 'Bookings', icon: CalendarCheck, shortcut: 'Alt+3' },
    { id: 'restaurant-pos', path: '/restaurant-pos', label: 'Restaurant Billing', icon: UtensilsCrossed, shortcut: 'Alt+5' },
    { id: 'kitchen-kot', path: '/kitchen-kot', label: 'Kitchen Orders', icon: ChefHat, shortcut: 'Alt+6', badge: 'Live' },
    {
      id: 'stock-parent',
      label: 'Stock & Items',
      icon: Package,
      path: '/inventory',
      shortcut: 'Alt+7',
      isDropdown: true,
      subItems: [
        { id: 'inventory', path: '/inventory', label: 'Stock & Items', icon: Package, shortcut: 'Alt+7' },
        { id: 'recipes', path: '/recipes', label: 'Recipe & Costing', icon: BookOpen, shortcut: 'Alt+C', badge: 'BOM' },
        { id: 'demand-forecast', path: '/demand-forecast', label: 'Demand Forecast', icon: BrainCircuit, badge: 'ML' },
        { id: 'suppliers', path: '/suppliers', label: 'Suppliers', icon: Truck, shortcut: 'Alt+P' },
      ]
    },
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
    return navItems.filter((item) => {
      if (item.isDropdown) {
        item.allowedSubItems = (item.subItems || []).filter(sub => checkPermission(user?.role, sub.path));
        return item.allowedSubItems.length > 0;
      }
      return checkPermission(user?.role, item.path);
    });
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
        isCollapsed ? 'w-16' : 'w-64'
      } bg-white text-slate-700 flex flex-col h-full z-40 border-r border-slate-200 select-none shadow-sm flex-shrink-0 transition-all duration-300 relative ${className}`}
    >
      {/* Brand Header */}
      {!hideHeader && (
        <div
          className={`h-16 border-b border-slate-200 flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          } bg-white flex-shrink-0 relative z-10`}
        >
          {isCollapsed ? (
            <div className="relative w-8 h-8 flex items-center justify-center shrink-0" title="PENCH Hotel ERP">
              <svg viewBox="0 0 36 36" className="w-8 h-8" fill="none">
                <path
                  d="M18 2 L33 10.5 V25.5 L18 34 L3 25.5 V10.5 Z"
                  fill="#EFF6FF"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                />
                <path
                  d="M10 24 V12 L18 20 L26 12 V24"
                  stroke="#0284C7"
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
                    fill="#EFF6FF"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M10 24 V12 L18 20 L26 12 V24"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-[15px] font-black tracking-widest text-slate-900 leading-none block font-sans">
                  PENCH
                </span>
                <span className="text-[10px] text-blue-600 font-bold tracking-wider uppercase block mt-1">
                  Hotel ERP
                </span>
              </div>
            </div>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer"
              title="Close Sidebar Menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Navigation List: Strictly filtered via RBAC */}
      <div className={`flex-1 min-h-0 overflow-y-auto ${isCollapsed ? 'px-2' : 'px-3'} py-3 space-y-1 relative z-10`}>
        {!isCollapsed && (
          <div className="px-2 pt-1 pb-2 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              CORE OPERATIONS
            </span>
          </div>
        )}

        {visibleNavItems.map((item) => {
          const Icon = item.icon;

          if (item.isDropdown) {
            const isChildActive = (item.allowedSubItems || []).some(sub => 
              location.pathname === sub.path ||
              (sub.id === 'inventory' && location.pathname.startsWith('/inventory')) ||
              (sub.id === 'recipes' && location.pathname.startsWith('/recipes')) ||
              (sub.id === 'suppliers' && (location.pathname.startsWith('/suppliers') || location.pathname.startsWith('/vendors') || location.pathname.startsWith('/purchase')))
            );

            if (isCollapsed) {
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.allowedSubItems[0] || item)}
                  title="Stock & Inventory (Alt+7)"
                  className={`w-full flex items-center justify-center p-2.5 text-xs transition-all group cursor-pointer active:scale-98 ${
                    isChildActive
                      ? 'bg-blue-50 text-blue-700 font-bold border-r-4 border-blue-600 rounded-l-xl rounded-r-none shadow-2xs'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50 font-medium rounded-xl'
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-colors shrink-0 ${isChildActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-400 group-hover:text-blue-600 stroke-[1.8]'}`} />
                </button>
              );
            }

            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  onClick={() => setIsStockDropdownOpen(prev => !prev)}
                  title={`${item.label} (Alt+7)`}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs transition-all group cursor-pointer rounded-xl ${
                    isChildActive
                      ? 'text-blue-700 font-bold bg-blue-50/70'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50 font-semibold'
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-colors shrink-0 ${isChildActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-500 group-hover:text-blue-600 stroke-[1.8]'}`} />
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  <div className="flex items-center gap-1.5 shrink-0 ml-auto pl-1">
                    <span className="text-[10px] font-mono text-slate-400 font-normal">
                      Alt+7
                    </span>
                    {isStockDropdownOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition" />
                    )}
                  </div>
                </button>

                {isStockDropdownOpen && (
                  <div className="pl-4 pr-1 py-0.5 space-y-0.5 border-l-2 border-slate-200 ml-5 my-0.5 animate-in fade-in duration-100">
                    {item.allowedSubItems.map(sub => {
                      const SubIcon = sub.icon;
                      const isSubActive =
                        location.pathname === sub.path ||
                        (sub.id === 'recipes' && location.pathname.startsWith('/recipes')) ||
                        (sub.id === 'inventory' && (location.pathname === '/inventory' || location.pathname.startsWith('/inventory/stock-in'))) ||
                        (sub.id === 'suppliers' && (location.pathname === '/suppliers' || location.pathname === '/vendors' || location.pathname === '/purchase'));

                      return (
                        <button
                          key={sub.id}
                          onClick={() => handleNavClick(sub)}
                          title={`${sub.label} (${sub.shortcut})`}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs transition-all group cursor-pointer rounded-lg ${
                            isSubActive
                              ? 'bg-blue-600 text-white font-bold shadow-xs'
                              : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100 font-medium'
                          }`}
                        >
                          <SubIcon className={`w-3.5 h-3.5 shrink-0 ${isSubActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                          <span className="flex-1 text-left truncate">{sub.label}</span>
                          {sub.badge && (
                            <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${isSubActive ? 'bg-blue-800 text-blue-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                              {sub.badge}
                            </span>
                          )}
                          {sub.shortcut && (
                            <span className={`text-[10px] font-mono ${isSubActive ? 'text-blue-100 font-semibold' : 'text-slate-400 font-normal'}`}>
                              {sub.shortcut}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive =
            location.pathname === item.path ||
            (item.path === '/dashboard' && location.pathname === '/') ||
            (item.id === 'reservations' &&
              (location.pathname === '/bookings' ||
                location.pathname === '/bookings/new' ||
                location.pathname === '/reservations' ||
                location.pathname === '/new-reservation' ||
                location.pathname === '/corporate-booking' ||
                location.pathname === '/reservation-calendar' ||
                location.pathname === '/tape-chart'));

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              title={`${item.label} (${item.shortcut})`}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'
              } text-xs transition-all group cursor-pointer active:scale-98 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-bold border-r-4 border-blue-600 rounded-l-xl rounded-r-none shadow-2xs'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50 font-medium rounded-xl'
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-colors shrink-0 ${
                  isActive ? 'text-blue-600 stroke-[2.2]' : 'text-slate-400 group-hover:text-blue-600 stroke-[1.8]'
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
                            ? 'bg-blue-100 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.shortcut && (
                      <span
                        className={`text-[10px] font-mono transition-colors ${
                          isActive
                            ? 'text-blue-600 font-bold'
                            : 'text-slate-400 font-normal'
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
      <div className={`${isCollapsed ? 'p-2' : 'p-3'} border-t border-slate-200 bg-slate-50/80 shrink-0 mt-auto select-none relative z-10`}>
        {!isCollapsed ? (
          <>
            <div className="px-1 mb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                ADMIN & SETTINGS
              </span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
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
              className="bg-white hover:bg-slate-100/80 rounded-xl p-2.5 border border-slate-200 shadow-2xs flex items-center justify-between transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-xs">
                    {initials}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                    {user?.name || 'Rahul Sharma'}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium truncate">
                    {roleInfo.title || 'General Manager'}
                  </p>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
            </div>

            {/* Bottom 3 Quick Actions: Settings, Notifications, Logout */}
            <div className="flex items-center justify-between px-1 pt-2.5 text-slate-500">
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  navigate('/settings');
                }}
                title="Hotel Master Settings"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Notifications"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 relative transition-all cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center leading-none ring-1.5 ring-white">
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
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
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
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md relative cursor-pointer ring-2 ring-white"
              title={`${user?.name || 'Rahul Sharma'} (${roleInfo.title})`}
            >
              {initials}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof onClose === 'function') onClose();
                navigate('/settings');
              }}
              title="Settings"
              className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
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
              className="w-8 h-8 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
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
