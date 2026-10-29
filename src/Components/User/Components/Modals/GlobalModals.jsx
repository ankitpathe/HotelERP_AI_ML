import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import {
  X,
  HelpCircle,
  CalendarPlus,
  Grid3X3,
  LogIn,
  Sparkles,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  BarChart3,
  Moon,
  CheckCircle2,
  AlertTriangle,
  Building,
  User,
  Phone,
  BedDouble,
  DollarSign,
  Printer,
  Save,
  ArrowRight,
  Banknote,
  Lock,
  Coins
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

export const GlobalModals = () => {
  const navigate = useNavigate();
  const {
    activeModal,
    setActiveModal,
    addNewBooking,
    roomMetrics,
    arrivals,
    departures,
    checkInGuest,
    checkOutGuest,
    financials,
    notify
  } = useHotel();

  // New Booking Form State
  const [bookingForm, setBookingForm] = useState({
    guestName: '',
    phone: '',
    email: '',
    roomType: 'Deluxe King',
    roomNumber: '102',
    checkIn: 'Today',
    checkOut: 'Tomorrow',
    source: 'Front Desk Walk-in',
    amount: '4500',
    advancePaid: '1000'
  });

  // Payment Form State
  const [paymentForm, setPaymentForm] = useState({
    folioNo: 'FOL-9012',
    guestName: 'Rajesh Agrawal (Room 204)',
    amount: '1450',
    mode: 'UPI / QR Code',
    notes: 'Settlement for Room 204 checkout'
  });

  // Cash Denomination Shift Close State (F12)
  const [f12Counts, setF12Counts] = useState({
    d500: 24,
    d200: 10,
    d100: 6,
    d50: 3,
    dCoins: 100
  });

  const f12ExpectedCash = 14850;
  const f12TotalCounted = (
    (Number(f12Counts.d500) || 0) * 500 +
    (Number(f12Counts.d200) || 0) * 200 +
    (Number(f12Counts.d100) || 0) * 100 +
    (Number(f12Counts.d50) || 0) * 50 +
    (Number(f12Counts.dCoins) || 0)
  );
  const f12Diff = f12TotalCounted - f12ExpectedCash;

  if (!activeModal) return null;

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!bookingForm.guestName) {
      notify('Please enter guest name', 'error');
      return;
    }
    addNewBooking(bookingForm);
    setBookingForm({
      guestName: '',
      phone: '',
      email: '',
      roomType: 'Deluxe King',
      roomNumber: '102',
      checkIn: 'Today',
      checkOut: 'Tomorrow',
      source: 'Front Desk Walk-in',
      amount: '4500',
      advancePaid: '1000'
    });
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    notify(`Payment of ₹${paymentForm.amount} recorded via ${paymentForm.mode}! Receipt sent.`, 'success');
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
        onClick={() => setActiveModal(null)}
      />

      {/* Modal Dialog Body */}
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-blue-600/30 text-blue-400 border border-blue-500/30">
              {activeModal === 'HELP' && <HelpCircle className="w-4 h-4" />}
              {activeModal === 'NEW_BOOKING' && <CalendarPlus className="w-4 h-4" />}
              {activeModal === 'ROOM_RACK' && <Grid3X3 className="w-4 h-4" />}
              {activeModal === 'CHECK_IN' && <LogIn className="w-4 h-4" />}
              {activeModal === 'HOUSEKEEPING' && <Sparkles className="w-4 h-4" />}
              {activeModal === 'KOT' && <UtensilsCrossed className="w-4 h-4" />}
              {activeModal === 'BILLING' && <Receipt className="w-4 h-4" />}
              {activeModal === 'PAYMENTS' && <CreditCard className="w-4 h-4" />}
              {activeModal === 'REPORTS' && <BarChart3 className="w-4 h-4" />}
              {activeModal === 'DAY_CLOSING' && <Moon className="w-4 h-4" />}
            </span>
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                {activeModal === 'HELP' && 'Global Keyboard Shortcuts Guide'}
                {activeModal === 'NEW_BOOKING' && 'Create New Reservation (F2)'}
                {activeModal === 'ROOM_RACK' && 'Interactive Room Rack Matrix (F3)'}
                {activeModal === 'CHECK_IN' && 'Front Desk Check-In Flow (F4)'}
                {activeModal === 'HOUSEKEEPING' && 'Housekeeping & Turndown Console (F6)'}
                {activeModal === 'KOT' && 'Restaurant KOT & Table Orders (F7)'}
                {activeModal === 'BILLING' && 'Room Bill & Invoicing (F8)'}
                {activeModal === 'PAYMENTS' && 'Quick Payment Settlement (F9)'}
                {activeModal === 'REPORTS' && 'Managerial & Night Audit Reports (F11)'}
                {activeModal === 'DAY_CLOSING' && 'Cash Register Shift Close & Night Audit (F12)'}
              </h3>
              <p className="text-[11px] text-slate-400">ABC Grand Hotel • Chhindwara Desk Terminal</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ShortcutBadge variant="outline" size="xs" className="!bg-slate-800 !text-slate-300 !border-slate-700">
              Esc to Close
            </ShortcutBadge>
            <button
              onClick={() => setActiveModal(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Dynamic Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-130px)]">
          {/* F1: HELP GUIDE */}
          {activeModal === 'HELP' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Moliaan Hotel ERP is engineered for ultra-fast, 100% mouse-free front-desk operations. Function keys directly trigger core operational modules with zero native browser disruption:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {[
                  { key: 'F1', title: 'Help & Hotkey Guide', desc: 'Opens this keyboard shortcuts cheat sheet' },
                  { key: 'F2', title: 'New Booking Modal', desc: 'Direct walk-in or phone reservation entry' },
                  { key: 'F3', title: 'Room Rack Matrix', desc: 'Visual 60-room status grid across all floors' },
                  { key: 'F4', title: 'Express Check-In', desc: 'Fast check-in queue with instant room assignment' },
                  { key: 'F5', title: 'Global Instant Search', desc: 'Focuses search bar for guests, rooms & folios' },
                  { key: 'F6', title: 'Housekeeping Console', desc: 'Dirty / Clean / Maintenance status toggle' },
                  { key: 'F7', title: 'Restaurant KOT', desc: 'Kitchen order ticket & in-room dining orders' },
                  { key: 'F8', title: 'Folio & Billing', desc: 'Guest charges, tax calculations and checkout bills' },
                  { key: 'F9', title: 'Payment Receipt', desc: 'Accept cash, UPI QR, cards, corporate vouchers' },
                  { key: 'F11', title: 'Night Reports', desc: 'RevPAR, ADR, occupancy and daily cashier ledger' },
                  { key: 'F12', title: 'Day Closing & Audit', desc: 'End of day lock, revenue settlement & roll date' },
                  { key: 'ESC', title: 'Close / Dismiss', desc: 'Exits any open modal dialog or clears search focus' }
                ].map((item) => (
                  <div key={item.key} className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-200 bg-slate-50/60">
                    <ShortcutBadge variant="primary" size="md">{item.key}</ShortcutBadge>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.title}</div>
                      <div className="text-[11px] text-slate-500">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F2: NEW BOOKING */}
          {activeModal === 'NEW_BOOKING' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50/80 border border-blue-200 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-blue-900 block">Switch to 6-Step Reservation Wizard</span>
                    <span className="text-[11px] text-blue-700">Live inventory selection, dynamic pricing, and full guest folio</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    navigate('/new-reservation');
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 transition-all flex-shrink-0"
                >
                  <span>Open Wizard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Guest Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Verma"
                    value={bookingForm.guestName}
                    onChange={(e) => setBookingForm({ ...bookingForm, guestName: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-blue-600 outline-none"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98XXX XXXXX"
                    value={bookingForm.phone}
                    onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-blue-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Room Category</label>
                  <MoliaanSelect
                    value={bookingForm.roomType}
                    onChange={(val) => setBookingForm({ ...bookingForm, roomType: val })}
                    options={[
                      'Standard Single',
                      'Deluxe Twin',
                      'Deluxe King',
                      'Executive Suite',
                      'Presidential Suite',
                    ]}
                    size="md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Room Number</label>
                  <input
                    type="text"
                    value={bookingForm.roomNumber}
                    onChange={(e) => setBookingForm({ ...bookingForm, roomNumber: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-blue-600 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Tariff (₹)</label>
                  <input
                    type="number"
                    value={bookingForm.amount}
                    onChange={(e) => setBookingForm({ ...bookingForm, amount: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:border-blue-600 outline-none font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Booking Channel</label>
                  <MoliaanSelect
                    value={bookingForm.source}
                    onChange={(val) => setBookingForm({ ...bookingForm, source: val })}
                    options={[
                      'Front Desk Walk-in',
                      'MakeMyTrip',
                      'Booking.com',
                      'Corporate Direct',
                      'Phone Reservation',
                    ]}
                    size="md"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Reservation (Enter)
                </button>
              </div>
            </form>
          </div>
        )}

          {/* F3: ROOM RACK MATRIX */}
          {activeModal === 'ROOM_RACK' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500"></span> Available (42)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-600"></span> Occupied (8)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-500"></span> Reserved (8)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-500"></span> Dirty (1)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-purple-500"></span> Maint (1)</span>
                </div>
                <span className="text-[10px] font-mono font-semibold text-slate-500">Total: 60 Rooms</span>
              </div>

              {/* 3 Floors of 20 rooms each */}
              {[1, 2, 3].map((floor) => (
                <div key={floor} className="border border-slate-200 rounded-lg p-3">
                  <div className="text-xs font-bold text-slate-700 uppercase mb-2">Floor {floor}00 Series</div>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {Array.from({ length: 20 }).map((_, i) => {
                      const roomNum = floor * 100 + i + 1;
                      let status = 'available';
                      let color = 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100';

                      if (roomNum === 204) {
                        status = 'dirty';
                        color = 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
                      } else if (roomNum === 312) {
                        status = 'maintenance';
                        color = 'bg-purple-100 text-purple-800 border-purple-300 font-bold';
                      } else if ([104, 108, 115, 202, 208, 305, 310, 112].includes(roomNum)) {
                        status = 'occupied';
                        color = 'bg-blue-600 text-white border-blue-700 font-bold shadow-xs';
                      } else if ([101, 103, 205, 209, 301, 304, 308, 315].includes(roomNum)) {
                        status = 'reserved';
                        color = 'bg-amber-100 text-amber-800 border-amber-300 font-semibold';
                      }

                      return (
                        <div
                          key={roomNum}
                          onClick={() => notify(`Room ${roomNum} (${status}) selected`, 'info')}
                          className={`p-2 rounded-md border text-center text-xs cursor-pointer transition-all ${color}`}
                          title={`Room ${roomNum} - ${status}`}
                        >
                          <div className="font-mono font-bold">{roomNum}</div>
                          <div className="text-[9px] uppercase tracking-wider truncate mt-0.5">{status.slice(0, 4)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* F4: CHECK-IN FLOW */}
          {activeModal === 'CHECK_IN' && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-center justify-between">
                <span>6 Guests expecting check-in today. Select to issue room keycard.</span>
                <span className="font-mono font-bold">Desk Terminal #1</span>
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                {arrivals.map(guest => (
                  <div key={guest.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{guest.guestName}</p>
                      <p className="text-[11px] text-slate-500">{guest.roomType} • ETA {guest.checkInTime} • {guest.phone}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">
                        Room {guest.roomNumber}
                      </span>
                      {guest.status === 'Checked-In' ? (
                        <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
                        </span>
                      ) : (
                        <button
                          onClick={() => checkInGuest(guest.id)}
                          className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
                        >
                          Confirm Check-In
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F6: HOUSEKEEPING */}
          {activeModal === 'HOUSEKEEPING' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <div className="text-xl font-bold text-emerald-700">42</div>
                  <div className="text-xs text-emerald-600">Clean & Ready</div>
                </div>
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                  <div className="text-xl font-bold text-rose-700">1</div>
                  <div className="text-xs text-rose-600">Dirty (Turnover)</div>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-xl font-bold text-blue-700">8</div>
                  <div className="text-xs text-blue-600">In Progress</div>
                </div>
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="text-xl font-bold text-purple-700">1</div>
                  <div className="text-xs text-purple-600">Maintenance</div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase mb-2">Priority Cleaning Queue</h4>
                <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 font-mono">Room 204</span>
                    <span className="ml-2 text-xs text-rose-600 font-semibold bg-rose-100 px-2 py-0.5 rounded">Checkout Turnover Needed</span>
                  </div>
                  <button
                    onClick={() => {
                      notify('Housekeeper assigned to Room 204', 'success');
                      setActiveModal(null);
                    }}
                    className="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md"
                  >
                    Assign Attendant
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* F7: KOT & RESTAURANT */}
          {activeModal === 'KOT' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                <span>Restaurant POS Active • 38 KOTs Settled Today</span>
                <span className="font-mono font-bold">Revenue: ₹18,750</span>
              </div>
              <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100">
                {[
                  { kot: '#KOT-402', table: 'Table 4 (Restaurant)', items: 'Paneer Butter Masala, Butter Naan (4), Dal Makhani', amount: 890, time: '10 mins ago', status: 'Cooking' },
                  { kot: '#KOT-401', table: 'Room 202 (In-Room Dining)', items: 'Club Sandwich, Cold Coffee, Mineral Water', amount: 480, time: '22 mins ago', status: 'Served' },
                  { kot: '#KOT-400', table: 'Table 9 (Garden Courtyard)', items: 'Veg Biryani, Raita, Masala Papad', amount: 650, time: '35 mins ago', status: 'Billed' },
                ].map(order => (
                  <div key={order.kot} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{order.kot}</span>
                        <span className="text-slate-500 font-medium font-sans">• {order.table}</span>
                      </div>
                      <div className="text-slate-600 text-[11px] mt-0.5">{order.items}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-slate-900">₹{order.amount}</div>
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-medium">{order.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F8: BILLING & FOLIO */}
          {activeModal === 'BILLING' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-100 rounded-lg text-xs font-semibold text-slate-700">
                <span>Total Billing Today: ₹{financials.totalBilling.amount.toLocaleString('en-IN')}</span>
                <button
                  onClick={() => notify('Invoices exported for accounting tally', 'info')}
                  className="px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-700 hover:text-blue-600 flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> Print All Folios
                </button>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100">
                {departures.map(dep => (
                  <div key={dep.id} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{dep.guestName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">Room {dep.roomNumber} • Folio: ₹{dep.billAmount}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {dep.balance > 0 ? (
                        <span className="font-mono font-bold text-rose-600">Due: ₹{dep.balance}</span>
                      ) : (
                        <span className="text-emerald-600 font-semibold">Cleared (₹0)</span>
                      )}
                      <button
                        onClick={() => {
                          checkOutGuest(dep.id);
                          setActiveModal(null);
                        }}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-medium"
                      >
                        Settle & Check Out
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F9: PAYMENTS */}
          {activeModal === 'PAYMENTS' && (
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Folio / Reference #</label>
                  <input
                    type="text"
                    value={paymentForm.folioNo}
                    onChange={(e) => setPaymentForm({ ...paymentForm, folioNo: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Guest / Room</label>
                  <input
                    type="text"
                    value={paymentForm.guestName}
                    onChange={(e) => setPaymentForm({ ...paymentForm, guestName: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Amount to Collect (₹)</label>
                  <input
                    type="number"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 font-mono font-bold text-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                  <MoliaanSelect
                    value={paymentForm.mode}
                    onChange={(val) => setPaymentForm({ ...paymentForm, mode: val })}
                    options={[
                      'UPI / QR Code',
                      'Credit / Debit Card',
                      'Cash at Desk',
                      'Bill to Company / Corporate',
                    ]}
                    size="md"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md"
                >
                  Record Payment (Enter)
                </button>
              </div>
            </form>
          )}

          {/* F11: REPORTS */}
          {activeModal === 'REPORTS' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-slate-500 font-medium">Occupancy Rate</div>
                  <div className="text-xl font-bold text-blue-800">78.3%</div>
                  <div className="text-[10px] text-blue-600">+6.2% vs last week</div>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <div className="text-slate-500 font-medium">ADR (Average Daily Rate)</div>
                  <div className="text-xl font-bold text-emerald-800">₹3,300</div>
                  <div className="text-[10px] text-emerald-600">Target ₹3,000</div>
                </div>
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                  <div className="text-slate-500 font-medium">RevPAR</div>
                  <div className="text-xl font-bold text-indigo-800">₹440</div>
                  <div className="text-[10px] text-indigo-600">Per available room</div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3">
                <h4 className="font-bold text-slate-800 mb-2">Daily Revenue Summary</h4>
                <div className="space-y-1.5 font-mono">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-600 font-sans">Room Revenue</span>
                    <span className="font-bold">₹26,400</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-600 font-sans">Restaurant POS</span>
                    <span className="font-bold">₹18,750</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-600 font-sans">Laundry & Amenities</span>
                    <span className="font-bold">₹2,170</span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm font-bold text-blue-700">
                    <span className="font-sans">Total Gross Collection</span>
                    <span>₹47,320</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* F12: CASH REGISTER SHIFT CLOSE & NIGHT AUDIT */}
          {activeModal === 'DAY_CLOSING' && (
            <div className="space-y-4">
              {/* Summary Strip */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-950">
                <div className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-emerald-600" />
                  <span>Terminal: <strong>POS-01 (Front Desk)</strong> • Shift: <strong>Morning</strong></span>
                </div>
                <div>
                  System Expected Shift Cash: <strong className="font-mono text-sm text-blue-900">₹ {f12ExpectedCash.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              {/* Quick Cash Counter Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Quick Cash Counter Table (Denominations)
                  </span>
                  <button
                    type="button"
                    onClick={() => setF12Counts({ d500: 24, d200: 10, d100: 6, d50: 3, dCoins: 100 })}
                    className="text-[10px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                  >
                    Reset Baseline
                  </button>
                </div>
                <table className="w-full text-xs text-left">
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-1.5 px-3 font-semibold">₹ 500 Note</td>
                      <td className="text-center text-slate-400">×</td>
                      <td className="py-1 px-3 w-28">
                        <input
                          type="number"
                          min="0"
                          value={f12Counts.d500}
                          onChange={(e) => setF12Counts(prev => ({ ...prev, d500: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                          onFocus={(e) => e.target.select()}
                          className="w-full px-2 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono font-bold text-center text-xs"
                        />
                      </td>
                      <td className="text-center text-slate-400">=</td>
                      <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹ {((Number(f12Counts.d500) || 0) * 500).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-1.5 px-3 font-semibold">₹ 200 Note</td>
                      <td className="text-center text-slate-400">×</td>
                      <td className="py-1 px-3 w-28">
                        <input
                          type="number"
                          min="0"
                          value={f12Counts.d200}
                          onChange={(e) => setF12Counts(prev => ({ ...prev, d200: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                          onFocus={(e) => e.target.select()}
                          className="w-full px-2 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono font-bold text-center text-xs"
                        />
                      </td>
                      <td className="text-center text-slate-400">=</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                        ₹ {((Number(f12Counts.d200) || 0) * 200).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-1.5 px-3 font-semibold">₹ 100 Note</td>
                      <td className="text-center text-slate-400">×</td>
                      <td className="py-1 px-3 w-28">
                        <input
                          type="number"
                          min="0"
                          value={f12Counts.d100}
                          onChange={(e) => setF12Counts(prev => ({ ...prev, d100: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                          onFocus={(e) => e.target.select()}
                          className="w-full px-2 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono font-bold text-center text-xs"
                        />
                      </td>
                      <td className="text-center text-slate-400">=</td>
                      <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹ {((Number(f12Counts.d100) || 0) * 100).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-1.5 px-3 font-semibold">₹ 50 Note</td>
                      <td className="text-center text-slate-400">×</td>
                      <td className="py-1 px-3 w-28">
                        <input
                          type="number"
                          min="0"
                          value={f12Counts.d50}
                          onChange={(e) => setF12Counts(prev => ({ ...prev, d50: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                          onFocus={(e) => e.target.select()}
                          className="w-full px-2 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono font-bold text-center text-xs"
                        />
                      </td>
                      <td className="text-center text-slate-400">=</td>
                      <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹ {((Number(f12Counts.d50) || 0) * 50).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60">
                      <td className="py-1.5 px-3 font-semibold">₹ 20 / ₹ 10 / Coins</td>
                      <td className="text-center text-slate-400">Total</td>
                      <td className="py-1 px-3 w-28">
                        <input
                          type="number"
                          min="0"
                          value={f12Counts.dCoins}
                          onChange={(e) => setF12Counts(prev => ({ ...prev, dCoins: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                          onFocus={(e) => e.target.select()}
                          className="w-full px-2 py-0.5 bg-slate-50 border border-slate-200 rounded font-mono font-bold text-center text-xs"
                        />
                      </td>
                      <td className="text-center text-slate-400">=</td>
                      <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹ {((Number(f12Counts.dCoins) || 0)).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td colSpan={3} className="py-2 px-3 text-slate-800">
                        Total Counted Physical Cash:
                      </td>
                      <td className="text-center text-slate-400">=</td>
                      <td className="py-2 px-3 text-right font-mono text-slate-950 font-black">
                        ₹ {f12TotalCounted.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Status Banner */}
              <div>
                {f12Diff === 0 ? (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between text-xs text-emerald-950 font-bold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ✓ Cash Perfectly Balanced (Difference: ₹ 0)
                    </span>
                    <span className="font-mono text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                      MATCHED
                    </span>
                  </div>
                ) : f12Diff < 0 ? (
                  <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-xl flex items-center justify-between text-xs text-rose-950 font-bold">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      ⚠ Discrepancy: Shortage of ₹ {Math.abs(f12Diff).toLocaleString('en-IN')}
                    </span>
                    <span className="font-mono text-[10px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded">
                      SHORTAGE
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between text-xs text-amber-950 font-bold">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      ⚠ Discrepancy: Excess of ₹ {f12Diff.toLocaleString('en-IN')}
                    </span>
                    <span className="font-mono text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                      EXCESS
                    </span>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    navigate('/cash-drawer');
                  }}
                  className="px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Full Cash Drawer Console</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      notify('Shift closed and locked successfully! Terminal balanced.', 'success');
                      setActiveModal(null);
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Close Shift & Lock Register (Enter)</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalModals;

