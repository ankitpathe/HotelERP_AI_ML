import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  BarChart3,
  BedDouble,
  Utensils,
  ShoppingCart,
  Receipt,
  Users,
  UserCheck,
  Wrench,
  FileText,
  CreditCard,
  PieChart,
  Layers,
  Download,
  Printer,
  Eye,
  Calendar,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Clock,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  FileSpreadsheet,
  FileDown,
  X,
  Plus,
  Play,
  Share2,
  DollarSign,
  ArrowUpRight,
  Filter,
  Check,
  Building,
  Coins,
  ArrowLeft,
  ChevronDown,
  Percent,
  Search,
  SlidersHorizontal,
  FileBarChart,
  BadgePercent,
  FileCheck2,
  Landmark,
  Wallet,
  Building2,
  Briefcase,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 1. 12 HIGH-DENSITY REPORT CATEGORIES SPECIFICATION
 * ========================================================================= */
const REPORT_CATEGORIES = [
  {
    id: 'sales',
    title: 'Sales Reports',
    subtitle: 'Revenue, bookings & invoices',
    icon: BarChart3,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-50 border border-blue-200',
    kpi: '₹ 1,28,450',
    tags: ['Daily Sales', 'Monthly Revenue', 'RevPAR Analysis'],
    summary: {
      pills: [
        { label: 'Gross Sales', value: '₹1,28,450' },
        { label: 'Room Revenue', value: '₹82,300' },
        { label: 'F&B Revenue', value: '₹46,150' },
        { label: 'Net Margin', value: '46.7%' }
      ],
      ledger: [
        { id: 'TX-101', date: '18 Sep 2026', ref: 'INV-8821', desc: 'Room 102 - Check-in Advance', mode: 'CASH', taxable: 4285, gst: 215, total: 4500 },
        { id: 'TX-102', date: '18 Sep 2026', ref: 'INV-8820', desc: 'Room 204 - Room Bill Checkout', mode: 'UPI', taxable: 11071, gst: 1329, total: 12400 },
        { id: 'TX-103', date: '18 Sep 2026', ref: 'INV-8819', desc: 'Restaurant Dine-In (Table #4)', mode: 'CARD', taxable: 4952, gst: 248, total: 5200 },
        { id: 'TX-104', date: '18 Sep 2026', ref: 'INV-8818', desc: 'Room 301 - Extended Stay Cash', mode: 'CASH', taxable: 7142, gst: 858, total: 8000 },
        { id: 'TX-105', date: '18 Sep 2026', ref: 'INV-8817', desc: 'Banquet Hall Advance Deposit', mode: 'UPI', taxable: 15000, gst: 1800, total: 16800 },
        { id: 'TX-106', date: '18 Sep 2026', ref: 'INV-8816', desc: 'Room 105 - Settlement', mode: 'CASH', taxable: 5848, gst: 702, total: 6550 }
      ]
    }
  },
  {
    id: 'room',
    title: 'Room Reports',
    subtitle: 'Occupancy, ADR & room rack',
    icon: BedDouble,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-50 border border-emerald-200',
    kpi: '88% Occupancy',
    tags: ['Occupancy Trend', 'Room Rack Log', 'ADR Performance'],
    summary: {
      pills: [
        { label: 'Total Rooms', value: '40' },
        { label: 'Occupied', value: '35 (88%)' },
        { label: 'ADR', value: '₹2,350' },
        { label: 'RevPAR', value: '₹2,057' }
      ],
      ledger: [
        { id: 'RM-101', date: '18 Sep 2026', ref: 'Deluxe Room', desc: 'Guest: Dr. Sunita Rao (2 Nights)', mode: 'Occupied', taxable: 2200, gst: 264, total: 2464 },
        { id: 'RM-102', date: '18 Sep 2026', ref: 'Deluxe Room', desc: 'Guest: Rahul Sharma (1 Night)', mode: 'Occupied', taxable: 2200, gst: 264, total: 2464 },
        { id: 'RM-201', date: '18 Sep 2026', ref: 'Executive Suite', desc: 'Guest: Kunal Kapoor (3 Nights)', mode: 'Occupied', taxable: 3500, gst: 630, total: 4130 },
        { id: 'RM-204', date: '18 Sep 2026', ref: 'Super Deluxe', desc: 'Guest: Pooja Gupta (Checkout Done)', mode: 'Turnaround', taxable: 2800, gst: 336, total: 3136 }
      ]
    }
  },
  {
    id: 'restaurant',
    title: 'Restaurant Reports',
    subtitle: 'F&B sales, KOT & menu mix',
    icon: Utensils,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-50 border border-purple-200',
    kpi: '142 KOTs',
    tags: ['F&B Revenue', 'Item-wise Sales', 'Table Turnover'],
    summary: {
      pills: [
        { label: 'F&B Sales', value: '₹46,150' },
        { label: 'Dine-In Orders', value: '₹28,400' },
        { label: 'Room Service', value: '₹12,250' },
        { label: 'Avg Ticket', value: '₹620' }
      ],
      ledger: [
        { id: 'KOT-235', date: '18 Sep 2026', ref: 'Table T2', desc: 'Dal Tadka, Jeera Rice, Paneer Butter Masala', mode: 'PAID', taxable: 900, gst: 45, total: 945 },
        { id: 'KOT-236', date: '18 Sep 2026', ref: 'Room 201', desc: 'Club Sandwich, Cold Coffee, French Fries', mode: 'ROOM BILL', taxable: 650, gst: 32, total: 682 },
        { id: 'KOT-237', date: '18 Sep 2026', ref: 'Table T4', desc: 'Chicken Biryani, Butter Naan, Raita', mode: 'PAID', taxable: 1200, gst: 60, total: 1260 }
      ]
    }
  },
  {
    id: 'inventory',
    title: 'Inventory Reports',
    subtitle: 'Stock valuation & purchase audit',
    icon: ShoppingCart,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-50 border border-amber-200',
    kpi: '₹ 3,45,000 Asset',
    tags: ['Low Stock Audit', 'Purchase Register', 'Stock Valuation'],
    summary: {
      pills: [
        { label: 'Total Valuation', value: '₹3,45,000' },
        { label: 'SKUs Active', value: '142 Items' },
        { label: 'Low Stock Items', value: '4 Alerts' },
        { label: 'Monthly Inward', value: '₹1,12,000' }
      ],
      ledger: [
        { id: 'PO-901', date: '18 Sep 2026', ref: 'INV-4412', desc: 'Amul Dairy Butter & Fresh Paneer 20Kg', mode: 'INWARD', taxable: 6800, gst: 340, total: 7140 },
        { id: 'PO-902', date: '17 Sep 2026', ref: 'INV-8819', desc: 'Basmati Rice Premium 50Kg Bag', mode: 'INWARD', taxable: 4200, gst: 210, total: 4410 },
        { id: 'PO-903', date: '16 Sep 2026', ref: 'INV-2291', desc: 'Guest Toiletries & Luxury Bath Amenities Kit', mode: 'INWARD', taxable: 8500, gst: 1530, total: 10030 }
      ]
    }
  },
  {
    id: 'expense',
    title: 'Expense Reports',
    subtitle: 'Petty cash & operational outflow',
    icon: Receipt,
    iconColor: 'text-rose-600',
    iconBg: 'bg-rose-50 border border-rose-200',
    kpi: '₹ 68,450',
    tags: ['Petty Cash Ledger', 'Departmental Spend', 'Vendor Payables'],
    summary: {
      pills: [
        { label: 'Total Outflows', value: '₹68,450' },
        { label: 'Cash Till Paid', value: '₹4,200' },
        { label: 'Bank & UPI Paid', value: '₹4,250' },
        { label: 'Pending Dues', value: '₹18,200' }
      ],
      ledger: [
        { id: 'VCH-101', date: '18 Sep 2026', ref: 'CSM-4412', desc: 'Chhindwara Sabzi Mandi - Fresh Vegetables', mode: 'CASH', taxable: 1850, gst: 0, total: 1850 },
        { id: 'VCH-102', date: '18 Sep 2026', ref: 'IOC-8821', desc: 'Indian Oil Fuel - 35L Generator Diesel', mode: 'UPI', taxable: 3250, gst: 0, total: 3250 },
        { id: 'VCH-103', date: '18 Sep 2026', ref: 'CHS-1904', desc: 'City Hardware - Plumbing Teflon & Washers', mode: 'CASH', taxable: 850, gst: 0, total: 850 }
      ]
    }
  },
  {
    id: 'guest',
    title: 'Guest Reports',
    subtitle: 'Stay history, folios & profiling',
    icon: Users,
    iconColor: 'text-sky-600',
    iconBg: 'bg-sky-50 border border-sky-200',
    kpi: '34 Check-ins',
    tags: ['Guest Demographics', 'Corporate Folios', 'Repeat Guest Ratio'],
    summary: {
      pills: [
        { label: 'In-House Guests', value: '54 Guests' },
        { label: 'Check-ins Today', value: '18' },
        { label: 'Check-outs Today', value: '14' },
        { label: 'Repeat Ratio', value: '38%' }
      ],
      ledger: [
        { id: 'GST-01', date: '18 Sep 2026', ref: 'Room 101', desc: 'Dr. Sunita Rao - Pune, MH (VIP Corporate)', mode: 'IN-HOUSE', taxable: 2200, gst: 264, total: 2464 },
        { id: 'GST-02', date: '18 Sep 2026', ref: 'Room 201', desc: 'Kunal Kapoor - Mumbai, MH (Direct OTA)', mode: 'IN-HOUSE', taxable: 3500, gst: 630, total: 4130 }
      ]
    }
  },
  {
    id: 'staff',
    title: 'Staff Reports',
    subtitle: 'Attendance, payroll & shifts',
    icon: UserCheck,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-50 border border-teal-200',
    kpi: '28 Present',
    tags: ['Shift Log', 'Housekeeping Speed', 'Front Desk Terminal Log'],
    summary: {
      pills: [
        { label: 'Staff on Duty', value: '28 / 30' },
        { label: 'Attendance', value: '93.3%' },
        { label: 'Turnaround Avg', value: '22 mins' },
        { label: 'Active Shift', value: 'Morning' }
      ],
      ledger: [
        { id: 'STF-01', date: '18 Sep 2026', ref: 'FD-01', desc: 'Pooja Verma - Lead Cashier (Front Desk)', mode: 'PRESENT', taxable: 0, gst: 0, total: 0 },
        { id: 'STF-02', date: '18 Sep 2026', ref: 'HK-04', desc: 'Sunil Kumar - Housekeeping Attendant', mode: 'PRESENT', taxable: 0, gst: 0, total: 0 }
      ]
    }
  },
  {
    id: 'maintenance',
    title: 'Maintenance Reports',
    subtitle: 'Work orders, downtime & repairs',
    icon: Wrench,
    iconColor: 'text-red-600',
    iconBg: 'bg-red-50 border border-red-200',
    kpi: '2 Pending',
    tags: ['Equipment AMC', 'Work Order Resolution', 'Cost of Repairs'],
    summary: {
      pills: [
        { label: 'Total Tickets', value: '18' },
        { label: 'Pending', value: '5' },
        { label: 'Resolved Today', value: '7' },
        { label: 'Spares Cost', value: '₹4,825' }
      ],
      ledger: [
        { id: 'MR-001', date: '18 Sep 2026', ref: 'Room 101', desc: 'Daikin AC Compressor humming & gas recharge', mode: 'RESOLVED', taxable: 1800, gst: 324, total: 2124 },
        { id: 'MR-002', date: '18 Sep 2026', ref: 'Room 104', desc: 'Jaquar Shower Tap Mixer Spindle Replacement', mode: 'IN-PROGRESS', taxable: 450, gst: 81, total: 531 }
      ]
    }
  },
  {
    id: 'tax',
    title: 'Tax Reports',
    subtitle: 'GST, GSTR-1, GSTR-3B & HSN',
    icon: FileText,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-50 border border-orange-200',
    kpi: '₹ 19,420 GST',
    tags: ['GSTR-1 Summary', 'GSTR-3B Tax Offset', 'HSN/SAC Breakdown'],
    summary: {
      pills: [
        { label: 'Gross Taxable', value: '₹1,28,450' },
        { label: 'CGST (2.5%/6%)', value: '₹3,211' },
        { label: 'SGST (2.5%/6%)', value: '₹3,211' },
        { label: 'Total Tax Liability', value: '₹6,422' }
      ],
      ledger: [
        { id: 'INV-8821', date: '18 Sep 2026', ref: 'SAC 996311', desc: 'Room 102 Lodging Tariff (12% GST Slab)', mode: 'B2C', taxable: 4285, gst: 215, total: 4500 },
        { id: 'INV-8820', date: '18 Sep 2026', ref: 'SAC 996311', desc: 'Room 204 Suite Accommodation (12% GST)', mode: 'B2C', taxable: 11071, gst: 1329, total: 12400 },
        { id: 'INV-8819', date: '18 Sep 2026', ref: 'SAC 996331', desc: 'Restaurant Dining Service (5% GST Slab)', mode: 'B2C', taxable: 4952, gst: 248, total: 5200 },
        { id: 'INV-8817', date: '18 Sep 2026', ref: 'SAC 997212', desc: 'Banquet Hall Corporate Event (18% GST)', mode: 'B2B', taxable: 15000, gst: 1800, total: 16800 }
      ]
    }
  },
  {
    id: 'payment',
    title: 'Payment Reports',
    subtitle: 'Cash, UPI, Cards & Bank transfer',
    icon: CreditCard,
    iconColor: 'text-indigo-600',
    iconBg: 'bg-indigo-50 border border-indigo-200',
    kpi: 'UPI 48% • Cash 32%',
    tags: ['Cash Drawer Settlement', 'EDC Card Batch', 'Refund Registry'],
    summary: {
      pills: [
        { label: 'UPI QR Payouts', value: '₹38,200 (48%)' },
        { label: 'Cash in Till', value: '₹19,050 (32%)' },
        { label: 'Card Swipes', value: '₹16,400 (15%)' },
        { label: 'Corporate NEFT', value: '₹12,000 (5%)' }
      ],
      ledger: [
        { id: 'PAY-01', date: '18 Sep 2026', ref: 'HDFC UPI', desc: 'Pooja Gupta GPay Settlement', mode: 'UPI', taxable: 12400, gst: 0, total: 12400 },
        { id: 'PAY-02', date: '18 Sep 2026', ref: 'Front Desk Till', desc: 'Vikram Malhotra Room 301 Cash', mode: 'CASH', taxable: 8000, gst: 0, total: 8000 },
        { id: 'PAY-03', date: '18 Sep 2026', ref: 'HDFC EDC', desc: 'Walk-in Table #4 Visa Card Swipe', mode: 'CARD', taxable: 5200, gst: 0, total: 5200 }
      ]
    }
  },
  {
    id: 'business',
    title: 'Business Reports',
    subtitle: 'Profit & Loss, EBITDA & health',
    icon: PieChart,
    iconColor: 'text-cyan-600',
    iconBg: 'bg-cyan-50 border border-cyan-200',
    kpi: '46.7% Margin',
    tags: ['P&L Statement', 'EBITDA Summary', 'Year-on-Year Growth'],
    summary: {
      pills: [
        { label: 'Total Revenue', value: '₹1,28,450' },
        { label: 'Direct COGS', value: '₹28,450' },
        { label: 'Operating Cost', value: '₹40,000' },
        { label: 'Net EBITDA', value: '₹60,000 (46.7%)' }
      ],
      ledger: [
        { id: 'PL-01', date: '18 Sep 2026', ref: 'Revenue', desc: 'Combined Room, Banquet & Restaurant Income', mode: 'INCOME', taxable: 128450, gst: 0, total: 128450 },
        { id: 'PL-02', date: '18 Sep 2026', ref: 'COGS', desc: 'F&B Food Cost & Ingredient Inward', mode: 'EXPENSE', taxable: 28450, gst: 0, total: -28450 },
        { id: 'PL-03', date: '18 Sep 2026', ref: 'OPEX', desc: 'Staff Payroll, Energy & Maintenance Allocations', mode: 'EXPENSE', taxable: 40000, gst: 0, total: -40000 }
      ]
    }
  },
  {
    id: 'custom',
    title: 'Custom Reports',
    subtitle: 'Custom date filters & CSV engine',
    icon: Layers,
    iconColor: 'text-slate-700',
    iconBg: 'bg-slate-100 border border-slate-300',
    kpi: 'Ad-hoc Engine',
    tags: ['Custom Date Range', 'Export CSV / PDF', 'Formula Metrics'],
    summary: {
      pills: [
        { label: 'Filter Fields', value: '14 Active' },
        { label: 'Export Formats', value: 'CSV, Excel, PDF' },
        { label: 'Scheduled Runs', value: 'Daily 02:30 AM' },
        { label: 'Engine Status', value: 'Ready' }
      ],
      ledger: [
        { id: 'CST-01', date: '18 Sep 2026', ref: 'Audit Log', desc: 'Front Desk & Shift Handover Activity Ledger', mode: 'AUDIT', taxable: 128450, gst: 6422, total: 134872 },
        { id: 'CST-02', date: '18 Sep 2026', ref: 'Room Tax', desc: 'Lodging Occupancy & RevPAR Aggregation', mode: 'EXPORT', taxable: 82300, gst: 4115, total: 86415 },
        { id: 'CST-03', date: '18 Sep 2026', ref: 'F&B POS', desc: 'Restaurant Dining & In-Room Service Journal', mode: 'EXPORT', taxable: 46150, gst: 2307, total: 48457 }
      ]
    }
  }
];

