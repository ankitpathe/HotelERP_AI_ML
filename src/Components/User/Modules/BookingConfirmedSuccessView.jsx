import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import { scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import {
  Check,
  CheckCircle2,
  Calendar,
  Bed,
  Printer,
  Mail,
  MoreHorizontal,
  ChevronDown,
  User,
  CreditCard,
  Utensils,
  Calculator,
  Receipt,
  FileText,
  Shuffle,
  Building2,
  ExternalLink,
  X,
  Phone,
  MessageSquare,
  ShieldCheck,
  MapPin,
  Clock,
  Sparkles,
  Download,
  AlertTriangle
} from 'lucide-react';

// Corporate Focus Ring Token
const FOCUS_TOKEN = 'ring-2 ring-blue-500 ring-offset-1 border-blue-500 outline-none transition-all';

export const BookingConfirmedSuccessView = ({
  bookingData = {},
  onNewBooking,
  onEditStep,
  notify
}) => {
  const navigate = useNavigate();

  // Active Spatial Focus Key
  // Valid keys:
  // Top strip: 'btn-print' | 'btn-email' | 'btn-whatsapp' | 'btn-more'
  // Cards: 'edit-guest' | 'link-guest-details' | 'edit-payment' | 'edit-stay' | 'edit-room' | 'edit-addons' | 'card-summary'
  // Bottom launchpad: 'next-create' | 'next-folio' | 'next-modify' | 'next-calendar' | 'next-frontdesk'
  const [focusedKey, setFocusedKey] = useState('btn-print');

  // Interactive Modals and Popovers
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showAdditionalGuestModal, setShowAdditionalGuestModal] = useState(false);
  const [showPrintFolioModal, setShowPrintFolioModal] = useState(false);

  // References Dictionary for Spatial Arrow Navigation
  const elementRefs = useRef({});

  // Resolve consolidated booking parameters with 1:1 luxury fallbacks
  const bookingNumber = bookingData.bookingNumber || 'BKG-20260918-0042';
  const bookingTimestamp = bookingData.bookingTimestamp || '18 Sep 2026 04:28 PM';
  const roomNumber = bookingData.roomNumber || '101';
  const roomType = bookingData.roomType || 'Deluxe';
  const ratePlan = bookingData.ratePlan || 'Best Available Rate';
  const primaryGuestName = bookingData.guestName || 'Amit Verma';
  const phone = bookingData.phone || '9876543210';
  const email = bookingData.email || 'amit.verma@email.com';
  const address = bookingData.address || 'Indore, Madhya Pradesh';
  const idProof = bookingData.idProof || 'Aadhar Card (XXXX-1234)';
  const additionalGuestsCount = bookingData.additionalGuestsCount || '1 Guest';
  const checkIn = bookingData.checkIn || '18 Sep 2026 (Thu) • 02:00 PM';
  const checkOut = bookingData.checkOut || '20 Sep 2026 (Sat) • 11:00 AM';
  const nights = bookingData.nights || 2;
  const adults = bookingData.adults || 2;
  const children = bookingData.children || 0;
  const amountPaid = bookingData.amountPaid || '5,000';
  const paymentMethod = bookingData.paymentMethod || 'UPI';
  const transactionId = bookingData.transactionId || 'UPI1234567890';
  const paymentDate = bookingData.paymentDate || '18 Sep 2026 04:20 PM';
  const remarks = bookingData.remarks || 'Advance for booking';

  // Financial values
  const roomCharges = bookingData.roomCharges || '10,000';
  const mealPlanCharges = bookingData.mealPlanCharges || '0';
  const hasMealPlanCharges = Number(String(mealPlanCharges).replace(/,/g, '')) > 0;
  const addonsTotal = bookingData.addonsTotal || '620';
  const subtotal = bookingData.subtotal || '10,620';
  const taxes = bookingData.taxes || '2,000';
  const totalBookingAmount = bookingData.totalBookingAmount || '12,620';
  const balance = bookingData.balance || '7,620';

  // Spatial Navigation 2D Layout Map
  const SPATIAL_MAP = {
    // Top Action Strip
    'btn-print': { right: 'btn-email', down: 'edit-guest', left: 'btn-print', up: 'btn-print' },
    'btn-email': { left: 'btn-print', right: 'btn-whatsapp', down: 'edit-stay', up: 'btn-email' },
    'btn-whatsapp': { left: 'btn-email', right: 'btn-more', down: 'edit-room', up: 'btn-whatsapp' },
    'btn-more': { left: 'btn-whatsapp', right: 'btn-more', down: 'card-summary', up: 'btn-more' },

    // Column 1
    'edit-guest': { up: 'btn-print', down: 'link-guest-details', right: 'edit-stay', left: 'edit-guest' },
    'link-guest-details': { up: 'edit-guest', down: 'edit-payment', right: 'edit-room', left: 'link-guest-details' },
    'edit-payment': { up: 'link-guest-details', down: 'next-create', right: 'edit-addons', left: 'edit-payment' },

    // Column 2
    'edit-stay': { up: 'btn-email', down: 'edit-room', left: 'edit-guest', right: 'card-summary' },
    'edit-room': { up: 'edit-stay', down: 'edit-addons', left: 'link-guest-details', right: 'card-summary' },
    'edit-addons': { up: 'edit-room', down: 'next-modify', left: 'edit-payment', right: 'card-summary' },

    // Column 3
    'card-summary': { up: 'btn-more', down: 'next-calendar', left: 'edit-stay', right: 'card-summary' },

    // Bottom Launchpad
    'next-create': { up: 'edit-payment', right: 'next-folio', left: 'next-create', down: 'next-create' },
    'next-folio': { up: 'edit-payment', left: 'next-create', right: 'next-modify', down: 'next-folio' },
    'next-modify': { up: 'edit-addons', left: 'next-folio', right: 'next-calendar', down: 'next-modify' },
    'next-calendar': { up: 'card-summary', left: 'next-modify', right: 'next-frontdesk', down: 'next-calendar' },
    'next-frontdesk': { up: 'card-summary', left: 'next-calendar', right: 'next-frontdesk', down: 'next-frontdesk' }
  };

  // Helper to shift focus cleanly to an element key
  const focusElement = useCallback((key) => {
    if (!key) return;
    setFocusedKey(key);
    const targetEl = elementRefs.current[key];
    if (targetEl) {
      targetEl.focus();
      scrollElementIntoSafeView(targetEl);
    }
  }, []);

  // Auto-focus 'btn-print' on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      focusElement('btn-print');
    }, 80);
    return () => clearTimeout(timer);
  }, [focusElement]);

  // Actions
  const handlePrint = useCallback(() => {
    setShowPrintFolioModal(true);
    if (notify) notify('Opening official booking confirmation voucher...', 'info');
  }, [notify]);

  const handleSendEmail = useCallback(() => {
    if (notify) {
      notify(`Confirmation receipt sent to ${email} successfully!`, 'success');
    }
  }, [email, notify]);

  const handleSendWhatsApp = useCallback(() => {
    if (notify) {
      notify(`WhatsApp booking voucher & check-in QR sent to +91 ${phone}!`, 'success');
    }
  }, [phone, notify]);

  // 100% Mouse-Free Keyboard Controller
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If modal is open, let modal handle Escape
      if (showAdditionalGuestModal || showPrintFolioModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowAdditionalGuestModal(false);
          setShowPrintFolioModal(false);
        }
        return;
      }

      // Close More dropdown if open and user presses Escape
      if (showMoreMenu && e.key === 'Escape') {
        e.preventDefault();
        setShowMoreMenu(false);
        return;
      }

      // Global Hotkeys
      if (e.key === 'F7') {
        e.preventDefault();
        handlePrint();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/front-desk');
        return;
      }

      // Spatial Arrow Traversal
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const dir = e.key.replace('Arrow', '').toLowerCase();
        const nextKey = SPATIAL_MAP[focusedKey]?.[dir];
        if (nextKey) {
          focusElement(nextKey);
        }
        return;
      }

      // Enter Execution
      if (e.key === 'Enter') {
        e.preventDefault();
        switch (focusedKey) {
          case 'btn-print':
            handlePrint();
            break;
          case 'btn-email':
            handleSendEmail();
            break;
          case 'btn-whatsapp':
            handleSendWhatsApp();
            break;
          case 'btn-more':
            setShowMoreMenu((prev) => !prev);
            break;
          case 'edit-guest':
            if (onEditStep) onEditStep(2);
            break;
          case 'link-guest-details':
            setShowAdditionalGuestModal(true);
            break;
          case 'edit-payment':
            if (onEditStep) onEditStep(3);
            break;
          case 'edit-stay':
            if (onEditStep) onEditStep(1);
            break;
          case 'edit-room':
            if (onEditStep) onEditStep(2);
            break;
          case 'edit-addons':
            if (onEditStep) onEditStep(2);
            break;
          case 'card-summary':
            handlePrint();
            break;
          case 'next-create':
            if (onNewBooking) onNewBooking();
            break;
          case 'next-folio':
            setShowPrintFolioModal(true);
            break;
          case 'next-modify':
            if (onEditStep) onEditStep(1);
            break;
          case 'next-calendar':
            navigate('/calendar');
            break;
          case 'next-frontdesk':
            navigate('/front-desk');
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    focusedKey,
    showMoreMenu,
    showAdditionalGuestModal,
    showPrintFolioModal,
    focusElement,
    handlePrint,
    handleSendEmail,
    handleSendWhatsApp,
    onEditStep,
    onNewBooking,
    navigate
  ]);

  return (
    <div className="w-full space-y-6 antialiased pb-6">
      {/* =========================================================================
       * 1. HERO CELEBRATION BANNER & KEY IDENTIFIERS
       * ========================================================================= */}
      <div className="text-center pt-2">
        {/* Circular Green Checked Icon */}
        <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-sm ring-4 ring-emerald-100">
          <Check className="w-8 h-8 stroke-[3]" />
        </div>

        {/* Title & Subtitle */}
        <h2 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">Booking Confirmed!</h2>
        <p className="text-xs text-slate-500 mt-0.5 max-w-md mx-auto">
          Reservation has been successfully created and room has been blocked.
        </p>

        {/* Twin Identifiers Strip */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 max-w-xl mx-auto flex items-center justify-around mt-4 shadow-2xs">
          {/* Left Item: Booking Number */}
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Booking Number</div>
              <div className="text-base font-bold font-mono text-slate-900">{bookingNumber}</div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{bookingTimestamp}</span>
              </div>
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="h-10 w-[1px] bg-slate-200" />

          {/* Right Item: Room Blocked */}
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <Bed className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Room Blocked</div>
              <div className="text-base font-bold text-slate-900">Room {roomNumber}</div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{roomType} Room</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 2. FAST COMMUNICATION & PRINT ACTION BAR
       * ========================================================================= */}
      <div className="flex items-center justify-end gap-2.5 relative">
        {/* 1. Print Confirmation (F7) */}
        <button
          ref={(el) => (elementRefs.current['btn-print'] = el)}
          type="button"
          onClick={handlePrint}
          onFocus={() => setFocusedKey('btn-print')}
          className={`bg-white border border-blue-300 text-blue-700 hover:bg-blue-50 text-xs font-semibold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors ${
            focusedKey === 'btn-print' ? FOCUS_TOKEN : ''
          }`}
        >
          <Printer className="w-4 h-4 text-blue-600" />
          <span>Print Confirmation</span>
          <ShortcutBadge variant="primary" size="xs">F7</ShortcutBadge>
        </button>

        {/* 2. Send Email */}
        <button
          ref={(el) => (elementRefs.current['btn-email'] = el)}
          type="button"
          onClick={handleSendEmail}
          onFocus={() => setFocusedKey('btn-email')}
          className={`bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors ${
            focusedKey === 'btn-email' ? FOCUS_TOKEN : ''
          }`}
        >
          <Mail className="w-4 h-4 text-slate-500" />
          <span>Send Email</span>
        </button>

        {/* 3. Send WhatsApp */}
        <button
          ref={(el) => (elementRefs.current['btn-whatsapp'] = el)}
          type="button"
          onClick={handleSendWhatsApp}
          onFocus={() => setFocusedKey('btn-whatsapp')}
          className={`bg-white border border-slate-300 text-emerald-700 hover:bg-emerald-50 text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors ${
            focusedKey === 'btn-whatsapp' ? FOCUS_TOKEN : ''
          }`}
        >
          <svg className="w-4 h-4 fill-emerald-600" viewBox="0 0 24 24">
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.634.079-1.895-.444-1.554-.643-2.56-2.221-2.638-2.324-.077-.103-.632-.841-.632-1.603 0-.761.399-1.137.541-1.293.144-.155.314-.194.419-.194.105 0 .21 0 .301.006.098.005.23-.037.36.275.131.314.444 1.082.483 1.161.039.078.066.171.013.276-.052.105-.078.17-.156.262-.078.092-.164.205-.235.276-.078.079-.16.164-.069.32.091.157.406.67 871 1.084.598.533 1.103.698 1.26.776.157.078.249.066.341-.039.092-.105.393-.459.498-.616.105-.157.21-.131.353-.079.144.053.917.433 1.074.512.157.079.262.118.301.184.039.066.039.38-.105.786z"/>
            <path d="M12 2C6.477 2 2 6.477 2 12c0 1.891.524 3.662 1.435 5.176L2 22l4.981-1.306C8.423 21.528 10.148 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2c-1.636 0-3.15-.49-4.418-1.332l-.317-.21-2.966.778.792-2.893-.231-.368A8.156 8.156 0 0 1 3.8 12c0-4.521 3.679-8.2 8.2-8.2 4.521 0 8.2 3.679 8.2 8.2 0 4.521-3.679 8.2-8.2 8.2z"/>
          </svg>
          <span>Send WhatsApp</span>
        </button>

        {/* 4. More Dropdown */}
        <div className="relative">
          <button
            ref={(el) => (elementRefs.current['btn-more'] = el)}
            type="button"
            onClick={() => setShowMoreMenu((prev) => !prev)}
            onFocus={() => setFocusedKey('btn-more')}
            className={`bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer shadow-2xs transition-colors ${
              focusedKey === 'btn-more' ? FOCUS_TOKEN : ''
            }`}
          >
            <MoreHorizontal className="w-4 h-4 text-slate-500" />
            <span className="text-[11px] font-semibold">More</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Floating Dropdown */}
          {showMoreMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-30 py-1 text-xs text-slate-700 animate-in fade-in zoom-in-95 duration-100">
              <button
                type="button"
                onClick={() => {
                  setShowMoreMenu(false);
                  setShowPrintFolioModal(true);
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Download PDF Voucher</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMoreMenu(false);
                  if (notify) notify(`SMS confirmation dispatched to +91 ${phone}`, 'success');
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Send SMS Confirmation</span>
              </button>
              <div className="border-t border-slate-100 my-1" />
              <button
                type="button"
                onClick={() => {
                  setShowMoreMenu(false);
                  if (onEditStep) onEditStep(1);
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
                <span>Modify Booking Dates</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMoreMenu(false);
                  if (notify) notify('Reservation cancellation requested.', 'info');
                }}
                className="w-full text-left px-3 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                <span>Void / Cancel Booking</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
       * 3. CONSOLIDATED DETAILS GRID (3-COLUMN ARCHITECTURE)
       * ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* =======================================================================
         * COLUMN 1 (~33% / 4 Cols on lg)
         * ======================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. Guest Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Guest Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['edit-guest'] = el)}
                type="button"
                onClick={() => onEditStep && onEditStep(2)}
                onFocus={() => setFocusedKey('edit-guest')}
                className={`text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 border border-blue-100 hover:bg-blue-50 px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'edit-guest' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Primary Guest:</span>
                <span className="font-bold text-slate-900">{primaryGuestName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Phone:</span>
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{phone}</span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Check className="w-2.5 h-2.5" />
                    <span>WhatsApp</span>
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Email:</span>
                <span className="font-medium text-slate-800 truncate max-w-[190px]">{email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Address:</span>
                <span className="font-medium text-slate-800">{address}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">ID Proof:</span>
                <span className="font-mono text-slate-800 font-semibold">{idProof}</span>
              </div>
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Additional Guests:</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-800">{additionalGuestsCount}</span>
                  <button
                    ref={(el) => (elementRefs.current['link-guest-details'] = el)}
                    type="button"
                    onClick={() => setShowAdditionalGuestModal(true)}
                    onFocus={() => setFocusedKey('link-guest-details')}
                    className={`text-[10px] font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer ml-1 ${
                      focusedKey === 'link-guest-details' ? FOCUS_TOKEN : ''
                    }`}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Payment Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Payment Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['edit-payment'] = el)}
                type="button"
                onClick={() => onEditStep && onEditStep(3)}
                onFocus={() => setFocusedKey('edit-payment')}
                className={`text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 border border-blue-100 hover:bg-blue-50 px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'edit-payment' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Amount Paid:</span>
                <span className="font-bold text-emerald-700 font-mono text-sm">₹ {amountPaid}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Payment Method:</span>
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                  {paymentMethod}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Transaction ID:</span>
                <span className="font-mono text-slate-800 font-bold">{transactionId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Payment Date:</span>
                <span className="text-slate-700 font-medium">{paymentDate}</span>
              </div>
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Remarks:</span>
                <span className="text-slate-600 italic text-[11px]">{remarks}</span>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================================
         * COLUMN 2 (~35% / 4 Cols on lg)
         * ======================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. Stay Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Stay Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['edit-stay'] = el)}
                type="button"
                onClick={() => onEditStep && onEditStep(1)}
                onFocus={() => setFocusedKey('edit-stay')}
                className={`text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 border border-blue-100 hover:bg-blue-50 px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'edit-stay' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Check-in:</span>
                <span className="font-bold text-slate-900">{checkIn}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Check-out:</span>
                <span className="font-bold text-slate-900">{checkOut}</span>
              </div>
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Duration:</span>
                <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-xs">
                  {nights} Nights
                </span>
              </div>
            </div>
          </div>

          {/* 2. Room Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bed className="w-4 h-4 text-indigo-600" />
                <span>Room Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['edit-room'] = el)}
                type="button"
                onClick={() => onEditStep && onEditStep(2)}
                onFocus={() => setFocusedKey('edit-room')}
                className={`text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 border border-blue-100 hover:bg-blue-50 px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'edit-room' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Room:</span>
                <span className="font-bold text-blue-700 font-mono text-sm">{roomNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Room Type:</span>
                <span className="font-bold text-slate-900">{roomType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Rate Plan:</span>
                <span className="font-medium text-slate-800">{ratePlan}</span>
              </div>
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Adults / Children:</span>
                <span className="font-bold text-slate-900">{adults} / {children}</span>
              </div>
            </div>
          </div>

          {/* 3. Add-ons & Services Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs">
            <div className="text-xs font-bold text-slate-800 flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-600" />
                <span>Add-ons & Services</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['edit-addons'] = el)}
                type="button"
                onClick={() => onEditStep && onEditStep(2)}
                onFocus={() => setFocusedKey('edit-addons')}
                className={`text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 border border-blue-100 hover:bg-blue-50 px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'edit-addons' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Breakfast (2 days):</span>
                <span className="font-mono font-medium text-slate-900">₹ 300</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Room Service:</span>
                <span className="font-mono font-medium text-slate-900">₹ 200</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Transport:</span>
                <span className="font-mono font-medium text-slate-900">₹ 120</span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-bold text-slate-900">
                <span>Total:</span>
                <span className="font-mono text-blue-700">₹ {addonsTotal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================================
         * COLUMN 3 (~32% / 4 Cols on lg - Sticky Ledger)
         * ======================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          {/* Amount Summary Card */}
          <div
            ref={(el) => (elementRefs.current['card-summary'] = el)}
            tabIndex={0}
            onFocus={() => setFocusedKey('card-summary')}
            className={`bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs space-y-3 transition-all ${
              focusedKey === 'card-summary' ? FOCUS_TOKEN : ''
            }`}
          >
            <div className="text-xs font-bold text-slate-800 flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <Calculator className="w-4 h-4 text-blue-600" />
              <span>Amount Summary</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Room Charges ({roomType} Room {roomNumber} - {nights} Nights):</span>
                <span className="font-mono font-semibold text-slate-900">₹ {roomCharges}</span>
              </div>
              {hasMealPlanCharges && (
                <div className="flex items-center justify-between text-slate-600">
                  <span>Meal Plan ({String(mealPlan).split(' ')[0]}):</span>
                  <span className="font-mono font-semibold text-slate-900">₹ {mealPlanCharges}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-600">
                <span>Add-ons & Services:</span>
                <span className="font-mono font-semibold text-slate-900">₹ {addonsTotal}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-mono font-semibold text-slate-900">₹ {subtotal}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Taxes (GST 12%):</span>
                <span className="font-mono font-semibold text-slate-900">₹ {taxes}</span>
              </div>

              {/* Total Highlight */}
              <div className="pt-3 border-t border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Total Booking Amount
                </span>
                <div className="text-2xl font-bold font-mono text-slate-900 mt-0.5">
                  ₹ {totalBookingAmount}
                </div>
              </div>

              {/* Advance Received Card */}
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span className="font-bold text-emerald-800">Advance Received:</span>
                </div>
                <span className="font-mono font-bold text-emerald-700 text-sm">₹ {amountPaid}</span>
              </div>

              {/* Balance (At Booking) */}
              <div className="pt-1 flex items-center justify-between text-xs font-bold text-slate-900">
                <span className="text-slate-600">Balance (At Booking):</span>
                <span className="font-mono text-slate-900 text-sm">₹ {balance}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 4. BOTTOM "WHAT WOULD YOU LIKE TO DO NEXT?" LAUNCHPAD
       * ========================================================================= */}
      <div className="pt-2">
        <h3 className="text-xs font-bold text-slate-600 mb-2">What would you like to do next?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Tile 1: Create Another Booking */}
          <div
            ref={(el) => (elementRefs.current['next-create'] = el)}
            tabIndex={0}
            onClick={() => onNewBooking && onNewBooking()}
            onFocus={() => setFocusedKey('next-create')}
            className={`bg-white border border-slate-200/90 hover:border-blue-500 rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all shadow-xs group ${
              focusedKey === 'next-create' ? FOCUS_TOKEN : ''
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
              <Bed className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                Create Another Booking
              </div>
              <div className="text-[10px] text-slate-400 truncate">Make a new reservation</div>
            </div>
          </div>

          {/* Tile 2: View / Print Folio */}
          <div
            ref={(el) => (elementRefs.current['next-folio'] = el)}
            tabIndex={0}
            onClick={() => setShowPrintFolioModal(true)}
            onFocus={() => setFocusedKey('next-folio')}
            className={`bg-white border border-slate-200/90 hover:border-blue-500 rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all shadow-xs group ${
              focusedKey === 'next-folio' ? FOCUS_TOKEN : ''
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                View / Print Bill
              </div>
              <div className="text-[10px] text-slate-400 truncate">Open guest bill & receipt</div>
            </div>
          </div>

          {/* Tile 3: Modify Booking */}
          <div
            ref={(el) => (elementRefs.current['next-modify'] = el)}
            tabIndex={0}
            onClick={() => onEditStep && onEditStep(1)}
            onFocus={() => setFocusedKey('next-modify')}
            className={`bg-white border border-slate-200/90 hover:border-blue-500 rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all shadow-xs group ${
              focusedKey === 'next-modify' ? FOCUS_TOKEN : ''
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
              <Shuffle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                Modify Booking
              </div>
              <div className="text-[10px] text-slate-400 truncate">Edit this reservation</div>
            </div>
          </div>

          {/* Tile 4: Add to Calendar */}
          <div
            ref={(el) => (elementRefs.current['next-calendar'] = el)}
            tabIndex={0}
            onClick={() => navigate('/calendar')}
            onFocus={() => setFocusedKey('next-calendar')}
            className={`bg-white border border-slate-200/90 hover:border-blue-500 rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all shadow-xs group ${
              focusedKey === 'next-calendar' ? FOCUS_TOKEN : ''
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                Add to Calendar
              </div>
              <div className="text-[10px] text-slate-400 truncate">Block dates in calendar</div>
            </div>
          </div>

          {/* Tile 5: Go to Front Desk */}
          <div
            ref={(el) => (elementRefs.current['next-frontdesk'] = el)}
            tabIndex={0}
            onClick={() => navigate('/front-desk')}
            onFocus={() => setFocusedKey('next-frontdesk')}
            className={`bg-white border border-slate-200/90 hover:border-blue-500 rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all shadow-xs group ${
              focusedKey === 'next-frontdesk' ? FOCUS_TOKEN : ''
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                Go to Front Desk
              </div>
              <div className="text-[10px] text-slate-400 truncate">Return to dashboard</div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * MODAL 1: ADDITIONAL GUEST DETAILS
       * ========================================================================= */}
      {showAdditionalGuestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Additional Guest Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdditionalGuestModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Guest 1:</span>
                  <span className="font-bold text-slate-900">Mrs. Meera Verma</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Relationship:</span>
                  <span className="font-semibold text-slate-800">Spouse</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Phone:</span>
                  <span className="font-mono text-slate-800">+91 98231 44511</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">ID Proof:</span>
                  <span className="font-mono text-slate-800 font-semibold">Aadhaar (4821 9920 1143)</span>
                </div>
              </div>
            </div>

            <div className="p-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowAdditionalGuestModal(false)}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: PRINT FOLIO CONFIRMATION VOUCHER
       * ========================================================================= */}
      {showPrintFolioModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Pro-forma Document Header */}
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs uppercase font-extrabold tracking-widest text-blue-700">
                  Moliaan Hotel & Suites
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">Booking Confirmation Voucher</h2>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  Ref: {bookingNumber} • Issued on {bookingTimestamp}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintFolioModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Voucher Body */}
            <div className="grid grid-cols-2 gap-4 text-xs p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 font-semibold block uppercase text-[10px]">Guest Information</span>
                <div className="font-bold text-slate-900 text-sm mt-0.5">{primaryGuestName}</div>
                <div className="text-slate-600 mt-0.5">{phone} • {email}</div>
                <div className="text-slate-500 text-[11px] mt-0.5">{address}</div>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block uppercase text-[10px]">Stay Allocation</span>
                <div className="font-bold text-slate-900 text-sm mt-0.5">Room {roomNumber} ({roomType})</div>
                <div className="text-slate-600 mt-0.5">{checkIn}</div>
                <div className="text-slate-600">to {checkOut} ({nights} Nights)</div>
              </div>
            </div>

            {/* Financial Ledger */}
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <div className="bg-slate-100 p-2.5 font-bold text-slate-700 grid grid-cols-12">
                <span className="col-span-8">Description</span>
                <span className="col-span-4 text-right">Amount (INR)</span>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="p-2.5 grid grid-cols-12 text-slate-600">
                  <span className="col-span-8">Room Tariff ({roomType} - {nights} Nights)</span>
                  <span className="col-span-4 text-right font-mono font-semibold">₹ {roomCharges}</span>
                </div>
                {hasMealPlanCharges && (
                  <div className="p-2.5 grid grid-cols-12 text-slate-600">
                    <span className="col-span-8">Meal Plan ({String(mealPlan).split(' ')[0]} - {nights} Nights)</span>
                    <span className="col-span-4 text-right font-mono font-semibold">₹ {mealPlanCharges}</span>
                  </div>
                )}
                <div className="p-2.5 grid grid-cols-12 text-slate-600">
                  <span className="col-span-8">Add-ons & Services (Breakfast, Room Service, Transport)</span>
                  <span className="col-span-4 text-right font-mono font-semibold">₹ {addonsTotal}</span>
                </div>
                <div className="p-2.5 grid grid-cols-12 text-slate-600">
                  <span className="col-span-8">GST & Property Surcharges (12%)</span>
                  <span className="col-span-4 text-right font-mono font-semibold">₹ {taxes}</span>
                </div>
                <div className="p-2.5 grid grid-cols-12 bg-slate-50 font-bold text-slate-900">
                  <span className="col-span-8">Total Payable</span>
                  <span className="col-span-4 text-right font-mono text-sm">₹ {totalBookingAmount}</span>
                </div>
                <div className="p-2.5 grid grid-cols-12 bg-emerald-50 text-emerald-800 font-bold">
                  <span className="col-span-8">Advance Received ({paymentMethod} - {transactionId})</span>
                  <span className="col-span-4 text-right font-mono text-sm">₹ {amountPaid}</span>
                </div>
                <div className="p-2.5 grid grid-cols-12 bg-slate-100 font-extrabold text-slate-900">
                  <span className="col-span-8">Balance Payable at Check-out</span>
                  <span className="col-span-4 text-right font-mono text-sm">₹ {balance}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  window.print();
                  if (notify) notify('Sent booking voucher to printer', 'success');
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPrintFolioModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingConfirmedSuccessView;
