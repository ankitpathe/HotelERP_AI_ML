import React from 'react';
import { Link } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import Dashboard from '../Pages/Dashboard';
import DashboardModule from './DashboardModule';
import FrontDeskPage from './FrontDeskPage';
import RestaurantPOSModule from './RestaurantPOSModule';
import KitchenKOTModule from './KitchenKOTModule';
import InventoryModule from './InventoryModule';
import StockInventoryModule from './StockInventoryModule';
import StockItemsModule from './StockItemsModule';
import StockInModule from './StockInModule';
import AddSupplierModule from './AddSupplierModule';
import HousekeepingModule from './HousekeepingModule';
import RoomCleaningModule from './RoomCleaningModule';
import MaintenanceModule from './MaintenanceModule';
import RepairsFixesModule from './RepairsFixesModule';
import PaymentsModule from './PaymentsModule';
import CashDrawerModule from './CashDrawerModule';
import CashRegisterModule from './CashRegisterModule';
import ExpensesModule from './ExpensesModule';
import DailyExpensesModule from './DailyExpensesModule';
import ReportsModule from './ReportsModule';
import BusinessReportsModule from './BusinessReportsModule';
import StaffUsersModule from './StaffUsersModule';
import StaffRolesModule from './StaffRolesModule';
import StaffLoginsModule from './StaffLoginsModule';
import LegacySettingsModule from './SettingsModule';
import HotelSettingsModule from './HotelSettingsModule';
import HotelPropertySettingsModule from './Settings/HotelPropertySettingsModule';
import RoomSettingsModule from './Settings/RoomSettingsModule';
import RoomRatesModule from './Settings/RoomRatesModule';
import RestaurantPOSSettingsModule from './Settings/RestaurantPOSSettingsModule';
import InventorySettingsModule from './Settings/InventorySettingsModule';
import PaymentBillingSettingsModule from './Settings/PaymentBillingSettingsModule';
import GuestReservationSettingsModule from './Settings/GuestReservationSettingsModule';
import HousekeepingSettingsModule from './Settings/HousekeepingSettingsModule';
import MaintenanceSettingsModule from './Settings/MaintenanceSettingsModule';
import StaffSecuritySettingsModule from './Settings/StaffSecuritySettingsModule';
import NotificationSettingsModule from './Settings/NotificationSettingsModule';
import RecipeManagementModule from './RecipeManagementModule';
import DemandForecastModule from './DemandForecastModule';
import SystemPreferencesModule from './Settings/SystemPreferencesModule';
import IntegrationAPIModule from './Settings/IntegrationAPIModule';
import SuperAdminPlaceholder from './SuperAdminPlaceholder';

export {
  SuperAdminPlaceholder,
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
};

// Subcomponents from User/Components/Dashboard
import MetricPills from '../Components/Dashboard/MetricPills';
import SecondaryMetrics from '../Components/Dashboard/SecondaryMetrics';
import OccupancyChart from '../Components/Dashboard/OccupancyChart';
import ArrivalsTable from '../Components/Dashboard/ArrivalsTable';
import DeparturesTable from '../Components/Dashboard/DeparturesTable';
import RecentBookings from '../Components/Dashboard/RecentBookings';
import HousekeepingCard from '../Components/Dashboard/HousekeepingCard';
import LowStockAlerts from '../Components/Dashboard/LowStockAlerts';
import QuickActionsBar from '../Components/Dashboard/QuickActionsBar';

import {
  UserCheck,
  Clock,
  CheckCircle2,
  Grid3X3,
  UtensilsCrossed,
  ShoppingCart,
  Wrench,
  DollarSign,
  UserCog,
  Settings,
  AlertTriangle,
  Plus
} from 'lucide-react';

/* =========================================================================
 * HOTEL MANAGEMENT ERP MODULES (Production-Ready)
 * ========================================================================= */

// 1. DashboardHome (Index)
export { DashboardModule };
export const DashboardHome = () => <DashboardModule />;

export { default as FrontDeskModule } from './RoomRackModule';
export { FrontDeskPage };

// 3. Central Reservations Module
export { default as ReservationsModule } from './ReservationsModule';
export { default as BookingsModule } from './BookingsModule';

