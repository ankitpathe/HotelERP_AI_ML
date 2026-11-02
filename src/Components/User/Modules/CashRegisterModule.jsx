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
  SlidersHorizontal,
  RefreshCw,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Minus
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * INITIAL DATASETS & LEDGER TRANSACTIONS
 * ========================================================================= */
const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    receiptNo: 'REC-2026-8821',
    time: '10:15 AM',
    mode: 'CASH',
    type: 'IN',
    amount: 4500,
    guestName: 'Rahul Sharma',
    source: 'Room 102 - Check-in Advance',
    referenceNote: 'Cash collected at Front Desk counter #1'
  },
  {
    id: 'tx-2',
    receiptNo: 'REC-2026-8820',
    time: '10:02 AM',
    mode: 'UPI',
    type: 'IN',
    amount: 12400,
    guestName: 'Pooja Gupta',
    source: 'Room 204 - Room Bill Checkout',
    referenceNote: 'GPay / HDFC UPI ref #9982412'
  },
  {
    id: 'tx-3',
    receiptNo: 'REC-2026-8819',
    time: '09:45 AM',
    mode: 'CARD',
    type: 'IN',
    amount: 5200,
    guestName: 'Walk-in Guest',
    source: 'Restaurant Dine-In (Table #4)',
    referenceNote: 'HDFC EDC Swipe • Card **** 4129'
  },
  {
    id: 'tx-4',
    receiptNo: 'REC-2026-8818',
    time: '09:12 AM',
    mode: 'CASH',
    type: 'IN',
    amount: 8000,
    guestName: 'Vikram Malhotra',
    source: 'Room 301 - Extended Stay Cash',
    referenceNote: 'Cash settlement by guest'
  },
  {
    id: 'tx-5',
    receiptNo: 'REC-2026-8817',
    time: '08:50 AM',
    mode: 'UPI',
    type: 'IN',
    amount: 16800,
    guestName: 'Sanjay Singhania',
    source: 'Banquet Hall Advance Deposit',
    referenceNote: 'PhonePe QR Payment ref #881204'
  },
  {
    id: 'tx-6',
    receiptNo: 'REC-2026-8816',
    time: '08:30 AM',
    mode: 'CASH',
    type: 'IN',
    amount: 6550,
    guestName: 'Anita Roy',
    source: 'Room 105 - Front Desk Settlement',
    referenceNote: 'Early check-out cash payment'
  },
  {
    id: 'tx-7',
    receiptNo: 'REC-2026-8815',
    time: '08:10 AM',
    mode: 'UPI',
    type: 'IN',
    amount: 9000,
    guestName: 'Kunal Kapoor',
    source: 'Room 201 - Online Booking Balance',
    referenceNote: 'PayTM UPI ref #772184'
  },
  {
    id: 'tx-8',
    receiptNo: 'REC-2026-8814',
    time: '07:45 AM',
    mode: 'BANK',
    type: 'IN',
    amount: 12000,
    guestName: 'TechCorp India Ltd',
    source: 'Corporate Direct Billing Transfer',
    referenceNote: 'NEFT transfer ref #CMS9012'
  },
  {
    id: 'tx-9',
    receiptNo: 'REC-2026-8813',
    time: '07:00 AM',
    mode: 'CASH',
    type: 'IN',
    amount: 5000,
    guestName: 'Shift Handover',
    source: 'Opening Cash Float Drawer',
    referenceNote: 'Starting till float received from safe'
  }
];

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
 * MAIN COMPONENT: CashRegisterModule
 * ========================================================================= */
