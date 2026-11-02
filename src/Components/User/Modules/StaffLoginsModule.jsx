import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Check,
  CheckCircle2,
  Plus,
  Trash2,
  Edit,
  Copy,
  Download,
  UploadCloud,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Search,
  Printer,
  X,
  FileSpreadsheet,
  SlidersHorizontal,
  Clock,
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
  Settings,
  Calendar,
  CalendarCheck2,
  UserPlus,
  UserCheck,
  MoreVertical,
  ArrowRight,
  Eye,
  FileText,
  AlertTriangle,
  History,
  Phone,
  Key,
  ArrowLeft,
  CheckCheck,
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
 * 5 STANDARD OPERATIONAL ROLES
 * ========================================================================= */
const INITIAL_ROLES = [
  {
    id: 1,
    name: 'Admin',
    color: 'rose',
    description: 'Full system administrator. Unrestricted access to all modules and configurations.',
    users: 2,
    status: 'Active',
    secId: 'SEC-01'
  },
  {
    id: 2,
    name: 'Front Office',
    color: 'blue',
    description: 'Front desk operations, reservations, check-in/check-out and guest dossiers.',
    users: 5,
    status: 'Active',
    secId: 'SEC-02'
  },
  {
    id: 3,
    name: 'Restaurant POS',
    color: 'amber',
    description: 'POS table billing, guest meal tickets and steward order dispatch.',
    users: 4,
    status: 'Active',
    secId: 'SEC-03'
  },
  {
    id: 4,
    name: 'Kitchen',
    color: 'orange',
    description: 'Kitchen Order Tickets (KOT), prep pipeline and live display (KDS).',
    users: 3,
    status: 'Active',
    secId: 'SEC-04'
  },
  {
    id: 5,
    name: 'Housekeeping',
    color: 'emerald',
    description: 'Room cleaning assignments, housekeeping status and linen stock.',
    users: 4,
    status: 'Active',
    secId: 'SEC-05'
  },
];

/* =========================================================================
 * DEFAULT RBAC MATRICES FOR ALL 5 ROLES
 * ========================================================================= */
const DEFAULT_RBAC_PERMISSIONS = {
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
    Maintenance: { view: true, add: true, edit: false, delete: false },
    Payments: { view: true, add: true, edit: false, delete: false },
    Expenses: { view: false, add: false, edit: false, delete: false },
    Reports: { view: true, add: false, edit: false, delete: false },
    Settings: { view: false, add: false, edit: false, delete: false },
  },
  'Restaurant POS': {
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
};

/* =========================================================================
 * 18 REAL MOCK STAFF MEMBERS LINKED TO THE 5 ROLES
 * ========================================================================= */
const INITIAL_STAFF_MEMBERS = [
  // Admin (2 users)
  {
    id: 1,
    name: 'Amit Gupta',
    username: 'amit.gupta',
    email: 'amit.gupta@moliaanhotel.com',
    role: 'Admin',
    department: 'Management',
    phone: '+91 97558 99499',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    shift: 'General (09:00 - 18:00)',
    terminal: 'ADMIN-DESK-01'
  },
  {
    id: 2,
    name: 'Rajesh Singhania',
    username: 'rajesh.singhania',
    email: 'rajesh.singhania@moliaanhotel.com',
    role: 'Admin',
    department: 'Management',
    phone: '+91 98260 99881',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    shift: 'Executive Shift',
    terminal: 'ADMIN-DESK-02'
  },

  // Front Office (5 users)
  {
    id: 3,
    name: 'Rahul Sharma',
    username: 'rahul.sharma',
    email: 'rahul.sharma@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '+91 98260 12345',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
    shift: 'Morning (07:00 - 15:30)',
    terminal: 'FD-STATION-01'
  },
  {
    id: 4,
    name: 'Pooja Jain',
    username: 'pooja.jain',
    email: 'pooja.jain@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '+91 93045 12345',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
    shift: 'Evening (15:00 - 23:30)',
    terminal: 'FD-STATION-02'
  },
  {
    id: 5,
    name: 'Priya Mehra',
    username: 'priya.mehra',
    email: 'priya.mehra@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '+91 94250 88214',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces',
    shift: 'Morning (07:00 - 15:30)',
    terminal: 'FD-STATION-03'
  },
  {
    id: 6,
    name: 'Arjun Nair',
    username: 'arjun.nair',
    email: 'arjun.nair@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '+91 98765 43210',
    isActive: true,
    isOnDuty: false,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=faces',
    shift: 'Night (23:00 - 07:30)',
    terminal: 'FD-STATION-01'
  },
  {
    id: 7,
    name: 'Kavita Sen',
    username: 'kavita.sen',
    email: 'kavita.sen@moliaanhotel.com',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '+91 97112 33445',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=faces',
    shift: 'General (10:00 - 18:30)',
    terminal: 'FD-STATION-02'
  },

  // Restaurant POS (4 users)
  {
    id: 8,
    name: 'Neha Gupta',
    username: 'neha.gupta',
    email: 'neha.gupta@moliaanhotel.com',
    role: 'Restaurant POS',
    department: 'Restaurant',
    phone: '+91 91023 45678',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces',
    shift: 'Dining Lunch (11:00 - 19:30)',
    terminal: 'POS-TABLE-01'
  },
  {
    id: 9,
    name: 'Rohit Joshi',
    username: 'rohit.joshi',
    email: 'rohit.joshi@moliaanhotel.com',
    role: 'Restaurant POS',
    department: 'Restaurant',
    phone: '+91 98114 77221',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=faces',
    shift: 'Dinner Shift (17:00 - 01:00)',
    terminal: 'POS-BAR-01'
  },
  {
    id: 10,
    name: 'Sunil Kapoor',
    username: 'sunil.kapoor',
    email: 'sunil.kapoor@moliaanhotel.com',
    role: 'Restaurant POS',
    department: 'Restaurant',
    phone: '+91 99231 44556',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=faces',
    shift: 'Breakfast Shift (06:30 - 15:00)',
    terminal: 'POS-TABLE-02'
  },
  {
    id: 11,
    name: 'Anita Roy',
    username: 'anita.roy',
    email: 'anita.roy@moliaanhotel.com',
    role: 'Restaurant POS',
    department: 'Restaurant',
    phone: '+91 98334 55667',
    isActive: true,
    isOnDuty: false,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=100&h=100&fit=crop&crop=faces',
    shift: 'Dinner Shift (18:00 - 02:00)',
    terminal: 'POS-TABLE-03'
  },

  // Kitchen (3 users)
  {
    id: 12,
    name: 'Suresh Verma',
    username: 'suresh.verma',
    email: 'suresh.verma@moliaanhotel.com',
    role: 'Kitchen',
    department: 'Kitchen',
    phone: '+91 98930 11223',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=faces',
    shift: 'Head Chef (08:00 - 17:00)',
    terminal: 'KDS-MAIN-01'
  },
  {
    id: 13,
    name: 'Manoj Kumar',
    username: 'manoj.kumar',
    email: 'manoj.kumar@moliaanhotel.com',
    role: 'Kitchen',
    department: 'Kitchen',
    phone: '+91 97551 22334',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces',
    shift: 'Line Cook (12:00 - 21:00)',
    terminal: 'KDS-PANTRY-01'
  },
  {
    id: 14,
    name: 'Ramesh Patel',
    username: 'ramesh.patel',
    email: 'ramesh.patel@moliaanhotel.com',
    role: 'Kitchen',
    department: 'Kitchen',
    phone: '+91 98223 66778',
    isActive: true,
    isOnDuty: false,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=100&h=100&fit=crop&crop=faces',
    shift: 'Pastry & Prep (06:00 - 15:00)',
    terminal: 'KDS-BAKERY-01'
  },

  // Housekeeping (4 users)
  {
    id: 15,
    name: 'Sunita Rao',
    username: 'sunita.rao',
    email: 'sunita.rao@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '+91 98450 11229',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces',
    shift: 'Morning (07:30 - 16:00)',
    terminal: 'HK-DESK-01'
  },
  {
    id: 16,
    name: 'Mohan Lal',
    username: 'mohan.lal',
    email: 'mohan.lal@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '+91 98711 22334',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop&crop=faces',
    shift: 'Day Shift (08:00 - 16:30)',
    terminal: 'HK-MOBILE-01'
  },
  {
    id: 17,
    name: 'Geeta Devi',
    username: 'geeta.devi',
    email: 'geeta.devi@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '+91 97120 44556',
    isActive: true,
    isOnDuty: true,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1534751516642-a171edd270f9?w=100&h=100&fit=crop&crop=faces',
    shift: 'Evening (14:00 - 22:30)',
    terminal: 'HK-MOBILE-02'
  },
  {
    id: 18,
    name: 'Deepak Yadav',
    username: 'deepak.yadav',
    email: 'deepak.yadav@moliaanhotel.com',
    role: 'Housekeeping',
    department: 'Housekeeping',
    phone: '+91 99881 22334',
    isActive: true,
    isOnDuty: false,
    pin: '2468',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '9845-2210-9981',
    permissions: { allowDiscounts: true, allowVoidKOT: false, allowCashClose: true, allowPriceOverride: false, allowViewReports: true, allowInventoryAdjust: false, allowFolioSettle: true },
    avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=100&h=100&fit=crop&crop=faces',
    shift: 'Night Linen (22:00 - 06:30)',
    terminal: 'HK-LINEN-01'
  },
];

/* =========================================================================
 * RECENT AUDIT LOG MOCK DATA
 * ========================================================================= */
