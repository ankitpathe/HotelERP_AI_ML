import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { safeSetItem } from '../../../Utils/safeStorage';
import {
  Receipt,
  ReceiptText,
  Plus,
  Download,
  Printer,
  Eye,
  Check,
  CheckCircle2,
  X,
  XCircle,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Wallet,
  Coins,
  Building,
  CreditCard,
  Smartphone,
  Filter,
  Search,
  RotateCcw,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  DollarSign,
  Layers,
  ShieldCheck,
  FileText,
  PieChart,
  Trash2,
  Edit,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeft,
  UploadCloud,
  Tag,
  Paperclip,
  CheckSquare,
  AlertCircle,
  Percent,
  ArrowRight
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 1. 11 REALISTIC OPERATING EXPENSES DATASET (REST-READY)
 * ========================================================================= */
const INITIAL_EXPENSES = [
  {
    "id": 1,
    "voucherNo": "VCH-2026-101",
    "date": "18 Sep 2026",
    "time": "10:15 AM",
    "category": "Kitchen & Groceries",
    "subCategory": "Dairy & Fresh Vegetables",
    "payee": "Chhindwara Sabzi Mandi (Ramesh Traders)",
    "payeePhone": "+91 98261 45890",
    "payeeGstin": "23AAACG1234D1ZP",
    "billNo": "CSM-4412",
    "description": "Fresh dairy supplies, paneer, curd & organic vegetables for restaurant breakfast buffet",
    "remarks": "Daily morning vegetables & fresh cottage cheese for hotel kitchen",
    "baseAmount": 1850,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 1850,
    "paymentMode": "CASH",
    "paidBy": "Chef Mohan",
    "authorizedBy": "Rajesh Sharma (Manager)",
    "department": "Kitchen & F&B",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 2,
    "voucherNo": "VCH-2026-102",
    "date": "18 Sep 2026",
    "time": "09:40 AM",
    "category": "Diesel & Fuel",
    "subCategory": "Standby Generator Fuel",
    "payee": "Indian Oil Fuel Station (Station Road)",
    "payeePhone": "+91 94251 77890",
    "payeeGstin": "23IOCD4567E1ZQ",
    "billNo": "IOC-88219",
    "description": "35 Litres high-speed diesel for 125 kVA Kirloskar silent standby generator backup",
    "remarks": "Generator tank refill during grid power maintenance outage",
    "baseAmount": 3250,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 3250,
    "paymentMode": "UPI",
    "paidBy": "Sunil Verma",
    "authorizedBy": "Rajesh Sharma (Manager)",
    "department": "Engineering",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 3,
    "voucherNo": "VCH-2026-103",
    "date": "18 Sep 2026",
    "time": "09:10 AM",
    "category": "Repairs & Maintenance",
    "subCategory": "Plumbing & Hardware Spares",
    "payee": "City Hardware Store",
    "payeePhone": "+91 98265 33411",
    "payeeGstin": "23CHST1122C1ZR",
    "billNo": "CHS-1904",
    "description": "Emergency plumbing Teflon tape, brass spindle, washers & mixer tap cartridges for Room 101 repair",
    "remarks": "Urgent plumbing washer replacement to fix water leak under sink",
    "baseAmount": 850,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 850,
    "paymentMode": "CASH",
    "paidBy": "Amit Kumar",
    "authorizedBy": "Amit Kumar (Engineering)",
    "department": "Engineering",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 4,
    "voucherNo": "VCH-2026-104",
    "date": "18 Sep 2026",
    "time": "08:45 AM",
    "category": "Staff Food & Welfare",
    "subCategory": "Staff Morning Tea & Snacks",
    "payee": "Sharma Tea Stall & Bakery",
    "payeePhone": "+91 97130 99882",
    "payeeGstin": "Unregistered",
    "billNo": "ST-081",
    "description": "Morning tea, glucose biscuits & roasted snacks for housekeeping, front desk & kitchen night staff",
    "remarks": "Daily staff morning tea and snack refresh",
    "baseAmount": 500,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 500,
    "paymentMode": "CASH",
    "paidBy": "Pooja Verma",
    "authorizedBy": "Pooja Verma (Cashier)",
    "department": "Front Desk",
    "status": "Approved & Settled",
    "hasBill": false
  },
  {
    "id": 5,
    "voucherNo": "VCH-2026-105",
    "date": "18 Sep 2026",
    "time": "08:15 AM",
    "category": "Front Office & Admin",
    "subCategory": "Guest Courier Service",
    "payee": "Blue Dart Express Courier",
    "payeePhone": "+91 99264 44550",
    "payeeGstin": "23BDEC7890D1ZU",
    "billNo": "BD-884102",
    "description": "Urgent express speed courier dispatch of corporate guest forgotten documents to Mumbai head office",
    "remarks": "Guest forgotten documents express dispatch (billed to guest folio)",
    "baseAmount": 650,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 650,
    "paymentMode": "CASH",
    "paidBy": "Pooja Verma",
    "authorizedBy": "Pooja Verma (Cashier)",
    "department": "Front Desk",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 6,
    "voucherNo": "VCH-2026-106",
    "date": "18 Sep 2026",
    "time": "07:50 AM",
    "category": "Utilities (Power/Water)",
    "subCategory": "Municipal Water Tanker",
    "payee": "Chhindwara Municipal Water Supply",
    "payeePhone": "+91 7162 245110",
    "payeeGstin": "Govt Department",
    "billNo": "MWT-2026-88",
    "description": "10,000 Litres treated emergency domestic water tanker for hotel overhead rooftop storage tanks",
    "remarks": "Emergency water tanker delivery during municipal pipeline maintenance",
    "baseAmount": 1000,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 1000,
    "paymentMode": "UPI",
    "paidBy": "Rajesh Sharma",
    "authorizedBy": "Rajesh Sharma (Manager)",
    "department": "Engineering",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 7,
    "voucherNo": "VCH-2026-107",
    "date": "18 Sep 2026",
    "time": "07:15 AM",
    "category": "Laundry & Linen",
    "subCategory": "Guest Linen Drycleaning",
    "payee": "Express Steam Laundry Services",
    "payeePhone": "+91 98930 22119",
    "payeeGstin": "23ESLS4567A1ZX",
    "billNo": "ESL-552",
    "description": "Emergency turnaround steam press and ironing for 14 banquet linen table runners and chef uniforms",
    "remarks": "Banquet table runners and head chef uniforms rapid pressing",
    "baseAmount": 350,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 350,
    "paymentMode": "CASH",
    "paidBy": "Sunita Bai",
    "authorizedBy": "Housekeeping Supervisor",
    "department": "Housekeeping",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 8,
    "voucherNo": "VCH-2026-108",
    "date": "17 Sep 2026",
    "time": "05:30 PM",
    "category": "Kitchen & Groceries",
    "subCategory": "Dairy & Milk Supply",
    "payee": "Sanchi Dairy Milk Parlour",
    "payeePhone": "+91 94250 11223",
    "payeeGstin": "23MPCD8899B1ZS",
    "billNo": "SNC-8812",
    "description": "50 Litres full cream pasteurized milk for guest tea, coffee, breakfast & desserts",
    "remarks": "Evening milk crate delivery for kitchen pantry",
    "baseAmount": 3100,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 3100,
    "paymentMode": "UPI",
    "paidBy": "Chef Mohan",
    "authorizedBy": "Rajesh Sharma (Manager)",
    "department": "Kitchen & F&B",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 9,
    "voucherNo": "VCH-2026-109",
    "date": "17 Sep 2026",
    "time": "03:15 PM",
    "category": "Repairs & Maintenance",
    "subCategory": "Air Conditioning Spares",
    "payee": "Daikin AC Care Services",
    "payeePhone": "+91 98260 77119",
    "payeeGstin": "23DKAC4567C1ZP",
    "billNo": "DK-2026-90",
    "description": "R32 Refrigerant gas canister refill and air filter replacement for Room 204 Presidential Suite",
    "remarks": "Gas recharge and coil wash for master bedroom AC",
    "baseAmount": 2450,
    "gstRate": "18%",
    "gstAmount": 441,
    "totalAmount": 2891,
    "paymentMode": "BANK",
    "paidBy": "Rajesh Sharma",
    "authorizedBy": "General Manager",
    "department": "Engineering",
    "status": "Approved & Settled",
    "hasBill": true
  },
  {
    "id": 10,
    "voucherNo": "VCH-2026-110",
    "date": "17 Sep 2026",
    "time": "11:45 AM",
    "category": "Laundry & Linen",
    "subCategory": "Guest Amenities & Linen",
    "payee": "SafeHands Hygiene Products Ltd",
    "payeePhone": "+91 99264 11200",
    "payeeGstin": "23SHCL7890F1ZR",
    "billNo": "SH-2026-109",
    "description": "Guest herbal shampoo bottles (100 pcs), dental kits & laundry washing liquid 25kg drum",
    "remarks": "Restocking room amenities and laundry chemicals",
    "baseAmount": 4500,
    "gstRate": "18%",
    "gstAmount": 810,
    "totalAmount": 5310,
    "paymentMode": "CREDIT",
    "paidBy": "Rajesh Sharma",
    "authorizedBy": "General Manager",
    "department": "Housekeeping",
    "status": "Pending Vendor Claim",
    "hasBill": true
  },
  {
    "id": 11,
    "voucherNo": "VCH-2026-111",
    "date": "16 Sep 2026",
    "time": "04:10 PM",
    "category": "Utilities (Power/Water)",
    "subCategory": "Commercial Power Bill",
    "payee": "MP Poorv Kshetra Vidyut Vitaran (MPEB)",
    "payeePhone": "+91 7162 245990",
    "payeeGstin": "23MPPK1234E1ZW",
    "billNo": "MPEB-880194",
    "description": "Monthly commercial electricity grid consumption bill for HT Hotel meter #CHH-9018",
    "remarks": "Monthly electricity bill under audit approval",
    "baseAmount": 12890,
    "gstRate": "0%",
    "gstAmount": 0,
    "totalAmount": 12890,
    "paymentMode": "CREDIT",
    "paidBy": "Finance Dept",
    "authorizedBy": "Owner / Board",
    "department": "Admin & Accounts",
    "status": "Pending Vendor Claim",
    "hasBill": true
  }
];

/* =========================================================================
 * 2. EXPENSE CATEGORIES & COST CENTERS SPECIFICATION
 * ========================================================================= */
const CATEGORIES_LIST = [
  'All Categories',
  'Kitchen & Groceries',
  'Diesel & Fuel',
  'Repairs & Maintenance',
  'Staff Welfare',
  'Front Office & Admin',
  'Utilities',
  'Laundry & Linen'
];

const PAYMENT_MODES = [
  { label: 'All Modes', value: 'All Modes' },
  { label: 'Cash', value: 'CASH' },
  { label: 'UPI', value: 'UPI' },
  { label: 'Bank Transfer', value: 'BANK' },
  { label: 'Credit / Dues', value: 'CREDIT' }
];

const STATUS_OPTIONS = [
  'All Status',
  'Approved & Settled',
  'Pending Claim'
];

// Helper: Convert Indian Rupees number to English words
function numberToWordsINR(amount) {
  const num = Math.floor(amount || 0);
  if (num === 0) return 'Zero Rupees Only';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function inWords(n) {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + inWords(n % 100) : '');
    if (n < 100000) return inWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + inWords(n % 1000) : '');
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + inWords(n % 100000) : '');
    return inWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + inWords(n % 10000000) : '');
  }
  return inWords(num) + ' Rupees Only';
}

