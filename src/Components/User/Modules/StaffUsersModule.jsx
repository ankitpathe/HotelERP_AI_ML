import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Users,
  CheckCircle2,
  PauseCircle,
  Shield,
  Search,
  RotateCcw,
  Plus,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  Printer,
  Download,
  UploadCloud,
  Settings,
  Building,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Phone,
  Mail,
  Key,
  Lock,
  Unlock,
  Check,
  CheckCheck,
  X,
  FileSpreadsheet,
  UserCheck,
  SlidersHorizontal,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  CalendarCheck2,
  Clock,
  Layers,
  FileDown,
  LayoutDashboard,
  BedDouble,
  Utensils,
  ChefHat,
  ShoppingCart,
  Truck,
  Wrench,
  CreditCard,
  Receipt,
  BarChart3,
  Copy,
  ArrowLeft,
  Boxes,
  ShieldPlus
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 15 HOTEL ERP MODULES PERMISSIONS REGISTRY
 * ========================================================================= */
const HOTEL_MODULES = [
  { key: 'Dashboard', name: 'Dashboard & KPI Overview', icon: LayoutDashboard, desc: 'Property overview, arrivals/departures and occupancy stats' },
  { key: 'Front Desk', name: 'Front Desk Operations', icon: Calendar, desc: 'Live desk check-in, keycard issuance and day ledger' },
  { key: 'Reservations', name: 'Reservations & Bookings', icon: CalendarCheck2, desc: 'Corporate & individual reservation calendar' },
  { key: 'Rooms', name: 'Room Rack & Availability', icon: BedDouble, desc: 'Room statuses, pricing tiers and availability grid' },
  { key: 'Guests', name: 'Guest Directory & Profiles', icon: Users, desc: 'Guest dossiers, stay history and ID documents' },
  { key: 'Restaurant POS', name: 'Restaurant POS & Billing', icon: Utensils, desc: 'Table management, dining invoices and KOT generation' },
  { key: 'KOT / Kitchen', name: 'KOT & Kitchen Display (KDS)', icon: ChefHat, desc: 'Kitchen order tickets and preparation status' },
  { key: 'Inventory', name: 'Inventory & Stock Movement', icon: ShoppingCart, desc: 'Item catalog, stock levels and batch transfers' },
  { key: 'Purchase', name: 'Purchase & Supplier Orders', icon: Truck, desc: 'Purchase orders, GRN receipts and supplier ledger' },
  { key: 'Housekeeping', name: 'Housekeeping & Linen', icon: Sparkles, desc: 'Room cleaning assignments and lost-and-found' },
  { key: 'Maintenance', name: 'Maintenance & Engineering', icon: Wrench, desc: 'Work requests, asset repairs and equipment AMC' },
  { key: 'Payments', name: 'Payments & Billing Register', icon: CreditCard, desc: 'Cash drawer, UPI dynamic QR and tax invoices' },
  { key: 'Expenses', name: 'Operating Expenses Ledger', icon: Receipt, desc: 'Petty cash disbursements and vendor bills' },
  { key: 'Reports', name: 'Reports & Night Audit', icon: BarChart3, desc: 'Financial audits, sales summary and GSTR reports' },
  { key: 'Settings', name: 'Property Settings & Admin', icon: Settings, desc: 'Hotel metadata, room types and tax parameters' },
];

/* =========================================================================
 * 6 INITIAL SYSTEM ROLES (RBAC TIERS)
 * ========================================================================= */
const INITIAL_ROLES_DATA = [
  { id: 1, name: 'Admin', color: 'rose', description: 'Full system access. All modules and settings', users: 2, status: 'Active' },
  { id: 2, name: 'Front Office', color: 'blue', description: 'Front desk operations, reservations, check-in/check-out and guest management', users: 5, status: 'Active' },
  { id: 3, name: 'Restaurant', color: 'amber', description: 'POS, KOT and restaurant management', users: 6, status: 'Active' },
  { id: 4, name: 'Kitchen', color: 'amber', description: 'KOT management. Food preparation view', users: 3, status: 'Active' },
  { id: 5, name: 'Housekeeping', color: 'emerald', description: 'Room status and cleaning. Housekeeping tasks', users: 4, status: 'Active' },
  { id: 6, name: 'Accounts', color: 'purple', description: 'Billing, payments and reports. Financial management', users: 2, status: 'Active' },
];

/* =========================================================================
 * DEFAULT RBAC PERMISSION MATRICES BY ROLE
 * ========================================================================= */
const DEFAULT_ROLE_PERMISSIONS = {
  Admin: {
    Dashboard: { view: true, add: true, edit: true, delete: true },
    'Front Desk': { view: true, add: true, edit: true, delete: true },
    Reservations: { view: true, add: true, edit: true, delete: true },
    Rooms: { view: true, add: true, edit: true, delete: true },
    Guests: { view: true, add: true, edit: true, delete: true },
    'Restaurant POS': { view: true, add: true, edit: true, delete: true },
    'KOT / Kitchen': { view: true, add: true, edit: true, delete: true },
    Inventory: { view: true, add: true, edit: true, delete: true },
    Purchase: { view: true, add: true, edit: true, delete: true },
    Housekeeping: { view: true, add: true, edit: true, delete: true },
    Maintenance: { view: true, add: true, edit: true, delete: true },
    Payments: { view: true, add: true, edit: true, delete: true },
    Expenses: { view: true, add: true, edit: true, delete: true },
    Reports: { view: true, add: true, edit: true, delete: true },
    Settings: { view: true, add: true, edit: true, delete: true },
  },
  'Front Office': {
    Dashboard: { view: true, add: false, edit: false, delete: false },
    'Front Desk': { view: true, add: true, edit: true, delete: false },
    Reservations: { view: true, add: true, edit: true, delete: false },
    Rooms: { view: true, add: false, edit: true, delete: false },
    Guests: { view: true, add: true, edit: true, delete: false },
    'Restaurant POS': { view: false, add: false, edit: false, delete: false },
    'KOT / Kitchen': { view: false, add: false, edit: false, delete: false },
    Inventory: { view: false, add: false, edit: false, delete: false },
    Purchase: { view: false, add: false, edit: false, delete: false },
    Housekeeping: { view: true, add: true, edit: true, delete: false },
    Maintenance: { view: false, add: false, edit: false, delete: false },
    Payments: { view: true, add: false, edit: false, delete: false },
    Expenses: { view: false, add: false, edit: false, delete: false },
    Reports: { view: true, add: false, edit: false, delete: false },
    Settings: { view: false, add: false, edit: false, delete: false },
  },
  Restaurant: {
    Dashboard: { view: true, add: false, edit: false, delete: false },
    'Front Desk': { view: false, add: false, edit: false, delete: false },
    Reservations: { view: false, add: false, edit: false, delete: false },
    Rooms: { view: false, add: false, edit: false, delete: false },
    Guests: { view: true, add: false, edit: false, delete: false },
    'Restaurant POS': { view: true, add: true, edit: true, delete: false },
    'KOT / Kitchen': { view: true, add: true, edit: true, delete: false },
    Inventory: { view: true, add: false, edit: false, delete: false },
    Purchase: { view: false, add: false, edit: false, delete: false },
    Housekeeping: { view: false, add: false, edit: false, delete: false },
    Maintenance: { view: false, add: false, edit: false, delete: false },
    Payments: { view: true, add: true, edit: false, delete: false },
    Expenses: { view: false, add: false, edit: false, delete: false },
    Reports: { view: true, add: false, edit: false, delete: false },
    Settings: { view: false, add: false, edit: false, delete: false },
  },
  Kitchen: {
    Dashboard: { view: true, add: false, edit: false, delete: false },
    'Front Desk': { view: false, add: false, edit: false, delete: false },
    Reservations: { view: false, add: false, edit: false, delete: false },
    Rooms: { view: false, add: false, edit: false, delete: false },
    Guests: { view: false, add: false, edit: false, delete: false },
    'Restaurant POS': { view: false, add: false, edit: false, delete: false },
    'KOT / Kitchen': { view: true, add: false, edit: true, delete: false },
    Inventory: { view: true, add: false, edit: false, delete: false },
    Purchase: { view: false, add: false, edit: false, delete: false },
    Housekeeping: { view: false, add: false, edit: false, delete: false },
    Maintenance: { view: false, add: false, edit: false, delete: false },
    Payments: { view: false, add: false, edit: false, delete: false },
    Expenses: { view: false, add: false, edit: false, delete: false },
    Reports: { view: false, add: false, edit: false, delete: false },
    Settings: { view: false, add: false, edit: false, delete: false },
  },
  Housekeeping: {
    Dashboard: { view: true, add: false, edit: false, delete: false },
    'Front Desk': { view: false, add: false, edit: false, delete: false },
    Reservations: { view: false, add: false, edit: false, delete: false },
    Rooms: { view: true, add: false, edit: true, delete: false },
    Guests: { view: false, add: false, edit: false, delete: false },
    'Restaurant POS': { view: false, add: false, edit: false, delete: false },
    'KOT / Kitchen': { view: false, add: false, edit: false, delete: false },
    Inventory: { view: true, add: false, edit: false, delete: false },
    Purchase: { view: false, add: false, edit: false, delete: false },
    Housekeeping: { view: true, add: true, edit: true, delete: false },
    Maintenance: { view: true, add: true, edit: false, delete: false },
    Payments: { view: false, add: false, edit: false, delete: false },
    Expenses: { view: false, add: false, edit: false, delete: false },
    Reports: { view: false, add: false, edit: false, delete: false },
    Settings: { view: false, add: false, edit: false, delete: false },
  },
  Accounts: {
    Dashboard: { view: true, add: false, edit: false, delete: false },
    'Front Desk': { view: true, add: false, edit: false, delete: false },
    Reservations: { view: true, add: false, edit: false, delete: false },
    Rooms: { view: false, add: false, edit: false, delete: false },
    Guests: { view: true, add: false, edit: false, delete: false },
    'Restaurant POS': { view: true, add: false, edit: false, delete: false },
    'KOT / Kitchen': { view: false, add: false, edit: false, delete: false },
    Inventory: { view: true, add: false, edit: false, delete: false },
    Purchase: { view: true, add: true, edit: true, delete: false },
    Housekeeping: { view: false, add: false, edit: false, delete: false },
    Maintenance: { view: true, add: false, edit: false, delete: false },
    Payments: { view: true, add: true, edit: true, delete: false },
    Expenses: { view: true, add: true, edit: true, delete: false },
    Reports: { view: true, add: true, edit: false, delete: false },
    Settings: { view: false, add: false, edit: false, delete: false },
  },
};


/* =========================================================================
 * ADD NEW ROLE - CONSTANTS & 11 GRANULAR MODULES DEFINITION
 * ========================================================================= */
const DEPARTMENT_SELECT_OPTIONS = [
  { value: 'Front Desk', label: 'Front Desk / Reception' },
  { value: 'Restaurant', label: 'Restaurant & Dining' },
  { value: 'Kitchen', label: 'Kitchen & F&B' },
  { value: 'Housekeeping', label: 'Housekeeping' },
  { value: 'Accounts', label: 'Accounts & Finance' },
  { value: 'Maintenance', label: 'Maintenance & Engineering' },
  { value: 'Management', label: 'Hotel Management' },
  { value: 'Security', label: 'Security & Systems' }
];

const ROLE_HEAD_OPTIONS = [
  { value: 'General Manager', label: 'Amit Gupta (General Manager)' },
  { value: 'Front Office Manager', label: 'Rahul Sharma (Front Desk Lead)' },
  { value: 'Executive Chef', label: 'Suresh Verma (Executive Chef)' },
  { value: 'Executive Housekeeper', label: 'Sunita Rao (Housekeeping Head)' },
  { value: 'Finance Manager', label: 'Vikram Patel (Finance Head)' },
  { value: 'Maintenance Lead', label: 'Manish Tiwari (Chief Engineer)' },
  { value: 'Self', label: 'Self-Reporting (Board/Owner)' }
];

const TEMPLATE_OPTIONS = [
  { value: '', label: 'Select Template (Blank)' },
  { value: 'Admin', label: 'Administrator (Full Access)' },
  { value: 'Front Office', label: 'Front Office / Reception' },
  { value: 'Restaurant', label: 'Restaurant POS & Stewards' },
  { value: 'Kitchen', label: 'Kitchen Display & Chefs' },
  { value: 'Housekeeping', label: 'Housekeeping Supervisors' },
  { value: 'Accounts', label: 'Accounts & Audit Staff' }
];

const ROLE_COLOR_OPTIONS = [
  { id: 'rose', bg: 'bg-rose-500', ring: 'ring-rose-500', border: 'border-rose-300', text: 'text-rose-700' },
  { id: 'blue', bg: 'bg-blue-500', ring: 'ring-blue-500', border: 'border-blue-300', text: 'text-blue-700' },
  { id: 'amber', bg: 'bg-amber-500', ring: 'ring-amber-500', border: 'border-amber-300', text: 'text-amber-700' },
  { id: 'emerald', bg: 'bg-emerald-500', ring: 'ring-emerald-500', border: 'border-emerald-300', text: 'text-emerald-700' },
  { id: 'purple', bg: 'bg-purple-500', ring: 'ring-purple-500', border: 'border-purple-300', text: 'text-purple-700' },
  { id: 'cyan', bg: 'bg-cyan-500', ring: 'ring-cyan-500', border: 'border-cyan-300', text: 'text-cyan-700' },
  { id: 'indigo', bg: 'bg-indigo-500', ring: 'ring-indigo-500', border: 'border-indigo-300', text: 'text-indigo-700' }
];

const INITIAL_ADD_PERMISSIONS = {
  dashboard: { viewDashboard: false, viewQuickStats: false, viewNotifications: false },
  frontDesk: { viewReservations: false, createReservation: false, checkInOut: false, guestManagement: false, roomTariff: false, viewReports: false },
  restaurantPOS: { viewPOS: false, createOrders: false, editCancelOrders: false, tableManagement: false, menuManagement: false, viewReports: false },
  kitchen: { viewKOT: false, updateOrderStatus: false, manageKitchenItems: false, viewKitchenReports: false },
  inventory: { viewInventory: false, addEditItems: false, stockManagement: false, purchaseManagement: false, viewReports: false },
  housekeeping: { viewRoomStatus: false, assignUpdateTasks: false, maintenanceRequests: false, inventoryHK: false, viewReports: false },
  maintenance: { viewRequests: false, assignTasks: false, assetManagement: false, serviceScheduling: false, viewReports: false },
  accounts: { viewPayments: false, viewExpenses: false, financialReports: false, exportReports: false },
  reports: { viewAllReports: false, salesReports: false, occupancyReports: false, financialReports: false, exportReports: false },
  settings: { userManagement: false, roleManagement: false, systemSettings: false },
  other: { accessAllModules: false },
};