const INITIAL_AUDIT_LOGS = [
  { id: 1, user: 'Amit Gupta', action: 'Granted Full Control', role: 'Admin', time: '10 mins ago', date: '28 Oct 2026 16:30' },
  { id: 2, user: 'Amit Gupta', action: 'Updated Front Office Payments read access', role: 'Front Office', time: '1 hour ago', date: '28 Oct 2026 15:40' },
  { id: 3, user: 'Rajesh Singhania', action: 'Revoked delete permissions on Housekeeping', role: 'Housekeeping', time: '3 hours ago', date: '28 Oct 2026 13:15' },
  { id: 4, user: 'Amit Gupta', action: 'Applied Manager Template', role: 'Restaurant POS', time: 'Yesterday', date: '27 Oct 2026 11:20' },
  { id: 5, user: 'System Service', action: 'Enforced Zero Trust Security Hash Sync', role: 'All Roles', time: '2 days ago', date: '26 Oct 2026 09:00' },
];

/* =========================================================================
 * HELPER: Web Audio API Synth Chime
 * ========================================================================= */
const playSuccessChime = () => {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  } catch (e) {
    // Graceful fallback for environments with blocked audio autoplay
  }
};

/* =========================================================================
 * MAIN COMPONENT: StaffRolesModule
 * ========================================================================= */

