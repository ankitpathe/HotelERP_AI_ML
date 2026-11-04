import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  FileText,
  CreditCard,
  Printer,
  CheckCircle2,
  UtensilsCrossed,
  Sparkles,
  BedDouble,
  Receipt,
  ArrowRight
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

export default function RoomFolioDrawer({
  isOpen,
  onClose,
  booking,
  roomFolioCharges = [],
  onSettlePayment,
  onPrintVoucher,
  notify = () => {}
}) {
  const drawerRef = useRef(null);

  const [paymentMode, setPaymentMode] = useState('UPI / QR');
  const [settleAmount, setSettleAmount] = useState('');

  useEffect(() => {
    if (booking) {
      setSettleAmount(String(Math.max(0, Number(booking.balance || 0))));
    }
  }, [booking, isOpen]);

  // Trap Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !booking) return null;

  const roomNo = booking.roomNo;
  const guestName = booking.guestName || 'In-House Guest';
  const nights = Number(booking.nights) || 1;
  const roomTariff = Number(booking.totalAmount) || (Number(booking.tariffPerNight) || 3500) * nights;
  const advancePaid = Number(booking.advancePaid) || 0;
  const currentBalance = Math.max(0, Number(booking.balance || 0));

  // Linked restaurant POS or extra charges
  const linkedCharges = roomFolioCharges.filter(
    (c) => String(c.roomNumber) === String(roomNo)
  );

  const linkedChargesTotal = linkedCharges.reduce(
    (sum, c) => sum + (Number(c.amount) || 0),
    0
  );

  const hasPosCharges = linkedCharges.length > 0;
  const displayPosTotal = hasPosCharges ? linkedChargesTotal : 1850;
  const laundryCharges = 450;

  const totalGrossFolio = roomTariff + displayPosTotal + laundryCharges;
  const netOutstandingBalance = Math.max(0, totalGrossFolio - advancePaid);

  const handleExecuteSettlement = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const amountToPay = Number(settleAmount);
    if (!amountToPay || amountToPay <= 0) {
      notify('Please enter a valid payment amount to settle.', 'warning');
      return;
    }

    if (onSettlePayment) {
      onSettlePayment(amountToPay, paymentMode);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div
        ref={drawerRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-in slide-in-from-right duration-200"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 border border-indigo-400/30 flex items-center justify-center font-mono font-black text-lg text-white shadow-2xs">
              {roomNo}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-white">
                  Room Folio #{booking.bookingNo || booking.id}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/40">
                  {booking.status || 'Staying'}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Room {roomNo} ({booking.roomType || 'Deluxe'}) • Guest: {guestName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none cursor-pointer transition-colors"
            title="Close Folio Drawer (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-700">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Stay Duration</span>
              <span className="font-mono font-bold text-slate-900 text-xs">{nights} Night(s)</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Check-In</span>
              <span className="font-bold text-slate-900 text-xs">{booking.checkIn || booking.checkInDate || '18 Sep'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Check-Out</span>
              <span className="font-bold text-slate-900 text-xs">{booking.checkOut || booking.checkOutDate || '22 Sep'}</span>
            </div>
          </div>

          {/* Itemized Charges Section */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-blue-600" />
              <span>Itemized Room &amp; Departmental Charges</span>
            </h4>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden shadow-2xs">
              {/* Room Tariff */}
              <div className="p-3 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-slate-400" />
                  <div>
                    <span className="font-bold text-slate-900 block">Room Accommodation Charges</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {nights} Nights @ ₹{Math.round(roomTariff / nights).toLocaleString('en-IN')}/night
                    </span>
                  </div>
                </div>
                <span className="font-mono font-bold text-slate-900 text-xs">
                  ₹{roomTariff.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Linked Restaurant POS Charges */}
              <div className="p-3 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Restaurant / Dining POS Charges</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {hasPosCharges
                        ? `${linkedCharges.length} Linked POS Bills`
                        : 'Room Service Dinner &amp; Beverages (KOT #402)'}
                    </span>
                  </div>
                </div>
                <span className="font-mono font-bold text-slate-900 text-xs">
                  ₹{displayPosTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Laundry & Housekeeping Charges */}
              <div className="p-3 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <div>
                    <span className="font-bold text-slate-900 block">Housekeeping &amp; Laundry Services</span>
                    <span className="text-[10px] text-slate-500 font-mono">Express Pressing &amp; Dry Cleaning</span>
                  </div>
                </div>
                <span className="font-mono font-bold text-slate-900 text-xs">
                  ₹{laundryCharges.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Financial Breakdown Table Card */}
          <div className="bg-gradient-to-br from-slate-50 to-indigo-50/40 rounded-xl p-4 border border-slate-200/90 shadow-2xs space-y-2">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              <span>Folio Balance Summary</span>
            </h4>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Total Itemized Folio:</span>
                <span className="font-mono font-semibold text-slate-900">
                  ₹{totalGrossFolio.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Advance Payments Received:</span>
                <span className="font-mono font-bold">
                  - ₹{advancePaid.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-sm font-bold">
                <span className="text-slate-900">Net Outstanding Balance:</span>
                <span className={`font-mono text-base font-black ${
                  netOutstandingBalance > 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}>
                  ₹{netOutstandingBalance.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Direct Payment Settlement Section */}
          {netOutstandingBalance > 0 && (
            <form onSubmit={handleExecuteSettlement} className="bg-white rounded-xl p-4 border-2 border-indigo-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-1.5">
                <span className="font-bold text-indigo-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Settle Folio Payment</span>
                </span>
                <span className="text-[10px] font-mono text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  Direct Payment
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Settlement Mode
                  </label>
                  <MoliaanSelect
                    value={paymentMode}
                    onChange={(val) => setPaymentMode(val)}
                    options={[
                      { value: 'UPI / QR', label: 'UPI / QR Scan' },
                      { value: 'Cash', label: 'Cash at Counter' },
                      { value: 'Card EDC', label: 'Card POS / Machine' }
                    ]}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Amount to Settle (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={netOutstandingBalance}
                    value={settleAmount}
                    onChange={(e) => setSettleAmount(e.target.value)}
                    className="w-full px-3 py-1.5 border border-indigo-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Enter amount"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-[0.99]"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm Payment of ₹{Number(settleAmount || 0).toLocaleString('en-IN')} via {paymentMode}</span>
              </button>
            </form>
          )}

          {netOutstandingBalance === 0 && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-center space-y-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
              <p className="font-bold text-xs text-emerald-950">Folio Fully Settled &amp; Paid</p>
              <p className="text-[11px] text-emerald-800">Zero outstanding balance. Ready for smooth departure check-out.</p>
            </div>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrintVoucher}
            className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>Print Folio Voucher</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs cursor-pointer shadow-xs transition-colors"
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
