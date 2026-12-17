import React, { useState } from 'react';
import { Route, Outlet, useOutletContext, useNavigate, useLocation, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import ProtectedRoute from './ProtectedRoute';
import { USER_ROLES } from '../Config/rbacConfig';
import { useAuthContext } from '../Context/AuthProvider';
import Sidebar from '../Components/User/Pages/Sidebar';
import TopHeader from '../Components/Layout/TopHeader';
import ShortcutFooter from '../Components/User/Pages/ShortcutFooter';
import GlobalModals from '../Components/User/Components/Modals/GlobalModals';
import useHotkeys from '../Utils/useHotkeys';
import { useHotelContext } from '../Context/HotelContext';
import { 
  ArrowLeft, ShieldAlert, Building2, Users, UtensilsCrossed, 
  Clock, Menu, X, Bell, LayoutDashboard, Receipt, Sparkles,
  CheckCircle2, AlertTriangle, AlertCircle, Info 
} from 'lucide-react';
import { useFormEnterNavigation } from '../Utils/formNavigation';

// Extracted modules imported cleanly from User/Modules
import {
  DashboardHome,
  FrontDeskModule,
  ReservationsModule,
  ReservationCalendarModule,
  RoomRackModule,
  RoomAvailabilityModule,
  NewReservationModule,
  CorporateBookingModule,
  RestaurantPosModule,
  RecipeManagementModule,
  DemandForecastModule,
  KitchenKOTModule,
  KotKitchenModule,
  InventoryModule,
  AddSupplierModule,
  PurchaseSuppliersModule,
  PurchaseModule,
  RoomCleaningModule,
  HousekeepingModule,
  MaintenanceModule,
  PaymentsModule,
  CashDrawerModule,
  CashRegisterModule,
  ExpensesModule,
  DailyExpensesModule,
  ReportsModule,
  StaffModule,
  SettingsModule,
  HotelPropertySettingsModule,
  RoomSettingsModule,
  RoomRatesModule,
  RestaurantPOSSettingsModule,
  InventorySettingsModule,
  PaymentBillingSettingsModule,
  GuestReservationSettingsModule,
  HousekeepingSettingsModule,
  MaintenanceSettingsModule,
  StaffSecuritySettingsModule,
  NotificationSettingsModule,
  SystemPreferencesModule,
  IntegrationAPIModule,
  SuperAdminPlaceholder,
  DashNotFound,
} from '../Components/User/Modules';

/**
 * RouteWrapper pattern injecting onNavigate, onBack, headerSearchQuery
 */
export const RouteWrapper = ({ Component, title, subtitle, fallbackBack = '/dashboard' }) => {
  const outletContext = useOutletContext() || {};
  const navigate = useNavigate();

  const handleBack = () => {
    if (outletContext.onBack) {
      outletContext.onBack();
    } else {
      navigate(fallbackBack);
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden animate-in fade-in duration-150">
      {title && (
        <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-none truncate flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                {title}
              </h1>
              {subtitle && <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">{subtitle}</p>}
            </div>
          </div>
        </div>
      )}
      <div className={title ? "p-3 space-y-4" : ""}>
        <Component {...outletContext} />
      </div>
    </div>
  );
};

/**
 * Smart Index Redirect: Dispatches to /front-desk for STAFF (Tier 1) or /dashboard for Managers/Owners
 */
export const RootIndexRedirect = () => {
  const { user } = useAuthContext();
  const target = user?.role === USER_ROLES.STAFF ? '/front-desk' : '/dashboard';
  return <Navigate to={target} replace />;
};

/**
 * Enterprise Dashboard Layout
 */
export const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchQuery, setSearchQuery, hotelInfo, notification } = useHotelContext();
  const { user } = useAuthContext();
  const { lastKeyStroke } = useHotkeys();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Global Quality Gate: Universal Enter-to-Next Field navigation active on all routes
  useFormEnterNavigation();

  // Helper to detect active route for bottom bar
  const currentPath = location.pathname;
  const isDashboardHome = currentPath === '/dashboard' || currentPath === '/';

  const onNavigate = (path) => navigate(path);
  const onBack = () => navigate(-1);

  return (
    <div className="flex h-screen w-full max-w-full overflow-hidden bg-[#f8fafc] text-[#0f172a]">
      {/* 1. Desktop Persistent Sidebar (>= 1024px) */}
      <div className={`hidden lg:flex ${isSidebarCollapsed ? "w-16" : "w-64"} shrink-0 flex-col h-screen sticky top-0 bg-white border-r border-slate-200 shadow-xs transition-all duration-300`}>
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          className="w-full h-full border-r-0 shadow-none"
        />
      </div>

      {/* 2. Global Mobile Slide-Over Sidebar Drawer (< 1024px) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Drawer Panel */}
          <div className="relative w-[85%] max-w-xs bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 border-r border-slate-200">
            <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[2.2]">
                    <path d="M4 18V7l8 6 8-6v11" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 leading-tight">PENCH</h3>
                  <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                    Hotel ERP
                  </span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>

            {/* Sidebar Module Navigation List */}
            <div className="flex-1 overflow-y-auto">
              <Sidebar
                hideHeader={true}
                className="w-full border-r-0 shadow-none h-full"
                onClose={() => setIsMobileMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Operational Viewport */}
      <div className="flex-1 flex flex-col h-full min-w-0 w-full max-w-full overflow-hidden">
        
        {/* Desktop Header (>= 1024px) */}
        <header className="hidden lg:block shrink-0">
          <TopHeader
            isSidebarCollapsed={isSidebarCollapsed}
            toggleSidebar={() => setIsSidebarCollapsed(prev => !prev)}
            propertyName={hotelInfo?.name || "ABC Grand Hotel"}
          />
        </header>

        {/* Global Mobile Top App Bar */}
        <header className="lg:hidden sticky top-0 z-40 w-full bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between shrink-0 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="w-8.5 h-8.5 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 active:scale-95"
            >
              <Menu className="w-4.5 h-4.5"/>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xs font-bold text-slate-900 truncate">{hotelInfo?.name || 'ABC Grand Hotel'}</h1>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Shift Cash: ₹ 24,000</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button type="button" className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 active:scale-95">
              <Bell className="w-3.5 h-3.5"/>
            </button>
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
              {(user?.name || 'Rahul Sharma').split(' ').map(n => n[0]).join('').slice(0, 2) || 'RS'}
            </div>
          </div>
        </header>

        {/* Main Scroll Viewport without top gap */}
        <main className={`flex-1 flex flex-col ${location.pathname.includes("restaurant-pos") ? "overflow-hidden p-0 m-0 bg-[#f8fafc]" : "overflow-y-auto overflow-x-hidden p-3 pt-3 bg-[#f8fafc] gap-2.5 pb-20 lg:pb-3"}`}>
          <Outlet
            context={{
              onNavigate,
              onBack,
              headerSearchQuery: searchQuery,
              setSearchQuery,
              hotelInfo,
              openMobileSidebar: () => setIsMobileMenuOpen(true),
            }}
          />
        </main>

        {/* Single Global Mobile Bottom Bar - Zero Bottom Padding */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1 flex items-center justify-around shadow-lg">
          <button onClick={() => navigate('/dashboard')} className={`flex flex-col items-center gap-0.5 text-[10px] font-bold py-1 px-2 ${currentPath.includes('dashboard') || currentPath === '/' ? 'text-blue-600' : 'text-slate-500'}`}>
            <LayoutDashboard className="w-5 h-5"/><span>Home</span>
          </button>
          <button onClick={() => navigate('/front-desk')} className={`flex flex-col items-center gap-0.5 text-[10px] font-bold py-1 px-2 ${currentPath.includes('front-desk') ? 'text-blue-600' : 'text-slate-500'}`}>
            <Users className="w-5 h-5"/><span>Front Desk</span>
          </button>
          <button onClick={() => navigate('/restaurant-pos')} className={`flex flex-col items-center gap-0.5 text-[10px] font-bold py-1 px-2 ${currentPath.includes('restaurant-pos') ? 'text-blue-600' : 'text-slate-500'}`}>
            <Receipt className="w-5 h-5"/><span>Billing</span>
          </button>
          <button onClick={() => navigate('/kitchen-orders')} className={`flex flex-col items-center gap-0.5 text-[10px] font-bold py-1 px-2 ${currentPath.includes('kitchen-orders') || currentPath.includes('kitchen-kot') ? 'text-blue-600' : 'text-slate-500'}`}>
            <UtensilsCrossed className="w-5 h-5"/><span>KOT</span>
          </button>
          <button onClick={() => setIsMobileMenuOpen(true)} className="flex flex-col items-center gap-0.5 text-[10px] font-bold py-1 px-2 text-slate-500">
            <Menu className="w-5 h-5"/><span>More</span>
          </button>
        </nav>

        {/* ShortcutFooter: Rendered ONLY on desktop dashboard home */}
        {isDashboardHome && (
          <ShortcutFooter
            lastKeyStroke={lastKeyStroke}
            className="sticky bottom-0 z-50 bg-slate-950 h-7 shrink-0 hidden lg:flex"
          />
        )}
      </div>

      {/* Global Modals triggered via Function Keys F1-F12 */}
      <GlobalModals />

      {/* Security Alert Toast for RBAC Access Denial */}
      {notification && (
        <aside
          role="alert"
          aria-live="assertive"
          className={`fixed top-5 right-5 z-[9999] pointer-events-auto flex items-start gap-3.5 px-4 py-3.5 rounded-xl shadow-2xl border transition-all duration-300 animate-in slide-in-from-top-3 fade-in backdrop-blur-md max-w-md ring-1 ring-black/10 ${
            notification.type === 'success'
              ? 'bg-emerald-950/95 text-white border-emerald-800/80'
              : notification.type === 'warning'
              ? 'bg-amber-950/95 text-white border-amber-800/80'
              : notification.type === 'error'
              ? 'bg-rose-950/95 text-white border-rose-800/80'
              : 'bg-slate-900/95 text-white border-slate-700/80'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border ${
              notification.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : notification.type === 'warning'
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : notification.type === 'error'
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : notification.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : notification.type === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <Info className="w-5 h-5" />
            )}
          </div>
          <div className="text-xs min-w-0 flex-1">
            <p
              className={`font-bold uppercase tracking-wider text-[10px] ${
                notification.type === 'success'
                  ? 'text-emerald-400'
                  : notification.type === 'warning'
                  ? 'text-amber-400'
                  : notification.type === 'error'
                  ? 'text-rose-400'
                  : 'text-blue-400'
              }`}
            >
              {notification.type === 'success'
                ? 'Success'
                : notification.type === 'warning'
                ? 'Warning'
                : notification.type === 'error'
                ? 'Action Blocked'
                : 'Notice'}
            </p>
            <p className="text-slate-200 mt-1 leading-relaxed break-words font-medium">
              {notification.message}
            </p>
          </div>
        </aside>
      )}
    </div>
  );
};

/**
 * Base layout route and clean top-level hotel module routes protected by RBAC
 */
export const UserRoute = [
  <Route
    path="/"
    element={
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    }
    key="user-dashboard-layout"
  >
    {/* Default home view with role-aware dispatch */}
    <Route index element={<RootIndexRedirect />} />

    {/* TIER 2: Dashboard (Manager, Owner, Super Admin) */}
    <Route
      path="dashboard"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={DashboardHome} />
        </ProtectedRoute>
      }
    />

    {/* TIER 1: Front Desk (Room Rack Default View) */}
    <Route
      path="front-desk"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={RoomRackModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 2: Bookings / Reservations & Tape Chart */}
    <Route
      path="bookings"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={ReservationCalendarModule} fallbackBack="/front-desk" />
        </ProtectedRoute>
      }
    />
    <Route path="reservations" element={<Navigate to="/bookings" replace />} />
    <Route path="reservation-calendar" element={<Navigate to="/bookings" replace />} />
    <Route path="tape-chart" element={<Navigate to="/bookings" replace />} />
    <Route path="calendar" element={<Navigate to="/bookings" replace />} />

    {/* TIER 2: New Reservation Entry */}
    <Route
      path="bookings/new"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/bookings"
        >
          <RouteWrapper Component={NewReservationModule} fallbackBack="/bookings" />
        </ProtectedRoute>
      }
    />
    <Route path="new-reservation" element={<Navigate to="/bookings/new" replace />} />
    <Route path="new-booking" element={<Navigate to="/bookings/new" replace />} />

    {/* TIER 2: Corporate Booking */}
    <Route
      path="corporate-booking"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/bookings"
        >
          <RouteWrapper Component={CorporateBookingModule} fallbackBack="/bookings" />
        </ProtectedRoute>
      }
    />

    {/* TIER 2: Room Rack (Redirects to /front-desk) */}
    <Route path="rooms" element={<Navigate to="/front-desk" replace />} />
    <Route path="room-rack" element={<Navigate to="/front-desk" replace />} />

    {/* TIER 2: Availability Search */}
    <Route
      path="availability-search"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={RoomAvailabilityModule} fallbackBack="/front-desk" />
        </ProtectedRoute>
      }
    />
    <Route path="availability" element={<Navigate to="/availability-search" replace />} />

    {/* Fallback Redirects for Guest Directory CRM */}
    <Route path="guests" element={<Navigate to="/reservations" replace />} />
    <Route path="guest-directory" element={<Navigate to="/reservations" replace />} />

    {/* TIER 1: Restaurant POS (Staff, Manager, Owner, Super Admin) */}
    <Route
      path="restaurant-pos"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={RestaurantPosModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="restaurant" element={<Navigate to="/restaurant-pos" replace />} />
    <Route path="pos" element={<Navigate to="/restaurant-pos" replace />} />

    {/* TIER 1: Kitchen (KOT) (Staff, Manager, Owner, Super Admin) */}
    <Route
      path="kitchen-kot"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={KitchenKOTModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="kot-kitchen" element={<Navigate to="/kitchen-kot" replace />} />
    <Route path="kitchen-orders" element={<Navigate to="/kitchen-kot" replace />} />


    {/* TIER 1: Recipe Management & Kitchen Costing (Chef, Staff, Manager, Owner) */}
    <Route
      path="recipes"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={RecipeManagementModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="recipe" element={<Navigate to="/recipes" replace />} />
    <Route path="recipes/builder" element={<Navigate to="/recipes" replace />} />
    <Route path="inventory/recipes" element={<Navigate to="/recipes" replace />} />

    {/* TIER 2: Stock & Inventory */}
    <Route
      path="inventory"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={InventoryModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="inventory/stock-in"
      element={<Navigate to="/inventory?tab=stock-in" replace />}
    />
    <Route path="stock-in" element={<Navigate to="/inventory?tab=stock-in" replace />} />
    <Route path="stock-items" element={<Navigate to="/inventory" replace />} />
    <Route path="stock" element={<Navigate to="/inventory" replace />} />

    {/* TIER 2: Vendors & Suppliers (PurchaseSuppliersModule) */}
    <Route
      path="suppliers"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper
            Component={PurchaseSuppliersModule}
            fallbackBack="/dashboard"
            title={null}
          />
        </ProtectedRoute>
      }
    />
    <Route path="purchase" element={<Navigate to="/suppliers" replace />} />
    <Route
      path="suppliers/add-supplier"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={AddSupplierModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="purchase/add-supplier"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={AddSupplierModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="vendors" element={<Navigate to="/suppliers" replace />} />
    <Route path="supplier-ledger" element={<Navigate to="/suppliers" replace />} />
    <Route path="purchase-ledger" element={<Navigate to="/suppliers" replace />} />
    <Route path="add-supplier" element={<Navigate to="/suppliers" replace />} />
    <Route path="inventory/add-supplier" element={<Navigate to="/suppliers" replace />} />

    {/* TIER 1: Housekeeping & Room Turnaround (RoomCleaningModule) */}
    <Route
      path="housekeeping"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={RoomCleaningModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="room-cleaning" element={<Navigate to="/housekeeping" replace />} />
    <Route path="cleaning" element={<Navigate to="/housekeeping" replace />} />

    {/* TIER 1: Maintenance & Repairs (Staff, Manager, Owner, Super Admin) */}
    <Route
      path="maintenance"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={MaintenanceModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="repairs" element={<Navigate to="/maintenance" replace />} />
    <Route path="repairs-fixes" element={<Navigate to="/maintenance" replace />} />

    {/* TIER 2: Payments & Cash Register (Restricted to Manager, Owner & Super Admin) */}
    <Route
      path="payments"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={CashRegisterModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="cash-drawer"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={CashRegisterModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="cash-register" element={<Navigate to="/payments" replace />} />

    {/* TIER 3: Operating Expenses & Outflow (Hotel Owner & Super Admin only) */}
    <Route
      path="expenses"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER, USER_ROLES.STAFF]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={DailyExpensesModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="daily-expenses" element={<Navigate to="/expenses" replace />} />

    {/* TIER 3: Reports & Analytics (Hotel Owner & Super Admin only) */}
    <Route
      path="demand-forecast"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={DemandForecastModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="reports"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={ReportsModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="business-reports" element={<Navigate to="/reports" replace />} />

    {/* TIER 3: Staff & User Management (Hotel Owner & Super Admin only) */}
    <Route path="settings/staff-roles" element={<Navigate to="/roles" replace />} />
    <Route
      path="roles"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="staff"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="staff-users"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="staff/roles"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="staff-users/roles"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="staff/roles/add"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="staff-users/roles/add"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={StaffModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Hotel Settings & System Configurations (Hotel Owner & Super Admin only) */}
    <Route
      path="settings"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={SettingsModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />
    <Route path="hotel-settings" element={<Navigate to="/settings" replace />} />

    {/* TIER 3: Hotel & Property Settings Suite (4 Tabs) */}
    <Route
      path="settings/hotel-property"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={HotelPropertySettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Room Settings Suite (4 Tabs) */}
    <Route
      path="settings/rooms"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={RoomSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Room Rates & Types Suite (5 Tabs) */}
    <Route
      path="settings/room-rates"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={RoomRatesModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Restaurant & POS Settings Suite (4 Tabs) */}
    <Route
      path="settings/restaurant-pos"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={RestaurantPOSSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Inventory Settings Suite (4 Tabs) */}
    <Route
      path="settings/inventory"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={InventorySettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Payment & Billing Settings Suite (4 Tabs) */}
    <Route
      path="settings/payments"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={PaymentBillingSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Guest & Reservation Settings Suite (4 Tabs) */}
    <Route
      path="settings/guest-reservations"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={GuestReservationSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Housekeeping Settings Suite (4 Tabs) */}
    <Route
      path="settings/housekeeping-settings"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={HousekeepingSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Maintenance Settings Suite (4 Tabs) */}
    <Route
      path="settings/maintenance-settings"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={MaintenanceSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Staff & Security Settings Suite (4 Tabs) */}
    <Route
      path="settings/staff-security"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={StaffSecuritySettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Notification Settings Suite (4 Tabs) */}
    <Route
      path="settings/notifications"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={NotificationSettingsModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: System Preferences Suite (4 Tabs) */}
    <Route
      path="settings/system-preferences"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={SystemPreferencesModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Integration & API Suite (4 Tabs) */}
    <Route
      path="settings/integrations"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER]}
          fallback="/settings"
        >
          <RouteWrapper Component={IntegrationAPIModule} fallbackBack="/settings" title={null} />
        </ProtectedRoute>
      }
    />

    {/* HIDDEN TIER-4: Pench Central Platform Ops Console (Dedicated Super Admin only) */}
    <Route
      path="pench-central-console"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <SuperAdminPlaceholder />
        </ProtectedRoute>
      }
    />

    {/* Fallback 404 inside layout */}
    <Route path="*" element={<DashNotFound />} />
  </Route>,
];

export default UserRoute;
