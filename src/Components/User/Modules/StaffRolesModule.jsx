import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  ShieldCheck,
  Shield,
  ShieldAlert,
  Users,
  User,
  UserPlus,
  UserCheck,
  Check,
  CheckCircle2,
  Lock,
  Unlock,
  Key,
  Plus,
  Trash2,
  Edit,
  RotateCcw,
  Search,
  Printer,
  X,
  Clock,
  History,
  Phone,
  ArrowRight,
  Eye,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  Calendar,
  CalendarCheck2,
  Utensils,
  ChefHat,
  ShoppingCart,
  Truck,
  Sparkles,
  Wrench,
  CreditCard,
  Receipt,
  BarChart3,
  Settings,
  LayoutDashboard,
  AlertTriangle,
  FileText,
  Building,
  Save,
  CheckSquare,
  Square
} from 'lucide-react';

/* =========================================================================
 * 1. 15 STANDARD HOTEL ERP MODULES PERMISSIONS REGISTRY
 * ========================================================================= */
const HOTEL_MODULES = [
  { key: 'dashboard', name: 'Dashboard', fullName: 'Dashboard & KPI Telemetry', icon: LayoutDashboard, desc: 'Property overview, arrivals/departures, live revenue and occupancy stats' },
  { key: 'frontDesk', name: 'Front Desk', fullName: 'Front Desk Operations', icon: Calendar, desc: 'Live desk check-in, keycard issuance and front desk day ledger' },
  { key: 'reservations', name: 'Reservations', fullName: 'Reservations & Bookings', icon: CalendarCheck2, desc: 'Room booking calendar, advance deposits and channel bookings' },
  { key: 'restaurantPOS', name: 'Restaurant POS', fullName: 'Restaurant POS & Dining', icon: Utensils, desc: 'Table management, billing orders and KOT generation' },
  { key: 'kitchenKDS', name: 'Kitchen Orders (KDS)', fullName: 'Kitchen Display & KOT Tickets', icon: ChefHat, desc: 'Kitchen order dispatch, prep queue and live chef display' },
  { key: 'stockInventory', name: 'Stock & Inventory', fullName: 'Stock Items & Material Inventory', icon: ShoppingCart, desc: 'Item catalog, stock-in/out, reorder thresholds and material audits' },
  { key: 'suppliersLedger', name: 'Suppliers & Ledger', fullName: 'Suppliers & Purchase Ledger', icon: Truck, desc: 'Vendor records, purchase invoices and payment settlements' },
  { key: 'roomCleaning', name: 'Room Cleaning', fullName: 'Room Cleaning & Housekeeping KDS', icon: Sparkles, desc: 'Turnaround statuses, cleaning checklists and floor inspections' },
  { key: 'maintenance', name: 'Maintenance', fullName: 'Asset Repairs & Engineering', icon: Wrench, desc: 'Work requests, asset repairs and equipment AMC schedule' },
  { key: 'cashRegister', name: 'Cash Register', fullName: 'Cash Register & Shift Handover', icon: CreditCard, desc: 'Drawer balancing, denominations, payouts and closing slips' },
  { key: 'dailyExpenses', name: 'Daily Expenses', fullName: 'Daily Expenses & Outflows', icon: Receipt, desc: 'Petty cash disbursements, payment vouchers and daybook ledger' },
  { key: 'reportsAnalytics', name: 'Reports & Analytics', fullName: 'Reports & Night Audit', icon: BarChart3, desc: 'Financial audits, sales summaries, night audits and tax reports' },
  { key: 'guestDirectory', name: 'Guest Directory', fullName: 'Guest Directory & Profiles', icon: Users, desc: 'Guest dossiers, stay histories, documents and preferences' },
  { key: 'staffRoles', name: 'Staff & Roles', fullName: 'Staff Directory & RBAC Security', icon: Shield, desc: 'Staff directory, security roles and granular authorization' },
  { key: 'hotelSettings', name: 'Hotel Settings', fullName: 'Hotel Settings & System Config', icon: Settings, desc: 'Property details, room categories, pricing and tax setup' }
];

/* =========================================================================
 * 2. 5 STANDARD OPERATIONAL ROLES
 * ========================================================================= */
const INITIAL_ROLES = [
  {
    id: 1,
    name: 'Admin',
    color: 'rose',
    description: 'Full system administrator. Unrestricted access to all modules and configurations.',
    users: 2,
    status: 'Active',
    secId: 'SEC-01',
    clearance: 'SuperAdmin Level 4',
    deleteClearance: 'Full Clearance'
  },
  {
    id: 2,
    name: 'Front Office',
    color: 'blue',
    description: 'Front desk operations, check-in/out, reservations, guest dossiers and folio.',
    users: 5,
    status: 'Active',
    secId: 'SEC-02',
    clearance: 'Operational Level 2',
    deleteClearance: 'Restricted (Requires Manager OTP)'
  },
  {
    id: 3,
    name: 'Restaurant POS',
    color: 'amber',
    description: 'POS table billing, guest meal tickets, dining orders and steward order dispatch.',
    users: 4,
    status: 'Active',
    secId: 'SEC-03',
    clearance: 'Operational Level 1',
    deleteClearance: 'Restricted (Requires Manager OTP)'
  },
  {
    id: 4,
    name: 'Kitchen / Chef',
    color: 'orange',
    description: 'Kitchen Order Tickets (KOT), prep queue pipeline and live display (KDS).',
    users: 3,
    status: 'Active',
    secId: 'SEC-04',
    clearance: 'Kitchen Crew L1',
    deleteClearance: 'No Delete Access'
  },
  {
    id: 5,
    name: 'Housekeeping Supervisor',
    color: 'emerald',
    description: 'Room cleaning turnaround assignments, room statuses, floor inspection and linen.',
    users: 4,
    status: 'Active',
    secId: 'SEC-05',
    clearance: 'Facility Level 1',
    deleteClearance: 'No Delete Access'
  }
];

/* =========================================================================
 * 3. DEFAULT RBAC PERMISSION MATRIX FOR ALL 5 ROLES
 * ========================================================================= */