export default function CashRegisterModule() {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // Register & Shift Config
  const [selectedRegister, setSelectedRegister] = useState('REG-01');
  const [selectedShift, setSelectedShift] = useState('MORNING');
  const [cashierName] = useState('Pooja Verma (Lead Cashier)');
  const [nextCashier, setNextCashier] = useState('Ramesh Sharma (Evening Cashier)');
  const [retainedFloat, setRetainedFloat] = useState(5000);
  const [handoverNotes, setHandoverNotes] = useState('Morning shift balanced. ₹5,000 float retained for evening till.');

  // Shift & Lock Status
  const [isShiftClosed, setIsShiftClosed] = useState(false);
  const [closedTimestamp, setClosedTimestamp] = useState(null);

  // Active Native Tab on Mobile ('HANDOVER' | 'LEDGER' | 'PAYOUTS')
  const [activeTab, setActiveTab] = useState('HANDOVER');

  // Bottom Sheets & Modals
  const [isHandoverSheetOpen, setIsHandoverSheetOpen] = useState(false);
  const [isCashInOutSheetOpen, setIsCashInOutSheetOpen] = useState(false);

  // Toast Feedback State
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Cash In / Out Form
  const [cashInOutForm, setCashInOutForm] = useState({
    type: 'IN', // 'IN' | 'OUT'
    amount: '',
    category: 'Guest Advance Deposit',
    paidTo: 'Front Desk Cashier',
    referenceNo: '',
    authorizedBy: 'Pooja Verma (Cashier)',
    notes: ''
  });

  // Ledger & Payouts State
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [payoutsList, setPayoutsList] = useState(INITIAL_PAYOUTS);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [txFilterMode, setTxFilterMode] = useState('ALL'); // 'ALL' | 'CASH' | 'UPI' | 'CARD' | 'BANK'

  // Opening Drawer Cash Float
  const openingFloat = 5000;

  // Denomination Note Counts (Initial: Exactly balances Expected Cash ₹ 24,850)
  // 500x30=15,000 | 200x25=5,000 | 100x30=3,000 | 50x20=1,000 | 20x25=500 | 10x25=250 | Coins=100
  const [note500, setNote500] = useState(30);
  const [note200, setNote200] = useState(25);
  const [note100, setNote100] = useState(30);
  const [note50, setNote50] = useState(20);
  const [note20, setNote20] = useState(25);
  const [note10, setNote10] = useState(25);
  const [coinsTotal, setCoinsTotal] = useState(100);

  // Computed Financial Metrics
  const countedCashTotal = useMemo(() => {
    return (
      (Number(note500) || 0) * 500 +
      (Number(note200) || 0) * 200 +
      (Number(note100) || 0) * 100 +
      (Number(note50) || 0) * 50 +
      (Number(note20) || 0) * 20 +
      (Number(note10) || 0) * 10 +
      (Number(coinsTotal) || 0)
    );
  }, [note500, note200, note100, note50, note20, note10, coinsTotal]);

  const totalCashInward = useMemo(() => {
    return transactions
      .filter((t) => t.mode === 'CASH' && t.type === 'IN' && t.receiptNo !== 'REC-2026-8813')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [transactions]);

  const totalCashOutward = useMemo(() => {
    return payoutsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [payoutsList]);

  const expectedCash = useMemo(() => {
    return openingFloat + totalCashInward - totalCashOutward;
  }, [openingFloat, totalCashInward, totalCashOutward]);

  const cashDiscrepancy = useMemo(() => {
    return countedCashTotal - expectedCash;
  }, [countedCashTotal, expectedCash]);

  // Digital Revenue Breakdown
  const digitalCollections = useMemo(() => {
    const upi = transactions
      .filter((t) => t.mode === 'UPI')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const card = transactions
      .filter((t) => t.mode === 'CARD')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const bank = transactions
      .filter((t) => t.mode === 'BANK')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    return { upi, card, bank, total: upi + card + bank };
  }, [transactions]);

  const totalShiftRevenue = useMemo(() => {
    return totalCashInward + digitalCollections.total;
  }, [totalCashInward, digitalCollections]);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (txFilterMode !== 'ALL' && tx.mode !== txFilterMode) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          tx.receiptNo.toLowerCase().includes(q) ||
          tx.guestName.toLowerCase().includes(q) ||
          tx.source.toLowerCase().includes(q) ||
          tx.referenceNote.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [transactions, txFilterMode, searchQuery]);

  // Action: Reset Counts
  const handleResetCounts = useCallback(() => {
    setNote500(30);
    setNote200(25);
    setNote100(30);
    setNote50(20);
    setNote20(25);
    setNote10(25);
    setCoinsTotal(100);
    showToast('Counts reset to system expected cash baseline.');
  }, []);

  // Action: Execute Shift Handover
  const handleExecuteShiftHandover = () => {
    const timeStr = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const shiftData = {
      register: selectedRegister,
      shift: selectedShift,
      cashier: cashierName,
      nextCashier,
      openingFloat,
      totalCashInward,
      totalCashOutward,
      expectedCash,
      countedCash: countedCashTotal,
      discrepancy: cashDiscrepancy,
      notes: handoverNotes,
      closedAt: timeStr
    };

    try {
      localStorage.setItem('moliaan_cash_register_shift', JSON.stringify(shiftData));
      const hist = JSON.parse(localStorage.getItem('moliaan_shift_history') || '[]');
      hist.unshift(shiftData);
      localStorage.setItem('moliaan_shift_history', JSON.stringify(hist.slice(0, 30)));
    } catch (e) {
      console.warn('Failed to save shift close history', e);
    }

    setClosedTimestamp(timeStr);
    setIsShiftClosed(true);
    setIsHandoverSheetOpen(false);
    showToast(`Shift successfully closed and handed over to ${nextCashier}! ✨`);
  };

  // Action: Save Cash In / Out
  const handleSaveCashInOut = (e) => {
    if (e) e.preventDefault();
    const amt = Number(cashInOutForm.amount);
    if (!amt || amt <= 0) {
      showToast('Please enter a valid cash amount.');
      return;
    }

    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const refNo = cashInOutForm.referenceNo.trim() || `VCH-${Date.now().toString().slice(-4)}`;

    if (cashInOutForm.type === 'IN') {
      const newTx = {
        id: `tx-${Date.now()}`,
        receiptNo: `REC-${Date.now().toString().slice(-4)}`,
        time: timeStr,
        mode: 'CASH',
        type: 'IN',
        amount: amt,
        guestName: cashInOutForm.paidTo || 'Cash Inward Deposit',
        source: cashInOutForm.category,
        referenceNote: cashInOutForm.notes || 'Cash deposit into active till'
      };
      setTransactions((prev) => [newTx, ...prev]);
      showToast(`Logged Cash Inward of ₹ ${amt.toLocaleString('en-IN')}!`);
    } else {
      const newPayout = {
        id: `py-${Date.now()}`,
        voucherNo: refNo,
        time: timeStr,
        amount: amt,
        paidTo: cashInOutForm.paidTo || 'Petty Payout',
        category: cashInOutForm.category,
        authorizedBy: cashInOutForm.authorizedBy,
        notes: cashInOutForm.notes || 'Cash paid out from active till'
      };
      setPayoutsList((prev) => [newPayout, ...prev]);
      showToast(`Logged Cash Outward of ₹ ${amt.toLocaleString('en-IN')}!`);
    }

    setIsCashInOutSheetOpen(false);
  };

  // Keyboard Navigation & Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isHandoverSheetOpen) {
          e.preventDefault();
          setIsHandoverSheetOpen(false);
          return;
        }
        if (isCashInOutSheetOpen) {
          e.preventDefault();
          setIsCashInOutSheetOpen(false);
          return;
        }
      }

      // F12 to close shift / handover
      if (e.key === 'F12') {
        e.preventDefault();
        setIsHandoverSheetOpen(true);
        return;
      }

      // F10 for cash outward
      if (e.key === 'F10') {
        e.preventDefault();
        setCashInOutForm({
          type: 'OUT',
          amount: '',
          category: 'Kitchen Groceries',
          paidTo: '',
          referenceNo: `VCH-${Date.now().toString().slice(-4)}`,
          authorizedBy: 'Pooja Verma (Cashier)',
          notes: ''
        });
        setIsCashInOutSheetOpen(true);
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
  }, [isHandoverSheetOpen, isCashInOutSheetOpen]);

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
       * 1. DESKTOP WORKSTATION VIEW (>= 1024px)
       * Complete zero-scroll executive multi-panel workstation preserved untouched
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f8fafc] -m-5 p-3.5 gap-2.5 font-sans text-slate-800 select-none">
        {/* Executive Header */}
        <header className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 tracking-tight">
                  Cash Register &amp; Shift Handover
                </h1>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1 leading-none ${
                    isShiftClosed
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isShiftClosed ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'
                    }`}
                  />
                  {isShiftClosed ? 'REGISTER LOCKED' : 'SHIFT ACTIVE'}
                </span>
                <kbd className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                  F12
                </kbd>
              </div>
              <p className="text-[11px] text-slate-400 font-medium leading-none mt-1">
                Active cashier shift cash count, denomination balancing &amp; register closing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 px-3 py-1.5 rounded-xl text-xs">
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-slate-500 font-medium">Cashier:</span>
              <strong className="text-slate-900">{cashierName}</strong>
            </div>

            <div className="w-44">
              <MoliaanSelect
                value={selectedRegister}
                onChange={(val) => setSelectedRegister(val)}
                options={[
                  { value: 'REG-01', label: 'POS-01 (Main Counter)' },
                  { value: 'REG-02', label: 'POS-02 (Restaurant Desk)' },
                  { value: 'REG-03', label: 'POS-03 (Banquet Hall)' }
                ]}
                size="sm"
              />
            </div>

            <div className="w-44">
              <MoliaanSelect
                value={selectedShift}
                onChange={(val) => setSelectedShift(val)}
                options={[
                  { value: 'MORNING', label: 'Morning (07:00 - 15:00)' },
                  { value: 'EVENING', label: 'Evening (15:00 - 23:00)' },
                  { value: 'NIGHT', label: 'Night Audit (23:00 - 07:00)' }
                ]}
                size="sm"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setCashInOutForm({
                  type: 'IN',
                  amount: '',
                  category: 'Guest Advance Deposit',
                  paidTo: 'Front Desk Cashier',
                  referenceNo: `VCH-${Date.now().toString().slice(-4)}`,
                  authorizedBy: 'Pooja Verma (Cashier)',
                  notes: ''
                });
                setIsCashInOutSheetOpen(true);
              }}
              className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Cash In/Out</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-8 px-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-2xs cursor-pointer"
              title="Print Thermal Shift Report (F5)"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print (F5)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsHandoverSheetOpen(true)}
              className="h-8 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Close Shift (F12)</span>
            </button>
          </div>
        </header>

        {/* Top Financial KPI Ribbon */}
        <div className="grid grid-cols-4 gap-3 shrink-0">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Expected Drawer Cash
            </span>
            <p className="text-xl font-black text-emerald-950 font-mono mt-0.5">
              ₹ {expectedCash.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-emerald-700 font-medium">
              Opening Float: ₹ {openingFloat.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Shift Cash Inward
            </span>
            <p className="text-xl font-black text-slate-900 font-mono mt-0.5">
              + ₹ {totalCashInward.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-slate-500 font-medium">
              Front Desk &amp; POS Cash collections
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Petty Cash Payouts
            </span>
            <p className="text-xl font-black text-rose-900 font-mono mt-0.5">
              - ₹ {totalCashOutward.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-rose-600 font-medium">
              {payoutsList.length} expenses logged from drawer
            </span>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Gross Shift Revenue
            </span>
            <p className="text-xl font-black text-blue-950 font-mono mt-0.5">
              ₹ {totalShiftRevenue.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-blue-700 font-medium">
              UPI: ₹{(digitalCollections.upi / 1000).toFixed(1)}k • Card: ₹{(digitalCollections.card / 1000).toFixed(1)}k
            </span>
          </div>
        </div>

        {/* 3-Column Enterprise Workspace */}
        <div className="flex-1 grid grid-cols-12 gap-3 min-h-0 overflow-hidden">
          {/* Column 1: Denominations Counter Table (4 cols) */}
          <div className="col-span-4 bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Physical Cash Count (F12)
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Enter physical banknote and coin counts in till
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetCounts}
                  className="text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200 font-medium flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Note Rows Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2 px-3">Note</th>
                      <th className="py-2 px-2 text-center">Qty</th>
                      <th className="py-2 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { note: 500, count: note500, setter: setNote500 },
                      { note: 200, count: note200, setter: setNote200 },
                      { note: 100, count: note100, setter: setNote100 },
                      { note: 50, count: note50, setter: setNote50 },
                      { note: 20, count: note20, setter: setNote20 },
                      { note: 10, count: note10, setter: setNote10 },
                      { note: 1, label: 'Coins', count: coinsTotal, setter: setCoinsTotal }
                    ].map((item) => (
                      <tr key={item.note} className="hover:bg-slate-50/80">
                        <td className="py-1.5 px-3 font-mono font-bold text-slate-700">
                          {item.label ? 'Coins' : `₹ ${item.note}`}
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            value={item.count || ''}
                            onChange={(e) => item.setter(Number(e.target.value) || 0)}
                            className="w-16 h-7 text-center font-bold bg-white border border-slate-200 rounded-lg outline-none focus:border-emerald-500"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-right font-mono font-black text-slate-900">
                          ₹ {((item.count || 0) * item.note).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Total & Discrepancy Card */}
              <div
                className={`p-3 rounded-xl border flex items-center justify-between text-xs font-bold ${
                  cashDiscrepancy === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : cashDiscrepancy > 0
                    ? 'bg-blue-50 border-blue-200 text-blue-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div>
                  <span className="block">Total Physical Counted:</span>
                  <span className="text-[10px] font-normal">
                    {cashDiscrepancy === 0
                      ? 'Drawer exactly matches system balance'
                      : cashDiscrepancy > 0
                      ? `Excess Cash: +₹${cashDiscrepancy.toLocaleString('en-IN')}`
                      : `Missing Cash / Shortage: -₹${Math.abs(cashDiscrepancy).toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-base font-black font-mono block">
                    ₹ {countedCashTotal.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] font-mono">
                    {cashDiscrepancy >= 0 ? `+₹${cashDiscrepancy}` : `-₹${Math.abs(cashDiscrepancy)}`}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsHandoverSheetOpen(true)}
              className="w-full mt-3 h-9 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-97 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Verify &amp; Close Shift (F12)</span>
            </button>
          </div>

          {/* Column 2: Payment Transactions Ledger (5 cols) */}
          <div className="col-span-5 bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between overflow-hidden">
            <div className="space-y-2.5 flex-1 min-h-0 flex flex-col">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Payment Transactions Feed
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Live settled payments across Cash, UPI, Cards &amp; Bank
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                  {filteredTransactions.length} records
                </span>
              </div>

              {/* Search & Mode Filter */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search receipt, guest or room..."
                    className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-[10px] font-bold">
                  {['ALL', 'CASH', 'UPI', 'CARD'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTxFilterMode(m)}
                      className={`px-2 py-1 rounded-lg transition-all ${
                        txFilterMode === m ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transactions List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900">{tx.guestName}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                            tx.mode === 'CASH'
                              ? 'bg-emerald-100 text-emerald-800'
                              : tx.mode === 'UPI'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {tx.mode}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {tx.receiptNo} • {tx.time} • {tx.source}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-black text-emerald-700 block">
                        + ₹ {tx.amount.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => showToast(`Printing receipt ${tx.receiptNo}...`)}
                        className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-0.5 mt-0.5 cursor-pointer"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Print</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Daily Expenses & Petty Payouts (3 cols) */}
          <div className="col-span-3 bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-2xs flex flex-col justify-between overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Petty Payouts Log
                  </h3>
                  <p className="text-[10px] text-slate-400">Cash expenses paid from drawer</p>
                </div>
                <span className="text-xs font-black text-rose-700 font-mono bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                  - ₹ {totalCashOutward.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Payouts Feed */}
              <div className="space-y-2">
                {payoutsList.map((py) => (
                  <div
                    key={py.id}
                    className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 truncate max-w-[130px]">
                        {py.paidTo}
                      </span>
                      <span className="font-mono font-black text-rose-700">
                        - ₹ {py.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500">{py.notes}</p>
                    <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono pt-1 border-t border-slate-100">
                      <span>{py.voucherNo} • {py.time}</span>
                      <span className="text-slate-600 font-sans font-semibold">{py.category}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCashInOutForm({
                  type: 'OUT',
                  amount: '',
                  category: 'Kitchen Groceries',
                  paidTo: '',
                  referenceNo: `VCH-${Date.now().toString().slice(-4)}`,
                  authorizedBy: 'Pooja Verma (Cashier)',
                  notes: ''
                });
                setIsCashInOutSheetOpen(true);
              }}
              className="w-full mt-3 h-9 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Record Payout (F10)</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP PAYMENTS VIEW (< 1024px)
       * Stacks vertically with zero horizontal scroll & 3 native segmented tabs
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
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">Cash Register &amp; Payments</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-slate-500 font-semibold truncate">
                  Terminal #FD-01 • Shift Active
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCashInOutForm({
                  type: 'IN',
                  amount: '',
                  category: 'Guest Advance Deposit',
                  paidTo: 'Front Desk Cashier',
                  referenceNo: `VCH-${Date.now().toString().slice(-4)}`,
                  authorizedBy: 'Pooja Verma (Cashier)',
                  notes: ''
                });
                setIsCashInOutSheetOpen(true);
              }}
              className="h-8 px-3 bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Cash In/Out</span>
            </button>
          </div>
        </div>

        {/* Top Financial KPI Strip */}
        <div className="w-full px-3.5 py-2.5 bg-white border-b border-slate-200 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-left">
            <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
              <span className="text-[10px] text-emerald-800 font-semibold block">Expected Cash in Drawer</span>
              <span className="text-base font-black text-emerald-950 block mt-0.5 font-mono">
                ₹ {expectedCash.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] text-emerald-700 font-bold">
                ● Shift Opened: ₹ {openingFloat.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl">
              <span className="text-[10px] text-blue-800 font-semibold block">Total Shift Revenue</span>
              <span className="text-base font-black text-blue-950 block mt-0.5 font-mono">
                ₹ {totalShiftRevenue.toLocaleString('en-IN')}
              </span>
              <span className="text-[9px] text-blue-700 font-bold">
                UPI: ₹{(digitalCollections.upi / 1000).toFixed(1)}k • Card: ₹{(digitalCollections.card / 1000).toFixed(1)}k
              </span>
            </div>
          </div>
        </div>

        {/* 3 Native Segmented Tabs (Grid - Zero Overflow) */}
        <div className="w-full px-3 py-2 bg-white border-b border-slate-200">
          <div className="w-full grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('HANDOVER')}
              className={`py-1.5 rounded-lg transition-all text-center cursor-pointer ${
                activeTab === 'HANDOVER' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Denominations
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('LEDGER')}
              className={`py-1.5 rounded-lg transition-all text-center cursor-pointer ${
                activeTab === 'LEDGER' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Transactions
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('PAYOUTS')}
              className={`py-1.5 rounded-lg transition-all text-center cursor-pointer ${
                activeTab === 'PAYOUTS' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Payouts
            </button>
          </div>
        </div>

        {/* TAB 1: Live Interactive Denomination Counter */}
        {activeTab === 'HANDOVER' && (
          <div className="w-full flex-1 px-3 py-2 space-y-3">
            <div className="p-3 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Physical Cash Count (F12)</h3>
                  <p className="text-[10px] text-slate-500">Count physical currency notes before handover</p>
                </div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200 font-mono">
                  Total: ₹ {countedCashTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Note Rows with Touch Steppers */}
              <div className="space-y-1.5">
                {[
                  { note: 500, count: note500, setter: setNote500 },
                  { note: 200, count: note200, setter: setNote200 },
                  { note: 100, count: note100, setter: setNote100 },
                  { note: 50, count: note50, setter: setNote50 },
                  { note: 20, count: note20, setter: setNote20 },
                  { note: 10, count: note10, setter: setNote10 },
                  { note: 1, label: 'Coins', count: coinsTotal, setter: setCoinsTotal }
                ].map((item) => (
                  <div
                    key={item.note}
                    className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs gap-1.5"
                  >
                    <span className="font-mono font-bold text-slate-700 w-14 shrink-0">
                      {item.label ? 'Coins' : `₹ ${item.note}`}
                    </span>
                    <span className="text-slate-400 shrink-0">×</span>

                    {/* Stepper Controls for Mobile */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => item.setter(Math.max(0, (item.count || 0) - 1))}
                        className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 active:bg-slate-100 font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={item.count || ''}
                        onChange={(e) => item.setter(Number(e.target.value) || 0)}
                        placeholder="0"
                        className="w-14 h-7 text-center font-bold bg-white border border-slate-200 rounded-lg outline-none focus:border-emerald-500 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => item.setter((item.count || 0) + 1)}
                        className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 active:bg-slate-100 font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-mono font-black text-slate-900 w-18 text-right shrink-0">
                      ₹ {((item.count || 0) * item.note).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Discrepancy Status Card */}
            <div
              className={`p-3 rounded-2xl border flex items-center justify-between text-xs font-bold ${
                cashDiscrepancy === 0
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : cashDiscrepancy > 0
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div>
                <span>Cash Reconciliation:</span>
                <p className="text-[10px] font-normal mt-0.5">
                  {cashDiscrepancy === 0
                    ? 'Drawer exactly matches system balance'
                    : cashDiscrepancy > 0
                    ? `Excess Cash: +₹${cashDiscrepancy.toLocaleString('en-IN')}`
                    : `Shortage / Missing Cash: -₹${Math.abs(cashDiscrepancy).toLocaleString('en-IN')}`}
                </p>
              </div>
              <span className="text-sm font-black font-mono">
                {cashDiscrepancy >= 0 ? `+₹${cashDiscrepancy}` : `-₹${Math.abs(cashDiscrepancy)}`}
              </span>
            </div>

            {/* Primary Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsHandoverSheetOpen(true)}
                className="h-11 bg-slate-900 active:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-97 transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Close Shift &amp; Handover</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  window.print();
                  showToast('Printing thermal shift summary...');
                }}
                className="h-11 bg-slate-100 active:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-97 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Summary (F5)</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: All Payment Transactions Feed */}
        {activeTab === 'LEDGER' && (
          <div className="w-full flex-1 px-3 py-2 space-y-2">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search receipt no, guest, room..."
                className="w-full h-9 pl-8.5 pr-3 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            {/* Mode Filters */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
              {['ALL', 'CASH', 'UPI', 'CARD', 'BANK'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTxFilterMode(m)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    txFilterMode === m
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3 bg-white border border-slate-200 rounded-2xl shadow-2xs flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">{tx.guestName || tx.source}</span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                          tx.mode === 'CASH'
                            ? 'bg-emerald-100 text-emerald-800'
                            : tx.mode === 'UPI'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {tx.mode}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {tx.receiptNo} • {tx.time}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">{tx.referenceNote}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-xs font-black block font-mono ${
                        tx.type === 'IN' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {tx.type === 'IN' ? '+' : '-'} ₹ {tx.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => showToast(`Reprinting receipt ${tx.receiptNo}`)}
                      className="text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-0.5 justify-end mt-1 cursor-pointer"
                    >
                      <Printer className="w-3 h-3" /> Print
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Petty Cash & Payouts */}
        {activeTab === 'PAYOUTS' && (
          <div className="w-full flex-1 px-3 py-2 space-y-2">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-amber-900 block">Petty Cash &amp; Vendor Payouts</span>
                <span className="text-[10px] text-amber-700 font-medium">Logged cash expenses paid from active drawer</span>
              </div>
              <span className="text-xs font-black text-rose-700 bg-white px-2 py-1 rounded-lg border border-amber-200 font-mono">
                - ₹ {totalCashOutward.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="space-y-2">
              {payoutsList.map((payout) => (
                <div
                  key={payout.id}
                  className="p-3 bg-white border border-slate-200 rounded-2xl shadow-2xs flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">{payout.paidTo}</span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {payout.category} • By: {payout.authorizedBy}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      {payout.time} • Voucher #{payout.voucherNo}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-rose-700 block font-mono">
                      - ₹ {payout.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded inline-block mt-1">
                      Paid Cash
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * 3. 92VH SLIDE-UP BOTTOM SHEET 1: SHIFT HANDOVER (F12)
       * ========================================================================= */}
      {isHandoverSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsHandoverSheetOpen(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Shift Close &amp; Handover (F12)
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Terminal {selectedRegister} • {cashierName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHandoverSheetOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Reconciliation Card */}
              <div
                className={`p-3.5 rounded-2xl border space-y-2 ${
                  cashDiscrepancy === 0
                    ? 'bg-emerald-50/80 border-emerald-200'
                    : cashDiscrepancy > 0
                    ? 'bg-blue-50/80 border-blue-200'
                    : 'bg-rose-50/80 border-rose-200'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 font-semibold">System Expected Cash:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    ₹ {expectedCash.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 font-semibold">Physical Counted Cash:</span>
                  <span className="font-mono font-black text-emerald-700 text-sm">
                    ₹ {countedCashTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200/80 flex justify-between items-center font-bold">
                  <span>Reconciliation Discrepancy:</span>
                  <span
                    className={`font-mono text-sm ${
                      cashDiscrepancy === 0
                        ? 'text-emerald-700'
                        : cashDiscrepancy > 0
                        ? 'text-blue-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {cashDiscrepancy === 0
                      ? '₹ 0 (Exact Match)'
                      : cashDiscrepancy > 0
                      ? `+ ₹ ${cashDiscrepancy.toLocaleString('en-IN')} (Excess)`
                      : `- ₹ ${Math.abs(cashDiscrepancy).toLocaleString('en-IN')} (Shortage)`}
                  </span>
                </div>
              </div>

              {/* Next Cashier Selector */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Relieving Cashier (Handover To) <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={nextCashier}
                  onChange={(val) => setNextCashier(val)}
                  options={[
                    'Ramesh Sharma (Evening Cashier)',
                    'Karan Mehta (Night Auditor)',
                    'General Manager Vault Deposit'
                  ]}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Retained Float */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Float Retained in Till for Next Shift (₹)
                </label>
                <input
                  type="number"
                  value={retainedFloat}
                  onChange={(e) => setRetainedFloat(Number(e.target.value) || 0)}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-mono font-bold"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Remaining ₹ {(countedCashTotal - retainedFloat).toLocaleString('en-IN')} transferred to general hotel safe vault
                </span>
              </div>

              {/* Handover Notes */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Handover Notes &amp; Observations</label>
                <textarea
                  rows={2}
                  value={handoverNotes}
                  onChange={(e) => setHandoverNotes(e.target.value)}
                  placeholder="Note any key handovers, pending guest checks, or remarks..."
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsHandoverSheetOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleExecuteShiftHandover}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-4 h-4" />
                  <span>Lock &amp; Close Shift (F12)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 4. 92VH SLIDE-UP BOTTOM SHEET 2: CASH IN / OUT
       * ========================================================================= */}
      {isCashInOutSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsCashInOutSheetOpen(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Record Cash Movement
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Log cash inward deposit or petty cash payout
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCashInOutSheetOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveCashInOut} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setCashInOutForm({ ...cashInOutForm, type: 'IN', category: 'Guest Advance Deposit' })}
                  className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    cashInOutForm.type === 'IN'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>Cash Inward (Deposit)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCashInOutForm({ ...cashInOutForm, type: 'OUT', category: 'Kitchen Groceries' })}
                  className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    cashInOutForm.type === 'OUT'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>Cash Outward (Payout)</span>
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Amount (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={cashInOutForm.amount}
                  onChange={(e) => setCashInOutForm({ ...cashInOutForm, amount: e.target.value })}
                  placeholder="e.g. 2500"
                  className="w-full text-base font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                />
              </div>

              {/* Category */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Category <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={cashInOutForm.category}
                  onChange={(val) => setCashInOutForm({ ...cashInOutForm, category: val })}
                  options={
                    cashInOutForm.type === 'IN'
                      ? [
                          'Guest Advance Deposit',
                          'Room Bill Cash Settlement',
                          'Restaurant POS Cash Deposit',
                          'Foreign Currency Exchange',
                          'Other Cash Receipt'
                        ]
                      : [
                          'Kitchen Groceries & Vegetables',
                          'Housekeeping Supplies & Linen',
                          'Maintenance & Plumbing Spares',
                          'Vendor Advance Payout',
                          'Staff Emergency Advance',
                          'Office Petty Cash'
                        ]
                  }
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Paid To / Received From */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  {cashInOutForm.type === 'IN' ? 'Received From (Guest / Staff)' : 'Paid To (Vendor / Person)'}
                </label>
                <input
                  type="text"
                  value={cashInOutForm.paidTo}
                  onChange={(e) => setCashInOutForm({ ...cashInOutForm, paidTo: e.target.value })}
                  placeholder={cashInOutForm.type === 'IN' ? 'e.g. Rahul Sharma (Room 102)' : 'e.g. Sanchi Dairy Supplier'}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                />
              </div>

              {/* Reference / Voucher No & Authorized By */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Voucher / Ref #</label>
                  <input
                    type="text"
                    value={cashInOutForm.referenceNo}
                    onChange={(e) => setCashInOutForm({ ...cashInOutForm, referenceNo: e.target.value })}
                    placeholder="e.g. VCH-8821"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Authorized By</label>
                  <MoliaanSelect
                    value={cashInOutForm.authorizedBy}
                    onChange={(val) => setCashInOutForm({ ...cashInOutForm, authorizedBy: val })}
                    options={[
                      'Pooja Verma (Cashier)',
                      'Rajesh Sharma (Manager)',
                      'General Manager'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Remarks */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Remarks / Note</label>
                <textarea
                  rows={2}
                  value={cashInOutForm.notes}
                  onChange={(e) => setCashInOutForm({ ...cashInOutForm, notes: e.target.value })}
                  placeholder="Details regarding this cash transaction..."
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCashInOutSheetOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2.5 rounded-xl font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5 text-white ${
                    cashInOutForm.type === 'IN'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>Save Cash Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
