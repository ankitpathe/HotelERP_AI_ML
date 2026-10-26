import React from 'react';
import { Link } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import Dashboard from '../Pages/Dashboard';
import FrontDeskPage from './FrontDeskPage';
import RestaurantPOSModule from './RestaurantPOSModule';
import KitchenKOTModule from './KitchenKOTModule';
import InventoryModule from './InventoryModule';
import StockInModule from './StockInModule';
import AddSupplierModule from './AddSupplierModule';
import HousekeepingModule from './HousekeepingModule';
import MaintenanceModule from './MaintenanceModule';
import PaymentsModule from './PaymentsModule';
import ExpensesModule from './ExpensesModule';
import ReportsModule from './ReportsModule';
import StaffUsersModule from './StaffUsersModule';
import SettingsModule from './SettingsModule';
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
  Users,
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
export const DashboardHome = () => <Dashboard />;

export { FrontDeskPage };
export const FrontDeskModule = (props) => <FrontDeskPage {...props} />;

// 3. Central Reservations Module
export const ReservationsModule = () => {
  const { setActiveModal } = useHotelContext();
  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-700 uppercase">Filter Channels:</span>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 cursor-pointer">All (28)</span>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer">Direct Walk-in (12)</span>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer">MakeMyTrip (8)</span>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer">Booking.com (5)</span>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 cursor-pointer">Corporate (3)</span>
        </div>
        <button
          onClick={() => setActiveModal('NEW_BOOKING')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Booking (F2)</span>
        </button>
      </div>
      <RecentBookings />
    </div>
  );
};

export { default as RoomRackModule } from './RoomRackModule';
export { default as RoomAvailabilityModule } from './RoomAvailabilityModule';
export { default as ReservationCalendarModule } from './ReservationCalendarModule';
export { default as NewReservationModule } from './NewReservationModule';
export { default as CorporateBookingModule } from './CorporateBookingModule';

// 5. Guest Directory Module
export const GuestDirectoryModule = () => {
  const guests = [
    { id: 'GST-101', name: 'Vikramaditya Roy', city: 'Bhopal, MP', room: '104', visits: 4, vip: true, status: 'In-House' },
    { id: 'GST-102', name: 'Dr. Sunita Deshmukh', city: 'Nagpur, MH', room: '208', visits: 1, vip: false, status: 'Due In' },
    { id: 'GST-103', name: 'Amitabh Sen & Family', city: 'Kolkata, WB', room: '305', visits: 2, vip: true, status: 'In-House' },
    { id: 'GST-104', name: 'Kavita Chawla', city: 'Delhi, NCR', room: '112', visits: 3, vip: false, status: 'In-House' },
    { id: 'GST-105', name: 'Rohan Mehra', city: 'Pune, MH', room: '202', visits: 7, vip: false, status: 'In-House' },
    { id: 'GST-106', name: 'Rajesh Agrawal', city: 'Indore, MP', room: '204', visits: 5, vip: false, status: 'Checked Out' },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600" />
          Master Guest Directory ({guests.length} Active Records)
        </h3>
        <span className="text-xs text-slate-500 font-mono">ABC Grand Hotel Guest CRM</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Guest Profile</th>
              <th className="py-3 px-3">City / Origin</th>
              <th className="py-3 px-3">Assigned Room</th>
              <th className="py-3 px-3">Lifetime Stays</th>
              <th className="py-3 px-3">Current Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guests.map((g) => (
              <tr key={g.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3 px-4 font-semibold text-slate-900 flex items-center gap-2">
                  {g.vip && <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">VIP</span>}
                  <div>
                    <div>{g.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{g.id}</div>
                  </div>
                </td>
                <td className="py-3 px-3 text-slate-600">{g.city}</td>
                <td className="py-3 px-3 font-mono font-bold text-blue-700">Room {g.room}</td>
                <td className="py-3 px-3 font-medium text-slate-700">{g.visits} Bookings</td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    g.status === 'In-House' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {g.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <button className="text-blue-600 hover:underline font-semibold text-[11px]">View Folio</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 6. Restaurant POS Module
export { RestaurantPOSModule };
export const RestaurantPosModule = (props) => <RestaurantPOSModule {...props} />;

// 7. Kitchen Order Ticket (KOT) Module
export { KitchenKOTModule };
export const KotKitchenModule = (props) => <KitchenKOTModule {...props} />;

// 8. Inventory & Stock Module
export { InventoryModule };
export { StockInModule };
export { AddSupplierModule };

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
export { HousekeepingModule };

// 11. Maintenance & Repairs Module
export { MaintenanceModule };

// 12. Payments & Cash Register Module
export { PaymentsModule };

// 13. Operating Expenses Module
export { ExpensesModule };

// 14. Reports & Analytics Module
export { ReportsModule };

// 15. Staff & Roles Module
export { StaffUsersModule };
export const StaffModule = (props) => <StaffUsersModule {...props} />;

// 16. Hotel Settings & Configuration Module
export { SettingsModule };

// 17. Dashboard Fallback 404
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