const DEFAULT_RBAC_PERMISSIONS = {
  Admin: {
    dashboard: { view: true, add: true, edit: true, delete: true },
    frontDesk: { view: true, add: true, edit: true, delete: true },
    reservations: { view: true, add: true, edit: true, delete: true },
    restaurantPOS: { view: true, add: true, edit: true, delete: true },
    kitchenKDS: { view: true, add: true, edit: true, delete: true },
    stockInventory: { view: true, add: true, edit: true, delete: true },
    suppliersLedger: { view: true, add: true, edit: true, delete: true },
    roomCleaning: { view: true, add: true, edit: true, delete: true },
    maintenance: { view: true, add: true, edit: true, delete: true },
    cashRegister: { view: true, add: true, edit: true, delete: true },
    dailyExpenses: { view: true, add: true, edit: true, delete: true },
    reportsAnalytics: { view: true, add: true, edit: true, delete: true },
    guestDirectory: { view: true, add: true, edit: true, delete: true },
    staffRoles: { view: true, add: true, edit: true, delete: true },
    hotelSettings: { view: true, add: true, edit: true, delete: true }
  },
  'Front Office': {
    dashboard: { view: true, add: false, edit: false, delete: false },
    frontDesk: { view: true, add: true, edit: true, delete: false },
    reservations: { view: true, add: true, edit: true, delete: false },
    restaurantPOS: { view: false, add: false, edit: false, delete: false },
    kitchenKDS: { view: false, add: false, edit: false, delete: false },
    stockInventory: { view: true, add: false, edit: false, delete: false },
    suppliersLedger: { view: false, add: false, edit: false, delete: false },
    roomCleaning: { view: true, add: true, edit: true, delete: false },
    maintenance: { view: true, add: true, edit: false, delete: false },
    cashRegister: { view: true, add: true, edit: true, delete: false },
    dailyExpenses: { view: true, add: false, edit: false, delete: false },
    reportsAnalytics: { view: true, add: false, edit: false, delete: false },
    guestDirectory: { view: true, add: true, edit: true, delete: false },
    staffRoles: { view: true, add: false, edit: false, delete: false },
    hotelSettings: { view: false, add: false, edit: false, delete: false }
  },
  'Restaurant POS': {
    dashboard: { view: true, add: false, edit: false, delete: false },
    frontDesk: { view: false, add: false, edit: false, delete: false },
    reservations: { view: false, add: false, edit: false, delete: false },
    restaurantPOS: { view: true, add: true, edit: true, delete: false },
    kitchenKDS: { view: true, add: true, edit: false, delete: false },
    stockInventory: { view: true, add: false, edit: false, delete: false },
    suppliersLedger: { view: false, add: false, edit: false, delete: false },
    roomCleaning: { view: false, add: false, edit: false, delete: false },
    maintenance: { view: false, add: false, edit: false, delete: false },
    cashRegister: { view: true, add: true, edit: false, delete: false },
    dailyExpenses: { view: false, add: false, edit: false, delete: false },
    reportsAnalytics: { view: true, add: false, edit: false, delete: false },
    guestDirectory: { view: true, add: false, edit: false, delete: false },
    staffRoles: { view: false, add: false, edit: false, delete: false },
    hotelSettings: { view: false, add: false, edit: false, delete: false }
  },
  'Kitchen / Chef': {
    dashboard: { view: true, add: false, edit: false, delete: false },
    frontDesk: { view: false, add: false, edit: false, delete: false },
    reservations: { view: false, add: false, edit: false, delete: false },
    restaurantPOS: { view: false, add: false, edit: false, delete: false },
    kitchenKDS: { view: true, add: false, edit: true, delete: false },
    stockInventory: { view: true, add: false, edit: true, delete: false },
    suppliersLedger: { view: false, add: false, edit: false, delete: false },
    roomCleaning: { view: false, add: false, edit: false, delete: false },
    maintenance: { view: true, add: true, edit: false, delete: false },
    cashRegister: { view: false, add: false, edit: false, delete: false },
    dailyExpenses: { view: false, add: false, edit: false, delete: false },
    reportsAnalytics: { view: false, add: false, edit: false, delete: false },
    guestDirectory: { view: false, add: false, edit: false, delete: false },
    staffRoles: { view: false, add: false, edit: false, delete: false },
    hotelSettings: { view: false, add: false, edit: false, delete: false }
  },
  'Housekeeping Supervisor': {
    dashboard: { view: true, add: false, edit: false, delete: false },
    frontDesk: { view: false, add: false, edit: false, delete: false },
    reservations: { view: false, add: false, edit: false, delete: false },
    restaurantPOS: { view: false, add: false, edit: false, delete: false },
    kitchenKDS: { view: false, add: false, edit: false, delete: false },
    stockInventory: { view: true, add: false, edit: false, delete: false },
    suppliersLedger: { view: false, add: false, edit: false, delete: false },
    roomCleaning: { view: true, add: true, edit: true, delete: false },
    maintenance: { view: true, add: true, edit: false, delete: false },
    cashRegister: { view: false, add: false, edit: false, delete: false },
    dailyExpenses: { view: false, add: false, edit: false, delete: false },
    reportsAnalytics: { view: false, add: false, edit: false, delete: false },
    guestDirectory: { view: false, add: false, edit: false, delete: false },
    staffRoles: { view: false, add: false, edit: false, delete: false },
    hotelSettings: { view: false, add: false, edit: false, delete: false }
  }
};

/* =========================================================================
 * 4. 18 REALISTIC MOCK STAFF MEMBERS LINKED TO ROLES
 * ========================================================================= */