const ADD_ROLE_MODULES = [
  {
    key: 'dashboard',
    title: 'Dashboard & Overview',
    icon: LayoutDashboard,
    badgeColor: 'blue',
    permissions: [
      { key: 'viewDashboard', label: 'View Dashboard', desc: 'Overview KPI cards, arrival charts & occupancy trends' },
      { key: 'viewQuickStats', label: 'View Quick Stats', desc: 'Real-time revenue, guest count & room counts' },
      { key: 'viewNotifications', label: 'View Notifications', desc: 'Operational alerts, audit triggers & notices' },
    ],
  },
  {
    key: 'frontDesk',
    title: 'Front Desk & Reservations',
    icon: Users,
    badgeColor: 'indigo',
    permissions: [
      { key: 'viewReservations', label: 'View Reservations', desc: 'Access room grid, calendar & booking ledger' },
      { key: 'createReservation', label: 'Create Reservation', desc: 'Book direct, corporate & walk-in guests' },
      { key: 'checkInOut', label: 'Check-in / Check-out', desc: 'Process guest check-in, keycards & departure audits' },
      { key: 'guestManagement', label: 'Guest Management', desc: 'Edit guest profiles, ID cards & VIP tags' },
      { key: 'roomTariff', label: 'Room Tariff & Rates', desc: 'Modify base rates, seasonal surge & meal plans' },
      { key: 'viewReports', label: 'View Front Desk Reports', desc: 'Arrival lists, night audit summary & police reports' },
    ],
  },
  {
    key: 'restaurantPOS',
    title: 'Restaurant & POS',
    icon: Utensils,
    badgeColor: 'amber',
    permissions: [
      { key: 'viewPOS', label: 'View POS Station', desc: 'Access restaurant billing layout & active dining tables' },
      { key: 'createOrders', label: 'Create Orders & KOT', desc: 'Punch items, guest table orders & steward KOTs' },
      { key: 'editCancelOrders', label: 'Edit / Cancel Orders', desc: 'Void lines, apply discounts & cancel table tickets' },
      { key: 'tableManagement', label: 'Table Management', desc: 'Transfer tables, merge dining parties & seat guests' },
      { key: 'menuManagement', label: 'Menu Management', desc: 'Update prices, item availability & kitchen categories' },
      { key: 'viewReports', label: 'View POS Reports', desc: 'Daily dining sales, steward performance & dish counts' },
    ],
  },
  {
    key: 'kitchen',
    title: 'Kitchen Operations (KOT)',
    icon: ChefHat,
    badgeColor: 'orange',
    permissions: [
      { key: 'viewKOT', label: 'View Kitchen Display (KOT)', desc: 'Real-time kitchen order tickets & timer displays' },
      { key: 'updateOrderStatus', label: 'Update Order Status', desc: 'Mark dishes preparing, ready or dispatched' },
      { key: 'manageKitchenItems', label: 'Manage Kitchen Items', desc: '86 items, pause preparation & report shortages' },
      { key: 'viewKitchenReports', label: 'View Kitchen Reports', desc: 'Prep times, order turnarounds & waste logs' },
    ],
  },
  {
    key: 'inventory',
    title: 'Inventory & Stock Management',
    icon: Boxes,
    badgeColor: 'emerald',
    permissions: [
      { key: 'viewInventory', label: 'View Inventory Stock', desc: 'View store rooms, current stock & minimum par values' },
      { key: 'addEditItems', label: 'Add / Edit Items', desc: 'Create materials, set SKU codes & unit measures' },
      { key: 'stockManagement', label: 'Stock Management', desc: 'Log stock consumption, internal issues & wastage' },
      { key: 'purchaseManagement', label: 'Purchase Management', desc: 'Create POs, receive goods receipts & vendor bills' },
      { key: 'viewReports', label: 'View Stock Reports', desc: 'Valuation reports, reorder alerts & movement logs' },
    ],
  },
  {
    key: 'housekeeping',
    title: 'Housekeeping & Rooms Cleaning',
    icon: Sparkles,
    badgeColor: 'teal',
    permissions: [
      { key: 'viewRoomStatus', label: 'View Room Status', desc: 'Dirty, clean, inspected & out-of-order statuses' },
      { key: 'assignUpdateTasks', label: 'Assign / Update Tasks', desc: 'Allocate attendants to rooms & mark clean' },
      { key: 'maintenanceRequests', label: 'Maintenance Requests', desc: 'Flag room defects, AC faults & plumbing issues' },
      { key: 'inventoryHK', label: 'Linen & HK Inventory', desc: 'Manage room linens, toiletries & mini-bar stock' },
      { key: 'viewReports', label: 'View Housekeeping Reports', desc: 'Turnaround speed, inspection pass rates & logs' },
    ],
  },
  {
    key: 'maintenance',
    title: 'Maintenance & Asset Engineering',
    icon: Wrench,
    badgeColor: 'cyan',
    permissions: [
      { key: 'viewRequests', label: 'View Requests', desc: 'Track open repair tickets across hotel property' },
      { key: 'assignTasks', label: 'Assign Repair Tasks', desc: 'Dispatch technicians, electricians & contractors' },
      { key: 'assetManagement', label: 'Asset Management', desc: 'Register HVAC units, generators, lifts & warranty info' },
      { key: 'serviceScheduling', label: 'Service Scheduling', desc: 'Preventive maintenance calendar & AMC vendor visits' },
      { key: 'viewReports', label: 'View Maintenance Reports', desc: 'Resolution times, equipment downtime & spare costs' },
    ],
  },
  {
    key: 'accounts',
    title: 'Accounts, Billing & Financials',
    icon: CreditCard,
    badgeColor: 'purple',
    permissions: [
      { key: 'viewPayments', label: 'View Payments & Invoices', desc: 'Audit folio charges, advance deposits & receipts' },
      { key: 'viewExpenses', label: 'View Expense Register', desc: 'Operational disbursements, utility payments & bills' },
      { key: 'financialReports', label: 'Financial Reports', desc: 'Trial balance, P&L statements & GST summaries' },
      { key: 'exportReports', label: 'Export Reports & Ledgers', desc: 'Export tax invoices, Tally XML & bank receipts' },
    ],
  },
  {
    key: 'reports',
    title: 'Reports & Business Analytics',
    icon: BarChart3,
    badgeColor: 'blue',
    permissions: [
      { key: 'viewAllReports', label: 'View All Reports', desc: 'Full business intelligence & operational analytics' },
      { key: 'salesReports', label: 'Sales Reports', desc: 'RevPAR, ADR, channel performance & daily sales' },
      { key: 'occupancyReports', label: 'Occupancy Reports', desc: 'Room occupancy percentages & forecast schedules' },
      { key: 'financialReports', label: 'Financial Performance Reports', desc: 'Departmental margins, gross profit & cashier sheets' },
      { key: 'exportReports', label: 'Export Reports (CSV/PDF)', desc: 'Download formal A4 PDFs & spreadsheet datasets' },
    ],
  },
  {
    key: 'settings',
    title: 'Settings & Hotel Configuration',
    icon: Settings,
    badgeColor: 'slate',
    permissions: [
      { key: 'userManagement', label: 'User Account Management', desc: 'Add employees, change credentials & reset passwords' },
      { key: 'roleManagement', label: 'Role & RBAC Management', desc: 'Create, modify and deploy authorization privileges' },
      { key: 'systemSettings', label: 'System Settings', desc: 'Configure taxes, invoice headers & hotel properties' },
    ],
  },
  {
    key: 'other',
    title: 'Super Admin Access Privilege',
    icon: ShieldAlert,
    badgeColor: 'rose',
    permissions: [
      { key: 'accessAllModules', label: 'Access All Modules', desc: 'Unrestricted Master Administrator privilege across all ERP systems' },
    ],
  },
];

/* =========================================================================
 * 28 REALISTIC HOTEL STAFF & USER ACCOUNTS (CHHINDWARA HOTEL ROSTER)
 * ========================================================================= */
const INITIAL_STAFF = [
  {
    id: 1,
    name: 'Amit Gupta',
    username: 'amit.gupta',
    email: 'amit.gupta@moliaanhotel.com',
    role: 'Admin',
    department: 'Management',
    phone: '9755899499',
    isActive: true,
    lastLogin: '18 Sep 2026 04:10 PM',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    terminal: 'ADMIN-DESK-01',
    shift: 'General (09:00 AM - 06:00 PM)',
    isNewThisMonth: false,
  },
  {
    id: 2,
    name: 'Rahul Sharma',
    username: 'rahul.sharma',
    email: 'rahul.sharma@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '9826012345',
    isActive: true,
    lastLogin: '18 Sep 2026 04:25 PM',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FD-STATION-01',
    shift: 'Morning (07:00 AM - 03:30 PM)',
    isNewThisMonth: false,
  },
  {
    id: 3,
    name: 'Pooja Jain',
    username: 'pooja.jain',
    email: 'pooja.jain@moliaanhotel.com',
    role: 'Receptionist',
    department: 'Front Desk',
    phone: '9304512345',
    isActive: true,
    lastLogin: '18 Sep 2026 03:50 PM',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FD-STATION-02',
    shift: 'Evening (03:00 PM - 11:30 PM)',
    isNewThisMonth: false,
  },
  {
    id: 4,
    name: 'Neha Gupta',
    username: 'neha.gupta',
    email: 'neha.gupta@moliaanhotel.com',
    role: 'Restaurant',
    department: 'Restaurant',
    phone: '9102345678',
    isActive: true,
    lastLogin: '18 Sep 2026 03:40 PM',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces',
    terminal: 'POS-TABLE-01',
    shift: 'Split (11:00 AM - 03:00 PM & 07:00 PM - 11:00 PM)',
    isNewThisMonth: false,
  },
  {
    id: 5,
    name: 'Suresh Kumar',
    username: 'suresh.kumar',
    email: 'suresh.kumar@moliaanhotel.com',
    role: 'Chef',
    department: 'Kitchen',
    phone: '9826512345',
    isActive: true,
    lastLogin: '18 Sep 2026 02:30 PM',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces',
    terminal: 'KOT-SCREEN-01',
    shift: 'Morning (06:30 AM - 03:00 PM)',
    isNewThisMonth: false,
  },
  {
    id: 6,
    name: 'Vikram Singh',
    username: 'vikram.singh',
    email: 'vikram.singh@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '9174512345',
    isActive: true,
    lastLogin: '18 Sep 2026 01:20 PM',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=faces',
    terminal: 'HK-TAB-01',
    shift: 'Morning (07:00 AM - 04:00 PM)',
    isNewThisMonth: false,
  },
  {
    id: 7,
    name: 'Rekha Yadav',
    username: 'rekha.yadav',
    email: 'rekha.yadav@moliaanhotel.com',
    role: 'Accounts',
    department: 'Accounts',
    phone: '9306512345',
    isActive: true,
    lastLogin: '18 Sep 2026 11:15 AM',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FIN-TERMINAL-01',
    shift: 'General (10:00 AM - 06:30 PM)',
    isNewThisMonth: false,
  },
  {
    id: 8,
    name: 'Mahesh Patel',
    username: 'mahesh.patel',
    email: 'mahesh.patel@moliaanhotel.com',
    role: 'Maintenance',
    department: 'Maintenance',
    phone: '9425012345',
    isActive: false,
    lastLogin: '15 Sep 2026 06:45 PM',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=faces',
    terminal: 'ENG-WORK-01',
    shift: 'Rotational',
    isNewThisMonth: false,
  },
  {
    id: 9,
    name: 'Karan Mehta',
    username: 'karan.mehta',
    email: 'karan.mehta@moliaanhotel.com',
    role: 'Inventory',
    department: 'Store',
    phone: '9754412345',
    isActive: true,
    lastLogin: '18 Sep 2026 12:10 PM',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    terminal: 'STORE-POS-01',
    shift: 'General (09:30 AM - 06:00 PM)',
    isNewThisMonth: false,
  },
  {
    id: 10,
    name: 'Simran Kaur',
    username: 'simran.kaur',
    email: 'simran.kaur@moliaanhotel.com',
    role: 'Restaurant',
    department: 'Restaurant',
    phone: '9348512345',
    isActive: false,
    lastLogin: '12 Sep 2026 10:30 AM',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces',
    terminal: 'POS-TABLE-02',
    shift: 'Evening (04:00 PM - 12:00 AM)',
    isNewThisMonth: false,
  },
  {
    id: 11,
    name: 'Anil Verma (GM)',
    username: 'anil.verma',
    email: 'anil.verma@moliaanhotel.com',
    role: 'Admin',
    department: 'Management',
    phone: '9826145001',
    isActive: true,
    lastLogin: '18 Sep 2026 04:30 PM',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=faces',
    terminal: 'GM-EXEC-01',
    shift: 'Executive',
    isNewThisMonth: false,
  },
  {
    id: 12,
    name: 'Rohit Mehra',
    username: 'rohit.mehra',
    email: 'rohit.mehra@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '9425123890',
    isActive: true,
    lastLogin: '18 Sep 2026 09:10 AM',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FD-STATION-01',
    shift: 'Night (11:00 PM - 07:30 AM)',
    isNewThisMonth: false,
  },
  {
    id: 13,
    name: 'Divya Saxena',
    username: 'divya.saxena',
    email: 'divya.saxena@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '9893044122',
    isActive: true,
    lastLogin: '18 Sep 2026 03:15 PM',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FD-STATION-02',
    shift: 'Morning (07:00 AM - 03:30 PM)',
    isNewThisMonth: true,
  },
  {
    id: 14,
    name: 'Ankit Joshi',
    username: 'ankit.joshi',
    email: 'ankit.joshi@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '9755123990',
    isActive: true,
    lastLogin: '17 Sep 2026 07:00 PM',
    avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FD-STATION-03',
    shift: 'Evening (03:00 PM - 11:30 PM)',
    isNewThisMonth: false,
  },
  {
    id: 15,
    name: 'Deepak Rawat',
    username: 'deepak.rawat',
    email: 'deepak.rawat@moliaanhotel.com',
    role: 'Restaurant',
    department: 'Restaurant',
    phone: '9424112233',
    isActive: true,
    lastLogin: '18 Sep 2026 02:45 PM',
    avatar: 'https://images.unsplash.com/photo-1521119989659-a83eee488004?w=100&h=100&fit=crop&crop=faces',
    terminal: 'POS-BAR-01',
    shift: 'Split (11:00 AM - 03:00 PM & 07:00 PM - 11:00 PM)',
    isNewThisMonth: false,
  },
  {
    id: 16,
    name: 'Manisha Sen',
    username: 'manisha.sen',
    email: 'manisha.sen@moliaanhotel.com',
    role: 'Restaurant',
    department: 'Restaurant',
    phone: '9826334455',
    isActive: true,
    lastLogin: '18 Sep 2026 01:10 PM',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces',
    terminal: 'POS-BANQUET-01',
    shift: 'Event-based',
    isNewThisMonth: false,
  },
  {
    id: 17,
    name: 'Kunal Kapoor',
    username: 'kunal.kapoor',
    email: 'kunal.kapoor@moliaanhotel.com',
    role: 'Restaurant',
    department: 'Restaurant',
    phone: '9926445566',
    isActive: true,
    lastLogin: '18 Sep 2026 03:10 PM',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop&crop=faces',
    terminal: 'POS-TABLE-03',
    shift: 'Morning',
    isNewThisMonth: false,
  },
  {
    id: 18,
    name: 'Priya Sharma',
    username: 'priya.sharma',
    email: 'priya.sharma@moliaanhotel.com',
    role: 'Restaurant',
    department: 'Restaurant',
    phone: '9755667788',
    isActive: true,
    lastLogin: '18 Sep 2026 12:45 PM',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop&crop=faces',
    terminal: 'POS-TABLE-04',
    shift: 'Evening',
    isNewThisMonth: false,
  },
  {
    id: 19,
    name: 'Chef Sanjeev Roy',
    username: 'sanjeev.roy',
    email: 'sanjeev.roy@moliaanhotel.com',
    role: 'Chef',
    department: 'Kitchen',
    phone: '9826001122',
    isActive: true,
    lastLogin: '18 Sep 2026 04:00 PM',
    avatar: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=100&h=100&fit=crop&crop=faces',
    terminal: 'KITCHEN-MASTER-01',
    shift: 'Executive Shift',
    isNewThisMonth: false,
  },
  {
    id: 20,
    name: 'Govind Das',
    username: 'govind.das',
    email: 'govind.das@moliaanhotel.com',
    role: 'Chef',
    department: 'Kitchen',
    phone: '9425889900',
    isActive: true,
    lastLogin: '18 Sep 2026 02:00 PM',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    terminal: 'KOT-SCREEN-02',
    shift: 'Evening (02:00 PM - 10:30 PM)',
    isNewThisMonth: false,
  },
  {
    id: 21,
    name: 'Geeta Bai',
    username: 'geeta.bai',
    email: 'geeta.bai@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '9174001122',
    isActive: true,
    lastLogin: '18 Sep 2026 11:30 AM',
    avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=100&h=100&fit=crop&crop=faces',
    terminal: 'HK-ROSTER-01',
    shift: 'Morning',
    isNewThisMonth: false,
  },
  {
    id: 22,
    name: 'Ramesh Shrivas',
    username: 'ramesh.shrivas',
    email: 'ramesh.shrivas@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '9304112233',
    isActive: true,
    lastLogin: '18 Sep 2026 01:45 PM',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&h=100&fit=crop&crop=faces',
    terminal: 'HK-ROSTER-02',
    shift: 'Evening',
    isNewThisMonth: false,
  },
  {
    id: 23,
    name: 'Sunita Bai',
    username: 'sunita.bai',
    email: 'sunita.bai@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '9826778899',
    isActive: true,
    lastLogin: '18 Sep 2026 10:15 AM',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces',
    terminal: 'HK-ROSTER-03',
    shift: 'Morning',
    isNewThisMonth: false,
  },
  {
    id: 24,
    name: 'Sunil Verma',
    username: 'sunil.verma',
    email: 'sunil.verma@moliaanhotel.com',
    role: 'Maintenance',
    department: 'Maintenance',
    phone: '9425110022',
    isActive: true,
    lastLogin: '18 Sep 2026 03:00 PM',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
    terminal: 'ENG-WORK-02',
    shift: 'General',
    isNewThisMonth: false,
  },
  {
    id: 25,
    name: 'Vinod Chouhan',
    username: 'vinod.chouhan',
    email: 'vinod.chouhan@moliaanhotel.com',
    role: 'Inventory',
    department: 'Store',
    phone: '9755002233',
    isActive: true,
    lastLogin: '18 Sep 2026 11:00 AM',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=faces',
    terminal: 'STORE-POS-02',
    shift: 'General',
    isNewThisMonth: false,
  },
  {
    id: 26,
    name: 'Rohan Gupta',
    username: 'rohan.gupta',
    email: 'rohan.gupta@moliaanhotel.com',
    role: 'Accounts',
    department: 'Accounts',
    phone: '9306003344',
    isActive: true,
    lastLogin: '18 Sep 2026 04:05 PM',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    terminal: 'FIN-TERMINAL-02',
    shift: 'General',
    isNewThisMonth: false,
  },
  {
    id: 27,
    name: 'Ajay Chaurasia',
    username: 'ajay.chaurasia',
    email: 'ajay.chaurasia@moliaanhotel.com',
    role: 'Other',
    department: 'Management',
    phone: '9826998877',
    isActive: false,
    lastLogin: '14 Sep 2026 08:30 PM',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=faces',
    terminal: 'GATE-STATION-01',
    shift: 'Night Guard',
    isNewThisMonth: false,
  },
  {
    id: 28,
    name: 'Dilip Malviya',
    username: 'dilip.malviya',
    email: 'dilip.malviya@moliaanhotel.com',
    role: 'Other',
    department: 'Front Desk',
    phone: '9754112299',
    isActive: true,
    lastLogin: '18 Sep 2026 01:50 PM',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces',
    terminal: 'VALET-DESK-01',
    shift: 'Day Shuttle',
    isNewThisMonth: false,
  },
];

