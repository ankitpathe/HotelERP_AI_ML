import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import { scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import {
  Calendar,
  User,
  CreditCard,
  Bed,
  Utensils,
  FileText,
  ShieldCheck,
  Receipt,
  Info,
  Printer,
  Bookmark,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  X,
  Check,
  Building2,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';

// High-Contrast Focus Ring Token
const FOCUS_TOKEN = 'ring-2 ring-blue-500 ring-offset-0 border-blue-500 outline-none transition-all';

export const Step6ReviewConfirm = ({
  checkInDate,
  checkInTime = '12:00 PM',
  checkOutDate,
  checkOutTime = '11:00 AM',
  bookingCreatedAt,
  nights = 1,
  primaryGuest,
  additionalGuests = [],
  selectedRooms = [],
  currentRatePlan,
  selectedAddonsCart = {},
  addonsList = [],
  roomCharges = 0,
  roomTaxes = 0,
  addonsTotal = 0,
  subtotal = 0,
  taxes = 0,
  grandTotal = 0,
  totalSettlementNow = 0,
  balanceDueAtCheckout = 0,
  paymentTab = 'upi',
  upiUtr = 'UPI1234567890',
  specialPreferences,
  onNavigateStep,
  onConfirmBooking,
  notify,
  hotelInfo
}) => {
  const navigate = useNavigate();

  // Terms and conditions state
  const [termsConfirmed, setTermsConfirmed] = useState(true);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showGuestDetailsModal, setShowGuestDetailsModal] = useState(false);
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState(false);

  // Active Spatial Focus Key
  // Valid keys:
  // 'top-back'
  // 'stay-edit' | 'guest-edit' | 'payment-edit' (Column 1)
  // 'room-edit' | 'addons-edit' | 'special-edit' | 'terms-check' (Column 2)
  // 'summary-edit' | 'payment-rec-edit' (Column 3)
  // 'btn-previous' | 'btn-print' | 'btn-draft' | 'btn-confirm' (Bottom Action Bar)
  const [focusedKey, setFocusedKey] = useState('btn-confirm');

  // Element Refs Dictionary
  const elementRefs = useRef({});

  // Spatial Navigation Map Definition
  const SPATIAL_MAP = {
    // Column 1
    'stay-edit': { right: 'room-edit', down: 'guest-edit', up: 'stay-edit', left: 'stay-edit' },
    'guest-edit': { right: 'addons-edit', down: 'payment-edit', up: 'stay-edit', left: 'stay-edit' },
    'payment-edit': { right: 'special-edit', down: 'btn-previous', up: 'guest-edit', left: 'guest-edit' },

    // Column 2
    'room-edit': { left: 'stay-edit', right: 'summary-edit', down: 'addons-edit', up: 'room-edit' },
    'addons-edit': { left: 'guest-edit', right: 'payment-rec-edit', down: 'special-edit', up: 'room-edit' },
    'special-edit': { left: 'payment-edit', right: 'payment-rec-edit', down: 'terms-check', up: 'addons-edit' },
    'terms-check': { left: 'payment-edit', right: 'payment-rec-edit', down: 'btn-print', up: 'special-edit' },

    // Column 3
    'summary-edit': { left: 'room-edit', right: 'summary-edit', down: 'payment-rec-edit', up: 'summary-edit' },
    'payment-rec-edit': { left: 'addons-edit', right: 'payment-rec-edit', down: 'btn-confirm', up: 'summary-edit' },

    // Bottom Action Bar
    'btn-previous': { up: 'payment-edit', right: 'btn-print', left: 'btn-previous', down: 'btn-previous' },
    'btn-print': { left: 'btn-previous', right: 'btn-draft', up: 'terms-check', down: 'btn-print' },
    'btn-draft': { left: 'btn-print', right: 'btn-confirm', up: 'terms-check', down: 'btn-draft' },
    'btn-confirm': { left: 'btn-draft', up: 'payment-rec-edit', right: 'btn-confirm', down: 'btn-confirm' }
  };

  // Helper to shift focus to an element key
  const focusElement = useCallback((key) => {
    if (!key) return;
    setFocusedKey(key);
    const targetEl = elementRefs.current[key];
    if (targetEl) {
      targetEl.focus();
      scrollElementIntoSafeView(targetEl);
    }
  }, []);

  // Auto-focus primary confirm button on mount of Step 6
  useEffect(() => {
    const timer = setTimeout(() => {
      focusElement('btn-confirm');
    }, 100);
    return () => clearTimeout(timer);
  }, [focusElement]);

  // Handle Save as Draft
  const handleSaveDraft = () => {
    if (notify) {
      notify('Reservation draft saved for Room 101 (Amit Verma)!', 'success');
    }
  };

  // Handle Booking Confirmation
  const handleExecuteConfirm = () => {
    if (!termsConfirmed) {
      if (notify) {
        notify('Please confirm acceptance of terms & conditions before finalizing booking.', 'error');
      }
      focusElement('terms-check');
      return;
    }
    if (onConfirmBooking) {
      onConfirmBooking();
    }
  };

  // 100% Mouse-Free Spatial Arrow Navigation & Hotkeys
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If modal is open, let modal handle escape
      if (showTermsModal || showGuestDetailsModal || showPrintPreviewModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowTermsModal(false);
          setShowGuestDetailsModal(false);
          setShowPrintPreviewModal(false);
        }
        return;
      }

      // F3 / Esc: Previous step
      if (e.key === 'F3' || e.key === 'Escape') {
        e.preventDefault();
        onNavigateStep(5);
        return;
      }

      // F6: Confirm booking
      if (e.key === 'F6') {
        e.preventDefault();
        handleExecuteConfirm();
        return;
      }

      // F7: Print Preview
      if (e.key === 'F7') {
        e.preventDefault();
        setShowPrintPreviewModal(true);
        return;
      }

      // Spatial Arrow Navigation
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        if (e.key === 'ArrowRight' && focusedKey === 'btn-confirm') {
          e.preventDefault();
          handleExecuteConfirm();
          return;
        }
        e.preventDefault();
        const map = SPATIAL_MAP[focusedKey];
        if (!map) return;

        let nextKey = null;
        if (e.key === 'ArrowRight') nextKey = map.right;
        if (e.key === 'ArrowLeft') nextKey = map.left;
        if (e.key === 'ArrowDown') nextKey = map.down;
        if (e.key === 'ArrowUp') nextKey = map.up;

        if (nextKey) {
          focusElement(nextKey);
        }
        return;
      }

      // Space key: toggle terms checkbox if focused
      if (e.key === ' ' && focusedKey === 'terms-check') {
        e.preventDefault();
        setTermsConfirmed(prev => !prev);
        return;
      }

      // Enter key actions
      if (e.key === 'Enter') {
        e.preventDefault();
        switch (focusedKey) {
          case 'btn-previous':
            onNavigateStep(5);
            break;
          case 'stay-edit':
            onNavigateStep(1);
            break;
          case 'room-edit':
            onNavigateStep(2);
            break;
          case 'guest-edit':
            onNavigateStep(3);
            break;
          case 'addons-edit':
          case 'special-edit':
            onNavigateStep(4);
            break;
          case 'payment-edit':
          case 'payment-rec-edit':
            onNavigateStep(5);
            break;
          case 'summary-edit':
            onNavigateStep(2);
            break;
          case 'terms-check':
            setTermsConfirmed(prev => !prev);
            break;
          case 'btn-print':
            setShowPrintPreviewModal(true);
            break;
          case 'btn-draft':
            handleSaveDraft();
            break;
          case 'btn-confirm':
            handleExecuteConfirm();
            break;
          default:
            handleExecuteConfirm();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    focusedKey,
    termsConfirmed,
    showTermsModal,
    showGuestDetailsModal,
    showPrintPreviewModal,
    focusElement,
    onNavigateStep,
    handleExecuteConfirm
  ]);

  return (
    <div className="w-full space-y-5 antialiased pb-4">
      {/* Top Bar with Step Subtitle & Verification Progress Indicator */}
      <div className="flex items-center justify-between pb-1 select-none">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Step 6 of 6</span>
          <span className="text-slate-300">•</span>
          <span className="text-xs font-semibold text-slate-700">Review & Confirm (Complete booking)</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg shadow-2xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>All 5 steps verified</span>
        </div>
      </div>

      {/* =========================================================================
       * STEP 6: 3-COLUMN DENSE EXECUTIVE GRID
       * ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* =======================================================================
         * COLUMN 1 (~33% / 4 Cols on lg)
         * ======================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. Stay Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Stay Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['stay-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(1)}
                onFocus={() => setFocusedKey('stay-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'stay-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3 grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Check-in</span>
                <span className="font-bold text-slate-900 mt-0.5 block">
                  {checkInDate || '18 Sep 2026 (Thu)'} • {checkInTime}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Check-out</span>
                <span className="font-bold text-slate-900 mt-0.5 block">
                  {checkOutDate || '20 Sep 2026 (Sat)'} • {checkOutTime}
                </span>
              </div>
              <div className="col-span-2 pt-1 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">Duration of Stay:</span>
                <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-xs">
                  {nights || 2} Nights
                </span>
              </div>
            </div>
          </div>

          {/* 2. Guest Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span>Guest Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['guest-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(3)}
                onFocus={() => setFocusedKey('guest-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'guest-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Primary Guest:</span>
                <span className="font-bold text-slate-900 text-sm">
                  {primaryGuest?.firstName ? `${primaryGuest.firstName} ${primaryGuest.lastName || ''}`.trim() : 'Amit Verma'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-mono font-bold text-slate-800">
                  {primaryGuest?.mobile || '9876543210'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-700 truncate max-w-[200px]" title={primaryGuest?.email || 'amit.verma@email.com'}>
                  {primaryGuest?.email || 'amit.verma@email.com'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Address:</span>
                <span className="text-slate-700 truncate max-w-[200px]" title={primaryGuest?.address || 'Indore, Madhya Pradesh'}>
                  {primaryGuest?.address ? primaryGuest.address.split('-')[0].trim() : 'Indore, Madhya Pradesh'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">ID Proof:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {primaryGuest?.idProofType ? `${primaryGuest.idProofType} (XXXX-1234)` : 'Aadhar Card (XXXX-1234)'}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Additional Guests:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    {additionalGuests?.length > 0 ? `${additionalGuests.length} Guest` : '1 Guest'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowGuestDetailsModal(true)}
                    className="text-[11px] text-blue-600 font-bold hover:underline"
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Booking Received / Timestamp:</span>
                <span className="font-mono font-bold text-slate-800 text-[11px] bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                  {bookingCreatedAt || '18 Sep 2026, 04:28 PM'}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Payment Information Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Payment Information</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['payment-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(5)}
                onFocus={() => setFocusedKey('payment-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'payment-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Recorded:</span>
                <span className="font-mono font-black text-emerald-600 text-sm">
                  ₹ {totalSettlementNow.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="font-bold text-slate-900 uppercase">
                  {paymentTab ? paymentTab.toUpperCase() : 'CASH'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Transaction ID:</span>
                <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded text-[11px]">
                  {upiUtr || (paymentTab === 'cash' ? 'CASH-REC' : 'DIRECT-PAY')}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Date:</span>
                <span className="text-slate-800 font-medium">{bookingCreatedAt || `${checkInDate} ${checkInTime}`}</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500">Remarks:</span>
                <span className="text-slate-600 italic">Advance for booking</span>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================================
         * COLUMN 2 (~35% / 4 Cols on lg)
         * ======================================================================= */}
        <div className="lg:col-span-4 space-y-4">
          {/* 1. Room Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bed className="w-4 h-4 text-blue-600" />
                <span>Room Details</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['room-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(2)}
                onFocus={() => setFocusedKey('room-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'room-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Room:</span>
                <span className="font-mono font-black text-blue-700 text-sm bg-blue-50 px-2 py-0.5 rounded">
                  {selectedRooms[0]?.number || '101'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Room Type:</span>
                <span className="font-bold text-slate-900">
                  {selectedRooms[0]?.type || 'Deluxe'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Rate Plan:</span>
                <span className="font-semibold text-slate-800">
                  {currentRatePlan?.name || 'Best Available Rate'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Rooms:</span>
                <span className="font-bold text-slate-900">1</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500">Adults / Children:</span>
                <span className="font-bold text-slate-900">2 / 0</span>
              </div>
            </div>
          </div>

          {/* 2. Add-ons & Services Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-600" />
                <span>Add-ons &amp; Services</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['addons-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(4)}
                onFocus={() => setFocusedKey('addons-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'addons-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400">
                      <th className="pb-1.5 font-bold">Item</th>
                      <th className="pb-1.5 text-center font-bold">Qty</th>
                      <th className="pb-1.5 text-right font-bold">Rate (₹)</th>
                      <th className="pb-1.5 text-right font-bold">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {addonsList && addonsList.length > 0 ? (
                      addonsList.map((item) => (
                        <tr key={item.id}>
                          <td className="py-1.5 font-medium text-slate-800">{item.name}</td>
                          <td className="py-1.5 text-center font-mono">{item.qty}</td>
                          <td className="py-1.5 text-right font-mono">{item.rate}</td>
                          <td className="py-1.5 text-right font-mono font-bold text-slate-900">₹ {(item.rate * item.qty).toLocaleString('en-IN')}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="py-3 text-center text-slate-400 italic">No add-on services selected</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-600">Total Add-ons:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  Total: ₹ {addonsTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Special Requests Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-600" />
                <span>Special Requests</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['special-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(4)}
                onFocus={() => setFocusedKey('special-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'special-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <p className="pt-2.5 text-xs text-slate-600 italic leading-relaxed">
              High floor room, early check-in if possible.
            </p>
          </div>

          {/* 4. Terms & Conditions Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Terms &amp; Conditions</span>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 cursor-pointer"
              >
                <span>View</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-2.5">
              <label
                ref={(el) => (elementRefs.current['terms-check'] = el)}
                tabIndex={0}
                onFocus={() => setFocusedKey('terms-check')}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setTermsConfirmed(prev => !prev);
                  }
                }}
                className={`flex items-start gap-2.5 cursor-pointer text-xs text-slate-700 p-2 rounded-lg transition-all ${
                  focusedKey === 'terms-check' ? FOCUS_TOKEN : 'hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={termsConfirmed}
                  onChange={(e) => setTermsConfirmed(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 mt-0.5 cursor-pointer"
                />
                <span className="leading-snug">
                  I confirm that the guest details, booking information and charges are correct.
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* =======================================================================
         * COLUMN 3 (~32% / 4 Cols on lg - Sticky Summary & Confirmation)
         * ======================================================================= */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-4">
          {/* 1. Booking Summary Ledger */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-blue-600" />
                <span>Booking Summary</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['summary-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(2)}
                onFocus={() => setFocusedKey('summary-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'summary-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span className="pr-2 truncate">Room Charges ({selectedRooms.map(r => `Room ${r.number}`).join(', ') || 'Selected Room'} - {nights} {nights === 1 ? 'Night' : 'Nights'}):</span>
                <span className="font-mono font-bold text-slate-900 whitespace-nowrap">₹ {roomCharges.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>Add-ons &amp; Services:</span>
                <span className="font-mono font-bold text-slate-900 whitespace-nowrap">₹ {addonsTotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-mono font-bold text-slate-900 whitespace-nowrap">₹ {((roomCharges || 0) + (addonsTotal || 0)).toLocaleString('en-IN')}</span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>Taxes (GST 12%):</span>
                <span className="font-mono font-bold text-slate-900 whitespace-nowrap">₹ {taxes.toLocaleString('en-IN')}</span>
              </div>

              {/* Highlight Strip */}
              <div className="mt-3 pt-3 border-t border-slate-200/90 flex items-center justify-between bg-slate-50 p-2.5 rounded-xl">
                <span className="text-xs font-bold text-slate-900 uppercase">
                  Total Booking Amount:
                </span>
                <span className="text-xl font-black text-slate-900 font-mono">
                  ₹ {grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Payment Recorded Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
            <div className="text-sm font-bold text-slate-800 flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Payment Recorded</span>
              </div>
              <button
                ref={(el) => (elementRefs.current['payment-rec-edit'] = el)}
                type="button"
                onClick={() => onNavigateStep(5)}
                onFocus={() => setFocusedKey('payment-rec-edit')}
                className={`text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-blue-100 hover:bg-blue-50 px-2.5 py-0.5 rounded cursor-pointer transition-colors ${
                  focusedKey === 'payment-rec-edit' ? FOCUS_TOKEN : ''
                }`}
              >
                <span>Edit</span>
              </button>
            </div>

            <div className="pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-mono font-black text-emerald-600 text-sm">₹ {totalSettlementNow.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="font-bold text-slate-900 uppercase">{paymentTab ? paymentTab.toUpperCase() : 'CASH'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Transaction ID:</span>
                <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded text-[11px]">
                  {upiUtr || (paymentTab === 'cash' ? 'CASH-REC' : 'DIRECT-PAY')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Date &amp; Time:</span>
                <span className="text-slate-800 font-medium">{bookingCreatedAt || `${checkInDate} ${checkInTime}`}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-500 font-semibold">Balance Due:</span>
                <span className="font-mono font-bold text-amber-700">₹ {balanceDueAtCheckout.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* 3. Amber Notice Pill */}
          <div className="bg-amber-50 text-amber-800 text-[11px] p-3 rounded-xl border border-amber-200/80 flex items-start gap-2.5 shadow-2xs">
            <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Additional charges (restaurant, room service, laundry, etc.) will be added to the final bill at check-out.
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 3. BOTTOM ACTION BAR (STICKY FOOTER LAYOUT)
       * ========================================================================= */}
      <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
        {/* Left: Previous */}
        <div>
          <button
            ref={(el) => (elementRefs.current['btn-previous'] = el)}
            type="button"
            onClick={() => onNavigateStep(5)}
            onFocus={() => setFocusedKey('btn-previous')}
            className={`px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 shadow-2xs transition-all cursor-pointer ${
              focusedKey === 'btn-previous' ? FOCUS_TOKEN : ''
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>← Previous</span>
            <ShortcutBadge variant="default" size="xs">F3</ShortcutBadge>
          </button>
        </div>

        {/* Right Actions: Print Preview, Save Draft, Confirm Booking */}
        <div className="flex items-center gap-2.5">
          {/* Print Preview (F7) */}
          <button
            ref={(el) => (elementRefs.current['btn-print'] = el)}
            type="button"
            onClick={() => setShowPrintPreviewModal(true)}
            onFocus={() => setFocusedKey('btn-print')}
            className={`px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer ${
              focusedKey === 'btn-print' ? FOCUS_TOKEN : ''
            }`}
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Print Preview</span>
            <ShortcutBadge variant="default" size="xs">F7</ShortcutBadge>
          </button>

          {/* Save as Draft */}
          <button
            ref={(el) => (elementRefs.current['btn-draft'] = el)}
            type="button"
            onClick={handleSaveDraft}
            onFocus={() => setFocusedKey('btn-draft')}
            className={`px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer ${
              focusedKey === 'btn-draft' ? FOCUS_TOKEN : ''
            }`}
          >
            <Bookmark className="w-4 h-4 text-slate-600" />
            <span>Save as Draft</span>
          </button>

          {/* Confirm Booking (F6 / Enter) */}
          <button
            ref={(el) => (elementRefs.current['btn-confirm'] = el)}
            type="button"
            onClick={handleExecuteConfirm}
            onFocus={() => setFocusedKey('btn-confirm')}
            className={`bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-2.5 px-6 rounded-xl text-sm flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
              focusedKey === 'btn-confirm' ? 'ring-2 ring-emerald-300 ring-offset-0 outline-none' : 'outline-none'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>✓ Confirm Booking</span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-700 text-emerald-100 border border-emerald-500 shadow-2xs">
              Enter / →
            </span>
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>

      {/* =========================================================================
       * MODAL 1: ADDITIONAL GUEST DETAILS
       * ========================================================================= */}
      {showGuestDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                Additional Guest Details
              </h3>
              <button
                type="button"
                onClick={() => setShowGuestDetailsModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Guest Name:</span>
                  <span className="font-bold text-slate-900">Mrs. Meera Verma</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Relationship:</span>
                  <span className="font-semibold text-slate-800">Spouse</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mobile:</span>
                  <span className="font-mono font-semibold text-slate-800">+91 98231 44511</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">ID Document:</span>
                  <span className="font-mono text-slate-800 font-bold">Aadhaar Card (4821 9920 1143)</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuestDetailsModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: TERMS & CONDITIONS
       * ========================================================================= */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Hotel Booking Terms &amp; Policies
              </h3>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 max-h-72 overflow-y-auto pr-1">
              <div>
                <h4 className="font-bold text-slate-900 mb-0.5">1. Check-In &amp; Check-Out Policy</h4>
                <p>Standard Check-In time is 02:00 PM and Check-Out is 11:00 AM. Early check-in and late check-out are subject to availability.</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-0.5">2. Mandatory Identification Proof</h4>
                <p>According to Government regulations, valid government-issued photo ID (Aadhaar Card, Passport, Voter ID or Driving License) is mandatory for all guests checking in.</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-0.5">3. Cancellation &amp; Refund Policy</h4>
                <p>Free cancellation up to 24 hours prior to check-in date. Cancellations made within 24 hours will incur a 1-night room charge.</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-0.5">4. F&amp;B and Incidental Billing</h4>
                <p>All in-house consumption (Restaurant, Bar, Room Service, Laundry) will be posted to the room folio and payable at departure.</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsConfirmed}
                  onChange={(e) => setTermsConfirmed(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span>I accept all terms &amp; conditions</span>
              </label>

              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl"
              >
                Acknowledge &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: PRINT PREVIEW MODAL (F7)
       * ========================================================================= */}
      {showPrintPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Reservation Confirmation Folio Preview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintPreviewModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Confirmation Card */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 font-mono text-xs">
              <div className="text-center pb-2 border-b border-dashed border-slate-300 font-sans">
                <div className="font-extrabold text-slate-900 text-base">{hotelInfo?.name || 'ABC GRAND HOTEL'}</div>
                <div className="text-[11px] text-slate-500">{hotelInfo?.location || 'Chhindwara, MP'} • GSTIN: {hotelInfo?.gstin || '23AAACA1234D1Z8'}</div>
                <div className="text-[10px] text-blue-700 font-mono mt-0.5">BOOKING CONFIRMATION: #BK-2026-9024</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-500 font-sans">Guest Name:</span>
                  <div className="font-bold text-slate-900">Amit Verma</div>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Contact:</span>
                  <div className="font-bold text-slate-900">9876543210</div>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Check-in:</span>
                  <div className="font-bold text-slate-900">18 Sep 2026 (02:00 PM)</div>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Check-out:</span>
                  <div className="font-bold text-slate-900">20 Sep 2026 (11:00 AM)</div>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Room Assigned:</span>
                  <div className="font-bold text-blue-700">{selectedRooms.map(r => `Room ${r.number} (${r.type})`).join(', ') || 'Room 101 (Deluxe)'}</div>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Rate Plan:</span>
                  <div className="font-bold text-slate-900">{currentRatePlan?.name || 'Standard Rate'}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-dashed border-slate-300 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span>Room Charges ({nights} {nights === 1 ? 'Night' : 'Nights'}):</span>
                  <span>₹ {roomCharges.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="flex justify-between">
                  <span>Add-ons &amp; Services:</span>
                  <span>₹ {addonsTotal.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (12%):</span>
                  <span>₹ {taxes.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>TOTAL ESTIMATED BILL:</span>
                  <span>₹ {grandTotal.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>ADVANCE PAID ({paymentTab ? paymentTab.toUpperCase() : 'CASH'}):</span>
                  <span>- ₹ {totalSettlementNow.toLocaleString('en-IN')}.00</span>
                </div>
                <div className="flex justify-between font-black text-blue-700 text-xs pt-1 border-t border-slate-300">
                  <span>BALANCE AT CHECK-OUT:</span>
                  <span>₹ {balanceDueAtCheckout.toLocaleString('en-IN')}.00</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  window.print();
                  if (notify) notify('Sent booking confirmation to printer', 'success');
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPrintPreviewModal(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl"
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

export default Step6ReviewConfirm;
