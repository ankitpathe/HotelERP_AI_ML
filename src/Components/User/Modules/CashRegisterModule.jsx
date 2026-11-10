import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Banknote,
  Coins,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Printer,
  Lock,
  ArrowRight,
  Clock,
  User,
  Building,
  CreditCard,
  QrCode,
  Check,
  X,
  FileText,
  Plus,
  ArrowLeft,
  Search,
  Sparkles,
  DollarSign,
  TrendingUp,
  Receipt,
  Share2,
  Calendar,
  Layers,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  RefreshCw,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Minus,
  CheckSquare,
  AlertCircle
} from 'lucide-react';

/* =========================================================================
 * 1. REALISTIC PAYMENT TRANSACTIONS DATASET (28 HOSPITALITY TRANSACTIONS)
 * ========================================================================= */
const INITIAL_TRANSACTIONS = [
  { id: 'tx-1', receiptNo: 'REC-2026-8828', time: '10:15 AM', mode: 'CASH', type: 'IN', amount: 4500, guestName: 'Rahul Sharma', roomOrTable: 'Room 102', source: 'Room 102 - Check-in Advance', referenceNote: 'Cash collected at Front Desk counter #1' },
  { id: 'tx-2', receiptNo: 'REC-2026-8827', time: '10:10 AM', mode: 'CASH', type: 'IN', amount: 1200, guestName: 'Amit Patel', roomOrTable: 'Room 108', source: 'Room 108 - Mini Bar Settlement', referenceNote: 'Cash bill paid at checkout' },
  { id: 'tx-3', receiptNo: 'REC-2026-8826', time: '10:02 AM', mode: 'UPI', type: 'IN', amount: 12400, guestName: 'Pooja Gupta', roomOrTable: 'Room 204', source: 'Room 204 - Room Bill Checkout', referenceNote: 'GPay / HDFC UPI ref #9982412' },
  { id: 'tx-4', receiptNo: 'REC-2026-8825', time: '09:55 AM', mode: 'CASH', type: 'IN', amount: 850, guestName: 'Walk-in Guest', roomOrTable: 'Table #2', source: 'Restaurant Dine-In (Table #2)', referenceNote: 'Morning breakfast cash memo' },
  { id: 'tx-5', receiptNo: 'REC-2026-8824', time: '09:48 AM', mode: 'UPI', type: 'IN', amount: 3500, guestName: 'Naveen Kumar', roomOrTable: 'Table #8', source: 'Restaurant Dine-In (Table #8)', referenceNote: 'PayTM UPI ref #558190' },
  { id: 'tx-6', receiptNo: 'REC-2026-8823', time: '09:45 AM', mode: 'CARD', type: 'IN', amount: 5200, guestName: 'Walk-in Guest', roomOrTable: 'Table #4', source: 'Restaurant Dine-In (Table #4)', referenceNote: 'HDFC EDC Swipe • Card **** 4129' },
  { id: 'tx-7', receiptNo: 'REC-2026-8822', time: '09:40 AM', mode: 'CASH', type: 'IN', amount: 2500, guestName: 'Deepak Verma', roomOrTable: 'Room 304', source: 'Room 304 - Room Service Bill', referenceNote: 'Cash payment for in-room dining' },
  { id: 'tx-8', receiptNo: 'REC-2026-8821', time: '09:30 AM', mode: 'CARD', type: 'IN', amount: 6400, guestName: 'Devendra Joshi', roomOrTable: 'Room 202', source: 'Room 202 - Executive Suite Settlement', referenceNote: 'Axis Bank Visa Card **** 8891' },
  { id: 'tx-9', receiptNo: 'REC-2026-8820', time: '09:25 AM', mode: 'UPI', type: 'IN', amount: 4800, guestName: 'Sanjay Singhania', roomOrTable: 'Banquet Hall', source: 'Banquet Hall Advance Deposit', referenceNote: 'PhonePe QR Payment ref #881204' },
  { id: 'tx-10', receiptNo: 'REC-2026-8819', time: '09:15 AM', mode: 'CARD', type: 'IN', amount: 4800, guestName: 'Ritu Saxena', roomOrTable: 'Room 312', source: 'Room 312 - Stay Extension', referenceNote: 'ICICI Mastercard **** 3091' },
  { id: 'tx-11', receiptNo: 'REC-2026-8818', time: '09:12 AM', mode: 'CASH', type: 'IN', amount: 3200, guestName: 'Vikram Malhotra', roomOrTable: 'Room 301', source: 'Room 301 - Extended Stay Cash', referenceNote: 'Cash settlement by guest' },
  { id: 'tx-12', receiptNo: 'REC-2026-8817', time: '09:10 AM', mode: 'BANK', type: 'IN', amount: 2200, guestName: 'TechCorp India', roomOrTable: 'Corp Direct', source: 'Corporate Billing Settlement', referenceNote: 'CMS NEFT ref #CMS9012' },
  { id: 'tx-13', receiptNo: 'REC-2026-8816', time: '09:05 AM', mode: 'UPI', type: 'IN', amount: 2600, guestName: 'Meera Rajput', roomOrTable: 'Room 214', source: 'Room 214 - Laundry & Spa Bill', referenceNote: 'Google Pay UPI ref #771239' },
  { id: 'tx-14', receiptNo: 'REC-2026-8815', time: '08:55 AM', mode: 'CASH', type: 'IN', amount: 1500, guestName: 'Kavita Joshi', roomOrTable: 'Table #6', source: 'Lounge Bar Beverage Bill', referenceNote: 'Cash settlement at lounge counter' },
  { id: 'tx-15', receiptNo: 'REC-2026-8814', time: '08:45 AM', mode: 'UPI', type: 'IN', amount: 6200, guestName: 'Kunal Kapoor', roomOrTable: 'Room 201', source: 'Room 201 - Online Booking Balance', referenceNote: 'PayTM UPI ref #772184' },
  { id: 'tx-16', receiptNo: 'REC-2026-8813', time: '08:40 AM', mode: 'BANK', type: 'IN', amount: 1000, guestName: 'Apex Logistics', roomOrTable: 'Corp Direct', source: 'Conference Room Rental', referenceNote: 'IMPS ref #9932104' },
  { id: 'tx-17', receiptNo: 'REC-2026-8812', time: '08:35 AM', mode: 'CARD', type: 'IN', amount: 2500, guestName: 'Manish Tiwari', roomOrTable: 'Room 107', source: 'Room 107 - Late Checkout Fee', referenceNote: 'SBI Debit Card **** 7712' },
  { id: 'tx-18', receiptNo: 'REC-2026-8811', time: '08:30 AM', mode: 'CASH', type: 'IN', amount: 2800, guestName: 'Anita Roy', roomOrTable: 'Room 105', source: 'Room 105 - Front Desk Settlement', referenceNote: 'Early check-out cash payment' },
  { id: 'tx-19', receiptNo: 'REC-2026-8810', time: '08:20 AM', mode: 'UPI', type: 'IN', amount: 1800, guestName: 'Sunil Rao', roomOrTable: 'Table #3', source: 'Coffee Shop Express Bill', referenceNote: 'BHIM UPI ref #339182' },
  { id: 'tx-20', receiptNo: 'REC-2026-8809', time: '08:15 AM', mode: 'CARD', type: 'IN', amount: 1900, guestName: 'Simran Kaur', roomOrTable: 'Table #1', source: 'Buffet Breakfast Group', referenceNote: 'Kotak Bank Card **** 2291' },
  { id: 'tx-21', receiptNo: 'REC-2026-8808', time: '08:05 AM', mode: 'CASH', type: 'IN', amount: 1400, guestName: 'Siddharth Jain', roomOrTable: 'Room 207', source: 'Room 207 - Airport Taxi Surcharge', referenceNote: 'Cash travel desk collection' },
  { id: 'tx-22', receiptNo: 'REC-2026-8807', time: '07:55 AM', mode: 'UPI', type: 'IN', amount: 3100, guestName: 'Pankaj Sethi', roomOrTable: 'Room 306', source: 'Room 306 - Check-in Advance', referenceNote: 'PhonePe UPI ref #119482' },
  { id: 'tx-23', receiptNo: 'REC-2026-8806', time: '07:50 AM', mode: 'BANK', type: 'IN', amount: 800, guestName: 'Zomato Payout', roomOrTable: 'Online Delivery', source: 'Cloud Kitchen Delivery Settlement', referenceNote: 'Direct Bank Settlement' },
  { id: 'tx-24', receiptNo: 'REC-2026-8805', time: '07:40 AM', mode: 'CARD', type: 'IN', amount: 3600, guestName: 'Harsh Vardhan', roomOrTable: 'Room 205', source: 'Room 205 - Extra Bedding & Amenities', referenceNote: 'HDFC Visa Card **** 5519' },
  { id: 'tx-25', receiptNo: 'REC-2026-8804', time: '07:35 AM', mode: 'CASH', type: 'IN', amount: 1100, guestName: 'Rohan Mehra', roomOrTable: 'Room 110', source: 'Room 110 - Newspaper & Beverage', referenceNote: 'Cash paid at front desk' },
  { id: 'tx-26', receiptNo: 'REC-2026-8803', time: '07:30 AM', mode: 'UPI', type: 'IN', amount: 2200, guestName: 'Gaurav Das', roomOrTable: 'Room 109', source: 'Room 109 - Breakfast Settlement', referenceNote: 'GPay UPI ref #882103' },
  { id: 'tx-27', receiptNo: 'REC-2026-8802', time: '07:15 AM', mode: 'UPI', type: 'IN', amount: 1600, guestName: 'Arjun Nair', roomOrTable: 'Table #5', source: 'Early Morning Breakfast', referenceNote: 'PayTM UPI ref #901248' },
  { id: 'tx-28', receiptNo: 'REC-2026-8801', time: '07:00 AM', mode: 'CASH', type: 'FLOAT', amount: 5000, guestName: 'Shift Handover', roomOrTable: 'Cash Drawer', source: 'Opening Cash Float Drawer', referenceNote: 'Starting till float received from safe' }
];