/* =========================================================================
 * DROPDOWN SELECTION OPTIONS (STRICT ZERO NATIVE SELECTS RULE)
 * ========================================================================= */
const DEPARTMENT_OPTIONS = [
  { value: 'ALL', label: 'All Departments' },
  { value: 'Management', label: 'Management' },
  { value: 'Front Desk', label: 'Front Desk' },
  { value: 'Restaurant', label: 'Restaurant' },
  { value: 'Kitchen', label: 'Kitchen' },
  { value: 'Housekeeping', label: 'Housekeeping' },
  { value: 'Accounts', label: 'Accounts' },
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Store', label: 'Store' },
];

const ROLE_OPTIONS = [
  { value: 'ALL', label: 'All Roles' },
  { value: 'Admin', label: 'Admin' },
  { value: 'Front Office', label: 'Front Office' },
  { value: 'Receptionist', label: 'Receptionist' },
  { value: 'Restaurant', label: 'Restaurant' },
  { value: 'Chef', label: 'Chef' },
  { value: 'Housekeeping', label: 'Housekeeping' },
  { value: 'Accounts', label: 'Accounts' },
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Inventory', label: 'Inventory' },
  { value: 'Other', label: 'Other Staff' },
];

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const SORT_OPTIONS = [
  { value: 'NAME_ASC', label: 'Name (A-Z)' },
  { value: 'NAME_DESC', label: 'Name (Z-A)' },
  { value: 'LAST_LOGIN', label: 'Last Login' },
  { value: 'ROLE', label: 'Role' },
  { value: 'DEPARTMENT', label: 'Department' },
];

const PAGE_SIZE_OPTIONS = [
  { value: 10, label: 'Show 10 entries' },
  { value: 15, label: 'Show 15 entries' },
  { value: 25, label: 'Show 25 entries' },
];

/**
 * Enterprise-Grade Staff & Users Module with Integrated RBAC Manage Roles
 * Mapped to route /staff or /staff/roles
 */
