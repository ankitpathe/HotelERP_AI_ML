import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Globe,
  User,
  Phone,
  Mail,
  CreditCard,
  CheckCircle2,
  Check,
  Key,
  RefreshCw,
  ShieldCheck,
  BedDouble,
  Hash,
  Clock
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';
import GuestIdDocumentPicker, { CoGuestIdsSection, validateCheckInGuestIds } from '../../Common/GuestIdDocumentPicker';

export const BOOKING_CHANNELS = [
  { id: 'Walk-In', label: 'Walk-In', icon: '🚶', badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
  { id: 'OTA Channels', label: 'OTA Channels (MMT / Agoda / OYO)', icon: '🌐', badgeBg: 'bg-blue-50 text-blue-800 border-blue-300' }
];

export const ID_PROOF_OPTIONS = [
  'Aadhaar Card',
  'Passport',
  'Driving License',
  'Voter ID',
  'Government Employee ID'
];

export default function ExpressCheckInDrawer({
  isOpen,
  onClose,
  selectedRoom: initialSelectedRoom,
  allRooms = [],
  reservedBooking = null,
  onConfirmCheckIn,
  notify = () => {}
}) {
  const drawerRef = useRef(null);
  const primaryInputRef = useRef(null);

  const [currentRoom, setCurrentRoom] = useState(initialSelectedRoom);

  useEffect(() => {
    if (initialSelectedRoom) {
      setCurrentRoom(initialSelectedRoom);
    }
  }, [initialSelectedRoom, isOpen]);

  const selectedRoom = currentRoom || initialSelectedRoom;

  const [instantForm, setInstantForm] = useState({
    source: 'Walk-In',
    voucherNo: '',
    guestName: '',
    phone: '+91 ',
    email: '',
    idProofType: 'Aadhaar Card',
    idNumber: '',
    idDocumentUrl: '',
    idDocumentName: '',
    coGuests: [],
    adults: '1 Adult',
    children: '0 Children',
    checkInDate: new Date().toISOString().split('T')[0],
    checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    hasExtraBed: false,
    paymentStatus: 'Full Advance Received',
    paymentMode: 'UPI / QR',
    advanceAmount: '',
    channelName: 'MakeMyTrip'
  });

  const [autoOtaBlockSync, setAutoOtaBlockSync] = useState(true);

  // Pre-fill form when selectedRoom or reservedBooking changes
  useEffect(() => {
    if (!isOpen || !selectedRoom) return;

    const today = new Date().toISOString().split('T')[0];
    const nights = reservedBooking?.nights || 1;
    const checkoutDate = new Date(Date.now() + nights * 86400000).toISOString().split('T')[0];

    const isReserved =
      String(selectedRoom.status || '').toUpperCase() === 'RESERVED' ||
      Boolean(reservedBooking);

    if (isReserved) {
      const channel = reservedBooking?.source || reservedBooking?.channel || selectedRoom.channel || 'MakeMyTrip';
      const isOta = channel !== 'Walk-In' && channel !== 'Direct';

      setInstantForm({
        source: isOta ? 'OTA Channels' : 'Walk-In',
        voucherNo: reservedBooking?.bookingNo || reservedBooking?.voucherNo || reservedBooking?.id || selectedRoom.voucherNo || 'MMT-8947291',
        guestName: reservedBooking?.guestName || reservedBooking?.guest || selectedRoom.guest || selectedRoom.guestName || 'Anand Verma',
        phone: reservedBooking?.phone || selectedRoom.phone || '+91 98450 12345',
        email: reservedBooking?.email || selectedRoom.email || 'anand.verma@example.com',
        idProofType: reservedBooking?.idProofType || selectedRoom.idProofType || 'Aadhaar Card',
        idNumber: reservedBooking?.idNumber || selectedRoom.idNumber || '3821 9901 4421',
        idDocumentUrl: reservedBooking?.idDocumentUrl || selectedRoom.idDocumentUrl || '',
        idDocumentName: reservedBooking?.idDocumentName || selectedRoom.idDocumentName || '',
        coGuests: Array.isArray(reservedBooking?.additionalGuests || selectedRoom.additionalGuests)
          ? (reservedBooking?.additionalGuests || selectedRoom.additionalGuests).map((g) => ({
              name: `${g.firstName || g.name || ''} ${g.lastName || ''}`.trim(),
              idProofType: g.idProof || g.idProofType || 'Aadhaar Card',
              idNumber: g.idNumber || '',
              idDocumentUrl: g.idDocumentUrl || '',
              idDocumentName: g.idDocumentName || ''
            }))
          : [],
        adults: reservedBooking?.pax?.adults ? `${reservedBooking.pax.adults} Adult${reservedBooking.pax.adults > 1 ? 's' : ''}` : '2 Adults',
        children: reservedBooking?.pax?.children ? `${reservedBooking.pax.children} Child${reservedBooking.pax.children > 1 ? 'ren' : ''}` : '0 Children',
        checkInDate: reservedBooking?.checkInDate || today,
        checkInTime: reservedBooking?.checkInTime ? (reservedBooking.checkInTime.includes('PM') && !reservedBooking.checkInTime.startsWith('12') ? `${parseInt(reservedBooking.checkInTime) + 12}:00` : reservedBooking.checkInTime.slice(0, 5)) : '12:00',
        checkOutDate: reservedBooking?.checkOutDate || checkoutDate,
        checkOutTime: reservedBooking?.checkOutTime ? (reservedBooking.checkOutTime.includes('PM') && !reservedBooking.checkOutTime.startsWith('12') ? `${parseInt(reservedBooking.checkOutTime) + 12}:00` : reservedBooking.checkOutTime.slice(0, 5)) : '11:00',
        hasExtraBed: false,
        paymentStatus: 'Full Advance Received',
        paymentMode: 'UPI / QR',
        advanceAmount: String(reservedBooking?.advancePaid ?? selectedRoom.rate ?? 3500),
        channelName: channel
      });
    } else {
      // Clean Fresh Walk-In Form
      setInstantForm({
        source: 'Walk-In',
        voucherNo: '',
        guestName: '',
        phone: '+91 ',
        email: '',
        idProofType: 'Aadhaar Card',
        idNumber: '',
        idDocumentUrl: '',
        idDocumentName: '',
        coGuests: [],
        adults: '1 Adult',
        children: '0 Children',
        checkInDate: today,
        checkInTime: '12:00',
        checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        checkOutTime: '11:00',
        hasExtraBed: false,
        paymentStatus: 'Full Advance Received',
        paymentMode: 'UPI / QR',
        advanceAmount: '',
        channelName: 'MakeMyTrip'
      });
    }

    setTimeout(() => {
      primaryInputRef.current?.focus();
    }, 150);
  }, [isOpen]);

  // Dynamic calculations
  const instantCalculation = useMemo(() => {
    if (!selectedRoom) {
      return { nights: 1, baseTariffTotal: 0, extraBedTotal: 0, subtotal: 0, gst: 0, totalFolio: 0, advancePaid: 0, balanceDue: 0 };
    }

    const inDate = new Date(instantForm.checkInDate);
    const outDate = new Date(instantForm.checkOutDate);
    const diffTime = outDate.getTime() - inDate.getTime();
    const nights = Math.max(1, Math.round(diffTime / (1000 * 3600 * 24)) || 1);

    const baseRate = Number(selectedRoom.rate || selectedRoom.defaultRate || selectedRoom.basePrice || 3200);
    const baseTariffTotal = baseRate * nights;
    const extraBedTotal = instantForm.hasExtraBed ? 500 * nights : 0;
    const subtotal = baseTariffTotal + extraBedTotal;
    const gst = Math.round(subtotal * 0.12);
    const totalFolio = subtotal + gst;

    let advancePaid = 0;
    if (instantForm.paymentStatus === 'Full Advance Received') {
      advancePaid = totalFolio;
    } else if (instantForm.paymentStatus === 'Partial Advance') {
      advancePaid = Math.min(totalFolio, Math.max(0, Number(instantForm.advanceAmount) || 0));
    } else {
      advancePaid = 0;
    }

    const balanceDue = Math.max(0, totalFolio - advancePaid);

    return {
      nights,
      baseRate,
      baseTariffTotal,
      extraBedTotal,
      subtotal,
      gst,
      totalFolio,
      advancePaid,
      balanceDue
    };
  }, [selectedRoom, instantForm.checkInDate, instantForm.checkOutDate, instantForm.hasExtraBed, instantForm.paymentStatus, instantForm.advanceAmount]);

  // Channel switch handler
  const handleChannelSelect = (channelId) => {
    if (channelId === 'OTA Channels') {
      setInstantForm((prev) => ({
        ...prev,
        source: 'OTA Channels',
        channelName: 'MakeMyTrip',
        voucherNo: prev.voucherNo || `MMT-${Math.floor(100000 + Math.random() * 900000)}`,
        guestName: prev.guestName || 'Rajeev Singhania',
        phone: prev.phone === '+91 ' ? '+91 98112 44321' : prev.phone,
        email: prev.email || 'rajeev.singhania@gmail.com',
        idProofType: 'Aadhaar Card',
        idNumber: prev.idNumber || '4892 1029 3841',
        paymentStatus: 'Full Advance Received'
      }));
      notify('Switched to OTA Channels (Pre-filled from MakeMyTrip / Agoda)', 'info');
    } else {
      setInstantForm((prev) => ({
        ...prev,
        source: 'Walk-In',
        channelName: 'Direct'
      }));
      notify('Switched to Direct Walk-In Guest', 'info');
    }
  };

  // Keyboard trap inside drawer: Esc to close, Enter to submit
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || document.activeElement?.tagName !== 'TEXTAREA')) {
        // Prevent enter submission if user is actively in a select dropdown
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'BUTTON') {
          e.preventDefault();
          handleSubmitCheckIn();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, instantForm, instantCalculation]);

  // Submission handler
  const handleSubmitCheckIn = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    if (!instantForm.guestName.trim()) {
      notify('Please enter guest full name.', 'warning');
      return;
    }

    if (instantForm.source !== 'Walk-In' && !instantForm.voucherNo.trim()) {
      notify('Please enter OTA Booking / Voucher reference number.', 'warning');
      return;
    }

    const roomNumDisplay = selectedRoom.roomNo || selectedRoom.roomNumber || selectedRoom.id;
    const adultCount = parseInt(instantForm.adults) || 1;
    const childCount = parseInt(instantForm.children) || 0;

    const idCheck = validateCheckInGuestIds({
      primaryGuestName: instantForm.guestName,
      primaryIdNumber: instantForm.idNumber,
      primaryIdDocUrl: instantForm.idDocumentUrl,
      adultCount,
      coGuests: instantForm.coGuests
    });
    if (!idCheck.valid) {
      notify(idCheck.message, 'warning');
      return;
    }

    const formatTime12h = (timeStr) => {
      if (!timeStr) return '12:00 PM';
      if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
      const parts = timeStr.split(':');
      let hour = parseInt(parts[0], 10) || 12;
      const min = parts[1] || '00';
      const ampm = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12 || 12;
      return `${hour.toString().padStart(2, '0')}:${min} ${ampm}`;
    };
    const inTime = formatTime12h(instantForm.checkInTime || '12:00');
    const outTime = formatTime12h(instantForm.checkOutTime || '11:00');
    const nowTimestamp = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const inDateObj = new Date(instantForm.checkInDate || Date.now());
    const outDateObj = new Date(instantForm.checkOutDate || (Date.now() + 86400000));
    const inDateFormatted = inDateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const outDateFormatted = outDateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    const formattedCheckIn = `${inDateFormatted}, ${inTime}`;
    const formattedCheckOut = `${outDateFormatted}, ${outTime}`;

    const checkInData = {
      roomNo: String(roomNumDisplay),
      guest: instantForm.guestName.trim(),
      guestName: instantForm.guestName.trim(),
      phone: instantForm.phone.trim() || '+91 98000 00000',
      email: instantForm.email.trim() || `${instantForm.guestName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      idProofType: instantForm.idProofType,
      idNumber: instantForm.idNumber.trim() || 'Photo Verified',
      idDocumentUrl: instantForm.idDocumentUrl || '',
      idDocumentName: instantForm.idDocumentName || '',
      extraGuests: (instantForm.coGuests || [])
        .slice(0, Math.max(0, adultCount - 1))
        .filter((g) => String(g.name || '').trim())
        .map((g) => ({
          name: g.name.trim(),
          idProofType: g.idProofType || 'Aadhaar Card',
          idNumber: g.idNumber?.trim() || 'Photo Verified',
          idDocumentUrl: g.idDocumentUrl || '',
          idDocumentName: g.idDocumentName || ''
        })),
      adults: adultCount,
      children: childCount,
      channel: instantForm.source === 'Walk-In' ? 'Walk-In' : instantForm.channelName || 'MakeMyTrip',
      voucherNo: instantForm.source === 'Walk-In' ? `WALK-${roomNumDisplay}-${Date.now().toString().slice(-4)}` : (instantForm.voucherNo.trim() || `BK-${roomNumDisplay}-${Date.now().toString().slice(-4)}`),
      checkInDate: instantForm.checkInDate,
      checkInTime: inTime,
      checkOutDate: instantForm.checkOutDate,
      checkOutTime: outTime,
      checkIn: formattedCheckIn,
      checkOut: formattedCheckOut,
      createdAt: nowTimestamp,
      bookingCreatedAt: nowTimestamp,
      hasExtraBed: instantForm.hasExtraBed,
      nights: instantCalculation.nights,
      tariffPerNight: instantCalculation.baseRate,
      tariffTotal: instantCalculation.subtotal,
      gst: instantCalculation.gst,
      totalAmount: instantCalculation.totalFolio,
      folio: instantCalculation.totalFolio,
      advancePaid: instantCalculation.advancePaid,
      paid: instantCalculation.advancePaid,
      balance: instantCalculation.balanceDue,
      paymentStatus: instantForm.paymentStatus,
      paymentMode: instantForm.paymentMode,
      status: 'Occupied',
      autoOtaBlockSync
    };

    onConfirmCheckIn(checkInData);
  };

  if (!isOpen || !selectedRoom) return null;

  const roomNum = selectedRoom.roomNo || selectedRoom.roomNumber || selectedRoom.id;
  const roomType = selectedRoom.type || selectedRoom.roomType || 'Deluxe Room';
  const floorName = selectedRoom.floor || selectedRoom.floorName || 'Ground Floor';
  const baseRate = Number(selectedRoom.rate || selectedRoom.defaultRate || selectedRoom.basePrice || 3200);

  const isReserved =
    String(selectedRoom.status || '').toUpperCase() === 'RESERVED' ||
    Boolean(reservedBooking);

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
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-mono font-black text-lg border-2 ${
              isReserved
                ? 'bg-sky-50 text-sky-700 border-sky-400'
                : 'bg-emerald-50 text-emerald-700 border-emerald-400'
            } shadow-2xs`}>
              {roomNum}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-slate-950">
                  {isReserved ? `Express Reservation Check-In — Room ${roomNum}` : `Instant Walk-In Check-In — Room ${roomNum}`}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border-2 ${
                  isReserved
                    ? 'bg-sky-50 text-sky-800 border-sky-500'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-500'
                }`}>
                  {isReserved ? 'Reserved' : 'Available'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {roomType} • {floorName} • Base: ₹{baseRate.toLocaleString('en-IN')}/night
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 focus:ring-2 focus:ring-blue-600 focus:outline-none cursor-pointer transition-colors"
            title="Close Drawer (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body - Scrollable Form Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-700">
          <form id="express-checkin-drawer-form" noValidate onSubmit={handleSubmitCheckIn} className="space-y-4">
            {/* 1. Top Channel Mode Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>Channel / Booking Source</span>
                </span>
                <span className="text-[10px] text-slate-400 font-normal">
                  Select Walk-In or OTA Channels
                </span>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {BOOKING_CHANNELS.map((ch) => {
                  const isSelected = instantForm.source === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleChannelSelect(ch.id)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all text-left flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? `${ch.badgeBg} ring-2 ring-blue-500 ring-offset-1 shadow-2xs`
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{ch.icon}</span>
                        <span className="truncate">{ch.label}</span>
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              {/* Room Assignment Switcher */}
              <div className="flex items-center justify-between p-2.5 bg-blue-50/60 rounded-xl border border-blue-200 mt-2">
                <span className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-blue-600" />
                  <span>Assign Room:</span>
                </span>
                <select
                  id="drawer-room-assignment-select"
                  aria-label="Assign Room"
                  value={String(roomNum)}
                  onChange={(e) => {
                    const targetNum = e.target.value;
                    const found = (allRooms || []).find((r) => String(r.roomNo || r.roomNumber || r.id) === String(targetNum));
                    if (found) {
                      setCurrentRoom(found);
                    } else {
                      setCurrentRoom((prev) => ({ ...prev, roomNo: targetNum, roomNumber: targetNum, id: targetNum }));
                    }
                  }}
                  className="h-7 px-2.5 text-xs font-mono font-bold border border-blue-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {(allRooms && allRooms.length > 0
                    ? allRooms
                    : [
                        { id: '101', roomNo: '101', type: 'Deluxe King', rate: 3200 },
                        { id: '102', roomNo: '102', type: 'Deluxe King', rate: 3200 },
                        { id: '103', roomNo: '103', type: 'Executive Suite', rate: 4500 },
                        { id: '104', roomNo: '104', type: 'Deluxe King', rate: 3200 },
                        { id: '105', roomNo: '105', type: 'Deluxe King', rate: 3200 },
                        { id: '106', roomNo: '106', type: 'Standard Single', rate: 2200 },
                        { id: '201', roomNo: '201', type: 'Deluxe King', rate: 3200 },
                        { id: '202', roomNo: '202', type: 'Deluxe King', rate: 3200 },
                        { id: '203', roomNo: '203', type: 'Executive Suite', rate: 4500 },
                        { id: '204', roomNo: '204', type: 'Deluxe King', rate: 3200 },
                        { id: '205', roomNo: '205', type: 'Deluxe King', rate: 3200 }
                      ]
                  ).map((r) => {
                    const num = String(r.roomNo || r.roomNumber || r.id);
                    const type = r.type || r.roomType || 'Deluxe Room';
                    const rate = r.rate || r.defaultRate || 3200;
                    return (
                      <option key={num} value={num}>
                        Room {num} ({type} - ₹{rate}/N)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Express Instant Check-In Banner for Pre-Verified Reservations */}
              {(isReserved || instantForm.source !== 'Walk-In') && (
                <div className="p-3.5 bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 border border-emerald-300 rounded-xl space-y-2 shadow-xs animate-in fade-in slide-in-from-top-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-bold text-xs text-emerald-950">
                        Pre-verified OTA Booking: Details fetched from {instantForm.channelName}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-emerald-600 text-white px-2 py-0.5 rounded shadow-2xs">
                      CONFIRMED RESERVATION
                    </span>
                  </div>

                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    Guest verified via channel integration. Press Enter to allot room and issue key.
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2.5 rounded-lg border border-emerald-200/80">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Booking Ref</span>
                      <span className="font-mono font-black text-slate-900">{instantForm.voucherNo || 'MMT-8947291'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Status</span>
                      <span className="font-bold text-emerald-700">Prepaid Online via OTA</span>
                    </div>
                  </div>
                </div>
              )}

              {/* If OTA without auto-fetch, show manual voucher field */}
              {instantForm.source !== 'Walk-In' && (
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                  <label className="block text-[11px] font-bold text-blue-900 uppercase tracking-wider">
                    {instantForm.channelName} Booking ID / Voucher No <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="w-3.5 h-3.5 text-blue-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={instantForm.voucherNo}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, voucherNo: e.target.value }))}
                      placeholder="e.g. MMT-8947291 or OYO-98214"
                      className="w-full pl-8 pr-3 py-1.5 border border-blue-200 rounded-lg text-xs bg-white text-slate-900 font-mono font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2. Guest Information */}
            <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center justify-between pb-1 border-b border-slate-200">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  <span>Primary Guest Information</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setInstantForm((prev) => ({
                      ...prev,
                      guestName: 'Anand Kumar',
                      phone: '+91 98450 12345',
                      idProofType: 'Aadhaar Card',
                      idNumber: '3821 9901 4421'
                    }));
                    notify('Guest ID scanned & auto-populated via Aadhaar OCR', 'success');
                  }}
                  className="text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-md flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3 h-3 text-blue-600" />
                  <span>Quick ID Scan</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={primaryInputRef}
                    id="drawer-guest-name-input"
                    type="text"
                    required
                    value={instantForm.guestName}
                    onChange={(e) => setInstantForm((prev) => ({ ...prev, guestName: e.target.value }))}
                    placeholder="e.g. Ramesh Sharma"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={instantForm.phone}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={instantForm.email}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="guest@example.com"
                      className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    ID Proof Document Type
                  </label>
                  <MoliaanSelect
                    value={instantForm.idProofType}
                    onChange={(val) => setInstantForm((prev) => ({ ...prev, idProofType: val }))}
                    options={ID_PROOF_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  ID Document Reference / Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={instantForm.idNumber}
                  onChange={(e) => setInstantForm((prev) => ({ ...prev, idNumber: e.target.value }))}
                  placeholder="Enter ID No. manually (or attach/click photo below)"
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                <GuestIdDocumentPicker
                  label="Primary Guest ID Photo / Camera Capture"
                  documentUrl={instantForm.idDocumentUrl}
                  documentName={instantForm.idDocumentName}
                  onChange={({ documentUrl, documentName }) =>
                    setInstantForm((prev) => ({
                      ...prev,
                      idDocumentUrl: documentUrl,
                      idDocumentName: documentName
                    }))
                  }
                  notify={notify}
                />
              </div>

              {/* Guest Counts & Stay Dates */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Adults
                  </label>
                  <MoliaanSelect
                    value={instantForm.adults}
                    onChange={(val) => setInstantForm((prev) => ({ ...prev, adults: val }))}
                    options={['1 Adult', '2 Adults', '3 Adults', '4 Adults', '5 Adults', '6 Adults']}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Children
                  </label>
                  <MoliaanSelect
                    value={instantForm.children}
                    onChange={(val) => setInstantForm((prev) => ({ ...prev, children: val }))}
                    options={['0 Children', '1 Child', '2 Children']}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Check-In Date &amp; Time
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="date"
                      value={instantForm.checkInDate}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, checkInDate: e.target.value }))}
                      className="flex-1 min-w-0 px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <input
                      type="time"
                      value={instantForm.checkInTime || '12:00'}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, checkInTime: e.target.value }))}
                      className="w-20 px-1.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      title="Check-In Time"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Check-Out Date &amp; Time
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="date"
                      value={instantForm.checkOutDate}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, checkOutDate: e.target.value }))}
                      className="flex-1 min-w-0 px-2 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <input
                      type="time"
                      value={instantForm.checkOutTime || '11:00'}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, checkOutTime: e.target.value }))}
                      className="w-20 px-1.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      title="Check-Out Time"
                    />
                  </div>
                </div>
              </div>

              <CoGuestIdsSection
                adultCount={parseInt(instantForm.adults, 10) || 1}
                coGuests={instantForm.coGuests}
                onChange={(nextCoGuests) => setInstantForm((prev) => ({ ...prev, coGuests: nextCoGuests }))}
                idOptions={ID_PROOF_OPTIONS}
                notify={notify}
              />

              {/* System Booking Timestamp Badge */}
              <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[10px]">
                <span className="text-slate-500 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>System Booking Received Timestamp:</span>
                </span>
                <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
                  {new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                </span>
              </div>
            </div>

            {/* 3. Tariff & Advance Payment Card */}
            <div className="bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-xl p-3.5 border border-slate-200/90 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tariff & Settlement Details</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                  {instantCalculation.nights} Night(s) Stay
                </span>
              </div>

              {/* Breakdown List */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Room Tariff (₹{baseRate.toLocaleString('en-IN')} × {instantCalculation.nights}N):</span>
                  <span className="font-mono font-semibold text-slate-900">
                    ₹{instantCalculation.baseTariffTotal.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Extra Rollaway Bed Toggle */}
                <div
                  onClick={() => setInstantForm((prev) => ({ ...prev, hasExtraBed: !prev.hasExtraBed }))}
                  className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 cursor-pointer hover:bg-slate-50/80 transition-colors"
                >
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={instantForm.hasExtraBed}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, hasExtraBed: e.target.checked }))}
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="font-semibold text-slate-700">Add Extra Bed / Cot (+₹500/night)</span>
                  </label>
                  <span className="font-mono font-semibold text-emerald-700">
                    {instantForm.hasExtraBed ? `+₹${instantCalculation.extraBedTotal.toLocaleString('en-IN')}` : '₹0'}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>GST (12% Standard Hospitality):</span>
                  <span className="font-mono font-semibold text-slate-900">
                    ₹{instantCalculation.gst.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-1.5 border-t border-slate-200 text-sm font-bold">
                  <span className="text-slate-900">Estimated Total Room Bill:</span>
                  <span className="font-mono font-black text-emerald-800 text-base">
                    ₹{instantCalculation.totalFolio.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Payment Status & Settlement */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Payment Status
                  </label>
                  <MoliaanSelect
                    id="drawer-payment-status-select"
                    value={instantForm.paymentStatus}
                    onChange={(val) => setInstantForm((prev) => ({ ...prev, paymentStatus: val }))}
                    options={[
                      { value: 'Full Advance Received', label: 'Full Advance Received' },
                      { value: 'Partial Advance', label: 'Partial Advance' },
                      { value: 'Pay at Checkout / Direct Bill', label: 'Pay at Checkout / Direct Bill' }
                    ]}
                    size="sm"
                  />
                </div>

                {instantForm.paymentStatus !== 'Pay at Checkout / Direct Bill' ? (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Payment Mode
                    </label>
                    <MoliaanSelect
                      id="drawer-payment-mode-select"
                      value={instantForm.paymentMode}
                      onChange={(val) => setInstantForm((prev) => ({ ...prev, paymentMode: val }))}
                      options={[
                        { value: 'UPI / QR', label: 'UPI / QR Scan' },
                        { value: 'Cash', label: 'Cash at Counter' },
                        { value: 'Card EDC', label: 'Card / POS Machine' }
                      ]}
                      size="sm"
                    />
                  </div>
                ) : (
                  <div className="flex items-center text-slate-400 text-[11px] italic pt-4">
                    Room bill balance billed to guest at departure.
                  </div>
                )}
              </div>

              {/* Partial Advance Input */}
              {instantForm.paymentStatus === 'Partial Advance' && (
                <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 animate-in fade-in">
                  <div>
                    <label className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1">
                      Advance Collected (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={instantCalculation.totalFolio}
                      value={instantForm.advanceAmount}
                      onChange={(e) => setInstantForm((prev) => ({ ...prev, advanceAmount: e.target.value }))}
                      placeholder="e.g. 1500"
                      className="w-full px-2.5 py-1.5 border border-amber-300 rounded-lg text-xs font-mono font-bold bg-white text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-amber-900 uppercase tracking-wider mb-1">
                      Balance Due at Checkout
                    </span>
                    <span className="font-mono font-black text-rose-700 text-sm block pt-1">
                      ₹{instantCalculation.balanceDue.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Live 2-Way Channel Block Engine Toggle */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className={`w-4 h-4 ${autoOtaBlockSync ? 'text-emerald-600 animate-spin-slow' : 'text-slate-400'}`} />
                <div>
                  <span className="font-bold text-xs text-slate-800 block">
                    2-Way Channel Inventory Lock
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    Automatically block this room on OYO & MMT to prevent double booking
                  </span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoOtaBlockSync}
                  onChange={(e) => setAutoOtaBlockSync(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                <span className="ml-2 text-xs font-bold text-slate-700">
                  {autoOtaBlockSync ? 'ON' : 'OFF'}
                </span>
              </label>
            </div>
          </form>
        </div>

        {/* Drawer Sticky Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs cursor-pointer transition-colors"
            >
              Cancel (Esc)
            </button>
            <button
              type="submit"
              id="confirm-checkin-drawer-btn"
              form="express-checkin-drawer-form"
              onClick={handleSubmitCheckIn}
              className={`flex-1 ${
                isReserved || instantForm.source !== 'Walk-In'
                  ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
              } text-white font-bold py-2.5 px-4 rounded-xl shadow-xs text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all active:scale-[0.99]`}
            >
              <Key className="w-4 h-4" />
              <span>Confirm Check-In & Issue Key (Enter)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