export default function DailyExpensesModule() {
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

  // 1. Core State with LocalStorage Persistence
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_daily_expenses');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load saved expenses', e);
    }
    return INITIAL_EXPENSES;
  });

  useEffect(() => {
    safeSetItem('moliaan_erp_daily_expenses', expenses);
    try {
      window.dispatchEvent(new Event('storage'));
    } catch (e) {}
  }, [expenses]);

  // 2. Navigation Tabs ('master-ledger' | 'categories' | 'liabilities')
  const [activeTab, setActiveTab] = useState('master-ledger');

  // 3. Selection & Keyboard Navigation
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [focusedIndex, setFocusedIndex] = useState(0);

  // 4. Filters & Search Toolbar
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All Categories');
  const [filterMode, setFilterMode] = useState('All Modes');
  const [filterStatus, setFilterStatus] = useState('All Status');

  // 5. Pagination State (10, 25, 50 rows per page)
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // 6. Modals State
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const [isNewExpenseOpen, setIsNewExpenseOpen] = useState(false);

  // 7. Dedicated Print State for #printable-expense-voucher
  const [voucherToPrint, setVoucherToPrint] = useState(null);
  const [isDayBookPrint, setIsDayBookPrint] = useState(false);

  // 8. New Expense Form Draft
  const [newExpenseForm, setNewExpenseForm] = useState({
    category: 'Kitchen & Groceries',
    subCategory: 'Fresh Vegetables & Dairy',
    payee: '',
    payeePhone: '',
    billNo: '',
    amount: '',
    paymentSource: 'Cash Till Drawer',
    narration: '',
    department: 'Kitchen & F&B',
    hasReceiptFile: false
  });

  // Table ref
  const tableRef = useRef(null);

  // =========================================================================
  // FINANCIAL TELEMETRY CALCULATIONS (EXACT TARGET FORMULAS)
  // =========================================================================
  const financialMetrics = useMemo(() => {
    // 1. Total Today Expenses = Cash Outflow (4,200) + Online/UPI (10,241) = ₹14,441
    const totalToday = expenses
      .filter(e => e.status === 'Approved & Settled')
      .reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);

    // 2. Cash Paid (Till) = Mode CASH = ₹4,200
    const cashOutflow = expenses
      .filter(e => e.paymentMode === 'CASH' && e.status === 'Approved & Settled')
      .reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);

    // 3. Online / UPI Paid = Mode UPI or BANK = ₹10,241
    const bankUpiPaid = expenses
      .filter(e => ['UPI', 'BANK'].includes(e.paymentMode) && e.status === 'Approved & Settled')
      .reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);

    // 4. Pending Bills (Dues) = Mode CREDIT or Pending = ₹18,200
    const pendingClaims = expenses
      .filter(e => e.status === 'Pending Vendor Claim' || e.paymentMode === 'CREDIT')
      .reduce((sum, e) => sum + (Number(e.totalAmount) || 0), 0);

    return {
      totalToday,
      cashOutflow,
      bankUpiPaid,
      pendingClaims,
      vouchersCount: expenses.length
    };
  }, [expenses]);

  // =========================================================================
  // FILTERED EXPENSES PIPELINE
  // =========================================================================
  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      // Category Filter
      if (filterCategory !== 'All Categories') {
        if (filterCategory === 'Staff Welfare' && !exp.category.includes('Staff')) return false;
        if (filterCategory === 'Utilities' && !exp.category.includes('Utilities')) return false;
        if (filterCategory !== 'Staff Welfare' && filterCategory !== 'Utilities' && exp.category !== filterCategory) {
          return false;
        }
      }
      // Mode Filter
      if (filterMode !== 'All Modes' && exp.paymentMode !== filterMode) {
        return false;
      }
      // Status Filter
      if (filterStatus !== 'All Status') {
        if (filterStatus === 'Pending Claim' && exp.status !== 'Pending Vendor Claim') return false;
        if (filterStatus === 'Approved & Settled' && exp.status !== 'Approved & Settled') return false;
      }
      // Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesVch = exp.voucherNo?.toLowerCase().includes(q);
        const matchesPayee = exp.payee?.toLowerCase().includes(q);
        const matchesDesc = exp.description?.toLowerCase().includes(q);
        const matchesRemarks = exp.remarks?.toLowerCase().includes(q);
        const matchesCategory = exp.category?.toLowerCase().includes(q);
        const matchesBill = exp.billNo?.toLowerCase().includes(q);
        const matchesAmount = String(exp.totalAmount).includes(q);

        if (!matchesVch && !matchesPayee && !matchesDesc && !matchesRemarks && !matchesCategory && !matchesBill && !matchesAmount) {
          return false;
        }
      }
      return true;
    });
  }, [expenses, filterCategory, filterMode, filterStatus, searchQuery]);

  // =========================================================================
  // PAGINATION ENGINE
  // =========================================================================
  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / pageSize));

  // Reset to page 1 if filter reduces total pages below current
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredExpenses.length);
  const paginatedExpenses = useMemo(() => {
    return filteredExpenses.slice(startIndex, endIndex);
  }, [filteredExpenses, startIndex, endIndex]);

  // Keep focused row index within paginated bounds
  useEffect(() => {
    if (focusedIndex >= paginatedExpenses.length) {
      setFocusedIndex(Math.max(0, paginatedExpenses.length - 1));
    }
  }, [paginatedExpenses.length, focusedIndex]);

  // =========================================================================
  // ACTIONS & HANDLERS
  // =========================================================================
  // Open Voucher Modal
  const handleOpenVoucher = useCallback((voucher) => {
    setSelectedVoucher(voucher);
    setIsVoucherModalOpen(true);
  }, []);

  // Print Individual Voucher with @media print fix
  const handlePrintVoucher = useCallback((voucher) => {
    setVoucherToPrint(voucher);
    setIsDayBookPrint(false);
    setTimeout(() => {
      window.print();
    }, 100);
  }, []);

  // Print Consolidated Day Book with @media print fix
  const handlePrintDayBook = useCallback(() => {
    setIsDayBookPrint(true);
    setVoucherToPrint(null);
    setTimeout(() => {
      window.print();
    }, 100);
  }, []);

  // Submit New Expense
  const handleSubmitNewExpense = (e) => {
    if (e) e.preventDefault();
    const amt = parseFloat(newExpenseForm.amount);
    if (!amt || amt <= 0) {
      if (notify) notify('Please enter a valid expense amount', 'error');
      return;
    }
    if (!newExpenseForm.payee.trim()) {
      if (notify) notify('Please specify payee or vendor name', 'error');
      return;
    }
    if (!newExpenseForm.narration.trim()) {
      if (notify) notify('Please provide expense narration / purpose', 'error');
      return;
    }

    const nextId = expenses.length > 0 ? Math.max(...expenses.map(x => x.id || 0)) + 1 : 1;
    const vchNo = 'VCH-2026-' + (100 + nextId);
    const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    let pMode = 'CASH';
    let pStatus = 'Approved & Settled';
    if (newExpenseForm.paymentSource.includes('UPI')) pMode = 'UPI';
    else if (newExpenseForm.paymentSource.includes('Bank Transfer')) pMode = 'BANK';
    else if (newExpenseForm.paymentSource.includes('Credit')) {
      pMode = 'CREDIT';
      pStatus = 'Pending Vendor Claim';
    }

    const newVoucher = {
      id: nextId,
      voucherNo: vchNo,
      date: dateStr,
      time: timeStr,
      category: newExpenseForm.category,
      subCategory: newExpenseForm.subCategory || newExpenseForm.category,
      payee: newExpenseForm.payee.trim(),
      payeePhone: newExpenseForm.payeePhone.trim() || '+91 98000 00000',
      payeeGstin: 'Unregistered',
      billNo: newExpenseForm.billNo.trim() || ('INV-' + Math.floor(1000 + Math.random() * 9000)),
      description: newExpenseForm.narration.trim(),
      remarks: newExpenseForm.narration.trim(),
      baseAmount: amt,
      gstRate: '0%',
      gstAmount: 0,
      totalAmount: amt,
      paymentMode: pMode,
      paidBy: hotelMeta.manager,
      authorizedBy: hotelMeta.manager + ' (Manager)',
      department: newExpenseForm.department,
      status: pStatus,
      hasBill: newExpenseForm.hasReceiptFile
    };

    setExpenses(prev => [newVoucher, ...prev]);

    // If Cash Drawer, sync payout directly to Cash Register module
    if (pMode === 'CASH') {
      try {
        const existingPayouts = JSON.parse(localStorage.getItem('moliaan_cash_register_payouts') || '[]');
        const payoutItem = {
          id: 'py-' + Date.now(),
          voucherNo: vchNo,
          time: timeStr,
          amount: amt,
          paidTo: newExpenseForm.payee.trim(),
          category: newExpenseForm.category,
          authorizedBy: hotelMeta.manager + ' (Manager)',
          notes: newExpenseForm.narration.trim()
        };
        safeSetItem('moliaan_cash_register_payouts', [payoutItem, ...existingPayouts]);
      } catch (err) {
        console.warn('Sync to cash register error', err);
      }
    }

    if (notify) notify('Expense voucher ' + vchNo + ' created and posted to ledger.', 'success');
    setIsNewExpenseOpen(false);
    setNewExpenseForm({
      category: 'Kitchen & Groceries',
      subCategory: 'Fresh Vegetables & Dairy',
      payee: '',
      payeePhone: '',
      billNo: '',
      amount: '',
      paymentSource: 'Cash Till Drawer',
      narration: '',
      department: 'Kitchen & F&B',
      hasReceiptFile: false
    });
  };

  // Reverse / Delete Voucher
  const handleReverseVoucher = (voucherId) => {
    setExpenses(prev => prev.map(exp => {
      if (exp.id === voucherId) {
        return {
          ...exp,
          status: 'Rejected',
          remarks: 'Reversed / Voided on ' + new Date().toLocaleDateString('en-GB')
        };
      }
      return exp;
    }));
    if (notify) notify('Voucher marked as Reversed / Voided', 'info');
    setIsVoucherModalOpen(false);
  };

  // Quick Settle Vendor Claim
  const handleSettleVendorClaim = (voucherId) => {
    setExpenses(prev => prev.map(exp => {
      if (exp.id === voucherId) {
        return {
          ...exp,
          paymentMode: 'BANK',
          status: 'Approved & Settled',
          remarks: 'Vendor liability settled via Bank Transfer'
        };
      }
      return exp;
    }));
    if (notify) notify('Vendor claim settled and cleared from liabilities', 'success');
  };

  // CSV Export (F4)
  const handleExportCSV = useCallback(() => {
    if (filteredExpenses.length === 0) {
      if (notify) notify('No expense records to export', 'error');
      return;
    }

    const rows = filteredExpenses.map(e => ({
      'VOUCHER #': e.voucherNo,
      'DATE': e.date,
      'TIME': e.time,
      'CATEGORY': e.category,
      'PAYEE / VENDOR': e.payee,
      'BILL NO': e.billNo,
      'DESCRIPTION': e.description?.replace(/\n/g, ' '),
      'MODE': e.paymentMode,
      'AMOUNT (₹)': e.totalAmount,
      'STATUS': e.status
    }));

    const headers = Object.keys(rows[0]).join(',');
    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers, ...rows.map(row => Object.values(row).map(v => '"' + (v || '') + '"').join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Hotel_Daily_Expenses_' + Date.now() + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (notify) notify('Exported ' + rows.length + ' expense records to CSV', 'success');
  }, [filteredExpenses, notify]);

  // =========================================================================
  // 100% MOUSE-FREE KEYBOARD ERGONOMICS (useEffect)
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // Escape: Close modals or clear search
      if (e.key === 'Escape') {
        if (isVoucherModalOpen) { setIsVoucherModalOpen(false); return; }
        if (isNewExpenseOpen) { setIsNewExpenseOpen(false); return; }
        if (searchQuery) { setSearchQuery(''); return; }
        if (selectedIds.size > 0) { setSelectedIds(new Set()); return; }
      }

      // F2: New Expense Modal
      if (e.key === 'F2') {
        e.preventDefault();
        setIsNewExpenseOpen(true);
        return;
      }

      // F4: Export CSV
      if (e.key === 'F4') {
        e.preventDefault();
        handleExportCSV();
        return;
      }

      // F5: Print Day Book / Voucher
      if (e.key === 'F5') {
        e.preventDefault();
        if (isVoucherModalOpen && selectedVoucher) {
          handlePrintVoucher(selectedVoucher);
        } else {
          handlePrintDayBook();
        }
        return;
      }

      // Alt+1: All Expenses
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        setActiveTab('master-ledger');
        return;
      }

      // Alt+2: Categories
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        setActiveTab('categories');
        return;
      }

      // Alt+3: Unpaid Bills
      if (e.altKey && e.key === '3') {
        e.preventDefault();
        setActiveTab('liabilities');
        return;
      }

      if (isInput) return;

      // Table Navigation: ↑ / ↓, Enter, and P
      if (activeTab === 'master-ledger' && !isVoucherModalOpen && !isNewExpenseOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedIndex(prev => Math.min(paginatedExpenses.length - 1, prev + 1));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedIndex(prev => Math.max(0, prev - 1));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const target = paginatedExpenses[focusedIndex];
          if (target) {
            handleOpenVoucher(target);
          }
          return;
        }
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          const target = paginatedExpenses[focusedIndex];
          if (target) {
            handlePrintVoucher(target);
          }
          return;
        }
        if (e.key === ' ') {
          e.preventDefault();
          const target = paginatedExpenses[focusedIndex];
          if (target) {
            setSelectedIds(prev => {
              const next = new Set(prev);
              if (next.has(target.id)) next.delete(target.id);
              else next.add(target.id);
              return next;
            });
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    isVoucherModalOpen,
    isNewExpenseOpen,
    paginatedExpenses,
    focusedIndex,
    selectedVoucher,
    searchQuery,
    selectedIds,
    handleOpenVoucher,
    handlePrintVoucher,
    handlePrintDayBook,
    handleExportCSV
  ]);

  // Select all toggle for current page
  const isAllSelected = paginatedExpenses.length > 0 && paginatedExpenses.every(e => selectedIds.has(e.id));
  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedExpenses.map(e => e.id)));
    }
  };

  // Category breakdown metrics for Tab 2
  const categoryMetrics = useMemo(() => {
    const map = {};
    CATEGORIES_LIST.slice(1).forEach(cat => {
      map[cat] = { count: 0, total: 0 };
    });
    expenses.forEach(e => {
      const matchedCat = CATEGORIES_LIST.slice(1).find(c => e.category.includes(c) || c.includes(e.category));
      const targetCat = matchedCat || e.category;
      if (!map[targetCat]) map[targetCat] = { count: 0, total: 0 };
      map[targetCat].count++;
      map[targetCat].total += Number(e.totalAmount) || 0;
    });
    return map;
  }, [expenses]);

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* =========================================================================
       * STEP 6: DEDICATED PRINT ENGINE CSS (FIXES BLANK PRINT BUG)
       * ========================================================================= */}
      <style dangerouslySetInnerHTML={{ __html: "@media print {\n  body * {\n    visibility: hidden;\n  }\n  #printable-expense-voucher, #printable-expense-voucher *,\n  #printable-expense-book, #printable-expense-book * {\n    visibility: visible !important;\n  }\n  #printable-expense-voucher,\n  #printable-expense-book {\n    position: fixed !important;\n    left: 0 !important;\n    top: 0 !important;\n    width: 100vw !important;\n    min-height: 100vh !important;\n    padding: 32px !important;\n    background: white !important;\n    color: black !important;\n    z-index: 999999 !important;\n    display: block !important;\n  }\n}" }} />

      {/* =========================================================================
       * STEP 1: HERO ACTION BAR & RESTRUCTURED TABS (h-12, ZERO OVERLAP)
       * ========================================================================= */}
      <header className="h-12 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 z-10">
        {/* Left Section: Icon + Title + Live Counter Pill */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Receipt className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900">
            Daily Expenses
          </span>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-300 text-slate-800 text-[11px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>● {financialMetrics.vouchersCount} Records</span>
          </div>
        </div>

        {/* Center Tabs: Streamlined, Clear Indian Hospitality Wording */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0">
          <button
            type="button"
            title="All Expenses Ledger (Alt+1)"
            onClick={() => setActiveTab('master-ledger')}
            className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ' + (
              activeTab === 'master-ledger'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            )}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>All Expenses</span>
          </button>

          <button
            type="button"
            title="Cost Center Allocations (Alt+2)"
            onClick={() => setActiveTab('categories')}
            className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ' + (
              activeTab === 'categories'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            )}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>Categories</span>
          </button>

          <button
            type="button"
            title="Unpaid Credit Bills & Dues (Alt+3)"
            onClick={() => setActiveTab('liabilities')}
            className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ' + (
              activeTab === 'liabilities'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            )}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Unpaid Bills</span>
          </button>
        </div>

        {/* Right Actions: Proper Spacing & Hotkeys */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Export CSV (F4) */}
          <button
            type="button"
            onClick={handleExportCSV}
            className="h-9 px-2.5 rounded-lg whitespace-nowrap bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export CSV</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono">F4</kbd>
          </button>

          {/* Print Book (F5) */}
          <button
            type="button"
            onClick={handlePrintDayBook}
            className="h-9 px-2.5 rounded-lg whitespace-nowrap bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>Print Book</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono">F5</kbd>
          </button>

          {/* + New Expense (F2) */}
          <button
            type="button"
            onClick={() => setIsNewExpenseOpen(true)}
            className="h-9 px-3 rounded-lg whitespace-nowrap bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ New Expense</span>
            <kbd className="bg-slate-800 text-slate-300 text-[10px] px-1 py-0.5 rounded font-mono">F2</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * STEP 2: METRIC CARDS (ZERO OVERFLOW, UNCLIPPED NUMBERS)
       * ========================================================================= */}
      <section className="shrink-0 px-4 my-2.5">
        <div className="grid grid-cols-4 gap-3">
          {/* Card 1: Today's Expenses */}
          <div
            onClick={() => { setFilterMode('All Modes'); setFilterStatus('All Status'); }}
            className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 transition-all min-w-0"
          >
            <div className="min-w-0 pr-2">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-tight truncate">Today's Expenses</div>
              <div className="text-xl font-black text-slate-900 leading-tight mt-0.5">
                ₹{financialMetrics.totalToday.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-medium text-slate-400 truncate mt-0.5">Total Outflow</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 text-slate-600">
              <Receipt className="w-4 h-4" />
            </div>
          </div>

          {/* Card 2: Cash Paid (Till) */}
          <div
            onClick={() => { setFilterMode('CASH'); setFilterStatus('Approved & Settled'); }}
            className={'rounded-xl p-3 border transition-all cursor-pointer flex items-center justify-between min-w-0 ' + (
              filterMode === 'CASH' ? 'bg-amber-100/70 border-amber-400 ring-1 ring-amber-400 shadow-xs' : 'bg-amber-50/70 border-amber-200 text-amber-900 shadow-2xs'
            )}
          >
            <div className="min-w-0 pr-2">
              <div className="text-[11px] font-bold text-amber-900 uppercase tracking-tight truncate">Cash Paid (Till)</div>
              <div className="text-xl font-black text-amber-950 leading-tight mt-0.5">
                ₹{financialMetrics.cashOutflow.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-semibold text-amber-800 truncate mt-0.5">Paid from Cash Drawer</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 text-amber-800">
              <Coins className="w-4 h-4" />
            </div>
          </div>

          {/* Card 3: Online / UPI Paid */}
          <div
            onClick={() => { setFilterMode('UPI'); }}
            className={'rounded-xl p-3 border transition-all cursor-pointer flex items-center justify-between min-w-0 ' + (
              filterMode === 'UPI' || filterMode === 'BANK' ? 'bg-indigo-100/70 border-indigo-400 ring-1 ring-indigo-400 shadow-xs' : 'bg-indigo-50/70 border-indigo-200 text-indigo-900 shadow-2xs'
            )}
          >
            <div className="min-w-0 pr-2">
              <div className="text-[11px] font-bold text-indigo-900 uppercase tracking-tight truncate">Online / UPI Paid</div>
              <div className="text-xl font-black text-indigo-950 leading-tight mt-0.5">
                ₹{financialMetrics.bankUpiPaid.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-semibold text-indigo-800 truncate mt-0.5">QR, UPI &amp; Net Banking</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-indigo-100 border border-indigo-300 flex items-center justify-center shrink-0 text-indigo-800">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>

          {/* Card 4: Pending Bills (Dues) */}
          <div
            onClick={() => { setFilterStatus('Pending Claim'); }}
            className={'rounded-xl p-3 border transition-all cursor-pointer flex items-center justify-between min-w-0 ' + (
              filterStatus === 'Pending Claim' ? 'bg-orange-100/70 border-orange-400 ring-1 ring-orange-400 shadow-xs' : 'bg-orange-50/70 border-orange-200 text-orange-900 shadow-2xs'
            )}
          >
            <div className="min-w-0 pr-2">
              <div className="text-[11px] font-bold text-orange-900 uppercase tracking-tight truncate">Pending Bills (Dues)</div>
              <div className="text-xl font-black text-orange-950 leading-tight mt-0.5">
                ₹{financialMetrics.pendingClaims.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-semibold text-orange-800 truncate mt-0.5">Unpaid Vendor Claims</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-orange-100 border border-orange-300 flex items-center justify-center shrink-0 text-orange-800">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
       * STEP 3: SEARCH, FILTER & ROWS-PER-PAGE TOOLBAR
       * ========================================================================= */}
      {activeTab === 'master-ledger' && (
        <section className="h-10 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3">
          {/* Left: Search Bar */}
          <div className="relative w-80 shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Payee, Voucher #, Description..."
              className="w-full h-8 pl-8 pr-7 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white text-slate-800 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Center Filters */}
          <div className="flex items-center gap-2 flex-1 justify-center">
            {/* Dropdown 1: Category */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
            >
              {CATEGORIES_LIST.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>

            {/* Dropdown 2: Payment Mode */}
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
              className="h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
            >
              {PAYMENT_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>

            {/* Dropdown 3: Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
            >
              {STATUS_OPTIONS.map(st => <option key={st} value={st}>{st}</option>)}
            </select>

            {/* Reset Filters Button */}
            {(filterCategory !== 'All Categories' || filterMode !== 'All Modes' || filterStatus !== 'All Status' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setFilterCategory('All Categories');
                  setFilterMode('All Modes');
                  setFilterStatus('All Status');
                  setSearchQuery('');
                }}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-rose-50"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right: Rows-per-page selector & Result Count */}
          <div className="flex items-center gap-3 shrink-0 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-600">
              <span className="text-[11px] text-slate-400">Show:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-7 px-2 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-800 cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-900"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
              Showing <span className="font-bold text-slate-800">{filteredExpenses.length === 0 ? 0 : startIndex + 1}–{endIndex}</span> of {filteredExpenses.length} records
            </span>
          </div>
        </section>
      )}

      {/* =========================================================================
       * STEP 4: TABLE LAYOUT & ROW SELECTION
       * ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'master-ledger' && (
          <div ref={tableRef} className="flex-1 overflow-auto bg-white">
            <table className="w-full text-left border-collapse text-xs">
              {/* Sticky Header */}
              <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200 z-10 select-none">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-2.5 w-32 font-bold tracking-tight whitespace-nowrap">VOUCHER #</th>
                  <th className="py-2.5 px-2.5 w-32 font-bold tracking-tight">DATE &amp; TIME</th>
                  <th className="py-2.5 px-2.5 w-40 font-bold tracking-tight">CATEGORY</th>
                  <th className="py-2.5 px-3 font-bold tracking-tight">PAYEE / VENDOR</th>
                  <th className="py-2.5 px-3 font-bold tracking-tight">DESCRIPTION</th>
                  <th className="py-2.5 px-2.5 w-24 font-bold tracking-tight">MODE</th>
                  <th className="py-2.5 px-3 w-28 text-right font-bold tracking-tight">AMOUNT (₹)</th>
                  <th className="py-2.5 px-2.5 w-36 font-bold tracking-tight">STATUS</th>
                  <th className="py-2.5 px-3 w-28 text-right font-bold tracking-tight">ACTIONS</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-100">
                {paginatedExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-16 text-center text-slate-400">
                      <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
                      <div className="text-sm font-bold text-slate-600">No expense vouchers found</div>
                      <div className="text-xs text-slate-400 mt-0.5">Adjust your filters or record a new expense voucher</div>
                    </td>
                  </tr>
                ) : (
                  paginatedExpenses.map((exp, idx) => {
                    const isSelected = selectedIds.has(exp.id);
                    const isFocused = focusedIndex === idx;

                    // 4px Left Accent Border based on Payment Mode
                    let borderModeClass = 'border-l-4 border-l-slate-400';
                    if (exp.paymentMode === 'CASH') borderModeClass = 'border-l-4 border-l-amber-500 bg-amber-50/10';
                    else if (exp.paymentMode === 'UPI' || exp.paymentMode === 'BANK') borderModeClass = 'border-l-4 border-l-indigo-600 bg-indigo-50/10';
                    else if (exp.paymentMode === 'CREDIT') borderModeClass = 'border-l-4 border-l-slate-400 bg-slate-50/30';

                    // Mode Badges
                    let modeBadge = (
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                        {exp.paymentMode}
                      </span>
                    );
                    if (exp.paymentMode === 'CASH') {
                      modeBadge = (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                          Cash
                        </span>
                      );
                    } else if (exp.paymentMode === 'UPI') {
                      modeBadge = (
                        <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                          UPI
                        </span>
                      );
                    } else if (exp.paymentMode === 'BANK') {
                      modeBadge = (
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                          Bank
                        </span>
                      );
                    } else if (exp.paymentMode === 'CREDIT') {
                      modeBadge = (
                        <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                          Credit
                        </span>
                      );
                    }

                    // Status Badge
                    let statusBadge = (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-600" />
                        Approved &amp; Settled
                      </span>
                    );
                    if (exp.status === 'Pending Vendor Claim') {
                      statusBadge = (
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-600" />
                          Pending Claim
                        </span>
                      );
                    } else if (exp.status === 'Rejected') {
                      statusBadge = (
                        <span className="bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <X className="w-3 h-3 text-rose-600" />
                          Reversed / Void
                        </span>
                      );
                    }

                    return (
                      <tr
                        key={exp.id}
                        onClick={() => setFocusedIndex(idx)}
                        onDoubleClick={() => handleOpenVoucher(exp)}
                        className={borderModeClass + ' hover:bg-slate-50/80 transition-colors cursor-pointer ' + (
                          isFocused ? 'ring-1 ring-inset ring-indigo-500 bg-indigo-50/30' : ''
                        ) + ' ' + (isSelected ? 'bg-indigo-50/50' : '')}
                      >
                        {/* Checkbox */}
                        <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              setSelectedIds(prev => {
                                const next = new Set(prev);
                                if (next.has(exp.id)) next.delete(exp.id);
                                else next.add(exp.id);
                                return next;
                              });
                            }}
                            className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                          />
                        </td>

                        {/* Voucher # */}
                        <td className="py-2 px-2.5 font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                          {exp.voucherNo}
                        </td>

                        {/* Date & Time */}
                        <td className="py-2 px-2.5 text-slate-600 whitespace-nowrap">
                          <div className="font-semibold text-slate-800">{exp.date}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{exp.time}</div>
                        </td>

                        {/* Category */}
                        <td className="py-2 px-2.5">
                          <span className="font-semibold text-slate-800 text-[11px] block truncate">
                            {exp.category}
                          </span>
                          <span className="text-[10px] text-slate-400 block truncate">
                            {exp.subCategory}
                          </span>
                        </td>

                        {/* Payee / Vendor */}
                        <td className="py-2 px-3">
                          <div className="font-bold text-slate-900 truncate max-w-[200px]">{exp.payee}</div>
                          <div className="text-[10px] text-slate-400 font-mono">Bill #{exp.billNo}</div>
                        </td>

                        {/* Description */}
                        <td className="py-2 px-3 max-w-xs">
                          <div className="text-slate-700 truncate text-[11px] font-medium">{exp.description}</div>
                          <div className="text-[10px] text-slate-400 truncate">{exp.remarks}</div>
                        </td>

                        {/* Payment Mode */}
                        <td className="py-2 px-2.5">{modeBadge}</td>

                        {/* Amount */}
                        <td className="py-2 px-3 text-right font-mono font-black text-sm text-slate-900">
                          ₹{Number(exp.totalAmount).toLocaleString('en-IN')}
                        </td>

                        {/* Status */}
                        <td className="py-2 px-2.5">{statusBadge}</td>

                        {/* Actions */}
                        <td className="py-2 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Print Voucher (P)"
                              onClick={() => handlePrintVoucher(exp)}
                              className="h-7 px-2.5 rounded-lg whitespace-nowrap bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all inline-flex items-center gap-1"
                            >
                              <Printer className="w-3.5 h-3.5 text-slate-600" />
                              <span>Print</span>
                            </button>

                            <button
                              type="button"
                              title="View Voucher Details (Enter)"
                              onClick={() => handleOpenVoucher(exp)}
                              className="h-7 px-2.5 rounded-lg whitespace-nowrap bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all inline-flex items-center gap-1 shadow-2xs"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-300" />
                              <span>View</span>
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
        )}

        {/* Tab 2: Categories */}
        {activeTab === 'categories' && (
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Cost Center &amp; Category Allocations</h2>
                <p className="text-xs text-slate-500">Breakdown of operational disbursements across hotel departments and cost centers</p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewExpenseOpen(true)}
                className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ New Expense</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CATEGORIES_LIST.slice(1).map(cat => {
                const data = categoryMetrics[cat] || { count: 0, total: 0 };
                const pct = financialMetrics.totalToday > 0 ? ((data.total / financialMetrics.totalToday) * 100).toFixed(1) : 0;
                return (
                  <div key={cat} className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3 hover:border-slate-300 transition-all">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-xs text-slate-900">{cat}</h3>
                        <span className="text-[10px] text-slate-400">{data.count} vouchers recorded</span>
                      </div>
                      <span className="font-mono font-black text-sm text-slate-900">
                        ₹{data.total.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Share of Spend</span>
                        <span className="font-bold text-slate-800">{pct}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div style={{ width: Math.min(100, pct) + '%' }} className="bg-indigo-600 h-full" />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFilterCategory(cat);
                        setActiveTab('master-ledger');
                      }}
                      className="w-full h-7 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-all border border-slate-200"
                    >
                      <span>View Category Vouchers</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Unpaid Bills */}
        {activeTab === 'liabilities' && (
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Unpaid Vendor Bills &amp; Credit Dues</h2>
                <p className="text-xs text-slate-500">Unsettled credit claims awaiting payout and treasury approval</p>
              </div>
              <span className="font-mono font-bold text-sm bg-orange-50 border border-orange-200 text-orange-900 px-3 py-1 rounded-lg">
                Total Outstanding: ₹{financialMetrics.pendingClaims.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="space-y-3">
              {expenses.filter(e => e.status === 'Pending Vendor Claim' || e.paymentMode === 'CREDIT').map(claim => (
                <div key={claim.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center justify-between gap-4 hover:border-slate-300 transition-all">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-400">{claim.voucherNo}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        {claim.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Invoice #{claim.billNo}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900">{claim.payee}</h3>
                    <p className="text-xs text-slate-600">{claim.description}</p>
                    <div className="text-[11px] text-slate-400 flex items-center gap-4 pt-1">
                      <span>Date Logged: <strong className="text-slate-700">{claim.date}</strong></span>
                      <span>Department: <strong className="text-slate-700">{claim.department}</strong></span>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-2">
                    <div className="font-mono font-black text-base text-orange-900">
                      ₹{Number(claim.totalAmount).toLocaleString('en-IN')}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSettleVendorClaim(claim.id)}
                      className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Settle Claim Now</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * STEP 5: PAGINATION CONTROLS (BOTTOM BAR)
       * ========================================================================= */}
      {activeTab === 'master-ledger' && (
        <footer className="h-9 shrink-0 bg-white border-t border-slate-200 px-4 flex items-center justify-between text-xs select-none z-10">
          {/* Left: Keyboard shortcuts helper */}
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
            <span>↑/↓ Navigate</span>
            <span>•</span>
            <span>Enter View</span>
            <span>•</span>
            <span>P Print</span>
            <span>•</span>
            <span>F2 New</span>
            <span>•</span>
            <span>F4 Export</span>
            <span>•</span>
            <span>F5 Print Book</span>
          </div>

          {/* Right: Page Navigator */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="h-6 px-2.5 rounded border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={'h-6 w-6 rounded text-xs font-bold transition-all ' + (
                  currentPage === pageNum
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                )}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="h-6 px-2.5 rounded border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Next
            </button>
          </div>
        </footer>
      )}

      {/* =========================================================================
       * STEP 6: DEDICATED PRINT CONTAINERS (#printable-expense-voucher & #printable-expense-book)
       * (100% VISIBLE DURING @media print, PREVENTS BLANK PRINT)
       * ========================================================================= */}
      <div id="printable-expense-voucher" className="hidden print:block font-sans text-black">
        {/* If Printing Individual Voucher */}
        {voucherToPrint && (
          <div className="max-w-2xl mx-auto border-2 border-black p-6 space-y-4">
            {/* Header */}
            <div className="border-b-2 border-black pb-3 text-center">
              <h1 className="text-xl font-black uppercase tracking-tight">{hotelMeta.name}</h1>
              <p className="text-xs text-gray-700">{hotelMeta.address} • Ph: {hotelMeta.phone}</p>
              <p className="text-xs font-mono font-bold">GSTIN: {hotelMeta.gstin}</p>
              <div className="mt-2 inline-block px-4 py-1 bg-black text-white text-xs font-black uppercase tracking-widest">
                PETTY CASH / PAYMENT VOUCHER
              </div>
            </div>

            {/* Voucher Metadata */}
            <div className="grid grid-cols-2 gap-4 text-xs border-b border-black pb-3">
              <div>
                <p><strong>Voucher No:</strong> <span className="font-mono font-bold text-sm">{voucherToPrint.voucherNo}</span></p>
                <p><strong>Date &amp; Time:</strong> {voucherToPrint.date} • {voucherToPrint.time}</p>
                <p><strong>Category:</strong> {voucherToPrint.category}</p>
                <p><strong>Department:</strong> {voucherToPrint.department}</p>
              </div>
              <div className="text-right">
                <p><strong>Payee / Vendor:</strong> <span className="font-bold">{voucherToPrint.payee}</span></p>
                <p><strong>Bill / Memo Ref:</strong> {voucherToPrint.billNo}</p>
                <p><strong>Payment Mode:</strong> <span className="font-mono font-bold uppercase">{voucherToPrint.paymentMode}</span></p>
                <p><strong>Status:</strong> {voucherToPrint.status}</p>
              </div>
            </div>

            {/* Financial Details */}
            <div className="py-2 border-b-2 border-black">
              <div className="flex justify-between items-center text-sm font-bold">
                <span>AMOUNT PAID:</span>
                <span className="text-lg font-black font-mono">₹{Number(voucherToPrint.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <p className="text-xs italic mt-1 text-gray-800">
                <strong>Amount in Words:</strong> {numberToWordsINR(voucherToPrint.totalAmount)}
              </p>
            </div>

            {/* Narration */}
            <div className="text-xs border-b border-black pb-3">
              <p className="font-bold">Purpose / Narration:</p>
              <p className="mt-1 text-gray-900 bg-gray-50 p-2 border border-gray-300 rounded">
                {voucherToPrint.description || voucherToPrint.remarks}
              </p>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-3 gap-6 pt-8 text-center text-xs">
              <div>
                <div className="border-b border-black h-8 mb-1" />
                <p className="font-semibold">Prepared By</p>
                <p className="text-[10px] text-gray-600">({hotelMeta.manager})</p>
              </div>
              <div>
                <div className="border-b border-black h-8 mb-1" />
                <p className="font-semibold">Receiver's Signature</p>
                <p className="text-[10px] text-gray-600">(Payee / Vendor)</p>
              </div>
              <div>
                <div className="border-b border-black h-8 mb-1" />
                <p className="font-semibold">Manager / Authorized Signatory</p>
                <p className="text-[10px] text-gray-600">(Approved)</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div id="printable-expense-book" className="hidden print:block font-sans text-black">
        {/* If Printing Consolidated Day Book */}
        {isDayBookPrint && (
          <div className="max-w-4xl mx-auto border-2 border-black p-6 space-y-4">
            <div className="border-b-2 border-black pb-3 text-center">
              <h1 className="text-xl font-black uppercase tracking-tight">{hotelMeta.name}</h1>
              <p className="text-xs text-gray-700">{hotelMeta.address}</p>
              <p className="text-xs font-mono font-bold">GSTIN: {hotelMeta.gstin}</p>
              <div className="mt-2 inline-block px-4 py-1 bg-black text-white text-xs font-black uppercase tracking-widest">
                DAILY EXPENSES DAY BOOK
              </div>
              <p className="text-xs mt-1 text-gray-700">Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            </div>

            {/* Outflows Summary */}
            <div className="grid grid-cols-4 gap-3 border border-black p-3 text-xs bg-gray-50">
              <div>
                <p className="text-gray-600 font-semibold">Total Expenses Today:</p>
                <p className="text-base font-black font-mono">₹{financialMetrics.totalToday.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Cash Paid (Till):</p>
                <p className="text-base font-black font-mono">₹{financialMetrics.cashOutflow.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Online / UPI Paid:</p>
                <p className="text-base font-black font-mono">₹{financialMetrics.bankUpiPaid.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Pending Dues:</p>
                <p className="text-base font-black font-mono">₹{financialMetrics.pendingClaims.toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* Records Table */}
            <table className="w-full text-left border-collapse text-xs border border-black mt-2">
              <thead>
                <tr className="bg-gray-200 border-b border-black text-[10px] uppercase font-bold">
                  <th className="p-2 border-r border-black">Voucher #</th>
                  <th className="p-2 border-r border-black">Time</th>
                  <th className="p-2 border-r border-black">Category</th>
                  <th className="p-2 border-r border-black">Payee / Vendor</th>
                  <th className="p-2 border-r border-black">Description</th>
                  <th className="p-2 border-r border-black">Mode</th>
                  <th className="p-2 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300">
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td className="p-2 font-mono font-bold border-r border-gray-300">{e.voucherNo}</td>
                    <td className="p-2 border-r border-gray-300">{e.time}</td>
                    <td className="p-2 border-r border-gray-300">{e.category}</td>
                    <td className="p-2 font-semibold border-r border-gray-300">{e.payee}</td>
                    <td className="p-2 border-r border-gray-300">{e.description}</td>
                    <td className="p-2 font-mono font-bold border-r border-gray-300">{e.paymentMode}</td>
                    <td className="p-2 text-right font-mono font-black">₹{Number(e.totalAmount).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-12 pt-8 text-center text-xs">
              <div>
                <div className="border-b border-black h-8 mb-1" />
                <p className="font-semibold">Duty Cashier / Accounts Clerk</p>
              </div>
              <div>
                <div className="border-b border-black h-8 mb-1" />
                <p className="font-semibold">General Manager / Auditor Sign-Off</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * INTERACTIVE VOUCHER MODAL (Enter or Row Click)
       * ========================================================================= */}
      {isVoucherModalOpen && selectedVoucher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-amber-400">{selectedVoucher.voucherNo}</span>
                    <span className={'text-[10px] font-bold px-2 py-0.5 rounded ' + (
                      selectedVoucher.status === 'Approved & Settled' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-slate-900'
                    )}>
                      {selectedVoucher.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">PETTY CASH / PAYMENT VOUCHER</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-mono">Esc to close</span>
                <button
                  type="button"
                  onClick={() => setIsVoucherModalOpen(false)}
                  className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-start border-b border-slate-200 pb-2">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{hotelMeta.name}</h3>
                    <div className="text-[10px] text-slate-500">GSTIN: {hotelMeta.gstin}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 font-mono">DATE &amp; TIME</div>
                    <div className="font-bold text-slate-800">{selectedVoucher.date} • {selectedVoucher.time}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">PAYEE / VENDOR:</span>
                    <strong className="text-slate-800 text-xs">{selectedVoucher.payee}</strong>
                    <div className="text-[10px] text-slate-500 font-mono">Bill #{selectedVoucher.billNo}</div>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">CATEGORY / COST CENTER:</span>
                    <strong className="text-slate-800">{selectedVoucher.category}</strong>
                    <div className="text-[10px] text-slate-500">{selectedVoucher.department}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-500 text-xs">EXPENSE AMOUNT:</span>
                  <span className="font-mono font-black text-lg text-slate-900">
                    ₹{Number(selectedVoucher.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">PAYMENT MODE:</span>
                    <strong className="text-slate-800 font-mono">{selectedVoucher.paymentMode}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">PAID OUT BY:</span>
                    <strong className="text-slate-800">{selectedVoucher.paidBy || selectedVoucher.authorizedBy}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Purpose / Narration:</span>
                  <p className="text-slate-800 mt-0.5 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {selectedVoucher.description || selectedVoucher.remarks}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 text-center text-[10px] text-slate-400">
                <div>
                  <div className="border-b border-slate-300 h-6 mb-1" />
                  <span>Receiver / Payee Signature</span>
                </div>
                <div>
                  <div className="border-b border-slate-300 h-6 mb-1" />
                  <span>Manager / Authorized Signatory</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <footer className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleReverseVoucher(selectedVoucher.id)}
                className="h-8 px-3 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete / Reverse (Del)</span>
              </button>

              <div className="flex items-center gap-2">
                {(selectedVoucher.status === 'Pending Vendor Claim' || selectedVoucher.paymentMode === 'CREDIT') && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSettleVendorClaim(selectedVoucher.id);
                      setSelectedVoucher(prev => prev ? { ...prev, status: 'Approved & Settled', paymentMode: 'BANK' } : null);
                    }}
                    className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Settle / Mark Paid</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsVoucherModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Close (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintVoucher(selectedVoucher)}
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Voucher Slip (F5)</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* =========================================================================
       * ADD NEW EXPENSE MODAL (F2)
       * ========================================================================= */}
      {isNewExpenseOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Plus className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-sm">Record New Expense Outflow</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewExpenseOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleSubmitNewExpense} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Expense Head / Category *</label>
                  <select
                    value={newExpenseForm.category}
                    onChange={(e) => setNewExpenseForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    {CATEGORIES_LIST.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Payment Source *</label>
                  <select
                    value={newExpenseForm.paymentSource}
                    onChange={(e) => setNewExpenseForm(prev => ({ ...prev, paymentSource: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="Cash Till Drawer">Cash Till Drawer (Direct Till Outflow)</option>
                    <option value="HDFC Current A/c UPI">HDFC Current A/c UPI (QR Scan)</option>
                    <option value="ICICI Bank Transfer">ICICI Bank Transfer (NEFT/IMPS)</option>
                    <option value="Vendor Credit / Dues">Vendor Credit / Dues (Pay Later)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Payee / Vendor Name *</label>
                  <input
                    type="text"
                    value={newExpenseForm.payee}
                    onChange={(e) => setNewExpenseForm(prev => ({ ...prev, payee: e.target.value }))}
                    placeholder="e.g. Chhindwara Sabzi Mandi, City Hardware"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                    autoFocus
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Amount (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={newExpenseForm.amount}
                    onChange={(e) => setNewExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="e.g. 1850"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Bill / Cash Memo Number</label>
                  <input
                    type="text"
                    value={newExpenseForm.billNo}
                    onChange={(e) => setNewExpenseForm(prev => ({ ...prev, billNo: e.target.value }))}
                    placeholder="e.g. CSM-4412"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Department Allocation</label>
                  <select
                    value={newExpenseForm.department}
                    onChange={(e) => setNewExpenseForm(prev => ({ ...prev, department: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="Kitchen & F&B">Kitchen &amp; F&B</option>
                    <option value="Engineering">Engineering &amp; Maintenance</option>
                    <option value="Front Office">Front Office &amp; Reception</option>
                    <option value="Housekeeping">Housekeeping &amp; Laundry</option>
                    <option value="Administration">General Administration</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Narration / Purpose *</label>
                <textarea
                  value={newExpenseForm.narration}
                  onChange={(e) => setNewExpenseForm(prev => ({ ...prev, narration: e.target.value }))}
                  placeholder="Record specific purpose, item names, and justification..."
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                  required
                />
              </div>

              <div className="border border-dashed border-slate-300 rounded-xl p-3 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                <UploadCloud className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                <span className="text-[11px] font-bold text-slate-700 block">Drag &amp; drop bill receipt or photo here</span>
                <span className="text-[10px] text-slate-400">PNG, JPG, PDF up to 5MB</span>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewExpenseOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs"
                >
                  Post Voucher to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