export { default as RoomRackModule } from './RoomRackModule';
export { default as RoomAvailabilityModule } from './RoomAvailabilityModule';
export { default as ReservationCalendarModule } from './ReservationCalendarModule';
export { default as NewReservationModule } from './NewReservationModule';
export { default as NewReservationWizard } from './NewReservationWizard';
export { default as ReservationWizardHero } from './ReservationWizardHero';
export { default as CorporateBookingModule } from './CorporateBookingModule';

// 6. Restaurant POS Module
export { RestaurantPOSModule };
export const RestaurantPosModule = (props) => <RestaurantPOSModule {...props} />;

// 7. Kitchen Order Ticket (KOT) Module
export { KitchenKOTModule };
export const KotKitchenModule = (props) => <KitchenKOTModule {...props} />;
export const KitchenOrdersModule = (props) => <KitchenKOTModule {...props} />;

// 8. Inventory & Stock Module
export { InventoryModule };
export { StockInventoryModule };
export { StockItemsModule };
export { StockInModule };
export { AddSupplierModule };
export { default as PurchaseSuppliersModule } from './PurchaseSuppliersModule';
export { default as SuppliersModule } from './SuppliersModule';
export { default as SupplierLedgerModule } from './SupplierLedgerModule';

// 9. Purchase Orders Module
export const PurchaseModule = () => {
  const pos = [
    { id: 'PO-2026-081', vendor: 'Bombay Dyeing Hotelier', items: 'King Size Cotton Bedsheets (40 pcs)', amount: 32000, status: 'Dispatched' },
    { id: 'PO-2026-080', vendor: 'Kavita Hospitality Supplies', items: 'Luxury Toiletries Kits (100 Boxes)', amount: 18500, status: 'Approved' },
    { id: 'PO-2026-079', vendor: 'Blue Tokai Roasters', items: 'Arabica Coffee Pods (20 Boxes)', amount: 9600, status: 'Delivered' },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-blue-600" />
          Vendor Purchase Orders
        </h3>
        <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs">
          + Create New PO
        </button>
      </div>
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
          <tr>
            <th className="py-3 px-4">PO Number</th>
            <th className="py-3 px-3">Vendor</th>
            <th className="py-3 px-3">Description</th>
            <th className="py-3 px-3">Total Amount</th>
            <th className="py-3 px-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {pos.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/70">
              <td className="py-3 px-4 font-mono font-bold text-slate-800">{p.id}</td>
              <td className="py-3 px-3 font-semibold text-slate-900">{p.vendor}</td>
              <td className="py-3 px-3 text-slate-600">{p.items}</td>
              <td className="py-3 px-3 font-mono font-bold text-slate-900">₹{p.amount.toLocaleString('en-IN')}</td>
              <td className="py-3 px-3">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">
                  {p.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// 10. Housekeeping Management Module
export { RoomCleaningModule };
export { HousekeepingModule };

// 11. Maintenance & Repairs Module
export { MaintenanceModule, RepairsFixesModule };

// 12. Payments & Cash Register Module
export { PaymentsModule, CashDrawerModule, CashRegisterModule };

// 13. Operating Expenses Module
export { ExpensesModule, DailyExpensesModule };

// 14. Reports & Analytics Module
export { ReportsModule, BusinessReportsModule };

// 15. Staff & Roles Module
export { StaffUsersModule, StaffRolesModule, StaffLoginsModule };
export const StaffModule = (props) => <StaffLoginsModule {...props} />;

// 16. Hotel Settings & Configuration Module
export { LegacySettingsModule, HotelSettingsModule };
export const SettingsModule = (props) => <HotelSettingsModule {...props} />;

// 17. Recipe Management Module
export { RecipeManagementModule, DemandForecastModule };

// 18. Dashboard Fallback 404
export const DashNotFound = () => (
  <div className="p-12 bg-white rounded-xl border border-slate-200 text-center space-y-3">
    <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
    <h2 className="text-base font-bold text-slate-900">Module Not Found</h2>
    <p className="text-xs text-slate-500 max-w-sm mx-auto">
      The hotel operational route you requested is not mapped or has been archived.
    </p>
    <div className="pt-2">
      <Link
        to="/dashboard"
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold inline-block shadow-2xs"
      >
        Return to Front Desk Dashboard
      </Link>
    </div>
  </div>
);