/* =========================================================================
 * 2. PETTY CASH PAYOUTS DATASET (4 VOUCHERS = ₹4,200)
 * ========================================================================= */
const INITIAL_PAYOUTS = [
  {
    id: 'py-1',
    voucherNo: 'VCH-101',
    time: '09:30 AM',
    amount: 1500,
    paidTo: 'Sanchi Dairy Supply',
    category: 'Kitchen Groceries',
    authorizedBy: 'Rajesh Sharma (Manager)',
    notes: 'Morning fresh milk & paneer crate delivery'
  },
  {
    id: 'py-2',
    voucherNo: 'VCH-102',
    time: '09:10 AM',
    amount: 850,
    paidTo: 'City Hardware Store',
    category: 'Maintenance & Repairs',
    authorizedBy: 'Amit Kumar (Engineering)',
    notes: 'Urgent plumbing Teflon tape, brass valve & washer'
  },
  {
    id: 'py-3',
    voucherNo: 'VCH-103',
    time: '08:15 AM',
    amount: 1200,
    paidTo: 'Mandi Fresh Vegetable Vendor',
    category: 'Kitchen Groceries',
    authorizedBy: 'Chef Mohan',
    notes: 'Fresh herbs, salad greens & vegetables'
  },
  {
    id: 'py-4',
    voucherNo: 'VCH-104',
    time: '07:50 AM',
    amount: 650,
    paidTo: 'Blue Dart Express Courier',
    category: 'Office Petty Cash',
    authorizedBy: 'Pooja Verma (Cashier)',
    notes: 'Guest forgotten document express dispatch'
  }
];

/* =========================================================================
 * 3. INDIAN BANKNOTES & COINS DENOMINATION SPECIFICATION (₹19,850 TOTAL)
 * ========================================================================= */
const DENOMINATION_CONFIG = [
  { key: '500', label: '₹500', value: 500, defaultCount: 30 }, // 15,000
  { key: '200', label: '₹200', value: 200, defaultCount: 15 }, // 3,000
  { key: '100', label: '₹100', value: 100, defaultCount: 15 }, // 1,500
  { key: '50',  label: '₹50',  value: 50,  defaultCount: 5 },  // 250
  { key: '20',  label: '₹20',  value: 20,  defaultCount: 3 },  // 60
  { key: '10',  label: '₹10',  value: 10,  defaultCount: 4 },  // 40
  { key: 'coins', label: 'Coins', value: 1, defaultCount: 0 }  // 0 -> Total = 19,850!
];

const modeStyle = {
  CASH: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  UPI: 'bg-purple-50 text-purple-800 border border-purple-200',
  CARD: 'bg-blue-50 text-blue-800 border border-blue-200',
  BANK: 'bg-slate-100 text-slate-700 border border-slate-200'
};

