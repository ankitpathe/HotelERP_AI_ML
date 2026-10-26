import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import {
  USER_ROLES,
  checkPermission,
  getRoleDisplayInfo,
} from '../../../Config/rbacConfig';
import {
  LayoutDashboard,
  CalendarCheck,
  Search,
  Grid3X3,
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
  Users,
  ShoppingCart,
  Wrench,
  DollarSign,
  UserCog,
  Settings,
  MapPin,
  Shield,
  Building,
} from 'lucide-react';

export const Sidebar = ({ className = '', isCollapsed = false, setIsCollapsed = null }) => {
  const { hotelInfo, setActiveModal } = useHotelContext();
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, shortcut: 'F1', modal: null },
    { id: 'front-desk', path: '/front-desk', label: 'Front Desk', icon: UserCheck, shortcut: 'F4', modal: null },
    { id: 'reservations', path: '/reservations', label: 'Reservations', icon: CalendarCheck, shortcut: null, modal: null },
    { id: 'rooms', path: '/rooms', label: 'Room Rack', icon: Grid3X3, shortcut: 'F3', modal: null },
    { id: 'availability-search', path: '/availability-search', label: 'Availability Search', icon: Search, shortcut: null, modal: null },
    { id: 'guests', path: '/guests', label: 'Guest Directory', icon: Users, shortcut: null, modal: null },
    { id: 'restaurant-pos', path: '/restaurant-pos', label: 'Restaurant POS', icon: UtensilsCrossed, shortcut: 'F7', modal: null },
    { id: 'kitchen-kot', path: '/kitchen-kot', label: 'Kitchen (KOT)', icon: UtensilsCrossed, shortcut: 'F8', modal: null },
    { id: 'inventory', path: '/inventory', label: 'Stock & Inventory', icon: Package, shortcut: null, modal: null },
    { id: 'purchase', path: '/purchase', label: 'Purchase Orders', icon: ShoppingCart, shortcut: null, modal: null },
    { id: 'housekeeping', path: '/housekeeping', label: 'Housekeeping', icon: Sparkles, shortcut: 'F6', modal: null },
    { id: 'maintenance', path: '/maintenance', label: 'Maintenance & Repairs', icon: Wrench, shortcut: null, modal: null },
    { id: 'payments', path: '/payments', label: 'Payments & Register', icon: CreditCard, shortcut: 'F9', modal: null },
    { id: 'expenses', path: '/expenses', label: 'Operating Expenses', icon: DollarSign, shortcut: null, modal: null },
    { id: 'reports', path: '/reports', label: 'Reports & Audits', icon: BarChart3, shortcut: 'F11', modal: null },
    { id: 'staff', path: '/staff', label: 'Staff & Roles', icon: UserCog, shortcut: null, modal: null },
    { id: 'settings', path: '/settings', label: 'Hotel Settings', icon: Settings, shortcut: null, modal: null },
  ];

  // RBAC Filter: Strictly only render navigation links permitted for the authenticated user's role
  const visibleNavItems = useMemo(() => {
    return navItems.filter((item) => checkPermission(user?.role, item.path));
  }, [user?.role]);

  const handleNavClick = (item) => {
    if (item.modal) {
      setActiveModal(item.modal);
    }
    navigate(item.path);
  };

  const roleInfo = getRoleDisplayInfo(user?.role);

  return (
    <aside className={`${isCollapsed ? 'w-16' : 'w-64'} bg-white text-slate-700 flex flex-col h-full z-40 border-r border-slate-200 select-none shadow-xs flex-shrink-0 transition-all duration-300 ${className}`}>
      {/* Brand Header: Flush with TopHeader (h-14 / 56px) */}
      <div className={`h-14 border-b border-slate-200 flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-between px-4'} bg-white flex-shrink-0`}>
        {isCollapsed ? (
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
            M
          </div>
        ) : (
          <>
            <img 
              src="/Moliaanlogo.svg" 
              alt="Moliaan Hotel & Restaurant ERP" 
              className="h-7 w-auto object-contain max-w-[145px]" 
            />
            <span className="bg-blue-50 text-blue-700 text-[10px] font-mono px-2 py-0.5 rounded border border-blue-200 font-bold">
              PRO
            </span>
          </>
        )}
      </div>

      {/* Navigation List: Strictly filtered via RBAC */}
      <div className={`flex-1 overflow-y-auto ${isCollapsed ? 'px-1.5' : 'px-3'} py-3 space-y-1`}>
        {!isCollapsed && (
          <div className="flex items-center justify-between px-2 pb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Core Operations
            </span>
            <span className="text-[10px] font-mono font-semibold text-slate-400">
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
            (item.id === 'purchase' && (location.pathname === '/purchase' || location.pathname === '/purchase/add-supplier' || location.pathname === '/add-supplier' || location.pathname === '/inventory/add-supplier')) ||
            (item.id === 'inventory' && (location.pathname === '/inventory' || location.pathname === '/inventory/stock-in' || location.pathname === '/stock-in'));

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              title={item.label}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'} rounded-lg text-xs font-semibold transition-all group cursor-pointer ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 border-r-4 border-r-blue-600 shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5 truncate'}`}>
                <Icon
                  className={`w-4 h-4 transition-colors shrink-0 ${
                    isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </div>

              {!isCollapsed && item.shortcut && (
                <ShortcutBadge
                  variant={isActive ? 'primary' : 'outline'}
                  size="xs"
                  className={isActive ? '!bg-blue-600 !text-white !border-blue-700' : '!bg-slate-100 !text-slate-600 !border-slate-300'}
                >
                  {item.shortcut}
                </ShortcutBadge>
              )}
            </button>
          );
        })}
      </div>

      {/* Staff Profile & Terminal Status */}
      <div className={`${isCollapsed ? 'p-2' : 'p-3'} border-t border-slate-200 bg-slate-50/70 flex-shrink-0`}>
        {!isCollapsed ? (
          <>
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-mono text-emerald-700 font-bold">TERMINAL ONLINE</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-semibold">{user?.terminalId || 'FD-TERM-01'}</span>
            </div>

            <div className="bg-white rounded-lg p-2 border border-slate-200 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-2xs">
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
                onClick={logout}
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

      {/* Bottom Hotel Info & App Version Footer */}
      {!isCollapsed && (
        <div className="px-4 py-2.5 bg-slate-100/90 border-t border-slate-200 flex-shrink-0">
          <div className="flex items-center justify-between text-[10px] text-slate-600 font-medium">
            <span className="truncate font-semibold">{hotelInfo?.name || 'ABC Grand Hotel'}</span>
            <span className="font-mono text-slate-400 text-[9px]">v2.4.0</span>
          </div>
          <p className="text-[9px] text-slate-400 mt-0.5 font-medium tracking-tight">Enterprise Multi-Tenant PMS</p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