/* =========================================================================
 * MOBILE SELECT OPTIONS CONSTANTS (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const DEPT_SELECT_OPTIONS = [
  { value: 'Front Desk', label: 'Front Desk' },
  { value: 'Kitchen/F&B', label: 'Kitchen & F&B' },
  { value: 'Housekeeping', label: 'Housekeeping' },
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Accounts', label: 'Accounts & Management' },
];

const SHIFT_SELECT_OPTIONS = [
  { value: 'Morning (07:00 - 15:30)', label: 'Morning (07:00 - 15:30)' },
  { value: 'Evening (15:00 - 23:30)', label: 'Evening (15:00 - 23:30)' },
  { value: 'Night (23:00 - 07:30)', label: 'Night (23:00 - 07:30)' },
  { value: 'General (09:00 - 18:00)', label: 'General (09:00 - 18:00)' },
];

const ROLE_SELECT_OPTIONS = [
  { value: 'Owner/Manager', label: 'Owner / Manager' },
  { value: 'Front Office', label: 'Receptionist / Front Desk' },
  { value: 'Cashier', label: 'Cashier' },
  { value: 'Restaurant POS', label: 'Waiter / Dining Server' },
  { value: 'Kitchen', label: 'Chef / Kitchen Cook' },
  { value: 'Housekeeping', label: 'Housekeeper' },
  { value: 'Maintenance', label: 'Technician' },
];

const GOVT_ID_SELECT_OPTIONS = [
  { value: 'Aadhaar Card', label: 'Aadhaar Card' },
  { value: 'PAN Card', label: 'PAN Card' },
  { value: 'Driving License', label: 'Driving License' },
  { value: 'Voter ID', label: 'Voter ID' },
  { value: 'Passport', label: 'Passport' },
];

const TERMINAL_SELECT_OPTIONS = [
  { value: 'FD-STATION-01', label: 'Front Desk Primary (FD-STATION-01)' },
  { value: 'FD-STATION-02', label: 'Front Desk Secondary (FD-STATION-02)' },
  { value: 'POS-TABLE-01', label: 'Restaurant Main POS (POS-TABLE-01)' },
  { value: 'POS-BAR-01', label: 'Bar & Lounge POS (POS-BAR-01)' },
  { value: 'KDS-MAIN-01', label: 'Kitchen Display KDS (KDS-MAIN-01)' },
  { value: 'HK-MOBILE-01', label: 'Housekeeping Handheld (HK-MOBILE-01)' },
  { value: 'ADMIN-DESK-01', label: 'General Manager Desk (ADMIN-DESK-01)' },
];

export default function StaffLoginsModule() {
  const navigate = useNavigate();
  const location = useLocation();

  // Mode Switcher: 'ROLES' vs 'DIRECTORY'
  const [activeTab, setActiveTab] = useState('ROLES');

  // Roles Catalog State
  const [rolesData, setRolesData] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_roles_data');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return INITIAL_ROLES;
  });

  // Active Role Name
  const [selectedRole, setSelectedRole] = useState('Front Office');

  // All Roles Permissions Registry
  const [allRolesPermissions, setAllRolesPermissions] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_rbac_roles');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return DEFAULT_RBAC_PERMISSIONS;
  });

  // Working copy of permissions for currently selected role
  const [workingPermissions, setWorkingPermissions] = useState(() => {
    const roleKey = 'Front Office';
    const existing = allRolesPermissions[roleKey] || DEFAULT_RBAC_PERMISSIONS[roleKey] || DEFAULT_RBAC_PERMISSIONS.Admin;
    return JSON.parse(JSON.stringify(existing));
  });

  // Track if current role's working copy differs from stored copy
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Staff members data
  const [staffMembers, setStaffMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_staff_members');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return INITIAL_STAFF_MEMBERS;
  });

  // Spatial Navigation Zones & Indices
  const [activeZone, setActiveZone] = useState('MATRIX'); // 'ROLES' | 'MATRIX' | 'DECK'
  const [activeRoleIdx, setActiveRoleIdx] = useState(1); // Front Office is index 1
  const [matrixRowIdx, setMatrixRowIdx] = useState(1); // Front Desk row is index 1
  const [matrixColIdx, setMatrixColIdx] = useState(0); // 0: View, 1: Add, 2: Edit, 3: Delete

  // Dropdown States
  const [isMoreHeaderOpen, setIsMoreHeaderOpen] = useState(false);
  const [isMoreRoleOpen, setIsMoreRoleOpen] = useState(false);

  // Modals: 'ADD_ROLE' | 'ASSIGN_STAFF' | 'AUDIT_LOGS' | 'IMPORT_CSV' | 'ADD_STAFF' | null
  const [activeModal, setActiveModal] = useState(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState('');
  const toastTimeoutRef = useRef(null);

  const showToast = useCallback((msg) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3200);
  }, []);

  // Mobile Staff Management State (< 1024px)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Mobile Bottom Sheets
  const [isAddStaffSheetOpen, setIsAddStaffSheetOpen] = useState(false);
  const [isPermissionsSheetOpen, setIsPermissionsSheetOpen] = useState(false);
  const [isResetPinOpen, setIsResetPinOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  // Forms
  const [addStaffForm, setAddStaffForm] = useState({
    name: '',
    phone: '',
    govtIdType: 'Aadhaar Card',
    govtIdNumber: '',
    department: 'Front Desk',
    role: 'Front Desk Associate',
    shift: 'Morning Shift (07:00 AM - 03:00 PM)',
    pin: '',
  });

  const [resetPinForm, setResetPinForm] = useState({
    newPin: '',
    confirmPin: '',
    terminal: 'FD-STATION-01',
  });

  // Mobile Metrics
  const onDutyCount = useMemo(() => {
    return staffMembers.filter((m) => m.isOnDuty).length;
  }, [staffMembers]);

  const totalEnrolled = useMemo(() => {
    return staffMembers.length;
  }, [staffMembers]);

  const offDutyCount = useMemo(() => {
    return Math.max(0, totalEnrolled - onDutyCount);
  }, [totalEnrolled, onDutyCount]);

  // Mobile Filtered Staff Feed
  const filteredStaff = useMemo(() => {
    return staffMembers.filter((m) => {
      const q = (searchQuery || '').trim().toLowerCase();
      const matchesSearch =
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q) ||
        m.role?.toLowerCase().includes(q) ||
        m.department?.toLowerCase().includes(q);

      const matchesDept =
        selectedDept === 'All' ||
        m.department === selectedDept ||
        (selectedDept === 'Kitchen/F&B' &&
          (m.department === 'Kitchen' || m.department === 'F&B' || m.department === 'Restaurant'));

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ON_DUTY' && m.isOnDuty) ||
        (statusFilter === 'OFF_DUTY' && !m.isOnDuty);

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [staffMembers, searchQuery, selectedDept, statusFilter]);

  // Mobile Action Handlers
  const handleToggleAttendance = useCallback((memberId) => {
    setStaffMembers((prev) => {
      const updated = prev.map((m) => {
        if (m.id === memberId) {
          const nextDuty = !m.isOnDuty;
          showToast(`${m.name} clocked ${nextDuty ? 'IN' : 'OUT'} successfully.`);
          return { ...m, isOnDuty: nextDuty };
        }
        return m;
      });
      try {
        localStorage.setItem('moliaan_staff_members', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, [showToast]);

  const handleSaveMobileNewStaff = (e) => {
    e.preventDefault();
    if (!addStaffForm.name || !addStaffForm.phone || !addStaffForm.pin) {
      showToast('Please fill all mandatory fields.');
      return;
    }
    const newMember = {
      id: Date.now(),
      name: addStaffForm.name,
      username: addStaffForm.name.toLowerCase().replace(/\s+/g, '.'),
      email: `${addStaffForm.name.toLowerCase().replace(/\s+/g, '.')}@moliaanhotel.com`,
      phone: addStaffForm.phone,
      department: addStaffForm.department,
      role: addStaffForm.role,
      shift: addStaffForm.shift,
      terminal: 'FD-STATION-01',
      isActive: true,
      isOnDuty: true,
      pin: addStaffForm.pin,
      govtIdType: addStaffForm.govtIdType,
      govtIdNumber: addStaffForm.govtIdNumber,
      lastLogin: 'Just now',
      permissions: {
        allowDiscounts: false,
        allowVoidKOT: false,
        allowCashClose: false,
        allowPriceOverride: false,
        allowViewReports: false,
        allowInventoryAdjust: false,
        allowFolioSettle: false,
      },
    };
    setStaffMembers((prev) => {
      const updated = [newMember, ...prev];
      try {
        localStorage.setItem('moliaan_staff_members', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    setIsAddStaffSheetOpen(false);
    setAddStaffForm({
      name: '',
      phone: '',
      govtIdType: 'Aadhaar Card',
      govtIdNumber: '',
      department: 'Front Desk',
      role: 'Front Desk Associate',
      shift: 'Morning Shift (07:00 AM - 03:00 PM)',
      pin: '',
    });
    showToast(`Staff ${newMember.name} enrolled with active PIN.`);
  };

  const handleSaveMemberPermissions = (memberId, permissions) => {
    setStaffMembers((prev) => {
      const updated = prev.map((m) => (m.id === memberId ? { ...m, permissions } : m));
      try {
        localStorage.setItem('moliaan_staff_members', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
    setIsPermissionsSheetOpen(false);
    showToast('Module permissions updated successfully.');
  };

  const handleResetPinSubmit = (e) => {
    e.preventDefault();
    if (resetPinForm.newPin.length !== 4) {
      showToast('PIN must be exactly 4 digits.');
      return;
    }
    if (resetPinForm.newPin !== resetPinForm.confirmPin) {
      showToast('PINs do not match. Please re-enter.');
      return;
    }
    if (selectedMember) {
      setStaffMembers((prev) => {
        const updated = prev.map((m) =>
          m.id === selectedMember.id ? { ...m, pin: resetPinForm.newPin, terminal: resetPinForm.terminal } : m
        );
        try {
          localStorage.setItem('moliaan_staff_members', JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
      showToast(`PIN & Terminal reset for ${selectedMember.name}.`);
      setIsResetPinOpen(false);
    }
  };

  // Sync selectedRole permissions when changing roles
  const handleSelectRole = useCallback((roleName) => {
    setSelectedRole(roleName);
    const existing = allRolesPermissions[roleName] || DEFAULT_RBAC_PERMISSIONS[roleName] || DEFAULT_RBAC_PERMISSIONS['Front Office'];
    setWorkingPermissions(JSON.parse(JSON.stringify(existing)));
    setHasUnsavedChanges(false);
    showToast(`Loaded RBAC security matrix for ${roleName}`);
  }, [allRolesPermissions, showToast]);

  // When activeRoleIdx changes via keyboard
  useEffect(() => {
    if (rolesData[activeRoleIdx]) {
      handleSelectRole(rolesData[activeRoleIdx].name);
    }
  }, [activeRoleIdx, rolesData, handleSelectRole]);

  // Personnel assigned to active role
  const assignedPersonnel = useMemo(() => {
    return staffMembers.filter((staff) => staff.role === selectedRole);
  }, [staffMembers, selectedRole]);

  // Security profile metrics calculation
  const securityProfile = useMemo(() => {
    const totalModules = HOTEL_MODULES.length;
    let viewCount = 0;
    let addCount = 0;
    let editCount = 0;
    let deleteCount = 0;

    HOTEL_MODULES.forEach((mod) => {
      const p = workingPermissions[mod.key];
      if (p?.view) viewCount++;
      if (p?.add) addCount++;
      if (p?.edit) editCount++;
      if (p?.delete) deleteCount++;
    });

    let clearance = {
      level: 'Level 2: Standard Staff',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
    };

    if (deleteCount >= 10 || (viewCount === totalModules && addCount === totalModules && editCount === totalModules)) {
      clearance = {
        level: 'Level 4: Super Admin',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 font-bold'
      };
    } else if (viewCount >= 8) {
      clearance = {
        level: 'Level 3: Elevated Operational',
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200 font-bold'
      };
    } else if (viewCount <= 3) {
      clearance = {
        level: 'Level 1: Restricted Access',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200'
      };
    }

    return {
      viewCount,
      addCount,
      editCount,
      deleteCount,
      clearance
    };
  }, [workingPermissions]);

  /* =========================================================================
   * PERMISSION TOGGLING & QUICK TEMPLATES
   * ========================================================================= */
  const handleTogglePermission = useCallback((moduleKey, actionKey) => {
    setWorkingPermissions((prev) => {
      const currentMod = prev[moduleKey] || { view: false, add: false, edit: false, delete: false };
      const nextVal = !currentMod[actionKey];

      // Auto-logic: If turning on add/edit/delete, view must be on
      let updatedMod = { ...currentMod, [actionKey]: nextVal };
      if (actionKey !== 'view' && nextVal === true) {
        updatedMod.view = true;
      }
      // If turning off view, auto turn off add/edit/delete
      if (actionKey === 'view' && nextVal === false) {
        updatedMod.add = false;
        updatedMod.edit = false;
        updatedMod.delete = false;
      }

      const updated = {
        ...prev,
        [moduleKey]: updatedMod
      };
      setHasUnsavedChanges(true);
      return updated;
    });
  }, []);

  // Quick Action: Grant All
  const handleGrantAll = useCallback(() => {
    const granted = {};
    HOTEL_MODULES.forEach((mod) => {
      granted[mod.key] = { view: true, add: true, edit: true, delete: true };
    });
    setWorkingPermissions(granted);
    setHasUnsavedChanges(true);
    showToast(`Granted Full Control on all 15 workspaces for ${selectedRole}`);
  }, [selectedRole, showToast]);

  // Quick Action: Revoke All
  const handleRevokeAll = useCallback(() => {
    const revoked = {};
    HOTEL_MODULES.forEach((mod) => {
      revoked[mod.key] = { view: false, add: false, edit: false, delete: false };
    });
    setWorkingPermissions(revoked);
    setHasUnsavedChanges(true);
    showToast(`Revoked all access for ${selectedRole}`);
  }, [selectedRole, showToast]);

  // Quick Action: View Only Template
  const handleViewOnlyTemplate = useCallback(() => {
    const viewOnly = {};
    HOTEL_MODULES.forEach((mod) => {
      viewOnly[mod.key] = { view: true, add: false, edit: false, delete: false };
    });
    setWorkingPermissions(viewOnly);
    setHasUnsavedChanges(true);
    showToast(`Applied View-Only Template to ${selectedRole}`);
  }, [selectedRole, showToast]);

  // Quick Action: Manager Template
  const handleManagerTemplate = useCallback(() => {
    const manager = {};
    HOTEL_MODULES.forEach((mod) => {
      manager[mod.key] = { view: true, add: true, edit: true, delete: false };
    });
    setWorkingPermissions(manager);
    setHasUnsavedChanges(true);
    showToast(`Applied Manager (Read & Write) Template to ${selectedRole}`);
  }, [selectedRole, showToast]);

  // Save Permissions to State & LocalStorage (F8)
  const handleSavePermissions = useCallback(() => {
    const updated = {
      ...allRolesPermissions,
      [selectedRole]: workingPermissions
    };

    setAllRolesPermissions(updated);
    setHasUnsavedChanges(false);

    try {
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(updated));
    } catch (e) {
      // storage error handled
    }

    // Audio chime feedback
    playSuccessChime();

    // Custom window event dispatch
    window.dispatchEvent(
      new CustomEvent('moliaan-rbac-updated', {
        detail: { role: selectedRole, timestamp: Date.now() }
      })
    );

    showToast(`RBAC Matrix saved successfully for ${selectedRole}`);
  }, [allRolesPermissions, selectedRole, workingPermissions, showToast]);

  // Reset to default template
  const handleResetToDefaultTemplate = useCallback(() => {
    const defaultPerm = DEFAULT_RBAC_PERMISSIONS[selectedRole] || DEFAULT_RBAC_PERMISSIONS['Front Office'];
    setWorkingPermissions(JSON.parse(JSON.stringify(defaultPerm)));
    setHasUnsavedChanges(true);
    setIsMoreRoleOpen(false);
    showToast(`Reset ${selectedRole} permissions to default factory template`);
  }, [selectedRole, showToast]);

  // Duplicate active role
  const handleDuplicateRole = useCallback(() => {
    const newName = `${selectedRole} (Copy)`;
    const newRole = {
      id: Date.now(),
      name: newName,
      color: 'cyan',
      description: `Cloned permissions profile from ${selectedRole}`,
      users: 0,
      status: 'Active',
      secId: `SEC-0${rolesData.length + 1}`
    };

    const nextRoles = [...rolesData, newRole];
    setRolesData(nextRoles);

    const nextPerms = {
      ...allRolesPermissions,
      [newName]: JSON.parse(JSON.stringify(workingPermissions))
    };
    setAllRolesPermissions(nextPerms);

    try {
      localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(nextPerms));
    } catch (e) {
      // ignore
    }

    setIsMoreRoleOpen(false);
    setSelectedRole(newName);
    setActiveRoleIdx(nextRoles.length - 1);
    showToast(`Duplicated role created: ${newName}`);
  }, [selectedRole, rolesData, workingPermissions, allRolesPermissions, showToast]);

  // Delete active role
  const handleDeleteRole = useCallback(() => {
    if (rolesData.length <= 1) {
      showToast('Cannot delete the last remaining system role');
      return;
    }
    if (selectedRole === 'Admin') {
      showToast('System Admin role is protected and cannot be deleted');
      return;
    }

    const nextRoles = rolesData.filter((r) => r.name !== selectedRole);
    setRolesData(nextRoles);

    const nextPerms = { ...allRolesPermissions };
    delete nextPerms[selectedRole];
    setAllRolesPermissions(nextPerms);

    try {
      localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(nextPerms));
    } catch (e) {
      // ignore
    }

    setIsMoreRoleOpen(false);
    const fallbackRole = nextRoles[0].name;
    setSelectedRole(fallbackRole);
    setActiveRoleIdx(0);
    showToast(`Role deleted: ${selectedRole}`);
  }, [rolesData, selectedRole, allRolesPermissions, showToast]);

  // Export Matrix to CSV
  const handleExportCSV = useCallback(() => {
    const headers = ['Hotel Workspace', 'View (Read)', 'Add (Create)', 'Edit (Update)', 'Delete (Remove)', 'Access Level'];
    const rows = HOTEL_MODULES.map((m) => {
      const p = workingPermissions[m.key] || { view: false, add: false, edit: false, delete: false };
      let access = 'No Access';
      if (p.view && p.add && p.edit && p.delete) access = 'Full Control';
      else if (p.view && (p.add || p.edit) && !p.delete) access = 'Read & Write';
      else if (p.view) access = 'View Only';

      return [
        `"${m.name}"`,
        p.view ? 'YES' : 'NO',
        p.add ? 'YES' : 'NO',
        p.edit ? 'YES' : 'NO',
        p.delete ? 'YES' : 'NO',
        `"${access}"`
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Moliaan_RBAC_${selectedRole.replace(/\s+/g, '_')}_Matrix.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setIsMoreHeaderOpen(false);
    showToast(`Exported RBAC security matrix for ${selectedRole}`);
  }, [workingPermissions, selectedRole, showToast]);

  /* =========================================================================
   * KEYBOARD HOTKEYS & SHORTCUT LISTENER
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in text inputs
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea') {
        if (e.key === 'Escape') {
          e.target.blur();
          setActiveModal(null);
          setIsMoreHeaderOpen(false);
          setIsMoreRoleOpen(false);
        }
        return;
      }

      // Escape: Close modals / dropdowns
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveModal(null);
        setIsMoreHeaderOpen(false);
        setIsMoreRoleOpen(false);
        return;
      }

      // Alt + N: Open Add Role modal
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        setActiveModal('ADD_ROLE');
        return;
      }

      // Ctrl + A: Grant All permissions
      if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        handleGrantAll();
        return;
      }

      // Ctrl + R: Revoke All permissions
      if (e.ctrlKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleRevokeAll();
        return;
      }

      // F8: Save Permissions
      if (e.key === 'F8') {
        e.preventDefault();
        handleSavePermissions();
        return;
      }

      // Space: Toggle current focused matrix checkbox
      if (e.key === ' ' || e.code === 'Space') {
        if (activeZone === 'MATRIX') {
          e.preventDefault();
          const targetModule = HOTEL_MODULES[matrixRowIdx];
          if (targetModule) {
            const colActions = ['view', 'add', 'edit', 'delete'];
            const targetAction = colActions[matrixColIdx];
            handleTogglePermission(targetModule.key, targetAction);
          }
        }
        return;
      }

      // Arrow Keys Navigation
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();

        if (activeZone === 'ROLES') {
          if (e.key === 'ArrowUp') {
            setActiveRoleIdx((prev) => (prev > 0 ? prev - 1 : rolesData.length - 1));
          } else if (e.key === 'ArrowDown') {
            setActiveRoleIdx((prev) => (prev < rolesData.length - 1 ? prev + 1 : 0));
          } else if (e.key === 'ArrowRight') {
            setActiveZone('MATRIX');
          }
        } else if (activeZone === 'MATRIX') {
          if (e.key === 'ArrowUp') {
            setMatrixRowIdx((prev) => (prev > 0 ? prev - 1 : HOTEL_MODULES.length - 1));
          } else if (e.key === 'ArrowDown') {
            setMatrixRowIdx((prev) => (prev < HOTEL_MODULES.length - 1 ? prev + 1 : 0));
          } else if (e.key === 'ArrowLeft') {
            if (matrixColIdx > 0) {
              setMatrixColIdx((prev) => prev - 1);
            } else {
              setActiveZone('ROLES');
            }
          } else if (e.key === 'ArrowRight') {
            if (matrixColIdx < 3) {
              setMatrixColIdx((prev) => prev + 1);
            } else {
              setActiveZone('DECK');
            }
          }
        } else if (activeZone === 'DECK') {
          if (e.key === 'ArrowLeft') {
            setActiveZone('MATRIX');
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeZone,
    activeRoleIdx,
    matrixRowIdx,
    matrixColIdx,
    rolesData,
    handleGrantAll,
    handleRevokeAll,
    handleSavePermissions,
    handleTogglePermission
  ]);

  /* =========================================================================
   * FORM STATES FOR ADD ROLE MODAL (STRICT MOLIAANSELECT ONLY)
   * ========================================================================= */
  const [newRoleForm, setNewRoleForm] = useState({
    name: '',
    department: 'Front Desk',
    template: 'Front Office',
    color: 'blue',
    description: ''
  });

  const handleCreateNewRoleSubmit = (e) => {
    e.preventDefault();
    if (!newRoleForm.name.trim()) {
      showToast('Please provide a valid Role Name');
      return;
    }

    const templateSource = DEFAULT_RBAC_PERMISSIONS[newRoleForm.template] || DEFAULT_RBAC_PERMISSIONS['Front Office'];
    const clonedPerms = JSON.parse(JSON.stringify(templateSource));

    const newRole = {
      id: Date.now(),
      name: newRoleForm.name.trim(),
      color: newRoleForm.color,
      description: newRoleForm.description.trim() || `Custom role under ${newRoleForm.department} department`,
      users: 0,
      status: 'Active',
      secId: `SEC-0${rolesData.length + 1}`
    };

    const nextRoles = [...rolesData, newRole];
    setRolesData(nextRoles);

    const nextAllPerms = {
      ...allRolesPermissions,
      [newRole.name]: clonedPerms
    };
    setAllRolesPermissions(nextAllPerms);

    try {
      localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(nextAllPerms));
    } catch (err) {
      // ignore
    }

    setActiveModal(null);
    setSelectedRole(newRole.name);
    setWorkingPermissions(clonedPerms);
    setActiveRoleIdx(nextRoles.length - 1);
    setHasUnsavedChanges(false);
    playSuccessChime();
    showToast(`Role created successfully: ${newRole.name}`);

    // Reset Form
    setNewRoleForm({
      name: '',
      department: 'Front Desk',
      template: 'Front Office',
      color: 'blue',
      description: ''
    });
  };

  /* =========================================================================
   * ASSIGN STAFF MODAL STATE
   * ========================================================================= */
  const [selectedStaffToAssign, setSelectedStaffToAssign] = useState('');

  const handleAssignStaffSubmit = (e) => {
    e.preventDefault();
    if (!selectedStaffToAssign) {
      showToast('Please select a staff member to assign');
      return;
    }

    const staffId = parseInt(selectedStaffToAssign, 10);
    const updatedStaff = staffMembers.map((s) => {
      if (s.id === staffId) {
        return { ...s, role: selectedRole };
      }
      return s;
    });

    setStaffMembers(updatedStaff);

    // Update user counts in rolesData
    const updatedRoles = rolesData.map((r) => {
      const count = updatedStaff.filter((s) => s.role === r.name).length;
      return { ...r, users: count };
    });
    setRolesData(updatedRoles);

    try {
      localStorage.setItem('moliaan_staff_members', JSON.stringify(updatedStaff));
      localStorage.setItem('moliaan_roles_data', JSON.stringify(updatedRoles));
    } catch (err) {
      // ignore
    }

    setActiveModal(null);
    setSelectedStaffToAssign('');
    playSuccessChime();
    showToast(`Staff assigned to ${selectedRole} successfully`);
  };

  /* =========================================================================
   * DIRECTORY VIEW FILTER & SEARCH
   * ========================================================================= */
  const [directorySearch, setDirectorySearch] = useState('');
  const [directoryDeptFilter, setDirectoryDeptFilter] = useState('ALL');

  const filteredStaffDirectory = useMemo(() => {
    return staffMembers.filter((staff) => {
      const matchSearch =
        staff.name.toLowerCase().includes(directorySearch.toLowerCase()) ||
        staff.email.toLowerCase().includes(directorySearch.toLowerCase()) ||
        staff.role.toLowerCase().includes(directorySearch.toLowerCase()) ||
        staff.phone.includes(directorySearch);

      const matchDept = directoryDeptFilter === 'ALL' || staff.department === directoryDeptFilter;
      return matchSearch && matchDept;
    });
  }, [staffMembers, directorySearch, directoryDeptFilter]);

  /* =========================================================================
   * RENDER UI
   * ========================================================================= */
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =====================================================================
       * DESKTOP WORKSTATION VIEW (>= 1024px) - COMPLETE WORKSTATION RETAINED
       * ===================================================================== */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f8fafc] p-3 gap-2.5 font-sans text-slate-800 select-none">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =====================================================================
       * TASK 1: HERO SECTION & TOP ACTION STRIP
       * ===================================================================== */}
      <div className="bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-2xs flex items-center justify-between shrink-0">
        {/* Left: Identity & Badges */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-extrabold text-slate-900 leading-none tracking-tight">
                Staff & Roles
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                RBAC Security Suite
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
              Role-based access control, granular module authorizations and security profiles
            </p>
          </div>
        </div>

        {/* Center: Executive Segmented Mode Switcher */}
        <div className="flex items-center p-1 bg-slate-100/90 rounded-xl border border-slate-200/80 text-xs font-semibold shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('DIRECTORY')}
            className={`h-7 px-3.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'DIRECTORY'
                ? 'bg-white text-blue-600 font-bold shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-blue-600" />
            <span>👥 Staff Directory</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ROLES')}
            className={`h-7 px-3.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ROLES'
                ? 'bg-white text-blue-600 font-bold shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-purple-600" />
            <span>🛡️ Manage Roles & RBAC</span>
          </button>
        </div>

        {/* Right Header Actions: Consolidated single CTA and More Options dropdown */}
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setActiveModal('ADD_ROLE')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Create New Role (Alt + N)"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>+ Add Role</span>
            <kbd className="bg-white/20 border border-white/30 text-white px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ml-1">
              Alt+N
            </kbd>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMoreHeaderOpen((prev) => !prev)}
              className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-1.5 px-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            >
              <span>More Options</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {isMoreHeaderOpen && (
              <div
                className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 text-xs text-slate-700"
                onMouseLeave={() => setIsMoreHeaderOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreHeaderOpen(false);
                    setActiveModal('IMPORT_CSV');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-4 h-4 text-blue-600" />
                  <span>Import Staff / Roles (CSV)</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>Export Security Matrix (CSV)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMoreHeaderOpen(false);
                    setActiveModal('AUDIT_LOGS');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors border-t border-slate-100"
                >
                  <History className="w-4 h-4 text-purple-600" />
                  <span>RBAC Audit Logs</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
       * MAIN CONTENT AREA: TAB 1 (ROLES RBAC) VS TAB 2 (STAFF DIRECTORY)
       * ===================================================================== */}
      {activeTab === 'ROLES' ? (
        <div className="flex-1 flex gap-2.5 min-h-0 overflow-hidden">
          {/* =================================================================
           * TASK 2: LEFT PANEL - INTERACTIVE SYSTEM ROLES LIST
           * ================================================================= */}
          <div className="w-72 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between shrink-0 overflow-hidden">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  System Roles ({rolesData.length})
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono font-medium">
                {activeRoleIdx + 1} of {rolesData.length}
              </span>
            </div>

            {/* Scrollable Role Cards List */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 py-2 pr-1">
              {rolesData.map((role, idx) => {
                const isSelected = selectedRole === role.name;
                const isFocused = activeZone === 'ROLES' && activeRoleIdx === idx;

                let badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
                if (role.color === 'rose') badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
                else if (role.color === 'blue') badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
                else if (role.color === 'amber') badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
                else if (role.color === 'orange') badgeColor = 'bg-orange-50 text-orange-700 border-orange-200';
                else if (role.color === 'emerald') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                else if (role.color === 'purple') badgeColor = 'bg-purple-50 text-purple-700 border-purple-200';
                else if (role.color === 'cyan') badgeColor = 'bg-cyan-50 text-cyan-700 border-cyan-200';

                return (
                  <div
                    key={role.id}
                    onClick={() => {
                      setActiveZone('ROLES');
                      setActiveRoleIdx(idx);
                      handleSelectRole(role.name);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 border-2 border-blue-600 text-blue-900 shadow-xs ring-1 ring-blue-600/30'
                        : isFocused
                        ? 'border-blue-400 bg-slate-50'
                        : 'border-slate-200/90 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeColor}`}>
                        {role.name}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono font-bold flex items-center gap-1">
                        <Users className="w-3 h-3 text-slate-400" />
                        {role.users} {role.users === 1 ? 'user' : 'users'}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                      {role.description}
                    </p>

                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
                      <span className="flex items-center gap-1 text-emerald-700 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {role.status}
                      </span>
                      <span className="font-mono text-slate-400">{role.secId || `SEC-0${idx + 1}`}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Card Navigation Hint */}
            <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between shrink-0">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.2 bg-slate-100 border border-slate-200 rounded font-mono font-bold text-slate-600">↑↓</kbd>
                <span>Select role</span>
              </span>
              <span className="font-mono text-blue-600 font-bold flex items-center gap-0.5">
                <span>Press → for Matrix</span>
              </span>
            </div>
          </div>

          {/* =================================================================
           * TASK 3: CENTER PANEL - STREAMLINED RBAC PERMISSIONS MATRIX
           * ================================================================= */}
          <div className="flex-1 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between overflow-hidden min-h-0">
            {/* Top Matrix Toolbar */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <div>
                  <h2 className="text-xs font-bold text-slate-900 leading-tight flex items-center gap-1.5">
                    <span>Module Permissions Matrix:</span>
                    <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {selectedRole}
                    </span>
                  </h2>
                  <p className="text-[10px] text-slate-500">
                    Control Read (View), Create (Add), Update (Edit) and Delete actions across 15 hotel modules
                  </p>
                </div>
              </div>

              {/* Quick Action Chips */}
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={handleGrantAll}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                  title="Grant Full Control across all modules (Ctrl + A)"
                >
                  <Unlock className="w-3 h-3" />
                  <span>Grant All</span>
                  <kbd className="text-[9px] bg-emerald-200/60 px-1 rounded font-mono">Ctrl+A</kbd>
                </button>

                <button
                  type="button"
                  onClick={handleRevokeAll}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                  title="Revoke all permissions (Ctrl + R)"
                >
                  <Lock className="w-3 h-3" />
                  <span>Revoke All</span>
                  <kbd className="text-[9px] bg-rose-200/60 px-1 rounded font-mono">Ctrl+R</kbd>
                </button>

                <button
                  type="button"
                  onClick={handleViewOnlyTemplate}
                  className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-semibold transition-all cursor-pointer"
                  title="Apply View Only to all modules"
                >
                  View Only Template
                </button>

                <button
                  type="button"
                  onClick={handleManagerTemplate}
                  className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-semibold transition-all cursor-pointer"
                  title="Apply Read & Write Manager Template"
                >
                  Manager Template
                </button>
              </div>
            </div>

            {/* Matrix Table (High-Density, Scrollable, Sticky Header) */}
            <div className="flex-1 min-h-0 overflow-y-auto mt-2 border border-slate-200/90 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider select-none">
                  <tr>
                    <th className="py-2.5 px-3">Hotel Module / Workspace</th>
                    <th className="py-2.5 px-2 w-28 text-center">
                      <span className="text-blue-700 font-extrabold">View (Read)</span>
                    </th>
                    <th className="py-2.5 px-2 w-28 text-center">
                      <span className="text-emerald-700 font-extrabold">Add (Create)</span>
                    </th>
                    <th className="py-2.5 px-2 w-28 text-center">
                      <span className="text-amber-700 font-extrabold">Edit (Update)</span>
                    </th>
                    <th className="py-2.5 px-2 w-28 text-center">
                      <span className="text-rose-700 font-extrabold">Delete (Remove)</span>
                    </th>
                    <th className="py-2.5 px-3 w-36 text-center">Access Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {HOTEL_MODULES.map((mod, rowIdx) => {
                    const perm = workingPermissions[mod.key] || { view: false, add: false, edit: false, delete: false };
                    const IconComponent = mod.icon;
                    const isRowFocused = activeZone === 'MATRIX' && matrixRowIdx === rowIdx;

                    const isFull = perm.view && perm.add && perm.edit && perm.delete;
                    const isReadWrite = perm.view && (perm.add || perm.edit) && !perm.delete;
                    const isViewOnly = perm.view && !perm.add && !perm.edit && !perm.delete;
                    const isNone = !perm.view && !perm.add && !perm.edit && !perm.delete;

                    let tierBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                    let tierText = 'Custom Access';
                    if (isFull) {
                      tierBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold';
                      tierText = 'Full Control';
                    } else if (isReadWrite) {
                      tierBadge = 'bg-blue-50 text-blue-700 border-blue-200 font-bold';
                      tierText = 'Read & Write';
                    } else if (isViewOnly) {
                      tierBadge = 'bg-sky-50 text-sky-700 border-sky-200 font-medium';
                      tierText = 'View Only';
                    } else if (isNone) {
                      tierBadge = 'bg-slate-100 text-slate-400 border-slate-200';
                      tierText = 'No Access';
                    }

                    return (
                      <tr
                        key={mod.key}
                        onClick={() => {
                          setActiveZone('MATRIX');
                          setMatrixRowIdx(rowIdx);
                        }}
                        className={`transition-colors text-[11px] ${
                          isRowFocused
                            ? 'bg-blue-50/40 border-l-2 border-l-blue-600 font-medium'
                            : 'hover:bg-slate-50/70'
                        }`}
                      >
                        {/* Module Info */}
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 border border-slate-200">
                              <IconComponent className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <strong className="text-slate-900 block leading-tight text-xs font-semibold">
                                {mod.name}
                              </strong>
                              <span className="text-[10px] text-slate-400 block line-clamp-1">
                                {mod.desc}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* View Checkbox */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'view')}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.view
                                ? 'bg-blue-600 border-blue-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-blue-400'
                            } ${
                              isRowFocused && matrixColIdx === 0
                                ? 'ring-2 ring-blue-500 ring-offset-1 border-blue-600'
                                : ''
                            }`}
                            title={`Toggle View for ${mod.name}`}
                          >
                            {perm.view && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Add Checkbox */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'add')}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.add
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-emerald-400'
                            } ${
                              isRowFocused && matrixColIdx === 1
                                ? 'ring-2 ring-emerald-500 ring-offset-1 border-emerald-600'
                                : ''
                            }`}
                            title={`Toggle Add for ${mod.name}`}
                          >
                            {perm.add && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Edit Checkbox */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'edit')}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.edit
                                ? 'bg-amber-600 border-amber-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-amber-400'
                            } ${
                              isRowFocused && matrixColIdx === 2
                                ? 'ring-2 ring-amber-500 ring-offset-1 border-amber-600'
                                : ''
                            }`}
                            title={`Toggle Edit for ${mod.name}`}
                          >
                            {perm.edit && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Delete Checkbox */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(mod.key, 'delete')}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center mx-auto transition-all cursor-pointer ${
                              perm.delete
                                ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                                : 'bg-white border-slate-300 hover:border-rose-400'
                            } ${
                              isRowFocused && matrixColIdx === 3
                                ? 'ring-2 ring-rose-500 ring-offset-1 border-rose-600'
                                : ''
                            }`}
                            title={`Toggle Delete for ${mod.name}`}
                          >
                            {perm.delete && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                        </td>

                        {/* Access Level Badge */}
                        <td className="py-2 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] border ${tierBadge}`}>
                            {tierText}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Matrix Status Footer Strip */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 shrink-0">
              <span className="flex items-center gap-1.5">
                <span>Active module:</span>
                <strong className="text-slate-800">{HOTEL_MODULES[matrixRowIdx]?.name}</strong>
                <span className="text-slate-400">({matrixRowIdx + 1} of 15)</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">
                  Press <kbd className="px-1 py-0.2 bg-slate-100 border border-slate-300 rounded font-mono font-bold text-slate-700">Space</kbd> to toggle cell
                </span>
              </span>
              <span className="font-mono text-emerald-700 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>RBAC Security Hash Verified</span>
              </span>
            </div>
          </div>

          {/* =================================================================
           * TASK 4: RIGHT PANEL - ACTION & SECURITY PROFILE PANEL
           * ================================================================= */}
          <div className="w-72 flex flex-col gap-2.5 shrink-0 overflow-y-auto pr-0.5">
            {/* Card 1: Role Actions */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Role Actions</span>
                </span>
                {hasUnsavedChanges && (
                  <span className="flex items-center gap-1 text-[10px] text-amber-600 font-bold animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Unsaved Changes
                  </span>
                )}
              </h3>

              <div className="space-y-2 text-xs">
                {/* Primary Action: Save Changes (F8) with Pulse Indicator */}
                <button
                  type="button"
                  onClick={handleSavePermissions}
                  className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-xl flex items-center justify-between shadow-sm active:scale-95 transition-all cursor-pointer relative ${
                    hasUnsavedChanges ? 'ring-2 ring-blue-500/50' : ''
                  }`}
                  title="Save Permissions to LocalStorage & Dispatch Event (F8)"
                >
                  <div className="flex items-center gap-2">
                    {hasUnsavedChanges && (
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
                      </span>
                    )}
                    <Check className="w-4 h-4" />
                    <span>Save Changes</span>
                  </div>
                  <kbd className="text-[10px] bg-white/20 border border-white/30 text-white px-1.5 py-0.2 rounded font-mono font-bold">
                    F8
                  </kbd>
                </button>

                {/* Secondary Quick Action: Grant Full Control */}
                <button
                  type="button"
                  onClick={handleGrantAll}
                  className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold py-2 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                >
                  <Unlock className="w-4 h-4 text-emerald-600" />
                  <span>⚡ Grant Full Control</span>
                </button>

                {/* Dropdown: More Role Options */}
                <div className="relative pt-1">
                  <button
                    type="button"
                    onClick={() => setIsMoreRoleOpen((prev) => !prev)}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer shadow-2xs"
                  >
                    <span>More Role Options</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {isMoreRoleOpen && (
                    <div
                      className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-40 animate-in fade-in zoom-in-95 text-xs text-slate-700"
                      onMouseLeave={() => setIsMoreRoleOpen(false)}
                    >
                      <button
                        type="button"
                        onClick={handleResetToDefaultTemplate}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                        <span>Reset to Default Template</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDuplicateRole}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5 text-purple-600" />
                        <span>Duplicate This Role</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDeleteRole}
                        className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer transition-colors border-t border-slate-100 font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        <span>Delete Role (Destructive)</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: Live Security Profile Summary */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs text-xs">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Live Security Profile</span>
                <span className="text-[10px] text-blue-600 font-mono font-bold">{selectedRole}</span>
              </h3>

              <div className="space-y-2 text-[11px] text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Enabled Workspaces:</span>
                  <strong className="text-slate-900 font-mono font-bold">
                    {securityProfile.viewCount} / 15 Modules
                  </strong>
                </div>

                <div className="flex items-center justify-between">
                  <span>Clearance Level:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] border ${securityProfile.clearance.badgeClass}`}>
                    {securityProfile.clearance.level}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Create / Add Clearance:</span>
                  <strong className="text-emerald-700 font-mono font-bold">
                    {securityProfile.addCount} Modules
                  </strong>
                </div>

                <div className="flex items-center justify-between">
                  <span>Critical Delete Access:</span>
                  <strong className="text-rose-700 font-mono font-bold">
                    {securityProfile.deleteCount} Modules
                  </strong>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                  <span>Audit Logging:</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Strict Enforced
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Assigned Personnel */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs text-xs flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <span>Assigned Personnel</span>
                  </h3>
                  <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold">
                    {assignedPersonnel.length} Staff
                  </span>
                </div>

                <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto pr-1">
                  {assignedPersonnel.length === 0 ? (
                    <div className="py-6 text-center text-slate-400 text-[11px]">
                      No active staff members assigned to this role tier
                    </div>
                  ) : (
                    assignedPersonnel.map((user) => (
                      <div key={user.id} className="py-2 flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-2">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-6 h-6 rounded-full object-cover border border-slate-200 shadow-2xs"
                          />
                          <div>
                            <span className="font-bold text-slate-800 block leading-tight truncate max-w-[110px]">
                              {user.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono leading-none block">
                              @{user.username}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          Active
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveModal('ASSIGN_STAFF')}
                  className="w-full py-1.5 px-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-xl font-bold text-xs text-center cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Assign Staff to this Role</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ===================================================================
         * STAFF DIRECTORY SUB-VIEW (TAB 1)
         * =================================================================== */
        <div className="flex-1 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-col justify-between overflow-hidden min-h-0">
          <div>
            {/* Top Toolbar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="relative w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={directorySearch}
                    onChange={(e) => setDirectorySearch(e.target.value)}
                    placeholder="Search by name, email, role or phone..."
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>

                <div className="w-48">
                  <MoliaanSelect
                    value={directoryDeptFilter}
                    onChange={(val) => setDirectoryDeptFilter(val)}
                    size="sm"
                    options={[
                      { value: 'ALL', label: 'All Departments' },
                      { value: 'Management', label: 'Management' },
                      { value: 'Front Desk', label: 'Front Desk' },
                      { value: 'Restaurant', label: 'Restaurant' },
                      { value: 'Kitchen', label: 'Kitchen' },
                      { value: 'Housekeeping', label: 'Housekeeping' },
                    ]}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-mono">
                  Showing <strong>{filteredStaffDirectory.length}</strong> of {staffMembers.length} staff
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal('ADD_STAFF')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ Add Employee</span>
                </button>
              </div>
            </div>

            {/* Directory Table */}
            <div className="overflow-y-auto max-h-[calc(100vh-270px)] mt-2 border border-slate-200/90 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider select-none">
                  <tr>
                    <th className="py-2.5 px-3">Staff Member</th>
                    <th className="py-2.5 px-3">Role & Clearance</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Contact Information</th>
                    <th className="py-2.5 px-3">Assigned Shift & Station</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredStaffDirectory.map((staff) => (
                    <tr key={staff.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={staff.avatar}
                            alt={staff.name}
                            className="w-7 h-7 rounded-full object-cover border border-slate-200 shadow-2xs"
                          />
                          <div>
                            <strong className="text-slate-900 block leading-tight font-semibold">
                              {staff.name}
                            </strong>
                            <span className="text-[10px] text-slate-400 font-mono">
                              @{staff.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          {staff.role}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 font-medium text-slate-700">
                        {staff.department}
                      </td>

                      <td className="py-2.5 px-3 text-[11px]">
                        <span className="block text-slate-800 font-mono">{staff.phone}</span>
                        <span className="block text-slate-400 text-[10px]">{staff.email}</span>
                      </td>

                      <td className="py-2.5 px-3 text-[11px]">
                        <span className="block text-slate-700 font-medium">{staff.shift}</span>
                        <span className="block text-slate-400 font-mono text-[10px]">{staff.terminal}</span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Staff Directory Active • Synced with Local Employee Store</span>
            <button
              type="button"
              onClick={() => setActiveTab('ROLES')}
              className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>Manage RBAC Matrix & Role Permissions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
       * TASK 5: EXECUTIVE BOTTOM STATUS BAR & HOTKEYS FOOTER
       * ===================================================================== */}
      <div className="h-9 px-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between text-xs text-slate-500 shrink-0 select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              Alt+N
            </kbd>
            <span className="text-[11px]">Add Role</span>
          </div>

          <span className="text-slate-300">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              Ctrl+A
            </kbd>
            <span className="text-[11px]">Grant All</span>
          </div>

          <span className="text-slate-300">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              Ctrl+R
            </kbd>
            <span className="text-[11px]">Revoke All</span>
          </div>

          <span className="text-slate-300">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              F8
            </kbd>
            <span className="text-[11px]">Save (F8)</span>
          </div>

          <span className="text-slate-300">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              Space
            </kbd>
            <span className="text-[11px]">Toggle Cell</span>
          </div>

          <span className="text-slate-300">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              ↑↓←→
            </kbd>
            <span className="text-[11px]">Navigate Grid</span>
          </div>

          <span className="text-slate-300">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-mono shadow-2xs font-bold">
              Esc
            </kbd>
            <span className="text-[11px]">Close</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[11px] text-slate-600 font-semibold">
            RBAC Engine Active • Live Sync Ready
          </span>
        </div>
      </div>
    </div>
    {/* End Desktop Workstation View */}

    {/* =========================================================================
     * NATIVE MOBILE APP STAFF VIEW (< 1024px) - 100% FLUTTER-READY & ZERO HORIZONTAL SCROLL
     * ========================================================================= */}
    <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 select-none pb-20">
      {/* Universal Standard Hero Header - Zero Top Gap */}
      <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all cursor-pointer shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 leading-tight">Staff &amp; Logins</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-slate-500 font-semibold truncate">
                Attendance &amp; Operator Access • {onDutyCount} On-Duty
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAddStaffSheetOpen(true)}
          className="h-8 px-3 bg-blue-600 active:bg-blue-700 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Staff</span>
        </button>
      </div>

      {/* Headcount Metrics (2x2 Balanced Grid - Zero Overflow) */}
      <div className="w-full px-3.5 py-2.5 bg-white border-b border-slate-200 shrink-0">
        <div className="grid grid-cols-2 gap-2 text-left">
          <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
            <span className="text-[10px] text-emerald-800 font-semibold block">On-Duty Right Now</span>
            <span className="text-base font-black text-emerald-950 block mt-0.5">{onDutyCount} Staff</span>
            <span className="text-[9px] text-emerald-700 font-bold">● Active Terminals Logged-In</span>
          </div>

          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="text-[10px] text-slate-500 font-semibold block">Total Enrolled Team</span>
            <span className="text-base font-black text-slate-900 block mt-0.5">{totalEnrolled} Members</span>
            <span className="text-[9px] text-slate-600 font-bold">{offDutyCount} on Scheduled Weekly Off</span>
          </div>
        </div>
      </div>

      {/* Search & Department Filter Strip */}
      <div className="w-full px-3 py-2 bg-white border-b border-slate-200 space-y-2 shrink-0">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff name, phone, role..."
            className="w-full h-9 pl-8.5 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
          />
        </div>

        {/* Wrapped Department Chips - Zero Horizontal Scroll */}
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Front Desk', 'Kitchen/F&B', 'Housekeeping', 'Maintenance', 'Accounts'].map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setSelectedDept(dept)}
              className={`h-7 px-2.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                selectedDept === dept
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Quick Status Filter Chips */}
        <div className="flex items-center gap-1.5 pt-0.5">
          {['ALL', 'ON_DUTY', 'OFF_DUTY'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`h-6 px-2 rounded-md text-[9px] font-extrabold uppercase transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {status === 'ALL' ? 'All Status' : status === 'ON_DUTY' ? '● On-Duty Only' : '○ Off-Duty Only'}
            </button>
          ))}
        </div>
      </div>

      {/* Staff Member Touch Cards Feed */}
      <div className="space-y-2.5 px-3 py-2.5 flex-1 pb-6">
        {filteredStaff.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
            No staff members found matching criteria.
          </div>
        ) : (
          filteredStaff.map((member) => (
            <div
              key={member.id}
              className="w-full p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs space-y-2 text-left"
            >
              {/* Top Header: Avatar Initials, Name, Role & Status Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      member.isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-bold text-slate-900 truncate">{member.name}</h3>
                      <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded shrink-0 font-semibold">
                        {member.role}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">
                      {member.department} • Shift: {member.shift}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    member.isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {member.isOnDuty ? 'On Duty' : 'Off Duty'}
                </span>
              </div>

              {/* Info Box: Phone & Terminal Status */}
              <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block text-[9px] font-semibold">Contact Phone</span>
                  <a href={`tel:${member.phone}`} className="font-semibold text-blue-600 font-mono hover:underline">
                    {member.phone}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] font-semibold">PIN / Terminal</span>
                  <span className="font-semibold text-slate-800 font-mono">
                    •••• ({member.terminal || 'AUTO-LOGIN'})
                  </span>
                </div>
              </div>

              {/* Action Row - 100% Unclipped */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleToggleAttendance(member.id)}
                  className={`flex-1 h-8 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition-all cursor-pointer ${
                    member.isOnDuty
                      ? 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{member.isOnDuty ? 'Clock-Out' : 'Clock-In'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedMember(member);
                    setIsPermissionsSheetOpen(true);
                  }}
                  className="h-8 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-all"
                >
                  <Shield className="w-3.5 h-3.5 text-slate-500" />
                  <span>Permissions</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedMember(member);
                    setResetPinForm({ newPin: '', confirmPin: '', terminal: member.terminal || 'FD-STATION-01' });
                    setIsResetPinOpen(true);
                  }}
                  className="h-8 w-8 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl flex items-center justify-center shrink-0 active:scale-95 cursor-pointer transition-all"
                  title="Reset Terminal PIN (F8)"
                >
                  <Key className="w-3.5 h-3.5 text-slate-600" />
                </button>

                <a
                  href={`https://wa.me/${member.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-8 w-8 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl flex items-center justify-center shrink-0 active:scale-95 transition-all"
                  title="WhatsApp Staff"
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ---------------------------------------------------------------------
       * BOTTOM SHEET 1: ADD NEW STAFF MEMBER (92vh Max Height)
       * --------------------------------------------------------------------- */}
      {isAddStaffSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="w-full max-h-[92vh] bg-white rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Drag Handle */}
            <div className="pt-3 pb-1 flex justify-center">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
            </div>

            {/* Sheet Header */}
            <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Enroll New Staff Member</h3>
                <p className="text-[11px] text-slate-500">Add team profile &amp; terminal login rights</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddStaffSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sheet Body */}
            <form onSubmit={handleSaveMobileNewStaff} className="p-4 space-y-3.5 overflow-y-auto max-h-[calc(92vh-130px)] text-xs text-left">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Sharma"
                  value={addStaffForm.name}
                  onChange={(e) => setAddStaffForm({ ...addStaffForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Mobile Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98XXX XXXXX"
                  value={addStaffForm.phone}
                  onChange={(e) => setAddStaffForm({ ...addStaffForm, phone: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-mono text-xs focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Govt ID Type</label>
                  <MoliaanSelect
                    value={addStaffForm.govtIdType}
                    onChange={(val) => setAddStaffForm({ ...addStaffForm, govtIdType: val })}
                    options={GOVT_ID_SELECT_OPTIONS}
                    size="md"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">ID Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 9845-2210-9981"
                    value={addStaffForm.govtIdNumber}
                    onChange={(e) => setAddStaffForm({ ...addStaffForm, govtIdNumber: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-mono text-xs focus:bg-white focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Department</label>
                  <MoliaanSelect
                    value={addStaffForm.department}
                    onChange={(val) => setAddStaffForm({ ...addStaffForm, department: val })}
                    options={DEPT_SELECT_OPTIONS}
                    size="md"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Role Level</label>
                  <MoliaanSelect
                    value={addStaffForm.role}
                    onChange={(val) => setAddStaffForm({ ...addStaffForm, role: val })}
                    options={ROLE_SELECT_OPTIONS}
                    size="md"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Assigned Shift</label>
                <MoliaanSelect
                  value={addStaffForm.shift}
                  onChange={(val) => setAddStaffForm({ ...addStaffForm, shift: val })}
                  options={SHIFT_SELECT_OPTIONS}
                  size="md"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">4-Digit POS Login PIN *</label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  placeholder="e.g. 2468"
                  value={addStaffForm.pin}
                  onChange={(e) => setAddStaffForm({ ...addStaffForm, pin: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-mono text-sm tracking-widest focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Sheet Footer Actions */}
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddStaffSheetOpen(false)}
                  className="flex-1 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                >
                  Save &amp; Issue PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * BOTTOM SHEET 2: ROLE MODULE PERMISSIONS (92vh Max Height)
       * --------------------------------------------------------------------- */}
      {isPermissionsSheetOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="w-full max-h-[92vh] bg-white rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Drag Handle */}
            <div className="pt-3 pb-1 flex justify-center">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
            </div>

            {/* Sheet Header */}
            <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Module Access Permissions</h3>
                <p className="text-[11px] text-slate-500">
                  {selectedMember.name} • {selectedMember.role} ({selectedMember.department})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPermissionsSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sheet Body: Permission Toggles */}
            <div className="p-4 space-y-3 overflow-y-auto max-h-[calc(92vh-130px)] text-xs text-left">
              {[
                { key: 'allowDiscounts', label: 'Allow Manual Discounts', desc: 'Can apply custom percentage or cash discounts on checkout' },
                { key: 'allowVoidKOT', label: 'Allow Void KOT & Bills', desc: 'Can cancel or void sent kitchen tickets and active bills' },
                { key: 'allowCashClose', label: 'Allow Cash Handover Close', desc: 'Can close daily cash drawer and conduct physical shift count' },
                { key: 'allowPriceOverride', label: 'Allow Room Price Override', desc: 'Can manually alter published rack rate on front desk check-in' },
                { key: 'allowViewReports', label: 'Allow View Reports & Night Audit', desc: 'Can access executive revenue summaries and flash audit' },
                { key: 'allowInventoryAdjust', label: 'Allow Inventory Adjustments', desc: 'Can post stock write-offs, inward GRN and outward issues' },
                { key: 'allowFolioSettle', label: 'Allow Guest Folio Settle', desc: 'Can settle and print tax invoices for departing guests' },
              ].map((perm) => {
                const isChecked = selectedMember.permissions?.[perm.key] ?? false;
                return (
                  <div
                    key={perm.key}
                    onClick={() => {
                      const updatedPerms = { ...selectedMember.permissions, [perm.key]: !isChecked };
                      setSelectedMember({ ...selectedMember, permissions: updatedPerms });
                    }}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isChecked ? 'bg-blue-50/70 border-blue-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <strong className={`block text-xs font-bold leading-tight ${isChecked ? 'text-blue-900' : 'text-slate-800'}`}>
                        {perm.label}
                      </strong>
                      <span className="text-[10px] text-slate-500 block mt-0.5">{perm.desc}</span>
                    </div>

                    <div
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
                        isChecked ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sheet Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const revoked = {
                    allowDiscounts: false,
                    allowVoidKOT: false,
                    allowCashClose: false,
                    allowPriceOverride: false,
                    allowViewReports: false,
                    allowInventoryAdjust: false,
                    allowFolioSettle: false,
                  };
                  handleSaveMemberPermissions(selectedMember.id, revoked);
                }}
                className="flex-1 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
              >
                Revoke All
              </button>
              <button
                type="button"
                onClick={() => handleSaveMemberPermissions(selectedMember.id, selectedMember.permissions)}
                className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
              >
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * BOTTOM SHEET 3: RESET TERMINAL PIN & STATION (92vh Max Height)
       * --------------------------------------------------------------------- */}
      {isResetPinOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="w-full max-h-[92vh] bg-white rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Drag Handle */}
            <div className="pt-3 pb-1 flex justify-center">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
            </div>

            {/* Sheet Header */}
            <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Reset Terminal PIN &amp; Station</h3>
                <p className="text-[11px] text-slate-500">
                  Update terminal credentials for {selectedMember.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsResetPinOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sheet Body */}
            <form onSubmit={handleResetPinSubmit} className="p-4 space-y-3.5 overflow-y-auto max-h-[calc(92vh-130px)] text-xs text-left">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-slate-700">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-600">Current Security Status:</span>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Active • Encrypted
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">New 4-Digit Security PIN *</label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  placeholder="Enter 4 digits"
                  value={resetPinForm.newPin}
                  onChange={(e) => setResetPinForm({ ...resetPinForm, newPin: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-mono text-base tracking-widest focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Confirm 4-Digit Security PIN *</label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  placeholder="Re-enter 4 digits"
                  value={resetPinForm.confirmPin}
                  onChange={(e) => setResetPinForm({ ...resetPinForm, confirmPin: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-mono text-base tracking-widest focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Assigned Station / Terminal</label>
                <MoliaanSelect
                  value={resetPinForm.terminal}
                  onChange={(val) => setResetPinForm({ ...resetPinForm, terminal: val })}
                  options={TERMINAL_SELECT_OPTIONS}
                  size="md"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsResetPinOpen(false)}
                  className="flex-1 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                >
                  Update Credentials (F8)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
    {/* End Native Mobile App Staff View */}

      {/* =====================================================================
       * MODAL: ADD NEW ROLE (STRICT ZERO NATIVE SELECTS - MOLIAANSELECT ONLY)
       * ===================================================================== */}
      {activeModal === 'ADD_ROLE' && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Create New System Role</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewRoleSubmit} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Role Title / Name *
                </label>
                <input
                  type="text"
                  required
                  value={newRoleForm.name}
                  onChange={(e) => setNewRoleForm({ ...newRoleForm, name: e.target.value })}
                  placeholder="e.g. Night Auditor, Banquet Manager"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Department
                </label>
                <MoliaanSelect
                  value={newRoleForm.department}
                  onChange={(val) => setNewRoleForm({ ...newRoleForm, department: val })}
                  options={[
                    { value: 'Front Desk', label: 'Front Desk / Reception' },
                    { value: 'Restaurant', label: 'Restaurant & Dining' },
                    { value: 'Kitchen', label: 'Kitchen & F&B' },
                    { value: 'Housekeeping', label: 'Housekeeping & Linen' },
                    { value: 'Management', label: 'Management & Administration' },
                    { value: 'Engineering', label: 'Maintenance & Engineering' },
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Base Template Permissions
                </label>
                <MoliaanSelect
                  value={newRoleForm.template}
                  onChange={(val) => setNewRoleForm({ ...newRoleForm, template: val })}
                  options={[
                    { value: 'Front Office', label: 'Front Office / Reception Template' },
                    { value: 'Restaurant POS', label: 'Restaurant POS Template' },
                    { value: 'Kitchen', label: 'Kitchen (KOT) Template' },
                    { value: 'Housekeeping', label: 'Housekeeping Attendant Template' },
                    { value: 'Admin', label: 'Full System Admin (Unrestricted)' },
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Role Badge Color
                </label>
                <div className="flex items-center gap-2 pt-0.5">
                  {[
                    { id: 'blue', bg: 'bg-blue-500' },
                    { id: 'emerald', bg: 'bg-emerald-500' },
                    { id: 'amber', bg: 'bg-amber-500' },
                    { id: 'rose', bg: 'bg-rose-500' },
                    { id: 'purple', bg: 'bg-purple-500' },
                    { id: 'cyan', bg: 'bg-cyan-500' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewRoleForm({ ...newRoleForm, color: c.id })}
                      className={`w-6 h-6 rounded-full ${c.bg} transition-all cursor-pointer ${
                        newRoleForm.color === c.id ? 'ring-2 ring-slate-800 ring-offset-2 scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newRoleForm.description}
                  onChange={(e) => setNewRoleForm({ ...newRoleForm, description: e.target.value })}
                  placeholder="Brief summary of duties and authorizations for this role..."
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL: ASSIGN STAFF TO ACTIVE ROLE
       * ===================================================================== */}
      {activeModal === 'ASSIGN_STAFF' && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Assign Staff to {selectedRole}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAssignStaffSubmit} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Select Staff Member
                </label>
                <MoliaanSelect
                  value={selectedStaffToAssign}
                  onChange={(val) => setSelectedStaffToAssign(val)}
                  placeholder="Choose an employee..."
                  options={staffMembers.map((s) => ({
                    value: String(s.id),
                    label: `${s.name} (Current: ${s.role})`
                  }))}
                />
              </div>

              <p className="text-[10px] text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                Assigning this employee to <strong>{selectedRole}</strong> will instantly propagate all active module authorizations and security clearances to their user session.
              </p>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Assign Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL: RBAC AUDIT LOGS
       * ===================================================================== */}
      {activeModal === 'AUDIT_LOGS' && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center">
                  <History className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">RBAC Security Audit Trail</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 text-xs">
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
                {INITIAL_AUDIT_LOGS.map((log) => (
                  <div key={log.id} className="py-2.5 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{log.user}</span>
                        <span className="text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-200 font-semibold">
                          {log.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{log.action}</p>
                    </div>
                    <div className="text-right text-[10px] text-slate-400">
                      <span>{log.time}</span>
                      <span className="block font-mono">{log.date}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">Showing last 5 security events</span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Close (Esc)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL: IMPORT CSV PLACEHOLDER
       * ===================================================================== */}
      {activeModal === 'IMPORT_CSV' && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UploadCloud className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Import Staff / Roles (CSV)</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer bg-slate-50/50">
                <FileSpreadsheet className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <span className="font-bold text-slate-800 block text-xs">Click to browse or drop CSV file</span>
                <span className="text-[10px] text-slate-400 block mt-1">Supports standard Moliaan RBAC matrix or staff roster CSV</span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    showToast('CSV template loaded and validated successfully');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Import Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL: ADD STAFF MEMBER (FOR DIRECTORY VIEW)
       * ===================================================================== */}
      {activeModal === 'ADD_STAFF' && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Add New Staff Member</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                const name = form.staffName.value.trim();
                const email = form.staffEmail.value.trim();
                const phone = form.staffPhone.value.trim();
                const role = form.staffRole.value || 'Front Office';
                const department = form.staffDepartment.value || 'Front Desk';

                if (!name) {
                  showToast('Please enter an employee name');
                  return;
                }

                const newStaff = {
                  id: Date.now(),
                  name,
                  username: name.toLowerCase().replace(/\s+/g, '.'),
                  email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@moliaanhotel.com`,
                  phone: phone || '+91 98000 00000',
                  role,
                  department,
                  isActive: true,
                  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces',
                  shift: 'General Shift',
                  terminal: 'STATION-NEW'
                };

                const nextList = [...staffMembers, newStaff];
                setStaffMembers(nextList);

                // Update user counts
                const nextRoles = rolesData.map((r) => {
                  const count = nextList.filter((s) => s.role === r.name).length;
                  return { ...r, users: count };
                });
                setRolesData(nextRoles);

                try {
                  localStorage.setItem('moliaan_staff_members', JSON.stringify(nextList));
                  localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
                } catch (err) {
                  // ignore
                }

                setActiveModal(null);
                playSuccessChime();
                showToast(`Employee ${name} added successfully`);
              }}
              className="p-4 space-y-3 text-xs"
            >
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  name="staffName"
                  type="text"
                  required
                  placeholder="e.g. Vikramaditya Rathore"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    name="staffEmail"
                    type="email"
                    placeholder="vikram@moliaanhotel.com"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    name="staffPhone"
                    type="text"
                    placeholder="+91 98260 00000"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Assigned Role
                  </label>
                  <MoliaanSelect
                    name="staffRole"
                    value="Front Office"
                    options={rolesData.map((r) => ({ value: r.name, label: r.name }))}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Department
                  </label>
                  <MoliaanSelect
                    name="staffDepartment"
                    value="Front Desk"
                    options={[
                      { value: 'Front Desk', label: 'Front Desk' },
                      { value: 'Restaurant', label: 'Restaurant' },
                      { value: 'Kitchen', label: 'Kitchen' },
                      { value: 'Housekeeping', label: 'Housekeeping' },
                      { value: 'Management', label: 'Management' },
                    ]}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