export default function StaffUsersModule() {
  const { hotelInfo } = useHotelContext();
  const location = useLocation();
  const navigate = useNavigate();

  /* -------------------------------------------------------------------------
   * SUB-VIEW CONTROLLER & ROLES STATE ARCHITECTURE
   * ------------------------------------------------------------------------- */
  const [currentView, setCurrentView] = useState(() => {
    if (location.pathname.includes('/roles/add')) return 'ADD_ROLE';
    if (location.pathname.includes('/roles')) return 'ROLES_MANAGEMENT';
    return 'ROLES_MANAGEMENT';
  });

  useEffect(() => {
    if (location.pathname.includes('/roles/add')) {
      setCurrentView('ADD_ROLE');
    } else if (location.pathname.includes('/roles')) {
      setCurrentView('ROLES_MANAGEMENT');
    }
  }, [location.pathname]);

  const [selectedRole, setSelectedRole] = useState('Front Office');
  const [rolesData, setRolesData] = useState(INITIAL_ROLES_DATA);
  const [allRolesPermissions, setAllRolesPermissions] = useState(DEFAULT_ROLE_PERMISSIONS);

  const [permissionsState, setPermissionsState] = useState(() => {
    return DEFAULT_ROLE_PERMISSIONS['Front Office'] || DEFAULT_ROLE_PERMISSIONS.Admin;
  });

  // When selectedRole changes, load its permissions
  const handleSelectRole = (roleName) => {
    setSelectedRole(roleName);
    const existing = allRolesPermissions[roleName] || DEFAULT_ROLE_PERMISSIONS[roleName] || DEFAULT_ROLE_PERMISSIONS['Front Office'];
    setPermissionsState(existing);
    showToast(`Loaded RBAC matrix for role: ${roleName}`);
  };

  /* -------------------------------------------------------------------------
   * DIRECTORY STATE CONTROLLERS
   * ------------------------------------------------------------------------- */
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('ALL');
  const [filterRole, setFilterRole] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('NAME_ASC');

  // Directory Pagination & Highlight State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [highlightedRowIdx, setHighlightedRowIdx] = useState(0);
  const [selectedStaffIds, setSelectedStaffIds] = useState([]);

  // Spatial Navigation Zones
  const [activeZone, setActiveZone] = useState('TABLE');
  const [sidebarButtonIdx, setSidebarButtonIdx] = useState(0);

  // RBAC Matrix 2D Spatial Focus
  const [rbacZone, setRbacZone] = useState('MATRIX'); // 'ROLES' | 'MATRIX' | 'DECK'
  const [rbacRoleIdx, setRbacRoleIdx] = useState(1); // Front Office is index 1
  const [matrixRowIdx, setMatrixRowIdx] = useState(1); // Front Desk row is index 1
  const [matrixColIdx, setMatrixColIdx] = useState(0); // 0: view, 1: add, 2: edit, 3: delete
  const [deckBtnIdx, setDeckBtnIdx] = useState(0); // 0 to 4

  // Modals
  const [activeModal, setActiveModal] = useState(null); // 'ADD' | 'EDIT' | 'VIEW' | 'DEPARTMENTS' | 'IMPORT' | 'NEW_ROLE' | null
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Add New Role Form State
  const [roleForm, setRoleForm] = useState({
    roleName: '',
    description: '',
    department: 'Front Desk',
    roleHead: 'General Manager',
    isActive: true,
    defaultRoleTemplate: '',
  });

  const [roleColor, setRoleColor] = useState('blue');
  const [permissions, setPermissions] = useState(INITIAL_ADD_PERMISSIONS);

  // Spatial Navigation for Add Role view
  const [addRoleZone, setAddRoleZone] = useState('FORM'); // 'FORM' | 'PERMISSIONS' | 'FOOTER'
  const [formFocusIdx, setFormFocusIdx] = useState(0); // 0: Name, 1: Dept, 2: Head, 3: Template, 4: Desc, 5: Color, 6: Status
  const [permCardIdx, setPermCardIdx] = useState(0); // 0 to 10
  const [permItemIdx, setPermItemIdx] = useState(0); // 0 to card.permissions.length - 1
  const [footerBtnIdx, setFooterBtnIdx] = useState(2); // 0: Cancel, 1: Reset, 2: Save

  const [newRoleForm, setNewRoleForm] = useState({
    name: '',
    color: 'blue',
    description: '',
    template: 'Front Office',
  });

  // Form State for Add / Edit Staff
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    username: '',
    email: '',
    phone: '',
    role: 'Front Office',
    department: 'Front Desk',
    isActive: true,
    terminal: 'FD-STATION-01',
    shift: 'Morning (07:00 AM - 03:30 PM)',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
  });

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const searchInputRef = useRef(null);

  /* -------------------------------------------------------------------------
   * DYNAMIC COMPUTED KPIS
   * ------------------------------------------------------------------------- */
  const kpiStats = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.isActive).length;
    const inactive = total - active;
    const uniqueRoles = new Set(staffList.map((s) => s.role)).size;
    const newThisMonth = staffList.filter((s) => s.isNewThisMonth).length;

    return {
      total,
      active,
      inactive,
      rolesCount: uniqueRoles,
      newThisMonth,
      activePercent: total > 0 ? ((active / total) * 100).toFixed(1) : 0,
      inactivePercent: total > 0 ? ((inactive / total) * 100).toFixed(1) : 0,
      newPercent: total > 0 ? ((newThisMonth / total) * 100).toFixed(1) : 0,
    };
  }, [staffList]);

  /* -------------------------------------------------------------------------
   * ROLE SUMMARY COUNT MAP
   * ------------------------------------------------------------------------- */
  const roleCounts = useMemo(() => {
    const counts = {
      Admin: 0,
      'Front Office': 0,
      Restaurant: 0,
      Kitchen: 0,
      Housekeeping: 0,
      Maintenance: 0,
      Inventory: 0,
      Accounts: 0,
      Other: 0,
    };
    staffList.forEach((s) => {
      if (s.role === 'Admin') counts.Admin++;
      else if (s.role === 'Front Office' || s.role === 'Receptionist') counts['Front Office']++;
      else if (s.role === 'Restaurant') counts.Restaurant++;
      else if (s.role === 'Chef') counts.Kitchen++;
      else if (s.role === 'Housekeeping') counts.Housekeeping++;
      else if (s.role === 'Maintenance') counts.Maintenance++;
      else if (s.role === 'Inventory') counts.Inventory++;
      else if (s.role === 'Accounts') counts.Accounts++;
      else counts.Other++;
    });
    return counts;
  }, [staffList]);

  /* -------------------------------------------------------------------------
   * USERS ASSIGNED TO CURRENTLY SELECTED ROLE
   * ------------------------------------------------------------------------- */
  const usersInSelectedRole = useMemo(() => {
    return staffList.filter((s) => {
      if (selectedRole === 'Front Office') return s.role === 'Front Office' || s.role === 'Receptionist';
      if (selectedRole === 'Kitchen') return s.role === 'Chef';
      return s.role === selectedRole;
    });
  }, [staffList, selectedRole]);

  /* -------------------------------------------------------------------------
   * FILTERED & SORTED DIRECTORY DATASET
   * ------------------------------------------------------------------------- */
  const filteredStaff = useMemo(() => {
    return staffList
      .filter((s) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            s.name.toLowerCase().includes(q) ||
            s.username.toLowerCase().includes(q) ||
            s.role.toLowerCase().includes(q) ||
            s.department.toLowerCase().includes(q) ||
            s.phone.includes(q);
          if (!match) return false;
        }

        if (filterDepartment !== 'ALL' && s.department !== filterDepartment) {
          return false;
        }

        if (filterRole !== 'ALL' && s.role !== filterRole) {
          return false;
        }

        if (filterStatus === 'ACTIVE' && !s.isActive) return false;
        if (filterStatus === 'INACTIVE' && s.isActive) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'NAME_ASC') return a.name.localeCompare(b.name);
        if (sortBy === 'NAME_DESC') return b.name.localeCompare(a.name);
        if (sortBy === 'ROLE') return a.role.localeCompare(b.role);
        if (sortBy === 'DEPARTMENT') return a.department.localeCompare(b.department);
        return 0;
      });
  }, [staffList, searchQuery, filterDepartment, filterRole, filterStatus, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / pageSize));
  const paginatedStaff = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStaff.slice(start, start + pageSize);
  }, [filteredStaff, currentPage, pageSize]);

  /* -------------------------------------------------------------------------
   * RBAC PERMISSION MUTATORS
   * ------------------------------------------------------------------------- */
  const handleTogglePermission = (moduleKey, action) => {
    setPermissionsState((prev) => {
      const currentMod = prev[moduleKey] || { view: false, add: false, edit: false, delete: false };
      const updated = {
        ...prev,
        [moduleKey]: {
          ...currentMod,
          [action]: !currentMod[action],
        },
      };
      return updated;
    });
  };

  const handleGrantAll = () => {
    const nextState = {};
    HOTEL_MODULES.forEach((mod) => {
      nextState[mod.key] = { view: true, add: true, edit: true, delete: true };
    });
    setPermissionsState(nextState);
    showToast(`Full unrestricted access granted to ${selectedRole}!`);
  };

  const handleRevokeAll = () => {
    const nextState = {};
    HOTEL_MODULES.forEach((mod) => {
      nextState[mod.key] = { view: false, add: false, edit: false, delete: false };
    });
    setPermissionsState(nextState);
    showToast(`All module permissions revoked for ${selectedRole}!`);
  };

  const handleSelectAllAction = (action) => {
    setPermissionsState((prev) => {
      const nextState = { ...prev };
      const allCurrent = HOTEL_MODULES.every((m) => prev[m.key] && prev[m.key][action]);
      HOTEL_MODULES.forEach((m) => {
        nextState[m.key] = {
          ...(prev[m.key] || { view: false, add: false, edit: false, delete: false }),
          [action]: !allCurrent,
        };
      });
      showToast(`Toggled ${action.toUpperCase()} across all modules!`);
      return nextState;
    });
  };

  const handleSavePermissions = () => {
    setAllRolesPermissions((prev) => ({
      ...prev,
      [selectedRole]: permissionsState,
    }));
    showToast(`Permissions for role "${selectedRole}" saved and deployed!`);
  };

  const handleResetToDefault = () => {
    const standard = DEFAULT_ROLE_PERMISSIONS[selectedRole] || DEFAULT_ROLE_PERMISSIONS['Front Office'];
    setPermissionsState(standard);
    showToast(`Reverted ${selectedRole} permissions to system default template`);
  };

  const handleDuplicateRole = () => {
    const newName = `${selectedRole} (Copy)`;
    const newRoleObj = {
      id: Date.now(),
      name: newName,
      color: 'cyan',
      description: `Cloned authorization matrix from ${selectedRole}`,
      users: 0,
      status: 'Active',
    };
    setRolesData((prev) => [...prev, newRoleObj]);
    setAllRolesPermissions((prev) => ({
      ...prev,
      [newName]: { ...permissionsState },
    }));
    setSelectedRole(newName);
    showToast(`Role duplicated as "${newName}"!`);
  };

  const handleCreateNewRole = () => {
    if (!newRoleForm.name.trim()) {
      showToast('Please enter a role name');
      return;
    }
    const templatePermissions = DEFAULT_ROLE_PERMISSIONS[newRoleForm.template] || permissionsState;
    const newRoleObj = {
      id: Date.now(),
      name: newRoleForm.name.trim(),
      color: newRoleForm.color,
      description: newRoleForm.description.trim() || `Custom access role with ${newRoleForm.template} template`,
      users: 0,
      status: 'Active',
    };
    setRolesData((prev) => [...prev, newRoleObj]);
    setAllRolesPermissions((prev) => ({
      ...prev,
      [newRoleObj.name]: { ...templatePermissions },
    }));
    setSelectedRole(newRoleObj.name);
    setPermissionsState({ ...templatePermissions });
    setActiveModal(null);
    setNewRoleForm({ name: '', color: 'blue', description: '', template: 'Front Office' });
    showToast(`New role "${newRoleObj.name}" created and loaded!`);
  };

  const handleExportMatrixCSV = () => {
    const headers = ['Module Key', 'Module Name', 'View (Read)', 'Add (Create)', 'Edit (Update)', 'Delete (Remove)', 'Access Level'];
    const rows = HOTEL_MODULES.map((m) => {
      const p = permissionsState[m.key] || { view: false, add: false, edit: false, delete: false };
      const level =
        p.view && p.add && p.edit && p.delete
          ? 'Full Control'
          : p.view && p.add && p.edit
          ? 'Read & Write'
          : p.view
          ? 'View Only'
          : !p.view && !p.add && !p.edit && !p.delete
          ? 'No Access'
          : 'Custom Access';

      return [
        `"${m.key}"`,
        `"${m.name}"`,
        p.view ? 'YES' : 'NO',
        p.add ? 'YES' : 'NO',
        p.edit ? 'YES' : 'NO',
        p.delete ? 'YES' : 'NO',
        `"${level}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rbac_matrix_${selectedRole.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${selectedRole} permission matrix to CSV!`);
  };

  /* =========================================================================
   * ADD NEW ROLE OPERATIONS & PERMISSIONS MUTATORS
   * ========================================================================= */
  // Initial empty role form state
  const initialRoleForm = {
    roleName: '',
    description: '',
    department: '',
    roleHead: '',
    isActive: true,
    defaultRoleTemplate: '',
  };

  // Initial cleared permissions matrix
  const initialPermissions = {
    dashboard: { viewDashboard: false, viewQuickStats: false, viewNotifications: false },
    frontDesk: { viewReservations: false, createReservation: false, checkInOut: false, guestManagement: false, roomTariff: false, viewReports: false },
    restaurantPOS: { viewPOS: false, createOrders: false, editCancelOrders: false, tableManagement: false, menuManagement: false, viewReports: false },
    kitchen: { viewKOT: false, updateOrderStatus: false, manageKitchenItems: false, viewKitchenReports: false },
    inventory: { viewInventory: false, addEditItems: false, stockManagement: false, purchaseManagement: false, viewReports: false },
    housekeeping: { viewRoomStatus: false, assignUpdateTasks: false, maintenanceRequests: false, inventoryHK: false, viewReports: false },
    maintenance: { viewRequests: false, assignTasks: false, assetManagement: false, serviceScheduling: false, viewReports: false },
    accounts: { viewPayments: false, viewExpenses: false, financialReports: false, exportReports: false },
    reports: { viewAllReports: false, salesReports: false, occupancyReports: false, financialReports: false, exportReports: false },
    settings: { userManagement: false, roleManagement: false, systemSettings: false },
    other: { accessAllModules: false },
  };

  // Declare the missing handler
  const handleResetAddRoleForm = () => {
    setRoleForm(initialRoleForm);
    setPermissions(initialPermissions);
    showToast('Add Role form reset to defaults');
  };

  const handleToggleAddRolePermission = (moduleKey, permKey) => {
    setPermissions((prev) => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [permKey]: !prev[moduleKey]?.[permKey],
      },
    }));
  };

  const handleToggleModuleAll = (moduleKey) => {
    setPermissions((prev) => {
      const current = prev[moduleKey] || {};
      const allTrue = Object.values(current).every(Boolean);
      const updated = {};
      Object.keys(current).forEach((k) => {
        updated[k] = !allTrue;
      });
      return {
        ...prev,
        [moduleKey]: updated,
      };
    });
  };

  const handleSelectAllPermissions = () => {
    setPermissions((prev) => {
      const next = {};
      Object.keys(prev).forEach((modKey) => {
        next[modKey] = {};
        Object.keys(prev[modKey]).forEach((permKey) => {
          next[modKey][permKey] = true;
        });
      });
      return next;
    });
    showToast('All 47 permissions granted!');
  };

  const handleClearAllPermissions = () => {
    setPermissions(initialPermissions);
    showToast('All permissions cleared!');
  };

  const handleApplyTemplate = (templateName) => {
    setRoleForm((prev) => ({ ...prev, defaultRoleTemplate: templateName }));
    if (!templateName) {
      setPermissions(initialPermissions);
      return;
    }

    if (templateName === 'Admin') {
      const allTrue = {};
      Object.keys(initialPermissions).forEach((m) => {
        allTrue[m] = {};
        Object.keys(initialPermissions[m]).forEach((k) => {
          allTrue[m][k] = true;
        });
      });
      setPermissions(allTrue);
      showToast('Loaded Administrator template (Full Access)');
    } else if (templateName === 'Front Office') {
      setPermissions({
        ...initialPermissions,
        dashboard: { viewDashboard: true, viewQuickStats: true, viewNotifications: true },
        frontDesk: { viewReservations: true, createReservation: true, checkInOut: true, guestManagement: true, roomTariff: true, viewReports: true },
        housekeeping: { viewRoomStatus: true, assignUpdateTasks: true, maintenanceRequests: true, inventoryHK: false, viewReports: false },
        accounts: { viewPayments: true, viewExpenses: false, financialReports: false, exportReports: false },
        reports: { viewAllReports: true, salesReports: false, occupancyReports: true, financialReports: false, exportReports: true },
      });
      showToast('Loaded Front Office template');
    } else if (templateName === 'Restaurant') {
      setPermissions({
        ...initialPermissions,
        dashboard: { viewDashboard: true, viewQuickStats: false, viewNotifications: false },
        restaurantPOS: { viewPOS: true, createOrders: true, editCancelOrders: true, tableManagement: true, menuManagement: true, viewReports: true },
        kitchen: { viewKOT: true, updateOrderStatus: false, manageKitchenItems: false, viewKitchenReports: false },
        inventory: { viewInventory: true, addEditItems: false, stockManagement: false, purchaseManagement: false, viewReports: false },
        reports: { viewAllReports: false, salesReports: true, occupancyReports: false, financialReports: false, exportReports: false },
      });
      showToast('Loaded Restaurant template');
    } else if (templateName === 'Kitchen') {
      setPermissions({
        ...initialPermissions,
        kitchen: { viewKOT: true, updateOrderStatus: true, manageKitchenItems: true, viewKitchenReports: true },
        restaurantPOS: { viewPOS: true, createOrders: false, editCancelOrders: false, tableManagement: false, menuManagement: false, viewReports: false },
      });
      showToast('Loaded Kitchen template');
    } else if (templateName === 'Housekeeping') {
      setPermissions({
        ...initialPermissions,
        housekeeping: { viewRoomStatus: true, assignUpdateTasks: true, maintenanceRequests: true, inventoryHK: true, viewReports: true },
        maintenance: { viewRequests: true, assignTasks: false, assetManagement: false, serviceScheduling: false, viewReports: false },
      });
      showToast('Loaded Housekeeping template');
    } else if (templateName === 'Accounts') {
      setPermissions({
        ...initialPermissions,
        dashboard: { viewDashboard: true, viewQuickStats: true, viewNotifications: false },
        accounts: { viewPayments: true, viewExpenses: true, financialReports: true, exportReports: true },
        reports: { viewAllReports: true, salesReports: true, occupancyReports: true, financialReports: true, exportReports: true },
      });
      showToast('Loaded Accounts template');
    }
  };

  const activePermissionsCount = useMemo(() => {
    let count = 0;
    Object.values(permissions).forEach((mod) => {
      Object.values(mod).forEach((val) => {
        if (val) count++;
      });
    });
    return count;
  }, [permissions]);

  const totalPermissionsCount = 47;
  const permissionsPercentage = Math.round((activePermissionsCount / totalPermissionsCount) * 100);

  const handleSaveNewRole = () => {
    if (!roleForm.roleName.trim()) {
      showToast('Please enter a role name before saving!', 'error');
      const input = document.getElementById('add-role-name-input');
      if (input) input.focus();
      return;
    }

    if (rolesData.some((r) => r.name.toLowerCase() === roleForm.roleName.trim().toLowerCase())) {
      showToast(`Role with name "${roleForm.roleName.trim()}" already exists!`, 'error');
      return;
    }

    const newRoleObj = {
      id: rolesData.length + 1,
      name: roleForm.roleName.trim(),
      color: roleColor,
      description: roleForm.description.trim() || `Custom security role for ${roleForm.department || 'Hotel Staff'}`,
      users: 0,
      status: roleForm.isActive ? 'Active' : 'Inactive',
      department: roleForm.department || 'Front Desk',
      roleHead: roleForm.roleHead || 'General Manager',
    };

    const isMasterAdmin = permissions.other?.accessAllModules;
    const mappedPermissionsState = {
      Dashboard: {
        view: isMasterAdmin || Boolean(permissions.dashboard?.viewDashboard),
        add: Boolean(isMasterAdmin),
        edit: Boolean(isMasterAdmin),
        delete: Boolean(isMasterAdmin),
      },
      'Front Desk': {
        view: isMasterAdmin || Boolean(permissions.frontDesk?.viewReservations),
        add: isMasterAdmin || Boolean(permissions.frontDesk?.createReservation),
        edit: isMasterAdmin || Boolean(permissions.frontDesk?.checkInOut),
        delete: Boolean(isMasterAdmin),
      },
      Reservations: {
        view: isMasterAdmin || Boolean(permissions.frontDesk?.viewReservations),
        add: isMasterAdmin || Boolean(permissions.frontDesk?.createReservation),
        edit: isMasterAdmin || Boolean(permissions.frontDesk?.checkInOut),
        delete: Boolean(isMasterAdmin),
      },
      Rooms: {
        view: isMasterAdmin || Boolean(permissions.frontDesk?.roomTariff),
        add: Boolean(isMasterAdmin),
        edit: isMasterAdmin || Boolean(permissions.frontDesk?.roomTariff),
        delete: Boolean(isMasterAdmin),
      },
      Guests: {
        view: isMasterAdmin || Boolean(permissions.frontDesk?.guestManagement),
        add: isMasterAdmin || Boolean(permissions.frontDesk?.guestManagement),
        edit: isMasterAdmin || Boolean(permissions.frontDesk?.guestManagement),
        delete: Boolean(isMasterAdmin),
      },
      'Restaurant POS': {
        view: isMasterAdmin || Boolean(permissions.restaurantPOS?.viewPOS),
        add: isMasterAdmin || Boolean(permissions.restaurantPOS?.createOrders),
        edit: isMasterAdmin || Boolean(permissions.restaurantPOS?.editCancelOrders),
        delete: Boolean(isMasterAdmin),
      },
      'KOT / Kitchen': {
        view: isMasterAdmin || Boolean(permissions.kitchen?.viewKOT),
        add: isMasterAdmin || Boolean(permissions.kitchen?.updateOrderStatus),
        edit: isMasterAdmin || Boolean(permissions.kitchen?.manageKitchenItems),
        delete: Boolean(isMasterAdmin),
      },
      Inventory: {
        view: isMasterAdmin || Boolean(permissions.inventory?.viewInventory),
        add: isMasterAdmin || Boolean(permissions.inventory?.addEditItems),
        edit: isMasterAdmin || Boolean(permissions.inventory?.stockManagement),
        delete: Boolean(isMasterAdmin),
      },
      Purchase: {
        view: isMasterAdmin || Boolean(permissions.inventory?.purchaseManagement),
        add: isMasterAdmin || Boolean(permissions.inventory?.purchaseManagement),
        edit: isMasterAdmin || Boolean(permissions.inventory?.purchaseManagement),
        delete: Boolean(isMasterAdmin),
      },
      Housekeeping: {
        view: isMasterAdmin || Boolean(permissions.housekeeping?.viewRoomStatus),
        add: isMasterAdmin || Boolean(permissions.housekeeping?.assignUpdateTasks),
        edit: isMasterAdmin || Boolean(permissions.housekeeping?.assignUpdateTasks),
        delete: Boolean(isMasterAdmin),
      },
      Maintenance: {
        view: isMasterAdmin || Boolean(permissions.maintenance?.viewRequests),
        add: isMasterAdmin || Boolean(permissions.maintenance?.assignTasks),
        edit: isMasterAdmin || Boolean(permissions.maintenance?.assetManagement),
        delete: Boolean(isMasterAdmin),
      },
      Payments: {
        view: isMasterAdmin || Boolean(permissions.accounts?.viewPayments),
        add: isMasterAdmin || Boolean(permissions.accounts?.viewPayments),
        edit: Boolean(isMasterAdmin),
        delete: Boolean(isMasterAdmin),
      },
      Expenses: {
        view: isMasterAdmin || Boolean(permissions.accounts?.viewExpenses),
        add: isMasterAdmin || Boolean(permissions.accounts?.viewExpenses),
        edit: Boolean(isMasterAdmin),
        delete: Boolean(isMasterAdmin),
      },
      Reports: {
        view: isMasterAdmin || Boolean(permissions.reports?.viewAllReports || permissions.reports?.salesReports),
        add: Boolean(isMasterAdmin),
        edit: Boolean(isMasterAdmin),
        delete: Boolean(isMasterAdmin),
      },
      Settings: {
        view: isMasterAdmin || Boolean(permissions.settings?.systemSettings || permissions.settings?.userManagement),
        add: isMasterAdmin || Boolean(permissions.settings?.roleManagement),
        edit: isMasterAdmin || Boolean(permissions.settings?.roleManagement),
        delete: Boolean(isMasterAdmin),
      },
    };

    setRolesData((prev) => [...prev, newRoleObj]);
    setAllRolesPermissions((prev) => ({
      ...prev,
      [newRoleObj.name]: mappedPermissionsState,
    }));
    setSelectedRole(newRoleObj.name);
    setPermissionsState(mappedPermissionsState);
    showToast(`Role "${newRoleObj.name}" created and deployed successfully!`);
    setCurrentView('ROLES_MANAGEMENT');
    navigate('/staff/roles');
  };

  /* -------------------------------------------------------------------------
   * TOGGLE STATUS HANDLER (ACTIVE <-> INACTIVE)
   * ------------------------------------------------------------------------- */
  const handleToggleStatus = (id, e) => {
    if (e) e.stopPropagation();
    setStaffList((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const nextState = !s.isActive;
          showToast(`${s.name} marked as ${nextState ? 'Active' : 'Inactive'}`);
          return { ...s, isActive: nextState };
        }
        return s;
      })
    );
  };

  /* -------------------------------------------------------------------------
   * CRUD & MODAL ACTIONS
   * ------------------------------------------------------------------------- */
  const handleOpenAddModal = () => {
    setFormData({
      id: null,
      name: '',
      username: '',
      email: '',
      phone: '',
      role: 'Front Office',
      department: 'Front Desk',
      isActive: true,
      terminal: 'FD-STATION-01',
      shift: 'Morning (07:00 AM - 03:30 PM)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    });
    setActiveModal('ADD');
  };

  const handleOpenEditModal = (staff, e) => {
    if (e) e.stopPropagation();
    setSelectedStaff(staff);
    setFormData({
      id: staff.id,
      name: staff.name,
      username: staff.username,
      email: staff.email,
      phone: staff.phone,
      role: staff.role,
      department: staff.department,
      isActive: staff.isActive,
      terminal: staff.terminal || 'FD-STATION-01',
      shift: staff.shift || 'General (09:00 AM - 06:00 PM)',
      avatar: staff.avatar,
    });
    setActiveModal('EDIT');
  };

  const handleOpenViewModal = (staff, e) => {
    if (e) e.stopPropagation();
    setSelectedStaff(staff);
    setActiveModal('VIEW');
  };

  const handleDeleteStaff = (id, name, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Are you sure you want to deactivate and remove ${name} from the staff directory?`)) {
      setStaffList((prev) => prev.filter((s) => s.id !== id));
      setSelectedStaffIds((prev) => prev.filter((i) => i !== id));
      showToast(`${name} has been removed from staff directory`);
    }
  };

  const handleSaveStaffForm = () => {
    if (!formData.name.trim()) {
      showToast('Please enter full name');
      return;
    }
    if (!formData.username.trim()) {
      showToast('Please enter login username');
      return;
    }

    if (formData.id) {
      setStaffList((prev) =>
        prev.map((s) => (s.id === formData.id ? { ...s, ...formData } : s))
      );
      showToast(`Staff profile for ${formData.name} updated!`);
    } else {
      const newStaff = {
        id: Date.now(),
        ...formData,
        lastLogin: 'Never',
        isNewThisMonth: true,
      };
      setStaffList((prev) => [newStaff, ...prev]);
      showToast(`New staff member ${formData.name} registered!`);
    }
    setActiveModal(null);
  };

  /* -------------------------------------------------------------------------
   * CSV & PRINT UTILITIES
   * ------------------------------------------------------------------------- */
  const handleExportCSV = () => {
    const headers = ['#', 'Name', 'Username', 'Email', 'Role', 'Department', 'Phone', 'Status', 'Last Login', 'Terminal', 'Shift'];
    const rows = filteredStaff.map((s, idx) => [
      idx + 1,
      `"${s.name}"`,
      `"${s.username}"`,
      `"${s.email}"`,
      `"${s.role}"`,
      `"${s.department}"`,
      `"${s.phone}"`,
      s.isActive ? 'Active' : 'Inactive',
      `"${s.lastLogin}"`,
      `"${s.terminal || 'N/A'}"`,
      `"${s.shift || 'N/A'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hotel_staff_directory_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Staff and users roster exported to CSV successfully!');
  };

  const printStaffList = () => {
    const existingFrame = document.getElementById('moliaan-print-frame');
    if (existingFrame) existingFrame.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'moliaan-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Staff Directory & Access Roster</title>
          <style>
            @page { size: A4 portrait; margin: 15mm; }
            * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 11px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 15px; }
            .hotel-title { font-size: 18px; font-weight: 800; margin: 0 0 4px 0; color: #1e3a8a; }
            .hotel-meta { font-size: 10px; color: #475569; margin: 2px 0; }
            .metrics { display: flex; gap: 10px; margin-bottom: 15px; }
            .metric-card { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; text-align: center; }
            .metric-title { font-size: 9px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 3px; }
            .metric-value { font-size: 16px; font-weight: 800; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background: #f8fafc; border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 10px; text-transform: uppercase; color: #475569; }
            td { padding: 6px 8px; border: 1px solid #e2e8f0; font-size: 10px; }
            .badge-active { background: #ecfdf5; color: #047857; font-weight: 700; padding: 2px 6px; border-radius: 4px; }
            .badge-inactive { background: #f1f5f9; color: #64748b; font-weight: 700; padding: 2px 6px; border-radius: 4px; }
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 10px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="hotel-title">${hotelInfo?.name ? hotelInfo.name.toUpperCase() : 'ABC GRAND HOTEL'}</h1>
              <p class="hotel-meta">${hotelInfo?.address || 'Civil Lines, Station Road'}, ${hotelInfo?.city || 'Chhindwara, MP - 480001'}</p>
              <p class="hotel-meta">Hotel Employee Directory, Roles & Workstation Permissions Roster</p>
            </div>
            <div style="text-align: right;">
              <p style="font-weight: 800; font-size: 13px; margin: 0 0 2px 0;">STAFF REGISTER 2026</p>
              <p class="hotel-meta">Date: ${new Date().toLocaleDateString('en-GB')}</p>
              <p class="hotel-meta">Total Personnel: ${staffList.length} Registered</p>
            </div>
          </div>
          <div class="metrics">
            <div class="metric-card" style="background: #faf5ff; border-color: #e9d5ff;">
              <div class="metric-title" style="color: #7e22ce;">Total Staff</div>
              <div class="metric-value" style="color: #6b21a8;">${kpiStats.total} Users</div>
            </div>
            <div class="metric-card" style="background: #f0fdf4; border-color: #bbf7d0;">
              <div class="metric-title" style="color: #15803d;">Active & Cleared</div>
              <div class="metric-value" style="color: #14532d;">${kpiStats.active} Staff</div>
            </div>
            <div class="metric-card" style="background: #fffbeb; border-color: #fde68a;">
              <div class="metric-title" style="color: #b45309;">Access Suspended</div>
              <div class="metric-value" style="color: #92400e;">${kpiStats.inactive} Staff</div>
            </div>
            <div class="metric-card" style="background: #eff6ff; border-color: #bfdbfe;">
              <div class="metric-title" style="color: #1d4ed8;">Unique Roles</div>
              <div class="metric-value" style="color: #1e3a8a;">${kpiStats.rolesCount} Roles</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width: 25px;">#</th>
                <th>Employee Full Name</th>
                <th>Username</th>
                <th>Role</th>
                <th>Department</th>
                <th>Phone No.</th>
                <th>Status</th>
                <th>Last Login</th>
              </tr>
            </thead>
            <tbody>
              ${filteredStaff.map((s, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.username}</td>
                  <td>${s.role}</td>
                  <td>${s.department}</td>
                  <td>${s.phone}</td>
                  <td><span class="${s.isActive ? 'badge-active' : 'badge-inactive'}">${s.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>${s.lastLogin}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            <span>Official HR & Operations Roster • Station #1 Front Desk</span>
            <span>Audited & Signed by: ________________________ (General Manager)</span>
          </div>
        </body>
      </html>
    `);
    doc.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
    }, 250);
  };

  /* -------------------------------------------------------------------------
   * 100% MOUSE-FREE SPATIAL ARROW ENGINE
   * ------------------------------------------------------------------------- */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape handler
      if (e.key === 'Escape') {
        if (activeModal) {
          e.preventDefault();
          setActiveModal(null);
          return;
        }
        if (currentView === 'ADD_ROLE') {
          e.preventDefault();
          setCurrentView('ROLES_MANAGEMENT');
          navigate('/staff/roles');
          showToast('Returned to Manage Roles');
          return;
        }
        if (currentView === 'ROLES_MANAGEMENT') {
          e.preventDefault();
          setCurrentView('DIRECTORY');
          navigate('/staff');
          showToast('Returned to Staff Directory');
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          setActiveZone('TABLE');
          setHighlightedRowIdx(0);
          showToast('Search cleared');
          return;
        }
      }

      // Hotkey F10: Save in ADD_ROLE view
      if (e.key === 'F10' || ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S'))) {
        e.preventDefault();
        if (currentView === 'ADD_ROLE') {
          handleSaveNewRole();
        } else if (currentView === 'ROLES_MANAGEMENT') {
          handleSavePermissions();
        }
        return;
      }

      // Hotkey F8: Save in current view
      if (e.key === 'F8') {
        e.preventDefault();
        if (currentView === 'ROLES_MANAGEMENT') {
          handleSavePermissions();
        } else if (activeModal === 'ADD' || activeModal === 'EDIT') {
          handleSaveStaffForm();
        } else {
          handleExportCSV();
        }
        return;
      }

      // Hotkey F2 or Alt + N: Add Staff (or Add Role in RBAC)
      if (e.key === 'F2' || (e.altKey && (e.key === 'n' || e.key === 'N'))) {
        e.preventDefault();
        if (currentView === 'ROLES_MANAGEMENT') {
          setActiveModal('NEW_ROLE');
        } else {
          handleOpenAddModal();
        }
        return;
      }

      // Hotkey F3: Focus Search Bar (Directory only)
      if (e.key === 'F3' && currentView === 'DIRECTORY') {
        e.preventDefault();
        setActiveZone('FILTERS');
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
        return;
      }

      // Hotkey F5: Print Staff List
      if (e.key === 'F5') {
        e.preventDefault();
        printStaffList();
        return;
      }

      /* -----------------------------------------------------------------------
       * SPATIAL NAVIGATION IN ADD NEW ROLE VIEW (ADD_ROLE)
       * ----------------------------------------------------------------------- */
      if (currentView === 'ADD_ROLE' && !activeModal) {
        if (e.altKey && (e.key === 'a' || e.key === 'A')) {
          e.preventDefault();
          handleSelectAllPermissions();
          return;
        }
        if (e.altKey && (e.key === 'c' || e.key === 'C')) {
          e.preventDefault();
          handleClearAllPermissions();
          return;
        }
        if (e.altKey && (e.key === 'r' || e.key === 'R')) {
          e.preventDefault();
          handleResetAddRoleForm();
          return;
        }

        if (addRoleZone === 'FORM') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (formFocusIdx < 6) {
              setFormFocusIdx((prev) => prev + 1);
            } else {
              setAddRoleZone('FOOTER');
              setFooterBtnIdx(2);
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (formFocusIdx > 0) {
              setFormFocusIdx((prev) => prev - 1);
            }
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            setAddRoleZone('PERMISSIONS');
            setPermCardIdx(0);
            setPermItemIdx(0);
          } else if (e.key === ' ') {
            if (formFocusIdx === 6) {
              e.preventDefault();
              setRoleForm((p) => ({ ...p, isActive: !p.isActive }));
            }
          }
        } else if (addRoleZone === 'PERMISSIONS') {
          const activeCard = ADD_ROLE_MODULES[permCardIdx] || ADD_ROLE_MODULES[0];
          const maxPerms = activeCard.permissions.length;

          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (permCardIdx % 3 === 0) {
              setAddRoleZone('FORM');
            } else {
              setPermCardIdx((prev) => Math.max(0, prev - 1));
              setPermItemIdx(0);
            }
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (permCardIdx % 3 < 2 && permCardIdx < ADD_ROLE_MODULES.length - 1) {
              setPermCardIdx((prev) => prev + 1);
              setPermItemIdx(0);
            }
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (permItemIdx < maxPerms - 1) {
              setPermItemIdx((prev) => prev + 1);
            } else if (permCardIdx + 3 < ADD_ROLE_MODULES.length) {
              setPermCardIdx((prev) => prev + 3);
              setPermItemIdx(0);
            } else {
              setAddRoleZone('FOOTER');
              setFooterBtnIdx(2);
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (permItemIdx > -1) {
              setPermItemIdx((prev) => prev - 1);
            } else if (permCardIdx - 3 >= 0) {
              setPermCardIdx((prev) => prev - 3);
              setPermItemIdx(0);
            }
          } else if (e.key === ' ') {
            e.preventDefault();
            if (permItemIdx === -1) {
              handleToggleModuleAll(activeCard.key);
            } else if (activeCard.permissions[permItemIdx]) {
              handleToggleAddRolePermission(activeCard.key, activeCard.permissions[permItemIdx].key);
            }
          }
        } else if (addRoleZone === 'FOOTER') {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setFooterBtnIdx((prev) => Math.max(0, prev - 1));
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            setFooterBtnIdx((prev) => Math.min(2, prev + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setAddRoleZone('PERMISSIONS');
            setPermCardIdx(8);
            setPermItemIdx(0);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (footerBtnIdx === 0) {
              setCurrentView('ROLES_MANAGEMENT');
              navigate('/staff/roles');
            } else if (footerBtnIdx === 1) {
              handleResetAddRoleForm();
            } else if (footerBtnIdx === 2) {
              handleSaveNewRole();
            }
          }
        }
        return;
      }

            /* -----------------------------------------------------------------------
       * SPATIAL NAVIGATION IN ROLES MANAGEMENT (RBAC) VIEW
       * ----------------------------------------------------------------------- */
      if (currentView === 'ROLES_MANAGEMENT' && !activeModal) {
        if (rbacZone === 'ROLES') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIdx = rbacRoleIdx < rolesData.length - 1 ? rbacRoleIdx + 1 : 0;
            setRbacRoleIdx(nextIdx);
            handleSelectRole(rolesData[nextIdx].name);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const nextIdx = rbacRoleIdx > 0 ? rbacRoleIdx - 1 : rolesData.length - 1;
            setRbacRoleIdx(nextIdx);
            handleSelectRole(rolesData[nextIdx].name);
          } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
            e.preventDefault();
            setRbacZone('MATRIX');
            setMatrixColIdx(0);
          }
        } else if (rbacZone === 'MATRIX') {
          const actionKeys = ['view', 'add', 'edit', 'delete'];
          const activeModule = HOTEL_MODULES[matrixRowIdx];

          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setMatrixRowIdx((prev) => (prev < HOTEL_MODULES.length - 1 ? prev + 1 : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setMatrixRowIdx((prev) => (prev > 0 ? prev - 1 : HOTEL_MODULES.length - 1));
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (matrixColIdx < 3) {
              setMatrixColIdx((prev) => prev + 1);
            } else {
              setRbacZone('DECK');
              setDeckBtnIdx(0);
            }
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (matrixColIdx > 0) {
              setMatrixColIdx((prev) => prev - 1);
            } else {
              setRbacZone('ROLES');
            }
          } else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (activeModule) {
              handleTogglePermission(activeModule.key, actionKeys[matrixColIdx]);
            }
          }
        } else if (rbacZone === 'DECK') {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setRbacZone('MATRIX');
            setMatrixColIdx(3);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setDeckBtnIdx((prev) => (prev < 3 ? prev + 1 : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setDeckBtnIdx((prev) => (prev > 0 ? prev - 1 : 3));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (deckBtnIdx === 0) handleSavePermissions();
            else if (deckBtnIdx === 1) handleGrantAll();
            else if (deckBtnIdx === 2) handleResetToDefault();
            else if (deckBtnIdx === 3) handleDuplicateRole();
          }
        }
        return;
      }

      /* -----------------------------------------------------------------------
       * SPATIAL NAVIGATION IN STAFF DIRECTORY VIEW
       * ----------------------------------------------------------------------- */
      if (currentView === 'DIRECTORY' && !activeModal) {
        if (activeZone === 'FILTERS') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveZone('TABLE');
            setHighlightedRowIdx(0);
            if (searchInputRef.current) searchInputRef.current.blur();
          }
        } else if (activeZone === 'TABLE') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedRowIdx((prev) =>
              prev < paginatedStaff.length - 1 ? prev + 1 : 0
            );
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (highlightedRowIdx === 0) {
              setActiveZone('FILTERS');
              if (searchInputRef.current) searchInputRef.current.focus();
            } else {
              setHighlightedRowIdx((prev) => prev - 1);
            }
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            setActiveZone('SIDEBAR');
            setSidebarButtonIdx(0);
          } else if (e.key === ' ' && paginatedStaff[highlightedRowIdx]) {
            e.preventDefault();
            handleToggleStatus(paginatedStaff[highlightedRowIdx].id);
          } else if (e.key === 'Enter' && paginatedStaff[highlightedRowIdx]) {
            e.preventDefault();
            handleOpenEditModal(paginatedStaff[highlightedRowIdx]);
          }
        } else if (activeZone === 'SIDEBAR') {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setActiveZone('TABLE');
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSidebarButtonIdx((prev) => (prev < 5 ? prev + 1 : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSidebarButtonIdx((prev) => (prev > 0 ? prev - 1 : 5));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (sidebarButtonIdx === 0) handleOpenAddModal();
            else if (sidebarButtonIdx === 1) setCurrentView('ROLES_MANAGEMENT');
            else if (sidebarButtonIdx === 2) setActiveModal('DEPARTMENTS');
            else if (sidebarButtonIdx === 3) setActiveModal('IMPORT');
            else if (sidebarButtonIdx === 4) handleExportCSV();
            else if (sidebarButtonIdx === 5) printStaffList();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentView,
    activeModal,
    activeZone,
    highlightedRowIdx,
    sidebarButtonIdx,
    rbacZone,
    rbacRoleIdx,
    matrixRowIdx,
    matrixColIdx,
    deckBtnIdx,
    rolesData,
    selectedRole,
    permissionsState,
    paginatedStaff,
    searchQuery,
    formData,
    addRoleZone,
    formFocusIdx,
    permCardIdx,
    permItemIdx,
    footerBtnIdx,
    roleForm,
    roleColor,
    permissions,
  ]);

  /* =========================================================================
   * RENDER WORKSPACE (LOCKED TO h-[calc(100vh-4rem)] WITH ZERO PAGE SCROLL)
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-2.5 text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * 1. TOP HEADER & NAVIGATION RIBBON (Height: 46px)
       * --------------------------------------------------------------------- */}
      <div className="h-11 px-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center justify-between shrink-0">
        {/* Left: Branding & Subtitle */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 leading-none">
                Staff & Roles
              </h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 leading-none">
                {currentView === 'ROLES_MANAGEMENT' ? 'RBAC Permissions' : 'Staff Directory'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              {currentView === 'ROLES_MANAGEMENT'
                ? 'Configure role-based access control, granular module authorizations and security profiles'
                : 'Manage staff, user accounts, roles and access permissions'}
            </p>
          </div>
        </div>

        {/* Center: View Switcher Tabs */}
        <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setCurrentView('DIRECTORY');
              navigate('/staff');
            }}
            className={`h-7 px-3 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              currentView === 'DIRECTORY'
                ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-blue-600" />
            <span>Staff Directory</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCurrentView('ROLES_MANAGEMENT');
              navigate('/staff/roles');
            }}
            className={`h-7 px-3 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              currentView === 'ROLES_MANAGEMENT'
                ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-purple-600" />
            <span>Manage Roles (RBAC)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCurrentView('ADD_ROLE');
              navigate('/staff/roles/add');
            }}
            className={`h-7 px-3 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              currentView === 'ADD_ROLE'
                ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ Add New Role</span>
          </button>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2">
          {currentView === 'ADD_ROLE' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setCurrentView('ROLES_MANAGEMENT');
                  navigate('/staff/roles');
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Back to Roles (Esc)"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Roles (Esc)</span>
              </button>

              <button
                type="button"
                onClick={handleResetAddRoleForm}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                title="Reset Form (Alt + R)"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset (Alt+R)</span>
              </button>

              <button
                type="button"
                onClick={handleSaveNewRole}
                className="h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                title="Save Role (F10)"
              >
                <Check className="w-4 h-4" />
                <span>Save Role (F10)</span>
              </button>
            </>
          ) : currentView === 'ROLES_MANAGEMENT' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setCurrentView('DIRECTORY');
                  navigate('/staff');
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Back to Staff Directory (Esc)"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Directory (Esc)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentView('ADD_ROLE');
                  navigate('/staff/roles/add');
                }}
                className="h-8 px-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                title="Create New Role (Alt + N)"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Role</span>
              </button>

              <button
                type="button"
                onClick={handleSavePermissions}
                className="h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                title="Save Permissions (F8)"
              >
                <Check className="w-4 h-4" />
                <span>Save Permissions (F8)</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={printStaffList}
                className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                title="Print Staff Directory (F5)"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                <span>Print List (F5)</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                title="Export CSV (F8)"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export (F8)</span>
              </button>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                title="Add Staff / User (F2 / Alt + N)"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Staff / User</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* =====================================================================
       * SUB-VIEW 0: ADD NEW ROLE WORKSTATION (ADD_ROLE)
       * ===================================================================== */}
      {currentView === 'ADD_ROLE' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden gap-2">
          {/* Main Two-Column Workstation */}
          <div className="flex-1 flex gap-2.5 min-h-0 overflow-hidden">
            {/* COLUMN 1: ROLE DETAILS & SCOPE (~28% width, w-84) */}
            <div className="w-84 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between shrink-0 overflow-y-auto">
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <ShieldPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 leading-tight">Role Specification</h3>
                    <p className="text-[10px] text-slate-400">Define role details & hierarchy</p>
                  </div>
                </div>

                {/* Form Inputs */}
                <div className="space-y-2.5">
                  {/* Role Name */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Role Title / Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="add-role-name-input"
                      type="text"
                      value={roleForm.roleName}
                      onChange={(e) => setRoleForm((p) => ({ ...p, roleName: e.target.value }))}
                      onFocus={() => {
                        setAddRoleZone('FORM');
                        setFormFocusIdx(0);
                      }}
                      placeholder="e.g. Night Auditor, Restaurant Host..."
                      className={`w-full h-8 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none transition-all ${
                        addRoleZone === 'FORM' && formFocusIdx === 0
                          ? 'border-blue-500 ring-2 ring-blue-100 bg-white'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                      }`}
                    />
                  </div>

                  {/* Department (MoliaanSelect) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Hotel Department <span className="text-rose-500">*</span>
                    </label>
                    <MoliaanSelect
                      value={roleForm.department}
                      onChange={(val) => setRoleForm((p) => ({ ...p, department: val }))}
                      options={DEPARTMENT_SELECT_OPTIONS}
                      placeholder="Select Department"
                      className="w-full text-xs"
                    />
                  </div>

                  {/* Reporting Authority Head (MoliaanSelect) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Reports To (Role Head)
                    </label>
                    <MoliaanSelect
                      value={roleForm.roleHead}
                      onChange={(val) => setRoleForm((p) => ({ ...p, roleHead: val }))}
                      options={ROLE_HEAD_OPTIONS}
                      placeholder="Select Authority Head"
                      className="w-full text-xs"
                    />
                  </div>

                  {/* Base Template (MoliaanSelect) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Copy Permissions From (Template)
                    </label>
                    <MoliaanSelect
                      value={roleForm.defaultRoleTemplate}
                      onChange={(val) => handleApplyTemplate(val)}
                      options={TEMPLATE_OPTIONS}
                      placeholder="Select Template (Optional)"
                      className="w-full text-xs"
                    />
                  </div>

                  {/* Operational Description */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Role Description & Duties
                    </label>
                    <textarea
                      rows={2}
                      value={roleForm.description}
                      onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
                      onFocus={() => {
                        setAddRoleZone('FORM');
                        setFormFocusIdx(4);
                      }}
                      placeholder="Key operational duties, terminal scope & authorizations..."
                      className={`w-full p-2 rounded-lg border text-xs focus:outline-none transition-all resize-none ${
                        addRoleZone === 'FORM' && formFocusIdx === 4
                          ? 'border-blue-500 ring-2 ring-blue-100 bg-white'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                      }`}
                    />
                  </div>

                  {/* Accent Color Picker */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      Badge Accent Color
                    </label>
                    <div className="flex items-center gap-2">
                      {ROLE_COLOR_OPTIONS.map((col) => (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => setRoleColor(col.id)}
                          className={`w-6 h-6 rounded-full ${col.bg} transition-all cursor-pointer flex items-center justify-center ${
                            roleColor === col.id ? 'ring-2 ring-offset-2 ring-slate-700 scale-110 shadow-xs' : 'opacity-80 hover:opacity-100'
                          }`}
                          title={col.label}
                        >
                          {roleColor === col.id && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Status Toggle */}
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        {roleForm.isActive ? 'Active Security Role' : 'Draft / Inactive'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {roleForm.isActive ? 'Available immediately for user assignment' : 'Hidden from user allocation'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoleForm((p) => ({ ...p, isActive: !p.isActive }))}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                        roleForm.isActive ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    >
                      <div
                        className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                          roleForm.isActive ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 bg-slate-50/70 p-2.5 rounded-lg border border-slate-200/60">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Badge Live Preview</span>
                  <span className="font-mono text-blue-600">{activePermissionsCount}/47 Rights</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        roleColor === 'rose'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : roleColor === 'blue'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : roleColor === 'amber'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : roleColor === 'emerald'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : roleColor === 'purple'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : roleColor === 'cyan'
                          ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      {roleForm.roleName.trim() || 'Role Title'}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium truncate max-w-[100px]">
                      {roleForm.department}
                    </span>
                  </div>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      permissionsPercentage > 75
                        ? 'bg-rose-100 text-rose-800'
                        : permissionsPercentage > 35
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {permissionsPercentage > 75
                      ? 'Elevated Tier'
                      : permissionsPercentage > 35
                      ? 'Standard Tier'
                      : 'Restricted'}
                  </span>
                </div>
              </div>
            </div>

            {/* COLUMN 2: 11 MODULE PERMISSIONS DECK (Right Column, flex-1) */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between min-h-0 overflow-hidden">
              {/* Permissions Header Ribbon */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 leading-tight">
                      Granular Module Privileges (11 Modules)
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Enable or restrict access capabilities across hotel workspaces
                    </p>
                  </div>
                </div>

                {/* Bulk Action Buttons */}
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={handleSelectAllPermissions}
                    className="h-7 px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                    title="Grant All Permissions (Alt + A)"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Select All (Alt+A)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearAllPermissions}
                    className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-[11px] flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                    title="Clear All Permissions (Alt + C)"
                  >
                    <RotateCcw className="w-3 h-3 text-slate-500" />
                    <span>Clear All (Alt+C)</span>
                  </button>
                </div>
              </div>

              {/* 11 Module Cards Grid Container */}
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 py-1.5 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {ADD_ROLE_MODULES.map((mod, cIdx) => {
                    const ModIcon = mod.icon || Shield;
                    const modPerms = permissions[mod.key] || {};
                    const totalInMod = mod.permissions.length;
                    const activeInMod = mod.permissions.filter((p) => modPerms[p.key]).length;
                    const isAllModActive = activeInMod === totalInMod && totalInMod > 0;
                    const isCardFocused = addRoleZone === 'PERMISSIONS' && permCardIdx === cIdx;

                    return (
                      <div
                        key={mod.key}
                        className={`rounded-xl border p-2.5 flex flex-col justify-between transition-all ${
                          isCardFocused
                            ? 'border-blue-400 ring-2 ring-blue-100 bg-white shadow-xs'
                            : 'border-slate-200/80 bg-slate-50/40 hover:bg-white hover:border-slate-300'
                        }`}
                      >
                        {/* Card Header */}
                        <div>
                          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <ModIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              <h4 className="text-xs font-bold text-slate-900 truncate">
                                {mod.title}
                              </h4>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className={`text-[9px] font-mono font-bold px-1 py-0.5 rounded ${
                                  activeInMod === totalInMod
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : activeInMod > 0
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {activeInMod}/{totalInMod}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleToggleModuleAll(mod.key)}
                                className="text-[10px] text-blue-600 hover:text-blue-800 font-bold ml-1 cursor-pointer"
                              >
                                {isAllModActive ? 'None' : 'All'}
                              </button>
                            </div>
                          </div>

                          {/* Checkbox Rows */}
                          <div className="pt-1.5 space-y-1">
                            {mod.permissions.map((item, pIdx) => {
                              const isChecked = Boolean(modPerms[item.key]);
                              const isItemFocused = isCardFocused && permItemIdx === pIdx;

                              return (
                                <div
                                  key={item.key}
                                  onClick={() => handleToggleAddRolePermission(mod.key, item.key)}
                                  className={`p-1.5 rounded-lg flex items-start gap-2 cursor-pointer transition-colors ${
                                    isItemFocused
                                      ? 'bg-blue-50/90 ring-1 ring-blue-300'
                                      : 'hover:bg-slate-100/70'
                                  }`}
                                >
                                  {/* Custom Checkbox */}
                                  <div
                                    className={`w-4 h-4 mt-0.5 rounded border shrink-0 flex items-center justify-center transition-all ${
                                      isChecked
                                        ? 'bg-blue-600 border-blue-600 text-white shadow-2xs'
                                        : 'border-slate-300 bg-white hover:border-slate-400'
                                    }`}
                                  >
                                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                  </div>
                                  {/* Label and description */}
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-semibold text-slate-800 leading-tight">
                                      {item.label}
                                    </div>
                                    <div className="text-[10px] text-slate-400 leading-tight truncate">
                                      {item.desc}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* PINNED FOOTER BAR (h-12, shrink-0) */}
          <div className="h-12 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between shrink-0">
            {/* Left: Keyboard shortcuts hint bar */}
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] font-bold text-slate-700">F10</kbd>
                <span>Save Role</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] font-bold text-slate-700">Esc</kbd>
                <span>Back</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] font-bold text-slate-700">Space</kbd>
                <span>Toggle Check</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] font-bold text-slate-700">Alt+A</kbd>
                <span>Select All</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] font-bold text-slate-700">Alt+R</kbd>
                <span>Reset</span>
              </span>
            </div>

            {/* Center: Live Metrics */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-800 leading-none">
                  {activePermissionsCount} of 47 Permissions Active
                </div>
                <div className="text-[10px] text-slate-400 leading-none mt-0.5">
                  {permissionsPercentage}% Enterprise Authorization
                </div>
              </div>
              <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                <div
                  className={`h-full transition-all duration-300 ${
                    permissionsPercentage > 75
                      ? 'bg-rose-500'
                      : permissionsPercentage > 35
                      ? 'bg-blue-600'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${permissionsPercentage}%` }}
                />
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCurrentView('ROLES_MANAGEMENT');
                  navigate('/staff/roles');
                }}
                className={`h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all cursor-pointer ${
                  addRoleZone === 'FOOTER' && footerBtnIdx === 0 ? 'ring-2 ring-slate-400' : ''
                }`}
              >
                Cancel (Esc)
              </button>

              <button
                type="button"
                onClick={handleResetAddRoleForm}
                className={`h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all cursor-pointer ${
                  addRoleZone === 'FOOTER' && footerBtnIdx === 1 ? 'ring-2 ring-slate-400' : ''
                }`}
              >
                Reset (Alt + R)
              </button>

              <button
                type="button"
                onClick={handleSaveNewRole}
                className={`h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
                  addRoleZone === 'FOOTER' && footerBtnIdx === 2 ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                }`}
              >
                <Check className="w-4 h-4" />
                <span>Save Role (F10)</span>
              </button>
            </div>
          </div>
        </div>
      )}

            {/* =====================================================================
       * SUB-VIEW 1: MANAGE ROLES RBAC VIEW (ROLES_MANAGEMENT)
       * ===================================================================== */}
      {currentView === 'ROLES_MANAGEMENT' && (
        <div className="flex-1 flex gap-2.5 min-h-0 overflow-hidden">
          {/* COLUMN 1: ROLES REGISTRY LIST (~22% width, w-72) */}
          <div className="w-72 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex flex-col justify-between shrink-0 overflow-hidden">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-bold text-slate-900">System Roles ({rolesData.length})</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentView('ADD_ROLE');
                  navigate('/staff/roles/add');
                }}
                className="text-[10px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>

            {/* Scrollable Role Cards List */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 py-2">
              {rolesData.map((role, idx) => {
                const isSelected = selectedRole === role.name;
                const isFocused = rbacZone === 'ROLES' && rbacRoleIdx === idx;

                let badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
                if (role.color === 'rose') badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
                else if (role.color === 'blue') badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
                else if (role.color === 'amber') badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
                else if (role.color === 'emerald') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                else if (role.color === 'purple') badgeColor = 'bg-purple-50 text-purple-700 border-purple-200';
                else if (role.color === 'cyan') badgeColor = 'bg-cyan-50 text-cyan-700 border-cyan-200';

                return (
                  <div
                    key={role.id}
                    onClick={() => {
                      setRbacZone('ROLES');
                      setRbacRoleIdx(idx);
                      handleSelectRole(role.name);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/30 shadow-xs'
                        : isFocused
                        ? 'border-slate-400 bg-slate-50'
                        : 'border-slate-200/90 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeColor}`}>
                          {role.name}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono font-bold flex items-center gap-1">
                        <Users className="w-3 h-3 text-slate-400" />
                        {role.users} {role.users === 1 ? 'user' : 'users'}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                      {role.description}
                    </p>

                    <div className="mt-1.5 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
                      <span className="flex items-center gap-1 text-emerald-700 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {role.status}
                      </span>
                      <span>ID: SEC-0{role.id}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Card Hint */}
            <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between shrink-0">
              <span>Use ↑↓ to select role</span>
              <span className="font-mono text-blue-600 font-bold">Press → to edit</span>
            </div>
          </div>

          {/* COLUMN 2: ROLE PERMISSIONS MATRIX EDITOR (~55% width, flex-1) */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between overflow-hidden">
            {/* Matrix Top Ribbon */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <div>
                  <h2 className="text-xs font-bold text-slate-900 leading-tight">
                    Module Permissions Matrix: <span className="text-blue-600">{selectedRole}</span>
                  </h2>
                  <p className="text-[10px] text-slate-500">
                    Control Read (View), Create (Add), Update (Edit) and Delete actions per module
                  </p>
                </div>
              </div>

              {/* Bulk Action Buttons */}
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={handleGrantAll}
                  className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold transition-all cursor-pointer"
                  title="Grant Full Control across all modules"
                >
                  Grant All
                </button>
                <button
                  type="button"
                  onClick={handleRevokeAll}
                  className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold transition-all cursor-pointer"
                  title="Revoke all permissions"
                >
                  Revoke All
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAllAction('view')}
                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-all cursor-pointer"
                  title="Toggle all View permissions"
                >
                  All View
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAllAction('edit')}
                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-all cursor-pointer"
                  title="Toggle all Edit permissions"
                >
                  All Edit
                </button>
              </div>
            </div>

            {/* Matrix Table (High-Density & Scrollable) */}
            <div className="flex-1 min-h-0 overflow-y-auto mt-2 border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider select-none">
                  <tr>
                    <th className="py-2 px-3">Hotel Module / Workspace</th>
                    <th className="py-2 px-2.5 w-24 text-center">
                      <span className="text-blue-700">View (Read)</span>
                    </th>
                    <th className="py-2 px-2.5 w-24 text-center">
                      <span className="text-emerald-700">Add (Create)</span>
                    </th>
                    <th className="py-2 px-2.5 w-24 text-center">
                      <span className="text-amber-700">Edit (Update)</span>
                    </th>
                    <th className="py-2 px-2.5 w-24 text-center">
                      <span className="text-rose-700">Delete (Remove)</span>
                    </th>
                    <th className="py-2 px-3 w-32 text-center">Access Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {HOTEL_MODULES.map((mod, rowIdx) => {
                    const perm = permissionsState[mod.key] || { view: false, add: false, edit: false, delete: false };
                    const IconComponent = mod.icon;
                    const isRowFocused = rbacZone === 'MATRIX' && matrixRowIdx === rowIdx;

                    const isFull = perm.view && perm.add && perm.edit && perm.delete;
                    const isReadWrite = perm.view && perm.add && perm.edit && !perm.delete;
                    const isViewOnly = perm.view && !perm.add && !perm.edit && !perm.delete;
                    const isNone = !perm.view && !perm.add && !perm.edit && !perm.delete;

                    let tierBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                    let tierText = 'Custom Access';
                    if (isFull) {
                      tierBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      tierText = 'Full Control';
                    } else if (isReadWrite) {
                      tierBadge = 'bg-blue-50 text-blue-700 border-blue-200';
                      tierText = 'Read & Write';
                    } else if (isViewOnly) {
                      tierBadge = 'bg-purple-50 text-purple-700 border-purple-200';
                      tierText = 'View Only';
                    } else if (isNone) {
                      tierBadge = 'bg-slate-100 text-slate-400 border-slate-200';
                      tierText = 'No Access';
                    }

                    return (
                      <tr
                        key={mod.key}
                        onClick={() => {
                          setRbacZone('MATRIX');
                          setMatrixRowIdx(rowIdx);
                        }}
                        className={`transition-colors text-[11px] ${
                          isRowFocused
                            ? 'bg-blue-50/50 border-l-2 border-l-blue-600 font-medium'
                            : 'hover:bg-slate-50/60'
                        }`}
                      >
                        {/* Module Info */}
                        <td className="py-1.5 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                              <IconComponent className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <strong className="text-slate-900 block leading-tight">{mod.name}</strong>
                              <span className="text-[9px] text-slate-400 block line-clamp-1">{mod.desc}</span>
                            </div>
                          </div>
                        </td>

                        {/* View Checkbox */}
                        <td className="py-1.5 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'view')}
                            className={`w-6 h-6 rounded border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.view
                                ? 'bg-blue-600 border-blue-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-blue-400'
                            } ${
                              isRowFocused && matrixColIdx === 0 ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                            }`}
                          >
                            {perm.view && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Add Checkbox */}
                        <td className="py-1.5 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'add')}
                            className={`w-6 h-6 rounded border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.add
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-emerald-400'
                            } ${
                              isRowFocused && matrixColIdx === 1 ? 'ring-2 ring-emerald-500 ring-offset-1' : ''
                            }`}
                          >
                            {perm.add && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Edit Checkbox */}
                        <td className="py-1.5 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'edit')}
                            className={`w-6 h-6 rounded border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.edit
                                ? 'bg-amber-600 border-amber-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-amber-400'
                            } ${
                              isRowFocused && matrixColIdx === 2 ? 'ring-2 ring-amber-500 ring-offset-1' : ''
                            }`}
                          >
                            {perm.edit && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Delete Checkbox */}
                        <td className="py-1.5 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'delete')}
                            className={`w-6 h-6 rounded border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.delete
                                ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-rose-400'
                            } ${
                              isRowFocused && matrixColIdx === 3 ? 'ring-2 ring-rose-500 ring-offset-1' : ''
                            }`}
                          >
                            {perm.delete && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Access Tier Badge */}
                        <td className="py-1.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${tierBadge}`}>
                            {tierText}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Status Ribbon */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
              <span>
                Navigating module <strong>{matrixRowIdx + 1} of 15</strong> • Press <kbd className="px-1 py-0.2 bg-slate-100 rounded font-mono">Space</kbd> to toggle permission
              </span>
              <span className="font-mono text-emerald-700 font-bold">● Automatic RBAC Hash Valid</span>
            </div>
          </div>

          {/* COLUMN 3: RIGHT OPERATIONS DECK (~23% width, w-64) */}
          <div className="w-64 flex flex-col gap-2 shrink-0 overflow-y-auto">
            {/* Card 1: Role Operations */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Role Actions
              </h3>
              <div className="space-y-1.5 text-xs">
                <button
                  type="button"
                  onClick={handleSavePermissions}
                  className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-2.5 rounded-lg flex items-center justify-between shadow-xs transition-all cursor-pointer ${
                    rbacZone === 'DECK' && deckBtnIdx === 0 ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                  }`}
                  title="Save Permissions (F8)"
                >
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </div>
                  <span className="text-[10px] bg-blue-500/60 px-1 py-0.2 rounded font-mono">F8</span>
                </button>

                <button
                  type="button"
                  onClick={handleGrantAll}
                  className={`w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                    rbacZone === 'DECK' && deckBtnIdx === 1 ? 'ring-2 ring-emerald-500 ring-offset-1' : ''
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Grant Full Control</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className={`w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                    rbacZone === 'DECK' && deckBtnIdx === 2 ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Reset to Template</span>
                </button>

                <button
                  type="button"
                  onClick={handleDuplicateRole}
                  className={`w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                    rbacZone === 'DECK' && deckBtnIdx === 3 ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                  }`}
                >
                  <Copy className="w-3.5 h-3.5 text-purple-600" />
                  <span>Duplicate Role</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportMatrixCSV}
                  className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export Matrix (CSV)</span>
                </button>
              </div>
            </div>

            {/* Card 2: Security Profile Summary */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs text-xs">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Security Profile</span>
                <span className="text-[10px] text-blue-600 font-mono font-bold">{selectedRole}</span>
              </h3>
              <div className="space-y-1.5 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>Enabled Workspaces:</span>
                  <strong className="text-slate-800">
                    {HOTEL_MODULES.filter((m) => permissionsState[m.key]?.view).length} / 15
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Create/Add Clearance:</span>
                  <strong className="text-emerald-700">
                    {HOTEL_MODULES.filter((m) => permissionsState[m.key]?.add).length} Modules
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Critical Delete Access:</span>
                  <strong className="text-rose-700">
                    {HOTEL_MODULES.filter((m) => permissionsState[m.key]?.delete).length} Modules
                  </strong>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-100">
                  <span>Audit Logging:</span>
                  <strong className="text-emerald-700">Strict Enforced</strong>
                </div>
              </div>
            </div>

            {/* Card 3: Users Assigned to this Role */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs text-xs flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Assigned Personnel</span>
                  <span className="text-[10px] text-slate-400 font-mono">{usersInSelectedRole.length} Users</span>
                </h3>
                <div className="divide-y divide-slate-100 max-h-36 overflow-y-auto">
                  {usersInSelectedRole.length === 0 ? (
                    <div className="py-4 text-center text-slate-400 text-[10px]">
                      No active users assigned to this role tier
                    </div>
                  ) : (
                    usersInSelectedRole.map((u) => (
                      <div key={u.id} className="py-1 flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <img src={u.avatar} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                          <span className="font-semibold text-slate-800 truncate max-w-[120px]">{u.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">@{u.username}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCurrentView('DIRECTORY');
                  setFilterRole(selectedRole);
                }}
                className="w-full mt-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-[10px] text-center cursor-pointer transition-all"
              >
                View Staff with this Role →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * SUB-VIEW 2: STAFF DIRECTORY VIEW (DIRECTORY)
       * ===================================================================== */}
      {currentView === 'DIRECTORY' && (
        <div className="flex-1 flex flex-col min-h-0 justify-between">
          {/* Top 4 KPI Metrics Cards */}
          <div className="grid grid-cols-4 gap-2.5 mb-2 shrink-0">
            <div className="p-2.5 bg-purple-50/60 border border-purple-200 rounded-xl shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Total Staff</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-purple-950 font-mono">{kpiStats.total}</span>
                  <span className="text-[10px] font-medium text-purple-700">Employees</span>
                </div>
                <span className="text-[10px] text-purple-700/80">All registered users</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="p-2.5 bg-emerald-50/60 border border-emerald-200 rounded-xl shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Active Staff</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-emerald-950 font-mono">{kpiStats.active}</span>
                  <span className="text-[10px] font-bold text-emerald-700">({kpiStats.activePercent}%)</span>
                </div>
                <span className="text-[10px] text-emerald-700/80">Currently active & cleared</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <div className="p-2.5 bg-amber-50/60 border border-amber-200 rounded-xl shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Inactive Staff</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-amber-950 font-mono">{kpiStats.inactive}</span>
                  <span className="text-[10px] font-bold text-amber-700">({kpiStats.inactivePercent}%)</span>
                </div>
                <span className="text-[10px] text-amber-700/80">Access disabled / on leave</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <PauseCircle className="w-4 h-4" />
              </div>
            </div>

            <div className="p-2.5 bg-blue-50/60 border border-blue-200 rounded-xl shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">User Roles</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-blue-950 font-mono">{rolesData.length}</span>
                  <span className="text-[10px] font-medium text-blue-700">Configured</span>
                </div>
                <span className="text-[10px] text-blue-700/80">Different access levels</span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Compact Filter Ribbon with MoliaanSelect Engine */}
          <div className="p-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center gap-2 text-xs shrink-0">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, username, role or department... (F3)"
                className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all placeholder:text-slate-400"
              />
            </div>

            <div className="w-44 shrink-0">
              <MoliaanSelect
                value={filterDepartment}
                onChange={(v) => {
                  setFilterDepartment(v);
                  setCurrentPage(1);
                }}
                options={DEPARTMENT_OPTIONS}
                placeholder="Department"
                size="sm"
              />
            </div>

            <div className="w-36 shrink-0">
              <MoliaanSelect
                value={filterRole}
                onChange={(v) => {
                  setFilterRole(v);
                  setCurrentPage(1);
                }}
                options={ROLE_OPTIONS}
                placeholder="Role"
                size="sm"
              />
            </div>

            <div className="w-32 shrink-0">
              <MoliaanSelect
                value={filterStatus}
                onChange={(v) => {
                  setFilterStatus(v);
                  setCurrentPage(1);
                }}
                options={STATUS_OPTIONS}
                placeholder="Status"
                size="sm"
              />
            </div>

            <div className="w-36 shrink-0">
              <MoliaanSelect
                value={sortBy}
                onChange={(v) => setSortBy(v)}
                options={SORT_OPTIONS}
                placeholder="Sort By"
                size="sm"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterDepartment('ALL');
                setFilterRole('ALL');
                setFilterStatus('ALL');
                setSortBy('NAME_ASC');
                setCurrentPage(1);
                showToast('Filters reset to default');
              }}
              className="h-8 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg flex items-center justify-center transition-all shrink-0 cursor-pointer"
              title="Reset Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Main 2-Column Split (~77% Table | ~23% Operations Deck) */}
          <div className="flex-1 flex gap-2.5 min-h-0 overflow-hidden">
            {/* Table Container */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider select-none">
                    <tr>
                      <th className="py-2 px-2.5 w-8 text-center">
                        <input
                          type="checkbox"
                          checked={selectedStaffIds.length === paginatedStaff.length && paginatedStaff.length > 0}
                          onChange={() => {
                            if (selectedStaffIds.length === paginatedStaff.length) setSelectedStaffIds([]);
                            else setSelectedStaffIds(paginatedStaff.map((s) => s.id));
                          }}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </th>
                      <th className="py-2 px-2 w-7">#</th>
                      <th className="py-2 px-2 w-10 text-center">Photo</th>
                      <th className="py-2 px-2.5">Name</th>
                      <th className="py-2 px-2 w-28">Username</th>
                      <th className="py-2 px-2 w-24">Role</th>
                      <th className="py-2 px-2 w-28">Department</th>
                      <th className="py-2 px-2 w-24">Phone No.</th>
                      <th className="py-2 px-2 w-24 text-center">Status</th>
                      <th className="py-2 px-2 w-32">Last Login</th>
                      <th className="py-2 px-2.5 w-24 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {paginatedStaff.map((staff, idx) => {
                      const isHighlighted = idx === highlightedRowIdx && activeZone === 'TABLE';
                      const isSelected = selectedStaffIds.includes(staff.id);

                      let rolePillClass = 'bg-slate-100 text-slate-700 border-slate-200';
                      if (staff.role === 'Admin') rolePillClass = 'bg-rose-50 text-rose-700 border-rose-200';
                      else if (staff.role === 'Front Office') rolePillClass = 'bg-blue-50 text-blue-700 border-blue-200';
                      else if (staff.role === 'Receptionist') rolePillClass = 'bg-purple-50 text-purple-700 border-purple-200';
                      else if (staff.role === 'Restaurant') rolePillClass = 'bg-amber-50 text-amber-700 border-amber-200';
                      else if (staff.role === 'Chef') rolePillClass = 'bg-amber-50 text-amber-700 border-amber-200';
                      else if (staff.role === 'Housekeeping') rolePillClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      else if (staff.role === 'Accounts') rolePillClass = 'bg-purple-50 text-purple-700 border-purple-200';
                      else if (staff.role === 'Maintenance') rolePillClass = 'bg-slate-100 text-slate-700 border-slate-300';
                      else if (staff.role === 'Inventory') rolePillClass = 'bg-cyan-50 text-cyan-700 border-cyan-200';

                      let deptPillClass = 'bg-slate-50 text-slate-600 border-slate-200';
                      if (staff.department === 'Management') deptPillClass = 'bg-blue-50 text-blue-700 border-blue-200';
                      else if (staff.department === 'Front Desk') deptPillClass = 'bg-sky-50 text-sky-700 border-sky-200';
                      else if (staff.department === 'Restaurant') deptPillClass = 'bg-amber-50 text-amber-700 border-amber-200';
                      else if (staff.department === 'Kitchen') deptPillClass = 'bg-orange-50 text-orange-700 border-orange-200';
                      else if (staff.department === 'Housekeeping') deptPillClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      else if (staff.department === 'Accounts') deptPillClass = 'bg-purple-50 text-purple-700 border-purple-200';

                      return (
                        <tr
                          key={staff.id}
                          onClick={() => {
                            setActiveZone('TABLE');
                            setHighlightedRowIdx(idx);
                          }}
                          onDoubleClick={() => handleOpenEditModal(staff)}
                          className={`transition-colors cursor-pointer text-[11px] ${
                            isHighlighted
                              ? 'bg-blue-50/50 border-l-4 border-l-blue-600 font-medium'
                              : isSelected
                              ? 'bg-slate-50'
                              : 'hover:bg-slate-50/60'
                          }`}
                        >
                          <td className="py-1.5 px-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                setSelectedStaffIds((prev) =>
                                  prev.includes(staff.id) ? prev.filter((i) => i !== staff.id) : [...prev, staff.id]
                                );
                              }}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                          </td>
                          <td className="py-1.5 px-2 font-mono text-slate-400 font-bold">
                            {(currentPage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-1.5 px-2 text-center">
                            <img
                              src={staff.avatar}
                              alt={staff.name}
                              onError={(e) => { e.target.style.display = 'none'; }}
                              className="w-7 h-7 rounded-full object-cover border border-slate-200 shadow-2xs mx-auto"
                            />
                          </td>
                          <td className="py-1.5 px-2.5 font-bold text-slate-900 truncate">{staff.name}</td>
                          <td className="py-1.5 px-2 font-mono text-slate-600 truncate">{staff.username}</td>
                          <td className="py-1.5 px-2">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border truncate ${rolePillClass}`}>
                              {staff.role}
                            </span>
                          </td>
                          <td className="py-1.5 px-2">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border truncate ${deptPillClass}`}>
                              {staff.department}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 font-mono text-slate-700">{staff.phone}</td>
                          <td className="py-1.5 px-2 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={(e) => handleToggleStatus(staff.id, e)}
                              className="inline-flex items-center gap-1.5 cursor-pointer focus:outline-none"
                            >
                              <span className={`w-8 h-4 flex items-center rounded-full p-0.5 transition-colors ${staff.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                                <span className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform ${staff.isActive ? 'translate-x-4' : 'translate-x-0'}`} />
                              </span>
                              <span className={`text-[10px] font-bold w-12 text-left ${staff.isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                                {staff.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </button>
                          </td>
                          <td className="py-1.5 px-2 text-slate-500 text-[10px] whitespace-nowrap">{staff.lastLogin}</td>
                          <td className="py-1.5 px-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => handleOpenEditModal(staff, e)}
                                className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                                title="Edit User (Enter)"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleOpenViewModal(staff, e)}
                                className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-all"
                                title="View User Profile"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeleteStaff(staff.id, staff.name, e)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all"
                                title="Delete User"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Bottom Pagination */}
              <div className="h-9 px-3 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 shrink-0">
                <span className="text-[11px]">
                  Showing <strong className="text-slate-800">{(currentPage - 1) * pageSize + 1}</strong> to{' '}
                  <strong className="text-slate-800">{Math.min(currentPage * pageSize, filteredStaff.length)}</strong> of{' '}
                  <strong className="text-slate-800">{filteredStaff.length}</strong> entries
                </span>

                <div className="flex items-center gap-3">
                  <div className="w-36 shrink-0">
                    <MoliaanSelect
                      value={pageSize}
                      onChange={(v) => {
                        setPageSize(Number(v));
                        setCurrentPage(1);
                      }}
                      options={PAGE_SIZE_OPTIONS}
                      size="sm"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
                      className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40"
                    >
                      <ChevronsLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCurrentPage(i + 1)}
                        className={`w-6 h-6 rounded text-xs font-semibold ${
                          currentPage === i + 1 ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(totalPages)}
                      className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40"
                    >
                      <ChevronsRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Right Operations Deck */}
            <div className="w-64 flex flex-col gap-2 shrink-0 overflow-y-auto">
              {/* Card 1: Quick Actions */}
              <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  Quick Actions
                </h3>
                <div className="space-y-1.5 text-xs">
                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-600" />
                    <span>+ Add Staff / User</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentView('ROLES_MANAGEMENT')}
                    className="w-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 font-bold py-1.5 px-2.5 rounded-lg flex items-center justify-between transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-purple-600" />
                      <span>Manage Roles (RBAC)</span>
                    </div>
                    <span className="text-[10px] bg-purple-200 text-purple-800 px-1 py-0.2 rounded font-mono">RBAC</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModal('DEPARTMENTS')}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                  >
                    <Building className="w-3.5 h-3.5 text-slate-600" />
                    <span>Department Management</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModal('IMPORT')}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Import Staff (Excel)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-600" />
                    <span>Export to Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={printStaffList}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold py-1.5 px-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-600" />
                    <span>Print Staff List</span>
                  </button>
                </div>
              </div>

              {/* Card 2: Role Summary */}
              <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs text-xs">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Role Summary</span>
                  <span className="text-[10px] text-slate-400 font-mono">28 Users</span>
                </h3>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Admin
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Admin}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" /> Front Office
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts['Front Office']}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-orange-500" /> Restaurant
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Restaurant}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Kitchen
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Kitchen}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Housekeeping
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Housekeeping}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-slate-500" /> Maintenance
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Maintenance}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500" /> Inventory
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Inventory}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-xs bg-purple-500" /> Accounts
                    </span>
                    <span className="font-bold text-slate-900 font-mono">{roleCounts.Accounts}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-xs bg-slate-400" /> Other
                    </span>
                    <span className="font-bold text-slate-600 font-mono">{roleCounts.Other}</span>
                  </div>
                </div>
              </div>

              {/* Card 3: Status Summary */}
              <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs text-xs flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
                    <span>Status Summary</span>
                    <span className="text-[10px] text-emerald-600 font-bold">100% Cleared</span>
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="font-semibold text-slate-700">Active Staff</span>
                        <span className="font-mono font-bold text-emerald-700">{kpiStats.active} ({kpiStats.activePercent}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${kpiStats.activePercent}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="font-semibold text-slate-700">Inactive Staff</span>
                        <span className="font-mono font-bold text-rose-700">{kpiStats.inactive} ({kpiStats.inactivePercent}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-rose-500 h-full rounded-full transition-all" style={{ width: `${kpiStats.inactivePercent}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="font-semibold text-slate-700">New This Month</span>
                        <span className="font-mono font-bold text-blue-700">{kpiStats.newThisMonth} ({kpiStats.newPercent}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full transition-all" style={{ width: `${kpiStats.newPercent}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Security Policy: Active 2FA</span>
                  <span className="text-blue-600 font-bold">Station #1</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * BOTTOM KEYBOARD SHORTCUTS HINTS STRIP (Height: 28px)
       * --------------------------------------------------------------------- */}
      <div className="h-7 px-3 bg-white rounded-lg border border-slate-200/90 shadow-2xs mt-2 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700">Keyboard Traversal:</span>
          {currentView === 'ROLES_MANAGEMENT' ? (
            <>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">↑↓</span> Move
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">←→</span> Columns
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Space</span> Toggle Checkbox
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">F8</span> Save
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Esc</span> Back to Directory
            </>
          ) : (
            <>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">↑↓</span> Move Row
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">→</span> Sidebar
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Space</span> Toggle Status
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Enter</span> Edit
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">F2</span> Add User
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">F5</span> Print
              <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Esc</span> Reset
            </>
          )}
        </div>
        <div className="text-slate-400 font-mono">
          Moliaan Hotel ERP • Role-Based Access Control (RBAC)
        </div>
      </div>

      {/* =====================================================================
       * MODAL: ADD NEW ROLE TIER
       * ===================================================================== */}
      {activeModal === 'NEW_ROLE' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-md w-full overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base font-bold text-slate-900">Create New Role Tier</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Role Title *</label>
                  <input
                    type="text"
                    value={newRoleForm.name}
                    onChange={(e) => setNewRoleForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Night Auditor, Banquet Lead"
                    className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Color Accent</label>
                  <div className="flex items-center gap-2">
                    {['rose', 'blue', 'amber', 'emerald', 'purple', 'cyan', 'slate'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewRoleForm((p) => ({ ...p, color: c }))}
                        className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                          c === 'rose'
                            ? 'bg-rose-500'
                            : c === 'blue'
                            ? 'bg-blue-500'
                            : c === 'amber'
                            ? 'bg-amber-500'
                            : c === 'emerald'
                            ? 'bg-emerald-500'
                            : c === 'purple'
                            ? 'bg-purple-500'
                            : c === 'cyan'
                            ? 'bg-cyan-500'
                            : 'bg-slate-500'
                        } ${newRoleForm.color === c ? 'border-slate-900 scale-110 shadow-xs' : 'border-white'}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Starting Permission Template</label>
                  <MoliaanSelect
                    value={newRoleForm.template}
                    onChange={(v) => setNewRoleForm((p) => ({ ...p, template: v }))}
                    options={[
                      { value: 'Front Office', label: 'Front Office Template' },
                      { value: 'Restaurant', label: 'Restaurant / Dining Template' },
                      { value: 'Housekeeping', label: 'Housekeeping Template' },
                      { value: 'Accounts', label: 'Accounts / Billing Template' },
                      { value: 'Admin', label: 'Full Admin Template' },
                    ]}
                    size="sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Role Description</label>
                  <textarea
                    rows={2}
                    value={newRoleForm.description}
                    onChange={(e) => setNewRoleForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Describe operational responsibilities and security scope..."
                    className="w-full p-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateNewRole}
                  className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm"
                >
                  Create Role Tier
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================================================
       * MODAL 2: ADD / EDIT STAFF MODAL
       * ===================================================================== */}
      {(activeModal === 'ADD' || activeModal === 'EDIT') &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      {activeModal === 'EDIT' ? `Edit User - ${formData.name}` : 'Add New Staff / User'}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Configure employee role, assigned department, and workstation login parameters
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Login Username *</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData((p) => ({ ...p, username: e.target.value.toLowerCase() }))}
                      placeholder="rahul.sharma"
                      className="w-full h-8 px-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="9826012345"
                      className="w-full h-8 px-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Official Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                      placeholder="rahul.sharma@hotel.com"
                      className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">User Role *</label>
                    <MoliaanSelect
                      value={formData.role}
                      onChange={(v) => setFormData((p) => ({ ...p, role: v }))}
                      options={rolesData.map((r) => ({ value: r.name, label: r.name }))}
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Assigned Department *</label>
                    <MoliaanSelect
                      value={formData.department}
                      onChange={(v) => setFormData((p) => ({ ...p, department: v }))}
                      options={DEPARTMENT_OPTIONS.filter((d) => d.value !== 'ALL')}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Workstation Terminal ID</label>
                    <input
                      type="text"
                      value={formData.terminal}
                      onChange={(e) => setFormData((p) => ({ ...p, terminal: e.target.value }))}
                      placeholder="FD-STATION-01"
                      className="w-full h-8 px-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Shift Timing</label>
                    <input
                      type="text"
                      value={formData.shift}
                      onChange={(e) => setFormData((p) => ({ ...p, shift: e.target.value }))}
                      placeholder="Morning (07:00 AM - 03:30 PM)"
                      className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">Login Clearance Status</span>
                    <span className="text-[10px] text-slate-500">Allow this user to authenticate on hotel terminals</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, isActive: !p.isActive }))}
                    className="inline-flex items-center gap-2 cursor-pointer focus:outline-none"
                  >
                    <span className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${formData.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                      <span className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${formData.isActive ? 'translate-x-4' : 'translate-x-0'}`} />
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {formData.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-500">Press <strong className="text-slate-800">F8</strong> to commit • <strong className="text-slate-800">Esc</strong> to cancel</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all cursor-pointer"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveStaffForm}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{formData.id ? 'Update Profile (F8)' : 'Register Staff (F8)'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================================================
       * MODAL 3: VIEW STAFF PROFILE AUDIT CARD
       * ===================================================================== */}
      {activeModal === 'VIEW' && selectedStaff &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2.5">
                  <img src={selectedStaff.avatar} alt={selectedStaff.name} className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-2xs" />
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">{selectedStaff.name}</h2>
                    <p className="text-[11px] text-slate-500">Username: @{selectedStaff.username} • Terminal: {selectedStaff.terminal}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Role & Department</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="px-2 py-0.5 rounded font-bold text-xs bg-blue-100 text-blue-800">{selectedStaff.role}</span>
                      <span className="px-2 py-0.5 rounded font-semibold text-xs bg-slate-200 text-slate-700">{selectedStaff.department}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
                    <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-bold mt-0.5 ${selectedStaff.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                      {selectedStaff.isActive ? 'Active & Cleared' : 'Access Suspended'}
                    </span>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-1">Contact Particulars</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Phone</span>
                      <strong className="text-slate-800 font-mono">{selectedStaff.phone}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Email</span>
                      <strong className="text-slate-800">{selectedStaff.email}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Shift Timing</span>
                      <strong className="text-slate-800">{selectedStaff.shift}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Last Active Session</span>
                      <strong className="text-slate-800">{selectedStaff.lastLogin}</strong>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1 text-slate-700">
                  <span className="text-xs font-bold text-blue-900 block flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                    Workstation Permissions
                  </span>
                  <p className="text-[11px] text-blue-800">
                    Assigned RBAC role: <strong>{selectedStaff.role}</strong>. Workstation actions audited against station terminal {selectedStaff.terminal}.
                  </p>
                </div>
              </div>

              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedStaff.id)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    selectedStaff.isActive
                      ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {selectedStaff.isActive ? 'Suspend Access' : 'Activate User'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(selectedStaff)}
                    className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all"
                  >
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all"
                  >
                    Close (Esc)
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================================================
       * MODAL 4: DEPARTMENT MANAGEMENT POPUP
       * ===================================================================== */}
      {activeModal === 'DEPARTMENTS' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base font-bold text-slate-900">Hotel Department Roster</h2>
                </div>
                <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-2.5">
                {[
                  { name: 'Management', head: 'Anil Verma (GM)', staff: staffList.filter((s) => s.department === 'Management').length },
                  { name: 'Front Desk', head: 'Rahul Sharma', staff: staffList.filter((s) => s.department === 'Front Desk').length },
                  { name: 'Restaurant', head: 'Deepak Rawat', staff: staffList.filter((s) => s.department === 'Restaurant').length },
                  { name: 'Kitchen', head: 'Chef Sanjeev Roy', staff: staffList.filter((s) => s.department === 'Kitchen').length },
                  { name: 'Housekeeping', head: 'Pooja Rathore', staff: staffList.filter((s) => s.department === 'Housekeeping').length },
                  { name: 'Accounts & Finance', head: 'Rohan Gupta', staff: staffList.filter((s) => s.department === 'Accounts').length },
                  { name: 'Engineering & Maintenance', head: 'Sunil Verma', staff: staffList.filter((s) => s.department === 'Maintenance').length },
                  { name: 'Store & Inventory', head: 'Karan Mehta', staff: staffList.filter((s) => s.department === 'Store').length },
                ].map((d, i) => (
                  <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                    <div>
                      <strong className="text-slate-900 text-xs">{d.name}</strong>
                      <span className="text-[10px] text-slate-500 block">Lead: {d.head}</span>
                    </div>
                    <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                      {d.staff} Members
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end shrink-0">
                <button type="button" onClick={() => setActiveModal(null)} className="h-9 px-4 rounded-xl bg-slate-900 text-white font-semibold text-xs">
                  Close (Esc)
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================================================
       * MODAL 5: IMPORT STAFF (EXCEL)
       * ===================================================================== */}
      {activeModal === 'IMPORT' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-lg w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-base font-bold text-slate-900">Import Staff Roster (Excel / CSV)</h2>
                </div>
                <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="p-6 border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/30 rounded-2xl text-center cursor-pointer transition-all">
                  <UploadCloud className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                  <p className="font-bold text-slate-800 text-xs">Drag and drop staff spreadsheet (.xlsx, .csv)</p>
                  <p className="text-[10px] text-slate-400 mt-1">Columns: Name, Username, Email, Phone, Role, Department</p>
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-500">
                  <span>Need a formatted file?</span>
                  <button type="button" onClick={handleExportCSV} className="text-blue-600 font-bold hover:underline">
                    Download Sample Template
                  </button>
                </div>
              </div>

              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <button type="button" onClick={() => setActiveModal(null)} className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    showToast('Sample employee batch simulated & ingested!');
                  }}
                  className="h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                >
                  Upload & Verify Batch
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