/* =========================================================================
 * 2. 7-DAY REVENUE TREND DATASET (SVG AREA GRAPH)
 * ========================================================================= */
const SEVEN_DAY_REVENUE = [
  { day: '12 Sep', roomRev: 71000, restRev: 38000, total: 109000, revPar: 1775 },
  { day: '13 Sep', roomRev: 74500, restRev: 41200, total: 115700, revPar: 1862 },
  { day: '14 Sep', roomRev: 78000, restRev: 39500, total: 117500, revPar: 1950 },
  { day: '15 Sep', roomRev: 76200, restRev: 43000, total: 119200, revPar: 1905 },
  { day: '16 Sep', roomRev: 80100, restRev: 44500, total: 124600, revPar: 2002 },
  { day: '17 Sep', roomRev: 81400, restRev: 45200, total: 126600, revPar: 2035 },
  { day: '18 Sep', roomRev: 82300, restRev: 46150, total: 128450, revPar: 2057 }
];

/* =========================================================================
 * 3. DEFAULT RECENT AUDITS DATASET
 * ========================================================================= */
const INITIAL_RECENT_REPORTS = [
  {
    id: 1,
    name: 'Daily Sales & Revenue Report',
    dateRange: '18 Sep 2026',
    generatedOn: '18 Sep 2026 04:30 PM',
    generatedBy: 'Rahul Sharma',
    type: 'sales',
    format: 'PDF',
    size: '245 KB',
    status: 'Ready',
    records: 48,
    totalAmount: '₹ 1,28,450'
  },
  {
    id: 2,
    name: 'Operating Expense & Petty Cash Report',
    dateRange: '01 Sep - 18 Sep 2026',
    generatedOn: '18 Sep 2026 02:15 PM',
    generatedBy: 'Rohan Gupta',
    type: 'expense',
    format: 'CSV',
    size: '180 KB',
    status: 'Ready',
    records: 20,
    totalAmount: '₹ 68,450'
  },
  {
    id: 3,
    name: 'Room Occupancy, RevPAR & ADR Audit',
    dateRange: '10 Sep - 17 Sep 2026',
    generatedOn: '18 Sep 2026 10:00 AM',
    generatedBy: 'Anil Verma (GM)',
    type: 'room',
    format: 'PDF',
    size: '520 KB',
    status: 'Ready',
    records: 124,
    totalAmount: '₹ 82,300'
  },
  {
    id: 4,
    name: 'Restaurant F&B Sales & KOT Breakdown',
    dateRange: '17 Sep 2026',
    generatedOn: '17 Sep 2026 11:45 PM',
    generatedBy: 'Chef Sanjeev Roy',
    type: 'restaurant',
    format: 'PDF',
    size: '310 KB',
    status: 'Ready',
    records: 142,
    totalAmount: '₹ 46,150'
  },
  {
    id: 5,
    name: 'GST Tax Summary & HSN Statement (GSTR-1)',
    dateRange: '01 Aug - 31 Aug 2026',
    generatedOn: '15 Sep 2026 06:20 PM',
    generatedBy: 'Rohan Gupta',
    type: 'tax',
    format: 'CSV',
    size: '410 KB',
    status: 'Ready',
    records: 310,
    totalAmount: '₹ 38,450'
  }
];

