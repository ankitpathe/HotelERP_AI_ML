import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';
import {
  USER_ROLES,
  checkPermission,
  getRoleDisplayInfo,
} from '../../../Config/rbacConfig';
import {
  LayoutDashboard,
  CalendarCheck,
  UserCheck,
  Sparkles,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  Package,
  BarChart3,
  Moon,
  ChevronRight,
  LogOut,
  ShoppingCart,
  Truck,
  Wrench,
  DollarSign,
  UserCog,
  Settings,
  MapPin,
  Shield,
  Building,
  Printer,
  X,
} from 'lucide-react';

export const Sidebar = ({ className = '', isCollapsed = false, setIsCollapsed = null, onClose = null, hideHeader = false }) => {
  const { hotelInfo, setActiveModal } = useHotelContext();
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, shortcut: 'Alt+1', modal: null },
    { id: 'front-desk', path: '/front-desk', label: 'Front Desk', icon: UserCheck, shortcut: 'Alt+2', modal: null },
    { id: 'reservations', path: '/reservations', label: 'Bookings', icon: CalendarCheck, shortcut: 'Alt+3', modal: null },
    { id: 'restaurant-pos', path: '/restaurant-pos', label: 'Restaurant Billing', icon: UtensilsCrossed, shortcut: 'Alt+5', modal: null },
    { id: 'kitchen-kot', path: '/kitchen-kot', label: 'Kitchen Orders', icon: UtensilsCrossed, shortcut: 'Alt+6', modal: null },
    { id: 'inventory', path: '/inventory', label: 'Stock & Items', icon: Package, shortcut: 'Alt+7', modal: null },
    { id: 'suppliers', path: '/purchase', label: 'Suppliers / Vendors', icon: Truck, shortcut: 'Alt+P', modal: null },
    { id: 'housekeeping', path: '/housekeeping', label: 'Room Cleaning', icon: Sparkles, shortcut: 'Alt+8', modal: null },
    { id: 'maintenance', path: '/maintenance', label: 'Repairs & Fixes', icon: Wrench, shortcut: 'Alt+9', modal: null },
    { id: 'payments', path: '/payments', label: 'Cash Register', icon: CreditCard, shortcut: 'Alt+0', modal: null },
    { id: 'expenses', path: '/expenses', label: 'Daily Expenses', icon: DollarSign, shortcut: 'Alt+E', modal: null },
    { id: 'reports', path: '/reports', label: 'Business Reports', icon: BarChart3, shortcut: 'Alt+R', modal: null },
    { id: 'staff', path: '/staff', label: 'Staff & Logins', icon: UserCog, shortcut: 'Alt+U', modal: null },
    { id: 'settings', path: '/settings', label: 'Hotel Settings', icon: Settings, shortcut: 'Alt+S', modal: null },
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

  return (
    <aside className={`${isCollapsed ? 'w-16' : 'w-60'} bg-white text-slate-700 flex flex-col h-full z-40 border-r border-slate-200 select-none shadow-xs flex-shrink-0 transition-all duration-300 ${className}`}>
      {/* Brand Header: Flush with TopHeader (h-14 / 56px) */}
      {!hideHeader && (
        <div className={`h-14 border-b border-slate-200 flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'} bg-white flex-shrink-0`}>
          {isCollapsed ? (
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
              M
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <img 
                  src="/Moliaanlogo.svg" 
                  alt="Moliaan Hotel & Restaurant ERP" 
                  className="h-7 w-auto object-contain max-w-[145px]" 
                />
                <span className="bg-blue-50 text-blue-700 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-blue-200 font-bold">
                  PRO
                </span>
              </div>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 active:scale-95 transition-all cursor-pointer"
                  title="Close Sidebar Menu"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Navigation List: Strictly filtered via RBAC */}
      <div className={`flex-1 min-h-0 overflow-y-auto ${isCollapsed ? 'px-1.5' : 'px-3'} py-2 space-y-0.5`}>
        {!isCollapsed && (
          <div className="flex items-center justify-between px-2 pb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Core Operations
            </span>
            <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
              {visibleNavItems.length} modules
            </span>
          </div>
        )}

        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path === '/dashboard' && location.pathname === '/') ||
            (item.id === 'reservations' && (location.pathname === '/reservations' || location.pathname === '/new-reservation' || location.pathname === '/corporate-booking' || location.pathname === '/reservation-calendar' || location.pathname === '/tape-chart')) ||
            ((item.id === 'suppliers' || item.id === 'purchase') && (location.pathname === '/purchase' || location.pathname === '/suppliers' || location.pathname === '/vendors' || location.pathname === '/purchase/add-supplier' || location.pathname === '/add-supplier' || location.pathname === '/inventory/add-supplier')) ||
            (item.id === 'inventory' && (location.pathname === '/inventory' || location.pathname === '/inventory/stock-in' || location.pathname === '/stock-in'));

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              title={item.label}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'} rounded-xl text-xs font-semibold transition-all group cursor-pointer active:scale-98 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 border-r-4 border-r-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 truncate'}`}>
                <Icon
                  className={`w-4 h-4 transition-colors shrink-0 ${
                    isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </div>

              {!isCollapsed && (
                <>
                  {item.shortcut && (
                    <span
                      className={`hidden lg:inline-flex text-[9px] tabular-nums font-bold px-1.5 py-0.5 rounded border transition-colors select-none ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                          : 'bg-slate-100 text-slate-500 border-slate-200/90 group-hover:bg-slate-200/70 group-hover:text-slate-800'
                      }`}
                    >
                      {item.shortcut}
                    </span>
                  )}
                  <ChevronRight
                    className={`lg:hidden w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Staff Profile & Terminal Status */}
      <div className={`${isCollapsed ? 'p-2' : 'p-3'} border-t border-slate-200 bg-slate-50/70 shrink-0 mt-auto`}>
        {!isCollapsed ? (
          <>
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] text-emerald-700 font-bold tracking-tight">TERMINAL ONLINE</span>
              </div>
              <span className="text-[10px] tabular-nums text-slate-500 font-semibold">{user?.terminalId || 'FD-TERM-01'}</span>
            </div>

            <div className="bg-white rounded-lg p-2 border border-slate-200 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  {(user?.name || 'User').split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Rahul Sharma'}</p>
                  <p className="text-[10px] text-slate-500 font-medium truncate">
                    {roleInfo.title}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  logout();
                }}
                title="Sign out (Desk Handover)"
                className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs relative"
              title={`${user?.name || 'Rahul Sharma'} (${roleInfo.title})`}
            >
              {(user?.name || 'User').split(' ').map(n => n[0]).join('')}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
          </div>
        )}
      </div>

      {/* Executive Settings & Quick-Action Icon Bar */}
      <div className={`${isCollapsed ? 'p-2' : 'px-3 py-2'} bg-slate-100/95 border-t border-slate-200 shrink-0 flex items-center justify-between select-none`}>
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  navigate('/settings');
                }}
                title="System Settings"
                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  navigate('/settings/room-rates');
                }}
                title="Room Rates & Tariff"
                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-white transition-colors cursor-pointer"
              >
                <DollarSign className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  navigate('/reports');
                }}
                title="Reports & Analytics"
                className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-white transition-colors cursor-pointer"
              >
                <BarChart3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  window.print();
                }}
                title="Print Workstation (Ctrl+P)"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] tabular-nums font-bold">v2.4</span>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (typeof onClose === 'function') onClose();
              navigate('/settings');
            }}
            title="System Settings"
            className="w-full flex justify-center p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