export default function CashRegisterModule() {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // Shift & Register Context
  const shiftMeta = useMemo(() => ({
    cashierName: 'Pooja Verma',
    cashierRole: 'Lead Cashier',
    terminalId: 'POS-01',
    terminalName: 'Terminal POS-01 (Main Front Desk)',
    shiftName: 'Morning Shift (07:00 AM - 03:00 PM)',
    shiftDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    shiftStartTime: '07:00 AM',
    hotelName: 'ABC Grand Hotel',
    gstin: '08AAAAA0000A1Z5'
  }), []);

  // 1. Transactions State with LocalStorage Persistence
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_cash_register_transactions_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load cash register transactions', e);
    }
    return INITIAL_TRANSACTIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_cash_register_transactions_v2', JSON.stringify(transactions));
    } catch (e) {
      console.warn('Could not save cash register transactions', e);
    }
  }, [transactions]);

  // 2. Petty Payouts State with LocalStorage Persistence
  const [payouts, setPayouts] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_cash_register_payouts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load cash register payouts', e);
    }
    return INITIAL_PAYOUTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_cash_register_payouts', JSON.stringify(payouts));
    } catch (e) {
      console.warn('Could not save cash register payouts', e);
    }
  }, [payouts]);

  // 3. Denomination Counts State
  const [denominations, setDenominations] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_cash_register_denominations');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load denominations', e);
    }
    const initial = {};
    DENOMINATION_CONFIG.forEach(d => {
      initial[d.key] = d.defaultCount;
    });
    return initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_cash_register_denominations', JSON.stringify(denominations));
    } catch (e) {
      console.warn('Could not save denominations', e);
    }
  }, [denominations]);

  // 4. Modals State
  const [isCashInOutOpen, setIsCashInOutOpen] = useState(false);
  const [isRecordPayoutOpen, setIsRecordPayoutOpen] = useState(false);
  const [isShiftClosingOpen, setIsShiftClosingOpen] = useState(false);
  const [isPrintSummaryOpen, setIsPrintSummaryOpen] = useState(false);
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState(null);

  // 5. Filter & Search State
  const [paymentModeFilter, setPaymentModeFilter] = useState('ALL'); // 'ALL' | 'CASH' | 'UPI' | 'CARD'
  const [searchQuery, setSearchQuery] = useState('');

  // 6. Pagination State (10, 20, 50 rows per page)
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Forms Draft State
  const [cashInOutForm, setCashInOutForm] = useState({
    type: 'IN', // 'IN' (Cash In) or 'OUT' (Cash Out / Drop)
    amount: '',
    reason: 'Change from Safe',
    authorizedBy: 'Pooja Verma (Lead Cashier)',
    reference: ''
  });

  const [payoutForm, setPayoutForm] = useState({
    paidTo: '',
    amount: '',
    category: 'Kitchen Groceries',
    authorizedBy: 'Rajesh Sharma (Manager)',
    notes: ''
  });

  const [handoverForm, setHandoverForm] = useState({
    nextCashier: 'Rahul Sharma',
    notes: 'Morning shift physical till verified and reconciled cleanly.',
    cashFloatHanded: true,
    upiSettled: true,
    cardEdcSettled: true
  });

  // Denomination input refs for auto-advance on Enter
  const denomRefs = useRef({});

  // =========================================================================
  // FINANCIAL CALCULATIONS & TELEMETRY
  // =========================================================================
  const financialMetrics = useMemo(() => {
    // Card 1: Opening Float = ₹5,000
    const openingFloat = transactions
      .filter(t => t.type === 'FLOAT' && t.mode === 'CASH')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0) || 5000;

    // Card 2: Cash Inward (Live cash from guests & POS, excluding opening float) = ₹19,050
    const cashInward = transactions
      .filter(t => t.mode === 'CASH' && t.type === 'IN')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    // Cash Outward (Safe drops, if any)
    const cashOutward = transactions
      .filter(t => t.mode === 'CASH' && t.type === 'OUT')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    // Card 3: Petty Cash Payouts = ₹4,200
    const pettyPayouts = payouts.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    // Card 4: Expected Drawer Cash (= Opening Float + Cash Inward - Cash Outward - Petty Payouts) = ₹19,850
    const expectedDrawerCash = openingFloat + cashInward - cashOutward - pettyPayouts;

    // Payment Mode Totals
    const upiTotal = transactions
      .filter(t => t.mode === 'UPI' && t.type === 'IN')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const cardTotal = transactions
      .filter(t => t.mode === 'CARD' && t.type === 'IN')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const bankTotal = transactions
      .filter(t => t.mode === 'BANK' && t.type === 'IN')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    // Card 5: Total Gross Shift Revenue = ₹85,650
    const grossRevenue = cashInward + upiTotal + cardTotal + bankTotal;

    return {
      openingFloat,
      cashInward,
      cashOutward,
      pettyPayouts,
      expectedDrawerCash,
      upiTotal,
      cardTotal,
      bankTotal,
      grossRevenue
    };
  }, [transactions, payouts]);

  // Physical Counted Total
  const totalPhysicalCounted = useMemo(() => {
    return DENOMINATION_CONFIG.reduce((sum, d) => {
      const count = Number(denominations[d.key]) || 0;
      return sum + (count * d.value);
    }, 0);
  }, [denominations]);

  // Variance / Discrepancy
  const cashVariance = totalPhysicalCounted - financialMetrics.expectedDrawerCash;

  // Filtered Transactions Pipeline
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Mode filter
      if (paymentModeFilter !== 'ALL' && tx.mode !== paymentModeFilter) {
        return false;
      }
      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesRec = tx.receiptNo?.toLowerCase().includes(q);
        const matchesGuest = tx.guestName?.toLowerCase().includes(q);
        const matchesRoom = (tx.roomOrTable || tx.source)?.toLowerCase().includes(q);
        const matchesAmount = String(tx.amount).includes(q);
        if (!matchesRec && !matchesGuest && !matchesRoom && !matchesAmount) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, paymentModeFilter, searchQuery]);

  // Reset to Page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [paymentModeFilter, searchQuery, pageSize]);

  // Pagination Slice
  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredTransactions.length);
  const paginatedTransactions = useMemo(() => {
    return filteredTransactions.slice(startIndex, endIndex);
  }, [filteredTransactions, startIndex, endIndex]);

  // =========================================================================
  // ACTIONS & HANDLERS
  // =========================================================================
  const handleDenomChange = (key, value) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setDenominations(prev => ({
      ...prev,
      [key]: num
    }));
  };

  const handleResetDenominations = useCallback(() => {
    const zeroed = {};
    DENOMINATION_CONFIG.forEach(d => { zeroed[d.key] = 0; });
    setDenominations(zeroed);
    if (notify) notify('Denomination counts reset to 0', 'info');
  }, [notify]);

  const handleSubmitCashInOut = (e) => {
    if (e) e.preventDefault();
    const amt = parseFloat(cashInOutForm.amount);
    if (!amt || amt <= 0) {
      if (notify) notify('Please enter a valid amount', 'error');
      return;
    }

    const nextId = 'tx-' + (transactions.length + 1);
    const recNo = 'REC-2026-' + Math.floor(1000 + Math.random() * 9000);
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const newTx = {
      id: nextId,
      receiptNo: recNo,
      time: timeStr,
      mode: 'CASH',
      type: cashInOutForm.type,
      amount: amt,
      guestName: cashInOutForm.type === 'IN' ? 'Cash In (Till Top-up)' : 'Cash Out (Safe Drop)',
      roomOrTable: 'Front Desk Till',
      source: 'Drawer ' + (cashInOutForm.type === 'IN' ? 'Addition' : 'Withdrawal') + ' - ' + cashInOutForm.reason,
      referenceNote: 'Authorized by ' + cashInOutForm.authorizedBy + (cashInOutForm.reference ? ' (' + cashInOutForm.reference + ')' : '')
    };

    setTransactions(prev => [newTx, ...prev]);
    if (notify) notify('Recorded Cash ' + (cashInOutForm.type === 'IN' ? 'In' : 'Out') + ' of ₹' + amt.toLocaleString('en-IN'), 'success');
    setIsCashInOutOpen(false);
    setCashInOutForm({
      type: 'IN',
      amount: '',
      reason: 'Change from Safe',
      authorizedBy: 'Pooja Verma (Lead Cashier)',
      reference: ''
    });
  };

  const handleSubmitPayout = (e) => {
    if (e) e.preventDefault();
    const amt = parseFloat(payoutForm.amount);
    if (!amt || amt <= 0) {
      if (notify) notify('Please enter a valid payout amount', 'error');
      return;
    }
    if (!payoutForm.paidTo.trim()) {
      if (notify) notify('Please specify vendor or recipient name', 'error');
      return;
    }

    const nextId = 'py-' + (payouts.length + 1);
    const voucherNo = 'VCH-' + (100 + payouts.length + 1);
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const newPayout = {
      id: nextId,
      voucherNo,
      time: timeStr,
      amount: amt,
      paidTo: payoutForm.paidTo.trim(),
      category: payoutForm.category,
      authorizedBy: payoutForm.authorizedBy,
      notes: payoutForm.notes.trim() || 'Petty cash disbursement'
    };

    setPayouts(prev => [newPayout, ...prev]);
    if (notify) notify('Recorded payout of ₹' + amt.toLocaleString('en-IN') + ' to ' + payoutForm.paidTo, 'success');
    setIsRecordPayoutOpen(false);
    setPayoutForm({
      paidTo: '',
      amount: '',
      category: 'Kitchen Groceries',
      authorizedBy: 'Rajesh Sharma (Manager)',
      notes: ''
    });
  };

  const handleFinalizeShiftClose = () => {
    setIsShiftClosingOpen(false);
    setIsPrintSummaryOpen(true);
    if (notify) notify('Shift successfully closed & audited. Generating thermal slip.', 'success');
  };

  // =========================================================================
  // 100% MOUSE-FREE ERGONOMIC KEYBOARD LISTENER
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // Escape: Close open modals
      if (e.key === 'Escape') {
        if (isCashInOutOpen) { setIsCashInOutOpen(false); return; }
        if (isRecordPayoutOpen) { setIsRecordPayoutOpen(false); return; }
        if (isShiftClosingOpen) { setIsShiftClosingOpen(false); return; }
        if (isPrintSummaryOpen) { setIsPrintSummaryOpen(false); return; }
        if (selectedTxForReceipt) { setSelectedTxForReceipt(null); return; }
        if (searchQuery) { setSearchQuery(''); return; }
      }

      // F2: Cash In / Out
      if (e.key === 'F2') {
        e.preventDefault();
        setIsCashInOutOpen(true);
        return;
      }

      // F10: Record Payout
      if (e.key === 'F10') {
        e.preventDefault();
        setIsRecordPayoutOpen(true);
        return;
      }

      // F5: Print Shift Summary
      if (e.key === 'F5') {
        e.preventDefault();
        setIsPrintSummaryOpen(true);
        return;
      }

      // F12: Close Shift
      if (e.key === 'F12') {
        e.preventDefault();
        setIsShiftClosingOpen(true);
        return;
      }

      // Alt+R: Reset Denominations
      if (e.altKey && (e.key === 'r' || e.key === 'R' || e.code === 'KeyR')) {
        e.preventDefault();
        handleResetDenominations();
        return;
      }

      // Alt+A: All Filter
      if (e.altKey && (e.key === 'a' || e.key === 'A' || e.code === 'KeyA')) {
        e.preventDefault();
        setPaymentModeFilter('ALL');
        return;
      }

      // Alt+C: Cash Filter
      if (e.altKey && (e.key === 'c' || e.key === 'C' || e.code === 'KeyC')) {
        e.preventDefault();
        setPaymentModeFilter('CASH');
        return;
      }

      // Alt+U: UPI Filter
      if (e.altKey && (e.key === 'u' || e.key === 'U' || e.code === 'KeyU')) {
        e.preventDefault();
        setPaymentModeFilter('UPI');
        return;
      }

      // Alt+D: Card Filter
      if (e.altKey && (e.key === 'd' || e.key === 'D' || e.code === 'KeyD')) {
        e.preventDefault();
        setPaymentModeFilter('CARD');
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isCashInOutOpen,
    isRecordPayoutOpen,
    isShiftClosingOpen,
    isPrintSummaryOpen,
    selectedTxForReceipt,
    searchQuery,
    handleResetDenominations
  ]);

  const handleDenomKeyDown = (e, index) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextConfig = DENOMINATION_CONFIG[index + 1];
      if (nextConfig && denomRefs.current[nextConfig.key]) {
        denomRefs.current[nextConfig.key].focus();
        denomRefs.current[nextConfig.key].select();
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* =========================================================================
       * STEP 1: FIX HERO BAR BUTTON OVERLAP & REDUCE TEXT BLOAT (ZERO CLIPPING AT 1366x768)
       * ========================================================================= */}
      <header className="h-14 px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 z-10 select-none">
        {/* Left Section: Icon + Title + Live Status Pill + Compact Sub-Metadata */}
        <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Banknote className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
                Cash Register
              </span>
              <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>Active Shift</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 font-mono hidden sm:block">
              {shiftMeta.cashierName} • POS-01 • 07:00–15:00
            </div>
          </div>
        </div>

        {/* Right Action Buttons: Standardized to h-9, px-3, whitespace-nowrap, zero clipping */}
        <div className="flex items-center gap-2 shrink-0 select-none">
          {/* Cash In/Out (F2) */}
          <button
            type="button"
            data-testid="btn-cash-in-out"
            onClick={() => setIsCashInOutOpen(true)}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
            title="Cash In / Out Adjustment (F2)"
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Cash In/Out</span>
            <kbd className="bg-slate-800 text-slate-300 text-[10px] px-1 py-0.5 rounded font-mono shrink-0">F2</kbd>
          </button>

          {/* Add Payout (F10) */}
          <button
            type="button"
            data-testid="btn-add-payout"
            onClick={() => setIsRecordPayoutOpen(true)}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
            title="Record Petty Payout (F10)"
          >
            <Minus className="w-3.5 h-3.5 shrink-0" />
            <span>Add Payout</span>
            <kbd className="bg-amber-700 text-amber-200 text-[10px] px-1 py-0.5 rounded font-mono shrink-0">F10</kbd>
          </button>

          {/* Print Summary (F5) */}
          <button
            type="button"
            data-testid="btn-print-summary"
            onClick={() => setIsPrintSummaryOpen(true)}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
            title="Print Shift Summary (F5)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>Print Summary</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono border border-slate-200 shrink-0">F5</kbd>
          </button>

          {/* Close Shift (F12) */}
          <button
            type="button"
            data-testid="btn-close-shift"
            onClick={() => setIsShiftClosingOpen(true)}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
            title="Shift Handover & Register Close (F12)"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Close Shift</span>
            <kbd className="bg-indigo-700 text-indigo-200 text-[10px] px-1 py-0.5 rounded font-mono shrink-0">F12</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * STEP 2: CLEAN SINGLE-ROW FINANCIAL METRIC CARDS (ZERO TRUNCATION)
       * ========================================================================= */}
      <section className="shrink-0 px-4 my-2">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2.5">
          {/* Card 1: Opening Float */}
          <div className="h-14 bg-white rounded-xl px-3 py-1.5 border border-slate-200 shadow-2xs flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                Opening Float
              </div>
              <div className="text-base font-black text-slate-800 leading-tight">
                ₹{financialMetrics.openingFloat.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="text-[10px] font-medium text-slate-400 whitespace-nowrap shrink-0 ml-2">
              Starting Cash
            </span>
          </div>

          {/* Card 2: Cash Inward */}
          <div className="h-14 bg-emerald-50/60 rounded-xl px-3 py-1.5 border border-emerald-200 shadow-2xs flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 whitespace-nowrap">
                Cash Inward (+)
              </div>
              <div className="text-base font-black text-emerald-700 leading-tight">
                + ₹{financialMetrics.cashInward.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="text-[10px] font-medium text-emerald-700 whitespace-nowrap shrink-0 ml-2">
              Front Desk &amp; POS
            </span>
          </div>

          {/* Card 3: Petty Outflows */}
          <div className="h-14 bg-amber-50/70 border border-amber-300 rounded-xl px-3 py-1.5 shadow-2xs flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-900 whitespace-nowrap">
                Petty Payouts (-)
              </div>
              <div className="text-base font-black text-amber-900 leading-tight">
                - ₹{financialMetrics.pettyPayouts.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100/90 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ml-2">
              {payouts.length} Vouchers
            </span>
          </div>

          {/* Card 4: Expected Cash (Clean non-truncated: Expected Drawer) */}
          <div className="h-14 bg-indigo-50/60 rounded-xl px-3 py-1.5 border border-indigo-200 shadow-2xs flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-950 whitespace-nowrap">
                Expected Drawer
              </div>
              <div className="text-base font-black text-indigo-900 leading-tight">
                ₹{financialMetrics.expectedDrawerCash.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ml-2">
              Formula Match
            </span>
          </div>

          {/* Card 5: Total Shift Revenue (Clean non-truncated: Gross Revenue) */}
          <div className="h-14 bg-slate-900 text-white rounded-xl px-3 py-1.5 shadow-xs flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 whitespace-nowrap">
                Gross Revenue
              </div>
              <div className="text-base font-black text-white leading-tight">
                ₹{financialMetrics.grossRevenue.toLocaleString('en-IN')}
              </div>
            </div>
            <span className="text-[10px] font-medium text-slate-300 whitespace-nowrap shrink-0 ml-2">
              All Modes Total
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
       * STEP 3 & 4: 3-PANEL SEAMLESS RECONCILIATION WORKSPACE
       * ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {/* =====================================================================
         * 1. LEFT PANEL: PHYSICAL CURRENCY DENOMINATION COUNTER (w-72)
         * ===================================================================== */}
        <aside className="w-72 shrink-0 border-r border-slate-200 bg-white p-3 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-2.5">
            {/* Header with Alt+R Reset */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Denomination Balancing</span>
                <span className="text-[10px] text-slate-400">Physical banknote count</span>
              </div>
              <button
                type="button"
                data-testid="btn-reset-denominations"
                onClick={handleResetDenominations}
                title="Reset Counts (Alt+R)"
                className="text-[10px] font-bold text-slate-600 hover:text-rose-600 flex items-center gap-1 bg-slate-100 hover:bg-rose-50 px-2 py-1 rounded transition-all cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
                <kbd className="text-[9px] font-mono text-slate-400">Alt+R</kbd>
              </button>
            </div>

            {/* Denomination Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {DENOMINATION_CONFIG.map((d, index) => {
                const count = denominations[d.key] || 0;
                const subtotal = count * d.value;
                return (
                  <div key={d.key} className="flex items-center justify-between px-3 py-1.5 bg-white hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-xs text-slate-800 w-12">{d.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-mono">×</span>
                      <input
                        ref={el => (denomRefs.current[d.key] = el)}
                        type="number"
                        min="0"
                        value={count === 0 ? '' : count}
                        onChange={(e) => handleDenomChange(d.key, e.target.value)}
                        onKeyDown={(e) => handleDenomKeyDown(e, index)}
                        placeholder="0"
                        className="w-16 h-7 text-center font-mono font-bold bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-xs text-slate-900"
                      />
                    </div>
                    <span className="font-mono font-black text-slate-900 text-xs w-20 text-right">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Total Physical Count & Dynamic Variance Alert */}
          <div className="space-y-2 pt-3 border-t border-slate-200 mt-2">
            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Counted</span>
                <span className="text-base font-black text-slate-900">
                  ₹{totalPhysicalCounted.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">System Expected</span>
                <span className="text-xs font-mono font-bold text-slate-700">
                  ₹{financialMetrics.expectedDrawerCash.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Dynamic Cash Discrepancy (Variance Alert) */}
            {cashVariance === 0 ? (
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-xl p-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-xs block">Balanced: ₹0 Diff</span>
                  <span className="text-[10px] text-emerald-700">Physical drawer matches system ledger perfectly.</span>
                </div>
              </div>
            ) : cashVariance > 0 ? (
              <div className="bg-sky-50 text-sky-800 border border-sky-300 rounded-xl p-2.5 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-600 shrink-0" />
                <div>
                  <span className="font-bold text-xs block">Excess Cash: +₹{cashVariance.toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-sky-700">Surplus cash counted in drawer. Log explanation in notes.</span>
                </div>
              </div>
            ) : (
              <div className="bg-rose-50 text-rose-800 border border-rose-300 rounded-xl p-2.5 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <span className="font-bold text-xs block">Cash Shortage: -₹{Math.abs(cashVariance).toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-rose-700">Dispute required before manager sign-off.</span>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* =====================================================================
         * 2. CENTER PANEL: STREAMLINED TRANSACTIONS & PAGINATION (flex-1)
         * ===================================================================== */}
        <main className="flex-1 flex flex-col overflow-hidden bg-white border-r border-slate-200">
          {/* Filter & Search Toolbar (h-9 px-2) */}
          <div className="h-9 px-2 flex items-center justify-between gap-2 border-b border-slate-200 bg-white shrink-0">
            {/* Mode Filter Chips */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setPaymentModeFilter('ALL')}
                className={'px-2 py-0.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ' + (
                  paymentModeFilter === 'ALL'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                <span>All</span>
                <kbd className="text-[9px] font-mono opacity-70">Alt+A</kbd>
              </button>

              <button
                type="button"
                onClick={() => setPaymentModeFilter('CASH')}
                className={'px-2 py-0.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ' + (
                  paymentModeFilter === 'CASH'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                <span>Cash</span>
                <kbd className="text-[9px] font-mono opacity-70">Alt+C</kbd>
              </button>

              <button
                type="button"
                onClick={() => setPaymentModeFilter('UPI')}
                className={'px-2 py-0.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ' + (
                  paymentModeFilter === 'UPI'
                    ? 'bg-purple-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                <span>UPI</span>
                <kbd className="text-[9px] font-mono opacity-70">Alt+U</kbd>
              </button>

              <button
                type="button"
                onClick={() => setPaymentModeFilter('CARD')}
                className={'px-2 py-0.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ' + (
                  paymentModeFilter === 'CARD'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                <span>Card</span>
                <kbd className="text-[9px] font-mono opacity-70">Alt+D</kbd>
              </button>
            </div>

            {/* Search Input & Rows Selector */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Search Input */}
              <div className="relative w-48">
                <Search className="w-3.5 h-3.5 absolute left-2 top-2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Receipt, Guest, Room..."
                  className="w-48 h-7 text-xs bg-slate-50 border border-slate-200 rounded-lg pl-7 pr-6 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white text-slate-800 placeholder-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Rows Selector Dropdown */}
              <div className="flex items-center gap-1 text-xs text-slate-500 font-semibold">
                <span className="text-[11px] text-slate-400">Show:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="h-7 px-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-800 cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-900"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>
          </div>

          {/* Transaction Items: Crisp, High-Contrast Rows */}
          <div className="flex-1 overflow-y-auto bg-white divide-y divide-slate-100">
            {paginatedTransactions.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
                <div className="text-sm font-bold text-slate-600">No payment transactions match this filter</div>
                <div className="text-xs text-slate-400 mt-0.5">Try switching payment modes or clearing the search box</div>
              </div>
            ) : (
              paginatedTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-2 px-2.5 border-b border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={'px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ' + (modeStyle[tx.mode] || 'bg-slate-100 text-slate-700')}>
                      {tx.mode}
                    </span>
                    <span className="text-xs font-bold text-slate-800 truncate">{tx.guestName}</span>
                    <span className="text-[11px] text-slate-400 font-medium truncate">({tx.roomOrTable || tx.source})</span>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">{tx.receiptNo}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={'font-mono font-black text-xs ' + (tx.type === 'OUT' ? 'text-rose-600' : 'text-slate-900')}>
                      {tx.type === 'OUT' ? '- ' : '+ '}₹{Number(tx.amount).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedTxForReceipt(tx)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors"
                      title="Print Thermal Slip"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Bottom Pagination Controls */}
          <footer className="h-9 px-3 shrink-0 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 select-none">
            {/* Left: Telemetry */}
            <span className="text-[11px] font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{filteredTransactions.length === 0 ? 0 : startIndex + 1}–{endIndex}</span> of {filteredTransactions.length} transactions
            </span>

            {/* Center/Right: Quick Page Size Buttons & Navigation */}
            <div className="flex items-center gap-3">
              {/* Quick Rows Buttons: [ 10 ]  [ 20 ]  [ 50 ] */}
              <div className="flex items-center gap-1">
                {[10, 20, 50].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPageSize(size)}
                    className={'h-6 px-2 rounded text-[11px] font-bold transition-all ' + (
                      pageSize === size
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {/* Page Controls: < Prev  Page 1 of 3  Next > */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="h-6 px-2 rounded border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  &lt; Prev
                </button>
                <span className="text-[11px] font-bold text-slate-700 px-1">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="h-6 px-2 rounded border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Next &gt;
                </button>
              </div>
            </div>
          </footer>
        </main>

        {/* =====================================================================
         * 3. RIGHT PANEL: PETTY PAYOUTS LOG (w-80)
         * ===================================================================== */}
        <aside className="w-80 shrink-0 bg-white p-3 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3">
            {/* Header: Petty Payouts + Total - ₹4,200 badge */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Petty Payouts</span>
                <span className="text-[10px] text-slate-400">Direct drawer disbursements</span>
              </div>
              <span className="font-mono text-xs font-black text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                - ₹{financialMetrics.pettyPayouts.toLocaleString('en-IN')}
              </span>
            </div>

            {/* List Items: Vendor Name, Reason, Time, Amount */}
            <div className="space-y-2">
              {payouts.map(p => (
                <div key={p.id} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 space-y-1 transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 truncate">{p.paidTo}</span>
                    <span className="font-mono font-bold text-xs text-rose-700 shrink-0">
                      - ₹{Number(p.amount).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 truncate">{p.notes || p.category}</p>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[10px] text-slate-400 font-mono">
                    <span>{p.time}</span>
                    <span className="text-slate-500">{p.voucherNo}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Action: Single neat full-width button */}
          <div className="pt-3 border-t border-slate-200 mt-2">
            <button
              type="button"
              onClick={() => setIsRecordPayoutOpen(true)}
              className="w-full h-8 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center justify-between transition-all"
            >
              <span className="flex items-center gap-1.5">
                <Minus className="w-3.5 h-3.5" />
                <span>+ Record Payout</span>
              </span>
              <kbd className="bg-amber-700 text-amber-200 text-[10px] px-1 py-0.2 rounded font-mono">F10</kbd>
            </button>
          </div>
        </aside>
      </div>

      {/* =========================================================================
       * STEP 4: SHIFT HANDOVER & CLOSING MODAL (F12)
       * ========================================================================= */}
      {isShiftClosingOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-indigo-400" />
                <span className="font-bold text-sm">Shift Handover &amp; Register Close</span>
              </div>
              <button
                type="button"
                onClick={() => setIsShiftClosingOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-5 space-y-4 text-xs">
              {/* Telemetry Summary Card */}
              <div className="grid grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">SYSTEM EXPECTED:</span>
                  <span className="text-sm font-black text-slate-900">
                    ₹{financialMetrics.expectedDrawerCash.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">PHYSICAL COUNTED:</span>
                  <span className="text-sm font-black text-slate-900">
                    ₹{totalPhysicalCounted.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold">CASH VARIANCE:</span>
                  <span className={'text-sm font-black ' + (
                    cashVariance === 0 ? 'text-emerald-700' : cashVariance > 0 ? 'text-sky-700' : 'text-rose-700'
                  )}>
                    {cashVariance >= 0 ? '+₹' + cashVariance.toLocaleString('en-IN') : '-₹' + Math.abs(cashVariance).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Handover Checklist */}
              <div className="space-y-2 bg-white border border-slate-200 rounded-xl p-3">
                <span className="font-bold text-slate-800 block text-xs">Closing Handover Checklist</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={handoverForm.cashFloatHanded}
                    onChange={(e) => setHandoverForm(prev => ({ ...prev, cashFloatHanded: e.target.checked }))}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span className="text-slate-700">Physical Cash Float handed over to Next Cashier (<strong>{handoverForm.nextCashier}</strong>)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={handoverForm.upiSettled}
                    onChange={(e) => setHandoverForm(prev => ({ ...prev, upiSettled: e.target.checked }))}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span className="text-slate-700">UPI soundbox &amp; QR merchant portal settlement confirmed (<strong>₹{financialMetrics.upiTotal.toLocaleString('en-IN')}</strong>)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={handoverForm.cardEdcSettled}
                    onChange={(e) => setHandoverForm(prev => ({ ...prev, cardEdcSettled: e.target.checked }))}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span className="text-slate-700">Credit Card POS EDC machine batch settlement completed (<strong>₹{financialMetrics.cardTotal.toLocaleString('en-IN')}</strong>)</span>
                </label>
              </div>

              {/* Handover Remarks */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Handover Remarks / Notes</label>
                <textarea
                  value={handoverForm.notes}
                  onChange={(e) => setHandoverForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs focus:ring-1 focus:ring-slate-900"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsShiftClosingOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleFinalizeShiftClose}
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Finalize &amp; Print Shift Report (Enter)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * CASH IN / OUT MODAL (F2)
       * ========================================================================= */}
      {isCashInOutOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <span className="font-bold text-sm">Cash In / Cash Out (Drawer Adjustment)</span>
              <button type="button" onClick={() => setIsCashInOutOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleSubmitCashInOut} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setCashInOutForm(prev => ({ ...prev, type: 'IN' }))}
                  className={'py-1.5 rounded-md text-xs font-bold transition-all ' + (
                    cashInOutForm.type === 'IN' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  + Cash In (Deposit)
                </button>
                <button
                  type="button"
                  onClick={() => setCashInOutForm(prev => ({ ...prev, type: 'OUT' }))}
                  className={'py-1.5 rounded-md text-xs font-bold transition-all ' + (
                    cashInOutForm.type === 'OUT' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  - Cash Out (Safe Drop)
                </button>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Amount (₹) *</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={cashInOutForm.amount}
                  onChange={(e) => setCashInOutForm(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="e.g. 5000"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Reason / Category</label>
                <select
                  value={cashInOutForm.reason}
                  onChange={(e) => setCashInOutForm(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                >
                  <option value="Change from Safe">Change from Safe</option>
                  <option value="Mid-Shift Safe Drop">Mid-Shift Safe Drop</option>
                  <option value="Opening Float Top-up">Opening Float Top-up</option>
                  <option value="Manager Emergency Cash Injection">Manager Emergency Cash Injection</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Authorized By</label>
                <input
                  type="text"
                  value={cashInOutForm.authorizedBy}
                  onChange={(e) => setCashInOutForm(prev => ({ ...prev, authorizedBy: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCashInOutOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs"
                >
                  Confirm Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * RECORD PAYOUT MODAL (F10)
       * ========================================================================= */}
      {isRecordPayoutOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <span className="font-bold text-sm">Record Petty Cash Payout</span>
              <button type="button" onClick={() => setIsRecordPayoutOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleSubmitPayout} className="p-5 space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Paid To / Recipient *</label>
                <input
                  type="text"
                  value={payoutForm.paidTo}
                  onChange={(e) => setPayoutForm(prev => ({ ...prev, paidTo: e.target.value }))}
                  placeholder="e.g. Sanchi Dairy Supply, Plumber Repair"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  autoFocus
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Amount (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={payoutForm.amount}
                    onChange={(e) => setPayoutForm(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="e.g. 1500"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category *</label>
                  <select
                    value={payoutForm.category}
                    onChange={(e) => setPayoutForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="Kitchen Groceries">Kitchen Groceries</option>
                    <option value="Maintenance & Repairs">Maintenance &amp; Repairs</option>
                    <option value="Housekeeping Supplies">Housekeeping Supplies</option>
                    <option value="Office Petty Cash">Office Petty Cash</option>
                    <option value="Staff Food / Welfare">Staff Food / Welfare</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Authorized By</label>
                <input
                  type="text"
                  value={payoutForm.authorizedBy}
                  onChange={(e) => setPayoutForm(prev => ({ ...prev, authorizedBy: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Expense Notes / Purpose</label>
                <textarea
                  value={payoutForm.notes}
                  onChange={(e) => setPayoutForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Record invoice or delivery receipt details..."
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRecordPayoutOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs"
                >
                  Record Disbursement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 5: THERMAL RECEIPT PRINT ENGINE (80mm Shift Summary Print Modal)
       * ========================================================================= */}
      {isPrintSummaryOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-[85mm] rounded-2xl shadow-2xl border border-slate-300 p-5 space-y-3 font-mono text-[11px] leading-tight">
            {/* Slip Header */}
            <div className="text-center border-b border-dashed border-slate-400 pb-2.5">
              <h2 className="font-black text-sm text-slate-900">{shiftMeta.hotelName}</h2>
              <div className="text-[10px] text-slate-600">GSTIN: {shiftMeta.gstin}</div>
              <div className="font-bold text-slate-800 mt-1">*** SHIFT HANDOVER REPORT ***</div>
            </div>

            {/* Shift Metadata */}
            <div className="space-y-0.5 text-[10px] border-b border-dashed border-slate-400 pb-2">
              <div className="flex justify-between">
                <span>TERMINAL:</span>
                <span className="font-bold">{shiftMeta.terminalId}</span>
              </div>
              <div className="flex justify-between">
                <span>CASHIER:</span>
                <span className="font-bold">{shiftMeta.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span>DATE:</span>
                <span>{shiftMeta.shiftDate}</span>
              </div>
              <div className="flex justify-between">
                <span>SHIFT:</span>
                <span>{shiftMeta.shiftName}</span>
              </div>
            </div>

            {/* Collections by Payment Mode */}
            <div className="space-y-1 border-b border-dashed border-slate-400 pb-2">
              <div className="font-bold text-[10px] uppercase">COLLECTIONS BY MODE:</div>
              <div className="flex justify-between">
                <span>Cash Inward:</span>
                <span className="font-bold">₹{financialMetrics.cashInward.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>UPI Merchant:</span>
                <span className="font-bold">₹{financialMetrics.upiTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Cards EDC:</span>
                <span className="font-bold">₹{financialMetrics.cardTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Corporate Bank:</span>
                <span className="font-bold">₹{financialMetrics.bankTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-dotted border-slate-300 pt-1 font-bold">
                <span>GROSS REVENUE:</span>
                <span>₹{financialMetrics.grossRevenue.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Cash Drawer Balancing Formula */}
            <div className="space-y-1 border-b border-dashed border-slate-400 pb-2 text-[10px]">
              <div className="font-bold uppercase">CASH DRAWER RECONCILIATION:</div>
              <div className="flex justify-between">
                <span>(+) Opening Float:</span>
                <span>₹{financialMetrics.openingFloat.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>(+) Cash Inward:</span>
                <span>₹{financialMetrics.cashInward.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>(-) Petty Payouts:</span>
                <span>₹{financialMetrics.pettyPayouts.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-dotted border-slate-300 pt-1">
                <span>(=) EXPECTED CASH:</span>
                <span>₹{financialMetrics.expectedDrawerCash.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>PHYSICAL COUNTED:</span>
                <span>₹{totalPhysicalCounted.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 border-t border-slate-400 pt-1">
                <span>VARIANCE / DIFF:</span>
                <span>{cashVariance >= 0 ? '+₹' + cashVariance : '-₹' + Math.abs(cashVariance)} {cashVariance === 0 ? '(BALANCED)' : '(DISCREPANCY)'}</span>
              </div>
            </div>

            {/* Denomination Breakdown */}
            <div className="space-y-0.5 border-b border-dashed border-slate-400 pb-2 text-[9px]">
              <div className="font-bold uppercase text-[10px]">DENOMINATIONS:</div>
              {DENOMINATION_CONFIG.map(d => {
                const count = denominations[d.key] || 0;
                if (count === 0) return null;
                return (
                  <div key={d.key} className="flex justify-between">
                    <span>{d.label} × {count}</span>
                    <span>= ₹{(count * d.value).toLocaleString('en-IN')}</span>
                  </div>
                );
              })}
            </div>

            {/* Sign-off Lines */}
            <div className="pt-3 pb-1 grid grid-cols-2 gap-3 text-[9px] text-center">
              <div>
                <div className="border-b border-slate-400 h-6 mb-1" />
                <span>Cashier Signature</span>
              </div>
              <div>
                <div className="border-b border-slate-400 h-6 mb-1" />
                <span>Auditor / Manager</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsPrintSummaryOpen(false)}
                className="h-7 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-7 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Thermal Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * INDIVIDUAL 80mm TRANSACTION RECEIPT MODAL
       * ========================================================================= */}
      {selectedTxForReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-[80mm] rounded-2xl shadow-2xl border border-slate-300 p-5 space-y-3 font-mono text-[11px] leading-tight">
            <div className="text-center border-b border-dashed border-slate-400 pb-2">
              <h2 className="font-black text-sm text-slate-900">{shiftMeta.hotelName}</h2>
              <div className="text-[10px] text-slate-600">PAYMENT RECEIPT</div>
              <div className="font-bold text-slate-800 mt-1">{selectedTxForReceipt.receiptNo}</div>
            </div>

            <div className="space-y-1 text-[10px]">
              <div className="flex justify-between">
                <span>TIME:</span>
                <span>{selectedTxForReceipt.time}</span>
              </div>
              <div className="flex justify-between">
                <span>GUEST:</span>
                <span className="font-bold">{selectedTxForReceipt.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span>ROOM / TABLE:</span>
                <span>{selectedTxForReceipt.roomOrTable || selectedTxForReceipt.source}</span>
              </div>
              <div className="flex justify-between">
                <span>PAYMENT MODE:</span>
                <span className="font-bold">{selectedTxForReceipt.mode}</span>
              </div>
            </div>

            <div className="border-t border-b border-dashed border-slate-400 py-2 flex justify-between text-xs font-black">
              <span>AMOUNT PAID:</span>
              <span>₹{Number(selectedTxForReceipt.amount).toLocaleString('en-IN')}</span>
            </div>

            <div className="text-[9px] text-slate-500 text-center pt-1">
              Thank you for choosing {shiftMeta.hotelName}. Have a pleasant stay!
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedTxForReceipt(null)}
                className="h-7 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-7 px-3 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
              >
                <Printer className="w-3 h-3" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * PRINTABLE CASH REGISTER & SHIFT RECONCILIATION AUDIT SHEET
       * Rendered strictly inside #printable-cash-register for print preview
       * ========================================================================= */}
      <div id="printable-cash-register" className="hidden">
        {/* Print Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-950 uppercase">
                {shiftMeta.hotelName}
              </h1>
              <p className="text-xs font-semibold text-slate-700">
                Front Desk Cash Register &amp; Shift Reconciliation Audit Report
              </p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                Station Road, Chhindwara, MP • GSTIN: {shiftMeta.gstin}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block border border-slate-800 px-2.5 py-1 text-xs font-mono font-black uppercase tracking-wider">
                Terminal: {shiftMeta.terminalId}
              </span>
              <p className="text-[10px] text-slate-600 font-mono mt-1">
                Printed: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-5 gap-2 border border-slate-300 p-2.5 rounded mb-4 text-center text-xs font-mono">
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-slate-500 block uppercase">Opening Float</span>
            <strong className="text-sm font-bold text-slate-900">₹{financialMetrics.openingFloat.toLocaleString('en-IN')}</strong>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-emerald-600 block uppercase font-bold">Cash Inward (+)</span>
            <strong className="text-sm font-bold text-emerald-700">+₹{financialMetrics.cashInward.toLocaleString('en-IN')}</strong>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-amber-600 block uppercase font-bold">Petty Payouts (-)</span>
            <strong className="text-sm font-bold text-amber-700">-₹{financialMetrics.pettyPayouts.toLocaleString('en-IN')}</strong>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-indigo-600 block uppercase font-bold">Expected Drawer</span>
            <strong className="text-sm font-bold text-indigo-700">₹{financialMetrics.expectedDrawerCash.toLocaleString('en-IN')}</strong>
          </div>
          <div>
            <span className="text-[10px] text-slate-700 block uppercase font-bold">Gross Revenue</span>
            <strong className="text-sm font-bold text-slate-900">₹{financialMetrics.grossRevenue.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        {/* Reconciliation & Denominations Breakdown */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
          {/* Mode Breakdown */}
          <div className="border border-slate-300 p-3 rounded">
            <h3 className="font-bold text-slate-800 uppercase text-[10px] border-b pb-1 mb-2">Revenue by Payment Mode</h3>
            <div className="space-y-1 font-mono text-[11px]">
              <div className="flex justify-between"><span>Cash Collected:</span><strong>₹{financialMetrics.cashInward.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>UPI Merchant:</span><strong>₹{financialMetrics.upiTotal.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Credit/Debit Card:</span><strong>₹{financialMetrics.cardTotal.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>Corporate Bank:</span><strong>₹{financialMetrics.bankTotal.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between border-t pt-1 font-bold"><span>Total Gross Revenue:</span><strong>₹{financialMetrics.grossRevenue.toLocaleString('en-IN')}</strong></div>
            </div>
          </div>

          {/* Physical Denominations */}
          <div className="border border-slate-300 p-3 rounded">
            <h3 className="font-bold text-slate-800 uppercase text-[10px] border-b pb-1 mb-2">Physical Cash Count &amp; Variance</h3>
            <div className="space-y-1 font-mono text-[11px]">
              <div className="flex justify-between"><span>Physical Drawer Count:</span><strong>₹{totalPhysicalCounted.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between"><span>System Expected Cash:</span><strong>₹{financialMetrics.expectedDrawerCash.toLocaleString('en-IN')}</strong></div>
              <div className="flex justify-between border-t pt-1 font-bold">
                <span>Variance (Diff):</span>
                <strong className={cashVariance === 0 ? 'text-emerald-700' : 'text-rose-700'}>
                  {cashVariance >= 0 ? '+₹' + cashVariance : '-₹' + Math.abs(cashVariance)} ({cashVariance === 0 ? 'BALANCED' : 'VARIANCE'})
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="pt-6 border-t-2 border-slate-800 grid grid-cols-3 gap-6 text-[10px] text-slate-600">
          <div>
            <div className="border-b border-slate-400 h-8 mb-1.5" />
            <p className="font-bold text-slate-900 uppercase">Cashier ({shiftMeta.cashierName})</p>
            <p>Physical Till Count Sign-off</p>
          </div>
          <div>
            <div className="border-b border-slate-400 h-8 mb-1.5" />
            <p className="font-bold text-slate-900 uppercase">Front Office Manager</p>
            <p>Verification &amp; Audit Approval</p>
          </div>
          <div>
            <div className="border-b border-slate-400 h-8 mb-1.5" />
            <p className="font-bold text-slate-900 uppercase">Next Shift Cashier</p>
            <p>Handover &amp; Float Acceptance</p>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * STEP 6: BOTTOM HOTKEY TELEMETRY BAR
       * ========================================================================= */}
      <footer className="h-7 shrink-0 bg-slate-900 text-slate-300 px-4 flex items-center justify-between text-[11px] font-mono z-10 border-t border-slate-800 select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F2</kbd> Cash In/Out
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F10</kbd> Add Payout
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F5</kbd> Print Summary
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F12</kbd> Close Shift
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+R</kbd> Reset Counts
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+A/C/U/D</kbd> Mode Filters
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span>Register Till Reconciled</span>
          <span className="text-emerald-400">● POS-01</span>
        </div>
      </footer>
    </div>
  );
}
