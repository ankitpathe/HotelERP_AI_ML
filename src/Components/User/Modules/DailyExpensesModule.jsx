import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Receipt,
  ReceiptText,
  Plus,
  PlusCircle,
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
  FileSpreadsheet,
  UploadCloud,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Sparkles,
  Clock,
  FileCheck2,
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
  FileUp,
  Tag,
  Paperclip
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 12 REALISTIC HOTEL DAILY EXPENSES DATASET (CHHINDWARA / MP HOTEL)
 * ========================================================================= */
const INITIAL_EXPENSES = [
  {
    id: 1,
    voucherNo: 'VCH-2026-101',
    date: '18 Sep 2026',
    time: '10:15 AM',
    category: 'Kitchen & Groceries',
    subCategory: 'Dairy & Fresh Vegetables',
    payee: 'Chhindwara Sabzi Mandi (Ramesh Traders)',
    payeePhone: '+91 98261 45890',
    payeeGstin: '23AAACG1234D1ZP',
    billNo: 'CSM-4412',
    description: 'Fresh dairy supplies, paneer, curd & organic vegetables for restaurant breakfast buffet',
    remarks: 'Daily morning vegetables & fresh cottage cheese for hotel kitchen',
    baseAmount: 1850,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 1850,
    paymentMode: 'CASH',
    paidBy: 'Chef Mohan',
    authorizedBy: 'Rajesh Sharma (Manager)',
    department: 'Kitchen & F&B',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 2,
    voucherNo: 'VCH-2026-102',
    date: '18 Sep 2026',
    time: '09:40 AM',
    category: 'Diesel & Fuel',
    subCategory: 'Standby Generator Fuel',
    payee: 'Indian Oil Fuel Station (Station Road)',
    payeePhone: '+91 94251 77890',
    payeeGstin: '23IOCD4567E1ZQ',
    billNo: 'IOC-88219',
    description: '35 Litres high-speed diesel for 125 kVA Kirloskar silent standby generator backup',
    remarks: 'Generator tank refill during grid power maintenance outage',
    baseAmount: 3250,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 3250,
    paymentMode: 'UPI',
    paidBy: 'Sunil Verma',
    authorizedBy: 'Rajesh Sharma (Manager)',
    department: 'Engineering',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 3,
    voucherNo: 'VCH-2026-103',
    date: '18 Sep 2026',
    time: '09:10 AM',
    category: 'Repairs & Maintenance',
    subCategory: 'Plumbing & Hardware Spares',
    payee: 'City Hardware Store',
    payeePhone: '+91 98265 33411',
    payeeGstin: '23CHST1122C1ZR',
    billNo: 'CHS-1904',
    description: 'Emergency plumbing Teflon tape, brass spindle, washers & mixer tap cartridges for Room 101 repair',
    remarks: 'Urgent plumbing washer replacement to fix water leak under sink',
    baseAmount: 850,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 850,
    paymentMode: 'CASH',
    paidBy: 'Amit Kumar',
    authorizedBy: 'Amit Kumar (Engineering)',
    department: 'Engineering',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 4,
    voucherNo: 'VCH-2026-104',
    date: '18 Sep 2026',
    time: '08:45 AM',
    category: 'Staff Food & Welfare',
    subCategory: 'Staff Morning Tea & Snacks',
    payee: 'Sharma Tea Stall & Bakery',
    payeePhone: '+91 97130 99882',
    payeeGstin: 'Unregistered',
    billNo: 'ST-081',
    description: 'Morning tea, glucose biscuits & roasted snacks for housekeeping, front desk & kitchen night staff',
    remarks: 'Daily staff morning tea and snack refresh',
    baseAmount: 500,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 500,
    paymentMode: 'CASH',
    paidBy: 'Pooja Verma',
    authorizedBy: 'Pooja Verma (Cashier)',
    department: 'Front Desk',
    status: 'Approved & Settled',
    hasBill: false
  },
  {
    id: 5,
    voucherNo: 'VCH-2026-105',
    date: '18 Sep 2026',
    time: '08:15 AM',
    category: 'Front Office & Admin',
    subCategory: 'Guest Courier Service',
    payee: 'Blue Dart Express Courier',
    payeePhone: '+91 99264 44550',
    payeeGstin: '23BDEC7890D1ZU',
    billNo: 'BD-884102',
    description: 'Urgent express speed courier dispatch of corporate guest forgotten documents to Mumbai head office',
    remarks: 'Guest forgotten documents express dispatch (billed to guest folio)',
    baseAmount: 650,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 650,
    paymentMode: 'CASH',
    paidBy: 'Pooja Verma',
    authorizedBy: 'Pooja Verma (Cashier)',
    department: 'Front Desk',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 6,
    voucherNo: 'VCH-2026-106',
    date: '18 Sep 2026',
    time: '07:50 AM',
    category: 'Utilities (Power/Water)',
    subCategory: 'Municipal Water Tanker',
    payee: 'Chhindwara Municipal Water Supply',
    payeePhone: '+91 7162 245110',
    payeeGstin: 'Govt Department',
    billNo: 'MWT-2026-88',
    description: '10,000 Litres treated emergency domestic water tanker for hotel overhead rooftop storage tanks',
    remarks: 'Emergency water tanker delivery during municipal pipeline maintenance',
    baseAmount: 1000,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 1000,
    paymentMode: 'UPI',
    paidBy: 'Rajesh Sharma',
    authorizedBy: 'Rajesh Sharma (Manager)',
    department: 'Engineering',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 7,
    voucherNo: 'VCH-2026-107',
    date: '18 Sep 2026',
    time: '07:15 AM',
    category: 'Laundry & Linen',
    subCategory: 'Guest Linen Drycleaning',
    payee: 'Express Steam Laundry Services',
    payeePhone: '+91 98930 22119',
    payeeGstin: '23ESLS4567A1ZX',
    billNo: 'ESL-552',
    description: 'Emergency turnaround steam press and ironing for 14 banquet linen table runners and chef uniforms',
    remarks: 'Banquet table runners and head chef uniforms rapid pressing',
    baseAmount: 350,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 350,
    paymentMode: 'CASH',
    paidBy: 'Sunita Bai',
    authorizedBy: 'Housekeeping Supervisor',
    department: 'Housekeeping',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 8,
    voucherNo: 'VCH-2026-108',
    date: '17 Sep 2026',
    time: '05:30 PM',
    category: 'Kitchen & Groceries',
    subCategory: 'Dairy & Milk Supply',
    payee: 'Sanchi Dairy Milk Parlour',
    payeePhone: '+91 94250 11223',
    payeeGstin: '23MPCD8899B1ZS',
    billNo: 'SNC-8812',
    description: '50 Litres full cream pasteurized milk for guest tea, coffee, breakfast & desserts',
    remarks: 'Evening milk crate delivery for kitchen pantry',
    baseAmount: 3100,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 3100,
    paymentMode: 'UPI',
    paidBy: 'Chef Mohan',
    authorizedBy: 'Rajesh Sharma (Manager)',
    department: 'Kitchen & F&B',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 9,
    voucherNo: 'VCH-2026-109',
    date: '17 Sep 2026',
    time: '03:15 PM',
    category: 'Repairs & Maintenance',
    subCategory: 'Air Conditioning Spares',
    payee: 'Daikin AC Care Services',
    payeePhone: '+91 98260 77119',
    payeeGstin: '23DKAC4567C1ZP',
    billNo: 'DK-2026-90',
    description: 'R32 Refrigerant gas canister refill and air filter replacement for Room 204 Presidential Suite',
    remarks: 'Gas recharge and coil wash for master bedroom AC',
    baseAmount: 2450,
    gstRate: '18%',
    gstAmount: 441,
    totalAmount: 2891,
    paymentMode: 'BANK',
    paidBy: 'Rajesh Sharma',
    authorizedBy: 'General Manager',
    department: 'Engineering',
    status: 'Approved & Settled',
    hasBill: true
  },
  {
    id: 10,
    voucherNo: 'VCH-2026-110',
    date: '17 Sep 2026',
    time: '11:45 AM',
    category: 'Laundry & Linen',
    subCategory: 'Guest Amenities & Linen',
    payee: 'SafeHands Hygiene Products Ltd',
    payeePhone: '+91 99264 11200',
    payeeGstin: '23SHCL7890F1ZR',
    billNo: 'SH-2026-109',
    description: 'Guest herbal shampoo bottles (100 pcs), dental kits & laundry washing liquid 25kg drum',
    remarks: 'Restocking room amenities and laundry chemicals',
    baseAmount: 4500,
    gstRate: '18%',
    gstAmount: 810,
    totalAmount: 5310,
    paymentMode: 'CREDIT',
    paidBy: 'Rajesh Sharma',
    authorizedBy: 'General Manager',
    department: 'Housekeeping',
    status: 'Pending Vendor Claim',
    hasBill: true
  },
  {
    id: 11,
    voucherNo: 'VCH-2026-111',
    date: '16 Sep 2026',
    time: '04:10 PM',
    category: 'Utilities (Power/Water)',
    subCategory: 'Commercial Power Bill',
    payee: 'MP Poorv Kshetra Vidyut Vitaran (MPEB)',
    payeePhone: '+91 7162 245990',
    payeeGstin: '23MPPK1234E1ZW',
    billNo: 'MPEB-880194',
    description: 'Monthly commercial electricity grid consumption bill for HT Hotel meter #CHH-9018',
    remarks: 'Monthly electricity bill under audit approval',
    baseAmount: 12890,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 12890,
    paymentMode: 'CREDIT',
    paidBy: 'Finance Dept',
    authorizedBy: 'Owner / Board',
    department: 'Admin & Accounts',
    status: 'Pending Vendor Claim',
    hasBill: true
  }
];

