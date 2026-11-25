import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  ShieldCheck,
  Shield,
  ShieldPlus,
  Users,
  User,
  UserPlus,
  UserCheck,
  PlusCircle,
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
  ArrowLeft,
  Eye,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  CalendarCheck,
  DoorOpen,
  UtensilsCrossed,
  ChefHat,
  Package,
  Truck,
  Sparkles,
  Wrench,
  Wallet,
  Receipt,
  BarChart3,
  Settings,
  LayoutDashboard,
  AlertTriangle,
  FileText,
  Building,
  Save
} from 'lucide-react';

/* =========================================================================
 * 1. 14 STANDARD HOTEL ERP PAGES
 * ========================================================================= */
const HOTEL_MODULES = [
  { key: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, color: 'bg-blue-50 text-blue-600 border-blue-200' },
  { key: 'frontDesk', name: 'Front Desk', icon: DoorOpen, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { key: 'reservations', name: 'Bookings', icon: CalendarCheck, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { key: 'restaurantPOS', name: 'Restaurant Billing', icon: UtensilsCrossed, color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { key: 'kitchenKDS', name: 'Kitchen Orders', icon: ChefHat, color: 'bg-orange-50 text-orange-600 border-orange-200' },
  { key: 'stockInventory', name: 'Stock & Items', icon: Package, color: 'bg-teal-50 text-teal-600 border-teal-200' },
  { key: 'suppliersLedger', name: 'Suppliers', icon: Truck, color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
  { key: 'roomCleaning', name: 'Room Cleaning', icon: Sparkles, color: 'bg-violet-50 text-violet-600 border-violet-200' },
  { key: 'maintenance', name: 'Repairs & Fixes', icon: Wrench, color: 'bg-rose-50 text-rose-600 border-rose-200' },
  { key: 'cashRegister', name: 'Cash Register', icon: Wallet, color: 'bg-green-50 text-green-600 border-green-200' },
  { key: 'dailyExpenses', name: 'Daily Expenses', icon: Receipt, color: 'bg-red-50 text-red-600 border-red-200' },
  { key: 'reportsAnalytics', name: 'Business Reports', icon: BarChart3, color: 'bg-purple-50 text-purple-600 border-purple-200' },
  { key: 'staffRoles', name: 'Staff & Logins', icon: Users, color: 'bg-slate-100 text-slate-700 border-slate-300' },
  { key: 'hotelSettings', name: 'Hotel Settings', icon: Settings, color: 'bg-zinc-100 text-zinc-700 border-zinc-300' }
];

/* =========================================================================
 * HELPER: Real Terminal Display Label
 * ========================================================================= */
const formatTerminalName = (term, role) => {
  if (!term) {
    if (role === 'Admin') return 'Admin Office';
    if (role === 'Front Office') return 'Reception Desk';
    if (role === 'Restaurant POS') return 'POS Counter 1';
    if (role === 'Kitchen / Chef') return 'Kitchen Display';
    if (role === 'Housekeeping Supervisor') return 'Housekeeping Desk';
    return 'Reception Desk';
  }
  const t = String(term).toUpperCase();
  if (t.includes('ADMIN')) return 'Admin Office';
  if (t.includes('FD') || t.includes('DESK') || t.includes('RECEPT')) return 'Reception Desk';
  if (t.includes('POS') || t.includes('BAR') || t.includes('TABLE')) return 'POS Counter 1';
  if (t.includes('KDS') || t.includes('CHEF') || t.includes('KITCHEN') || t.includes('BAKERY') || t.includes('PANTRY')) return 'Kitchen Display';
  if (t.includes('HK') || t.includes('HOUSE') || t.includes('LINEN')) return 'Housekeeping Desk';
  return term;
};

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
 * 3. DEFAULT RBAC PERMISSION MATRIX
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
  { id: 1, user: 'Amit Gupta', action: 'Granted Full Access across all 14 modules', role: 'Admin', time: '12 mins ago', date: '05 Nov 2026 15:45', status: 'Success', terminal: 'ADMIN-DESK-01' },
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

  // Filter States: Role Filter & URL Omni-Search
  const [staffRoleFilter, setStaffRoleFilter] = useState('All Roles');
  const queryParamSearch = useMemo(() => {
    try {
      const params = new URLSearchParams(location.search);
      return params.get('search') || params.get('q') || '';
    } catch (e) {
      return '';
    }
  }, [location.search]);

  // Inline Email Expand Toggle State
  const [expandedEmailStaffIds, setExpandedEmailStaffIds] = useState(new Set());
  const toggleEmailExpanded = useCallback((staffId, e) => {
    if (e) e.stopPropagation();
    setExpandedEmailStaffIds(prev => {
      const next = new Set(prev);
      if (next.has(staffId)) {
        next.delete(staffId);
      } else {
        next.add(staffId);
      }
      return next;
    });
  }, []);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Active keyboard highlighted cursor index in visible table
  const [activeStaffIndex, setActiveStaffIndex] = useState(0);
  const rowRefs = useRef([]);

  // User Access Split-Screen Panel State (Zero popup overlay)
  const [userAccessDrawerStaff, setUserAccessDrawerStaff] = useState(null);
  const [drawerPermissions, setDrawerPermissions] = useState({});
  const [drawerHasChanges, setDrawerHasChanges] = useState(false);

  // Modals State
  const [isNewRoleModalOpen, setIsNewRoleModalOpen] = useState(false);
  const [isAssignStaffModalOpen, setIsAssignStaffModalOpen] = useState(false);
  const [isNewStaffModalOpen, setIsNewStaffModalOpen] = useState(false);
  const [resetPinStaff, setResetPinStaff] = useState(null);
  const [pinForm, setPinForm] = useState({ pin: '4821', tempPassword: '' });

  // Dedicated Views: 'DIRECTORY' | 'PERMISSIONS'
  const [currentView, setCurrentView] = useState('DIRECTORY');
  const currentViewRef = useRef(currentView);
  currentViewRef.current = currentView;

  // Permissions View Role Filter Tab
  const [permissionsRoleFilter, setPermissionsRoleFilter] = useState('All Staff');

  // Refs for instantaneous keydown resolution without closure lag
  const isNewRoleModalOpenRef = useRef(isNewRoleModalOpen);
  isNewRoleModalOpenRef.current = isNewRoleModalOpen;
  const isNewStaffModalOpenRef = useRef(isNewStaffModalOpen);
  isNewStaffModalOpenRef.current = isNewStaffModalOpen;
  const userAccessDrawerStaffRef = useRef(userAccessDrawerStaff);
  userAccessDrawerStaffRef.current = userAccessDrawerStaff;

  // Merchant-friendly New Role Form Draft
  const [newRoleForm, setNewRoleForm] = useState({
    name: '',
    color: 'emerald',
    description: '',
    baseTemplate: 'Front Desk & POS',
    clearance: 'Operational Level 2',
    canDiscountVoid: false,
    canCreditCheckout: false
  });

  // Dedicated interactive 14-page permissions state for New Role Modal
  const [newRolePermissions, setNewRolePermissions] = useState(() => {
    return JSON.parse(JSON.stringify(DEFAULT_RBAC_PERMISSIONS['Front Office']));
  });

  // Individual tactile permission toggle for New Role Modal
  const toggleNewRolePermission = useCallback((moduleKey, permType) => {
    setNewRolePermissions(prev => {
      const modObj = prev[moduleKey] || { view: false, add: false, edit: false, delete: false };
      const nextVal = !modObj[permType];
      const updatedMod = { ...modObj, [permType]: nextVal };

      // If granting add, edit, or delete, automatically grant view
      if (nextVal && permType !== 'view') {
        updatedMod.view = true;
      }
      // If revoking view, automatically revoke add, edit, delete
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
  }, []);

  // 1-Click Row Toggle: If full access -> clear, else grant full access
  const toggleNewRoleRowFullAccess = useCallback((moduleKey) => {
    setNewRolePermissions(prev => {
      const p = prev[moduleKey] || { view: false, add: false, edit: false, delete: false };
      const isFull = p.view && p.add && p.edit && p.delete;
      return {
        ...prev,
        [moduleKey]: isFull
          ? { view: false, add: false, edit: false, delete: false }
          : { view: true, add: true, edit: true, delete: true }
      };
    });
  }, []);

  // Bulk Actions: Select All (Full Access across all 14 pages)
  const handleNewRoleSelectAll = useCallback(() => {
    setNewRoleForm(p => ({ ...p, baseTemplate: 'Full Access' }));
    const full = {};
    HOTEL_MODULES.forEach(m => {
      full[m.key] = { view: true, add: true, edit: true, delete: true };
    });
    setNewRolePermissions(full);
  }, []);

  // Bulk Actions: Clear All (Revoke all permissions)
  const handleNewRoleClearAll = useCallback(() => {
    setNewRoleForm(p => ({ ...p, baseTemplate: 'Blank' }));
    const blank = {};
    HOTEL_MODULES.forEach(m => {
      blank[m.key] = { view: false, add: false, edit: false, delete: false };
    });
    setNewRolePermissions(blank);
  }, []);

  // 3-Option Access Level Setter for New Role Modal (Backwards compatibility)
  const setNewRolePageAccess = useCallback((moduleKey, accessLevel) => {
    setNewRolePermissions(prev => {
      let updatedMod = { view: false, add: false, edit: false, delete: false };
      if (accessLevel === 'view_only') {
        updatedMod = { view: true, add: false, edit: false, delete: false };
      } else if (accessLevel === 'full_control') {
        updatedMod = { view: true, add: true, edit: true, delete: true };
      }
      return {
        ...prev,
        [moduleKey]: updatedMod
      };
    });
  }, []);

  // 3-Option Access Level Reader for New Role Modal
  const getNewRolePageAccess = useCallback((moduleKey) => {
    const p = newRolePermissions[moduleKey];
    if (!p || (!p.view && !p.add && !p.edit && !p.delete)) return 'no_access';
    if (p.view && p.add && p.edit && p.delete) return 'full_control';
    if (p.view && !p.add && !p.edit && !p.delete) return 'view_only';
    return 'full_control';
  }, [newRolePermissions]);

  // Status Badge for New Role Permissions Table
  const getNewRoleStatusBadge = useCallback((perm) => {
    if (!perm || (!perm.view && !perm.add && !perm.edit && !perm.delete)) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          <span>No Access</span>
        </span>
      );
    }
    if (perm.view && perm.add && perm.edit && perm.delete) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap shadow-2xs">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Full Access</span>
        </span>
      );
    }
    if (perm.view && (perm.add || perm.edit)) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-300 whitespace-nowrap shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
          <span>Read &amp; Write</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300 whitespace-nowrap shadow-2xs">
        <Eye className="w-3 h-3 text-amber-600" />
        <span>View Only</span>
      </span>
    );
  }, []);

  // Quick Preset Buttons for New Role Modal
  const handleApplyQuickPreset = useCallback((presetType) => {
    setNewRoleForm(p => ({ ...p, baseTemplate: presetType }));
    if (presetType === 'Full Access') {
      const full = {};
      HOTEL_MODULES.forEach(m => {
        full[m.key] = { view: true, add: true, edit: true, delete: true };
      });
      setNewRolePermissions(full);
    } else if (presetType === 'Front Desk & POS') {
      const fd = {};
      const fullPages = ['frontDesk', 'reservations', 'restaurantPOS', 'roomCleaning', 'cashRegister'];
      const viewPages = ['dashboard', 'stockInventory', 'maintenance', 'dailyExpenses', 'reportsAnalytics'];
      HOTEL_MODULES.forEach(m => {
        if (fullPages.includes(m.key)) {
          fd[m.key] = { view: true, add: true, edit: true, delete: true };
        } else if (viewPages.includes(m.key)) {
          fd[m.key] = { view: true, add: false, edit: false, delete: false };
        } else {
          fd[m.key] = { view: false, add: false, edit: false, delete: false };
        }
      });
      setNewRolePermissions(fd);
    } else if (presetType === 'View Only') {
      const view = {};
      HOTEL_MODULES.forEach(m => {
        view[m.key] = { view: true, add: false, edit: false, delete: false };
      });
      setNewRolePermissions(view);
    } else if (presetType === 'Blank') {
      const blank = {};
      HOTEL_MODULES.forEach(m => {
        blank[m.key] = { view: false, add: false, edit: false, delete: false };
      });
      setNewRolePermissions(blank);
    }
  }, []);

  // Allowed pages count in New Role modal
  const newRoleAllowedCount = useMemo(() => {
    let allowed = 0;
    HOTEL_MODULES.forEach(m => {
      const p = newRolePermissions[m.key];
      if (p && (p.view || p.add || p.edit || p.delete)) allowed++;
    });
    return allowed;
  }, [newRolePermissions]);

  // Open New Role Modal with fresh form draft and template permissions
  const handleOpenNewRoleModal = useCallback(() => {
    setNewRoleForm({
      name: '',
      color: 'emerald',
      description: '',
      baseTemplate: 'Front Desk & POS',
      clearance: 'Operational Level 2',
      canDiscountVoid: false,
      canCreditCheckout: false
    });
    handleApplyQuickPreset('Front Desk & POS');
    setIsNewRoleModalOpen(true);
  }, [handleApplyQuickPreset]);

  // Dedicated Roles & Page Permissions Manager State (F1 View)
  const [selectedRoleName, setSelectedRoleName] = useState(() => rolesData[0]?.name || 'Admin');
  const [rolePermissionsBuffer, setRolePermissionsBuffer] = useState(() => {
    const roleKey = rolesData[0]?.name || 'Admin';
    return JSON.parse(JSON.stringify(allRolesPermissions[roleKey] || DEFAULT_RBAC_PERMISSIONS[roleKey] || DEFAULT_RBAC_PERMISSIONS.Admin));
  });
  const [roleBufferHasChanges, setRoleBufferHasChanges] = useState(false);

  // When selected role changes in F1 view, load its permissions
  const handleSelectRoleForPermissions = useCallback((roleName) => {
    setSelectedRoleName(roleName);
    const perms = allRolesPermissions[roleName] || DEFAULT_RBAC_PERMISSIONS[roleName] || DEFAULT_RBAC_PERMISSIONS.Admin;
    setRolePermissionsBuffer(JSON.parse(JSON.stringify(perms)));
    setRoleBufferHasChanges(false);
  }, [allRolesPermissions]);

  // Permission toggle for role buffer in F1 view
  const toggleRoleBufferPermission = useCallback((moduleKey, permType) => {
    setRolePermissionsBuffer(prev => {
      const modObj = prev[moduleKey] || { view: false, add: false, edit: false, delete: false };
      const nextVal = !modObj[permType];
      const updatedMod = { ...modObj, [permType]: nextVal };

      if (nextVal && permType !== 'view') updatedMod.view = true;
      if (!nextVal && permType === 'view') {
        updatedMod.add = false;
        updatedMod.edit = false;
        updatedMod.delete = false;
      }
      return { ...prev, [moduleKey]: updatedMod };
    });
    setRoleBufferHasChanges(true);
  }, []);

  // Quick action presets for F1 role permissions
  const handleRoleGrantAll = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: true, edit: true, delete: true };
    });
    setRolePermissionsBuffer(updated);
    setRoleBufferHasChanges(true);
  }, []);

  const handleRoleViewOnly = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: false, edit: false, delete: false };
    });
    setRolePermissionsBuffer(updated);
    setRoleBufferHasChanges(true);
  }, []);

  const handleRoleRevokeAll = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: false, add: false, edit: false, delete: false };
    });
    setRolePermissionsBuffer(updated);
    setRoleBufferHasChanges(true);
  }, []);

  // Save Role Permissions in F1 View (F8)
  const handleSaveRolePermissions = useCallback(() => {
    const nextAll = {
      ...allRolesPermissions,
      [selectedRoleName]: rolePermissionsBuffer
    };
    setAllRolesPermissions(nextAll);
    try {
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(nextAll));
      localStorage.setItem('moliaan_rbac_roles_v2', JSON.stringify(nextAll));
    } catch (e) {
      console.warn('Could not save moliaan_rbac_roles', e);
    }
    setRoleBufferHasChanges(false);
    playSuccessChime();
    setToastMsg(`Permissions saved for role '${selectedRoleName}'`);
    if (notify) notify(`Permissions saved for role '${selectedRoleName}'`, 'success');
  }, [allRolesPermissions, selectedRoleName, rolePermissionsBuffer, notify]);

  // Clean Page Permission Status Badge
  const getPagePermissionBadge = useCallback((perm) => {
    if (!perm || (!perm.view && !perm.add && !perm.edit && !perm.delete)) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
          No Access
        </span>
      );
    }
    if (perm.view && perm.add && perm.edit && perm.delete) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Full Access</span>
        </span>
      );
    }
    if (perm.view && (perm.add || perm.edit)) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 whitespace-nowrap">
          <span>Can Edit</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
        <Eye className="w-3 h-3 text-amber-600" />
        <span>View Only</span>
      </span>
    );
  }, []);
  const getAccessLevelBadge = getPagePermissionBadge;

  // Bottom-right confirmation toast message
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  // Role Color Styling Helper for executive pills with dot accents
  const getRoleColorStyles = useCallback((roleNameOrColor) => {
    let color = roleNameOrColor;
    const roleObj = rolesData.find(r => r.name === roleNameOrColor);
    if (roleObj) color = roleObj.color || 'indigo';
    switch (color) {
      case 'emerald':
        return { bg: 'bg-emerald-50/90', text: 'text-emerald-700', border: 'border-emerald-200/90', dot: 'bg-emerald-500' };
      case 'amber':
        return { bg: 'bg-amber-50/90', text: 'text-amber-700', border: 'border-amber-200/90', dot: 'bg-amber-500' };
      case 'rose':
        return { bg: 'bg-rose-50/90', text: 'text-rose-700', border: 'border-rose-200/90', dot: 'bg-rose-500' };
      case 'cyan':
        return { bg: 'bg-cyan-50/90', text: 'text-cyan-700', border: 'border-cyan-200/90', dot: 'bg-cyan-500' };
      default:
        return { bg: 'bg-indigo-50/90', text: 'text-indigo-700', border: 'border-indigo-200/90', dot: 'bg-indigo-500' };
    }
  }, [rolesData]);

  // 1-Click Permission Template Presets with instant clearance breakdown summaries
  const TEMPLATE_PRESETS = useMemo(() => [
    {
      id: 'Admin',
      label: 'Full Admin Access',
      desc: 'All 14 pages full clearance',
      summary: { full: 14, readWrite: 0, viewOnly: 0, restricted: 0 }
    },
    {
      id: 'Front Office',
      label: 'Front Office & Billing',
      desc: 'Front desk, POS & cashier balance',
      summary: { full: 0, readWrite: 5, viewOnly: 5, restricted: 4 }
    },
    {
      id: 'Kitchen / Chef',
      label: 'Kitchen / Ops View-Only',
      desc: 'KDS display, inventory & repairs',
      summary: { full: 0, readWrite: 3, viewOnly: 1, restricted: 10 }
    },
    {
      id: 'Blank',
      label: 'Custom Blank',
      desc: 'Zero default permissions granted',
      summary: { full: 0, readWrite: 0, viewOnly: 0, restricted: 14 }
    }
  ], []);

  // Dynamic role tabs list in Permissions view (automatically reflects newly added roles)
  const permissionsRoleTabs = useMemo(() => {
    const list = ['All Staff'];
    rolesData.forEach(r => {
      if (!list.includes(r.name)) list.push(r.name);
    });
    return list;
  }, [rolesData]);

  // Merchant-friendly New Staff Form Draft
  const [newStaffForm, setNewStaffForm] = useState({
    name: '',
    role: 'Front Office',
    department: 'Front Desk',
    phone: '',
    email: '',
    shift: 'Morning (07:00 - 15:30)',
    terminal: 'FD-STATION-01',
    pin: '4821'
  });

  // Filtered Staff Directory (Role filter & global search query)
  const filteredStaff = useMemo(() => {
    return staffMembers.filter(s => {
      if (staffRoleFilter !== 'All Roles' && s.role !== staffRoleFilter) {
        return false;
      }
      const q = queryParamSearch.toLowerCase().trim();
      if (q) {
        const mName = (s.name || '').toLowerCase().includes(q);
        const mCode = (s.code || '').toLowerCase().includes(q);
        const mPhone = (s.phone || '').toLowerCase().includes(q);
        const mRole = (s.role || '').toLowerCase().includes(q);
        const mEmail = (s.email || '').toLowerCase().includes(q);
        if (!mName && !mCode && !mPhone && !mRole && !mEmail) return false;
      }
      return true;
    });
  }, [staffMembers, staffRoleFilter, queryParamSearch]);

  // Pagination Calculations
  const totalStaff = filteredStaff.length;
  const totalPages = Math.max(1, Math.ceil(totalStaff / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalStaff);
  const paginatedStaff = useMemo(() => {
    return filteredStaff.slice(startIndex, endIndex);
  }, [filteredStaff, startIndex, endIndex]);
  const showingStart = totalStaff === 0 ? 0 : startIndex + 1;
  const showingEnd = endIndex;

  // Filtered staff for Dedicated Permissions Overview Matrix view (dynamic against all active roles)
  const filteredPermissionsStaff = useMemo(() => {
    if (permissionsRoleFilter === 'All Staff') return staffMembers;
    return staffMembers.filter(s => {
      return s.role.toLowerCase() === permissionsRoleFilter.toLowerCase() ||
             s.role.toLowerCase().includes(permissionsRoleFilter.toLowerCase());
    });
  }, [staffMembers, permissionsRoleFilter]);

  // Clearance breakdown calculator for staff permissions overview
  const getStaffClearanceSummary = useCallback((staff) => {
    const roleKey = staff.role;
    const perms = allRolesPermissions[roleKey] || DEFAULT_RBAC_PERMISSIONS[roleKey] || DEFAULT_RBAC_PERMISSIONS.Admin;
    let full = 0;
    let readWrite = 0;
    let viewOnly = 0;
    let noAccess = 0;

    HOTEL_MODULES.forEach(mod => {
      const p = perms[mod.key];
      if (!p || (!p.view && !p.add && !p.edit && !p.delete)) {
        noAccess++;
      } else if (p.view && p.add && p.edit && p.delete) {
        full++;
      } else if (p.view && (p.add || p.edit)) {
        readWrite++;
      } else {
        viewOnly++;
      }
    });

    return { full, readWrite, viewOnly, noAccess, activeCount: full + readWrite + viewOnly };
  }, [allRolesPermissions]);

  // 1-Click Inline Role Reassignment with audit sync
  const handleInlineRoleChange = useCallback((staffId, newRole) => {
    setStaffMembers(prev => {
      const updated = prev.map(s => s.id === staffId ? { ...s, role: newRole } : s);
      localStorage.setItem('moliaan_staff_directory_v2', JSON.stringify(updated));
      return updated;
    });
    const staff = staffMembers.find(s => s.id === staffId);
    if (staff) {
      const newLog = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        user: 'Administrator',
        action: `Reassigned role for ${staff.name} to ${newRole}`,
        role: newRole,
        ip: '192.168.1.100',
        severity: 'medium'
      };
      setAuditLogs(prev => [newLog, ...prev]);
    }
    if (notify) notify(`Role updated to ${newRole} for ${staff?.name || 'staff member'}`, 'success');
  }, [staffMembers, notify]);

  // Open User Access Split Panel
  const openUserAccessDrawer = useCallback((staff) => {
    if (!staff) return;
    if (userAccessDrawerStaffRef.current?.id === staff.id) {
      setUserAccessDrawerStaff(null);
      return;
    }
    const roleKey = staff.role;
    const base = allRolesPermissions[roleKey] || DEFAULT_RBAC_PERMISSIONS[roleKey] || DEFAULT_RBAC_PERMISSIONS.Admin;
    setDrawerPermissions(JSON.parse(JSON.stringify(base)));
    setDrawerHasChanges(false);
    setUserAccessDrawerStaff(staff);
  }, [allRolesPermissions]);

  // Highlight row on click without popping open the split panel
  const handleRowClick = useCallback((staff, index, e) => {
    setActiveStaffIndex(index);
    if (userAccessDrawerStaffRef.current) {
      openUserAccessDrawer(staff);
    }
    if (e?.currentTarget) {
      e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [openUserAccessDrawer]);

  // Drawer Permission Toggle Handler
  const toggleDrawerPermission = useCallback((moduleKey, permType) => {
    setDrawerPermissions(prev => {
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
    setDrawerHasChanges(true);
  }, []);

  // Presets: Grant All
  const handleDrawerGrantAll = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: true, edit: true, delete: true };
    });
    setDrawerPermissions(updated);
    setDrawerHasChanges(true);
  }, []);

  // Presets: Revoke All
  const handleDrawerRevokeAll = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: false, add: false, edit: false, delete: false };
    });
    setDrawerPermissions(updated);
    setDrawerHasChanges(true);
  }, []);

  // Presets: View Only
  const handleDrawerTemplateViewOnly = useCallback(() => {
    const updated = {};
    HOTEL_MODULES.forEach(m => {
      updated[m.key] = { view: true, add: false, edit: false, delete: false };
    });
    setDrawerPermissions(updated);
    setDrawerHasChanges(true);
  }, []);
  const handleDrawerReadOnly = handleDrawerTemplateViewOnly;

  // Save Access Matrix (F8 / Ctrl+S)
  const handleSaveDrawerAccess = useCallback(() => {
    if (!userAccessDrawerStaff) return;
    const roleKey = userAccessDrawerStaff.role;

    const nextAllRoles = {
      ...allRolesPermissions,
      [roleKey]: drawerPermissions
    };
    setAllRolesPermissions(nextAllRoles);
    try {
      localStorage.setItem('moliaan_rbac_roles', JSON.stringify(nextAllRoles));
      localStorage.setItem('moliaan_rbac_roles_v2', JSON.stringify(nextAllRoles));
    } catch (e) {
      console.warn('Could not save moliaan_rbac_roles', e);
    }

    const permMap = {};
    HOTEL_MODULES.forEach(m => {
      const p = drawerPermissions[m.key] || { view: false, add: false, edit: false, delete: false };
      permMap[m.key] = {
        read: Boolean(p.view),
        create: Boolean(p.add),
        update: Boolean(p.edit),
        delete: Boolean(p.delete)
      };
    });

    const restPayload = {
      roleId: 'ROLE-' + roleKey.toUpperCase().replace(/[^A-Z0-9]+/g, '-'),
      roleName: roleKey,
      permissions: permMap,
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem('moliaan_rbac_permissions', JSON.stringify(restPayload));
    } catch (e) {
      console.warn('Could not save moliaan_rbac_permissions', e);
    }

    const activeCount = HOTEL_MODULES.filter(m => {
      const p = drawerPermissions[m.key];
      return p && (p.view || p.add || p.edit || p.delete);
    }).length;

    const newLog = {
      id: Date.now(),
      user: 'Pooja Verma (Lead Admin)',
      action: `Updated access permissions for ${userAccessDrawerStaff.name} (${roleKey}) [${activeCount}/14 modules active]`,
      role: roleKey,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    playSuccessChime();
    if (notify) notify(`Access permissions saved for ${userAccessDrawerStaff.name} (${roleKey})`, 'success');
    setDrawerHasChanges(false);
    setUserAccessDrawerStaff(null);
  }, [userAccessDrawerStaff, drawerPermissions, allRolesPermissions, notify]);

  // Submit New Role Modal (F1 / N)
  const handleCreateNewRole = (e) => {
    if (e) e.preventDefault();
    const trimmed = newRoleForm.name.trim();
    if (!trimmed) {
      if (notify) notify('Please enter a role title', 'error');
      return;
    }
    if (rolesData.some(r => r.name.toLowerCase() === trimmed.toLowerCase())) {
      if (notify) notify(`A role with title "${trimmed}" already exists`, 'error');
      return;
    }

    const newPermCopy = JSON.parse(JSON.stringify(newRolePermissions));

    const newRole = {
      id: Date.now(),
      name: trimmed,
      color: newRoleForm.color || 'emerald',
      description: newRoleForm.description.trim() || 'Custom operational hotel security role.',
      users: 0,
      status: 'Active',
      secId: 'SEC-0' + (rolesData.length + 1),
      clearance: `${newRoleAllowedCount} Allowed Pages`,
      deleteClearance: 'Restricted (Requires Manager OTP)',
      canDiscountVoid: Boolean(newRoleForm.canDiscountVoid),
      canCreditCheckout: Boolean(newRoleForm.canCreditCheckout),
      authorities: {
        canDiscountVoid: Boolean(newRoleForm.canDiscountVoid),
        canCreditCheckout: Boolean(newRoleForm.canCreditCheckout)
      }
    };

    const nextRoles = [...rolesData, newRole];
    setRolesData(nextRoles);
    const updatedPerms = {
      ...allRolesPermissions,
      [trimmed]: {
        ...newPermCopy,
        canDiscountVoid: Boolean(newRoleForm.canDiscountVoid),
        canCreditCheckout: Boolean(newRoleForm.canCreditCheckout)
      }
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

    setIsNewRoleModalOpen(false);
    setNewRoleForm({
      name: '',
      color: 'emerald',
      description: '',
      baseTemplate: 'Front Desk & POS',
      clearance: 'Operational Level 2',
      canDiscountVoid: false,
      canCreditCheckout: false
    });

    const newLog = {
      id: Date.now(),
      user: 'Rahul Sharma (Lead Admin)',
      action: `Created new operational security role: ${trimmed} [${newRoleAllowedCount}/14 pages allowed]`,
      role: trimmed,
      time: 'Just now',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'Audited & Enforced',
      terminal: 'ADMIN-POS-01'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    playSuccessChime();
    setToastMsg(`Role '${trimmed}' created with ${newRoleAllowedCount}/14 pages allowed`);
    if (notify) notify(`Role '${trimmed}' created and active`, 'success');
  };

  // Submit New Staff Member Modal (F2)
  const handleCreateNewStaff = (e) => {
    if (e) e.preventDefault();
    if (!newStaffForm.name.trim() || !newStaffForm.phone.trim()) {
      if (notify) notify('Please enter staff name and phone number', 'error');
      return;
    }

    const inferDepartmentFromRole = (roleName = '') => {
      const r = String(roleName).toLowerCase();
      if (r.includes('restaurant') || r.includes('pos') || r.includes('waiter') || r.includes('steward') || r.includes('dining')) return 'Restaurant';
      if (r.includes('kitchen') || r.includes('chef') || r.includes('cook')) return 'Kitchen';
      if (r.includes('housekeeping') || r.includes('cleaning')) return 'Housekeeping';
      if (r.includes('admin') || r.includes('manager') || r.includes('account')) return 'Management';
      return 'Front Desk';
    };

    const newStaff = {
      id: staffMembers.length + 1,
      name: newStaffForm.name.trim(),
      code: 'EMP-' + (300 + staffMembers.length + 1),
      role: newStaffForm.role,
      department: inferDepartmentFromRole(newStaffForm.role) || newStaffForm.department || 'Front Desk',
      phone: newStaffForm.phone.trim(),
      email: newStaffForm.email.trim() || (newStaffForm.name.toLowerCase().replace(/\s+/g, '.') + '@moliaanhotel.com'),
      shift: newStaffForm.shift,
      terminal: newStaffForm.terminal || 'FD-STATION-01',
      posPin: newStaffForm.pin || '4821',
      isActive: true,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces'
    };

    const nextStaffList = [newStaff, ...staffMembers];
    setStaffMembers(nextStaffList);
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
      terminal: 'FD-STATION-01',
      pin: '4821'
    });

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

  // =========================================================================
  // 100% MOUSE-FREE KEYBOARD NAVIGATION ENGINE
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // Escape: Hierarchical Escape handler (Modals -> Split Panel -> Return to Directory)
      if (e.key === 'Escape') {
        if (isNewRoleModalOpenRef.current) { setIsNewRoleModalOpen(false); return; }
        if (isAssignStaffModalOpen) { setIsAssignStaffModalOpen(false); return; }
        if (isNewStaffModalOpenRef.current) { setIsNewStaffModalOpen(false); return; }
        if (resetPinStaff) { setResetPinStaff(null); return; }
        if (userAccessDrawerStaffRef.current) { setUserAccessDrawerStaff(null); return; }
        if (currentViewRef.current === 'PERMISSIONS') { setCurrentView('DIRECTORY'); return; }
      }

      // F1: Toggle Permissions Overview Matrix / Staff Directory
      if (e.key === 'F1') {
        e.preventDefault();
        setUserAccessDrawerStaff(null);
        setCurrentView(prev => prev === 'PERMISSIONS' ? 'DIRECTORY' : 'PERMISSIONS');
        return;
      }

      // F2: Open Add Staff Modal
      if (e.key === 'F2') {
        e.preventDefault();
        setIsNewStaffModalOpen(true);
        return;
      }

      // N: Open New Role modal (if not inside an input)
      if ((e.key === 'n' || e.key === 'N') && !isInput) {
        e.preventDefault();
        handleOpenNewRoleModal();
        return;
      }

      // Allow typing inside inputs/selects/textareas without intercepting arrows/enter
      if (isInput) return;

      // F8 or Ctrl+S: Save changes if in Permissions view OR if split panel is open
      if (e.key === 'F8' || ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S'))) {
        if (currentViewRef.current === 'PERMISSIONS') {
          e.preventDefault();
          handleSaveRolePermissions();
          return;
        }
        if (userAccessDrawerStaffRef.current) {
          e.preventDefault();
          handleSaveDrawerAccess();
          return;
        }
        return;
      }

      const activeList = currentViewRef.current === 'PERMISSIONS' ? filteredPermissionsStaff : paginatedStaff;

      // Arrow Down: Move active highlight down
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isNewRoleModalOpenRef.current && !isNewStaffModalOpenRef.current && !resetPinStaff) {
          setActiveStaffIndex(prev => {
            const nextIdx = Math.min(activeList.length - 1, prev + 1);
            if (userAccessDrawerStaffRef.current && activeList[nextIdx]) {
              openUserAccessDrawer(activeList[nextIdx]);
            }
            if (rowRefs.current[nextIdx]) {
              rowRefs.current[nextIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
            return nextIdx;
          });
        }
        return;
      }

      // Arrow Up: Move active highlight up
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isNewRoleModalOpenRef.current && !isNewStaffModalOpenRef.current && !resetPinStaff) {
          setActiveStaffIndex(prev => {
            const nextIdx = Math.max(0, prev - 1);
            if (userAccessDrawerStaffRef.current && activeList[nextIdx]) {
              openUserAccessDrawer(activeList[nextIdx]);
            }
            if (rowRefs.current[nextIdx]) {
              rowRefs.current[nextIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
            return nextIdx;
          });
        }
        return;
      }

      // Enter: Open or switch User Access panel for highlighted staff member
      if (e.key === 'Enter') {
        if (!isNewRoleModalOpenRef.current && !isNewStaffModalOpenRef.current && !resetPinStaff) {
          const staffToOpen = activeList[activeStaffIndex];
          if (staffToOpen) {
            e.preventDefault();
            openUserAccessDrawer(staffToOpen);
          }
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [
    isNewRoleModalOpen,
    isAssignStaffModalOpen,
    isNewStaffModalOpen,
    resetPinStaff,
    userAccessDrawerStaff,
    activeStaffIndex,
    paginatedStaff,
    filteredPermissionsStaff,
    currentView,
    handleSaveDrawerAccess,
    openUserAccessDrawer
  ]);

  
  // =========================================================================
  // SHARED USER ACCESS PUSH PANEL (EXECUTIVE LIGHT-SLATE, INTERNAL SCROLL, STICKY FOOTER)
  // =========================================================================
  const renderUserAccessPanel = () => {
    if (!userAccessDrawerStaff) return null;
    const roleColors = getRoleColorStyles(userAccessDrawerStaff.role);

    return (
      <div className="w-full xl:w-[54%] max-w-full xl:max-w-[720px] shrink-0 bg-white border border-slate-200/90 rounded-2xl shadow-lg flex flex-col overflow-hidden transition-all duration-300 ease-out h-full min-h-0 animate-in slide-in-from-right-4 z-20">
        {/* Panel Executive Light-Slate Header */}
        <header className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
              {userAccessDrawerStaff.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 truncate">
                  {userAccessDrawerStaff.name}
                </span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${roleColors.bg} ${roleColors.text} border ${roleColors.border}`}>
                  {userAccessDrawerStaff.role}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                {userAccessDrawerStaff.code} • {userAccessDrawerStaff.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Presets: Grant All, Revoke All, View Only */}
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200/80 shadow-2xs">
              <button
                type="button"
                onClick={handleDrawerGrantAll}
                className="h-7 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                title="Grant Full Access to all 14 pages"
              >
                <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                <span>Grant All</span>
              </button>
              <button
                type="button"
                onClick={handleDrawerRevokeAll}
                className="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                title="Revoke access to all 14 pages"
              >
                <X className="w-3 h-3 text-slate-600 stroke-[3]" />
                <span>Revoke All</span>
              </button>
              <button
                type="button"
                onClick={handleDrawerTemplateViewOnly}
                className="h-7 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                title="Set View Only permissions for all 14 pages"
              >
                <Eye className="w-3 h-3 text-amber-700" />
                <span>View Only</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setUserAccessDrawerStaff(null)}
              className="w-8 h-8 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Close Access Panel (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Subheader Strip with Unsaved Changes Indicator */}
        <div className="px-5 py-2 bg-slate-50/50 border-b border-slate-200/60 flex items-center justify-between text-xs text-slate-500 font-medium shrink-0">
          <span className="font-semibold text-slate-700">Hotel Page Permissions</span>
          {drawerHasChanges && (
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full animate-pulse shadow-2xs">
              ● Unsaved Changes
            </span>
          )}
        </div>

        {/* Internal Scrollable Hotel Pages Matrix List */}
        <div className="flex-1 overflow-y-auto scroll-smooth min-h-0">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none shadow-2xs">
              <tr>
                <th className="py-2.5 px-4 font-bold">HOTEL PAGE</th>
                <th className="py-2.5 px-1 font-bold text-center w-14">VIEW</th>
                <th className="py-2.5 px-1 font-bold text-center w-14">CREATE</th>
                <th className="py-2.5 px-1 font-bold text-center w-14">EDIT</th>
                <th className="py-2.5 px-1 font-bold text-center w-14">DELETE</th>
                <th className="py-2.5 px-4 font-bold text-right w-28">PERMISSION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {HOTEL_MODULES.map((mod) => {
                const perm = drawerPermissions[mod.key] || { view: false, add: false, edit: false, delete: false };
                const IconComponent = mod.icon;

                return (
                  <tr key={mod.key} className="hover:bg-slate-50/80 transition-colors">
                    {/* HOTEL PAGE & ICON */}
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-7 h-7 rounded-lg ${mod.color} border flex items-center justify-center shrink-0 shadow-2xs`}>
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-slate-800 text-xs">{mod.name}</span>
                      </div>
                    </td>

                    {/* VIEW */}
                    <td className="py-2 px-1 text-center">
                      <button
                        type="button"
                        onClick={() => toggleDrawerPermission(mod.key, 'view')}
                        className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                          perm.view
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                        )}
                        title="Toggle View Permission"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </td>

                    {/* CREATE */}
                    <td className="py-2 px-1 text-center">
                      <button
                        type="button"
                        onClick={() => toggleDrawerPermission(mod.key, 'add')}
                        className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                          perm.add
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                        )}
                        title="Toggle Create Permission"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </td>

                    {/* EDIT */}
                    <td className="py-2 px-1 text-center">
                      <button
                        type="button"
                        onClick={() => toggleDrawerPermission(mod.key, 'edit')}
                        className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                          perm.edit
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                        )}
                        title="Toggle Edit Permission"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </td>

                    {/* DELETE */}
                    <td className="py-2 px-1 text-center">
                      <button
                        type="button"
                        onClick={() => toggleDrawerPermission(mod.key, 'delete')}
                        className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                          perm.delete
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                        )}
                        title="Toggle Delete Permission"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </td>

                    {/* PERMISSION BADGE */}
                    <td className="py-2 px-4 text-right whitespace-nowrap">
                      {getPagePermissionBadge(perm)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pinned Sticky Footer inside right card */}
        <footer className="h-14 px-5 bg-slate-50/90 border-t border-slate-200 flex items-center justify-between shrink-0 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">
            Allowed: <strong className="text-slate-800">{Object.values(drawerPermissions).filter(p => p && (p.view || p.add || p.edit || p.delete)).length}</strong> of 14 Pages
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUserAccessDrawerStaff(null)}
              className="h-9 px-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              Cancel (Esc)
            </button>
            <button
              type="button"
              onClick={handleSaveDrawerAccess}
              className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Permissions</span>
              <kbd className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">F8</kbd>
            </button>
          </div>
        </footer>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-132px)] max-h-[calc(100vh-132px)] overflow-hidden bg-slate-100/70 select-none font-sans text-slate-800">
      {currentView === 'DIRECTORY' ? (
        <>
          {/* =========================================================================
       * 1. HERO HEADER: TITLE LEFT, CENTER CLEAN, ALL CONTROLS RIGHT-ALIGNED
       * ========================================================================= */}
      <header className="h-12 px-4 bg-white border-b border-slate-200/90 flex items-center justify-between gap-4 shrink-0 z-10 shadow-2xs">
        {/* Left Section: ShieldCheck Icon + Title */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
            Staff &amp; Security Roles
          </span>
        </div>

        {/* Center Section: Clean & Open Space */}
        <div className="flex-1" />

        {/* Right Section: All Controls Right-Aligned in Exact Order */}
        <div className="ml-auto flex items-center gap-2.5 shrink-0">
          {/* 1. 18 Total Staff pill badge */}
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200/90 text-[11px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{staffMembers.length} Total Staff</span>
          </div>

          {/* 2. Filter by Role dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 rounded-xl px-2.5 py-1 shadow-2xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role:</span>
            <select
              value={staffRoleFilter}
              onChange={(e) => {
                setStaffRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer pr-1"
            >
              <option value="All Roles">All Roles ({rolesData.length})</option>
              {rolesData.map(r => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>

          {/* 3. Secondary: Permissions with Visible Keycap [F1] */}
          <button
            type="button"
            onClick={() => {
              setUserAccessDrawerStaff(null);
              setCurrentView('PERMISSIONS');
            }}
            className="h-9 px-3.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 bg-white border border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 shadow-xs cursor-pointer whitespace-nowrap"
            title="Open Staff Permissions Overview [F1]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Permissions</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold border border-slate-200/60 shadow-2xs">F1</kbd>
          </button>

          {/* 4. Primary: Add Staff with Visible Keycap [F2] */}
          <button
            type="button"
            onClick={() => setIsNewStaffModalOpen(true)}
            className="h-9 px-3.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 cursor-pointer whitespace-nowrap"
            title="Register new staff member [F2]"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Staff</span>
            <kbd className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded font-mono font-bold border border-white/20 shadow-2xs">F2</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * 2. SMOOTH SPLIT-SCREEN WORKSPACE (ADAPTIVE TABLE & ZERO BACKDROP)
       * ========================================================================= */}
      <div className="flex-1 flex flex-col xl:flex-row overflow-hidden p-3 gap-3 min-h-0 relative">
        {/* Left Side: Staff Directory Container */}
        <div className={`flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all duration-300 ease-out h-full min-h-0 ${userAccessDrawerStaff ? 'w-full xl:w-[46%] min-w-0 flex-1' : 'w-full flex-1'}`}>
          {/* Table Container with Smooth Scrolling */}
          <div className="flex-1 overflow-auto scroll-smooth min-h-0">
            <table className={`text-left border-collapse text-xs w-full ${!userAccessDrawerStaff ? 'min-w-[1020px]' : ''}`}>
              <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none shadow-2xs">
                {userAccessDrawerStaff ? (
                  // Split mode: 3 clean, balanced columns filling width
                  <tr>
                    <th className="py-2.5 px-3.5 font-bold whitespace-nowrap">STAFF MEMBER</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">ROLE</th>
                    <th className="py-2.5 px-3 pr-4 font-bold text-right whitespace-nowrap">USER ACCESS</th>
                  </tr>
                ) : (
                  // Full mode: 8 spacious columns, generous pr-6 on actions to prevent clipping
                  <tr>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">STAFF MEMBER</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">EMP CODE</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">ASSIGNED ROLE</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">PHONE NUMBER</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">SHIFT TIMING</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">PRIMARY TERMINAL</th>
                    <th className="py-2.5 px-3 font-bold text-center whitespace-nowrap">STATUS</th>
                    <th className="py-2.5 px-3 pr-6 font-bold text-right whitespace-nowrap">ACTIONS</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedStaff.length === 0 ? (
                  <tr>
                    <td colSpan={userAccessDrawerStaff ? 3 : 8} className="py-16 text-center text-slate-400">
                      <Users className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
                      <div className="text-sm font-bold text-slate-600">No staff members found</div>
                      <div className="text-xs text-slate-400 mt-0.5">Try clearing role filter or search query</div>
                    </td>
                  </tr>
                ) : (
                  paginatedStaff.map((staff, idx) => {
                    const isSelected = userAccessDrawerStaff?.id === staff.id;
                    const isHighlighted = activeStaffIndex === idx;
                    const roleColors = getRoleColorStyles(staff.role);

                    // Split view row: 3 columns, full height distribution
                    if (userAccessDrawerStaff) {
                      return (
                        <tr
                          key={staff.id}
                          ref={(el) => (rowRefs.current[idx] = el)}
                          onClick={(e) => handleRowClick(staff, idx, e)}
                          className={`transition-colors duration-150 cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-50/80 ring-1 ring-inset ring-indigo-400/60'
                              : isHighlighted
                              ? 'bg-indigo-50/40 ring-1 ring-inset ring-indigo-300/40'
                              : idx % 2 === 0
                              ? 'bg-white hover:bg-slate-50/80'
                              : 'bg-slate-50/40 hover:bg-slate-50'
                          }`}
                        >
                          {/* STAFF MEMBER (Avatar + Name + Emp Code subtitle) */}
                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                {staff.name.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-800 text-xs truncate flex items-center gap-1.5">
                                  <span>{staff.name}</span>
                                  {staff.isLocked && (
                                    <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-1 rounded font-bold">Locked</span>
                                  )}
                                </div>
                                <div className="text-[10.5px] text-slate-400 font-mono font-medium truncate mt-0.5">
                                  {staff.code} • {staff.shift?.split(' ')[0] || staff.primaryTerminal}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* ROLE PILL */}
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs font-semibold ${roleColors.bg} ${roleColors.text} border ${roleColors.border} shadow-2xs`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${roleColors.dot}`} />
                              <span className="truncate max-w-[110px]">{staff.role}</span>
                            </span>
                          </td>

                          {/* USER ACCESS -> ACTION BUTTON */}
                          <td className="py-2.5 px-3 pr-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveStaffIndex(idx);
                                openUserAccessDrawer(staff);
                              }}
                              className={`h-7 px-2.5 rounded-lg border text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer shadow-2xs ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                  : 'border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 hover:border-indigo-300'
                              }`}
                              title="Manage Page Permissions"
                            >
                              <span>User Access</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    }

                    // Full view row: sleek compact h-12 row with email hidden behind chevron tooltip
                    return (
                      <tr
                        key={staff.id}
                        ref={(el) => (rowRefs.current[idx] = el)}
                        onClick={(e) => handleRowClick(staff, idx, e)}
                        className={`h-12 border-b border-slate-100 transition-colors duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50/70'
                            : isHighlighted
                            ? 'bg-indigo-50/40 ring-1 ring-inset ring-indigo-400/50'
                            : idx % 2 === 0
                            ? 'bg-white hover:bg-slate-50/80'
                            : 'bg-slate-50/40 hover:bg-slate-50'
                        }`}
                      >
                        {/* 1. STAFF MEMBER (Compact h-12: Name + Chevron with email tooltip) */}
                        <td className="py-2 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                              {staff.name.charAt(0)}
                            </div>
                            <div className="flex items-center gap-1.5 min-w-0" title={staff.email}>
                              <span className="font-bold text-slate-800 text-xs truncate">{staff.name}</span>
                              {staff.isLocked && (
                                <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-1 rounded font-bold">Locked</span>
                              )}
                              <span className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0" title={`Email: ${staff.email}`}>
                                <ChevronDown className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* 2. EMP CODE */}
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/80">
                            {staff.code}
                          </span>
                        </td>

                        {/* 3. ASSIGNED ROLE */}
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${roleColors.bg} ${roleColors.text} border ${roleColors.border} shadow-2xs`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${roleColors.dot}`} />
                            <span>{staff.role}</span>
                          </span>
                        </td>

                        {/* 4. PHONE */}
                        <td className="py-2 px-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {staff.phone}
                        </td>

                        {/* 5. SHIFT */}
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/70">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{staff.shift}</span>
                          </span>
                        </td>

                        {/* 6. PRIMARY TERMINAL (Formatted clean hotel label) */}
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className="font-mono text-[11px] font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {formatTerminalName(staff.terminal || staff.primaryTerminal, staff.role)}
                          </span>
                        </td>

                        {/* 7. STATUS (Clear active/inactive pill) */}
                        <td className="py-2 px-3 text-center whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            (staff.status === 'Active' || staff.isActive !== false)
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${(staff.status === 'Active' || staff.isActive !== false) ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            <span>{(staff.status === 'Active' || staff.isActive !== false) ? 'Active' : 'Inactive'}</span>
                          </span>
                        </td>

                        {/* 8. ACTIONS (Generous pr-6 right padding, zero clipping) */}
                        <td className="py-2 px-3 pr-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setResetPinStaff(staff);
                                setPinForm({ pin: staff.posPin || '4821', tempPassword: '' });
                              }}
                              className="h-7 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                              title="Reset Login Security PIN / Password"
                            >
                              <Key className="w-3 h-3 text-amber-600" />
                              <span>Reset PIN</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveStaffIndex(idx);
                                openUserAccessDrawer(staff);
                              }}
                              className={`h-7 px-3 rounded-lg border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                  : 'border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 hover:border-indigo-300'
                              }`}
                              title="Manage User Access & Page Permissions"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              <span>User Access</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Left Footer: Pagination & Keyboard Navigation Strip */}
          <footer className="h-12 px-4 bg-slate-50/70 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600 shrink-0 select-none">
            {/* Rows Per Page Selector */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-slate-500 font-medium">Rows:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-7 px-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer shadow-2xs"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={150}>150</option>
              </select>
            </div>

            {/* Summary Count & Keyboard Hint Strip */}
            <div className="flex items-center gap-3">
              <div className="font-medium text-slate-600 truncate">
                Showing <span className="font-bold text-slate-800">{showingStart}</span>–<span className="font-bold text-slate-800">{showingEnd}</span> of <span className="font-bold text-slate-800">{totalStaff}</span>
              </div>

              {/* Single-line subtle keyboard hint strip */}
              <div className="hidden xl:flex items-center gap-1.5 text-[10.5px] text-slate-400 font-mono tracking-tight border-l border-slate-200/90 pl-3">
                <span><kbd className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">↑↓</kbd> Select</span>
                <span>•</span>
                <span><kbd className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">Enter</kbd> Access</span>
                <span>•</span>
                <span><kbd className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">F1</kbd> Permissions</span>
                <span>•</span>
                <span><kbd className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">F2</kbd> Staff</span>
                <span>•</span>
                <span><kbd className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">F8</kbd> Save</span>
                <span>•</span>
                <span><kbd className="bg-slate-200/70 px-1 py-0.5 rounded text-slate-600">Esc</kbd> Close</span>
              </div>
            </div>

            {/* Pagination Navigation */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={safeCurrentPage <= 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="h-7 px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              <span className="text-xs font-bold text-slate-700 px-1">
                {safeCurrentPage}/{totalPages}
              </span>

              <button
                type="button"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="h-7 px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </footer>
        </div>

        {/* Right Side: Shared User Access Panel */}
        {renderUserAccessPanel()}
      </div>
        </>
      ) : (
        <>
          {/* =========================================================================
       * 2-COLUMN ROLES & PAGE PERMISSIONS MANAGER (F1 VIEW)
       * ========================================================================= */}
      <header className="h-12 px-4 bg-white border-b border-slate-200/90 flex items-center justify-between gap-4 shrink-0 z-10 shadow-2xs">
        {/* Left: Back to Staff Directory [Esc] + Title */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setUserAccessDrawerStaff(null);
              setCurrentView('DIRECTORY');
            }}
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Back to Staff Directory (Esc)"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Staff Directory</span>
            <kbd className="bg-slate-200/70 text-slate-600 text-[10px] px-1 py-0.2 rounded font-mono">Esc</kbd>
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm tracking-tight text-slate-900 leading-none">
                Roles &amp; Page Permissions
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-none">Configure allowed pages and operational permissions by role</p>
            </div>
          </div>
        </div>

        {/* Right Section: New Role [N] */}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenNewRoleModal}
            className="h-9 px-3.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 bg-white border border-slate-200/90 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 shadow-xs cursor-pointer whitespace-nowrap"
            title="Create new security role [N]"
          >
            <PlusCircle className="w-3.5 h-3.5 text-indigo-600" />
            <span>New Role</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold border border-slate-200/60 shadow-2xs">N</kbd>
          </button>
        </div>
      </header>

      {/* 2-Column Main Layout */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3 min-h-0">
        {/* Left Column: Roles List */}
        <div className="w-[300px] shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden h-full min-h-0">
          <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600" />
              <span className="font-bold text-xs text-slate-800">Hotel Roles</span>
              <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {rolesData.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenNewRoleModal}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>New Role</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1 min-h-0">
            {rolesData.map(role => {
              const isSelected = selectedRoleName === role.name;
              const roleColors = getRoleColorStyles(role.name);
              const staffCount = staffMembers.filter(s => s.role === role.name).length;
              const perms = allRolesPermissions[role.name] || DEFAULT_RBAC_PERMISSIONS[role.name] || DEFAULT_RBAC_PERMISSIONS.Admin;
              const allowedPagesCount = HOTEL_MODULES.filter(m => {
                const p = perms[m.key];
                return p && (p.view || p.add || p.edit || p.delete);
              }).length;

              return (
                <div
                  key={role.name}
                  onClick={() => handleSelectRoleForPermissions(role.name)}
                  className={`p-3 rounded-xl transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-400/50 shadow-2xs'
                      : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${roleColors.dot} shrink-0`} />
                      <span className="font-bold text-xs text-slate-900 truncate">{role.name}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                      {staffCount} staff
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate">{allowedPagesCount} of 14 Pages Allowed</span>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-indigo-600 flex items-center gap-0.5">
                        <span>Selected</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 font-medium shrink-0 flex items-center justify-between">
            <span>Total Staff: <strong className="text-slate-800">{staffMembers.length}</strong></span>
            <span>Active Roles: <strong className="text-slate-800">{rolesData.length}</strong></span>
          </div>
        </div>

        {/* Right Column: Page Permissions for Selected Role */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col overflow-hidden h-full min-h-0">
          <header className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full ${getRoleColorStyles(selectedRoleName).dot}`} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900 truncate">
                    Page Permissions: {selectedRoleName}
                  </h3>
                  <span className="text-[10.5px] font-semibold text-slate-500 bg-slate-200/80 px-2 py-0.5 rounded-md">
                    {staffMembers.filter(s => s.role === selectedRoleName).length} staff assigned
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Set allowed pages and actions for everyone with the {selectedRoleName} role
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200/80 shadow-2xs">
                <button
                  type="button"
                  onClick={handleRoleGrantAll}
                  className="h-7 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                  title="Grant Full Access to all 14 pages"
                >
                  <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                  <span>Grant All</span>
                </button>
                <button
                  type="button"
                  onClick={handleRoleViewOnly}
                  className="h-7 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                  title="Set View Only for all 14 pages"
                >
                  <Eye className="w-3 h-3 text-amber-700" />
                  <span>View Only</span>
                </button>
                <button
                  type="button"
                  onClick={handleRoleRevokeAll}
                  className="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                  title="Revoke access to all 14 pages"
                >
                  <X className="w-3 h-3 text-slate-600 stroke-[3]" />
                  <span>Revoke All</span>
                </button>
              </div>
            </div>
          </header>

          <div className="px-5 py-2 bg-slate-50/50 border-b border-slate-200/60 flex items-center justify-between text-xs text-slate-500 font-medium shrink-0">
            <span className="font-semibold text-slate-700">14 Hotel ERP Pages</span>
            {roleBufferHasChanges && (
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full animate-pulse shadow-2xs">
                ● Unsaved Changes
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto scroll-smooth min-h-0">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none shadow-2xs">
                <tr>
                  <th className="py-2.5 px-4 font-bold">HOTEL PAGE</th>
                  <th className="py-2.5 px-1 font-bold text-center w-14">VIEW</th>
                  <th className="py-2.5 px-1 font-bold text-center w-14">CREATE</th>
                  <th className="py-2.5 px-1 font-bold text-center w-14">EDIT</th>
                  <th className="py-2.5 px-1 font-bold text-center w-14">DELETE</th>
                  <th className="py-2.5 px-4 font-bold text-right w-28">PERMISSION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {HOTEL_MODULES.map((mod) => {
                  const perm = rolePermissionsBuffer[mod.key] || { view: false, add: false, edit: false, delete: false };
                  const IconComponent = mod.icon;

                  return (
                    <tr key={mod.key} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-lg ${mod.color} border flex items-center justify-center shrink-0 shadow-2xs`}>
                            <IconComponent className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-bold text-slate-800 text-xs">{mod.name}</span>
                        </div>
                      </td>

                      <td className="py-2 px-1 text-center">
                        <button
                          type="button"
                          onClick={() => toggleRoleBufferPermission(mod.key, 'view')}
                          className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                            perm.view
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                              : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                          )}
                          title="Toggle View Permission"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </td>

                      <td className="py-2 px-1 text-center">
                        <button
                          type="button"
                          onClick={() => toggleRoleBufferPermission(mod.key, 'add')}
                          className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                            perm.add
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                              : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                          )}
                          title="Toggle Create Permission"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </td>

                      <td className="py-2 px-1 text-center">
                        <button
                          type="button"
                          onClick={() => toggleRoleBufferPermission(mod.key, 'edit')}
                          className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                            perm.edit
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                              : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                          )}
                          title="Toggle Edit Permission"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </td>

                      <td className="py-2 px-1 text-center">
                        <button
                          type="button"
                          onClick={() => toggleRoleBufferPermission(mod.key, 'delete')}
                          className={'w-6 h-6 rounded-lg border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ' + (
                            perm.delete
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                              : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                          )}
                          title="Toggle Delete Permission"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </td>

                      <td className="py-2 px-4 text-right whitespace-nowrap">
                        {getPagePermissionBadge(perm)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <footer className="h-14 px-5 bg-slate-50/90 border-t border-slate-200 flex items-center justify-between shrink-0 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">
              Allowed: <strong className="text-slate-800">{Object.values(rolePermissionsBuffer).filter(p => p && (p.view || p.add || p.edit || p.delete)).length}</strong> of 14 Pages
            </div>
            <div className="flex items-center gap-2">
              {roleBufferHasChanges && (
                <button
                  type="button"
                  onClick={() => handleSelectRoleForPermissions(selectedRoleName)}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                >
                  Discard Changes
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveRolePermissions}
                className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Role Permissions</span>
                <kbd className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">F8</kbd>
              </button>
            </div>
          </footer>
        </div>
      </div>
        </>
      )}

      {/* =========================================================================
       * MODAL 1: CREATE SECURITY ROLE (REDESIGNED ACCESS-STYLE MATRIX ROLE BUILDER)
       * ========================================================================= */}
      {isNewRoleModalOpen && (
        <div
          onKeyDown={(e) => { if (e.key === 'Escape') setIsNewRoleModalOpen(false); }}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden rounded-2xl shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header: Emerald/Teal & Slate Executive Theme */}
            <header className="bg-gradient-to-r from-slate-900 via-slate-850 to-emerald-950 text-white px-5 py-3.5 flex items-center justify-between shrink-0 shadow-sm border-b border-emerald-900/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shadow-xs">
                  <ShieldPlus className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight text-white flex items-center gap-2">
                    <span>Create Security Role</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                      Role Builder
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-300 font-normal">Define operational role, special approval authority, and 14-page permissions matrix</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewRoleModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form
              onSubmit={handleCreateNewRole}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsNewRoleModalOpen(false);
                }
              }}
              className="flex flex-col flex-1 min-h-0 overflow-hidden"
            >
              {/* Top Section: Role Name * & Special Approval Authority (Replaces Badge Color) */}
              <div className="shrink-0 px-5 pt-3.5 pb-3 border-b border-slate-200 bg-slate-50/70">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                  {/* Role Name */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 text-xs flex items-center justify-between">
                      <span>Role Name *</span>
                      <span className="text-[10.5px] font-medium text-slate-400">Required</span>
                    </label>
                    <input
                      type="text"
                      value={newRoleForm.name}
                      onChange={(e) => setNewRoleForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g. Night Auditor, Banquet Manager, POS Supervisor"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-2xs"
                      autoFocus
                      required
                    />
                  </div>

                  {/* Special Approval Authority (2 Clickable Merchant Pills) */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 text-xs flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Special Approval Authority</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {/* 1. Discount & Void Bills */}
                      <button
                        type="button"
                        onClick={() => setNewRoleForm(prev => ({ ...prev, canDiscountVoid: !prev.canDiscountVoid }))}
                        className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs select-none ${
                          newRoleForm.canDiscountVoid
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-xs ring-1 ring-emerald-400/40 font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                        title="Can apply discounts or void KOT/POS bills"
                      >
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                          newRoleForm.canDiscountVoid
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}>
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span>Discount &amp; Void Bills</span>
                      </button>

                      {/* 2. Credit / Unpaid Checkout */}
                      <button
                        type="button"
                        onClick={() => setNewRoleForm(prev => ({ ...prev, canCreditCheckout: !prev.canCreditCheckout }))}
                        className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs select-none ${
                          newRoleForm.canCreditCheckout
                            ? 'bg-teal-50 border-teal-400 text-teal-800 shadow-xs ring-1 ring-teal-400/40 font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                        title="Can approve checkout with pending room balance"
                      >
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                          newRoleForm.canCreditCheckout
                            ? 'bg-teal-600 border-teal-600 text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}>
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span>Credit / Unpaid Checkout</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Preset & Bulk Bar: Clean One-Line Bar */}
              <div className="pt-2 pb-2 px-5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 flex-wrap">
                {/* Presets */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Presets:</span>
                  {[
                    { id: 'Full Access', label: 'Full Access' },
                    { id: 'Front Desk & POS', label: 'Front Desk & POS' },
                    { id: 'View Only', label: 'View Only' },
                    { id: 'Blank', label: 'Blank' }
                  ].map(t => {
                    const isSelected = newRoleForm.baseTemplate === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleApplyQuickPreset(t.id)}
                        className={`h-7 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs font-bold'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right: Instant Bulk Toggles */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 shadow-2xs">
                    <button
                      type="button"
                      onClick={handleNewRoleSelectAll}
                      className="h-6 px-2.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                      title="Select All: Grant full access to all 14 pages"
                    >
                      <Check className="w-3 h-3 text-emerald-700 stroke-[3]" />
                      <span>Select All</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNewRoleClearAll}
                      className="h-6 px-2.5 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                      title="Clear All: Revoke all access across 14 pages"
                    >
                      <X className="w-3 h-3 text-slate-500 stroke-[3]" />
                      <span>Clear All</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Clickable Access-Style Table (14 Hotel ERP Pages) */}
              <div className="flex-1 overflow-y-auto scroll-smooth min-h-0 bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-4 font-bold">HOTEL ERP PAGE (14)</th>
                      <th className="py-2.5 px-1 font-bold text-center w-14">VIEW</th>
                      <th className="py-2.5 px-1 font-bold text-center w-14">ADD</th>
                      <th className="py-2.5 px-1 font-bold text-center w-14">EDIT</th>
                      <th className="py-2.5 px-1 font-bold text-center w-14">DELETE</th>
                      <th className="py-2.5 px-4 font-bold text-right w-36">ACCESS LEVEL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {HOTEL_MODULES.map((mod) => {
                      const perm = newRolePermissions[mod.key] || { view: false, add: false, edit: false, delete: false };
                      const IconComponent = mod.icon;
                      const isFull = perm.view && perm.add && perm.edit && perm.delete;

                      return (
                        <tr
                          key={mod.key}
                          onClick={() => toggleNewRoleRowFullAccess(mod.key)}
                          className={`transition-colors cursor-pointer group ${
                            isFull
                              ? 'bg-emerald-50/30 hover:bg-emerald-50/60'
                              : (perm.view || perm.add || perm.edit || perm.delete)
                              ? 'hover:bg-slate-50/90'
                              : 'hover:bg-slate-50/50 opacity-90'
                          }`}
                          title="Click row to toggle Full Access on/off"
                        >
                          {/* Page Icon + Page Name (Clickable Row) */}
                          <td className="py-2 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-7 h-7 rounded-lg ${mod.color} border flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}>
                                <IconComponent className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-slate-800 text-xs truncate block">{mod.name}</span>
                                <span className="text-[10px] text-slate-400 font-medium block">Click row to toggle Full Access</span>
                              </div>
                            </div>
                          </td>

                          {/* Individual Circular Permission Pill: VIEW */}
                          <td className="py-2 px-1 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => toggleNewRolePermission(mod.key, 'view')}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ${
                                perm.view
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                  : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                              }`}
                              title="Toggle View Permission"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </td>

                          {/* Individual Circular Permission Pill: ADD */}
                          <td className="py-2 px-1 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => toggleNewRolePermission(mod.key, 'add')}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ${
                                perm.add
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                  : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                              }`}
                              title="Toggle Add Permission"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </td>

                          {/* Individual Circular Permission Pill: EDIT */}
                          <td className="py-2 px-1 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => toggleNewRolePermission(mod.key, 'edit')}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ${
                                perm.edit
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                  : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                              }`}
                              title="Toggle Edit Permission"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </td>

                          {/* Individual Circular Permission Pill: DELETE */}
                          <td className="py-2 px-1 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => toggleNewRolePermission(mod.key, 'delete')}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center mx-auto transition-all duration-150 active:scale-90 cursor-pointer shadow-2xs ${
                                perm.delete
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                  : 'bg-white border-slate-300 text-transparent hover:border-slate-400 hover:bg-slate-50'
                              }`}
                              title="Toggle Delete Permission"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </td>

                          {/* Status Pill: Full Access (emerald) / Read & Write (teal) / View Only (amber) / No Access (slate) */}
                          <td className="py-2 px-4 text-right whitespace-nowrap">
                            {getNewRoleStatusBadge(perm)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Clean Footer & 100% Keyboard Support */}
              <footer className="shrink-0 px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-slate-500">
                    Allowed: <strong className="text-emerald-700 font-bold">{newRoleAllowedCount}</strong> of 14 Pages
                  </span>
                  {(newRoleForm.canDiscountVoid || newRoleForm.canCreditCheckout) && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {[newRoleForm.canDiscountVoid && 'Discount & Void', newRoleForm.canCreditCheckout && 'Credit Checkout'].filter(Boolean).join(' • ')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsNewRoleModalOpen(false)}
                    className="h-9 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-95 text-white text-xs font-bold shadow-sm hover:shadow flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Create Role</span>
                    <kbd className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded font-mono font-bold border border-white/20">Enter</kbd>
                  </button>
                </div>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: REGISTER NEW STAFF PROFILE [F2] (MERCHANT-FRIENDLY & FAST)
       * ========================================================================= */}
      {isNewStaffModalOpen && (
        <div
          onKeyDown={(e) => { if (e.key === 'Escape') setIsNewStaffModalOpen(false); }}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <header className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-800 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm">Register New Staff Member</h3>
                  <p className="text-[11px] text-slate-300 font-normal">Add staff profile with assigned operational role &amp; credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewStaffModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form
              onSubmit={handleCreateNewStaff}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsNewStaffModalOpen(false);
                }
              }}
              className="p-5 space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    value={newStaffForm.name}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Ramesh Chandra"
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Assigned Role *</label>
                  <select
                    value={newStaffForm.role}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                  >
                    {rolesData.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Duty Shift</label>
                  <select
                    value={newStaffForm.shift}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, shift: e.target.value }))}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Morning (07:00 - 15:30)">Morning (07:00 - 15:30)</option>
                    <option value="Evening (15:00 - 23:30)">Evening (15:00 - 23:30)</option>
                    <option value="Night (23:00 - 07:30)">Night (23:00 - 07:30)</option>
                    <option value="General (09:00 - 18:00)">General (09:00 - 18:00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Primary POS / Workstation</label>
                  <input
                    type="text"
                    value={newStaffForm.terminal}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, terminal: e.target.value }))}
                    placeholder="e.g. FD-STATION-01, POS-TABLE-01"
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 flex justify-between">
                    <span>4-Digit Login PIN *</span>
                    <button
                      type="button"
                      onClick={() => {
                        const rand = Math.floor(1000 + Math.random() * 9000).toString();
                        setNewStaffForm(p => ({ ...p, pin: rand }));
                      }}
                      className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
                    >
                      Randomize
                    </button>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={newStaffForm.pin}
                    onChange={(e) => setNewStaffForm(prev => ({ ...prev, pin: e.target.value.replace(/\D/g, '') }))}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white font-mono text-xs font-bold text-center tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Official Work Email (Optional)</label>
                <input
                  type="email"
                  value={newStaffForm.email}
                  onChange={(e) => setNewStaffForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Defaults to firstname.lastname@moliaanhotel.com"
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewStaffModalOpen(false)}
                  className="h-9 px-4 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-105 active:scale-95 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: RESET STAFF SECURITY PIN & CREDENTIALS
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
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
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
            <span>Total Records: {auditLogs.length}</span>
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
            {auditLogs.map((log) => (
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

      {/* Floating Confirmation Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white text-xs font-semibold rounded-xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