export default function ReportsModule() {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // Hotel Meta
  const hotelMeta = useMemo(() => ({
    name: 'ABC Grand Hotel',
    gstin: '08AAAAA0000A1Z5',
    address: 'Station Road, Civil Lines, Chhindwara, MP - 480001',
    phone: '+91 7162 245678',
    manager: 'Rahul Sharma'
  }), []);

  // 1. Date Filter & Night Audit Date
  const [businessDate, setBusinessDate] = useState(() => {
    try {
      return localStorage.getItem('moliaan_business_date') || '18 Sep 2026';
    } catch {
      return '18 Sep 2026';
    }
  });
  const [globalDateFilter, setGlobalDateFilter] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_business_date');
      return saved ? `Today (${saved})` : 'Today (18 Sep 2026)';
    } catch {
      return 'Today (18 Sep 2026)';
    }
  });
  const [lastAuditTime, setLastAuditTime] = useState(() => {
    try {
      return localStorage.getItem('moliaan_last_audit_time') || '02:30 AM';
    } catch {
      return '02:30 AM';
    }
  });

  // 2. Focused Category Index for Arrow Keys Navigation
  const [focusedCatIndex, setFocusedCatIndex] = useState(0);

  // 3. Modals State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [activeCategoryReport, setActiveCategoryReport] = useState(REPORT_CATEGORIES[0]);
  const [modalDateRange, setModalDateRange] = useState('Today');
  const [modalSearch, setModalSearch] = useState('');
  const [taxSubTab, setTaxSubTab] = useState('hsn'); // 'hsn' | 'gstr1'
  const [customModule, setCustomModule] = useState('All Modules');
  const [customDateRange, setCustomDateRange] = useState('Today');
  const [customFormat, setCustomFormat] = useState('csv');

  const [isNightAuditOpen, setIsNightAuditOpen] = useState(false);
  const [isFlashReportOpen, setIsFlashReportOpen] = useState(false);
  const [isExecutiveSummaryOpen, setIsExecutiveSummaryOpen] = useState(false);
  const [reportToPrint, setReportToPrint] = useState(null);

  // 4. Recent Reports State with LocalStorage Persistence
  const [recentReports, setRecentReports] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_recent_reports');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load recent reports', e);
    }
    return INITIAL_RECENT_REPORTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_erp_recent_reports', JSON.stringify(recentReports));
    } catch (e) {
      console.warn('Could not save recent reports', e);
    }
  }, [recentReports]);

  // Chart Tooltip Hover State
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Dynamic ledger records based on modal date range
  const dynamicCategoryLedger = useMemo(() => {
    if (!activeCategoryReport) return [];
    const baseLedger = activeCategoryReport.summary?.ledger || [];

    let filtered = baseLedger;
    if (modalDateRange === 'Yesterday') {
      filtered = baseLedger.map(row => ({
        ...row,
        date: '17 Sep 2026',
        taxable: Math.round(row.taxable * 0.98),
        gst: Math.round(row.gst * 0.98),
        total: Math.round(row.total * 0.98)
      }));
    } else if (modalDateRange === 'Last 7 Days') {
      filtered = [
        ...baseLedger,
        ...baseLedger.map((r, i) => ({
          ...r,
          id: `${r.id}-D${i + 1}`,
          date: '15 Sep 2026',
          taxable: Math.round(r.taxable * 1.05),
          total: Math.round(r.total * 1.05)
        }))
      ];
    } else if (modalDateRange === 'This Month') {
      filtered = [
        ...baseLedger,
        ...baseLedger.map((r, i) => ({
          ...r,
          id: `${r.id}-M${i + 1}`,
          date: '10 Sep 2026',
          taxable: Math.round(r.taxable * 1.1),
          total: Math.round(r.total * 1.1)
        })),
        ...baseLedger.map((r, i) => ({
          ...r,
          id: `${r.id}-M${i + 10}`,
          date: '04 Sep 2026',
          taxable: Math.round(r.taxable * 0.95),
          total: Math.round(r.total * 0.95)
        }))
      ];
    }

    if (modalSearch.trim()) {
      const q = modalSearch.toLowerCase();
      filtered = filtered.filter(r =>
        r.id.toLowerCase().includes(q) ||
        r.ref.toLowerCase().includes(q) ||
        r.desc.toLowerCase().includes(q) ||
        r.mode.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [activeCategoryReport, modalDateRange, modalSearch]);

  // Dynamic pills based on date range
  const dynamicCategoryPills = useMemo(() => {
    if (!activeCategoryReport) return [];
    const basePills = activeCategoryReport.summary?.pills || [];

    if (modalDateRange === 'Yesterday') {
      return basePills.map((p, idx) => {
        if (idx === 0) return { ...p, value: '₹1,26,600' };
        if (idx === 1) return { ...p, value: '₹81,400' };
        if (idx === 2) return { ...p, value: '₹45,200' };
        return p;
      });
    } else if (modalDateRange === 'Last 7 Days') {
      return basePills.map((p, idx) => {
        if (idx === 0) return { ...p, value: '₹8,50,050' };
        if (idx === 1) return { ...p, value: '₹5,44,700' };
        if (idx === 2) return { ...p, value: '₹3,05,350' };
        return p;
      });
    } else if (modalDateRange === 'This Month') {
      return basePills.map((p, idx) => {
        if (idx === 0) return { ...p, value: '₹28,40,000' };
        if (idx === 1) return { ...p, value: '₹18,10,000' };
        if (idx === 2) return { ...p, value: '₹10,30,000' };
        return p;
      });
    }
    return basePills;
  }, [activeCategoryReport, modalDateRange]);

  // =========================================================================
  // ACTIONS & HANDLERS
  // =========================================================================
  const handleOpenReportModal = useCallback((category) => {
    setActiveCategoryReport(category);
    setModalDateRange('Today');
    setModalSearch('');
    setIsReportModalOpen(true);
  }, []);

  // Export CSV for Active Report (F8)
  const handleExportActiveCSV = useCallback(() => {
    if (!activeCategoryReport) return;
    const ledger = dynamicCategoryLedger;
    if (ledger.length === 0) {
      if (notify) notify('No data to export', 'error');
      return;
    }

    const headers = Object.keys(ledger[0]).join(',');
    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers, ...ledger.map(row => Object.values(row).map(v => `"${v || ''}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hotel_${activeCategoryReport.id}_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (notify) notify(`Exported ${activeCategoryReport.title} to CSV`, 'success');
  }, [activeCategoryReport, dynamicCategoryLedger, notify]);

  // Export Full Master CSV (F8 outside modal)
  const handleExportMasterCSV = useCallback(() => {
    const allRows = [];
    REPORT_CATEGORIES.forEach(cat => {
      (cat.summary?.ledger || []).forEach(row => {
        allRows.push({ Category: cat.title, ...row });
      });
    });

    const headers = Object.keys(allRows[0]).join(',');
    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers, ...allRows.map(row => Object.values(row).map(v => `"${v || ''}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hotel_Master_Financial_Audit_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (notify) notify('Master Financial Audit exported to CSV', 'success');
  }, [notify]);

  // Generate Flash Report (Alt+0)
  const handleGenerateFlashReport = useCallback(() => {
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const newReport = {
      id: Date.now(),
      name: `Daily Flash Report (${businessDate})`,
      dateRange: businessDate,
      generatedOn: `${businessDate} ${timeStr}`,
      generatedBy: 'Rahul Sharma (Audit)',
      type: 'sales',
      format: 'PDF',
      size: '290 KB',
      status: 'Ready',
      records: 52,
      totalAmount: '₹ 1,28,450'
    };

    setRecentReports(prev => [newReport, ...prev]);
    setIsFlashReportOpen(true);
    if (notify) notify('Daily Flash Report generated and added to Recent Reports table.', 'success');
  }, [businessDate, notify]);

  // Download Single Report from Recent Audits table
  const handleDownloadReportRow = useCallback((rep) => {
    const headers = ['REPORT ID', 'REPORT NAME', 'DATE RANGE', 'GENERATED ON', 'GENERATED BY', 'FORMAT', 'RECORDS', 'TOTAL AMOUNT'];
    const row = [rep.id, rep.name, rep.dateRange, rep.generatedOn, rep.generatedBy, rep.format, rep.records, rep.totalAmount];
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), row.map(v => `"${v || ''}"`).join(',')].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${rep.name.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (notify) notify(`Downloaded ${rep.name}`, 'success');
  }, [notify]);

  // Print specific report
  const handlePrintSpecificReport = useCallback((rep) => {
    setReportToPrint(rep);
    setTimeout(() => {
      window.print();
    }, 100);
  }, []);

  // Run Night Audit & Roll Date
  const handleConfirmNightAudit = () => {
    const nextDate = '19 Sep 2026';
    setBusinessDate(nextDate);
    setGlobalDateFilter(`Today (${nextDate})`);
    try {
      localStorage.setItem('moliaan_business_date', nextDate);
    } catch (e) {
      console.warn('Could not save business date', e);
    }
    const timeNow = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    setLastAuditTime(timeNow);
    localStorage.setItem('moliaan_last_audit_time', timeNow);

    setIsNightAuditOpen(false);

    // Append Night Audit Flash Report
    const auditReport = {
      id: Date.now(),
      name: `Night Audit Consolidated Report (18 Sep 2026)`,
      dateRange: '18 Sep 2026',
      generatedOn: `${nextDate} ${timeNow}`,
      generatedBy: 'Night Auditor (Automated)',
      type: 'business',
      format: 'PDF',
      size: '640 KB',
      status: 'Ready',
      records: 184,
      totalAmount: '₹ 1,28,450'
    };
    setRecentReports(prev => [auditReport, ...prev]);

    // Persist night audit state
    try {
      const audits = JSON.parse(localStorage.getItem('moliaan_night_audits') || '[]');
      localStorage.setItem('moliaan_night_audits', JSON.stringify([auditReport, ...audits]));
    } catch (e) {
      console.warn('Night audit save error', e);
    }

    if (notify) {
      notify('Night Audit completed successfully. Business date rolled to next operational day (19 Sep 2026).', 'success');
    }
  };

  // Custom Report Generator Download
  const handleGenerateCustomReport = () => {
    const rows = [
      { Module: customModule, DateRange: customDateRange, Metric: 'Total Turnover', Value: '₹1,28,450' },
      { Module: customModule, DateRange: customDateRange, Metric: 'Lodging Room Tariffs', Value: '₹82,300' },
      { Module: customModule, DateRange: customDateRange, Metric: 'Restaurant Dining & POS', Value: '₹46,150' },
      { Module: customModule, DateRange: customDateRange, Metric: 'Operating Outflow & Expenses', Value: '₹68,450' },
      { Module: customModule, DateRange: customDateRange, Metric: 'Net Operational Margin', Value: '₹60,000 (46.7%)' }
    ];

    const headers = Object.keys(rows[0]).join(',');
    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers, ...rows.map(row => Object.values(row).map(v => `"${v || ''}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hotel_Custom_${customModule.replace(/\s+/g, '_')}_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Add to recent reports
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const newEntry = {
      id: Date.now(),
      name: `Custom ${customModule} (${customDateRange})`,
      dateRange: customDateRange,
      generatedOn: `${businessDate} ${timeStr}`,
      generatedBy: `${hotelMeta.manager} (Custom)`,
      type: 'custom',
      format: customFormat.toUpperCase(),
      size: '195 KB',
      status: 'Ready',
      records: rows.length,
      totalAmount: '₹ 1,28,450'
    };
    setRecentReports(prev => [newEntry, ...prev]);

    if (notify) notify(`Generated and downloaded custom ${customModule} report`, 'success');
  };

  // =========================================================================
  // 100% MOUSE-FREE ERGONOMIC KEYBOARD LISTENER
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // Escape: Close open modals
      if (e.key === 'Escape') {
        if (isReportModalOpen) { setIsReportModalOpen(false); return; }
        if (isNightAuditOpen) { setIsNightAuditOpen(false); return; }
        if (isFlashReportOpen) { setIsFlashReportOpen(false); return; }
        if (isExecutiveSummaryOpen) { setIsExecutiveSummaryOpen(false); return; }
      }

      // Alt+N or F12: Run Night Audit Workflow
      if (e.key === 'F12' || (e.altKey && (e.key === 'n' || e.key === 'N'))) {
        e.preventDefault();
        setIsNightAuditOpen(true);
        return;
      }

      // Alt+0: Generate Flash Report
      if (e.altKey && e.key === '0') {
        e.preventDefault();
        handleGenerateFlashReport();
        return;
      }

      // F8: Export CSV
      if (e.key === 'F8') {
        e.preventDefault();
        if (isReportModalOpen) handleExportActiveCSV();
        else handleExportMasterCSV();
        return;
      }

      // F9: Print Executive Summary
      if (e.key === 'F9') {
        e.preventDefault();
        setIsExecutiveSummaryOpen(true);
        return;
      }

      // F5: Print active report
      if (e.key === 'F5') {
        e.preventDefault();
        window.print();
        return;
      }

      if (isInput) return;

      // Arrow Keys: Navigate 12 category cards (4 columns x 3 rows)
      if (!isReportModalOpen && !isNightAuditOpen && !isFlashReportOpen && !isExecutiveSummaryOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setFocusedCatIndex(prev => (prev + 1) % REPORT_CATEGORIES.length);
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setFocusedCatIndex(prev => (prev - 1 + REPORT_CATEGORIES.length) % REPORT_CATEGORIES.length);
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedCatIndex(prev => (prev + 4) % REPORT_CATEGORIES.length);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedCatIndex(prev => (prev - 4 + REPORT_CATEGORIES.length) % REPORT_CATEGORIES.length);
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          handleOpenReportModal(REPORT_CATEGORIES[focusedCatIndex]);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isReportModalOpen,
    isNightAuditOpen,
    isFlashReportOpen,
    isExecutiveSummaryOpen,
    focusedCatIndex,
    handleOpenReportModal,
    handleExportActiveCSV,
    handleExportMasterCSV,
    handleGenerateFlashReport
  ]);

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* =========================================================================
       * STEP 1: HERO ACTION BAR & STRATEGIC TELEMETRY STRIP (h-12)
       * ========================================================================= */}
      <header className="h-12 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 z-10">
        {/* Left: BarChart3 Icon + Title + Night Audit Verified Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <BarChart3 className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
            Reports &amp; Hotel Intelligence
          </span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-bold whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>NIGHT AUDIT VERIFIED (Today, {businessDate})</span>
          </div>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Global Date Filter Pill */}
          <select
            value={globalDateFilter}
            onChange={(e) => setGlobalDateFilter(e.target.value)}
            className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer whitespace-nowrap"
          >
            <option value={`Today (${businessDate})`}>Today ({businessDate})</option>
            <option value="Yesterday">Yesterday</option>
            <option value="Last 7 Days">Last 7 Days</option>
            <option value="This Month (MTD)">This Month (MTD)</option>
            <option value="Financial Year (YTD)">Financial Year (YTD)</option>
          </select>

          {/* Print Executive Summary (F9) */}
          <button
            type="button"
            onClick={() => setIsExecutiveSummaryOpen(true)}
            className="h-9 px-3 rounded-lg whitespace-nowrap bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>Print Executive Summary</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono">F9</kbd>
          </button>

          {/* Run Night Audit (Alt+N / F12) */}
          <button
            type="button"
            onClick={() => setIsNightAuditOpen(true)}
            className="h-9 px-3.5 rounded-lg whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-all"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Run Night Audit</span>
            <kbd className="bg-indigo-700 text-indigo-200 text-[10px] px-1 py-0.5 rounded font-mono">F12</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * STEP 1: COMPACT METRIC CARDS (Single Row, Height 56px)
       * ========================================================================= */}
      <section className="h-14 shrink-0 px-4 py-2 bg-slate-50 border-b border-slate-200 grid grid-cols-4 gap-3">
        {/* Card 1: Total Revenue */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl px-3 py-1.5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Total Revenue (+12%)</div>
            <div className="text-base font-black text-emerald-950 leading-tight">₹1,28,450</div>
          </div>
          <span className="text-[10px] font-medium text-emerald-700">Combined Lodging &amp; POS</span>
        </div>

        {/* Card 2: Operating Expenses */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Operating Expenses (+8%)</div>
            <div className="text-base font-black text-slate-900 leading-tight">₹68,450</div>
          </div>
          <span className="text-[10px] font-medium text-slate-400">Petty &amp; Vendor Outflows</span>
        </div>

        {/* Card 3: Room Revenue */}
        <div className="bg-sky-50/70 border border-sky-200 rounded-xl px-3 py-1.5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Room Revenue (+14%)</div>
            <div className="text-base font-black text-sky-950 leading-tight">₹82,300</div>
          </div>
          <span className="text-[10px] font-medium text-sky-700">Front Desk &amp; OTAs</span>
        </div>

        {/* Card 4: Restaurant / POS Revenue */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-3 py-1.5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Restaurant / POS (+10%)</div>
            <div className="text-base font-black text-amber-950 leading-tight">₹46,150</div>
          </div>
          <span className="text-[10px] font-medium text-amber-700">Dine-in &amp; Room Service</span>
        </div>
      </section>

      {/* =========================================================================
       * STEP 2: HIGH-DENSITY REPORT CATEGORIES MATRIX (h-14, 4-Column Grid)
       * ========================================================================= */}
      <section className="shrink-0 px-4 py-2 bg-white border-b border-slate-200">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Hotel Intelligence Categories (Press ↑ ↓ ← → to navigate, Enter to inspect)
          </span>
          <span className="text-[10px] font-mono text-slate-400">12 Modular Ledgers</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {REPORT_CATEGORIES.map((cat, idx) => {
            const isFocused = focusedCatIndex === idx;
            return (
              <div
                key={cat.id}
                onClick={() => {
                  setFocusedCatIndex(idx);
                  handleOpenReportModal(cat);
                }}
                className={`group h-12 p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between shadow-2xs ${
                  isFocused
                    ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-500'
                    : 'border-slate-200/90 bg-white hover:border-indigo-500 hover:bg-indigo-50/30'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${cat.iconBg}`}>
                    <cat.icon className={`w-3.5 h-3.5 ${cat.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                      {cat.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 truncate font-medium">
                      {cat.kpi} • {cat.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 shrink-0 group-hover:translate-x-0.5 transition-all" />
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
       * STEP 3: ANALYTICS & RECENT REPORTS SPLIT WORKSPACE
       * ========================================================================= */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3">
        {/* 1. Left: Revenue Trend Graph (Last 7 Days) */}
        <div className="w-[45%] bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900">7-Day Revenue Velocity</h3>
                <p className="text-[10px] text-slate-400">Room vs Restaurant performance breakdown</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-semibold">
                <span className="flex items-center gap-1 text-blue-600">
                  <span className="w-2 h-2 rounded-full bg-blue-600" /> Room Rev
                </span>
                <span className="flex items-center gap-1 text-emerald-600">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" /> Restaurant Rev
                </span>
              </div>
            </div>

            {/* SVG Trend Graph container with fixed height and bottom padding */}
            <div className="pt-2 pb-1">
              <div className="h-32 w-full">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 400 110" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="400" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                  <line x1="0" y1="55" x2="400" y2="55" stroke="#f1f5f9" strokeDasharray="3 3" />
                  <line x1="0" y1="90" x2="400" y2="90" stroke="#f1f5f9" strokeDasharray="3 3" />

                  {/* Area 1: Room Revenue (Blue) */}
                  <polygon
                    points="0,105 0,55 66,50 133,44 200,47 266,40 333,37 400,35 400,105"
                    fill="rgba(37, 99, 235, 0.08)"
                  />
                  <polyline
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="0,55 66,50 133,44 200,47 266,40 333,37 400,35"
                  />

                  {/* Area 2: Restaurant Revenue (Emerald) */}
                  <polygon
                    points="0,105 0,80 66,75 133,78 200,73 266,69 333,67 400,65 400,105"
                    fill="rgba(5, 150, 105, 0.08)"
                  />
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="0,80 66,75 133,78 200,73 266,69 333,67 400,65"
                  />

                  {/* Interactive Points */}
                  {SEVEN_DAY_REVENUE.map((pt, i) => {
                    const x = (i / 6) * 400;
                    const yRoom = 35 + (82300 - pt.roomRev) * 0.002;
                    return (
                      <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredPoint(pt)} onMouseLeave={() => setHoveredPoint(null)}>
                        <circle cx={x} cy={yRoom} r="4" fill="#2563eb" className="hover:r-5 transition-all" />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* X-Axis Date Labels cleanly placed below the chart with pb-2 */}
              <div className="flex justify-between text-[10px] font-mono font-medium text-slate-500 pt-1.5 px-0.5">
                {SEVEN_DAY_REVENUE.map(pt => <span key={pt.day}>{pt.day}</span>)}
              </div>
            </div>
          </div>

          {/* Bottom Tooltip / RevPAR Strip separated cleanly with mt-2 */}
          <div className="mt-2 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs flex items-center justify-between">
            {hoveredPoint ? (
              <>
                <span className="font-bold text-slate-800">{hoveredPoint.day} Performance:</span>
                <span className="text-blue-700 font-mono font-bold">Room: ₹{hoveredPoint.roomRev.toLocaleString('en-IN')}</span>
                <span className="text-emerald-700 font-mono font-bold">F&amp;B: ₹{hoveredPoint.restRev.toLocaleString('en-IN')}</span>
                <span className="text-slate-900 font-mono font-black">RevPAR: ₹{hoveredPoint.revPar}</span>
              </>
            ) : (
              <>
                <span className="text-slate-500 text-[11px]">Hover points on trendline to inspect daily RevPAR and splits</span>
                <span className="text-indigo-600 font-bold text-[11px]">Today: ₹1,28,450 (Peak)</span>
              </>
            )}
          </div>
        </div>

        {/* 2. Center: Recent Generated Reports Table */}
        <div className="w-[36%] bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-900">Recent Generated Audits</h3>
              <span className="text-[10px] font-semibold text-slate-400">PDF &amp; CSV Exports</span>
            </div>

            <div className="overflow-y-auto max-h-[200px] divide-y divide-slate-100">
              {recentReports.map(rep => (
                <div key={rep.id} className="py-2 flex items-center justify-between hover:bg-slate-50 text-xs transition-colors">
                  <div className="min-w-0 pr-2">
                    <span className="font-bold text-slate-800 truncate block text-[11px]">{rep.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">
                      {rep.dateRange} • {rep.size}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadReportRow(rep)}
                      title="Download CSV"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintSpecificReport(rep)}
                      title="Print Report"
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
            <span>Audit archive holds up to 365 days</span>
            <span className="text-emerald-600 font-bold">● Storage Synced</span>
          </div>
        </div>

        {/* 3. Right: Automated Night Audit Schedule Widget */}
        <div className="w-[19%] bg-slate-900 text-white rounded-xl shadow-xs p-3.5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Night Audit</span>
              </div>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                ACTIVE
              </span>
            </div>

            <div>
              <h3 className="text-xs font-bold text-white leading-tight">
                Automated Day Turnover
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Rolls dates at 02:30 AM &amp; locks accounts.
              </p>
            </div>

            {/* Crisp Executive Audit Checklist */}
            <div className="bg-slate-800/80 rounded-lg p-2.5 border border-slate-700/60 space-y-1.5 text-[10px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" /> Room Tariff Posted
                </span>
                <span className="font-mono text-emerald-400 font-bold">₹82,300</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" /> POS Till Reconciled
                </span>
                <span className="font-mono text-emerald-400 font-bold">₹46,150</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" /> GST Ledger Locked
                </span>
                <span className="font-mono text-emerald-400 font-bold">₹6,422</span>
              </div>
              <div className="pt-1 border-t border-slate-700/80 flex items-center justify-between text-slate-400">
                <span>Last Audit Run:</span>
                <span className="font-mono text-slate-300 font-bold">{lastAuditTime}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <button
              type="button"
              onClick={handleGenerateFlashReport}
              className="w-full h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
            >
              <span>Flash Report</span>
              <kbd className="text-[9px] font-mono bg-indigo-700 px-1 py-0.2 rounded">Alt+0</kbd>
            </button>

            <button
              type="button"
              onClick={handleExportMasterCSV}
              className="w-full h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all border border-slate-700"
            >
              <Download className="w-3 h-3" />
              <span>Master CSV</span>
              <kbd className="text-[9px] font-mono bg-slate-700 px-1 py-0.2 rounded">F8</kbd>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * STEP 4: INTERACTIVE REPORT DRILL-DOWN VIEWER MODAL
       * ========================================================================= */}
      {isReportModalOpen && activeCategoryReport && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <header className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${activeCategoryReport.iconBg}`}>
                  <activeCategoryReport.icon className={`w-4 h-4 ${activeCategoryReport.iconColor}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{activeCategoryReport.title}</span>
                    <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                      {hotelMeta.name}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{activeCategoryReport.subtitle}</div>
                </div>
              </div>

              {/* Date Filter & Search inside Modal Header */}
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-xs">
                  {['Today', 'Yesterday', 'Last 7 Days', 'This Month'].map(range => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setModalDateRange(range)}
                      className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                        modalDateRange === range ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Summary Telemetry Pills (Dynamically recalculates on date range switch) */}
              <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {dynamicCategoryPills.map((pill, idx) => (
                  <div key={idx}>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {pill.label}
                    </span>
                    <span className="text-base font-black text-slate-900 mt-0.5 block font-mono">
                      {pill.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* SPECIALIZED VIEW 1: TAX REPORTS (HSN/SAC SUMMARY & GSTR-1) */}
              {activeCategoryReport.id === 'tax' ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTaxSubTab('hsn')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          taxSubTab === 'hsn' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        HSN / SAC Summary (GSTR-1 Table 12)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaxSubTab('gstr1')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          taxSubTab === 'gstr1' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        GSTR-1 Invoices &amp; B2B Breakdown
                      </button>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-slate-500">GSTIN: {hotelMeta.gstin}</span>
                  </div>

                  {taxSubTab === 'hsn' ? (
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">SAC CODE</th>
                            <th className="py-2.5 px-3">SERVICE DESCRIPTION</th>
                            <th className="py-2.5 px-2.5 text-center">TAX RATE</th>
                            <th className="py-2.5 px-3 text-right">TAXABLE VALUE (₹)</th>
                            <th className="py-2.5 px-2.5 text-right">CGST (₹)</th>
                            <th className="py-2.5 px-2.5 text-right">SGST (₹)</th>
                            <th className="py-2.5 px-3 text-right">TOTAL TAX (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-indigo-700">996311</td>
                            <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">Hotel Accommodation &gt; ₹1000 &le; ₹7500</td>
                            <td className="py-2.5 px-2.5 text-center font-bold">12%</td>
                            <td className="py-2.5 px-3 text-right text-slate-800">₹82,300</td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600">₹4,938</td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600">₹4,938</td>
                            <td className="py-2.5 px-3 text-right font-bold text-slate-900">₹9,876</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-indigo-700">996331</td>
                            <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">Restaurant Dining &amp; In-Room Service</td>
                            <td className="py-2.5 px-2.5 text-center font-bold">5%</td>
                            <td className="py-2.5 px-3 text-right text-slate-800">₹46,150</td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600">₹1,154</td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600">₹1,154</td>
                            <td className="py-2.5 px-3 text-right font-bold text-slate-900">₹2,308</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-indigo-700">997212</td>
                            <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">Banquet Hall &amp; Conference Space Rental</td>
                            <td className="py-2.5 px-2.5 text-center font-bold">18%</td>
                            <td className="py-2.5 px-3 text-right text-slate-800">₹15,000</td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600">₹1,350</td>
                            <td className="py-2.5 px-2.5 text-right text-slate-600">₹1,350</td>
                            <td className="py-2.5 px-3 text-right font-bold text-slate-900">₹2,700</td>
                          </tr>
                          <tr className="bg-slate-50 font-bold border-t-2 border-slate-300">
                            <td colSpan={3} className="py-2 px-3 text-slate-900 font-sans">CONSOLIDATED GST LIABILITY</td>
                            <td className="py-2 px-3 text-right text-slate-900">₹1,43,450</td>
                            <td className="py-2 px-2.5 text-right text-slate-900">₹7,442</td>
                            <td className="py-2 px-2.5 text-right text-slate-900">₹7,442</td>
                            <td className="py-2 px-3 text-right font-black text-emerald-700">₹14,884</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="py-2 px-3">INVOICE #</th>
                            <th className="py-2 px-2.5">DATE</th>
                            <th className="py-2 px-2.5">SAC</th>
                            <th className="py-2 px-3">DESCRIPTION</th>
                            <th className="py-2 px-2.5">TYPE</th>
                            <th className="py-2 px-2.5 text-right">TAXABLE</th>
                            <th className="py-2 px-2.5 text-right">GST</th>
                            <th className="py-2 px-3 text-right">TOTAL (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                          {dynamicCategoryLedger.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                              <td className="py-2 px-3 font-bold text-slate-900">{row.id}</td>
                              <td className="py-2 px-2.5 text-slate-600">{row.date}</td>
                              <td className="py-2 px-2.5 text-indigo-700 font-bold">{row.ref}</td>
                              <td className="py-2 px-3 font-sans text-slate-800">{row.desc}</td>
                              <td className="py-2 px-2.5">
                                <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                  {row.mode}
                                </span>
                              </td>
                              <td className="py-2 px-2.5 text-right text-slate-600">₹{row.taxable?.toLocaleString('en-IN')}</td>
                              <td className="py-2 px-2.5 text-right text-slate-600">₹{row.gst?.toLocaleString('en-IN')}</td>
                              <td className="py-2 px-3 text-right font-bold text-slate-900">₹{row.total?.toLocaleString('en-IN')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : activeCategoryReport.id === 'custom' ? (
                /* SPECIALIZED VIEW 2: CUSTOM REPORT BUILDER */
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                        Custom Report Parameter Matrix
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Generate on demand</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Target Department / Module</label>
                        <select
                          value={customModule}
                          onChange={(e) => setCustomModule(e.target.value)}
                          className="w-full h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                        >
                          <option value="All Modules">All Hotel Modules (Consolidated)</option>
                          <option value="Room Revenue & Reservations">Front Desk &amp; Room Revenue</option>
                          <option value="Restaurant POS & KOTs">Restaurant F&amp;B &amp; KOT Sales</option>
                          <option value="Stock Inventory & Assets">Stock Inventory &amp; Supplies</option>
                          <option value="Daily Expenses & Cash Till">Daily Expenses &amp; Outflows</option>
                          <option value="GST & Tax Audit">GST &amp; Tax Audit Trail</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Audit Time Horizon</label>
                        <select
                          value={customDateRange}
                          onChange={(e) => setCustomDateRange(e.target.value)}
                          className="w-full h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                        >
                          <option value="Today">Today ({businessDate})</option>
                          <option value="Yesterday">Yesterday</option>
                          <option value="Last 7 Days">Last 7 Days</option>
                          <option value="This Month">This Month (Sep 2026)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Export Container Format</label>
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setCustomFormat('csv')}
                            className={`flex-1 h-7 rounded-lg text-xs font-bold border transition-all ${
                              customFormat === 'csv' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            CSV File
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomFormat('pdf')}
                            className={`flex-1 h-7 rounded-lg text-xs font-bold border transition-all ${
                              customFormat === 'pdf' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            PDF Slip
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={handleGenerateCustomReport}
                        className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Generate &amp; Download Custom Report</span>
                      </button>
                    </div>
                  </div>

                  {/* Sample Itemized Records */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-2 px-3">RECORD ID</th>
                          <th className="py-2 px-2.5">DATE</th>
                          <th className="py-2 px-2.5">REFERENCE</th>
                          <th className="py-2 px-3">DESCRIPTION</th>
                          <th className="py-2 px-2.5">STATUS</th>
                          <th className="py-2 px-3 text-right">TOTAL (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dynamicCategoryLedger.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono font-bold text-slate-900">{row.id}</td>
                            <td className="py-2 px-2.5 text-slate-600">{row.date}</td>
                            <td className="py-2 px-2.5 font-mono text-slate-700">{row.ref}</td>
                            <td className="py-2 px-3 text-slate-800">{row.desc}</td>
                            <td className="py-2 px-2.5">
                              <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded text-[10px] font-bold font-mono">
                                {row.mode}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">₹{row.total?.toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* STANDARD ITEMIZE TRANSACTION AUDIT TRAIL TABLE */
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <div className="bg-slate-100/90 px-3 py-2 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-bold text-slate-700 text-xs uppercase tracking-wider">
                      Itemized Transaction Audit Trail
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {dynamicCategoryLedger.length} Records Listed ({modalDateRange})
                    </span>
                  </div>

                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3">RECORD ID</th>
                        <th className="py-2 px-2.5">DATE</th>
                        <th className="py-2 px-2.5">REFERENCE</th>
                        <th className="py-2 px-3">DESCRIPTION</th>
                        <th className="py-2 px-2.5">MODE</th>
                        <th className="py-2 px-2.5 text-right">TAXABLE</th>
                        <th className="py-2 px-2.5 text-right">GST</th>
                        <th className="py-2 px-3 text-right">NET VALUE (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dynamicCategoryLedger.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-slate-400">
                            No ledger records found for {modalDateRange}
                          </td>
                        </tr>
                      ) : (
                        dynamicCategoryLedger.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono font-bold text-slate-900">{row.id}</td>
                            <td className="py-2 px-2.5 text-slate-600">{row.date}</td>
                            <td className="py-2 px-2.5 font-mono text-slate-700">{row.ref}</td>
                            <td className="py-2 px-3 text-slate-800">{row.desc}</td>
                            <td className="py-2 px-2.5">
                              <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded text-[10px] font-bold font-mono">
                                {row.mode}
                              </span>
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono text-slate-600">₹{row.taxable?.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-2.5 text-right font-mono text-slate-600">₹{row.gst?.toLocaleString('en-IN')}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">₹{row.total?.toLocaleString('en-IN')}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <footer className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={handleExportActiveCSV}
                className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV (F8)</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-200/60 text-xs font-bold"
                >
                  Close (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Report (F5)</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 5: COMPREHENSIVE NIGHT AUDIT WORKFLOW MODAL (Alt+N / F12)
       * ========================================================================= */}
      {isNightAuditOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm">Hotel Night Audit &amp; Date Turnover</span>
              </div>
              <button type="button" onClick={() => setIsNightAuditOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-5 space-y-4 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Current Operational Date:</span>
                  <strong className="text-slate-900">{businessDate}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Next Business Day:</span>
                  <strong className="text-emerald-700">19 Sep 2026</strong>
                </div>
              </div>

              {/* Financial Verification & Reconciliation */}
              <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 space-y-1 text-xs">
                <span className="font-bold text-emerald-950 block text-[11px] uppercase tracking-wider mb-1">
                  Financial Reconciliation Verification:
                </span>
                <div className="flex justify-between text-slate-700">
                  <span>Room Revenue (Lodging):</span>
                  <strong className="font-mono text-slate-900">₹82,300</strong>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>Restaurant &amp; POS Outlets:</span>
                  <strong className="font-mono text-slate-900">₹46,150</strong>
                </div>
                <div className="flex justify-between text-emerald-900 font-bold border-t border-emerald-200 pt-1">
                  <span>Total Gross Revenue:</span>
                  <span className="font-mono text-emerald-950 font-black">₹1,28,450</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Operating Expenses (Outflow):</span>
                  <strong className="font-mono text-slate-900">-₹68,450</strong>
                </div>
                <div className="flex justify-between text-indigo-900 font-black border-t border-emerald-200 pt-1">
                  <span>Net Operating Profit:</span>
                  <span className="font-mono text-indigo-950">₹60,000 (46.7% Margin)</span>
                </div>
              </div>

              {/* 4 Progressive Verification Checkpoints */}
              <div className="space-y-2">
                <span className="font-bold text-slate-800 block text-xs">Pre-Audit Verification Steps:</span>

                <div className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Step 1: In-House Folio Reconciliation</span>
                      <span className="text-[10px] text-slate-400">35 Active Room Tariffs posted (₹82,300)</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">PASSED</span>
                </div>

                <div className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Step 2: Unposted POS Bills Check</span>
                      <span className="text-[10px] text-slate-400">0 open KOTs remaining in Kitchen pipeline</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">PASSED</span>
                </div>

                <div className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Step 3: Cash Drawer Shift Reconciliation</span>
                      <span className="text-[10px] text-slate-400">Expected ₹19,850 matches Physical ₹19,850</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">BALANCED</span>
                </div>

                <div className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Step 4: Room Turnover &amp; Date Roll</span>
                      <span className="text-[10px] text-slate-400">Prepares daily flash reports &amp; rolls to 19 Sep</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">READY</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNightAuditOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleConfirmNightAudit}
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Confirm &amp; Roll Business Date</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 6: DAILY MANAGEMENT FLASH REPORT MODAL (Alt+0)
       * ========================================================================= */}
      {isFlashReportOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-indigo-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="font-bold text-sm block">Daily Management Flash Report</span>
                  <span className="text-[10px] text-indigo-200">Business Date: {businessDate}</span>
                </div>
              </div>
              <button type="button" onClick={() => setIsFlashReportOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-5 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Total Gross Turnover</span>
                  <div className="text-lg font-black text-slate-900 font-mono mt-0.5">₹1,28,450</div>
                  <span className="text-[10px] text-emerald-600 font-semibold">+12% vs 7-day baseline</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Net Operating Profit</span>
                  <div className="text-lg font-black text-indigo-900 font-mono mt-0.5">₹60,000</div>
                  <span className="text-[10px] text-slate-500 font-semibold">46.7% Operating Margin</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-3 space-y-2 text-[11px]">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Room Lodging Revenue:</span>
                  <strong className="font-mono text-slate-900">₹82,300 (88% Occ • ADR ₹2,350 • RevPAR ₹2,057)</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Restaurant &amp; F&amp;B Revenue:</span>
                  <strong className="font-mono text-slate-900">₹46,150 (142 KOTs • Avg Ticket ₹620)</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Operating Outflow &amp; Petty Cash:</span>
                  <strong className="font-mono text-rose-700">₹68,450</strong>
                </div>
                <div className="flex justify-between pt-0.5">
                  <span className="text-slate-600">GST Collected:</span>
                  <strong className="font-mono text-emerald-700">₹6,422 (CGST ₹3,211 + SGST ₹3,211)</strong>
                </div>
              </div>

              {/* Payment Split */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5 text-[10px]">
                <span className="font-bold text-slate-700 uppercase tracking-wider block">Payment Tender Settlement Split:</span>
                <div className="flex justify-between">
                  <span>UPI / QR Net Transfers:</span>
                  <strong className="font-mono text-slate-900">₹61,656 (48%)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Cash in Front Till:</span>
                  <strong className="font-mono text-slate-900">₹41,104 (32%)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Credit Cards &amp; Corporate NEFT:</span>
                  <strong className="font-mono text-slate-900">₹25,690 (20%)</strong>
                </div>
              </div>

              <div className="flex justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleExportMasterCSV}
                  className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFlashReportOpen(false)}
                    className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                  >
                    Close (Esc)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Flash Slip</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 7: PRINT EXECUTIVE SUMMARY MODAL (F9)
       * ========================================================================= */}
      {isExecutiveSummaryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-300 p-6 space-y-4 font-mono text-[11px] leading-tight">
            <div className="text-center border-b border-dashed border-slate-400 pb-3">
              <h2 className="font-black text-base text-slate-900">{hotelMeta.name}</h2>
              <div className="text-[10px] text-slate-600">{hotelMeta.address}</div>
              <div className="font-bold text-slate-800 mt-1">*** EXECUTIVE NIGHT AUDIT &amp; FLASH REPORT ***</div>
              <div className="text-[10px] text-slate-500">Business Date: {businessDate} • Audited by {hotelMeta.manager}</div>
            </div>

            <div className="space-y-1.5 border-b border-dashed border-slate-400 pb-3">
              <div className="font-bold text-xs uppercase font-sans">Daily Financial Overview:</div>
              <div className="flex justify-between">
                <span>Total Hotel Gross Revenue:</span>
                <span className="font-black text-slate-900">₹1,28,450.00</span>
              </div>
              <div className="flex justify-between">
                <span>Room Lodging Revenue (88% Occ):</span>
                <span>₹82,300.00</span>
              </div>
              <div className="flex justify-between">
                <span>F&amp;B Restaurant &amp; In-Room:</span>
                <span>₹46,150.00</span>
              </div>
              <div className="flex justify-between">
                <span>Operating Expenses &amp; Petty Cash:</span>
                <span>₹68,450.00</span>
              </div>
              <div className="flex justify-between border-t border-dotted border-slate-300 pt-1 font-bold">
                <span>NET OPERATIONAL MARGIN:</span>
                <span>₹60,000.00 (46.7%)</span>
              </div>
            </div>

            <div className="space-y-1 border-b border-dashed border-slate-400 pb-3 text-[10px]">
              <div className="font-bold uppercase font-sans">Operational KPI Telemetry:</div>
              <div className="flex justify-between">
                <span>Average Daily Rate (ADR):</span>
                <span>₹2,350.00</span>
              </div>
              <div className="flex justify-between">
                <span>Revenue Per Available Room (RevPAR):</span>
                <span>₹2,057.00</span>
              </div>
              <div className="flex justify-between">
                <span>GST Collected (Tax Liability):</span>
                <span>₹6,422.00</span>
              </div>
            </div>

            <div className="pt-3 grid grid-cols-2 gap-4 text-center text-[10px] text-slate-500 font-sans">
              <div>
                <div className="border-b border-slate-400 h-6 mb-1" />
                <span>Duty Night Auditor</span>
              </div>
              <div>
                <div className="border-b border-slate-400 h-6 mb-1" />
                <span>General Manager</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 font-sans">
              <button
                type="button"
                onClick={() => setIsExecutiveSummaryOpen(false)}
                className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Executive Summary</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * DEDICATED PRINT CONTAINERS (#printable-executive-report & #printable-category-report)
       * (100% VISIBLE DURING @media print, ZERO BLANK PREVIEWS)
       * ========================================================================= */}
      <div id="printable-executive-report" className="hidden print:block font-sans text-black">
        <div className="max-w-2xl mx-auto border-2 border-black p-6 space-y-4">
          <div className="border-b-2 border-black pb-3 text-center">
            <h1 className="text-xl font-black uppercase tracking-tight">{hotelMeta.name}</h1>
            <p className="text-xs text-gray-700">{hotelMeta.address} • Ph: {hotelMeta.phone}</p>
            <p className="text-xs font-mono font-bold">GSTIN: {hotelMeta.gstin}</p>
            <div className="mt-2 inline-block px-4 py-1 bg-black text-white text-xs font-black uppercase tracking-widest">
              EXECUTIVE NIGHT AUDIT &amp; INTELLIGENCE SUMMARY
            </div>
            <p className="text-xs mt-1 text-gray-700">Business Date: {businessDate} • Audited by {hotelMeta.manager}</p>
          </div>

          <div className="grid grid-cols-4 gap-3 border border-black p-3 text-xs bg-gray-50">
            <div>
              <p className="text-gray-600 font-semibold">Total Revenue:</p>
              <p className="text-base font-black font-mono">₹1,28,450.00</p>
            </div>
            <div>
              <p className="text-gray-600 font-semibold">Room Revenue:</p>
              <p className="text-base font-black font-mono">₹82,300.00</p>
            </div>
            <div>
              <p className="text-gray-600 font-semibold">F&amp;B Revenue:</p>
              <p className="text-base font-black font-mono">₹46,150.00</p>
            </div>
            <div>
              <p className="text-gray-600 font-semibold">Net EBITDA:</p>
              <p className="text-base font-black font-mono text-emerald-800">₹60,000.00</p>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-xs border border-black mt-2">
            <thead>
              <tr className="bg-gray-200 border-b border-black text-[10px] uppercase font-bold">
                <th className="p-2 border-r border-black">Operational Head</th>
                <th className="p-2 border-r border-black">Activity Metric</th>
                <th className="p-2 border-r border-black">Status</th>
                <th className="p-2 text-right">Value (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300 font-mono text-xs">
              <tr>
                <td className="p-2 border-r border-gray-300 font-bold font-sans">Lodging (Front Desk)</td>
                <td className="p-2 border-r border-gray-300">35 / 40 Rooms (88% Occ • ADR ₹2,350)</td>
                <td className="p-2 border-r border-gray-300 font-sans">Audited &amp; Posted</td>
                <td className="p-2 text-right font-black">₹82,300.00</td>
              </tr>
              <tr>
                <td className="p-2 border-r border-gray-300 font-bold font-sans">Restaurant &amp; F&amp;B</td>
                <td className="p-2 border-r border-gray-300">142 KOTs Completed (Avg ₹620)</td>
                <td className="p-2 border-r border-gray-300 font-sans">Kitchen Balanced</td>
                <td className="p-2 text-right font-black">₹46,150.00</td>
              </tr>
              <tr>
                <td className="p-2 border-r border-gray-300 font-bold font-sans">Operating Expenses</td>
                <td className="p-2 border-r border-gray-300">Petty Cash &amp; Supplier Invoices</td>
                <td className="p-2 border-r border-gray-300 font-sans">Settled</td>
                <td className="p-2 text-right font-black">-₹68,450.00</td>
              </tr>
              <tr className="bg-gray-100 font-bold border-t-2 border-black">
                <td colSpan={3} className="p-2 font-sans">NET OPERATING SURPLUS</td>
                <td className="p-2 text-right font-black text-sm">₹60,000.00</td>
              </tr>
            </tbody>
          </table>

          <div className="grid grid-cols-2 gap-12 pt-8 text-center text-xs">
            <div>
              <div className="border-b border-black h-8 mb-1" />
              <p className="font-semibold">Duty Night Auditor</p>
              <p className="text-[10px] text-gray-600">({hotelMeta.manager})</p>
            </div>
            <div>
              <div className="border-b border-black h-8 mb-1" />
              <p className="font-semibold">General Manager / Auditor</p>
              <p className="text-[10px] text-gray-600">(Verified &amp; Signed)</p>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * STEP 8: BOTTOM HOTKEY TELEMETRY BAR
       * ========================================================================= */}
      <footer className="h-7 shrink-0 bg-slate-900 text-slate-300 px-4 flex items-center justify-between text-[11px] font-mono z-10 border-t border-slate-800 select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">↑/↓/←/→</kbd> Navigate Categories
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Enter</kbd> Inspect Report
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+N / F12</kbd> Night Audit
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+0</kbd> Flash Report
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F8</kbd> Export CSV
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F9</kbd> Print Exec Summary
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span>Hotel Intelligence Suite</span>
          <span className="text-emerald-400">● LIVE</span>
        </div>
      </footer>
    </div>
  );
}
