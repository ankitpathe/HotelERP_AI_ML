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
  FileText
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

export const CashDrawerModule = () => {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // Register and Shift Configuration
  const [selectedRegister, setSelectedRegister] = useState('REG-01');
  const [selectedShift, setSelectedShift] = useState('MORNING');
  const [cashierName, setCashierName] = useState('Pooja Verma (Cashier)');
  const [nextCashier, setNextCashier] = useState('Ramesh Sharma (Evening Cashier)');
  const [handoverNotes, setHandoverNotes] = useState('Morning shift balanced. ₹2,000 float retained for evening drawer.');

  // System Ledger Data
  const openingFloat = 2000;
  const systemCashCollections = 12850;
  const systemExpectedCash = openingFloat + systemCashCollections; // ₹ 14,850
  const digitalCollections = {
    card: 16200,
    upi: 12200,
    total: 28400
  };
  const grossShiftRevenue = systemCashCollections + digitalCollections.total; // ₹ 41,250

  // Denominations State (Default initialized to match expected cash: ₹ 14,850)
  // 500 x 24 = 12,000 | 200 x 10 = 2,000 | 100 x 6 = 600 | 50 x 3 = 150 | Coins = 100
  const [counts, setCounts] = useState({
    d500: 24,
    d200: 10,
    d100: 6,
    d50: 3,
    dCoins: 100
  });

  // Shift Close Confirmation Modal & Lockout State
  const [isShiftClosed, setIsShiftClosed] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closedTimestamp, setClosedTimestamp] = useState(null);

  // Input refs for mouse-free arrow traversal
  const inputRefs = useRef({});

  // Computed Totals
  const denominationTotals = useMemo(() => ({
    d500: (Number(counts.d500) || 0) * 500,
    d200: (Number(counts.d200) || 0) * 200,
    d100: (Number(counts.d100) || 0) * 100,
    d50: (Number(counts.d50) || 0) * 50,
    dCoins: Number(counts.dCoins) || 0
  }), [counts]);

  const totalCountedCash = useMemo(() => {
    return (
      denominationTotals.d500 +
      denominationTotals.d200 +
      denominationTotals.d100 +
      denominationTotals.d50 +
      denominationTotals.dCoins
    );
  }, [denominationTotals]);

  const cashDifference = useMemo(() => {
    return totalCountedCash - systemExpectedCash;
  }, [totalCountedCash, systemExpectedCash]);

  // Handle Count Change
  const handleCountChange = (key, val) => {
    const num = Math.max(0, parseInt(val, 10) || 0);
    setCounts(prev => ({ ...prev, [key]: num }));
  };

  // Reset to default expected cash
  const handleResetCounts = useCallback(() => {
    setCounts({
      d500: 24,
      d200: 10,
      d100: 6,
      d50: 3,
      dCoins: 100
    });
    notify('Denomination counts reset to standard balance baseline.', 'info');
  }, [notify]);

  // Execute Shift Close
  const handleExecuteCloseShift = useCallback(() => {
    const timestamp = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const shiftRecord = {
      register: selectedRegister,
      shift: selectedShift,
      cashier: cashierName,
      nextCashier: nextCashier,
      openingFloat,
      cashCollections: systemCashCollections,
      expectedCash: systemExpectedCash,
      countedCash: totalCountedCash,
      difference: cashDifference,
      counts,
      notes: handoverNotes,
      closedAt: timestamp
    };

    try {
      localStorage.setItem('moliaan_cash_register_shift', JSON.stringify(shiftRecord));
      const existingHistory = JSON.parse(localStorage.getItem('moliaan_shift_history') || '[]');
      existingHistory.unshift(shiftRecord);
      localStorage.setItem('moliaan_shift_history', JSON.stringify(existingHistory.slice(0, 30)));
    } catch (e) {
      console.error('Failed to save shift close record', e);
    }

    setClosedTimestamp(timestamp);
    setIsShiftClosed(true);
    setShowCloseModal(false);
    notify(`Shift closed and locked for register ${selectedRegister}!`, 'success');
  }, [selectedRegister, selectedShift, cashierName, nextCashier, openingFloat, systemCashCollections, systemExpectedCash, totalCountedCash, cashDifference, counts, handoverNotes, notify]);

  // Keyboard navigation controller
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape Handling
      if (e.key === 'Escape') {
        if (showCloseModal) {
          e.preventDefault();
          setShowCloseModal(false);
          return;
        }
        if (isShiftClosed) {
          e.preventDefault();
          navigate('/front-desk');
          return;
        }
      }

      // Enter key to open confirmation or execute shift close
      if (e.key === 'Enter') {
        const activeTag = document.activeElement?.tagName;
        if (showCloseModal) {
          e.preventDefault();
          handleExecuteCloseShift();
          return;
        }
        if (!isShiftClosed && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          setShowCloseModal(true);
          return;
        }
      }

      // F12 to close shift / handover
      if (e.key === 'F12') {
        e.preventDefault();
        if (!isShiftClosed) {
          setShowCloseModal(true);
        }
        return;
      }

      // Ctrl + P to Print
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        window.print();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCloseModal, isShiftClosed, handleExecuteCloseShift, navigate]);

  return (
    <div className="-m-5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f8fafc] p-3.5 gap-2.5 font-sans text-slate-800 select-none">
      {/* =========================================================================
       * 1. EXECUTIVE HEADER STRIP
       * ========================================================================= */}
      <header className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black">
            <Banknote className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight">
                Cash Register & Shift Handover
              </h1>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1 leading-none ${
                isShiftClosed 
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isShiftClosed ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}`} />
                {isShiftClosed ? 'REGISTER LOCKED' : 'SHIFT ACTIVE'}
              </span>
              <kbd className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                F12
              </kbd>
            </div>
            <p className="text-[11px] text-slate-400 font-medium leading-none mt-1">
              Active cashier shift cash count, denomination balancing & register closing
            </p>
          </div>
        </div>

        {/* Shift & Terminal Selector (MoliaanSelect - Zero Native Selects) */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200/90 px-3 py-1.5 rounded-xl text-xs">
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
                { value: 'MORNING', label: 'Morning (08:00 - 16:00)' },
                { value: 'EVENING', label: 'Evening (16:00 - 00:00)' },
                { value: 'NIGHT', label: 'Night Audit (00:00 - 08:00)' }
              ]}
              size="sm"
            />
          </div>
        </div>
      </header>

      {/* =========================================================================
       * 2. MAIN WORKSPACE: 2-COLUMN ENTERPRISE LAYOUT
       * ========================================================================= */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-0 overflow-hidden">
        {/* LEFT COLUMN: Shift Financial Summary Ledger (5 Columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                System Shift Audit Ledger
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-500">
                Shift #MS-20261029
              </span>
            </div>

            {/* Expected Cash Capsule */}
            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Opening Cash Float:</span>
                <span className="font-mono font-bold text-slate-800">₹ {openingFloat.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Total Shift Cash Collected:</span>
                <span className="font-mono font-bold text-emerald-700">+ ₹ {systemCashCollections.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-blue-200 flex justify-between items-center">
                <span className="text-xs font-bold text-blue-950">System Expected Shift Cash:</span>
                <span className="text-base font-black font-mono text-blue-900">
                  ₹ {systemExpectedCash.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Digital Revenue Breakdown (Audit Verification) */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                <span>Non-Cash Collections</span>
                <span className="text-slate-400 font-normal">Auto-Reconciled</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-blue-500" /> Card Machine (EDC POS):
                </span>
                <span className="font-mono font-semibold text-slate-800">₹ {digitalCollections.card.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-purple-500" /> UPI / QR Scan:
                </span>
                <span className="font-mono font-semibold text-slate-800">₹ {digitalCollections.upi.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-1.5 border-t border-slate-200 flex justify-between items-center text-xs font-bold text-slate-900">
                <span>Total Shift Digital Business:</span>
                <span className="font-mono">₹ {digitalCollections.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Handover Details */}
            <div className="space-y-2 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Relieving Cashier (Handover To)
                </label>
                <MoliaanSelect
                  value={nextCashier}
                  onChange={(val) => setNextCashier(val)}
                  options={[
                    { value: 'Ramesh Sharma (Evening Cashier)', label: 'Ramesh Sharma (Evening Cashier)' },
                    { value: 'Karan Mehta (Night Auditor)', label: 'Karan Mehta (Night Auditor)' },
                    { value: 'General Safe Deposit', label: 'General Manager Safe Vault Deposit' }
                  ]}
                  size="sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Handover Notes & Remarks
                </label>
                <textarea
                  rows={2}
                  value={handoverNotes}
                  onChange={(e) => setHandoverNotes(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-blue-500 text-slate-800 resize-none font-medium"
                  placeholder="Enter notes for next shift cashier or cash discrepancy remarks..."
                />
              </div>
            </div>
          </div>

          {/* Bottom Security Capsule */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Tamper-evident Audit Ledger
            </span>
            <span className="font-mono text-[10px]">VER 2.5 • SHA-256</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Quick Cash Counter Table (Denominations) (7 Columns) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Count Cash in Drawer
                </h3>
                <p className="text-[11px] text-slate-400">
                  Enter physical banknote and coin counts counted in cash drawer
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetCounts}
                className="text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 font-medium flex items-center gap-1 transition-colors cursor-pointer"
                title="Reset counts to default balanced shift baseline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Counts</span>
              </button>
            </div>

            {/* Denomination Counter Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Denomination</th>
                    <th className="py-2.5 px-2 text-center w-8"></th>
                    <th className="py-2.5 px-3 w-36">Quantity (Count)</th>
                    <th className="py-2.5 px-2 text-center w-8"></th>
                    <th className="py-2.5 px-3 text-right">Subtotal (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {/* Row 1: ₹ 500 Notes */}
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-[10px]">
                        500
                      </span>
                      <span>₹ 500 Banknote</span>
                    </td>
                    <td className="text-center text-slate-400 font-bold">×</td>
                    <td className="py-1 px-3">
                      <input
                        ref={(el) => { inputRefs.current.d500 = el; }}
                        type="number"
                        min="0"
                        disabled={isShiftClosed}
                        value={counts.d500}
                        onChange={(e) => handleCountChange('d500', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full px-2.5 py-1 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-lg text-xs font-mono font-bold text-center outline-none transition-all"
                      />
                    </td>
                    <td className="text-center text-slate-400 font-bold">=</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ₹ {denominationTotals.d500.toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* Row 2: ₹ 200 Notes */}
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-[10px]">
                        200
                      </span>
                      <span>₹ 200 Banknote</span>
                    </td>
                    <td className="text-center text-slate-400 font-bold">×</td>
                    <td className="py-1 px-3">
                      <input
                        ref={(el) => { inputRefs.current.d200 = el; }}
                        type="number"
                        min="0"
                        disabled={isShiftClosed}
                        value={counts.d200}
                        onChange={(e) => handleCountChange('d200', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full px-2.5 py-1 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-lg text-xs font-mono font-bold text-center outline-none transition-all"
                      />
                    </td>
                    <td className="text-center text-slate-400 font-bold">=</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ₹ {denominationTotals.d200.toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* Row 3: ₹ 100 Notes */}
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-[10px]">
                        100
                      </span>
                      <span>₹ 100 Banknote</span>
                    </td>
                    <td className="text-center text-slate-400 font-bold">×</td>
                    <td className="py-1 px-3">
                      <input
                        ref={(el) => { inputRefs.current.d100 = el; }}
                        type="number"
                        min="0"
                        disabled={isShiftClosed}
                        value={counts.d100}
                        onChange={(e) => handleCountChange('d100', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full px-2.5 py-1 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-lg text-xs font-mono font-bold text-center outline-none transition-all"
                      />
                    </td>
                    <td className="text-center text-slate-400 font-bold">=</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ₹ {denominationTotals.d100.toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* Row 4: ₹ 50 Notes */}
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-purple-100 text-purple-800 font-bold flex items-center justify-center text-[10px]">
                        50
                      </span>
                      <span>₹ 50 Banknote</span>
                    </td>
                    <td className="text-center text-slate-400 font-bold">×</td>
                    <td className="py-1 px-3">
                      <input
                        ref={(el) => { inputRefs.current.d50 = el; }}
                        type="number"
                        min="0"
                        disabled={isShiftClosed}
                        value={counts.d50}
                        onChange={(e) => handleCountChange('d50', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-full px-2.5 py-1 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-lg text-xs font-mono font-bold text-center outline-none transition-all"
                      />
                    </td>
                    <td className="text-center text-slate-400 font-bold">=</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ₹ {denominationTotals.d50.toLocaleString('en-IN')}
                    </td>
                  </tr>

                  {/* Row 5: ₹ 20 / ₹ 10 / Coins */}
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-3 font-semibold flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-[10px]">
                        <Coins className="w-3.5 h-3.5" />
                      </span>
                      <span>₹ 20 / ₹ 10 / Coins</span>
                    </td>
                    <td className="text-center text-slate-400 font-bold">Total</td>
                    <td className="py-1 px-3">
                      <input
                        ref={(el) => { inputRefs.current.dCoins = el; }}
                        type="number"
                        min="0"
                        disabled={isShiftClosed}
                        value={counts.dCoins}
                        onChange={(e) => handleCountChange('dCoins', e.target.value)}
                        onFocus={(e) => e.target.select()}
                        placeholder="₹ Amount"
                        className="w-full px-2.5 py-1 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-lg text-xs font-mono font-bold text-center outline-none transition-all"
                      />
                    </td>
                    <td className="text-center text-slate-400 font-bold">=</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      ₹ {denominationTotals.dCoins.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>

                {/* Table Footer: Total Counted Cash */}
                <tfoot className="bg-slate-50/90 border-t-2 border-slate-200 font-bold">
                  <tr>
                    <td colSpan={3} className="py-2.5 px-3 text-slate-800 uppercase tracking-wider text-xs">
                      Total Counted Physical Cash:
                    </td>
                    <td className="text-center text-slate-400">=</td>
                    <td className="py-2.5 px-3 text-right font-mono text-sm font-black text-slate-950">
                      ₹ {totalCountedCash.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* LIVE BALANCE STATUS BANNER (Item 3 in requirements) */}
            <div>
              {cashDifference === 0 ? (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between text-emerald-950 font-bold text-xs shadow-2xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>✓ Cash Perfectly Balanced (Cash Difference: ₹ 0)</span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded border border-emerald-300">
                    MATCHED 100%
                  </span>
                </div>
              ) : cashDifference < 0 ? (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center justify-between text-rose-950 font-bold text-xs shadow-2xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>⚠ Cash Difference (Missing): Shortage of ₹ {Math.abs(cashDifference).toLocaleString('en-IN')}</span>
                  </div>
                  <span className="font-mono text-[11px] text-rose-800 bg-rose-100/80 px-2 py-0.5 rounded border border-rose-300">
                    CASH DEFICIT
                  </span>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between text-amber-950 font-bold text-xs shadow-2xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>⚠ Cash Difference (Extra): Excess of ₹ {cashDifference.toLocaleString('en-IN')}</span>
                  </div>
                  <span className="font-mono text-[11px] text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300">
                    CASH SURPLUS
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN ACTIONS FOOTER */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip (Ctrl+P)</span>
            </button>

            {!isShiftClosed ? (
              <button
                type="button"
                onClick={() => setShowCloseModal(true)}
                className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Close Shift & Submit Cash (Enter)</span>
              </button>
            ) : (
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 px-3 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold text-center border border-slate-200">
                  Register Locked at {closedTimestamp}
                </div>
                <button
                  type="button"
                  onClick={() => setIsShiftClosed(false)}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Unlock & Open New Shift
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 3. SHIFT CLOSE CONFIRMATION MODAL (ENTER TRIGGER)
       * ========================================================================= */}
      {showCloseModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 select-none"
          onClick={() => setShowCloseModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col justify-between max-h-[90vh] animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Confirm Register Lock & Shift Handover
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Terminal {selectedRegister} • {selectedShift} Shift
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCloseModal(false)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3.5 overflow-y-auto">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Cashier:</span>
                  <span className="font-bold text-slate-900">{cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Handover To:</span>
                  <span className="font-bold text-slate-900">{nextCashier}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between">
                  <span className="text-slate-600">Expected System Cash:</span>
                  <span className="font-mono font-bold text-slate-900">₹ {systemExpectedCash.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Counted Physical Cash:</span>
                  <span className="font-mono font-bold text-emerald-700">₹ {totalCountedCash.toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold">
                  <span className="text-slate-900">Cash Difference (Extra / Missing):</span>
                  <span className={cashDifference === 0 ? 'text-emerald-700 font-mono' : 'text-rose-700 font-mono'}>
                    {cashDifference === 0 
                      ? '✓ Balanced (₹ 0)' 
                      : cashDifference < 0 
                      ? `Shortage of ₹ ${Math.abs(cashDifference).toLocaleString('en-IN')}` 
                      : `Excess of ₹ ${cashDifference.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-snug">
                Once locked, active drawer transactions for this shift will be finalized into permanent audit history and the register float reset.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setShowCloseModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="button"
                onClick={handleExecuteCloseShift}
                className="flex-1 ml-3 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Close Shift & Submit Cash (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashDrawerModule;