/* =========================================================================
 * MAIN MODULE: DailyExpensesModule
 * ========================================================================= */
export default function DailyExpensesModule() {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // Primary dataset state
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);

  // Desktop active tab: 'LEDGER' | 'CATEGORY' | 'VENDORS'
  const [desktopTab, setDesktopTab] = useState('LEDGER');

  // Mobile & Global Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMode, setSelectedMode] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected expense for modal / sheet
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Bottom sheets & modal dialogs
  const [isNewExpenseSheetOpen, setIsNewExpenseSheetOpen] = useState(false);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // New Expense Form State
  const [newExpenseForm, setNewExpenseForm] = useState({
    category: 'Kitchen & Groceries',
    payee: '',
    paymentMode: 'Cash Register',
    amount: '',
    gstRate: '0%',
    voucherNo: `VCH-${Date.now().toString().slice(-4)}`,
    department: 'Kitchen & F&B',
    authorizedBy: 'Pooja Verma (Cashier)',
    remarks: '',
    hasBill: true
  });

  // Financial KPI Metrics (Today vs Pending)
  const metrics = useMemo(() => {
    // Today items are Sep 18, 2026 (or first 7 records)
    const todayExpenses = expenses.filter((e) => e.date === '18 Sep 2026');

    const totalToday = todayExpenses.reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);

    const cashToday = todayExpenses
      .filter((e) => e.paymentMode === 'CASH' || e.paymentMode === 'Petty Cash')
      .reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);

    const onlineToday = todayExpenses
      .filter((e) => e.paymentMode === 'UPI' || e.paymentMode === 'BANK')
      .reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);

    const pendingClaims = expenses
      .filter((e) => e.status === 'Pending Vendor Claim')
      .reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);

    return {
      totalToday,
      cashToday,
      onlineToday,
      pendingClaims
    };
  }, [expenses]);

  // Filtered Expenses Feed
  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All') {
        const cat = selectedCategory.toLowerCase();
        const itemCat = (item.category || '').toLowerCase();
        const itemSub = (item.subCategory || '').toLowerCase();
        if (cat === 'kitchen' && !itemCat.includes('food') && !itemCat.includes('kitchen')) return false;
        if (cat === 'diesel/fuel' && !itemCat.includes('fuel') && !itemSub.includes('diesel') && !itemSub.includes('fuel')) return false;
        if (cat === 'repairs' && !itemCat.includes('repair') && !itemCat.includes('maintenance')) return false;
        if (cat === 'staff food' && !itemCat.includes('staff') && !itemSub.includes('staff')) return false;
        if (cat === 'utilities' && !itemCat.includes('utilities') && !itemCat.includes('power') && !itemCat.includes('water')) return false;
        if (cat === 'laundry' && !itemCat.includes('housekeeping') && !itemCat.includes('laundry') && !itemSub.includes('laundry')) return false;
      }

      // Payment Mode filter
      if (selectedMode !== 'All') {
        if (selectedMode === 'Cash Register' && item.paymentMode !== 'CASH' && item.paymentMode !== 'Petty Cash') return false;
        if (selectedMode === 'UPI/Bank' && item.paymentMode !== 'UPI' && item.paymentMode !== 'BANK') return false;
        if (selectedMode === 'Credit/Vendor Ledger' && item.paymentMode !== 'CREDIT') return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.payee?.toLowerCase().includes(q) ||
          item.voucherNo?.toLowerCase().includes(q) ||
          item.category?.toLowerCase().includes(q) ||
          item.remarks?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.authorizedBy?.toLowerCase().includes(q) ||
          item.billNo?.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [expenses, selectedCategory, selectedMode, searchQuery]);

  // Handler: Save New Expense
  const handleSaveNewExpense = (e) => {
    if (e) e.preventDefault();
    const amt = Number(newExpenseForm.amount);
    if (!amt || amt <= 0) {
      showToast('Please enter a valid expense amount.');
      return;
    }
    if (!newExpenseForm.payee.trim()) {
      showToast('Please specify payee or vendor name.');
      return;
    }

    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const todayStr = '18 Sep 2026';

    let modeFormatted = 'CASH';
    if (newExpenseForm.paymentMode.includes('UPI')) modeFormatted = 'UPI';
    else if (newExpenseForm.paymentMode.includes('Bank')) modeFormatted = 'BANK';
    else if (newExpenseForm.paymentMode.includes('Credit')) modeFormatted = 'CREDIT';

    const newRecord = {
      id: Date.now(),
      voucherNo: newExpenseForm.voucherNo || `VCH-${Date.now().toString().slice(-4)}`,
      date: todayStr,
      time: timeStr,
      category: newExpenseForm.category,
      subCategory: newExpenseForm.category,
      payee: newExpenseForm.payee.trim(),
      payeePhone: '+91 98000 00000',
      payeeGstin: 'Unregistered / Cash',
      billNo: `BIL-${Date.now().toString().slice(-4)}`,
      description: newExpenseForm.remarks.trim() || `${newExpenseForm.category} daily expense disbursement`,
      remarks: newExpenseForm.remarks.trim() || 'Paid from hotel active till',
      baseAmount: amt,
      gstRate: newExpenseForm.gstRate,
      gstAmount: 0,
      totalAmount: amt,
      paymentMode: modeFormatted,
      paidBy: newExpenseForm.authorizedBy.split('(')[0].trim(),
      authorizedBy: newExpenseForm.authorizedBy,
      department: newExpenseForm.department,
      status: modeFormatted === 'CREDIT' ? 'Pending Vendor Claim' : 'Approved & Settled',
      hasBill: newExpenseForm.hasBill
    };

    setExpenses((prev) => [newRecord, ...prev]);
    setIsNewExpenseSheetOpen(false);
    showToast(`Expense ${newRecord.voucherNo} recorded successfully! ✨`);
  };

  // Handler: Delete Expense
  const handleDeleteExpense = (id) => {
    const item = expenses.find((e) => e.id === id);
    if (!item) return;
    if (window.confirm(`Are you sure you want to void voucher ${item.voucherNo} of ₹${item.totalAmount}?`)) {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      if (selectedExpense?.id === id) {
        setIsDetailSheetOpen(false);
        setSelectedExpense(null);
      }
      showToast(`Expense ${item.voucherNo} voided and removed.`);
    }
  };

  // Keyboard Hotkeys
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isNewExpenseSheetOpen) {
          e.preventDefault();
          setIsNewExpenseSheetOpen(false);
          return;
        }
        if (isDetailSheetOpen) {
          e.preventDefault();
          setIsDetailSheetOpen(false);
          return;
        }
      }

      // F2 to Add Expense
      if (e.key === 'F2') {
        e.preventDefault();
        setNewExpenseForm({
          category: 'Kitchen & Groceries',
          payee: '',
          paymentMode: 'Cash Register',
          amount: '',
          gstRate: '0%',
          voucherNo: `VCH-${Date.now().toString().slice(-4)}`,
          department: 'Kitchen & F&B',
          authorizedBy: 'Pooja Verma (Cashier)',
          remarks: '',
          hasBill: true
        });
        setIsNewExpenseSheetOpen(true);
        return;
      }

      // F5 to Print
      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        window.print();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNewExpenseSheetOpen, isDetailSheetOpen]);

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-rose-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
       * 1. DESKTOP WORKSTATION VIEW (>= 1024px)
       * Complete zero-scroll executive multi-panel workstation preserved untouched
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f8fafc] -m-5 p-3.5 gap-2.5 font-sans text-slate-800 select-none">
        {/* Header Ribbon */}
        <header className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center font-black">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 tracking-tight">
                  Daily Expenses &amp; Outflow Ledger
                </h1>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  OPERATING OUTFLOW
                </span>
                <kbd className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                  F2
                </kbd>
              </div>
              <p className="text-[11px] text-slate-400 font-medium leading-none mt-1">
                Petty cash disbursements, vendor liabilities &amp; daily operational expenses
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-xl text-xs font-bold">
              {['LEDGER', 'CATEGORY', 'VENDORS'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDesktopTab(t)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    desktopTab === t ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  {t === 'LEDGER' ? 'Master Ledger' : t === 'CATEGORY' ? 'Categories' : 'Vendor Liabilities'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setNewExpenseForm({
                  category: 'Kitchen & Groceries',
                  payee: '',
                  paymentMode: 'Cash Register',
                  amount: '',
                  gstRate: '0%',
                  voucherNo: `VCH-${Date.now().toString().slice(-4)}`,
                  department: 'Kitchen & F&B',
                  authorizedBy: 'Pooja Verma (Cashier)',
                  remarks: '',
                  hasBill: true
                });
                setIsNewExpenseSheetOpen(true);
              }}
              className="h-8 px-3.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Expense (F2)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-8 px-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print (F5)</span>
            </button>
          </div>
        </header>

        {/* 4 Financial KPI Summary Cards */}
        <div className="grid grid-cols-4 gap-3 shrink-0">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Expenses (Today)
            </span>
            <p className="text-xl font-black text-rose-950 font-mono mt-0.5">
              ₹ {metrics.totalToday.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-rose-600 font-medium">
              Today operational disbursements
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Cash Drawer Outflow
            </span>
            <p className="text-xl font-black text-amber-900 font-mono mt-0.5">
              - ₹ {metrics.cashToday.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-amber-700 font-medium">
              Paid directly from active cash till
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Bank / UPI Paid
            </span>
            <p className="text-xl font-black text-blue-950 font-mono mt-0.5">
              ₹ {metrics.onlineToday.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-blue-700 font-medium">
              Digital bank &amp; QR scan payouts
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Pending Vendor Claims
            </span>
            <p className="text-xl font-black text-purple-950 font-mono mt-0.5">
              ₹ {metrics.pendingClaims.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-purple-700 font-medium">
              Liabilities awaiting settlement
            </span>
          </div>
        </div>

        {/* Master Table Container */}
        <div className="flex-1 bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between overflow-hidden min-h-0">
          <div className="space-y-3 flex-1 min-h-0 flex flex-col">
            {/* Filter Toolbar */}
            <div className="flex items-center justify-between gap-3 shrink-0">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search payee, voucher #, reason..."
                  className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="w-48">
                  <MoliaanSelect
                    value={selectedCategory}
                    onChange={(val) => setSelectedCategory(val)}
                    options={[
                      'All',
                      'Kitchen',
                      'Diesel/Fuel',
                      'Repairs',
                      'Staff Food',
                      'Utilities',
                      'Laundry'
                    ]}
                    size="sm"
                  />
                </div>

                <div className="w-44">
                  <MoliaanSelect
                    value={selectedMode}
                    onChange={(val) => setSelectedMode(val)}
                    options={['All', 'Cash Register', 'UPI/Bank', 'Credit/Vendor Ledger']}
                    size="sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedMode('All');
                    setSearchQuery('');
                  }}
                  className="h-8 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                  title="Reset Filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden flex-1 overflow-y-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-3">Voucher #</th>
                    <th className="py-2.5 px-3">Date &amp; Time</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Payee / Vendor</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-2 text-center">Mode</th>
                    <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2 px-3 font-mono font-bold text-slate-700">{exp.voucherNo}</td>
                      <td className="py-2 px-3 text-slate-500 font-mono text-[11px]">
                        {exp.date} • {exp.time}
                      </td>
                      <td className="py-2 px-3">
                        <span className="font-semibold text-slate-800 block truncate max-w-[130px]">
                          {exp.category}
                        </span>
                        <span className="text-[10px] text-slate-400 block truncate max-w-[130px]">
                          {exp.subCategory}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className="font-bold text-slate-900 block truncate max-w-[140px]">
                          {exp.payee}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono block">
                          Bill: {exp.billNo}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-600 max-w-xs truncate">{exp.remarks || exp.description}</td>
                      <td className="py-2 px-2 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            exp.paymentMode === 'CASH'
                              ? 'bg-amber-100 text-amber-800'
                              : exp.paymentMode === 'UPI'
                              ? 'bg-purple-100 text-purple-800'
                              : exp.paymentMode === 'BANK'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {exp.paymentMode}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-black text-rose-700">
                        - ₹ {exp.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            exp.status === 'Approved & Settled'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {exp.status}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedExpense(exp);
                              setIsDetailSheetOpen(true);
                            }}
                            className="p-1 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
                            title="View Voucher"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => showToast(`Printing voucher ${exp.voucherNo}...`)}
                            className="p-1 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
                            title="Print Voucher"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="p-1 hover:bg-rose-50 text-rose-400 hover:text-rose-600 rounded cursor-pointer"
                            title="Void Expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP EXPENSES VIEW (< 1024px)
       * Stacks vertically with zero horizontal scroll & wrapped filter chips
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
            <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">Daily Expenses</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-[10px] font-mono text-slate-500 font-semibold truncate">
                  Today: ₹ {metrics.totalToday.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setNewExpenseForm({
                  category: 'Kitchen & Groceries',
                  payee: '',
                  paymentMode: 'Cash Register',
                  amount: '',
                  gstRate: '0%',
                  voucherNo: `VCH-${Date.now().toString().slice(-4)}`,
                  department: 'Kitchen & F&B',
                  authorizedBy: 'Pooja Verma (Cashier)',
                  remarks: '',
                  hasBill: true
                });
                setIsNewExpenseSheetOpen(true);
              }}
              className="h-8 px-3 bg-rose-600 active:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Expense</span>
            </button>
          </div>
        </div>

        {/* Financial Outflow Metrics (2x2 Balanced Grid - Zero Overflow) */}
        <div className="w-full px-3.5 py-2.5 bg-white border-b border-slate-200">
          <div className="grid grid-cols-2 gap-2 text-left">
            <div className="p-2.5 bg-rose-50/70 border border-rose-200 rounded-xl">
              <span className="text-[10px] text-rose-800 font-semibold block">Today Cash Outflow</span>
              <span className="text-base font-black text-rose-950 block mt-0.5 font-mono">
                ₹ {metrics.cashToday.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] text-rose-700 font-bold">Paid from Cash Register</span>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[10px] text-slate-500 font-semibold block">Online / UPI Paid</span>
              <span className="text-base font-black text-slate-900 block mt-0.5 font-mono">
                ₹ {metrics.onlineToday.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] text-slate-600 font-bold">Bank direct transfer</span>
            </div>
          </div>
        </div>

        {/* Search & Category Filter Strip */}
        <div className="w-full px-3 py-2 bg-white border-b border-slate-200 space-y-2">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search payee, reason, voucher no..."
              className="w-full h-9 pl-8.5 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500 font-medium"
            />
          </div>

          {/* Wrapped Category Chips - Zero Horizontal Scroll */}
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Kitchen', 'Diesel/Fuel', 'Repairs', 'Staff Food', 'Utilities', 'Laundry'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-7 px-2.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Mode Switchers */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5">
            {['All', 'Cash Register', 'UPI/Bank', 'Credit/Vendor Ledger'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMode(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedMode === m
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Expense Item Cards Feed */}
        <div className="space-y-2.5 px-3 py-2.5">
          {filteredExpenses.length === 0 ? (
            <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-2">
              <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-700">No matching expenses found</p>
              <p className="text-[10px] text-slate-400">Try adjusting your filters or search keywords</p>
            </div>
          ) : (
            filteredExpenses.map((expense) => (
              <div
                key={expense.id}
                className="w-full p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs space-y-2"
              >
                {/* Top Header: Payee, Category & Mode Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-bold text-slate-900 truncate max-w-[170px]">
                        {expense.payee}
                      </h3>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded shrink-0 ${
                          expense.paymentMode === 'CASH'
                            ? 'bg-amber-100 text-amber-800'
                            : expense.paymentMode === 'UPI' || expense.paymentMode === 'BANK'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {expense.paymentMode}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium truncate">
                      {expense.category} • Voucher #{expense.voucherNo}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-rose-700 block font-mono">
                      - ₹ {expense.totalAmount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{expense.time}</span>
                  </div>
                </div>

                {/* Reason / Note Box */}
                <div className="p-2 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-700 font-medium">
                  <p className="line-clamp-2 leading-relaxed">{expense.remarks || expense.description}</p>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 mt-1 border-t border-slate-200/60">
                    <span>
                      By: <strong className="text-slate-600">{expense.authorizedBy}</strong>
                    </span>
                    <span className={expense.hasBill ? 'text-emerald-700 font-semibold' : 'text-slate-400'}>
                      {expense.hasBill ? '● Receipt Attached' : 'No Receipt'}
                    </span>
                  </div>
                </div>

                {/* Card Actions Row */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedExpense(expense);
                      setIsDetailSheetOpen(true);
                    }}
                    className="flex-1 h-8 bg-slate-100 active:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5 text-slate-500" />
                    <span>View Voucher</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => showToast(`Printing voucher receipt #${expense.voucherNo}...`)}
                    className="h-8 w-8 bg-slate-100 active:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl flex items-center justify-center shrink-0 active:scale-95 cursor-pointer"
                    title="Print Voucher (F5)"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(expense.id)}
                    className="h-8 w-8 bg-rose-50 active:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl flex items-center justify-center shrink-0 active:scale-95 cursor-pointer"
                    title="Void Expense"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* =========================================================================
       * 3. 92VH SLIDE-UP BOTTOM SHEET 1: NEW EXPENSE (F2)
       * ========================================================================= */}
      {isNewExpenseSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsNewExpenseSheetOpen(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    + Record New Expense (F2)
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Petty cash voucher, vendor disbursement &amp; tax record
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewExpenseSheetOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveNewExpense} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Category */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Expense Category <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={newExpenseForm.category}
                  onChange={(val) => setNewExpenseForm({ ...newExpenseForm, category: val })}
                  options={[
                    'Kitchen & Groceries',
                    'Diesel & Fuel',
                    'Repairs & Maintenance',
                    'Staff Food & Welfare',
                    'Utilities (Power/Water)',
                    'Laundry & Linen',
                    'Front Office & Admin'
                  ]}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Payee / Vendor Name */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Payee / Vendor Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newExpenseForm.payee}
                  onChange={(e) => setNewExpenseForm({ ...newExpenseForm, payee: e.target.value })}
                  placeholder="e.g. Sabzi Mandi Traders, Indian Oil Station, City Hardware"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800"
                />
              </div>

              {/* Amount & Mode */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Amount (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newExpenseForm.amount}
                    onChange={(e) => setNewExpenseForm({ ...newExpenseForm, amount: e.target.value })}
                    placeholder="e.g. 1850"
                    className="w-full text-base font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Payment Mode</label>
                  <MoliaanSelect
                    value={newExpenseForm.paymentMode}
                    onChange={(val) => setNewExpenseForm({ ...newExpenseForm, paymentMode: val })}
                    options={[
                      'Cash Register',
                      'UPI / QR Scan',
                      'Bank Direct Transfer',
                      'Credit / Vendor Ledger'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Voucher # & Department */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Voucher Number</label>
                  <input
                    type="text"
                    value={newExpenseForm.voucherNo}
                    onChange={(e) => setNewExpenseForm({ ...newExpenseForm, voucherNo: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl outline-none text-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Department</label>
                  <MoliaanSelect
                    value={newExpenseForm.department}
                    onChange={(val) => setNewExpenseForm({ ...newExpenseForm, department: val })}
                    options={[
                      'Kitchen & F&B',
                      'Engineering',
                      'Housekeeping',
                      'Front Desk',
                      'Admin & Accounts'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Authorized By */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Authorized By</label>
                <MoliaanSelect
                  value={newExpenseForm.authorizedBy}
                  onChange={(val) => setNewExpenseForm({ ...newExpenseForm, authorizedBy: val })}
                  options={[
                    'Pooja Verma (Cashier)',
                    'Rajesh Sharma (Manager)',
                    'Chef Mohan (Kitchen)',
                    'Amit Kumar (Engineering)',
                    'General Manager'
                  ]}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Remarks / Reason */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Expense Remarks / Reason</label>
                <textarea
                  rows={2}
                  value={newExpenseForm.remarks}
                  onChange={(e) => setNewExpenseForm({ ...newExpenseForm, remarks: e.target.value })}
                  placeholder="e.g. Morning fresh paneer and vegetables for restaurant buffet"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Receipt Attachment Toggle / Simulated Upload */}
              <div
                onClick={() => setNewExpenseForm((prev) => ({ ...prev, hasBill: !prev.hasBill }))}
                className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between cursor-pointer active:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Paperclip className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">
                      {newExpenseForm.hasBill ? 'Physical Bill Receipt Attached' : 'No Receipt (Petty Cash Slip Only)'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Tap to toggle bill paper slip verification status
                    </span>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    newExpenseForm.hasBill
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {newExpenseForm.hasBill && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsNewExpenseSheetOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Record Expense (F2)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 4. 92VH SLIDE-UP BOTTOM SHEET 2: EXPENSE DETAIL & VOUCHER BREAKDOWN
       * ========================================================================= */}
      {isDetailSheetOpen && selectedExpense && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsDetailSheetOpen(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold flex-shrink-0">
                  <ReceiptText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Expense Voucher #{selectedExpense.voucherNo}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selectedExpense.date} • {selectedExpense.time}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailSheetOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Voucher Body */}
            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Financial Amount Banner */}
              <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 block">
                    Disbursed Amount
                  </span>
                  <p className="text-2xl font-black text-rose-950 font-mono mt-0.5">
                    ₹ {selectedExpense.totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-rose-700 border border-rose-200">
                    Mode: {selectedExpense.paymentMode}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium block mt-1">
                    GST: {selectedExpense.gstRate || '0%'}
                  </span>
                </div>
              </div>

              {/* Vendor & Category Details */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-slate-500">Payee / Vendor:</span>
                  <span className="font-bold text-slate-900 text-right">{selectedExpense.payee}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-semibold text-slate-800">{selectedExpense.category}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-semibold text-slate-800">{selectedExpense.department}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Authorized By:</span>
                  <span className="font-semibold text-slate-800">{selectedExpense.authorizedBy}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Bill / Ref #:</span>
                  <span className="font-mono text-slate-700">{selectedExpense.billNo || 'N/A'}</span>
                </div>
              </div>

              {/* Remarks / Reason */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Expense Description</label>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 leading-relaxed">
                  {selectedExpense.remarks || selectedExpense.description}
                </div>
              </div>

              {/* Receipt Status & Audit Stamp */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between text-xs font-semibold text-emerald-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Audit Certified &amp; Settled</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-700">
                  {selectedExpense.hasBill ? 'Physical Bill Stamped' : 'Petty Slip Verified'}
                </span>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Printing voucher #${selectedExpense.voucherNo}...`);
                    window.print();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Voucher (F5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteExpense(selectedExpense.id)}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer transition-all text-xs flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Void</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