const INITIAL_STAFF_MEMBERS = [
  // Admin (2)
  { id: 1, name: 'Amit Gupta', code: 'EMP-101', role: 'Admin', department: 'Management', phone: '+91 97558 99499', email: 'amit.gupta@moliaanhotel.com', shift: 'General (09:00 - 18:00)', terminal: 'ADMIN-DESK-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces' },
  { id: 2, name: 'Rajesh Singhania', code: 'EMP-102', role: 'Admin', department: 'Management', phone: '+91 98260 99881', email: 'rajesh.singhania@moliaanhotel.com', shift: 'Executive Shift', terminal: 'ADMIN-DESK-02', isActive: true, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces' },
  // Front Office (5)
  { id: 3, name: 'Rahul Sharma', code: 'EMP-201', role: 'Front Office', department: 'Front Desk', phone: '+91 98260 12345', email: 'rahul.sharma@moliaanhotel.com', shift: 'Morning (07:00 - 15:30)', terminal: 'FD-STATION-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces' },
  { id: 4, name: 'Pooja Jain', code: 'EMP-202', role: 'Front Office', department: 'Front Desk', phone: '+91 93045 12345', email: 'pooja.jain@moliaanhotel.com', shift: 'Evening (15:00 - 23:30)', terminal: 'FD-STATION-02', isActive: true, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces' },
  { id: 5, name: 'Priya Mehra', code: 'EMP-203', role: 'Front Office', department: 'Front Desk', phone: '+91 94250 88214', email: 'priya.mehra@moliaanhotel.com', shift: 'Morning (07:00 - 15:30)', terminal: 'FD-STATION-03', isActive: true, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces' },
  { id: 6, name: 'Arjun Nair', code: 'EMP-204', role: 'Front Office', department: 'Front Desk', phone: '+91 98765 43210', email: 'arjun.nair@moliaanhotel.com', shift: 'Night (23:00 - 07:30)', terminal: 'FD-STATION-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=faces' },
  { id: 7, name: 'Kavita Sen', code: 'EMP-205', role: 'Front Office', department: 'Front Desk', phone: '+91 97112 33445', email: 'kavita.sen@moliaanhotel.com', shift: 'General (10:00 - 18:30)', terminal: 'FD-STATION-02', isActive: true, avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=faces' },
  // Restaurant POS (4)
  { id: 8, name: 'Neha Gupta', code: 'EMP-301', role: 'Restaurant POS', department: 'Restaurant', phone: '+91 91023 45678', email: 'neha.gupta@moliaanhotel.com', shift: 'Lunch (11:00 - 19:30)', terminal: 'POS-TABLE-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces' },
  { id: 9, name: 'Rohit Joshi', code: 'EMP-302', role: 'Restaurant POS', department: 'Restaurant', phone: '+91 98114 77221', email: 'rohit.joshi@moliaanhotel.com', shift: 'Dinner (17:00 - 01:00)', terminal: 'POS-BAR-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=faces' },
  { id: 10, name: 'Sunil Kapoor', code: 'EMP-303', role: 'Restaurant POS', department: 'Restaurant', phone: '+91 99231 44556', email: 'sunil.kapoor@moliaanhotel.com', shift: 'Breakfast (06:30 - 15:00)', terminal: 'POS-TABLE-02', isActive: true, avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=faces' },
  { id: 11, name: 'Anita Roy', code: 'EMP-304', role: 'Restaurant POS', department: 'Restaurant', phone: '+91 98334 55667', email: 'anita.roy@moliaanhotel.com', shift: 'Dinner (18:00 - 02:00)', terminal: 'POS-TABLE-03', isActive: true, avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=100&h=100&fit=crop&crop=faces' },
  // Kitchen / Chef (3)
  { id: 12, name: 'Suresh Verma', code: 'EMP-401', role: 'Kitchen / Chef', department: 'Kitchen', phone: '+91 98930 11223', email: 'suresh.verma@moliaanhotel.com', shift: 'Head Chef (08:00 - 17:00)', terminal: 'KDS-MAIN-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=faces' },
  { id: 13, name: 'Manoj Kumar', code: 'EMP-402', role: 'Kitchen / Chef', department: 'Kitchen', phone: '+91 97551 22334', email: 'manoj.kumar@moliaanhotel.com', shift: 'Line Cook (12:00 - 21:00)', terminal: 'KDS-PANTRY-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces' },
  { id: 14, name: 'Ramesh Patel', code: 'EMP-403', role: 'Kitchen / Chef', department: 'Kitchen', phone: '+91 98223 66778', email: 'ramesh.patel@moliaanhotel.com', shift: 'Pastry & Prep (06:00 - 15:00)', terminal: 'KDS-BAKERY-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=100&h=100&fit=crop&crop=faces' },
  // Housekeeping Supervisor (4)
  { id: 15, name: 'Sunita Rao', code: 'EMP-501', role: 'Housekeeping Supervisor', department: 'Housekeeping', phone: '+91 98450 11229', email: 'sunita.rao@moliaanhotel.com', shift: 'Morning (07:30 - 16:00)', terminal: 'HK-DESK-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=faces' },
  { id: 16, name: 'Mohan Lal', code: 'EMP-502', role: 'Housekeeping Supervisor', department: 'Housekeeping', phone: '+91 98711 22334', email: 'mohan.lal@moliaanhotel.com', shift: 'Day Shift (08:00 - 16:30)', terminal: 'HK-MOBILE-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop&crop=faces' },
  { id: 17, name: 'Geeta Devi', code: 'EMP-503', role: 'Housekeeping Supervisor', department: 'Housekeeping', phone: '+91 97120 44556', email: 'geeta.devi@moliaanhotel.com', shift: 'Evening (14:00 - 22:30)', terminal: 'HK-MOBILE-02', isActive: true, avatar: 'https://images.unsplash.com/photo-1534751516642-a171edd270f9?w=100&h=100&fit=crop&crop=faces' },
  { id: 18, name: 'Deepak Yadav', code: 'EMP-504', role: 'Housekeeping Supervisor', department: 'Housekeeping', phone: '+91 99881 22334', email: 'deepak.yadav@moliaanhotel.com', shift: 'Night Linen (22:00 - 06:30)', terminal: 'HK-LINEN-01', isActive: true, avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=100&h=100&fit=crop&crop=faces' }
];

/* =========================================================================
 * 5. INITIAL AUDIT LOGS
 * ========================================================================= */
const INITIAL_AUDIT_LOGS = [
  { id: 1, user: 'Amit Gupta', action: 'Granted Full Access across all 15 modules', role: 'Admin', time: '12 mins ago', date: '05 Nov 2026 15:45', status: 'Success', terminal: 'ADMIN-DESK-01' },
  { id: 2, user: 'Amit Gupta', action: 'Updated Front Office Payments read/write clearance', role: 'Front Office', time: '45 mins ago', date: '05 Nov 2026 15:12', status: 'Success', terminal: 'ADMIN-DESK-01' },
  { id: 3, user: 'Rajesh Singhania', action: 'Revoked delete permissions on Housekeeping & Maintenance', role: 'Housekeeping Supervisor', time: '2 hours ago', date: '05 Nov 2026 13:50', status: 'Policy Enforced', terminal: 'ADMIN-DESK-02' },
  { id: 4, user: 'Rahul Sharma', action: 'Shift handover reconciled & balance confirmed (₹19,850)', role: 'Front Office', time: '3 hours ago', date: '05 Nov 2026 12:40', status: 'Audited', terminal: 'FD-STATION-01' },
  { id: 5, user: 'System Service', action: 'Zero Trust Security Hash & Immutable RBAC Sync', role: 'All Roles', time: 'Yesterday', date: '04 Nov 2026 23:59', status: 'System Verified', terminal: 'SRV-DAEMON' }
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
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  } catch (e) {
    // Ignore audio context block
  }
};

export default function StaffRolesModule() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify = () => {} } = useHotelContext() || {};

  // Navigation Tabs: 'DIRECTORY' (Alt+1) | 'RBAC' (Alt+2) | 'AUDIT' (Alt+3)
  const [activeTab, setActiveTab] = useState('RBAC');

  // Property Metadata for Printable Audit Sheet
  const hotelMeta = useMemo(() => ({
    name: 'ABC Grand Hotel',
    gstin: '08AAAAA0000A1Z5',
    address: 'Station Road, Civil Lines, Chhindwara, MP - 480001',
    phone: '+91 7162 245678',
    manager: 'Rahul Sharma'
  }), []);

  // Roles Catalog State
  const [rolesData, setRolesData] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_roles_data') || localStorage.getItem('moliaan_roles_data_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load roles data', e);
    }
    return INITIAL_ROLES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_roles_data', JSON.stringify(rolesData));
      localStorage.setItem('moliaan_roles_data_v2', JSON.stringify(rolesData));
    } catch (e) {
      console.warn('Could not save roles data', e);
    }
  }, [rolesData]);

  // Selected Role Name in RBAC Tab
  const [selectedRole, setSelectedRole] = useState('Front Office');

  // All Roles Permissions Matrix
  const [allRolesPermissions, setAllRolesPermissions] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_rbac_roles') || localStorage.getItem('moliaan_rbac_roles_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load permissions matrix', e);
    }
    return DEFAULT_RBAC_PERMISSIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(allRolesPermissions));
      localStorage.setItem('moliaan_rbac_roles_v2', JSON.stringify(allRolesPermissions));
    } catch (e) {
      console.warn('Could not save permissions matrix', e);
    }
  }, [allRolesPermissions]);

  // Working permissions copy for the currently selected role
  const [workingPermissions, setWorkingPermissions] = useState(() => {
    const roleKey = 'Front Office';
    const existing = DEFAULT_RBAC_PERMISSIONS[roleKey] || DEFAULT_RBAC_PERMISSIONS.Admin;
    return JSON.parse(JSON.stringify(existing));
  });

  // Track if current role's working copy has unsaved changes
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // When selected role changes, load its working permissions
  useEffect(() => {
    const roleKey = selectedRole;
    const existing = allRolesPermissions[roleKey] || DEFAULT_RBAC_PERMISSIONS[roleKey] || DEFAULT_RBAC_PERMISSIONS.Admin;
    setWorkingPermissions(JSON.parse(JSON.stringify(existing)));
    setHasUnsavedChanges(false);
  }, [selectedRole, allRolesPermissions]);

  // Staff Members State
  const [staffMembers, setStaffMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_staff_directory') || localStorage.getItem('moliaan_staff_directory_v2');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load staff directory', e);
    }
    return INITIAL_STAFF_MEMBERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_staff_directory', JSON.stringify(staffMembers));
      localStorage.setItem('moliaan_staff_directory_v2', JSON.stringify(staffMembers));
    } catch (e) {
      console.warn('Could not save staff directory', e);
    }
  }, [staffMembers]);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_rbac_audit_logs');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load audit logs', e);
    }
    return INITIAL_AUDIT_LOGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_rbac_audit_logs', JSON.stringify(auditLogs));
    } catch (e) {
      console.warn('Could not save audit logs', e);
    }
  }, [auditLogs]);

  // Search and Filter States for Directory and Audit
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [staffDeptFilter, setStaffDeptFilter] = useState('All Departments');
  const [staffRoleFilter, setStaffRoleFilter] = useState('All Roles');
  const [auditSearchQuery, setAuditSearchQuery] = useState('');

  // Modals State
  const [isNewRoleModalOpen, setIsNewRoleModalOpen] = useState(false);
  const [isAssignStaffModalOpen, setIsAssignStaffModalOpen] = useState(false);
  const [isNewStaffModalOpen, setIsNewStaffModalOpen] = useState(false);
  const [resetPinStaff, setResetPinStaff] = useState(null);
  const [pinForm, setPinForm] = useState({ pin: '4821', tempPassword: '' });

  // Form Drafts
  const [newRoleForm, setNewRoleForm] = useState({
    name: '',
    description: '',
    baseTemplate: 'Front Office',
    clearance: 'Operational Level 2'
  });

  const [newStaffForm, setNewStaffForm] = useState({
    name: '',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '',
    email: '',
    shift: 'Morning (07:00 - 15:30)',
    terminal: 'FD-STATION-01'
  });

  // Keyboard Focused Cell in Permissions Matrix: { row: 0..14, col: 0..3 }
  const [focusedCell, setFocusedCell] = useState({ row: 0, col: 0 });
  const matrixTableRef = useRef(null);

  // Active Role Object
  const currentRoleObj = useMemo(() => {
    return rolesData.find(r => r.name === selectedRole) || rolesData[0] || INITIAL_ROLES[0];
  }, [rolesData, selectedRole]);

  // Personnel assigned to current role
  const assignedPersonnel = useMemo(() => {
    return staffMembers.filter(s => s.role === selectedRole);
  }, [staffMembers, selectedRole]);

  // Dynamic Workspace Count for current role
  const activeWorkspacesCount = useMemo(() => {
    return HOTEL_MODULES.filter(m => {
      const p = workingPermissions[m.key];
      return p && (p.view || p.add || p.edit || p.delete);
    }).length;
  }, [workingPermissions]);

  // =========================================================================
  // RBAC PERMISSION TOGGLE & TEMPLATE HANDLERS
  // =========================================================================
  const togglePermission = useCallback((moduleKey, permType) => {
    setWorkingPermissions(prev => {
      const modObj = prev[moduleKey] || { view: false, add: false, edit: false, delete: false };
      const nextVal = !modObj[permType];
      const updatedMod = { ...modObj, [permType]: nextVal };

      // If granting add/edit/delete, automatically grant view
      if (nextVal && permType !== 'view') {
        updatedMod.view = true;
      }
      // If revoking view, automatically revoke add/edit/delete
      if (!nextVal && permType === 'view') {
        updatedMod.add = false;
        updatedMod.edit = false;
        updatedMod.delete = false;
      }

      return {
        ...prev,
        [moduleKey]: updatedMod
      };
    });
    setHasUnsavedChanges(true);
  }, []);

  // Quick Template: Grant All (Ctrl+A)
  const handleGrantAll = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: true, edit: true, delete: true };
    });
    setWorkingPermissions(updated);
    setHasUnsavedChanges(true);
    if (notify) notify('All 15 module permissions granted for ' + selectedRole, 'info');
  }, [selectedRole, notify]);

  // Quick Template: Revoke All (Ctrl+R)
  const handleRevokeAll = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: false, add: false, edit: false, delete: false };
    });
    setWorkingPermissions(updated);
    setHasUnsavedChanges(true);
    if (notify) notify('All module permissions revoked for ' + selectedRole, 'info');
  }, [selectedRole, notify]);

  // Quick Template: View Only
  const handleTemplateViewOnly = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: false, edit: false, delete: false };
    });
    setWorkingPermissions(updated);
    setHasUnsavedChanges(true);
    if (notify) notify('Applied "View Only" template for ' + selectedRole, 'info');
  }, [selectedRole, notify]);

  // Quick Template: Manager
  const handleTemplateManager = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: true, edit: true, delete: false };
    });
    setWorkingPermissions(updated);
    setHasUnsavedChanges(true);
    if (notify) notify('Applied "Manager (Read/Write)" template for ' + selectedRole, 'info');
  }, [selectedRole, notify]);

  // =========================================================================
  // STEP 4: SAVE MATRIX & REST SCHEMA PERSISTENCE (F8)
  // =========================================================================
  const handleSaveMatrix = useCallback(() => {
    // 1. Update allRolesPermissions state & localStorage
    const nextAllRoles = {
      ...allRolesPermissions,
      [selectedRole]: workingPermissions
    };
    setAllRolesPermissions(nextAllRoles);
    try {
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(nextAllRoles));
      localStorage.setItem('moliaan_rbac_roles_v2', JSON.stringify(nextAllRoles));
    } catch (e) {
      console.warn('Could not save moliaan_rbac_roles', e);
    }

    // 2. Format Clean REST Data Schema for Backend API Integration
    const permMap = {};
    HOTEL_MODULES.forEach(m => {
      const p = workingPermissions[m.key] || { view: false, add: false, edit: false, delete: false };
      permMap[m.key] = {
        read: Boolean(p.view),
        create: Boolean(p.add),
        update: Boolean(p.edit),
        delete: Boolean(p.delete)
      };
    });

    const restPayload = {
      roleId: 'ROLE-' + selectedRole.toUpperCase().replace(/[^A-Z0-9]+/g, '-'),
      roleName: selectedRole,
      permissions: permMap,
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem('moliaan_rbac_permissions', JSON.stringify(restPayload));
    } catch (e) {
      console.warn('Could not save moliaan_rbac_permissions', e);
    }

    // 3. Log into Audit Trail
    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: 'Updated authorization matrix (' + activeWorkspacesCount + '/15 modules active)',
      role: selectedRole,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    // 4. Feedback
    setHasUnsavedChanges(false);
    playSuccessChime();
    if (notify) notify('RBAC authorization matrix saved & verified for ' + selectedRole, 'success');
  }, [allRolesPermissions, selectedRole, workingPermissions, activeWorkspacesCount, notify]);

  // Submit New Role
  const handleCreateNewRole = (e) => {
    if (e) e.preventDefault();
    const trimmed = newRoleForm.name.trim();
    if (!trimmed) {
      if (notify) notify('Please enter a role name', 'error');
      return;
    }
    if (rolesData.some(r => r.name.toLowerCase() === trimmed.toLowerCase())) {
      if (notify) notify('A role with this name already exists', 'error');
      return;
    }

    const templateSource = allRolesPermissions[newRoleForm.baseTemplate] || DEFAULT_RBAC_PERMISSIONS['Front Office'];
    const newPermCopy = JSON.parse(JSON.stringify(templateSource));

    const newRole = {
      id: rolesData.length + 1,
      name: trimmed,
      color: 'indigo',
      description: newRoleForm.description.trim() || 'Custom operational hotel security role.',
      users: 0,
      status: 'Active',
      secId: 'SEC-0' + (rolesData.length + 1),
      clearance: newRoleForm.clearance,
      deleteClearance: 'Restricted (Requires Manager OTP)'
    };

    const nextRoles = [...rolesData, newRole];
    setRolesData(nextRoles);
    const updatedPerms = {
      ...allRolesPermissions,
      [trimmed]: newPermCopy
    };
    setAllRolesPermissions(updatedPerms);
    try {
      localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_roles_data_v2', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(updatedPerms));
      localStorage.setItem('moliaan_rbac_roles_v2', JSON.stringify(updatedPerms));
    } catch (err) {
      console.warn('Could not save new role', err);
    }

    setSelectedRole(trimmed);
    setWorkingPermissions(newPermCopy);
    setIsNewRoleModalOpen(false);
    setNewRoleForm({
      name: '',
      description: '',
      baseTemplate: 'Front Office',
      clearance: 'Operational Level 2'
    });

    // Audit Log
    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: `Created new operational security role: ${trimmed}`,
      role: trimmed,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    playSuccessChime();
    if (notify) notify('Successfully created role "' + trimmed + '"', 'success');
  };

  // Submit New Staff Member
  const handleCreateNewStaff = (e) => {
    if (e) e.preventDefault();
    if (!newStaffForm.name.trim() || !newStaffForm.phone.trim()) {
      if (notify) notify('Please fill all required staff details', 'error');
      return;
    }

    const newStaff = {
      id: staffMembers.length + 1,
      name: newStaffForm.name.trim(),
      code: 'EMP-' + (300 + staffMembers.length + 1),
      role: newStaffForm.role,
      department: newStaffForm.department,
      phone: newStaffForm.phone.trim(),
      email: newStaffForm.email.trim() || (newStaffForm.name.toLowerCase().replace(/\s+/g, '.') + '@moliaanhotel.com'),
      shift: newStaffForm.shift,
      terminal: newStaffForm.terminal || 'FD-STATION-01',
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces'
    };

    const nextStaffList = [newStaff, ...staffMembers];
    setStaffMembers(nextStaffList);
    // Increment users count in role
    const nextRoles = rolesData.map(r => r.name === newStaff.role ? { ...r, users: r.users + 1 } : r);
    setRolesData(nextRoles);
    try {
      localStorage.setItem('moliaan_staff_directory', JSON.stringify(nextStaffList));
      localStorage.setItem('moliaan_staff_directory_v2', JSON.stringify(nextStaffList));
      localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_roles_data_v2', JSON.stringify(nextRoles));
    } catch (err) {
      console.warn('Could not save new staff member', err);
    }

    setIsNewStaffModalOpen(false);
    setNewStaffForm({
      name: '',
      role: 'Front Office',
      department: 'Front Desk',
      phone: '',
      email: '',
      shift: 'Morning (07:00 - 15:30)',
      terminal: 'FD-STATION-01'
    });

    // Audit Log
    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: `Registered new staff member ${newStaff.name} (${newStaff.code}) assigned to ${newStaff.role}`,
      role: newStaff.role,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    playSuccessChime();
    if (notify) notify('Staff member ' + newStaff.name + ' registered and assigned to ' + newStaff.role, 'success');
  };

  // Toggle staff Active / Suspended status
  const handleToggleStaffStatus = useCallback((staffId) => {
    let updatedStaffName = '';
    let newStatus = false;
    const nextStaffList = staffMembers.map(s => {
      if (s.id === staffId) {
        updatedStaffName = s.name;
        newStatus = !s.isActive;
        return { ...s, isActive: newStatus };
      }
      return s;
    });
    setStaffMembers(nextStaffList);
    try {
      localStorage.setItem('moliaan_staff_directory', JSON.stringify(nextStaffList));
      localStorage.setItem('moliaan_staff_directory_v2', JSON.stringify(nextStaffList));
    } catch (err) {
      console.warn('Could not save staff status', err);
    }

    const statusLabel = newStatus ? 'Active' : 'Suspended';
    // Audit Log
    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: `Toggled status to ${statusLabel} for staff member ${updatedStaffName}`,
      role: 'Staff Management',
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (notify) notify(`Staff ${updatedStaffName} is now ${statusLabel}`, newStatus ? 'success' : 'info');
  }, [staffMembers, notify]);

  // Confirm Reset Staff PIN
  const handleConfirmResetPin = (e) => {
    if (e) e.preventDefault();
    if (!resetPinStaff) return;

    const pinToSet = pinForm.pin.trim() || '1234';
    const nextStaffList = staffMembers.map(s => {
      if (s.id === resetPinStaff.id) {
        return { ...s, posPin: pinToSet };
      }
      return s;
    });
    setStaffMembers(nextStaffList);
    try {
      localStorage.setItem('moliaan_staff_directory', JSON.stringify(nextStaffList));
      localStorage.setItem('moliaan_staff_directory_v2', JSON.stringify(nextStaffList));
    } catch (err) {
      console.warn('Could not save staff PIN', err);
    }

    // Audit Log
    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: `Reset POS Login PIN to [${pinToSet}] for ${resetPinStaff.name} (${resetPinStaff.code})`,
      role: resetPinStaff.role,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Security Hash Updated',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    playSuccessChime();
    if (notify) notify(`Security PIN updated for ${resetPinStaff.name} (${pinToSet})`, 'success');
    setResetPinStaff(null);
  };

  // Assign existing staff to current role
  const handleAssignStaffToCurrentRole = (staffId) => {
    let assignedStaffName = '';
    const nextStaffList = staffMembers.map(s => {
      if (s.id === staffId) {
        assignedStaffName = s.name;
        return { ...s, role: selectedRole };
      }
      return s;
    });
    setStaffMembers(nextStaffList);
    // Update counts
    const nextRoles = rolesData.map(r => {
      const count = nextStaffList.filter(s => (s.id === staffId ? selectedRole : s.role) === r.name).length;
      return { ...r, users: count };
    });
    setRolesData(nextRoles);
    try {
      localStorage.setItem('moliaan_staff_directory', JSON.stringify(nextStaffList));
      localStorage.setItem('moliaan_staff_directory_v2', JSON.stringify(nextStaffList));
      localStorage.setItem('moliaan_roles_data', JSON.stringify(nextRoles));
      localStorage.setItem('moliaan_roles_data_v2', JSON.stringify(nextRoles));
    } catch (err) {
      console.warn('Could not save staff assignment', err);
    }

    // Audit log
    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: `Assigned staff member ${assignedStaffName} to security role: ${selectedRole}`,
      role: selectedRole,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    if (notify) notify('Assigned staff member ' + assignedStaffName + ' to ' + selectedRole, 'success');
    setIsAssignStaffModalOpen(false);
  };

  // =========================================================================
  // STEP 3: MOUSE-FREE ERGONOMICS & KEYBOARD NAVIGATION (useEffect)
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // Escape: Close open modals
      if (e.key === 'Escape') {
        if (isNewRoleModalOpen) { setIsNewRoleModalOpen(false); return; }
        if (isAssignStaffModalOpen) { setIsAssignStaffModalOpen(false); return; }
        if (isNewStaffModalOpen) { setIsNewStaffModalOpen(false); return; }
        if (resetPinStaff) { setResetPinStaff(null); return; }
      }

      // F8: Save Matrix Changes
      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveMatrix();
        return;
      }

      // F1 / Alt+N: New Role Modal
      if (e.key === 'F1' || (e.altKey && (e.key === 'n' || e.key === 'N'))) {
        e.preventDefault();
        setIsNewRoleModalOpen(true);
        return;
      }

      // Alt+1: Staff Directory
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        setActiveTab('DIRECTORY');
        return;
      }

      // Alt+2: Security Roles & RBAC
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        setActiveTab('RBAC');
        return;
      }

      // Alt+3: Audit Trail
      if (e.altKey && e.key === '3') {
        e.preventDefault();
        setActiveTab('AUDIT');
        return;
      }

      // Ctrl+P: Print Audit Log (when in AUDIT tab)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P') && !isInput && activeTab === 'AUDIT') {
        e.preventDefault();
        window.print();
        return;
      }

      // Ctrl+A: Grant All (in RBAC tab)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A') && !isInput && activeTab === 'RBAC') {
        e.preventDefault();
        handleGrantAll();
        return;
      }

      // Ctrl+R: Revoke All (in RBAC tab)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R') && !isInput && activeTab === 'RBAC') {
        e.preventDefault();
        handleRevokeAll();
        return;
      }

      if (isInput) return;

      // Matrix Grid Keyboard Navigation (Arrow Keys & Space)
      if (activeTab === 'RBAC' && !isNewRoleModalOpen && !isAssignStaffModalOpen && !isNewStaffModalOpen && !resetPinStaff) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedCell(prev => ({ ...prev, row: Math.max(0, prev.row - 1) }));
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedCell(prev => ({ ...prev, row: Math.min(HOTEL_MODULES.length - 1, prev.row + 1) }));
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setFocusedCell(prev => ({ ...prev, col: Math.max(0, prev.col - 1) }));
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setFocusedCell(prev => ({ ...prev, col: Math.min(3, prev.col + 1) }));
          return;
        }
        if (e.key === ' ') {
          e.preventDefault();
          const targetModule = HOTEL_MODULES[focusedCell.row];
          const permTypes = ['view', 'add', 'edit', 'delete'];
          const targetType = permTypes[focusedCell.col];
          if (targetModule && targetType) {
            togglePermission(targetModule.key, targetType);
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    isNewRoleModalOpen,
    isAssignStaffModalOpen,
    isNewStaffModalOpen,
    resetPinStaff,
    focusedCell,
    handleSaveMatrix,
    handleGrantAll,
    handleRevokeAll,
    togglePermission
  ]);

  // Dynamic Access Level calculation helper
  const getAccessLevelBadge = (p) => {
    if (!p || (!p.view && !p.add && !p.edit && !p.delete)) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
          No Access
        </span>
      );
    }
    if (p.view && p.add && p.edit && p.delete) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Full Access</span>
        </span>
      );
    }
    if (p.view && (p.add || p.edit)) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
          <span>Read &amp; Write</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        <Eye className="w-3 h-3 text-amber-600" />
        <span>View Only</span>
      </span>
    );
  };

  // Filtered Staff Directory
  const filteredStaff = useMemo(() => {
    return staffMembers.filter(s => {
      if (staffDeptFilter !== 'All Departments' && s.department !== staffDeptFilter) {
        return false;
      }
      if (staffRoleFilter !== 'All Roles' && s.role !== staffRoleFilter) {
        return false;
      }
      if (staffSearchQuery.trim()) {
        const q = staffSearchQuery.toLowerCase().trim();
        const mName = (s.name || '').toLowerCase().includes(q);
        const mCode = (s.code || '').toLowerCase().includes(q);
        const mPhone = (s.phone || '').toLowerCase().includes(q);
        const mRole = (s.role || '').toLowerCase().includes(q);
        const mEmail = (s.email || '').toLowerCase().includes(q);
        if (!mName && !mCode && !mPhone && !mRole && !mEmail) return false;
      }
      return true;
    });
  }, [staffMembers, staffDeptFilter, staffRoleFilter, staffSearchQuery]);

  // Filtered Audit Logs
  const filteredAudit = useMemo(() => {
    return auditLogs.filter(log => {
      if (auditSearchQuery.trim()) {
        const q = auditSearchQuery.toLowerCase().trim();
        const mUser = log.user.toLowerCase().includes(q);
        const mAction = log.action.toLowerCase().includes(q);
        const mRole = log.role.toLowerCase().includes(q);
        if (!mUser && !mAction && !mRole) return false;
      }
      return true;
    });
  }, [auditLogs, auditSearchQuery]);

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* =========================================================================
       * STEP 1: HERO ACTION BAR & UNIFIED NAVIGATION TABS (h-12)
       * ========================================================================= */}
      <header className="h-12 px-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 z-10">
        {/* Left Section: ShieldCheck Icon + Title + Live Status Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
            Staff &amp; Security Roles
          </span>
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>● {rolesData.length} Roles Active</span>
          </div>
        </div>

        {/* Center Navigation Tabs: Clean & Aligned */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('DIRECTORY')}
            className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ' + (
              activeTab === 'DIRECTORY'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            )}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>Staff Directory</span>
            <kbd className={'text-[9px] px-1 py-0.2 rounded font-mono ' + (activeTab === 'DIRECTORY' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600')}>
              Alt+1
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('RBAC')}
            className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ' + (
              activeTab === 'RBAC'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            )}
          >
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>Security Roles</span>
            <kbd className={'text-[9px] px-1 py-0.2 rounded font-mono ' + (activeTab === 'RBAC' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600')}>
              Alt+2
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('AUDIT')}
            className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ' + (
              activeTab === 'AUDIT'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            )}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>Audit Trail</span>
            <kbd className={'text-[9px] px-1 py-0.2 rounded font-mono ' + (activeTab === 'AUDIT' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600')}>
              Alt+3
            </kbd>
          </button>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* + New Role */}
          <button
            type="button"
            onClick={() => setIsNewRoleModalOpen(true)}
            className="h-9 px-2.5 rounded-lg whitespace-nowrap bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ New Role</span>
            <kbd className="bg-slate-800 text-slate-300 text-[10px] px-1 py-0.5 rounded font-mono">F1</kbd>
          </button>

          {/* Save Matrix */}
          <button
            type="button"
            onClick={handleSaveMatrix}
            className={'h-9 px-3 rounded-lg whitespace-nowrap text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ' + (
              hasUnsavedChanges
                ? 'bg-indigo-600 hover:bg-indigo-700 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700'
            )}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Matrix</span>
            <kbd className="bg-indigo-700 text-indigo-200 text-[10px] px-1 py-0.5 rounded font-mono">F8</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * STEP 2: SEAMLESS 3-PANEL RBAC WORKSPACE (ZERO WINDOW SCROLL)
       * ========================================================================= */}
      {activeTab === 'RBAC' && (
        <div className="flex-1 flex overflow-hidden">
          {/* =====================================================================
           * 1. LEFT PANEL: ROLES SELECTOR (w-64)
           * ===================================================================== */}
          <aside className="w-64 shrink-0 bg-slate-50/70 p-3 flex flex-col justify-between border-r border-slate-200 overflow-y-auto">
            <div className="space-y-3">
              {/* Header with user count pill */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  System Roles ({rolesData.length})
                </span>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  {staffMembers.length} Users
                </span>
              </div>

              {/* Scrollable Role Cards List */}
              <div className="space-y-2">
                {rolesData.map((role) => {
                  const isSelected = selectedRole === role.name;
                  const userCount = staffMembers.filter(s => s.role === role.name).length;

                  return (
                    <div
                      key={role.id}
                      onClick={() => setSelectedRole(role.name)}
                      className={'p-3 rounded-xl transition-all cursor-pointer ' + (
                        isSelected
                          ? 'bg-white border-2 border-indigo-500 shadow-sm'
                          : 'bg-white/70 hover:bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                      )}
                    >
                      <div className="flex items-start justify-between gap-1.5 min-w-0">
                        <span className={'text-xs font-black truncate ' + (isSelected ? 'text-indigo-950' : 'text-slate-800')}>
                          {role.name}
                        </span>
                        <span className={'text-[10px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ' + (
                          isSelected ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-600'
                        )}>
                          {userCount} users
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {role.description}
                      </p>

                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 text-[10px]">
                        <span className="flex items-center gap-1 font-bold text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>Active</span>
                        </span>
                        <span className="font-mono text-slate-400">{role.secId}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Quick Action */}
            <div className="pt-3 border-t border-slate-200 mt-2">
              <button
                type="button"
                onClick={() => setIsNewRoleModalOpen(true)}
                className="w-full h-8 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Plus className="w-3.5 h-3.5 text-slate-500" />
                <span>Add Custom Role</span>
              </button>
            </div>
          </aside>

          {/* =====================================================================
           * 2. CENTER PANEL: GRANULAR PERMISSION MATRIX (flex-1)
           * ===================================================================== */}
          <main className="flex-1 bg-white flex flex-col overflow-hidden">
            {/* Matrix Sub-Header */}
            <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between gap-2 shrink-0">
              {/* Left: Role Title Pill */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Editing Permissions for:</span>
                <span className="text-xs font-black text-indigo-950 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                  {selectedRole}
                </span>
                {hasUnsavedChanges && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full animate-pulse">
                    ● Unsaved Changes
                  </span>
                )}
              </div>

              {/* Right Quick Template Actions (Neatly Aligned in Single Row) */}
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Grant All */}
                <button
                  type="button"
                  onClick={handleGrantAll}
                  className="h-8 px-2.5 rounded-lg whitespace-nowrap bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                >
                  <Check className="w-3 h-3 text-emerald-700" />
                  <span>Grant All</span>
                  <kbd className="text-[9px] font-mono text-emerald-700 bg-emerald-100 px-1 py-0.5 rounded">Ctrl+A</kbd>
                </button>

                {/* Revoke All */}
                <button
                  type="button"
                  onClick={handleRevokeAll}
                  className="h-8 px-2.5 rounded-lg whitespace-nowrap bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold hover:bg-slate-200 flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                >
                  <X className="w-3 h-3 text-slate-600" />
                  <span>Revoke All</span>
                  <kbd className="text-[9px] font-mono text-slate-600 bg-slate-200 px-1 py-0.5 rounded">Ctrl+R</kbd>
                </button>

                {/* Template: View Only */}
                <button
                  type="button"
                  onClick={handleTemplateViewOnly}
                  className="h-8 px-2.5 rounded-lg whitespace-nowrap bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all shrink-0 cursor-pointer"
                >
                  View Only
                </button>

                {/* Template: Manager */}
                <button
                  type="button"
                  onClick={handleTemplateManager}
                  className="h-8 px-2.5 rounded-lg whitespace-nowrap bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all shrink-0 cursor-pointer"
                >
                  Manager
                </button>
              </div>
            </div>

            {/* Matrix Table: Full Height Scrollable */}
            <div ref={matrixTableRef} className="flex-1 overflow-y-auto p-3">
              <table className="w-full text-left border-collapse text-xs">
                {/* Sticky Header */}
                <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none shadow-2xs">
                  <tr>
                    <th className="py-2.5 px-3 font-bold tracking-tight">MODULE / WORKSPACE</th>
                    <th className="py-2.5 px-2.5 w-24 text-center font-bold tracking-tight">VIEW (READ)</th>
                    <th className="py-2.5 px-2.5 w-24 text-center font-bold tracking-tight">ADD (CREATE)</th>
                    <th className="py-2.5 px-2.5 w-24 text-center font-bold tracking-tight">EDIT (UPDATE)</th>
                    <th className="py-2.5 px-2.5 w-24 text-center font-bold tracking-tight">DELETE (VOID)</th>
                    <th className="py-2.5 px-3 w-32 text-right font-bold tracking-tight">ACCESS LEVEL</th>
                  </tr>
                </thead>

                {/* Table Body: 15 Standard ERP Modules */}
                <tbody className="divide-y divide-slate-100">
                  {HOTEL_MODULES.map((mod, modIdx) => {
                    const perm = workingPermissions[mod.key] || { view: false, add: false, edit: false, delete: false };
                    const ModIcon = mod.icon || Shield;

                    return (
                      <tr key={mod.key} className="hover:bg-slate-50/80 transition-colors">
                        {/* Module Info */}
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                              <ModIcon className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-bold text-xs text-slate-900">{mod.name}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-sm">{mod.desc}</div>
                            </div>
                          </div>
                        </td>

                        {/* View (Read) Cell */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => togglePermission(mod.key, 'view')}
                            className={'w-6 h-6 mx-auto rounded-md transition-all flex items-center justify-center cursor-pointer ' + (
                              perm.view
                                ? 'bg-indigo-600 text-white shadow-2xs'
                                : 'border-2 border-slate-200 bg-white hover:border-slate-300 text-transparent'
                            ) + (focusedCell.row === modIdx && focusedCell.col === 0 ? ' ring-2 ring-indigo-500 ring-offset-1' : '')}
                            title="Toggle Read Permission"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                        </td>

                        {/* Add (Create) Cell */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => togglePermission(mod.key, 'add')}
                            className={'w-6 h-6 mx-auto rounded-md transition-all flex items-center justify-center cursor-pointer ' + (
                              perm.add
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'border-2 border-slate-200 bg-white hover:border-slate-300 text-transparent'
                            ) + (focusedCell.row === modIdx && focusedCell.col === 1 ? ' ring-2 ring-indigo-500 ring-offset-1' : '')}
                            title="Toggle Create Permission"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                        </td>

                        {/* Edit (Update) Cell */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => togglePermission(mod.key, 'edit')}
                            className={'w-6 h-6 mx-auto rounded-md transition-all flex items-center justify-center cursor-pointer ' + (
                              perm.edit
                                ? 'bg-blue-600 text-white shadow-2xs'
                                : 'border-2 border-slate-200 bg-white hover:border-slate-300 text-transparent'
                            ) + (focusedCell.row === modIdx && focusedCell.col === 2 ? ' ring-2 ring-indigo-500 ring-offset-1' : '')}
                            title="Toggle Update Permission"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                        </td>

                        {/* Delete (Void) Cell */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => togglePermission(mod.key, 'delete')}
                            className={'w-6 h-6 mx-auto rounded-md transition-all flex items-center justify-center cursor-pointer ' + (
                              perm.delete
                                ? 'bg-rose-600 text-white shadow-2xs'
                                : 'border-2 border-slate-200 bg-white hover:border-slate-300 text-transparent'
                            ) + (focusedCell.row === modIdx && focusedCell.col === 3 ? ' ring-2 ring-indigo-500 ring-offset-1' : '')}
                            title="Toggle Void/Delete Permission"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                        </td>

                        {/* Access Level Badge */}
                        <td className="py-2 px-3 text-right">
                          {getAccessLevelBadge(perm)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </main>

          {/* =====================================================================
           * 3. RIGHT PANEL: ROLE SUMMARY & ASSIGNED PERSONNEL (w-72)
           * ===================================================================== */}
          <aside className="w-72 shrink-0 bg-slate-50/80 p-3 flex flex-col justify-between border-l border-slate-200 overflow-y-auto">
            <div className="space-y-3.5">
              {/* Live Security Profile Card */}
              <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-800">Security Profile</span>
                  <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-bold">
                    {currentRoleObj.secId}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Active Workspaces:</span>
                    <strong className="text-slate-900 font-bold">{activeWorkspacesCount} / 15 Modules</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Clearance Level:</span>
                    <strong className="text-slate-900 font-bold">{currentRoleObj.clearance || 'Operational Level 2'}</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Delete Clearance:</span>
                    <span className={'text-[10px] font-bold px-1.5 py-0.5 rounded ' + (
                      selectedRole === 'Admin' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                    )}>
                      {currentRoleObj.deleteClearance || 'Requires Manager OTP'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Audit Logging:</span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                      Enforced (Immutable)
                    </span>
                  </div>
                </div>
              </div>

              {/* Assigned Staff Members List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Assigned Personnel ({assignedPersonnel.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAssignStaffModalOpen(true)}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    + Assign Staff
                  </button>
                </div>

                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {assignedPersonnel.length === 0 ? (
                    <div className="py-6 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
                      <Users className="w-6 h-6 mx-auto text-slate-300 mb-1" />
                      <span className="text-xs font-semibold block">No staff assigned</span>
                      <button
                        type="button"
                        onClick={() => setIsAssignStaffModalOpen(true)}
                        className="text-[10px] font-bold text-indigo-600 mt-1 block mx-auto hover:underline"
                      >
                        Assign staff member
                      </button>
                    </div>
                  ) : (
                    assignedPersonnel.map(staff => (
                      <div key={staff.id} className="p-2 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={staff.avatar}
                            alt={staff.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-900 block truncate">{staff.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono block truncate">{staff.phone}</span>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                          <span className="w-1 h-1 rounded-full bg-emerald-500" />
                          <span>Active</span>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Save Trigger: Solid Button */}
            <div className="pt-3 border-t border-slate-200 mt-2">
              <button
                type="button"
                onClick={handleSaveMatrix}
                className="w-full h-9 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes (F8)</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* =========================================================================
       * TAB 1: STAFF DIRECTORY WORKSPACE (Alt+1)
       * ========================================================================= */}
      {activeTab === 'DIRECTORY' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Toolbar */}
          <div className="h-11 px-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 flex-1">
              {/* Search Bar */}
              <div className="relative w-72">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={staffSearchQuery}
                  onChange={(e) => setStaffSearchQuery(e.target.value)}
                  placeholder="Search Staff Name, Code, Phone, Role..."
                  className="w-full h-8 pl-8 pr-7 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 text-slate-800 placeholder-slate-400"
                />
                {staffSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setStaffSearchQuery('')}
                    className="absolute right-1.5 top-1.5 w-5 h-5 z-20 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Department Filter */}
              <select
                value={staffDeptFilter}
                onChange={(e) => setStaffDeptFilter(e.target.value)}
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
              >
                <option value="All Departments">All Departments</option>
                <option value="Management">Management</option>
                <option value="Front Desk">Front Desk</option>
                <option value="Restaurant">Restaurant</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Housekeeping">Housekeeping</option>
              </select>

              {/* Role Filter */}
              <select
                value={staffRoleFilter}
                onChange={(e) => setStaffRoleFilter(e.target.value)}
                className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
              >
                <option value="All Roles">All Roles</option>
                {rolesData.map(r => (
                  <option key={r.name} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* Right: + Add Staff Member */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 mr-2">
                Showing {filteredStaff.length} of {staffMembers.length} staff
              </span>
              <button
                type="button"
                onClick={() => setIsNewStaffModalOpen(true)}
                className="h-8 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add Staff / Employee</span>
              </button>
            </div>
          </div>

          {/* Directory Table */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none">
                <tr>
                  <th className="py-2.5 px-3 font-bold">STAFF MEMBER</th>
                  <th className="py-2.5 px-3 font-bold">EMP CODE</th>
                  <th className="py-2.5 px-3 font-bold">ASSIGNED ROLE</th>
                  <th className="py-2.5 px-3 font-bold">DEPARTMENT</th>
                  <th className="py-2.5 px-3 font-bold">PHONE NUMBER</th>
                  <th className="py-2.5 px-3 font-bold">SHIFT TIMING</th>
                  <th className="py-2.5 px-3 font-bold">PRIMARY TERMINAL</th>
                  <th className="py-2.5 px-3 font-bold text-center">STATUS</th>
                  <th className="py-2.5 px-3 font-bold text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-slate-400">
                      <Users className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
                      <div className="text-sm font-bold text-slate-600">No staff members found</div>
                      <div className="text-xs text-slate-400 mt-0.5">Try clearing your search query or department filter</div>
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map(staff => (
                    <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={staff.avatar}
                            alt={staff.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <span className="font-bold text-xs text-slate-900 block">{staff.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono block">{staff.email}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-mono font-bold text-slate-600">
                        {staff.code}
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="font-bold text-[10px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {staff.role}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 font-medium text-slate-700">
                        {staff.department}
                      </td>

                      <td className="py-2.5 px-3 font-mono text-slate-600">
                        {staff.phone}
                      </td>

                      <td className="py-2.5 px-3 text-slate-600">
                        {staff.shift}
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                        {staff.terminal}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStaffStatus(staff.id)}
                          className={'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ' + (
                            staff.isActive
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                          )}
                          title="Click to toggle Active / Suspended status"
                        >
                          <span className={'w-1.5 h-1.5 rounded-full ' + (staff.isActive ? 'bg-emerald-500' : 'bg-rose-500')} />
                          <span>{staff.isActive ? 'Active' : 'Suspended'}</span>
                        </button>
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setResetPinStaff(staff);
                              setPinForm({ pin: staff.posPin || '4821', tempPassword: '' });
                            }}
                            className="h-7 px-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            title="Reset Login Security PIN / Password"
                          >
                            <Key className="w-3 h-3 text-amber-600" />
                            <span>Reset PIN</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRole(staff.role);
                              setActiveTab('RBAC');
                            }}
                            className="h-7 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            title="View RBAC Permissions Matrix"
                          >
                            <Shield className="w-3 h-3 text-indigo-600" />
                            <span>View RBAC</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
       * TAB 3: AUDIT TRAIL WORKSPACE (Alt+3)
       * ========================================================================= */}
      {activeTab === 'AUDIT' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Toolbar */}
          <div className="h-11 px-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3 shrink-0">
            <div className="relative w-80">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                placeholder="Search User, Action, Role..."
                className="w-full h-8 pl-8 pr-7 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 text-slate-800 placeholder-slate-400"
              />
              {auditSearchQuery && (
                <button type="button" onClick={() => setAuditSearchQuery('')} className="absolute right-2 top-2 z-10 text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 mr-2">
                ● Immutable Audit Trail (Security Hash Verified)
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print Audit Log</span>
                <kbd className="bg-slate-100 text-slate-500 text-[9px] px-1 py-0.5 rounded font-mono">Ctrl+P</kbd>
              </button>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none">
                <tr>
                  <th className="py-2.5 px-3 font-bold w-44">TIMESTAMP &amp; DATE</th>
                  <th className="py-2.5 px-3 font-bold w-48">PERFORMED BY</th>
                  <th className="py-2.5 px-3 font-bold w-44">SECURITY ROLE</th>
                  <th className="py-2.5 px-3 font-bold">ACTION DETAILS</th>
                  <th className="py-2.5 px-3 font-bold w-36">TERMINAL ID</th>
                  <th className="py-2.5 px-3 font-bold w-36 text-right">AUDIT STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAudit.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                      <div>{log.date}</div>
                      <div className="text-[10px] text-slate-400">{log.time}</div>
                    </td>

                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {log.user}
                    </td>

                    <td className="py-2.5 px-3">
                      <span className="font-bold text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                        {log.role}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      {log.action}
                    </td>

                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                      {log.terminal || 'SYSTEM'}
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{log.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 6: BOTTOM HOTKEY TELEMETRY BAR
       * ========================================================================= */}
      <footer className="h-7 shrink-0 bg-slate-900 text-slate-300 px-4 flex items-center justify-between text-[11px] font-mono z-10 border-t border-slate-800 select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+1</kbd> Directory
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+2</kbd> Security Matrix
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+3</kbd> Audit Trail
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F1</kbd> New Role
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F8</kbd> Save Matrix
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Ctrl+A / Ctrl+R</kbd> Grant / Revoke
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Space</kbd> Toggle Cell
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span>Role Policy Enforced</span>
          <span className="text-emerald-400">● 15 Modules RBAC Active</span>
        </div>
      </footer>

      {/* =========================================================================
       * MODAL 1: CREATE NEW ROLE (F1)
       * ========================================================================= */}
      {isNewRoleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span className="font-bold text-sm">Provision Security Role</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewRoleModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleCreateNewRole} className="p-5 space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Role Title / Designation *</label>
                <input
                  type="text"
                  value={newRoleForm.name}
                  onChange={(e) => setNewRoleForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Night Auditor, Beverage Manager, Valet Supervisor"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Inherit Base Permission Template</label>
                <select
                  value={newRoleForm.baseTemplate}
                  onChange={(e) => setNewRoleForm(prev => ({ ...prev, baseTemplate: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                >
                  {rolesData.map(r => <option key={r.name} value={r.name}>{r.name} (Copy Existing Permissions)</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Security Clearance Level</label>
                <select
                  value={newRoleForm.clearance}
                  onChange={(e) => setNewRoleForm(prev => ({ ...prev, clearance: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                >
                  <option value="Operational Level 1">Operational Level 1 (Basic Staff)</option>
                  <option value="Operational Level 2">Operational Level 2 (Front Office / Cashier)</option>
                  <option value="Department Head L3">Department Head L3 (Supervisor / Chef)</option>
                  <option value="Executive Level 4">Executive Level 4 (General Manager)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Role Purpose &amp; Scope</label>
                <textarea
                  value={newRoleForm.description}
                  onChange={(e) => setNewRoleForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief summary of duties and operational permissions..."
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewRoleModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs"
                >
                  Register Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: ASSIGN STAFF TO CURRENT ROLE
       * ========================================================================= */}
      {isAssignStaffModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm">Assign Personnel to {selectedRole}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAssignStaffModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-4 space-y-3 text-xs">
              <p className="text-slate-500">
                Select an existing staff member to grant them the <strong>{selectedRole}</strong> authorization policy:
              </p>

              <div className="space-y-1.5 max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50">
                {staffMembers.map(staff => {
                  const isCurrent = staff.role === selectedRole;
                  return (
                    <div
                      key={staff.id}
                      onClick={() => !isCurrent && handleAssignStaffToCurrentRole(staff.id)}
                      className={'p-2 rounded-lg flex items-center justify-between transition-colors ' + (
                        isCurrent
                          ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 cursor-default'
                          : 'bg-white hover:bg-indigo-50 hover:border-indigo-200 border border-slate-200 cursor-pointer'
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img src={staff.avatar} alt={staff.name} className="w-6 h-6 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <span className="font-bold text-xs text-slate-900 block truncate">{staff.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono block">Current: {staff.role}</span>
                        </div>
                      </div>

                      {isCurrent ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          Assigned
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded hover:bg-indigo-100"
                        >
                          Select
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-between items-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAssignStaffModalOpen(false);
                    setIsNewStaffModalOpen(true);
                  }}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  + Register New Staff Member
                </button>
                <button
                  type="button"
                  onClick={() => setIsAssignStaffModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: REGISTER NEW STAFF MEMBER
       * ========================================================================= */}
      {isNewStaffModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm">Register New Staff Profile</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewStaffModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleCreateNewStaff} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    value={newStaffForm.name}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Ramesh Chandra"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    autoFocus
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Mobile Phone *</label>
                  <input
                    type="text"
                    value={newStaffForm.phone}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="e.g. +91 98260 77112"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Assigned Security Role *</label>
                  <select
                    value={newStaffForm.role}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                  >
                    {rolesData.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Department</label>
                  <select
                    value={newStaffForm.department}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="Front Desk">Front Desk</option>
                    <option value="Restaurant">Restaurant &amp; Bar</option>
                    <option value="Kitchen">Kitchen &amp; F&B</option>
                    <option value="Housekeeping">Housekeeping &amp; Laundry</option>
                    <option value="Maintenance">Maintenance &amp; Engineering</option>
                    <option value="Management">General Management</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Shift Schedule</label>
                  <select
                    value={newStaffForm.shift}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, shift: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="Morning (07:00 - 15:30)">Morning (07:00 - 15:30)</option>
                    <option value="Evening (15:00 - 23:30)">Evening (15:00 - 23:30)</option>
                    <option value="Night (23:00 - 07:30)">Night (23:00 - 07:30)</option>
                    <option value="General (09:00 - 18:00)">General (09:00 - 18:00)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Primary POS / Workstation</label>
                  <input
                    type="text"
                    value={newStaffForm.terminal}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, terminal: e.target.value }))}
                    placeholder="e.g. FD-STATION-01, POS-TABLE-01"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Official Work Email</label>
                <input
                  type="email"
                  value={newStaffForm.email}
                  onChange={(e) => setNewStaffForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="e.g. ramesh.chandra@moliaanhotel.com"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewStaffModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: RESET STAFF SECURITY PIN & CREDENTIALS
       * ========================================================================= */}
      {resetPinStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-sm">Reset Security PIN / Credentials</span>
              </div>
              <button
                type="button"
                onClick={() => setResetPinStaff(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleConfirmResetPin} className="p-5 space-y-3.5 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Staff Member:</span>
                  <strong className="text-slate-900">{resetPinStaff.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Employee Code:</span>
                  <strong className="font-mono text-slate-900">{resetPinStaff.code}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Assigned Role:</span>
                  <strong className="text-indigo-700">{resetPinStaff.role}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Workstation:</span>
                  <strong className="font-mono text-slate-700">{resetPinStaff.terminal || 'General POS'}</strong>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 flex justify-between">
                  <span>New 4-Digit POS Login PIN *</span>
                  <button
                    type="button"
                    onClick={() => {
                      const rand = Math.floor(1000 + Math.random() * 9000).toString();
                      setPinForm(prev => ({ ...prev, pin: rand }));
                    }}
                    className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
                  >
                    Generate Random
                  </button>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={pinForm.pin}
                  onChange={(e) => setPinForm(prev => ({ ...prev, pin: e.target.value.replace(/\D/g, '') }))}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono text-sm tracking-widest text-center font-bold"
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Optional Temporary Password</label>
                <input
                  type="text"
                  value={pinForm.tempPassword}
                  onChange={(e) => setPinForm(prev => ({ ...prev, tempPassword: e.target.value }))}
                  placeholder="Leave blank to preserve current"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResetPinStaff(null)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Confirm PIN Reset</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * DEDICATED PRINTABLE RBAC AUDIT SHEET (@media print)
       * ========================================================================= */}
      <div id="printable-rbac-audit" className="hidden print:block p-6 text-black bg-white">
        <div className="border-b-2 border-black pb-3 mb-4 text-center">
          <h1 className="text-xl font-bold uppercase tracking-wider">{hotelMeta.name}</h1>
          <p className="text-xs text-gray-600">{hotelMeta.address} | Phone: {hotelMeta.phone}</p>
          <p className="text-xs text-gray-600">GSTIN: {hotelMeta.gstin}</p>
          <h2 className="text-sm font-bold uppercase mt-2 tracking-wide text-slate-900 border-t border-gray-300 pt-1">
            RBAC SECURITY AUDIT TRAIL &amp; PERMISSION LOGS
          </h2>
          <div className="flex justify-between text-[10px] text-gray-500 mt-1">
            <span>Generated: {new Date().toLocaleString()}</span>
            <span>Audited By: {hotelMeta.manager} (General Manager)</span>
            <span>Total Records: {filteredAudit.length}</span>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-[10px]">
          <thead>
            <tr className="border-b border-black">
              <th className="py-1 px-1 font-bold">TIMESTAMP</th>
              <th className="py-1 px-1 font-bold">USER</th>
              <th className="py-1 px-1 font-bold">ROLE</th>
              <th className="py-1 px-1 font-bold">ACTION DETAILS</th>
              <th className="py-1 px-1 font-bold">TERMINAL</th>
              <th className="py-1 px-1 font-bold text-right">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredAudit.map((log) => (
              <tr key={log.id}>
                <td className="py-1 px-1 font-mono">{log.date}</td>
                <td className="py-1 px-1 font-bold">{log.user}</td>
                <td className="py-1 px-1">{log.role}</td>
                <td className="py-1 px-1">{log.action}</td>
                <td className="py-1 px-1 font-mono">{log.terminal || 'SYSTEM'}</td>
                <td className="py-1 px-1 text-right font-bold">{log.status}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 pt-4 border-t border-gray-400 flex justify-between text-[9px] text-gray-600">
          <div>System Signature: SHA256-RBAC-ZERO-TRUST-VERIFIED</div>
          <div>Authorized Signatory: _________________________</div>
        </div>
      </div>
    </div>
  );
}
