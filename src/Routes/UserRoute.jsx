import React, { useState } from 'react';
import { Route, Outlet, useOutletContext, useNavigate, useLocation, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import ProtectedRoute from './ProtectedRoute';
import { USER_ROLES } from '../Config/rbacConfig';
import { useAuthContext } from '../Context/AuthProvider';
import Sidebar from '../Components/User/Pages/Sidebar';
import TopHeader from '../Components/User/Pages/TopHeader';
import ShortcutFooter from '../Components/User/Pages/ShortcutFooter';
import GlobalModals from '../Components/User/Components/Modals/GlobalModals';
import useHotkeys from '../Utils/useHotkeys';
import { useHotelContext } from '../Context/HotelContext';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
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
  KitchenKOTModule,
  KotKitchenModule,
  InventoryModule,
  AddSupplierModule,
  PurchaseModule,
  HousekeepingModule,
  MaintenanceModule,
  PaymentsModule,
  CashDrawerModule,
  ExpensesModule,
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
    <div className="space-y-4 animate-in fade-in duration-150">
      {title && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-2">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              {title}
            </h1>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs self-start cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>
      )}
      <Component {...outletContext} />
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
  const { lastKeyStroke } = useHotkeys();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Global Quality Gate: Universal Enter-to-Next Field navigation active on all routes
  useFormEnterNavigation();

  // Show footer ONLY on the root dashboard page (/dashboard or /)
  const isDashboardHome = location.pathname === '/dashboard' || location.pathname === '/';

  const onNavigate = (path) => navigate(path);
  const onBack = () => navigate(-1);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 text-[#0f172a]">
      {/* Sidebar: Fixed left, z-40 */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        className="flex-shrink-0 z-40 h-full"
      />

      {/* Main App Column */}
      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        {/* TopHeader: MUST have high z-index (z-50), solid background, and exact h-14 */}
        <TopHeader
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs h-14 flex-shrink-0"
        />

        {/* Scrollable Main Workspace: ONLY this container should scroll */}
        <main
          id="main-scroll-container"
          className="flex-1 overflow-y-auto overflow-x-hidden p-5 relative scroll-smooth"
          style={{ scrollPaddingTop: '80px', scrollPaddingBottom: isDashboardHome ? '60px' : '24px' }}
        >
          <div className="max-w-[1680px] w-full mx-auto">
            <Outlet
              context={{
                onNavigate,
                onBack,
                headerSearchQuery: searchQuery,
                setSearchQuery,
                hotelInfo,
              }}
            />
          </div>
        </main>

        {/* ShortcutFooter: Rendered ONLY on dashboard home */}
        {isDashboardHome && (
          <ShortcutFooter
            lastKeyStroke={lastKeyStroke}
            className="sticky bottom-0 z-50 bg-slate-900 h-10 flex-shrink-0"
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
          className="fixed top-5 right-5 z-[9999] pointer-events-auto flex items-start gap-3.5 px-4 py-3.5 rounded-xl shadow-2xl border transition-all duration-300 animate-in slide-in-from-top-3 fade-in bg-rose-950/95 text-white border-rose-800/80 backdrop-blur-md max-w-md ring-1 ring-black/10"
        >
          <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="text-xs min-w-0 flex-1">
            <p className="font-bold uppercase tracking-wider text-[10px] text-rose-400">
              Security Alert (RBAC Guard)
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

    {/* TIER 2: Reservations & Tape Chart */}
    <Route
      path="reservations"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={ReservationCalendarModule} fallbackBack="/front-desk" />
        </ProtectedRoute>
      }
    />
    <Route path="reservation-calendar" element={<Navigate to="/reservations" replace />} />
    <Route path="tape-chart" element={<Navigate to="/reservations" replace />} />
    <Route path="calendar" element={<Navigate to="/reservations" replace />} />

    {/* TIER 2: New Reservation Entry */}
    <Route
      path="new-reservation"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/reservations"
        >
          <RouteWrapper Component={NewReservationModule} fallbackBack="/reservations" />
        </ProtectedRoute>
      }
    />
    <Route path="new-booking" element={<Navigate to="/new-reservation" replace />} />

    {/* TIER 2: Corporate Booking */}
    <Route
      path="corporate-booking"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/reservations"
        >
          <RouteWrapper Component={CorporateBookingModule} fallbackBack="/reservations" />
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

    {/* TIER 2: Vendors & Suppliers (AddSupplierModule) */}
    <Route
      path="purchase"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper
            Component={AddSupplierModule}
            fallbackBack="/dashboard"
            title={null}
          />
        </ProtectedRoute>
      }
    />
    <Route
      path="suppliers"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper
            Component={AddSupplierModule}
            fallbackBack="/dashboard"
            title={null}
          />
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
    <Route path="vendors" element={<Navigate to="/purchase" replace />} />
    <Route path="add-supplier" element={<Navigate to="/purchase" replace />} />
    <Route path="inventory/add-supplier" element={<Navigate to="/purchase" replace />} />

    {/* TIER 1: Housekeeping (Staff, Manager, Owner, Super Admin) */}
    <Route
      path="housekeeping"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={HousekeepingModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />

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

    {/* TIER 2: Payments & Cash Register */}
    <Route
      path="payments"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={PaymentsModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />
    <Route
      path="cash-drawer"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/front-desk"
        >
          <RouteWrapper Component={CashDrawerModule} fallbackBack="/front-desk" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Operating Expenses & Outflow (Hotel Owner & Super Admin only) */}
    <Route
      path="expenses"
      element={
        <ProtectedRoute
          allowedRoles={[USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN]}
          fallback="/dashboard"
        >
          <RouteWrapper Component={ExpensesModule} fallbackBack="/dashboard" title={null} />
        </ProtectedRoute>
      }
    />

    {/* TIER 3: Reports & Analytics (Hotel Owner & Super Admin only) */}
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

    {/* HIDDEN TIER-4: Moliaan Central Platform Ops Console (Dedicated Super Admin only) */}
    <Route
      path="moliaan-central-console"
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
