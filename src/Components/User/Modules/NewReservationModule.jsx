import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotel } from '../../../Context/HotelContext';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import {
  ArrowLeft,
  Calendar,
  Users,
  Search,
  Check,
  CheckCircle2,
  CalendarCheck,
  Sparkles,
  Bed,
  BedDouble,
  X,
  FileText,
  CreditCard,
  Phone,
  Mail,
  Award,
  ArrowRight,
  Save,
  Wind,
  Wifi,
  Tv,
  Coffee,
  UserPlus,
  Upload,
  Trash2,
  Eye,
  ShieldCheck,
  UtensilsCrossed,
  Car,
  Plus,
  Minus,
  RotateCcw,
  AlertCircle,
  AlertTriangle,
  Clock,
  Cake,
  Shirt,
  MapPin,
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Filter,
  Bell,
  QrCode,
  RefreshCw,
  Printer,
  Receipt,
  Banknote,
  User,
  Layers,
  Info,
  Bookmark,
  Camera,
  UserCheck,
  Briefcase
} from 'lucide-react';
import { handleFormKeyDown, scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';
import GuestIdDocumentPicker from '../../Common/GuestIdDocumentPicker';
import BookingConfirmedSuccessView from './BookingConfirmedSuccessView';
import ReservationWizardHero from './ReservationWizardHero';



/* =========================================================================
 * STATIC CATALOG & REFERENCE CONSTANTS
 * ========================================================================= */
const STEP_DEFINITIONS = [
  { id: 1, label: 'Stay & Rooms', sublabel: 'Dates & Room Selection' },
  { id: 2, label: 'Guest & Tariff', sublabel: 'Guest, Rate & Add-ons' },
  { id: 3, label: 'Payment & Confirm', sublabel: 'Deposit, GST & Confirm' }
];

const getStepTitle = (step) => STEP_DEFINITIONS[step - 1]?.label || '';

const ROOMS_STORAGE_KEY = 'moliaan_hotel_rooms';
const RESERVATIONS_STORAGE_KEY = 'moliaan_custom_reservations_v4';

const normalizeRoomIdValue = (val) =>
  String(val ?? '')
    .replace(/^room\s+/i, '')
    .trim();

const normalizeLiveRoomStatus = (rawStatus) => {
  const upper = String(rawStatus || 'Available').trim().toUpperCase();
  if (upper === 'AVAILABLE' || upper === 'READY') return 'Available';
  if (upper === 'OCCUPIED' || upper === 'STAYING' || upper === 'IN-HOUSE' || upper === 'IN_HOUSE') return 'Occupied';
  if (upper === 'RESERVED') return 'Reserved';
  if (upper === 'DIRTY' || upper === 'CLEANING') return 'Dirty';
  if (
    upper === 'MAINTENANCE' ||
    upper === 'UNDER REPAIR' ||
    upper === 'UNDER_REPAIR' ||
    upper === 'REPAIRS' ||
    upper === 'OUT OF ORDER' ||
    upper === 'OUT_OF_ORDER'
  ) {
    return 'Under Repair';
  }
  return String(rawStatus || 'Available').trim();
};

const normalizeLiveWizardRoom = (room) => {
  if (!room || typeof room !== 'object') return null;
  const roomNumber = normalizeRoomIdValue(room.roomNumber ?? room.roomNo ?? room.number ?? room.id);
  if (!roomNumber) return null;

  const type = String(room.type || room.roomType || 'Deluxe King').trim();
  const bedType = String(room.bedType || room.bed || '1 King Bed').trim();
  const rawRate = room.basePrice ?? room.rate ?? room.tariff ?? room.price ?? 0;
  const rate = Number.isFinite(Number(rawRate)) ? Number(rawRate) : 0;
  const rawMaxOcc = room.maxOccupancy ?? room.maxGuests ?? room.capacity;
  const maxOccupancy =
    rawMaxOcc !== undefined && rawMaxOcc !== null && Number.isFinite(Number(rawMaxOcc))
      ? Number(rawMaxOcc)
      : type.toLowerCase().includes('suite') || type.toLowerCase().includes('family')
      ? 4
      : 2;

  return {
    ...room,
    id: String(room.id || roomNumber),
    number: roomNumber,
    roomNumber,
    type,
    category: String(room.category || type),
    bedType,
    bed: bedType,
    maxOccupancy,
    maxGuests: maxOccupancy,
    rate,
    basePrice: rate,
    floor: room.floor || 'Ground Floor',
    status: normalizeLiveRoomStatus(room.status)
  };
};

const parseFlexibleDateToMidnightMs = (dateStr) => {
  if (!dateStr) return null;
  const raw = String(dateStr).trim();
  if (!raw) return null;

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const dt = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }

  const dmyDashMatch = raw.match(/^(\d{2})-(\d{2})-(\d{4})/);
  if (dmyDashMatch) {
    const dt = new Date(Number(dmyDashMatch[3]), Number(dmyDashMatch[2]) - 1, Number(dmyDashMatch[1]));
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }

  const dmySlashMatch = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmySlashMatch) {
    const dt = new Date(Number(dmySlashMatch[3]), Number(dmySlashMatch[2]) - 1, Number(dmySlashMatch[1]));
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  }

  if (/\b(?:19|20)\d{2}\b/.test(raw)) {
    const cleaned = raw.replace(/\([^)]*\)/g, '').split(',')[0].trim();
    const parsedMs = Date.parse(cleaned);
    if (!Number.isNaN(parsedMs)) {
      const dt = new Date(parsedMs);
      return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
    }
  }

  return null;
};

const readLiveRoomsFromStorage = (fallbackContextRooms) => {
  try {
    const raw = localStorage.getItem(ROOMS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeLiveWizardRoom).filter(Boolean);
      }
    }
  } catch (err) {
    console.warn('Failed to parse moliaan_hotel_rooms from localStorage:', err);
  }
  return Array.isArray(fallbackContextRooms)
    ? fallbackContextRooms.map(normalizeLiveWizardRoom).filter(Boolean)
    : [];
};

const readLiveReservationsFromStorage = () => {
  try {
    const raw = localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to parse moliaan_custom_reservations_v4 from localStorage:', err);
  }
  return [];
};

const extractReservationRoomIds = (reservation) => {
  if (!reservation || typeof reservation !== 'object') return new Set();
  const ids = [];
  if (reservation.roomNumber) ids.push(reservation.roomNumber);
  if (reservation.roomNo) ids.push(reservation.roomNo);
  if (reservation.roomId) ids.push(reservation.roomId);
  if (reservation.room) ids.push(reservation.room);
  if (Array.isArray(reservation.roomsList)) ids.push(...reservation.roomsList);
  if (typeof reservation.roomAssigned === 'string' && reservation.roomAssigned !== 'Unassigned') {
    ids.push(...reservation.roomAssigned.split(','));
  }
  return new Set(ids.map(normalizeRoomIdValue).filter(Boolean));
};

const isReservationBlockingStatus = (status) => {
  const s = String(status || '').trim().toLowerCase();
  if (!s) return true;
  return !(
    s === 'cancelled' ||
    s === 'canceled' ||
    s === 'checked-out' ||
    s === 'checked out' ||
    s === 'checked_out' ||
    s === 'completed' ||
    s === 'no-show' ||
    s === 'no show'
  );
};

const computeAvailableRooms = (roomsList, reservationsList, checkInStr, checkOutStr) => {
  const reqStart = parseFlexibleDateToMidnightMs(checkInStr);
  const reqEnd = parseFlexibleDateToMidnightMs(checkOutStr);
  const effReqEnd = reqStart !== null ? (reqEnd !== null && reqEnd > reqStart ? reqEnd : reqStart + 1) : null;

  return (roomsList || []).filter((room) => {
    // 1. Strict Front Desk Status Exclusion (only Available rooms can be booked)
    if (normalizeLiveRoomStatus(room.status) !== 'Available') {
      return false;
    }

    // 2. Date-range collision check against moliaan_custom_reservations_v4 [checkInDate, checkOutDate)
    if (reqStart !== null && effReqEnd !== null && Array.isArray(reservationsList) && reservationsList.length > 0) {
      const targetRoomNo = normalizeRoomIdValue(room.number);
      const hasCollision = reservationsList.some((res) => {
        if (!isReservationBlockingStatus(res.status)) return false;
        const roomIds = extractReservationRoomIds(res);
        if (!roomIds.has(targetRoomNo)) return false;

        const resStart = parseFlexibleDateToMidnightMs(res.checkInDate || res.checkIn);
        if (resStart === null) return false;

        let resEnd = parseFlexibleDateToMidnightMs(res.checkOutDate || res.checkOut);
        if (resEnd === null && res.nights) {
          resEnd = resStart + Math.max(1, Number(res.nights) || 1) * 86400000;
        }
        const effResEnd = resEnd !== null && resEnd > resStart ? resEnd : resStart + 1;

        return reqStart < effResEnd && effReqEnd > resStart;
      });
      if (hasCollision) return false;
    }

    return true;
  });
};

/**
 * Single-focus Date Input + Calendar Popover so selecting a date and pressing Enter
 * advances straight to the Time field without Chromium's DD/MM/YYYY sub-field trap.
 */
const StepDateInput = ({
  id,
  inputRef,
  valueIso,
  minIso,
  onChangeIso,
  onAdvanceNext,
  ariaLabel,
  title = 'Click or press Space to choose date'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const parseIsoParts = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
    }
    return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
  };

  const formatIso = (y, m, d) => {
    const dt = new Date(y, m, d);
    const pad = (n) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  };

  const displayDate = useMemo(() => {
    if (!valueIso) return '';
    const [y, m, d] = valueIso.split('-');
    return y && m && d ? `${d}-${m}-${y}` : valueIso;
  }, [valueIso]);

  const initialParts = parseIsoParts(valueIso);
  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);
  const [highlightedIso, setHighlightedIso] = useState(valueIso);

  const todayIso = useMemo(() => {
    const n = new Date();
    return formatIso(n.getFullYear(), n.getMonth(), n.getDate());
  }, []);

  const highlightedIsoRef = useRef(valueIso);
  useEffect(() => {
    highlightedIsoRef.current = highlightedIso;
  }, [highlightedIso]);

  const moveHighlight = useCallback((deltaDays) => {
    const baseIso = highlightedIsoRef.current || valueIso || todayIso;
    const { year, month, day } = parseIsoParts(baseIso);
    const nextIso = formatIso(year, month, day + deltaDays);
    if (minIso && nextIso < minIso) return;
    highlightedIsoRef.current = nextIso;
    setHighlightedIso(nextIso);
    const nextParts = parseIsoParts(nextIso);
    setViewYear(nextParts.year);
    setViewMonth(nextParts.month);
  }, [valueIso, todayIso, minIso]);

  useEffect(() => {
    if (isOpen) {
      const targetIso = valueIso || todayIso;
      highlightedIsoRef.current = targetIso;
      setHighlightedIso(targetIso);
      const p = parseIsoParts(targetIso);
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  }, [isOpen, valueIso, todayIso]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleOpenKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        setIsOpen(false);
        inputRef?.current?.focus();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        moveHighlight(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        moveHighlight(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        moveHighlight(7);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        moveHighlight(-7);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        const targetIso = highlightedIsoRef.current || valueIso || todayIso;
        if (!minIso || targetIso >= minIso) {
          onChangeIso(targetIso);
        }
        setIsOpen(false);
        onAdvanceNext?.();
      } else if (e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        setIsOpen(false);
        inputRef?.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleOpenKey, true);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleOpenKey, true);
    };
  }, [isOpen, inputRef, moveHighlight, minIso, valueIso, todayIso, onChangeIso, onAdvanceNext]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const shiftDays = (delta) => {
    const { year, month, day } = parseIsoParts(valueIso);
    const nextIso = formatIso(year, month, day + delta);
    if (minIso && nextIso < minIso) return;
    onChangeIso(nextIso);
  };

  const selectDay = (dayNum) => {
    const nextIso = formatIso(viewYear, viewMonth, dayNum);
    if (minIso && nextIso < minIso) return;
    highlightedIsoRef.current = nextIso;
    setHighlightedIso(nextIso);
    onChangeIso(nextIso);
    setIsOpen(false);
    inputRef?.current?.focus();
  };

  return (
    <div ref={wrapperRef} className="relative flex-1 min-w-0">
      <div className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white pr-1.5 focus-within:ring-2 focus-within:ring-blue-600 focus-within:border-blue-600 focus-within:bg-blue-50/20 transition-all shadow-2xs">
        <input
          ref={inputRef}
          id={id}
          type="text"
          readOnly
          value={displayDate}
          onClick={() => setIsOpen((prev) => !prev)}
          onKeyDown={(e) => {
            if (isOpen) return;

            if (e.key === 'Enter' || e.key === 'ArrowRight') {
              e.preventDefault();
              e.stopPropagation();
              e.nativeEvent?.stopPropagation?.();
              onAdvanceNext?.();
            } else if (e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              e.nativeEvent?.stopPropagation?.();
              setIsOpen(true);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              e.stopPropagation();
              e.nativeEvent?.stopPropagation?.();
              shiftDays(1);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              e.stopPropagation();
              e.nativeEvent?.stopPropagation?.();
              shiftDays(-1);
            }
          }}
          className="w-full min-w-0 py-2 pl-2.5 pr-0.5 rounded-xl font-semibold text-slate-900 text-xs bg-transparent cursor-pointer outline-none focus:outline-none select-none"
          title={title}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation();
            inputRef?.current?.focus();
            setIsOpen((prev) => !prev);
          }}
          aria-label={ariaLabel}
          title="Open Calendar"
          className="shrink-0 p-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200/80 transition-colors cursor-pointer flex items-center justify-center"
        >
          <Calendar className="w-3.5 h-3.5" />
        </button>
      </div>

      {isOpen && (
        <div
          className="absolute left-0 top-full mt-1.5 z-50 w-64 rounded-xl bg-white border border-slate-200 shadow-xl p-2.5 select-none"
          onMouseDown={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              tabIndex={-1}
              onClick={() => {
                if (viewMonth === 0) {
                  setViewYear((y) => y - 1);
                  setViewMonth(11);
                } else {
                  setViewMonth((m) => m - 1);
                }
              }}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-900">
              {monthNames[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => {
                if (viewMonth === 11) {
                  setViewYear((y) => y + 1);
                  setViewMonth(0);
                } else {
                  setViewMonth((m) => m + 1);
                }
              }}
              className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} className="text-[10px] font-bold text-slate-400 py-0.5">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <span key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
              const cellIso = formatIso(viewYear, viewMonth, dayNum);
              const isHighlighted = cellIso === highlightedIso;
              const isSelected = cellIso === valueIso;
              const isToday = cellIso === todayIso;
              const isDisabled = Boolean(minIso && cellIso < minIso);
              return (
                <button
                  key={cellIso}
                  type="button"
                  tabIndex={-1}
                  disabled={isDisabled}
                  onClick={() => selectDay(dayNum)}
                  className={`h-7 w-full rounded-lg text-xs font-semibold transition-colors ${
                    isDisabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : isHighlighted
                        ? 'bg-blue-600 text-white font-bold ring-2 ring-blue-300 shadow-xs cursor-pointer'
                        : isSelected
                          ? 'bg-blue-100 text-blue-800 border border-blue-400 font-bold cursor-pointer'
                          : isToday
                            ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 cursor-pointer'
                            : 'text-slate-700 hover:bg-slate-100 cursor-pointer'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>
          <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
            <button
              type="button"
              tabIndex={-1}
              disabled={Boolean(minIso && todayIso < minIso)}
              onClick={() => {
                setHighlightedIso(todayIso);
                onChangeIso(todayIso);
                setIsOpen(false);
                inputRef?.current?.focus();
              }}
              className="font-bold text-blue-600 hover:text-blue-700 disabled:text-slate-300 cursor-pointer px-1.5 py-0.5 rounded hover:bg-blue-50"
            >
              Today
            </button>
            <span className="text-slate-400 font-medium">←↑↓→ move • Enter select</span>
          </div>
        </div>
      )}
    </div>
  );
};

const RATE_PLANS = [
  {
    id: 'bar',
    name: 'Standard Daily / 24-Hr Tariff',
    tag: 'Standard (24h Stay)',
    discount: 0,
    desc: 'Regular daily rack rate for full 24-hour / overnight stay with standard cancellation.'
  },
  {
    id: 'advance',
    name: 'Advance Booking Rate',
    tag: 'Save 15%',
    discount: 15,
    desc: 'Special non-refundable discounted tariff for early confirmed bookings.'
  },
  {
    id: 'corporate',
    name: 'Corporate Tariff',
    tag: '10% Discount',
    discount: 10,
    desc: 'Special negotiated corporate rate for company business travelers.'
  },
  {
    id: 'dayuse',
    name: 'Day-Use / Short Stay (10-12 Hrs)',
    tag: 'Transit (50% Off)',
    discount: 50,
    desc: 'Special short-stay concession for day guests & transit travelers staying up to 10-12 hours.'
  }
];

const MEAL_PLANS = [
  { id: 'ep', code: 'EP', sub: 'Room Only', rate: 0, full: 'EP - Room Only (European Plan)' },
  { id: 'cp', code: 'CP', sub: 'Breakfast', rate: 350, full: 'CP - Room with Breakfast (Continental Plan)' },
  { id: 'map', code: 'MAP', sub: 'Bfast+Dinner', rate: 850, full: 'MAP - Breakfast + Dinner (Modified Plan)' },
  { id: 'ap', code: 'AP', sub: 'All Meals', rate: 1350, full: 'AP - All Meals Included (American Plan)' }
];

const CORPORATE_COMPANIES = [
  {
    id: 'CORP-01',
    name: 'Moliaan Techno Services Pvt. Ltd.',
    gst: '23AAMCM1234K1Z6',
    pan: 'AAMCM1234K',
    address: '123, IT Park, Chhindwara, Madhya Pradesh - 480001',
    contactPerson: 'Sonu Pal',
    mobile: '+91 97558 99499',
    email: 'accounts@moliaan.com',
    status: 'Active',
    creditLimit: 100000,
    outstanding: 32500,
    paymentTerms: '30 Days Net'
  },
  {
    id: 'CORP-02',
    name: 'Tata Consultancy Services Ltd.',
    gst: '27AABCT2042K1Z9',
    pan: 'AABCT2042K',
    address: 'TCS Infopark, Hinjewadi Phase 3, Pune, MH - 411057',
    contactPerson: 'Priya Nambiar',
    mobile: '+91 98221 55600',
    email: 'travel.desk@tcs.com',
    status: 'Active',
    creditLimit: 250000,
    outstanding: 84000,
    paymentTerms: '45 Days Net'
  },
  {
    id: 'CORP-03',
    name: 'Reliance Industries Limited',
    gst: '24AAACR5055K1Z1',
    pan: 'AAACR5055K',
    address: 'Maker Chambers IV, Nariman Point, Mumbai, MH - 400021',
    contactPerson: 'Aditya Singhania',
    mobile: '+91 91672 33410',
    email: 'hospitality.desk@ril.com',
    status: 'Active',
    creditLimit: 500000,
    outstanding: 112000,
    paymentTerms: '30 Days Net'
  },
  {
    id: 'CORP-04',
    name: 'Infosys Limited',
    gst: '29AAACI4398K1ZT',
    pan: 'AAACI4398K',
    address: 'Electronics City, Hosur Road, Bengaluru, KA - 560100',
    contactPerson: 'Kavita Rao',
    mobile: '+91 98450 12345',
    email: 'travel@infosys.com',
    status: 'Active',
    creditLimit: 400000,
    outstanding: 65000,
    paymentTerms: '30 Days Net'
  }
];

const getGstinState = (gstin = '') => {
  if (!gstin || gstin.length < 2) return null;
  const code = gstin.substring(0, 2);
  const stateMap = {
    '01': 'Jammu & Kashmir',
    '02': 'Himachal Pradesh',
    '03': 'Punjab',
    '07': 'Delhi',
    '08': 'Rajasthan',
    '09': 'Uttar Pradesh',
    '19': 'West Bengal',
    '23': 'Madhya Pradesh',
    '24': 'Gujarat',
    '27': 'Maharashtra',
    '29': 'Karnataka',
    '33': 'Tamil Nadu',
    '36': 'Telangana'
  };
  return stateMap[code] ? `State Code: ${code} (${stateMap[code]})` : `State Code: ${code}`;
};

const QUICK_FILTER_KEYS = ['All Rooms', 'Deluxe', 'Executive', 'Suite', 'Family Room'];

// Master Database of Guest Profiles (for Search Modal A)
const MOCK_GUEST_DATABASE = [
  {
    id: 'GST-901',
    initials: 'NV',
    title: 'Ms.',
    firstName: 'Neha',
    lastName: 'Verma',
    mobile: '+91 98765 43211',
    email: 'neha.verma@email.com',
    gender: 'Female',
    dob: '24-11-1992',
    idType: 'Passport',
    idNumber: 'P8829104',
    address: '45, Park Street, Kolkata, West Bengal - 700016',
    nationality: 'Indian',
    vipStatus: true,
    company: 'Tata Consultancy Services',
    roomPreference: 'High floor, corner room',
    bedPreference: 'King Bed',
    specialNotes: 'Frequent corporate guest. Prefers express checkout.',
    previousStays: [
      { id: 1, bookingNo: 'BK-8901', checkIn: '12-08-2026', checkOut: '14-08-2026', nights: 2, roomType: 'Deluxe Room', roomNo: '102', guests: 2, amount: 5600, status: 'Checked Out' },
      { id: 2, bookingNo: 'BK-8420', checkIn: '05-06-2026', checkOut: '08-06-2026', nights: 3, roomType: 'Executive Room', roomNo: '204', guests: 2, amount: 11760, status: 'Checked Out' },
      { id: 3, bookingNo: 'BK-7910', checkIn: '18-03-2026', checkOut: '19-03-2026', nights: 1, roomType: 'Deluxe Room', roomNo: '101', guests: 1, amount: 2800, status: 'Checked Out' },
      { id: 4, bookingNo: 'BK-7201', checkIn: '10-01-2026', checkOut: '12-01-2026', nights: 2, roomType: 'Suite Room', roomNo: '301', guests: 2, amount: 11200, status: 'Checked Out' },
      { id: 5, bookingNo: 'BK-6502', checkIn: '15-11-2025', checkOut: '17-11-2025', nights: 2, roomType: 'Deluxe Room', roomNo: '105', guests: 2, amount: 5600, status: 'Checked Out' }
    ]
  },
  {
    id: 'GST-902',
    initials: 'VR',
    title: 'Mr.',
    firstName: 'Vikramaditya',
    lastName: 'Roy',
    mobile: '+91 98231 44510',
    email: 'v.roy@hospitality.com',
    gender: 'Male',
    dob: '15-08-1990',
    idType: 'Aadhaar Card',
    idNumber: '4821 9920 1142',
    address: '123, Civil Line, Chhindwara, Madhya Pradesh - 480001',
    nationality: 'Indian',
    vipStatus: true,
    company: 'Moliaan Techno Services',
    roomPreference: 'Quiet room away from elevator',
    bedPreference: 'King Bed',
    specialNotes: 'Prefers non-smoking floor and extra mineral water.',
    previousStays: [
      { id: 1, bookingNo: 'BK-8750', checkIn: '01-08-2026', checkOut: '03-08-2026', nights: 2, roomType: 'Deluxe Room', roomNo: '101', guests: 2, amount: 5600, status: 'Checked Out' },
      { id: 2, bookingNo: 'BK-8100', checkIn: '14-04-2026', checkOut: '16-04-2026', nights: 2, roomType: 'Deluxe Room', roomNo: '101', guests: 2, amount: 5600, status: 'Checked Out' }
    ]
  },
  {
    id: 'GST-903',
    initials: 'AS',
    title: 'Mr.',
    firstName: 'Amit',
    lastName: 'Sharma',
    mobile: '+91 98221 44100',
    email: 'amit.sharma@techcorp.in',
    gender: 'Male',
    dob: '02-04-1988',
    idType: 'Driving License',
    idNumber: 'MP28-2018-9941',
    address: '502, Shivalik Heights, Pune, Maharashtra - 411038',
    nationality: 'Indian',
    vipStatus: false,
    company: 'TechCorp Solutions',
    roomPreference: 'High floor with city view',
    bedPreference: 'King Bed',
    specialNotes: 'Late check-in expected around 10 PM.',
    previousStays: [
      { id: 1, bookingNo: 'BK-7890', checkIn: '10-02-2026', checkOut: '12-02-2026', nights: 2, roomType: 'Executive Room', roomNo: '203', guests: 1, amount: 7840, status: 'Checked Out' }
    ]
  }
];

// Add-ons & Services Catalog
const ADDONS_CATALOG = [
  // Food & Beverage
  {
    id: 'srv-breakfast',
    category: 'Food & Beverage',
    name: 'Buffet Breakfast',
    description: 'Fresh morning breakfast buffet with hot live counters and beverages',
    rate: 350,
    unit: 'person',
    badgeType: 'vector',
    icon: UtensilsCrossed
  },
  {
    id: 'srv-executive-thali',
    category: 'Food & Beverage',
    name: 'Executive Meal Platter',
    description: 'Fresh lunch or dinner thali with 2 curries, dal, breads, rice & sweet',
    rate: 450,
    unit: 'meal',
    badgeType: 'vector',
    icon: UtensilsCrossed
  },
  {
    id: 'srv-cake',
    category: 'Food & Beverage',
    name: 'Celebration Cake (500g)',
    description: 'Fresh chocolate truffle or butterscotch cake for special occasions',
    rate: 650,
    unit: 'cake',
    badgeType: 'vector',
    icon: Cake
  },
  {
    id: 'srv-tea-snacks',
    category: 'Food & Beverage',
    name: 'Hot Tea / Coffee & Snacks',
    description: 'Cardamom masala tea or freshly brewed filter coffee with cookies',
    rate: 60,
    unit: 'order',
    badgeType: 'vector',
    icon: Coffee
  },

  // Room Services
  {
    id: 'srv-extrabed',
    category: 'Room Services',
    name: 'Extra Bed / Rollaway Mattress',
    description: 'Plush extra rollaway bed with fresh linen and pillows',
    rate: 500,
    unit: 'night',
    badgeType: 'vector',
    icon: BedDouble
  },
  {
    id: 'srv-laundry',
    category: 'Room Services',
    name: 'Laundry & Steam Ironing',
    description: 'Same-day hotel laundry, steam pressing, and dry cleaning',
    rate: 150,
    unit: 'kg',
    badgeType: 'vector',
    icon: Shirt
  },
  {
    id: 'srv-room-decor',
    category: 'Room Services',
    name: 'Room Floral Decoration',
    description: 'Fresh rose petals, fragrance diffusers, and luxury room styling',
    rate: 1200,
    unit: 'room',
    badgeType: 'vector',
    icon: Sparkles
  },

  // Transport
  {
    id: 'srv-airport-cab',
    category: 'Transport',
    name: 'Airport / Railway Station Pickup',
    description: 'Comfortable AC cab pickup or drop from airport or railway terminal',
    rate: 800,
    unit: 'trip',
    badgeType: 'vector',
    icon: Car
  },
  {
    id: 'srv-city-taxi',
    category: 'Transport',
    name: 'Local City Taxi (8 Hrs / 80 Km)',
    description: 'Dedicated air-conditioned sedan cab for local city errands & visits',
    rate: 1500,
    unit: 'day',
    badgeType: 'vector',
    icon: MapPin
  },

  // Other Services / Complimentary
  {
    id: 'srv-wakeup',
    category: 'Other Services',
    name: 'Morning Wake-up Call & Hot Tea',
    description: 'Scheduled front desk wake-up telephone call with morning tea',
    rate: 0,
    unit: 'free',
    badgeType: 'vector',
    icon: Bell
  }
];

export const NewReservationModule = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addNewBooking, notify, updateRoomStatus, hotelInfo, rooms: contextRooms } = useHotel();
  const containerRef = useRef(null);

  // Explicit useRef Focus Chain for Step 1 (Stay & Rooms)
  const checkInDateRef = useRef(null);
  const checkInTimeRef = useRef(null);
  const checkOutDateRef = useRef(null);
  const checkOutTimeRef = useRef(null);
  const nightsControlRef = useRef(null);
  const adultsControlRef = useRef(null);
  const kidsControlRef = useRef(null);
  const roomsControlRef = useRef(null);
  const roomRowRefs = useRef([]);
  const step1ContinueBtnRef = useRef(null);
  const [focusedRoomRowIndex, setFocusedRoomRowIndex] = useState(-1);

  // Read initial category from location state or default to ADVANCE
  const rawInitialCategory = location.state?.bookingCategory;
  const initialCategory =
    rawInitialCategory === 'CORPORATE' || rawInitialCategory === 'GROUP' ? rawInitialCategory : 'ADVANCE';
  const [bookingCategory, setBookingCategory] = useState(initialCategory);

  // Helper date generators for default walk-in dates
  const getTodayFormatted = () => {
    const d = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
  };

  const getTomorrowFormatted = (addDays = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + addDays);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
  };

  const toIsoDate = (formatted) => {
    if (!formatted) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) return formatted;
    const clean = formatted.split(' ')[0];
    const parts = clean.split('-');
    if (parts.length === 3) {
      if (parts[0].length === 2 && parts[2].length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      if (parts[0].length === 4 && parts[2].length === 2) {
        return `${parts[0]}-${parts[1]}-${parts[2]}`;
      }
    }
    return '';
  };

  const fromIsoDate = (iso) => {
    if (!iso) return '';
    const parts = iso.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      const dateObj = new Date(y, m - 1, d);
      if (!isNaN(dateObj.getTime())) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(d)}-${pad(m)}-${y} ${days[dateObj.getDay()]}`;
      }
    }
    return iso;
  };

  // Wizard active step (1 to 3)
  const [currentStep, setCurrentStep] = useState(1);
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // -------------------------------------------------------------------------
  // STEP 1 & 2 STATE: Dates, Rooms, Rates
  // -------------------------------------------------------------------------
  const [checkInDate, setCheckInDate] = useState(() => {
    if (location.state?.checkInDate) {
      try {
        const d = new Date(`${location.state.checkInDate}T00:00:00`);
        if (!isNaN(d.getTime())) {
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const pad = (n) => String(n).padStart(2, '0');
          return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
        }
      } catch (err) {}
      return location.state.checkInDate;
    }
    return getTodayFormatted();
  });
  const [checkOutDate, setCheckOutDate] = useState(() => {
    if (location.state?.checkInDate) {
      try {
        const d = new Date(`${location.state.checkInDate}T00:00:00`);
        if (!isNaN(d.getTime())) {
          d.setDate(d.getDate() + 1);
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const pad = (n) => String(n).padStart(2, '0');
          return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
        }
      } catch (err) {}
    }
    return getTomorrowFormatted(1);
  });
  const [checkInTime, setCheckInTime] = useState('12:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('11:00 AM');
  const [nights, setNights] = useState(1);
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [roomCount, setRoomCount] = useState(initialCategory === 'GROUP' ? 3 : 1);
  const [specialRequest, setSpecialRequest] = useState('All Types');
  const [activePills, setActivePills] = useState({
    'All Rooms': true,
    Deluxe: false,
    Executive: false,
    Suite: false,
    'Family Room': false
  });
  const [roomValidationError, setRoomValidationError] = useState(false);

  // Live Front Desk Inventory & Reservations synced directly from localStorage
  const [liveRooms, setLiveRooms] = useState(() => readLiveRoomsFromStorage(contextRooms));
  const [liveReservations, setLiveReservations] = useState(() => readLiveReservationsFromStorage());

  const syncLiveInventoryFromStorage = useCallback(() => {
    setLiveRooms(readLiveRoomsFromStorage(contextRooms));
    setLiveReservations(readLiveReservationsFromStorage());
  }, [contextRooms]);

  useEffect(() => {
    syncLiveInventoryFromStorage();
  }, [syncLiveInventoryFromStorage]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e && e.type === 'storage' && e.key !== null && e.key !== undefined) {
        if (e.key === ROOMS_STORAGE_KEY) {
          if (e.newValue === null) {
            setLiveRooms([]);
          } else {
            try {
              const parsed = JSON.parse(e.newValue);
              setLiveRooms(Array.isArray(parsed) ? parsed.map(normalizeLiveWizardRoom).filter(Boolean) : []);
            } catch (err) {
              setLiveRooms(readLiveRoomsFromStorage(contextRooms));
            }
          }
          return;
        }
        if (e.key === RESERVATIONS_STORAGE_KEY) {
          if (e.newValue === null) {
            setLiveReservations([]);
          } else {
            try {
              const parsed = JSON.parse(e.newValue);
              setLiveReservations(Array.isArray(parsed) ? parsed : []);
            } catch (err) {
              setLiveReservations(readLiveReservationsFromStorage());
            }
          }
          return;
        }
        return;
      }

      if (e && e.type === 'moliaan:rooms-updated' && Array.isArray(e.detail)) {
        setLiveRooms(e.detail.map(normalizeLiveWizardRoom).filter(Boolean));
        setLiveReservations(readLiveReservationsFromStorage());
        return;
      }

      syncLiveInventoryFromStorage();
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      syncLiveInventoryFromStorage();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('moliaan:rooms-updated', handleStorageChange);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('moliaan:rooms-updated', handleStorageChange);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [contextRooms, syncLiveInventoryFromStorage]);

  // Strict Availability Filter (Front Desk status + moliaan_custom_reservations_v4 date collisions)
  const availableRooms = useMemo(() => {
    return computeAvailableRooms(liveRooms, liveReservations, checkInDate, checkOutDate);
  }, [liveRooms, liveReservations, checkInDate, checkOutDate]);

  const [selectedRooms, setSelectedRooms] = useState(() => {
    const prefillNo = location.state?.prefilledRoomNo || location.state?.preselectedRoomId;
    if (prefillNo) {
      const targetNo = normalizeRoomIdValue(prefillNo);
      const match = availableRooms.find((r) => String(r.number) === targetNo);
      if (match) return [match];
    }
    if (initialCategory === 'GROUP') {
      return availableRooms.slice(0, 3);
    }
    return []; // Empty by default for new reservation so user chooses room explicitly
  });
  const selectedRoomsRef = useRef(selectedRooms);
  selectedRoomsRef.current = selectedRooms;
  useEffect(() => {
    selectedRoomsRef.current = selectedRooms;
  }, [selectedRooms]);

  // Keep selectedRooms synchronized when live availability or dates change on Step 1
  useEffect(() => {
    if (isBookingSuccess || currentStep !== 1) return;
    setSelectedRooms((prev) => {
      if (!Array.isArray(prev) || prev.length === 0) return prev;
      const availByNo = new Map(availableRooms.map((r) => [String(r.number), r]));
      const next = prev.map((sr) => availByNo.get(String(sr.number))).filter(Boolean);
      const sameLength = next.length === prev.length;
      const sameRefs = sameLength && next.every((r, i) => r === prev[i]);
      return sameRefs ? prev : next;
    });
  }, [availableRooms, currentStep, isBookingSuccess]);

  const [selectedRatePlanId, setSelectedRatePlanId] = useState(() => {
    if (initialCategory === 'CORPORATE') return 'corporate';
    return 'bar';
  });
  const [bedConfig, setBedConfig] = useState('King Size Bed');
  const [mealPlanChoice, setMealPlanChoice] = useState('EP - Room Only (European Plan)');
  const [customNightlyRate, setCustomNightlyRate] = useState('');
  const [extraBedCount, setExtraBedCount] = useState(0);
  const [roomRemarks, setRoomRemarks] = useState('');
  const [stayType, setStayType] = useState('STANDARD'); // 'STANDARD' (24-Hour/Overnight) | 'DAY_USE' (10-12 Hrs Transit)
  const [floorPreference, setFloorPreference] = useState('Any Available Floor');

  const handleSetStayType = useCallback((newType) => {
    setStayType(newType);
    if (newType === 'DAY_USE') {
      setCheckOutDate(checkInDate);
      setCheckOutTime('08:00 PM');
      setSelectedRatePlanId('dayuse');
      setCustomNightlyRate('');
    } else {
      setCheckOutDate(getTomorrowFormatted(1));
      setCheckOutTime(checkInTime || '11:00 AM');
      setSelectedRatePlanId('bar');
      setCustomNightlyRate('');
    }
  }, [checkInDate, checkInTime]);

  const handleCheckInDateChange = useCallback((newIso) => {
    if (!newIso) return;
    const formattedIn = fromIsoDate(newIso);
    setCheckInDate(formattedIn);

    if (stayType === 'DAY_USE') {
      setCheckOutDate(formattedIn);
    } else {
      const [y, m, d] = newIso.split('-').map(Number);
      const outDateObj = new Date(y, m - 1, d + (nights || 1));
      if (!isNaN(outDateObj.getTime())) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const pad = (n) => String(n).padStart(2, '0');
        const formattedOut = `${pad(outDateObj.getDate())}-${pad(outDateObj.getMonth() + 1)}-${outDateObj.getFullYear()} ${days[outDateObj.getDay()]}`;
        setCheckOutDate(formattedOut);
      }
    }
  }, [stayType, nights]);

  const handleCheckOutDateChange = useCallback((newIso) => {
    if (!newIso) return;
    const formattedOut = fromIsoDate(newIso);
    setCheckOutDate(formattedOut);

    const inIso = toIsoDate(checkInDate);
    if (inIso) {
      const inD = new Date(inIso);
      const outD = new Date(newIso);
      const diffMs = outD.getTime() - inD.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        setNights(diffDays);
      }
    }
  }, [checkInDate]);

  const handleNightsChange = useCallback((nextNightsOrFn) => {
    setNights((prev) => {
      const next = Math.max(1, typeof nextNightsOrFn === 'function' ? nextNightsOrFn(prev) : Number(nextNightsOrFn) || 1);
      if (stayType !== 'DAY_USE') {
        const inIso = toIsoDate(checkInDate);
        if (inIso) {
          const [y, m, d] = inIso.split('-').map(Number);
          const outDateObj = new Date(y, m - 1, d + next);
          if (!isNaN(outDateObj.getTime())) {
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const pad = (n) => String(n).padStart(2, '0');
            setCheckOutDate(`${pad(outDateObj.getDate())}-${pad(outDateObj.getMonth() + 1)}-${outDateObj.getFullYear()} ${days[outDateObj.getDay()]}`);
          }
        }
      }
      return next;
    });
  }, [checkInDate, stayType]);

  // -------------------------------------------------------------------------
  // CORPORATE BOOKING STATE (Flow B)
  // -------------------------------------------------------------------------
  const [selectedCorporateCompany, setSelectedCorporateCompany] = useState(CORPORATE_COMPANIES[0]);
  const [corporateData, setCorporateData] = useState({
    companyName: CORPORATE_COMPANIES[0].name,
    gstin: CORPORATE_COMPANIES[0].gst,
    pan: CORPORATE_COMPANIES[0].pan,
    address: CORPORATE_COMPANIES[0].address,
    contactPerson: CORPORATE_COMPANIES[0].contactPerson,
    officialEmail: CORPORATE_COMPANIES[0].email,
    contactMobile: CORPORATE_COMPANIES[0].mobile,
    employeeId: 'EMP-4482',
    designation: 'Senior Consultant',
    billingRouting: 'BTC' // 'BTC' (Bill to Company) | 'DESK' (Guest Pays at Desk)
  });

  // -------------------------------------------------------------------------
  // GROUP BOOKING STATE (Flow C)
  // -------------------------------------------------------------------------
  const [groupData, setGroupData] = useState({
    delegationName: 'Apex Technology Summit 2026',
    leaderTitle: 'Mr.',
    leaderFirstName: 'Priya',
    leaderLastName: 'Sharma',
    leaderMobile: '98112 99880',
    leaderEmail: 'priya.sharma@apexsummit.org',
    organizationName: 'Apex Tech Global',
    idProofType: 'Aadhaar Card',
    idProofNumber: '5541 8892 0019',
    idDocumentUrl: '',
    idDocumentName: '',
    isMasterFolio: true
  });
  const [roomingList, setRoomingList] = useState({});

  const getRoomGuest = useCallback((roomNumber) => {
    return (
      roomingList[roomNumber] || {
        guestName: '',
        mobile: '',
        idProofType: 'Aadhaar Card',
        idProofNumber: ''
      }
    );
  }, [roomingList]);

  const updateRoomGuest = useCallback((roomNumber, field, value) => {
    setRoomingList((prev) => ({
      ...prev,
      [roomNumber]: {
        ...(prev[roomNumber] || {
          guestName: '',
          mobile: '',
          idProofType: 'Aadhaar Card',
          idProofNumber: ''
        }),
        [field]: value
      }
    }));
  }, []);

  const handleDuplicateLeader = useCallback(() => {
    const updated = {};
    selectedRooms.forEach((r, idx) => {
      updated[r.number] = {
        guestName:
          idx === 0
            ? `${groupData.leaderFirstName} ${groupData.leaderLastName}`.trim()
            : `${groupData.leaderLastName} Group Guest ${idx + 1}`,
        mobile: groupData.leaderMobile,
        idProofType: groupData.idProofType,
        idProofNumber: groupData.idProofNumber
      };
    });
    setRoomingList(updated);
    notify?.(`Duplicated Group Leader details across ${selectedRooms.length} room(s)`, 'success');
  }, [selectedRooms, groupData, notify]);

  const handleClearRoomingList = useCallback(() => {
    setRoomingList({});
    notify?.('Cleared rooming list entries', 'info');
  }, [notify]);

  // Filtered rooms list for Step 1 (from live available rooms)
  const filteredRooms = useMemo(() => {
    return availableRooms.filter((room) => {
      if (activePills['All Rooms']) return true;
      const typeLower = (room.type || '').toLowerCase();
      const catLower = (room.category || '').toLowerCase();
      const hasCategoryFilter = activePills.Deluxe || activePills.Executive || activePills.Suite || activePills['Family Room'];
      if (hasCategoryFilter) {
        if (activePills.Deluxe && (catLower.includes('deluxe') || typeLower.includes('deluxe'))) return true;
        if (activePills.Executive && (catLower.includes('executive') || typeLower.includes('executive'))) return true;
        if (activePills.Suite && (catLower.includes('suite') || typeLower.includes('suite'))) return true;
        if (activePills['Family Room'] && (catLower.includes('family') || typeLower.includes('family'))) return true;
        return false;
      }
      return true;
    });
  }, [availableRooms, activePills]);

  useEffect(() => {
    roomRowRefs.current = roomRowRefs.current.slice(0, filteredRooms.length);
  }, [filteredRooms.length]);

  const handleSelectCategory = (cat) => {
    setBookingCategory(cat);
    setBookingType(cat);
    if (cat === 'ADVANCE') {
      setSelectedRatePlanId('bar');
      notify?.('Switched to Advance Booking mode', 'info');
    } else if (cat === 'CORPORATE') {
      setSelectedRatePlanId('corporate');
      setTaxInvoiceTarget('company');
      notify?.('Switched to Corporate Booking mode (GSTIN & Negotiated Rate)', 'info');
    } else if (cat === 'GROUP') {
      setSelectedRatePlanId('bar');
      if (selectedRooms.length < 2) {
        const groupRooms = filteredRooms.slice(0, 3);
        setSelectedRooms(groupRooms);
        setRoomCount(Math.max(1, groupRooms.length));
      }
      notify?.('Switched to Group Booking mode (Multi-Room & Master Folio)', 'info');
    }
  };

  // -------------------------------------------------------------------------
  // STEP 3 STATE: Primary Guest & Additional Guests
  // -------------------------------------------------------------------------
  const [bookingType, setBookingType] = useState(initialCategory);
  const [primaryGuest, setPrimaryGuest] = useState({
    title: 'Mr.',
    firstName: 'Ramesh',
    lastName: 'Verma',
    mobileCode: '+91',
    mobile: '98231 44510',
    email: 'v.roy@hospitality.com',
    idProofType: 'Aadhaar Card',
    idProofNumber: '4821 9920 1142',
    idDocumentUrl: '',
    idDocumentName: '',
    address: '123, Civil Line, Chhindwara, Madhya Pradesh - 480001',
    nationality: 'Indian',
    dob: '1990-08-15',
    gender: 'Male',
    specialRequests: '',
    vipStatus: true,
    company: 'Moliaan Techno Services'
  });

  const [additionalGuests, setAdditionalGuests] = useState([
    { id: 1, title: 'Mrs.', firstName: 'Meera', lastName: 'Verma', mobile: '+91 98231 44511', idProof: 'Aadhaar Card', idNumber: '4821 9920 1143', relationship: 'Spouse' }
  ]);

  // -------------------------------------------------------------------------
  // MODALS STATE: Search Guest & Add Guest
  // -------------------------------------------------------------------------
  const [showSearchGuestModal, setShowSearchGuestModal] = useState(false);
  const [searchGuestQuery, setSearchGuestQuery] = useState('neha verma');
  const [searchGuestTab, setSearchGuestTab] = useState('name'); // 'name' | 'mobile' | 'email' | 'id' | 'company'
  const [showActiveGuestsOnly, setShowActiveGuestsOnly] = useState(false);
  const [selectedSearchGuest, setSelectedSearchGuest] = useState(MOCK_GUEST_DATABASE[0]);

  const [showAddGuestModal, setShowAddGuestModal] = useState(false);
  const [newGuestForm, setNewGuestForm] = useState({
    title: 'Mr.',
    firstName: '',
    lastName: '',
    mobile: '+91 ',
    email: '',
    idProofType: 'Aadhaar Card',
    idProofNumber: '',
    idDocumentUrl: '',
    idDocumentName: '',
    nationality: 'Indian',
    dob: '1995-01-01',
    gender: 'Male',
    relationship: 'Friend',
    sameAddress: true,
    addAnother: false
  });

  // -------------------------------------------------------------------------
  // STEP 2 EXTRA SERVICES CART STATE
  // -------------------------------------------------------------------------
  const [selectedAddonsCart, setSelectedAddonsCart] = useState({});

  // -------------------------------------------------------------------------
  // STEP 3 STATE: Payment Settlement & Guarantee Engine
  // -------------------------------------------------------------------------
  const [paymentTab, setPaymentTab] = useState('upi'); // 'upi' | 'card' | 'cash' | 'pay_at_checkin' | 'company'
  const [guaranteeStrategy, setGuaranteeStrategy] = useState('full'); // 'full' | 'partial' | 'preauth' | 'checkin'
  const [customAdvanceAmount, setCustomAdvanceAmount] = useState('');
  const [collectSecurityDeposit, setCollectSecurityDeposit] = useState(false);
  const [taxInvoiceTarget, setTaxInvoiceTarget] = useState(initialCategory === 'CORPORATE' ? 'company' : 'individual'); // 'company' | 'individual'
  const [sendReceiptNotifications, setSendReceiptNotifications] = useState(true);

  const handleSelectPaymentTab = useCallback((tabId) => {
    setPaymentTab(tabId);
    if (tabId === 'pay_at_checkin') {
      setGuaranteeStrategy('checkin');
    } else if (guaranteeStrategy === 'checkin') {
      setGuaranteeStrategy('full');
    }
  }, [guaranteeStrategy]);

  // UPI Specific State
  const [upiUtr, setUpiUtr] = useState('429188291039');
  const [upiVpa, setUpiVpa] = useState('guest.pay@okhdfcbank');
  const [upiVerified, setUpiVerified] = useState(false);
  const [qrRefreshCount, setQrRefreshCount] = useState(0);

  // Card Specific State
  const [edcTerminal, setEdcTerminal] = useState('term-01');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 4092');
  const [cardHolder, setCardHolder] = useState('Amit Verma');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardAuthCode, setCardAuthCode] = useState('APPR-88219');
  const [cardNetwork, setCardNetwork] = useState('Visa Signature');
  const [cardLast4, setCardLast4] = useState('4092');

  // Cash Specific State
  const [cashTendered, setCashTendered] = useState('');

  // Bill to Company State
  const [corpPoNumber, setCorpPoNumber] = useState('PO-2026-MOL-089');
  const [corpApprover, setCorpApprover] = useState('Priya Sharma (Travel Manager)');

  // -------------------------------------------------------------------------
  // CONTAINER-SAFE SCROLLING HELPER
  // -------------------------------------------------------------------------
  const scrollElementIntoSafeView = useCallback((element) => {
    if (!element) return;
    const container = document.getElementById('main-scroll-container');
    if (!container) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    const rect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const topBuffer = 90; // clearance for sticky 64px header
    const bottomBuffer = 70; // clearance for sticky footer

    if (rect.top < containerRect.top + topBuffer) {
      container.scrollBy({
        top: rect.top - containerRect.top - topBuffer,
        behavior: 'smooth'
      });
    } else if (rect.bottom > containerRect.bottom - bottomBuffer) {
      container.scrollBy({
        top: rect.bottom - containerRect.bottom + bottomBuffer,
        behavior: 'smooth'
      });
    }
  }, []);

  // -------------------------------------------------------------------------
  // PRICING CALCULATIONS
  // -------------------------------------------------------------------------
  const currentRatePlan = RATE_PLANS.find((p) => p.id === selectedRatePlanId) || RATE_PLANS[0];
  const rateMultiplier = (100 - currentRatePlan.discount) / 100;

  const standardNightlyRate = useMemo(() => {
    if (selectedRooms.length === 0) return 0;
    const factor = stayType === 'DAY_USE' && selectedRatePlanId !== 'dayuse' ? 0.5 : rateMultiplier;
    return selectedRooms.reduce((acc, r) => acc + Math.round(r.rate * factor), 0);
  }, [selectedRooms, rateMultiplier, stayType, selectedRatePlanId]);

  const effectiveNightlyRate = useMemo(() => {
    if (customNightlyRate !== '' && !isNaN(Number(customNightlyRate)) && Number(customNightlyRate) >= 0) {
      return Number(customNightlyRate);
    }
    return standardNightlyRate;
  }, [customNightlyRate, standardNightlyRate]);

  const effectiveStayUnits = useMemo(() => {
    return stayType === 'DAY_USE' ? 1 : nights;
  }, [stayType, nights]);

  const currentMealPlan = useMemo(() => {
    const code = (mealPlanChoice || 'EP').split(' ')[0].toUpperCase();
    return MEAL_PLANS.find((m) => m.code === code) || MEAL_PLANS[0];
  }, [mealPlanChoice]);

  const mealPlanCharges = useMemo(() => {
    if (selectedRooms.length === 0 || currentMealPlan.rate <= 0) return 0;
    return currentMealPlan.rate * selectedRooms.length * effectiveStayUnits;
  }, [selectedRooms.length, currentMealPlan.rate, effectiveStayUnits]);

  const roomCharges = useMemo(() => {
    if (selectedRooms.length === 0) return 0;
    const extraBedCharge = extraBedCount * 500 * effectiveStayUnits;
    return effectiveNightlyRate * effectiveStayUnits + extraBedCharge;
  }, [selectedRooms, effectiveNightlyRate, effectiveStayUnits, extraBedCount]);

  const roomTaxes = useMemo(() => {
    return Math.round((roomCharges + mealPlanCharges) * 0.12); // 12% GST on room + meal plan
  }, [roomCharges, mealPlanCharges]);

  // Add-ons Subtotal, Service Charge (10%), Taxes (12%), and Total Add-ons Amount
  const addonsSubtotal = useMemo(() => {
    return Object.entries(selectedAddonsCart).reduce((sum, [id, qty]) => {
      if (!qty || qty <= 0) return sum;
      const item = ADDONS_CATALOG.find((a) => a.id === id);
      return sum + (item ? item.rate * qty : 0);
    }, 0);
  }, [selectedAddonsCart]);

  const addonsServiceCharge = useMemo(() => {
    return Math.round(addonsSubtotal * 0.10); // 10% Service Charge
  }, [addonsSubtotal]);

  const addonsTaxes = useMemo(() => {
    return Math.round((addonsSubtotal + addonsServiceCharge) * 0.12); // 12% GST
  }, [addonsSubtotal, addonsServiceCharge]);

  const totalAddonsAmount = addonsSubtotal + addonsServiceCharge + addonsTaxes;
  const grandTotal = roomCharges + mealPlanCharges + roomTaxes + totalAddonsAmount;

  // Base advance calculation
  const calculatedAdvanceAmount = useMemo(() => {
    if (paymentTab === 'pay_at_checkin' || guaranteeStrategy === 'checkin') return 0;
    if (guaranteeStrategy === 'full') return grandTotal;
    if (guaranteeStrategy === 'partial') {
      const val = Number(customAdvanceAmount);
      return isNaN(val) || val <= 0 ? Math.round(grandTotal / 2) : Math.min(grandTotal, val);
    }
    if (guaranteeStrategy === 'preauth') return grandTotal;
    return grandTotal;
  }, [paymentTab, guaranteeStrategy, grandTotal, customAdvanceAmount]);

  const securityDepositAmount = collectSecurityDeposit ? 2000 : 0;
  const totalSettlementNow = calculatedAdvanceAmount + securityDepositAmount;
  const balanceDueAtCheckout = Math.max(0, grandTotal - calculatedAdvanceAmount);

  // Cash return change calculation
  const cashReceivedValue = Number(cashTendered) || totalSettlementNow;
  const cashChangeToReturn = Math.max(0, cashReceivedValue - totalSettlementNow);
  const cashShortfall = Math.max(0, totalSettlementNow - cashReceivedValue);

  // Taxes breakdown (CGST 6% + SGST 6%)
  const totalGstTaxes = roomTaxes + addonsTaxes;
  const cgstAmount = Math.round(totalGstTaxes / 2);
  const sgstAmount = totalGstTaxes - cgstAmount;

  // -------------------------------------------------------------------------
  // STEP 2 ADD-ONS TOGGLE ACTION
  // -------------------------------------------------------------------------
  const handleToggleSelect = useCallback((addonId) => {
    setSelectedAddonsCart((prev) => {
      const currentQty = prev[addonId] || 0;
      if (currentQty > 0) {
        const copy = { ...prev };
        delete copy[addonId];
        notify('Service removed from booking', 'info');
        return copy;
      } else {
        const item = ADDONS_CATALOG.find((a) => a.id === addonId);
        notify(`Added ${item?.name || 'service'} to booking`, 'success');
        return { ...prev, [addonId]: 1 };
      }
    });
  }, [notify]);

  // -------------------------------------------------------------------------
  // MODAL ACTIONS
  // -------------------------------------------------------------------------
  const handleSelectSearchedGuest = (guest) => {
    setPrimaryGuest({
      title: guest.title || 'Mr.',
      firstName: guest.firstName || '',
      lastName: guest.lastName || '',
      mobileCode: '+91',
      mobile: guest.mobile ? guest.mobile.replace('+91 ', '') : '',
      email: guest.email || '',
      idProofType: guest.idType || 'Aadhaar Card',
      idProofNumber: guest.idNumber || '',
      address: guest.address || '',
      nationality: guest.nationality || 'Indian',
      dob: guest.dob || '1990-08-15',
      gender: guest.gender || 'Male',
      specialRequests: guest.specialNotes || '',
      vipStatus: guest.vipStatus || false,
      company: guest.company || ''
    });
    setShowSearchGuestModal(false);
    notify(`Auto-filled guest profile for ${guest.firstName} ${guest.lastName}`, 'success');
  };

  const handleSaveNewGuest = (e) => {
    if (e) e.preventDefault();
    if (!newGuestForm.firstName.trim()) {
      notify('First name is required', 'warning');
      return;
    }
    const newGuest = {
      id: Date.now(),
      title: newGuestForm.title,
      firstName: newGuestForm.firstName,
      lastName: newGuestForm.lastName,
      mobile: newGuestForm.mobile,
      idProof: newGuestForm.idProofType,
      idNumber: newGuestForm.idProofNumber,
      idDocumentUrl: newGuestForm.idDocumentUrl || '',
      idDocumentName: newGuestForm.idDocumentName || '',
      relationship: newGuestForm.relationship
    };
    setAdditionalGuests((prev) => [...prev, newGuest]);
    notify(`Added guest: ${newGuest.title} ${newGuest.firstName} ${newGuest.lastName}`, 'success');

    if (newGuestForm.addAnother) {
      setNewGuestForm((prev) => ({
        ...prev,
        firstName: '',
        lastName: '',
        mobile: '+91 ',
        idProofNumber: '',
        idDocumentUrl: '',
        idDocumentName: ''
      }));
    } else {
      setNewGuestForm((prev) => ({
        ...prev,
        firstName: '',
        lastName: '',
        mobile: '+91 ',
        idProofNumber: '',
        idDocumentUrl: '',
        idDocumentName: ''
      }));
      setShowAddGuestModal(false);
    }
  };

  // -------------------------------------------------------------------------
  // FINAL SUBMISSION ACTION & CONFIRMATION
  // -------------------------------------------------------------------------
  const handleConfirmReservation = useCallback(() => {
    const assignedRoomNumber = selectedRooms[0]?.number || '';
    const computedGuestName =
      bookingCategory === 'GROUP'
        ? `${groupData.leaderTitle} ${groupData.leaderFirstName} ${groupData.leaderLastName} (${groupData.delegationName})`
        : `${primaryGuest.title} ${primaryGuest.firstName} ${primaryGuest.lastName}`;
    const computedPhone =
      bookingCategory === 'GROUP'
        ? groupData.leaderMobile
        : `${primaryGuest.mobileCode} ${primaryGuest.mobile}`;
    const computedEmail =
      bookingCategory === 'GROUP' ? groupData.leaderEmail : primaryGuest.email;
    const computedAddress =
      bookingCategory === 'CORPORATE'
        ? corporateData.address
        : primaryGuest.address || 'Indore, Madhya Pradesh';
    const computedSource =
      bookingCategory === 'CORPORATE'
        ? `Corporate: ${corporateData.companyName} (GST: ${corporateData.gstin})`
        : bookingCategory === 'GROUP'
        ? `Group: ${groupData.delegationName}`
        : 'Advance Booking';

    const nowTimestamp = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const isPayAtCheckIn = paymentTab === 'pay_at_checkin' || guaranteeStrategy === 'checkin';
    const isCorporateBtc = bookingCategory === 'CORPORATE' && corporateData.billingRouting === 'BTC';

    const bookingRefId = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
    const bookingPayload = {
      id: bookingRefId,
      bookingNumber: bookingRefId,
      bookingTimestamp: nowTimestamp,
      createdAt: nowTimestamp,
      bookingCreatedAt: nowTimestamp,
      bookingCategory,
      corporateData: bookingCategory === 'CORPORATE' ? corporateData : null,
      groupData: bookingCategory === 'GROUP' ? { ...groupData, roomingList } : null,
      guestName: computedGuestName,
      phone: computedPhone,
      email: computedEmail,
      address: computedAddress,
      idProof: `${primaryGuest.idProofType || 'Aadhaar Card'} (${primaryGuest.idProofNumber ? primaryGuest.idProofNumber.slice(-4) : 'XXXX'})`,
      idProofType: bookingCategory === 'GROUP' ? groupData.idProofType : primaryGuest.idProofType,
      idNumber: bookingCategory === 'GROUP' ? groupData.idProofNumber : primaryGuest.idProofNumber,
      idDocumentUrl: bookingCategory === 'GROUP' ? groupData.idDocumentUrl : primaryGuest.idDocumentUrl,
      idDocumentName: bookingCategory === 'GROUP' ? groupData.idDocumentName : primaryGuest.idDocumentName,
      additionalGuests,
      additionalGuestsCount: `${additionalGuests.length} Extra Guests`,
      roomType: selectedRooms.map((r) => r.type).join(', ') || 'Deluxe',
      roomNumber: assignedRoomNumber,
      roomsList: selectedRooms.map((r) => r.number),
      checkInDate: checkInDate,
      checkInTime: checkInTime,
      checkOutDate: checkOutDate,
      checkOutTime: checkOutTime,
      checkIn: `${checkInDate} (${checkInTime})`,
      checkOut: `${checkOutDate} (${checkOutTime})`,
      nights: stayType === 'DAY_USE' ? 1 : nights,
      stayType: stayType === 'DAY_USE' ? 'Day-Use / Short Stay (10-12 Hrs)' : '24-Hour / Full Stay',
      adults,
      children: childrenCount,
      ratePlan: currentRatePlan.name,
      amountPaid: (isCorporateBtc ? 0 : totalSettlementNow).toLocaleString('en-IN'),
      paymentMethod: isCorporateBtc
        ? 'Bill to Company (BTC)'
        : isPayAtCheckIn
        ? 'Pay at Check-In'
        : paymentTab.toUpperCase(),
      transactionId: isPayAtCheckIn
        ? 'PAY-AT-CHECKIN'
        : paymentTab === 'cash'
        ? `CASH-${Date.now().toString().slice(-4)}`
        : paymentTab === 'card'
        ? (cardAuthCode || `CARD-${Date.now().toString().slice(-5)}`)
        : (upiUtr || `TXN-${Date.now().toString().slice(-6)}`),
      paymentDate: nowTimestamp,
      mealPlan: mealPlanChoice,
      extraBed: extraBedCount > 0,
      remarks: [primaryGuest.specialRequests, roomRemarks].filter(Boolean).join(' | ') || 'Advance reservation',
      roomCharges: roomCharges.toLocaleString('en-IN'),
      mealPlanCharges: mealPlanCharges.toLocaleString('en-IN'),
      addonsTotal: totalAddonsAmount.toLocaleString('en-IN'),
      subtotal: (roomCharges + mealPlanCharges + addonsSubtotal).toLocaleString('en-IN'),
      taxes: (roomTaxes + addonsTaxes).toLocaleString('en-IN'),
      totalBookingAmount: grandTotal.toLocaleString('en-IN'),
      balance: (isCorporateBtc ? grandTotal : balanceDueAtCheckout).toLocaleString('en-IN'),
      source: computedSource,
      amount: grandTotal,
      advancePaid: isCorporateBtc ? 0 : totalSettlementNow,
      balanceDue: isCorporateBtc ? grandTotal : balanceDueAtCheckout,
      status: 'Confirmed'
    };

    addNewBooking(bookingPayload);
    if (updateRoomStatus) {
      selectedRooms.forEach((rm) => {
        updateRoomStatus(rm.number, 'Reserved', {
          guest: computedGuestName,
          phone: computedPhone,
          checkIn: `${checkInDate} (${checkInTime})`,
          checkInDate: checkInDate,
          checkInTime: checkInTime,
          checkOut: `${checkOutDate} (${checkOutTime})`,
          checkOutDate: checkOutDate,
          checkOutTime: checkOutTime,
          bookingCreatedAt: nowTimestamp,
          createdAt: nowTimestamp,
          idProofType: bookingCategory === 'GROUP' ? groupData.idProofType : primaryGuest.idProofType,
          idNumber: bookingCategory === 'GROUP' ? groupData.idProofNumber : primaryGuest.idProofNumber,
          idDocumentUrl: bookingCategory === 'GROUP' ? groupData.idDocumentUrl : primaryGuest.idDocumentUrl,
          idDocumentName: bookingCategory === 'GROUP' ? groupData.idDocumentName : primaryGuest.idDocumentName,
          additionalGuests,
          pax: { adults, children: childrenCount },
          amount: grandTotal
        });
      });
    }

    try {
      const existingRes = JSON.parse(localStorage.getItem(RESERVATIONS_STORAGE_KEY) || '[]');
      const newCustomRes = {
        id: bookingRefId,
        bookingId: bookingRefId,
        guestName: computedGuestName,
        phone: computedPhone,
        roomNo: assignedRoomNumber,
        roomNumber: assignedRoomNumber,
        roomsList: selectedRooms.map((r) => r.number),
        roomType: selectedRooms[0]?.type || 'Deluxe',
        checkInDate,
        checkInTime,
        checkOutDate,
        checkOutTime,
        nights: stayType === 'DAY_USE' ? 1 : nights,
        stayType: stayType === 'DAY_USE' ? 'Day-Use / Short Stay (10-12 Hrs)' : '24-Hour / Full Stay',
        adults,
        children: childrenCount,
        idProofType: bookingCategory === 'GROUP' ? groupData.idProofType : primaryGuest.idProofType,
        idNumber: bookingCategory === 'GROUP' ? groupData.idProofNumber : primaryGuest.idProofNumber,
        idDocumentUrl: bookingCategory === 'GROUP' ? groupData.idDocumentUrl : primaryGuest.idDocumentUrl,
        idDocumentName: bookingCategory === 'GROUP' ? groupData.idDocumentName : primaryGuest.idDocumentName,
        additionalGuests,
        totalAmount: grandTotal,
        amount: grandTotal,
        advancePaid: isCorporateBtc ? 0 : totalSettlementNow,
        balance: isCorporateBtc ? grandTotal : balanceDueAtCheckout,
        paymentStatus: totalSettlementNow >= grandTotal && !isCorporateBtc ? 'Paid' : totalSettlementNow > 0 && !isCorporateBtc ? 'Partial' : 'Pending',
        bookingSource: bookingCategory === 'CORPORATE' ? 'Corporate' : bookingCategory === 'GROUP' ? 'Group' : 'Advance Booking',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      };
      const nextCustomReservations = [newCustomRes, ...existingRes];
      localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(nextCustomReservations));
      localStorage.setItem('moliaan_reservations', JSON.stringify(nextCustomReservations));
      setLiveReservations(nextCustomReservations);

      const roomsSaved = localStorage.getItem(ROOMS_STORAGE_KEY);
      const parsedRooms = roomsSaved ? JSON.parse(roomsSaved) : liveRooms;
      if (Array.isArray(parsedRooms)) {
        const updatedRooms = parsedRooms.map((r) => {
          const rNo = normalizeRoomIdValue(r.roomNumber || r.roomNo || r.number || r.id);
          if (selectedRooms.some((sr) => normalizeRoomIdValue(sr.number) === rNo)) {
            return {
              ...r,
              status: 'Reserved',
              guest: computedGuestName,
              phone: computedPhone,
              checkIn: `${checkInDate} (${checkInTime})`,
              checkOut: `${checkOutDate} (${checkOutTime})`,
              amount: grandTotal
            };
          }
          return r;
        });
        localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(updatedRooms));
        setLiveRooms(updatedRooms.map(normalizeLiveWizardRoom).filter(Boolean));
        window.dispatchEvent(new CustomEvent('moliaan:rooms-updated', { detail: updatedRooms }));
      }
    } catch (e) {
      console.warn('LocalStorage reservation sync warning:', e);
    }

    setConfirmedBookingData(bookingPayload);
    setIsBookingSuccess(true);
    notify?.(`Booking Confirmed! Reservation ${bookingRefId} created and room blocked.`, 'success');
  }, [
    bookingCategory,
    corporateData,
    groupData,
    roomingList,
    primaryGuest,
    additionalGuests,
    selectedRooms,
    liveRooms,
    checkInDate,
    checkOutDate,
    checkInTime,
    checkOutTime,
    stayType,
    mealPlanChoice,
    extraBedCount,
    roomRemarks,
    upiUtr,
    cardAuthCode,
    grandTotal,
    roomCharges,
    totalAddonsAmount,
    addonsSubtotal,
    roomTaxes,
    addonsTaxes,
    totalSettlementNow,
    balanceDueAtCheckout,
    paymentTab,
    guaranteeStrategy,
    nights,
    adults,
    childrenCount,
    currentRatePlan,
    addNewBooking,
    updateRoomStatus,
    notify
  ]);

  const handleToggleRoom = useCallback((room) => {
    setSelectedRooms((prev) => {
      const exists = prev.some((r) => r.number === room.number);
      const next = exists ? prev.filter((r) => r.number !== room.number) : [...prev, room];
      if (next.length > 0) {
        setRoomValidationError(false);
      }
      return next;
    });
  }, []);

  const focusStep1Target = useCallback((refOrEl, shouldSelect = false) => {
    const el = refOrEl?.current ?? refOrEl;
    if (!el || typeof el.focus !== 'function') return;
    el.focus();
    if (shouldSelect && el.tagName === 'INPUT' && el.type !== 'date' && typeof el.select === 'function') {
      try { el.select(); } catch (_) {}
    }
    scrollElementIntoSafeView(el);
  }, [scrollElementIntoSafeView]);

  const handleProceedFromStep1 = useCallback(() => {
    const currentRooms = selectedRoomsRef.current || [];
    if (currentRooms.length === 0) {
      setRoomValidationError(true);
      notify?.('⚠️ Please select at least one room to proceed', 'warning');
      const activeEl = document.activeElement;
      const alreadyInRoomTable = Boolean(activeEl?.closest?.('#available-rooms-section [data-room-row="true"]'));
      if (!alreadyInRoomTable) {
        const tableSection = document.getElementById('available-rooms-section');
        if (tableSection) {
          tableSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setTimeout(() => {
          const firstRoomRow = roomRowRefs.current[0] || document.querySelector('[data-room-row="true"]');
          if (firstRoomRow) firstRoomRow.focus();
        }, 50);
      }
      return false;
    }
    setRoomValidationError(false);
    setCurrentStep(2);
    notify?.('Step 2: Guest & Tariff', 'info');
    return true;
  }, [notify]);

  const handleStartNewBooking = useCallback(() => {
    setIsBookingSuccess(false);
    setCurrentStep(1);
    notify?.('Starting fresh reservation wizard...', 'info');
  }, [notify]);

  const handleEditStep = useCallback((stepNum) => {
    const clampedStep = Math.min(3, Math.max(1, Number(stepNum) || 1));
    setIsBookingSuccess(false);
    setCurrentStep(clampedStep);
    notify?.(`Navigated to Step ${clampedStep} to modify reservation`, 'info');
  }, [notify]);

  const handleProceedFromStep2 = useCallback(() => {
    if (bookingCategory === 'GROUP') {
      if (!groupData.leaderFirstName.trim()) {
        notify?.('⚠️ Please enter Group Leader First Name', 'warning');
        const el = document.getElementById('group-leader-firstname-input');
        if (el) { el.focus(); if (typeof el.select === 'function') el.select(); }
        return false;
      }
      if (!groupData.leaderMobile.trim()) {
        notify?.('⚠️ Please enter Group Leader Mobile Number', 'warning');
        const el = document.getElementById('group-leader-mobile-input');
        if (el) { el.focus(); if (typeof el.select === 'function') el.select(); }
        return false;
      }
    } else {
      if (!primaryGuest.firstName.trim()) {
        notify?.('⚠️ Please enter Guest First Name', 'warning');
        const el = document.getElementById('guest-firstname-input');
        if (el) { el.focus(); if (typeof el.select === 'function') el.select(); }
        return false;
      }
      if (!primaryGuest.mobile.trim()) {
        notify?.('⚠️ Please enter Guest Mobile Number', 'warning');
        const el = document.getElementById('guest-mobile-input');
        if (el) { el.focus(); if (typeof el.select === 'function') el.select(); }
        return false;
      }
    }
    setCurrentStep(3);
    notify?.('Step 3: Payment & Confirm', 'info');
    return true;
  }, [bookingCategory, groupData, primaryGuest, notify]);

  // Automatic Smooth Focus on Step Transition & Initial Mount for 100% Mouse-Free Front Desk
  useEffect(() => {
    const focusCurrentStepInput = () => {
      if (currentStep === 1) {
        const el = checkInDateRef.current || document.getElementById('step1-checkin-date');
        if (el) el.focus();
      } else if (currentStep === 2) {
        const el =
          bookingCategory === 'GROUP'
            ? document.getElementById('group-delegation-input')
            : document.getElementById('guest-mobile-input') || document.getElementById('guest-firstname-input');
        if (el) { el.focus(); try { el.select(); } catch (_) {} }
      } else if (currentStep === 3) {
        const el = document.getElementById('btn-confirm-reservation');
        if (el) el.focus();
      }
    };

    focusCurrentStepInput();
    const timer1 = setTimeout(focusCurrentStepInput, 50);
    const timer2 = setTimeout(focusCurrentStepInput, 150);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [currentStep, bookingCategory]);

  // Form Enter-to-Next Navigation is managed uniformly in handleKeyDown
  // to prevent duplicate keydown triggers across nested containers

  // -------------------------------------------------------------------------
  // GLOBAL KEYBOARD NAVIGATION (3-STEP WIZARD)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isBookingSuccess) return;

      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.getAttribute('data-moliaan-select') === 'true');

      // Modal Trap Handling
      if (showSearchGuestModal || showAddGuestModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowSearchGuestModal(false);
          setShowAddGuestModal(false);
          return;
        }
        if (showSearchGuestModal) {
          if (e.key === 'F3') {
            e.preventDefault();
            setShowSearchGuestModal(false);
            setShowAddGuestModal(true);
            return;
          }
          if (e.key === 'Enter') {
            if (isInput) {
              handleFormKeyDown(e);
              return;
            } else {
              e.preventDefault();
              if (selectedSearchGuest) handleSelectSearchedGuest(selectedSearchGuest);
              return;
            }
          }
        }
        if (showAddGuestModal) {
          if (e.key === 'F2' || (e.key === 'Enter' && e.ctrlKey)) {
            e.preventDefault();
            handleSaveNewGuest();
            return;
          }
          if (e.key === 'Enter' && isInput) {
            handleFormKeyDown(e);
            return;
          }
        }
        return;
      }

      // Global Esc back navigation
      if (e.key === 'Escape') {
        e.preventDefault();
        if (currentStep > 1) {
          setCurrentStep((prev) => prev - 1);
        } else {
          navigate('/bookings');
        }
        return;
      }

      // Step 1 Specific Hotkeys
      if (currentStep === 1) {
        if (e.key === 'F4') {
          e.preventDefault();
          handleProceedFromStep1();
          return;
        }
      }

      // Step 2 (Guest & Tariff) Specific Hotkeys
      if (currentStep === 2) {
        if (e.key === 'F3') {
          e.preventDefault();
          setShowAddGuestModal(true);
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          handleProceedFromStep2();
          return;
        }
        if (e.key === 'F5') {
          e.preventDefault();
          setShowSearchGuestModal(true);
          return;
        }
      }

      // Step 3 (Payment & Confirm) Hotkeys & Payment Tab Traversal
      if (currentStep === 3) {
        if (e.key === 'F2') {
          e.preventDefault();
          handleSelectPaymentTab('upi');
          notify?.('Settlement mode: UPI / Dynamic QR (F2)', 'info');
          return;
        }
        if (e.key === 'F3') {
          e.preventDefault();
          handleSelectPaymentTab('card');
          notify?.('Settlement mode: Credit / Debit Card (F3)', 'info');
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          handleConfirmReservation();
          return;
        }

        // ArrowLeft / ArrowRight switches payment mode tabs when not typing
        if (!isInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          const tabs =
            bookingCategory === 'CORPORATE'
              ? ['upi', 'card', 'cash', 'pay_at_checkin', 'company']
              : ['upi', 'card', 'cash', 'pay_at_checkin'];
          const curIdx = Math.max(0, tabs.indexOf(paymentTab));
          const nxtIdx =
            e.key === 'ArrowRight'
              ? (curIdx + 1) % tabs.length
              : (curIdx - 1 + tabs.length) % tabs.length;
          handleSelectPaymentTab(tabs[nxtIdx]);
          return;
        }

        // Ctrl + P: Print pro-forma receipt
        if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
          e.preventDefault();
          window.print();
          notify?.('Pro-forma advance receipt sent to printer', 'info');
          return;
        }
      }

      // Enter inside any form input moves to the next input or action button
      if (isInput && e.key === 'Enter') {
        if (activeEl.tagName === 'TEXTAREA' && e.shiftKey) return;
        if (currentStep === 1) {
          const step1InputRefs = [
            checkInDateRef,
            checkInTimeRef,
            checkOutDateRef,
            checkOutTimeRef,
            nightsControlRef
          ];
          const refIdx = step1InputRefs.findIndex((r) => r.current === activeEl);
          if (refIdx >= 0 && refIdx < step1InputRefs.length - 1) {
            e.preventDefault();
            const nextRef = step1InputRefs[refIdx + 1];
            focusStep1Target(nextRef, nextRef === checkInTimeRef || nextRef === checkOutTimeRef);
          }
          // Never submit Step 1 prematurely from a text/date input
          return;
        }

        if (currentStep === 2) {
          const currentId = activeEl?.id;
          if (currentId === 'step2-nightly-rate') {
            e.preventDefault();
            const activeMealBtn =
              document.querySelector('#step2-meal-plan [aria-checked="true"]') ||
              document.getElementById('step2-meal-plan-ep');
            if (activeMealBtn) activeMealBtn.focus();
            return;
          }
          if (currentId === 'step2-room-remarks') {
            e.preventDefault();
            const continueBtn = document.getElementById('step2-continue-btn');
            if (continueBtn) continueBtn.focus();
            return;
          }

          const step2AdvanceIds = [
            'guest-mobile-code',
            'guest-mobile-input',
            'guest-email-input',
            'guest-title-select',
            'guest-firstname-input',
            'guest-lastname-input',
            'guest-idtype-select',
            'guest-idnumber-input',
            'guest-address-input',
            'step2-rate-plan',
            'step2-nightly-rate'
          ];
          const idx = step2AdvanceIds.indexOf(currentId);
          if (idx >= 0 && idx < step2AdvanceIds.length - 1) {
            e.preventDefault();
            const nextEl = document.getElementById(step2AdvanceIds[idx + 1]);
            if (nextEl) {
              nextEl.focus();
              if (nextEl.type !== 'date' && typeof nextEl.select === 'function') {
                try { nextEl.select(); } catch (_) {}
              }
              scrollElementIntoSafeView(nextEl);
            }
            return;
          }

          handleFormKeyDown(e);
          return;
        }

        if (currentStep === 3) {
          e.preventDefault();
          const container = document.getElementById('step-3-container');
          const inputs = container
            ? Array.from(
                container.querySelectorAll(
                  'input:not([type="hidden"]):not([disabled]):not([readonly]):not([type="checkbox"]):not([type="radio"]), select:not([disabled]), textarea:not([disabled]), [data-moliaan-select="true"]:not([disabled])'
                )
              ).filter(
                (el) =>
                  (el.offsetParent !== null || el.getClientRects().length > 0) &&
                  window.getComputedStyle(el).display !== 'none'
              )
            : [];
          const idx = inputs.indexOf(activeEl);
          if (idx >= 0 && idx < inputs.length - 1) {
            const nextEl = inputs[idx + 1];
            nextEl.focus();
            if (typeof nextEl.select === 'function') {
              try { nextEl.select(); } catch (_) {}
            }
            scrollElementIntoSafeView(nextEl);
          } else {
            const confirmBtn = document.getElementById('btn-confirm-reservation');
            if (confirmBtn) {
              confirmBtn.focus();
              scrollElementIntoSafeView(confirmBtn);
            }
          }
          return;
        }

        handleFormKeyDown(e);
        return;
      }

      // Don't intercept normal typing in text fields
      if (isInput && e.key !== 'Tab' && e.key !== 'Escape') {
        return;
      }

      // Continue / Confirm on Enter if outside inputs and not on a button/row
      if (e.key === 'Enter' && !isInput) {
        if (activeEl?.tagName === 'BUTTON' || activeEl?.hasAttribute('data-room-row')) {
          return;
        }
        // Step 1 advances only via F4 or Enter inside the Available Rooms table (when >=1 room selected) or Continue button
        if (currentStep === 1) {
          return;
        }
        e.preventDefault();
        if (currentStep === 2) {
          handleProceedFromStep2();
        } else if (currentStep === 3) {
          handleConfirmReservation();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showSearchGuestModal,
    showAddGuestModal,
    currentStep,
    isBookingSuccess,
    bookingCategory,
    selectedSearchGuest,
    handleConfirmReservation,
    navigate,
    notify,
    paymentTab,
    handleSelectPaymentTab,
    scrollElementIntoSafeView,
    focusStep1Target,
    handleProceedFromStep1,
    handleProceedFromStep2,
    selectedRooms
  ]);

  return (
    <div ref={containerRef} className="space-y-3 pb-4">
      {/* =====================================================================
       * 1. TOP HEADER HERO (Compact Single-Row Header)
       * ===================================================================== */}
      <ReservationWizardHero
        bookingCategory={bookingCategory}
        onSelectCategory={handleSelectCategory}
        currentStep={currentStep}
        getStepTitle={getStepTitle}
        isBookingSuccess={isBookingSuccess}
        onBack={() => navigate('/bookings')}
      />

      {/* =====================================================================
       * STEPPER WIZARD BREADCRUMB (3 FAST STEPS)
       * ===================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2 shadow-xs overflow-x-auto no-scrollbar">
        <div className="flex items-center justify-between min-w-[540px] gap-2">
          {STEP_DEFINITIONS.map((step, idx) => {
            const isCompleted = isBookingSuccess || currentStep > step.id;
            const isActive = !isBookingSuccess && currentStep === step.id;

            let dynamicSublabel = step.sublabel;
            const currentSelected = selectedRoomsRef.current || selectedRooms || [];
            const roomLabel =
              currentSelected.length > 0
                ? currentSelected.length === 1
                  ? `Room ${currentSelected[0].number} (${currentSelected[0].type})`
                  : `${currentSelected.length} Rooms Selected`
                : 'No room selected';
            const datesLabel = `${(checkInDate || '').split(' ')[0]} - ${(checkOutDate || '').split(' ')[0]}, ${nights}N`;
            const guestLabel =
              bookingCategory === 'GROUP'
                ? `${groupData.leaderFirstName} ${groupData.leaderLastName}`.trim() || 'Group Leader'
                : `${primaryGuest.firstName} ${primaryGuest.lastName}`.trim() || 'Primary Guest';
            const mealCode = (mealPlanChoice || 'EP').split(' ')[0];

            if (step.id === 1 && (currentStep > 1 || isBookingSuccess)) {
              dynamicSublabel = `${datesLabel} • ${roomLabel}`;
            } else if (step.id === 2 && (currentStep > 2 || isBookingSuccess)) {
              dynamicSublabel = `${guestLabel} • ${mealCode}`;
            } else if (step.id === 3 && isBookingSuccess) {
              dynamicSublabel = 'Booking Confirmed';
            } else if (step.id === 3 && currentStep === 3) {
              dynamicSublabel =
                paymentTab === 'pay_at_checkin'
                  ? 'Pay at Check-In'
                  : `Due ₹${totalSettlementNow.toLocaleString('en-IN')}`;
            }

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (isBookingSuccess) {
                      handleEditStep(step.id);
                    } else {
                      if (step.id > 1 && (!selectedRoomsRef.current || selectedRoomsRef.current.length === 0)) {
                        handleProceedFromStep1();
                        return;
                      }
                      if (step.id === 3 && currentStep < 3) {
                        handleProceedFromStep2();
                        return;
                      }
                      setCurrentStep(step.id);
                    }
                  }}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition-all flex-1 text-left cursor-pointer ${
                    isActive
                      ? 'bg-blue-50/80 border border-blue-200 shadow-2xs'
                      : isCompleted
                      ? 'hover:bg-slate-50'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all flex-shrink-0 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : isCompleted
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-600" /> : step.id}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-xs font-bold leading-tight ${isActive ? 'text-blue-900' : 'text-slate-800'}`}>
                      {step.id}. {step.label}
                    </div>
                    <div className={`text-[10px] font-medium truncate ${isCompleted ? 'text-slate-600 font-semibold' : 'text-slate-400'}`}>
                      {dynamicSublabel}
                    </div>
                  </div>
                </button>

                {idx < STEP_DEFINITIONS.length - 1 && (
                  <div className={`w-8 h-0.5 rounded-full flex-shrink-0 ${isCompleted ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
       * MAIN STEP WORKSPACE (Booking Confirmed Success View | 3-Step Wizard)
       * ===================================================================== */}
      {isBookingSuccess ? (
        <BookingConfirmedSuccessView
          bookingData={confirmedBookingData || {}}
          onNewBooking={handleStartNewBooking}
          onEditStep={handleEditStep}
          notify={notify}
        />
      ) : (
        <div className="flex flex-col lg:flex-row items-start gap-4">
        {/* ===================================================================
         * LEFT COLUMN (~68% width on Step 3 / ~73% on Steps 1-2)
         * =================================================================== */}
        <div className={`w-full ${currentStep === 3 ? 'lg:w-[68%]' : 'lg:w-[73%]'} space-y-3`}>
          {/* -----------------------------------------------------------------
           * STEP 1: Stay & Rooms
           * ----------------------------------------------------------------- */}
          {currentStep === 1 && (
            <div id="step-1-container" data-form-container="true" className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    {bookingCategory === 'GROUP' ? (
                      <>
                        <Users className="w-4 h-4 text-purple-600" />
                        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Group Delegation &amp; Multi-Room Allocation
                        </h2>
                      </>
                    ) : bookingCategory === 'CORPORATE' ? (
                      <>
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Corporate Stay Criteria &amp; Room Selection
                        </h2>
                      </>
                    ) : (
                      <>
                        <CalendarCheck className="w-4 h-4 text-emerald-600" />
                        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Reservation Dates &amp; Room Criteria
                        </h2>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">Real-Time Central Inventory</span>
                </div>

                {/* Group Delegation Banner & Batch Multi-Room Selectors */}
                {bookingCategory === 'GROUP' && (
                  <div className="p-2.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex-1">
                        <label className="block text-[10px] font-bold text-purple-900 uppercase mb-1">
                          Delegation / Group Name *
                        </label>
                        <input
                          type="text"
                          value={groupData.delegationName}
                          onChange={(e) => setGroupData((prev) => ({ ...prev, delegationName: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              e.stopPropagation();
                              focusStep1Target(checkInDateRef);
                            }
                          }}
                          placeholder="e.g. Apex Tech Summit 2026 / Sharma Wedding Delegation"
                          className="w-full p-2 bg-white rounded-xl border border-purple-300 text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 self-start sm:self-end">
                        <span className="text-[11px] font-bold text-purple-900">Batch:</span>
                        <button
                          type="button"
                          onClick={() => {
                            const roomsToSelect = filteredRooms.slice(0, 3);
                            setSelectedRooms(roomsToSelect);
                            setRoomCount(roomsToSelect.length);
                            notify?.(`Selected 3 rooms across available inventory`, 'info');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-purple-300 hover:bg-purple-100 text-purple-900 text-xs font-bold shadow-2xs cursor-pointer transition-all"
                        >
                          3 Rooms
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const roomsToSelect = filteredRooms.slice(0, 5);
                            setSelectedRooms(roomsToSelect);
                            setRoomCount(roomsToSelect.length);
                            notify?.(`Selected 5 rooms across available inventory`, 'info');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-purple-300 hover:bg-purple-100 text-purple-900 text-xs font-bold shadow-2xs cursor-pointer transition-all"
                        >
                          5 Rooms
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRooms(filteredRooms);
                            setRoomCount(filteredRooms.length);
                            notify?.(`Selected all ${filteredRooms.length} available rooms`, 'info');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-2xs cursor-pointer transition-all"
                        >
                          All ({filteredRooms.length})
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-10 gap-2.5 items-end">
                  <div className="col-span-2 lg:col-span-3">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="step1-checkin-date" className="block text-[10px] font-bold text-slate-700 uppercase">
                        Check-in Date &amp; Time
                      </label>
                      <span className="text-[10px] font-bold font-mono text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                        {(checkInDate || '').split(' ')[1] || 'Today'}
                      </span>
                    </div>
                    <div className="flex gap-1.5 items-stretch">
                      <StepDateInput
                        id="step1-checkin-date"
                        inputRef={checkInDateRef}
                        valueIso={toIsoDate(checkInDate)}
                        onChangeIso={handleCheckInDateChange}
                        onAdvanceNext={() => focusStep1Target(checkInTimeRef, true)}
                        ariaLabel="Open Check-in Calendar"
                        title="Click or press Space to choose check-in date"
                      />
                      <input
                        ref={checkInTimeRef}
                        id="step1-checkin-time"
                        type="text"
                        value={checkInTime}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCheckInTime(val);
                          if (stayType === 'STANDARD') {
                            setCheckOutTime(val);
                          }
                        }}
                        placeholder="12:00 PM"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(checkOutDateRef);
                          } else if (e.key === 'ArrowRight' && (e.target.selectionStart === e.target.value.length || e.altKey)) {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(checkOutDateRef);
                          } else if (e.key === 'ArrowLeft' && (e.target.selectionStart === 0 || e.altKey)) {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(checkInDateRef);
                          }
                        }}
                        className="w-20 shrink-0 px-1.5 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs text-center outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-blue-50/20 transition-all"
                        title="Check-In Time (e.g. 12:00 PM)"
                      />
                    </div>
                  </div>

                  <div className="col-span-2 lg:col-span-3">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="step1-checkout-date" className="block text-[10px] font-bold text-slate-700 uppercase">
                        Check-out Date &amp; Time
                      </label>
                      <span className="text-[10px] font-bold font-mono text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                        {(checkOutDate || '').split(' ')[1] || ''}
                      </span>
                    </div>
                    <div className="flex gap-1.5 items-stretch">
                      <StepDateInput
                        id="step1-checkout-date"
                        inputRef={checkOutDateRef}
                        valueIso={toIsoDate(checkOutDate)}
                        minIso={toIsoDate(checkInDate)}
                        onChangeIso={handleCheckOutDateChange}
                        onAdvanceNext={() => focusStep1Target(checkOutTimeRef, true)}
                        ariaLabel="Open Check-out Calendar"
                        title="Click or press Space to choose check-out date"
                      />
                      <input
                        ref={checkOutTimeRef}
                        id="step1-checkout-time"
                        type="text"
                        value={checkOutTime}
                        onChange={(e) => setCheckOutTime(e.target.value)}
                        placeholder="11:00 AM"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(nightsControlRef);
                          } else if (e.key === 'ArrowLeft' && (e.target.selectionStart === 0 || e.altKey)) {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(checkOutDateRef);
                          } else if (e.key === 'ArrowRight' && (e.target.selectionStart === e.target.value.length || e.altKey)) {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(nightsControlRef);
                          } else if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            e.stopPropagation();
                            focusStep1Target(roomRowRefs.current[0] || step1ContinueBtnRef);
                          }
                        }}
                        className="w-20 shrink-0 px-1.5 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs text-center outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-blue-50/20 transition-all"
                        title="Check-Out Time (e.g. 11:00 AM)"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Nights</label>
                    <div
                      ref={nightsControlRef}
                      id="step1-nights-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Nights"
                      aria-valuenow={nights}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          focusStep1Target(adultsControlRef);
                        } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleNightsChange((prev) => prev + 1);
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === '-' || e.key === '_') {
                          e.preventDefault();
                          e.stopPropagation();
                          handleNightsChange((prev) => Math.max(1, prev - 1));
                        }
                      }}
                      className="p-1 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Nights (←/→ or -/+ to adjust, Enter for Adults)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Decrease nights"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNightsChange((prev) => Math.max(1, prev - 1));
                          nightsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{nights}N</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Increase nights"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNightsChange((prev) => prev + 1);
                          nightsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Adults</label>
                    <div
                      ref={adultsControlRef}
                      id="step1-adults-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Adults"
                      aria-valuenow={adults}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          focusStep1Target(kidsControlRef);
                        } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
                          e.preventDefault();
                          e.stopPropagation();
                          setAdults((prev) => prev + 1);
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === '-' || e.key === '_') {
                          e.preventDefault();
                          e.stopPropagation();
                          setAdults((prev) => Math.max(1, prev - 1));
                        }
                      }}
                      className="p-1 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Adults (←/→ or -/+ to adjust, Enter for Kids)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Decrease adults"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAdults((prev) => Math.max(1, prev - 1));
                          adultsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{adults}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Increase adults"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAdults((prev) => prev + 1);
                          adultsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Kids</label>
                    <div
                      ref={kidsControlRef}
                      id="step1-kids-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Kids"
                      aria-valuenow={childrenCount}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          focusStep1Target(roomsControlRef);
                        } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
                          e.preventDefault();
                          e.stopPropagation();
                          setChildrenCount((prev) => prev + 1);
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === '-' || e.key === '_') {
                          e.preventDefault();
                          e.stopPropagation();
                          setChildrenCount((prev) => Math.max(0, prev - 1));
                        }
                      }}
                      className="p-1 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Kids (←/→ or -/+ to adjust, Enter for Rooms)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Decrease kids"
                        onClick={(e) => {
                          e.stopPropagation();
                          setChildrenCount((prev) => Math.max(0, prev - 1));
                          kidsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{childrenCount}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Increase kids"
                        onClick={(e) => {
                          e.stopPropagation();
                          setChildrenCount((prev) => prev + 1);
                          kidsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Rooms</label>
                    <div
                      ref={roomsControlRef}
                      id="step1-rooms-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Rooms"
                      aria-valuenow={roomCount}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          const firstRow = roomRowRefs.current[0];
                          if (firstRow) {
                            focusStep1Target(firstRow);
                          } else {
                            focusStep1Target(step1ContinueBtnRef);
                          }
                        } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
                          e.preventDefault();
                          e.stopPropagation();
                          setRoomCount((prev) => prev + 1);
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === '-' || e.key === '_') {
                          e.preventDefault();
                          e.stopPropagation();
                          setRoomCount((prev) => Math.max(1, prev - 1));
                        }
                      }}
                      className="p-1 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Rooms (←/→ or -/+ to adjust, Enter for Available Rooms)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Decrease rooms"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRoomCount((prev) => Math.max(1, prev - 1));
                          roomsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{roomCount}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Increase rooms"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRoomCount((prev) => prev + 1);
                          roomsControlRef.current?.focus();
                        }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Validation Warning Alert */}
              {roomValidationError && (
                <div className="p-3 bg-rose-50 border-2 border-rose-400 rounded-xl flex items-center justify-between text-rose-800 text-xs font-bold animate-pulse shadow-xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                    <span>⚠️ No room selected! Please select at least one room below to proceed.</span>
                  </div>
                  <span className="text-[10px] bg-rose-200 text-rose-900 px-2 py-0.5 rounded font-mono uppercase">
                    Required
                  </span>
                </div>
              )}

              {/* Available Rooms Table (Expanded Visibility + Smooth Internal Scrolling) */}
              <div
                id="available-rooms-section"
                className={`bg-white border rounded-2xl p-3.5 shadow-xs space-y-2 transition-all ${
                  roomValidationError ? 'border-2 border-rose-400 ring-2 ring-rose-200' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-blue-600" />
                    Available Rooms ({filteredRooms.length} Found)
                  </h3>
                  <span className="text-[11px] text-slate-500 font-mono">↑/↓ navigate • Space select • F4 / Enter continue</span>
                </div>

                <div className="overflow-x-auto overflow-y-auto max-h-[44vh] min-h-[220px] rounded-xl border border-slate-200 scroll-smooth">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 text-center w-12">Select</th>
                        <th className="py-2.5 px-3">Room No.</th>
                        <th className="py-2.5 px-3">Room Type</th>
                        <th className="py-2.5 px-3">Bed Type</th>
                        <th className="py-2.5 px-3">Max Occ.</th>
                        <th className="py-2.5 px-3">Rate (₹/Night)</th>
                        <th className="py-2.5 px-3">Total ({nights}N)</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRooms.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 px-4 text-center text-slate-500">
                            <BedDouble className="w-6 h-6 mx-auto mb-1.5 text-slate-300" />
                            <p className="font-semibold text-slate-700">No available rooms found for {checkInDate} – {checkOutDate}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">All matching rooms are occupied, reserved, dirty, under repair, or colliding with an active booking.</p>
                          </td>
                        </tr>
                      ) : (
                        filteredRooms.map((room, idx) => {
                          const isSelected = selectedRooms.some((r) => r.number === room.number);
                          const isRowFocused = focusedRoomRowIndex === idx;
                          const discountedNightly = Math.round(room.rate * rateMultiplier);
                          return (
                            <tr
                              key={room.number}
                              ref={(el) => { roomRowRefs.current[idx] = el; }}
                              data-room-row="true"
                              data-room-index={idx}
                              tabIndex={0}
                              onClick={() => handleToggleRoom(room)}
                              onFocus={() => setFocusedRoomRowIndex(idx)}
                              onBlur={(e) => {
                                if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) {
                                  setFocusedRoomRowIndex(-1);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === ' ' || e.code === 'Space') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleToggleRoom(room);
                                } else if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleProceedFromStep1();
                                } else if (e.key === 'F4') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleProceedFromStep1();
                                } else if (e.key === 'ArrowDown') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (idx + 1 < filteredRooms.length) {
                                    focusStep1Target(roomRowRefs.current[idx + 1]);
                                  } else {
                                    focusStep1Target(step1ContinueBtnRef);
                                  }
                                } else if (e.key === 'ArrowUp') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (idx > 0) {
                                    focusStep1Target(roomRowRefs.current[idx - 1]);
                                  } else {
                                    focusStep1Target(roomsControlRef);
                                  }
                                }
                              }}
                              className={`cursor-pointer transition-all outline-none focus:ring-2 focus:ring-inset focus:ring-blue-600 focus:bg-blue-50/90 ${
                                isRowFocused
                                  ? 'ring-2 ring-inset ring-blue-600 bg-blue-50/90'
                                  : isSelected
                                  ? 'bg-blue-50/60 font-semibold'
                                  : 'hover:bg-slate-50/80'
                              }`}
                            >
                              <td className="py-2 px-3 text-center">
                                <input type="checkbox" tabIndex={-1} checked={isSelected} readOnly className="w-4 h-4 text-blue-600 rounded pointer-events-none" />
                              </td>
                              <td className="py-2 px-3 font-mono font-bold text-blue-700">Room {room.number}</td>
                              <td className="py-2 px-3 font-bold text-slate-900">{room.type}</td>
                              <td className="py-2 px-3 text-slate-700">{room.bedType}</td>
                              <td className="py-2 px-3 text-slate-700">{room.maxOccupancy} Guests</td>
                              <td className="py-2 px-3 font-mono font-bold text-slate-900">₹{discountedNightly.toLocaleString('en-IN')}</td>
                              <td className="py-2 px-3 font-mono font-bold text-blue-700">₹{(discountedNightly * nights).toLocaleString('en-IN')}</td>
                              <td className="py-2 px-3 text-center">
                                <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px] px-2 py-0.5 rounded-full inline-block">
                                  {room.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Selected Room(s) Compact Strip */}
              <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Selected Room(s) ({selectedRooms.length})
                    </h3>
                  </div>
                  {selectedRooms.length === 0 ? (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                      Required
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      Room Total: ₹{(selectedRooms.reduce((sum, r) => sum + Math.round(r.rate * rateMultiplier), 0) * nights).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                {selectedRooms.length === 0 ? (
                  <div className="px-3 py-2 rounded-xl border border-dashed border-slate-300 text-center text-slate-500 text-[11px]">
                    Click or press <strong className="text-slate-700">Space</strong> on any room above to select, then press <strong className="text-slate-700">F4</strong> or <strong className="text-slate-700">Enter</strong> to continue.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedRooms.map((room) => (
                      <div key={room.number} className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/40 flex items-center gap-2.5 shadow-2xs">
                        <div>
                          <span className="text-xs font-bold text-slate-900">Room {room.number} – {room.type}</span>
                          <span className="text-[11px] text-slate-600 font-mono ml-2">
                            {nights}N • ₹{(Math.round(room.rate * rateMultiplier) * nights).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedRooms((prev) => prev.filter((r) => r.number !== room.number))}
                          className="p-0.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          title={`Remove Room ${room.number}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Step 1 Navigation Action Bar */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <button
                  type="button"
                  id="step1-cancel-btn"
                  onClick={() => navigate('/bookings')}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Cancel / Back</span>
                  <ShortcutBadge variant="default" size="xs">Esc</ShortcutBadge>
                </button>

                <button
                  ref={step1ContinueBtnRef}
                  type="button"
                  id="step1-continue-btn"
                  data-submit-btn="true"
                  onClick={handleProceedFromStep1}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      handleProceedFromStep1();
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      e.stopPropagation();
                      if (filteredRooms.length > 0) {
                        focusStep1Target(roomRowRefs.current[filteredRooms.length - 1]);
                      } else {
                        focusStep1Target(roomsControlRef);
                      }
                    }
                  }}
                  className={`font-bold py-2.5 px-5 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                    selectedRooms.length > 0
                      ? 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
                      : 'bg-blue-600/80 hover:bg-blue-600 text-white'
                  }`}
                >
                  <span>Continue to Guest &amp; Tariff</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
           * STEP 2: Guest & Tariff (Clean 2-Column Screen)
           * ----------------------------------------------------------------- */}
          {currentStep === 2 && (
            <div id="step-2-container" data-form-container="true" className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4">
                {/* Step 2 Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                      bookingCategory === 'CORPORATE'
                        ? 'bg-blue-50 border-blue-200 text-blue-600'
                        : bookingCategory === 'GROUP'
                        ? 'bg-purple-50 border-purple-200 text-purple-600'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    }`}>
                      {bookingCategory === 'CORPORATE' ? (
                        <Building2 className="w-4 h-4" />
                      ) : bookingCategory === 'GROUP' ? (
                        <Users className="w-4 h-4" />
                      ) : (
                        <UserCheck className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        {bookingCategory === 'CORPORATE'
                          ? 'Corporate Guest, GSTIN & Tariff'
                          : bookingCategory === 'GROUP'
                          ? 'Group Leader, Rooming List & Tariff'
                          : 'Guest Details, Rate Plan & Extra Services'}
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        {selectedRooms.map((r) => `Room ${r.number} (${r.type})`).join(', ')} • {checkInDate} → {checkOutDate} ({nights}N)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {bookingCategory !== 'GROUP' && (
                      <button
                        type="button"
                        id="guest-crm-search-btn"
                        onClick={() => setShowSearchGuestModal(true)}
                        className="px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Find Past Guest</span>
                        <ShortcutBadge variant="primary" size="xs">F5</ShortcutBadge>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAddGuestModal(true)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-600" />
                      <span>Co-Guest</span>
                      <ShortcutBadge variant="default" size="xs">F3</ShortcutBadge>
                    </button>
                  </div>
                </div>

                {/* 2-Column Combined Workspace */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start text-xs">
                  {/* ===========================================================
                   * LEFT COLUMN: GUEST DETAILS (Advance / Corporate / Group)
                   * =========================================================== */}
                  <div className="space-y-3 bg-slate-50/60 border border-slate-200/80 rounded-xl p-3.5">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/70">
                      <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-blue-600" />
                        {bookingCategory === 'CORPORATE'
                          ? 'Company & Traveler Details'
                          : bookingCategory === 'GROUP'
                          ? 'Group Leader & Billing'
                          : 'Primary Guest Details'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">* Required fields</span>
                    </div>

                    {/* MODE A: ADVANCE BOOKING (DEFAULT) */}
                    {bookingCategory === 'ADVANCE' && (
                      <div className="space-y-2.5">
                        {/* Mobile & Email */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label htmlFor="guest-mobile-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Mobile Number *
                            </label>
                            <div className="flex items-center gap-1.5">
                              <MoliaanSelect
                                id="guest-mobile-code"
                                nextFocusId="guest-mobile-input"
                                value={primaryGuest.mobileCode}
                                onChange={(val) => setPrimaryGuest({ ...primaryGuest, mobileCode: val })}
                                options={['+91', '+1', '+44', '+971']}
                                size="sm"
                                className="w-20 shrink-0"
                              />
                              <input
                                id="guest-mobile-input"
                                type="tel"
                                required
                                placeholder="98231 44510"
                                value={primaryGuest.mobile}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setPrimaryGuest((prev) => ({ ...prev, mobile: val }));
                                  const match = MOCK_GUEST_DATABASE.find((g) => g.mobile.includes(val.trim()));
                                  if (match && val.trim().length >= 6) {
                                    setPrimaryGuest((prev) => ({
                                      ...prev,
                                      title: match.title,
                                      firstName: match.firstName,
                                      lastName: match.lastName,
                                      email: match.email,
                                      idProofType: match.idType,
                                      idProofNumber: match.idNumber,
                                      address: match.address,
                                      nationality: match.nationality
                                    }));
                                    notify?.(`Found repeat guest! Auto-filled profile for ${match.firstName} ${match.lastName}`, 'success');
                                  }
                                }}
                                className="flex-1 min-w-0 p-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="guest-email-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Email ID
                            </label>
                            <input
                              id="guest-email-input"
                              type="email"
                              placeholder="guest@example.com"
                              value={primaryGuest.email}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, email: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                            />
                          </div>
                        </div>

                        {/* Title, First Name, Last Name */}
                        <div className="grid grid-cols-12 gap-2">
                          <div className="col-span-3 sm:col-span-2">
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">Title</label>
                            <MoliaanSelect
                              id="guest-title-select"
                              nextFocusId="guest-firstname-input"
                              value={primaryGuest.title}
                              onChange={(val) => setPrimaryGuest({ ...primaryGuest, title: val })}
                              options={['Mr.', 'Ms.', 'Mrs.', 'Dr.']}
                              size="sm"
                            />
                          </div>

                          <div className="col-span-9 sm:col-span-5">
                            <label htmlFor="guest-firstname-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              First Name *
                            </label>
                            <input
                              id="guest-firstname-input"
                              type="text"
                              required
                              placeholder="e.g. Ramesh"
                              value={primaryGuest.firstName}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, firstName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                            />
                          </div>

                          <div className="col-span-12 sm:col-span-5">
                            <label htmlFor="guest-lastname-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Last Name
                            </label>
                            <input
                              id="guest-lastname-input"
                              type="text"
                              placeholder="e.g. Verma"
                              value={primaryGuest.lastName}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, lastName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                            />
                          </div>
                        </div>

                        {/* ID Proof Type & Number */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              ID Proof Type
                            </label>
                            <MoliaanSelect
                              id="guest-idtype-select"
                              nextFocusId="guest-idnumber-input"
                              value={primaryGuest.idProofType}
                              onChange={(val) => setPrimaryGuest({ ...primaryGuest, idProofType: val })}
                              options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                              size="sm"
                            />
                          </div>

                          <div>
                            <label htmlFor="guest-idnumber-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              ID Proof Number
                            </label>
                            <input
                              id="guest-idnumber-input"
                              type="text"
                              placeholder="e.g. 4821 9920 1142"
                              value={primaryGuest.idProofNumber}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, idProofNumber: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                            />
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-white border border-slate-200">
                          <GuestIdDocumentPicker
                            label="Guest Govt ID Photo (Optional in Advance • Mandatory at Check-In)"
                            documentUrl={primaryGuest.idDocumentUrl}
                            documentName={primaryGuest.idDocumentName}
                            onChange={({ documentUrl, documentName }) =>
                              setPrimaryGuest((prev) => ({
                                ...prev,
                                idDocumentUrl: documentUrl,
                                idDocumentName: documentName
                              }))
                            }
                            notify={notify}
                          />
                        </div>

                        {/* City / Residential Address */}
                        <div>
                          <label htmlFor="guest-address-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                            Address / City (Optional)
                          </label>
                          <input
                            id="guest-address-input"
                            type="text"
                            value={primaryGuest.address}
                            onChange={(e) => setPrimaryGuest({ ...primaryGuest, address: e.target.value })}
                            placeholder="Street address, City, State & PIN code..."
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white text-slate-800 font-medium text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>

                        {/* Companion / Additional Guests Compact Strip */}
                        <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] font-bold uppercase text-slate-600">
                              Co-Occupants / Additional Guests ({additionalGuests.length})
                            </span>
                            <div className="flex items-center gap-2">
                              {adults > 1 && (
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                    1 + additionalGuests.length >= adults
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}
                                >
                                  {Math.min(adults, 1 + additionalGuests.length)}/{adults} Adult IDs
                                  {1 + additionalGuests.length < adults ? ' (rest at Check-In)' : ' ✓'}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => setShowAddGuestModal(true)}
                                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                              >
                                + Add Companion [F3]
                              </button>
                            </div>
                          </div>
                          {additionalGuests.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {additionalGuests.map((g) => (
                                <span
                                  key={g.id}
                                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700"
                                >
                                  <span>{g.title} {g.firstName} {g.lastName}</span>
                                  {(g.idNumber || g.idDocumentUrl) && (
                                    <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      {g.idDocumentUrl ? 'ID+Photo' : 'ID'}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setAdditionalGuests((prev) => prev.filter((item) => item.id !== g.id))}
                                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                    title="Remove guest"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* MODE B: CORPORATE BOOKING */}
                    {bookingCategory === 'CORPORATE' && (
                      <div className="space-y-2.5">
                        <div>
                          <label className="block font-bold text-blue-900 text-[10px] uppercase mb-1">
                            Registered Corporate Account
                          </label>
                          <MoliaanSelect
                            id="corp-company-select"
                            value={corporateData.companyName}
                            onChange={(val) => {
                              const found = CORPORATE_COMPANIES.find((c) => c.name === val);
                              if (found) {
                                setSelectedCorporateCompany(found);
                                setCorporateData((prev) => ({
                                  ...prev,
                                  companyName: found.name,
                                  gstin: found.gst,
                                  pan: found.pan,
                                  address: found.address,
                                  contactPerson: found.contactPerson,
                                  officialEmail: found.email,
                                  contactMobile: found.mobile
                                }));
                                notify?.(`Loaded corporate profile for ${found.name}`, 'info');
                              } else {
                                setCorporateData((prev) => ({ ...prev, companyName: val }));
                              }
                            }}
                            options={[...CORPORATE_COMPANIES.map((c) => c.name), 'Custom Corporate Client']}
                            size="sm"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="font-bold text-slate-700 text-[10px] uppercase">Company GSTIN *</label>
                              {getGstinState(corporateData.gstin) && (
                                <span className="text-[9px] font-mono font-bold text-blue-700">
                                  {getGstinState(corporateData.gstin)}
                                </span>
                              )}
                            </div>
                            <input
                              type="text"
                              maxLength={15}
                              value={corporateData.gstin}
                              onChange={(e) => setCorporateData({ ...corporateData, gstin: e.target.value.toUpperCase() })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs uppercase outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">Employee ID</label>
                            <input
                              type="text"
                              value={corporateData.employeeId}
                              onChange={(e) => setCorporateData({ ...corporateData, employeeId: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label htmlFor="guest-firstname-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Guest First Name *
                            </label>
                            <input
                              id="guest-firstname-input"
                              type="text"
                              required
                              value={primaryGuest.firstName}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, firstName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label htmlFor="guest-lastname-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Guest Last Name
                            </label>
                            <input
                              id="guest-lastname-input"
                              type="text"
                              value={primaryGuest.lastName}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, lastName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label htmlFor="guest-mobile-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Employee Mobile *
                            </label>
                            <input
                              id="guest-mobile-input"
                              type="tel"
                              required
                              value={primaryGuest.mobile}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, mobile: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label htmlFor="guest-email-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Official Email
                            </label>
                            <input
                              id="guest-email-input"
                              type="email"
                              value={primaryGuest.email}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, email: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900 text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">ID Proof Type</label>
                            <MoliaanSelect
                              value={primaryGuest.idProofType}
                              onChange={(val) => setPrimaryGuest({ ...primaryGuest, idProofType: val })}
                              options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                              size="sm"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">ID Proof Number</label>
                            <input
                              type="text"
                              value={primaryGuest.idProofNumber}
                              onChange={(e) => setPrimaryGuest({ ...primaryGuest, idProofNumber: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-white border border-slate-200">
                          <GuestIdDocumentPicker
                            label="Traveler Govt ID Photo / Scan"
                            documentUrl={primaryGuest.idDocumentUrl}
                            documentName={primaryGuest.idDocumentName}
                            onChange={({ documentUrl, documentName }) =>
                              setPrimaryGuest((prev) => ({
                                ...prev,
                                idDocumentUrl: documentUrl,
                                idDocumentName: documentName
                              }))
                            }
                            notify={notify}
                          />
                        </div>

                        {/* Corporate Billing Routing Toggle */}
                        <div className="pt-1.5 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setCorporateData({ ...corporateData, billingRouting: 'BTC' })}
                            className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                              corporateData.billingRouting === 'BTC'
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            Bill to Company (BTC)
                          </button>
                          <button
                            type="button"
                            onClick={() => setCorporateData({ ...corporateData, billingRouting: 'DESK' })}
                            className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                              corporateData.billingRouting === 'DESK'
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            Guest Pays at Desk
                          </button>
                        </div>
                      </div>
                    )}

                    {/* MODE C: GROUP BOOKING */}
                    {bookingCategory === 'GROUP' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label htmlFor="group-delegation-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Delegation / Group Name *
                            </label>
                            <input
                              id="group-delegation-input"
                              type="text"
                              required
                              value={groupData.delegationName}
                              onChange={(e) => setGroupData({ ...groupData, delegationName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Organization / Sponsor
                            </label>
                            <input
                              type="text"
                              value={groupData.organizationName}
                              onChange={(e) => setGroupData({ ...groupData, organizationName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-12 gap-2">
                          <div className="col-span-3 sm:col-span-2">
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">Title</label>
                            <MoliaanSelect
                              value={groupData.leaderTitle}
                              onChange={(val) => setGroupData({ ...groupData, leaderTitle: val })}
                              options={['Mr.', 'Ms.', 'Mrs.', 'Dr.']}
                              size="sm"
                            />
                          </div>
                          <div className="col-span-9 sm:col-span-5">
                            <label htmlFor="group-leader-firstname-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Leader First Name *
                            </label>
                            <input
                              id="group-leader-firstname-input"
                              type="text"
                              required
                              value={groupData.leaderFirstName}
                              onChange={(e) => setGroupData({ ...groupData, leaderFirstName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                          <div className="col-span-12 sm:col-span-5">
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Leader Last Name
                            </label>
                            <input
                              type="text"
                              value={groupData.leaderLastName}
                              onChange={(e) => setGroupData({ ...groupData, leaderLastName: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <label htmlFor="group-leader-mobile-input" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                              Leader Mobile *
                            </label>
                            <input
                              id="group-leader-mobile-input"
                              type="tel"
                              required
                              value={groupData.leaderMobile}
                              onChange={(e) => setGroupData({ ...groupData, leaderMobile: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">Leader Email</label>
                            <input
                              type="email"
                              value={groupData.leaderEmail}
                              onChange={(e) => setGroupData({ ...groupData, leaderEmail: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">Leader Govt ID</label>
                            <input
                              type="text"
                              value={groupData.idProofNumber}
                              onChange={(e) => setGroupData({ ...groupData, idProofNumber: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-white border border-slate-200">
                          <GuestIdDocumentPicker
                            label="Group Leader Govt ID Photo / Scan"
                            documentUrl={groupData.idDocumentUrl}
                            documentName={groupData.idDocumentName}
                            onChange={({ documentUrl, documentName }) =>
                              setGroupData((prev) => ({
                                ...prev,
                                idDocumentUrl: documentUrl,
                                idDocumentName: documentName
                              }))
                            }
                            notify={notify}
                          />
                        </div>

                        <div className="pt-1.5 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setGroupData({ ...groupData, isMasterFolio: true })}
                            className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                              groupData.isMasterFolio
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            Single Master Folio
                          </button>
                          <button
                            type="button"
                            onClick={() => setGroupData({ ...groupData, isMasterFolio: false })}
                            className={`p-2 rounded-xl border text-left text-[11px] font-bold transition-all cursor-pointer ${
                              !groupData.isMasterFolio
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            Individual Split Folios
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ===========================================================
                   * RIGHT COLUMN: RATE PLAN, MEAL PLAN & EXTRA SERVICES
                   * =========================================================== */}
                  <div className="space-y-3 bg-slate-50/60 border border-slate-200/80 rounded-xl p-3.5">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/70">
                      <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        Tariff, Meal Plan &amp; Extra Services
                      </span>
                      <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200" role="radiogroup" aria-label="Stay Policy">
                        <button
                          type="button"
                          id="step2-stay-standard"
                          role="radio"
                          aria-checked={stayType === 'STANDARD'}
                          onClick={() => handleSetStayType('STANDARD')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                            stayType === 'STANDARD' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          24h Stay
                        </button>
                        <button
                          type="button"
                          id="step2-stay-dayuse"
                          role="radio"
                          aria-checked={stayType === 'DAY_USE'}
                          onClick={() => handleSetStayType('DAY_USE')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                            stayType === 'DAY_USE' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          Day-Use
                        </button>
                      </div>
                    </div>

                    {/* Rate Plan & Nightly Rate Override */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-7">
                        <label className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                          Rate Plan
                        </label>
                        <MoliaanSelect
                          id="step2-rate-plan"
                          nextFocusId="step2-nightly-rate"
                          value={selectedRatePlanId}
                          onChange={(val) => {
                            setSelectedRatePlanId(val);
                            setCustomNightlyRate('');
                            if (val === 'dayuse') {
                              setStayType('DAY_USE');
                              setCheckOutDate(checkInDate);
                            } else if (stayType === 'DAY_USE') {
                              setStayType('STANDARD');
                            }
                          }}
                          options={RATE_PLANS.map((p) => ({
                            value: p.id,
                            label: `${p.name} (${p.tag})`
                          }))}
                          size="sm"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <div className="flex items-center justify-between mb-1">
                          <label htmlFor="step2-nightly-rate" className="block font-bold text-slate-700 text-[10px] uppercase">
                            Nightly Tariff (₹)
                          </label>
                          {customNightlyRate !== '' && Number(customNightlyRate) !== standardNightlyRate && (
                            <button
                              type="button"
                              onClick={() => setCustomNightlyRate('')}
                              className="text-[10px] text-blue-600 hover:underline font-bold cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">₹</span>
                          <input
                            id="step2-nightly-rate"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={customNightlyRate !== '' ? customNightlyRate : standardNightlyRate}
                            onChange={(e) => setCustomNightlyRate(e.target.value.replace(/[^0-9]/g, ''))}
                            onWheel={(e) => e.currentTarget.blur()}
                            className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:ring-2 focus:ring-blue-600 focus:outline-none text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Meal Plan (EP, CP, MAP, AP) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700 text-[10px] uppercase flex items-center gap-1">
                          <UtensilsCrossed className="w-3 h-3 text-amber-600" />
                          Meal Plan
                        </label>
                        <span className="text-[10px] text-slate-500 font-medium truncate max-w-[200px]">
                          {mealPlanChoice}
                        </span>
                      </div>
                      <div id="step2-meal-plan" role="radiogroup" aria-label="Meal Plan" className="grid grid-cols-4 gap-1.5">
                        {MEAL_PLANS.map((mp, idx, arr) => {
                          const isActive = mealPlanChoice === mp.full;
                          return (
                            <button
                              key={mp.id}
                              id={`step2-meal-plan-${mp.id}`}
                              type="button"
                              role="radio"
                              aria-checked={isActive}
                              onClick={() => setMealPlanChoice(mp.full)}
                              onKeyDown={(e) => {
                                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const nxt =
                                    e.key === 'ArrowRight'
                                      ? arr[(idx + 1) % arr.length]
                                      : arr[(idx - 1 + arr.length) % arr.length];
                                  setMealPlanChoice(nxt.full);
                                  document.getElementById(`step2-meal-plan-${nxt.id}`)?.focus();
                                } else if (e.key === ' ' || e.code === 'Space') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setMealPlanChoice(mp.full);
                                } else if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  document.getElementById('step2-extra-bed')?.focus();
                                }
                              }}
                              className={`p-2 rounded-xl border text-center transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 ${
                                isActive
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              <div className="text-xs font-black leading-none">{mp.code}</div>
                              <div className={`text-[9px] mt-0.5 ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                                {mp.sub}
                              </div>
                              <div className={`text-[9px] font-mono font-bold mt-0.5 ${isActive ? 'text-white' : 'text-blue-600'}`}>
                                {mp.rate === 0 ? '+₹0' : `+₹${mp.rate.toLocaleString('en-IN')}/N`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Optional Extra Services (Airport Pickup, Extra Bed & Add-ons) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 text-[10px] uppercase">
                          Optional Extra Services
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          Space to toggle • Enter for next
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* Extra Bed Card */}
                        <button
                          type="button"
                          id="step2-extra-bed"
                          onClick={() => setExtraBedCount((prev) => (prev > 0 ? 0 : 1))}
                          onKeyDown={(e) => {
                            if (e.key === ' ' || e.code === 'Space') {
                              e.preventDefault();
                              e.stopPropagation();
                              setExtraBedCount((prev) => (prev > 0 ? 0 : 1));
                            } else if (e.key === 'Enter') {
                              e.preventDefault();
                              e.stopPropagation();
                              document.getElementById('step2-addon-airport')?.focus();
                            } else if (e.key === 'ArrowRight') {
                              e.preventDefault();
                              document.getElementById('step2-addon-airport')?.focus();
                            }
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 outline-none focus:ring-2 focus:ring-blue-600 ${
                            extraBedCount > 0
                              ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500/30'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Bed className={`w-4 h-4 shrink-0 ${extraBedCount > 0 ? 'text-blue-600' : 'text-slate-400'}`} />
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">Extra Bed</div>
                              <div className="text-[10px] text-slate-500 font-mono">+₹500 / night</div>
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            extraBedCount > 0 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {extraBedCount > 0 ? 'Added ✓' : '+ Add'}
                          </span>
                        </button>

                        {/* Airport Pickup Card */}
                        {(() => {
                          const airportQty = selectedAddonsCart['srv-airport-cab'] || 0;
                          const isAdded = airportQty > 0;
                          return (
                            <button
                              type="button"
                              id="step2-addon-airport"
                              onClick={() => handleToggleSelect('srv-airport-cab')}
                              onKeyDown={(e) => {
                                if (e.key === ' ' || e.code === 'Space') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleToggleSelect('srv-airport-cab');
                                } else if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  document.getElementById('step2-room-remarks')?.focus();
                                } else if (e.key === 'ArrowLeft') {
                                  e.preventDefault();
                                  document.getElementById('step2-extra-bed')?.focus();
                                }
                              }}
                              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 outline-none focus:ring-2 focus:ring-blue-600 ${
                                isAdded
                                  ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-500/30'
                                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <Car className={`w-4 h-4 shrink-0 ${isAdded ? 'text-blue-600' : 'text-slate-400'}`} />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold truncate">Airport Pickup</div>
                                  <div className="text-[10px] text-slate-500 font-mono">+₹800 / trip</div>
                                </div>
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                isAdded ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                              }`}>
                                {isAdded ? 'Added ✓' : '+ Add'}
                              </span>
                            </button>
                          );
                        })()}
                      </div>

                      {/* Quick Optional Add-ons Pills */}
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {ADDONS_CATALOG.filter((a) => a.id !== 'srv-extrabed' && a.id !== 'srv-airport-cab').map((addon) => {
                          const qty = selectedAddonsCart[addon.id] || 0;
                          const isSelected = qty > 0;
                          return (
                            <button
                              key={addon.id}
                              type="button"
                              onClick={() => handleToggleSelect(addon.id)}
                              className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <span>{isSelected ? '✓' : '+'} {addon.name}</span>
                              <span className={`font-mono ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                                {addon.rate === 0 ? 'Free' : `₹${addon.rate}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Room Remarks / Special Requests */}
                    <div>
                      <label htmlFor="step2-room-remarks" className="block font-bold text-slate-700 text-[10px] uppercase mb-1">
                        Special Requests / Remarks (Optional)
                      </label>
                      <input
                        id="step2-room-remarks"
                        type="text"
                        value={roomRemarks}
                        onChange={(e) => setRoomRemarks(e.target.value)}
                        placeholder="e.g. Quiet room, High floor, Early check-in, VIP welcome"
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Group Rooming List Allocation Table (Full width below 2 columns in GROUP mode) */}
                {bookingCategory === 'GROUP' && (
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <BedDouble className="w-4 h-4 text-purple-600" />
                        Rooming List ({selectedRooms.length} Rooms)
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDuplicateLeader}
                          className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Duplicate Leader to All</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleClearRoomingList}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto max-h-44 overflow-y-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="sticky top-0 bg-slate-50 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-2 px-3 w-36">Room</th>
                            <th className="py-2 px-3">Occupant Name</th>
                            <th className="py-2 px-3 w-40">Mobile</th>
                            <th className="py-2 px-3 w-44">ID Proof Number</th>
                            <th className="py-2 px-3 w-48">ID Photo / Scan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedRooms.map((room) => {
                            const guest = getRoomGuest(room.number);
                            return (
                              <tr key={room.number} className="hover:bg-slate-50/70">
                                <td className="py-1.5 px-3 font-mono font-bold text-slate-900">
                                  Room {room.number} <span className="font-normal text-slate-500">({room.type})</span>
                                </td>
                                <td className="py-1.5 px-3">
                                  <input
                                    type="text"
                                    placeholder={`Guest for Room ${room.number}`}
                                    value={guest.guestName}
                                    onChange={(e) => updateRoomGuest(room.number, 'guestName', e.target.value)}
                                    className="w-full p-1.5 rounded-lg border border-slate-200 font-semibold text-slate-900 text-xs outline-none focus:border-purple-500"
                                  />
                                </td>
                                <td className="py-1.5 px-3">
                                  <input
                                    type="tel"
                                    placeholder="Mobile"
                                    value={guest.mobile}
                                    onChange={(e) => updateRoomGuest(room.number, 'mobile', e.target.value)}
                                    className="w-full p-1.5 rounded-lg border border-slate-200 font-mono text-slate-800 text-xs outline-none focus:border-purple-500"
                                  />
                                </td>
                                <td className="py-1.5 px-3">
                                  <input
                                    type="text"
                                    placeholder="ID Number"
                                    value={guest.idProofNumber}
                                    onChange={(e) => updateRoomGuest(room.number, 'idProofNumber', e.target.value)}
                                    className="w-full p-1.5 rounded-lg border border-slate-200 font-mono text-slate-800 text-xs outline-none focus:border-purple-500"
                                  />
                                </td>
                                <td className="py-1.5 px-3">
                                  <GuestIdDocumentPicker
                                    compact
                                    documentUrl={guest.idDocumentUrl || ''}
                                    documentName={guest.idDocumentName || ''}
                                    onChange={({ documentUrl, documentName }) => {
                                      updateRoomGuest(room.number, 'idDocumentUrl', documentUrl);
                                      updateRoomGuest(room.number, 'idDocumentName', documentName);
                                    }}
                                    notify={notify}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2 Navigation Action Bar */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  id="step2-prev-btn"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Previous: Stay &amp; Rooms</span>
                  <ShortcutBadge variant="default" size="xs">Esc</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="step2-continue-btn"
                  data-submit-btn="true"
                  onClick={handleProceedFromStep2}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <span>Continue to Payment &amp; Confirm</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
           * STEP 3: Payment & Confirm
           * ----------------------------------------------------------------- */}
          {currentStep === 3 && (
            <div id="step-3-container" data-form-container="true" className="space-y-3 animate-in fade-in duration-150">
              {/* Card 1: Advance Payment / Deposit Mode */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div>
                    <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                      Advance Payment &amp; Deposit Collection
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Choose settlement mode (`← / →` to switch) and finalize reservation
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">Grand Total (incl. GST):</span>
                    <span className="font-mono font-black text-sm text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                      ₹{grandTotal.toLocaleString('en-IN')}.00
                    </span>
                  </div>
                </div>

                {/* Payment Mode Selector Tabs: UPI | Card | Cash | Pay at Check-In (+ BTC for Corporate) */}
                <div className={`grid grid-cols-2 ${bookingCategory === 'CORPORATE' ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-2`}>
                  {[
                    { id: 'upi', label: 'UPI', sub: 'QR / UTR', hotkey: 'F2', icon: QrCode },
                    { id: 'card', label: 'Card', sub: 'Credit / Debit EDC', hotkey: 'F3', icon: CreditCard },
                    { id: 'cash', label: 'Cash', sub: 'Cash Drawer', hotkey: null, icon: Banknote },
                    { id: 'pay_at_checkin', label: 'Pay at Check-In', sub: 'Zero Advance', hotkey: null, icon: Clock },
                    ...(bookingCategory === 'CORPORATE'
                      ? [{ id: 'company', label: 'Bill to Company', sub: 'Corporate Credit', hotkey: null, icon: Building2 }]
                      : [])
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = paymentTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        id={`payment-tab-${tab.id}`}
                        type="button"
                        onClick={() => handleSelectPaymentTab(tab.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[66px] outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 ${
                          isActive
                            ? 'bg-blue-50/90 border-2 border-blue-600 text-blue-900 shadow-xs ring-2 ring-blue-500/20'
                            : 'bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <TabIcon className={`w-4 h-4 ${isActive ? 'text-blue-700' : 'text-slate-500'}`} />
                          {tab.hotkey && (
                            <kbd className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded border ${
                              isActive ? 'bg-blue-200 text-blue-900 border-blue-300' : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}>
                              {tab.hotkey}
                            </kbd>
                          )}
                        </div>
                        <div className="mt-1.5">
                          <div className={`text-xs font-bold leading-tight ${isActive ? 'text-blue-950 font-black' : 'text-slate-800'}`}>
                            {tab.label}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{tab.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Payment Channel Panel */}
                <div className="pt-2 border-t border-slate-100">
                  {/* TAB 1: UPI */}
                  {paymentTab === 'upi' && (
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/90 flex flex-col md:flex-row items-stretch gap-4">
                      <div className="w-full md:w-44 flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 shadow-2xs text-center flex-shrink-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          <span>Dynamic QR</span>
                        </div>
                        <div className="relative p-2 bg-white rounded-lg border-2 border-dashed border-blue-400/80 shadow-inner">
                          <svg className="w-24 h-24 mx-auto text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                            <path d="M5,5 h30 v30 h-30 z M10,10 v20 h20 v-20 z M15,15 h10 v10 h-10 z" />
                            <path d="M65,5 h30 v30 h-30 z M70,10 v20 h20 v-20 z M75,15 h10 v10 h-10 z" />
                            <path d="M5,65 h30 v30 h-30 z M10,70 v20 h20 v-20 z M15,75 h10 v10 h-10 z" />
                            <rect x="42" y="8" width="6" height="6" />
                            <rect x="52" y="12" width="6" height="6" />
                            <rect x="42" y="24" width="6" height="12" />
                            <rect x="52" y="28" width="6" height="6" />
                            <rect x="12" y="42" width="8" height="6" />
                            <rect x="24" y="42" width="6" height="8" />
                            <rect x="36" y="42" width="10" height="6" />
                            <rect x="52" y="42" width="8" height="8" />
                            <rect x="68" y="42" width="8" height="6" />
                            <rect x="82" y="42" width="6" height="8" />
                            <rect x="42" y="54" width="6" height="8" />
                            <rect x="54" y="54" width="8" height="6" />
                            <rect x="42" y="68" width="6" height="12" />
                            <rect x="54" y="68" width="8" height="8" />
                            <rect x="42" y="86" width="12" height="6" />
                            <rect x="68" y="68" width="12" height="6" />
                            <rect x="68" y="82" width="6" height="10" />
                            <rect x="82" y="74" width="10" height="8" />
                          </svg>
                        </div>
                        <div className="mt-1.5 font-extrabold text-blue-900 font-mono text-xs">
                          ₹{totalSettlementNow.toLocaleString('en-IN')}.00
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setQrRefreshCount((c) => c + 1);
                            notify('Generated refreshed dynamic UPI QR Token', 'info');
                          }}
                          className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-md cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Refresh QR</span>
                        </button>
                      </div>

                      <div className="flex-1 space-y-2.5 flex flex-col justify-between">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div>
                            <label htmlFor="upi-utr-input" className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                              UPI Transaction ID / UTR
                            </label>
                            <input
                              id="upi-utr-input"
                              type="text"
                              maxLength={16}
                              value={upiUtr}
                              onChange={(e) => setUpiUtr(e.target.value)}
                              placeholder="e.g. 429188291039"
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>

                          <div>
                            <label htmlFor="upi-vpa-input" className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                              Payer VPA / Mobile (Optional)
                            </label>
                            <input
                              id="upi-vpa-input"
                              type="text"
                              value={upiVpa}
                              onChange={(e) => setUpiVpa(e.target.value)}
                              placeholder="e.g. guest@okhdfcbank"
                              className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500">
                            {upiVerified ? '✓ UTR verified against merchant node' : 'Scan via PhonePe, GPay, Paytm or enter UTR'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUpiVerified(true);
                              notify(`UTR #${upiUtr} verified!`, 'success');
                            }}
                            className={`font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer ${
                              upiVerified
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{upiVerified ? 'UPI Verified ✓' : 'Verify UTR'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: CARD */}
                  {paymentTab === 'card' && (
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/90 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">EDC Terminal</label>
                          <MoliaanSelect
                            value={edcTerminal}
                            onChange={(val) => setEdcTerminal(val)}
                            options={[
                              { value: 'term-01', label: 'Terminal 01 – Front Desk' },
                              { value: 'term-02', label: 'Terminal 02 – Lobby Desk' },
                              { value: 'term-03', label: 'Terminal 03 – Wireless' }
                            ]}
                            size="sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Card Number (Masked)</label>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4532 •••• •••• 4092"
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Card Network</label>
                          <MoliaanSelect
                            value={cardNetwork}
                            onChange={(val) => setCardNetwork(val)}
                            options={['Visa Signature', 'Mastercard World', 'RuPay Platinum', 'Amex Corporate']}
                            size="sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Cardholder Name</label>
                          <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Approval / Auth Code</label>
                          <input
                            type="text"
                            value={cardAuthCode}
                            onChange={(e) => setCardAuthCode(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: CASH */}
                  {paymentTab === 'cash' && (
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/90 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="cash-tendered-input" className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                          Cash Tendered from Guest
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-sm font-bold text-slate-400">₹</span>
                          <input
                            id="cash-tendered-input"
                            type="number"
                            value={cashTendered}
                            onChange={(e) => setCashTendered(e.target.value)}
                            placeholder={totalSettlementNow.toString()}
                            className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono font-black text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {[
                            { label: '+₹500', add: 500 },
                            { label: '+₹200', add: 200 },
                            { label: '+₹100', add: 100 }
                          ].map((pill) => (
                            <button
                              key={pill.label}
                              type="button"
                              onClick={() => {
                                const current = Number(cashTendered) || totalSettlementNow;
                                setCashTendered((current + pill.add).toString());
                              }}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              {pill.label}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setCashTendered(totalSettlementNow.toString())}
                            className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                          >
                            Exact
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col justify-center">
                        {cashChangeToReturn > 0 ? (
                          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                            <span className="text-[10px] font-bold uppercase text-emerald-700 block">Change to Return</span>
                            <div className="text-xl font-black font-mono text-emerald-700">₹{cashChangeToReturn.toLocaleString('en-IN')}.00</div>
                          </div>
                        ) : cashShortfall > 0 ? (
                          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                            <span className="text-[10px] font-bold uppercase text-amber-700 block">Pending Cash Shortfall</span>
                            <div className="text-xl font-black font-mono text-amber-700">₹{cashShortfall.toLocaleString('en-IN')}.00</div>
                          </div>
                        ) : (
                          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900">
                            <span className="text-[10px] font-bold uppercase text-blue-700 block">Exact Cash Match</span>
                            <div className="text-lg font-black font-mono text-blue-700">₹{totalSettlementNow.toLocaleString('en-IN')}.00</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: PAY AT CHECK-IN */}
                  {paymentTab === 'pay_at_checkin' && (
                    <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-amber-600" />
                          <span>Pay at Check-In (Zero Advance Guarantee)</span>
                        </div>
                        <p className="text-[11px] text-amber-800">
                          Room(s) will be reserved immediately with ₹0 collected now. Full amount ₹{grandTotal.toLocaleString('en-IN')} will be due upon guest arrival.
                        </p>
                      </div>
                      <span className="font-mono font-black text-sm text-amber-900 bg-white px-3 py-1 rounded-lg border border-amber-300">
                        Due at Check-In: ₹{grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}

                  {/* TAB 5: BILL TO COMPANY (CORPORATE) */}
                  {paymentTab === 'company' && (
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/90 space-y-2.5">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{corporateData.companyName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">GSTIN: {corporateData.gstin}</div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          {selectedCorporateCompany.paymentTerms || '30 Days Net'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">PO / Voucher Ref</label>
                          <input
                            type="text"
                            value={corpPoNumber}
                            onChange={(e) => setCorpPoNumber(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Approved By</label>
                          <input
                            type="text"
                            value={corpApprover}
                            onChange={(e) => setCorpApprover(e.target.value)}
                            className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Card 2: Deposit Amount Strategy (Full / Partial / Pre-Auth) */}
              {paymentTab !== 'pay_at_checkin' && (
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      Deposit Amount Strategy
                    </h3>
                    <label className="flex items-center gap-1.5 cursor-pointer select-none text-[11px] font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={collectSecurityDeposit}
                        onChange={(e) => setCollectSecurityDeposit(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 cursor-pointer"
                      />
                      <span>+₹2,000 Refundable Security Deposit</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <label
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        guaranteeStrategy === 'full'
                          ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Full Payment (100%)</span>
                        <input
                          type="radio"
                          name="guaranteeStrategy"
                          checked={guaranteeStrategy === 'full'}
                          onChange={() => setGuaranteeStrategy('full')}
                          className="w-3.5 h-3.5 text-blue-600"
                        />
                      </div>
                      <div className="font-mono text-sm font-extrabold text-blue-900 mt-1">
                        ₹{grandTotal.toLocaleString('en-IN')}.00
                      </div>
                    </label>

                    <label
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        guaranteeStrategy === 'partial'
                          ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Partial Deposit</span>
                        <input
                          type="radio"
                          name="guaranteeStrategy"
                          checked={guaranteeStrategy === 'partial'}
                          onChange={() => setGuaranteeStrategy('partial')}
                          className="w-3.5 h-3.5 text-blue-600"
                        />
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-xs font-bold text-slate-400">₹</span>
                        <input
                          id="payment-advance-amount"
                          type="number"
                          value={customAdvanceAmount}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGuaranteeStrategy('partial');
                          }}
                          onChange={(e) => {
                            setCustomAdvanceAmount(e.target.value);
                            setGuaranteeStrategy('partial');
                          }}
                          placeholder={Math.round(grandTotal / 2).toString()}
                          className="w-full py-1 px-2 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </label>

                    <label
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        guaranteeStrategy === 'preauth'
                          ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Card Pre-Auth (Hold)</span>
                        <input
                          type="radio"
                          name="guaranteeStrategy"
                          checked={guaranteeStrategy === 'preauth'}
                          onChange={() => setGuaranteeStrategy('preauth')}
                          className="w-3.5 h-3.5 text-blue-600"
                        />
                      </div>
                      <div className="font-mono text-sm font-extrabold text-blue-900 mt-1">
                        ₹{grandTotal.toLocaleString('en-IN')}.00 Hold
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* Step 3 Navigation & Confirm Action Bar */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  id="step3-previous-btn"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Previous: Guest &amp; Tariff</span>
                  <ShortcutBadge variant="default" size="xs">Esc</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="btn-confirm-reservation"
                  data-submit-btn="true"
                  onClick={handleConfirmReservation}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Booking</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===================================================================
         * RIGHT COLUMN (~32% width on Step 3 / ~27% on Steps 1-2 - Sticky Summary Panel)
         * =================================================================== */}
        <aside className={`w-full ${currentStep === 3 ? 'lg:w-[32%]' : 'lg:w-[27%]'} lg:sticky lg:top-3 flex-shrink-0 space-y-3`}>
          {currentStep === 3 ? (
            <>
              {/* Billing Summary with GST */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Billing Summary (GST)
                      </h3>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {bookingCategory === 'CORPORATE' ? 'Corporate' : bookingCategory === 'GROUP' ? 'Group' : 'Advance Booking'}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {selectedRooms.length} {selectedRooms.length === 1 ? 'Room' : 'Rooms'}
                  </span>
                </div>

                {/* Guest & Stay Snapshot */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] space-y-1">
                  <div className="font-bold text-slate-900 truncate">
                    {bookingCategory === 'GROUP'
                      ? `${groupData.leaderTitle} ${groupData.leaderFirstName} ${groupData.leaderLastName} (${groupData.delegationName})`
                      : `${primaryGuest.title} ${primaryGuest.firstName} ${primaryGuest.lastName}`}
                  </div>
                  <div className="text-slate-600 font-mono">
                    {selectedRooms.map((r) => `Rm ${r.number}`).join(', ')} • {checkInDate} → {checkOutDate} ({nights}N)
                  </div>
                  <div className="text-slate-500">
                    {currentRatePlan.name} • {(mealPlanChoice || 'EP').split(' ')[0]}
                  </div>
                </div>

                {/* Financial & GST Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Room Charges ({nights}N):</span>
                    <span className="font-mono font-bold text-slate-900">₹ {roomCharges.toLocaleString('en-IN')}</span>
                  </div>
                  {mealPlanCharges > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Meal Plan ({currentMealPlan.code}):</span>
                      <span className="font-mono font-bold text-slate-900">₹ {mealPlanCharges.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {addonsSubtotal > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Extra Services:</span>
                      <span className="font-mono font-bold text-slate-900">₹ {addonsSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {addonsServiceCharge > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Service Charge (10%):</span>
                      <span className="font-mono font-medium text-slate-700">₹ {addonsServiceCharge.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-600">
                    <span>CGST (6%):</span>
                    <span className="font-mono font-medium text-slate-700">₹ {cgstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>SGST (6%):</span>
                    <span className="font-mono font-medium text-slate-700">₹ {sgstAmount.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-slate-700 block">Grand Total</span>
                      <span className="text-[10px] text-slate-400">Inclusive of 12% GST</span>
                    </div>
                    <div className="text-lg font-black text-slate-900 font-mono">
                      ₹ {grandTotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Advance vs Balance Due */}
                <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700">Advance Now:</span>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-mono">
                        {paymentTab === 'pay_at_checkin' ? 'At Check-In' : paymentTab}
                      </span>
                    </div>
                    <span className="font-mono font-black text-blue-700 text-sm">
                      ₹ {totalSettlementNow.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-2.5 flex justify-between items-center text-xs">
                    <span className="font-bold">Balance Due</span>
                    <span className="font-mono font-black text-sm text-rose-700">
                      ₹ {balanceDueAtCheckout.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Tax Invoice Target & Receipt Toggle */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTaxInvoiceTarget('individual')}
                      className={`p-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        taxInvoiceTarget === 'individual'
                          ? 'bg-blue-50 border-blue-400 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <User className="w-3 h-3" />
                      <span>Individual B2C</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaxInvoiceTarget('company')}
                      className={`p-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        taxInvoiceTarget === 'company'
                          ? 'bg-blue-50 border-blue-400 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <Building2 className="w-3 h-3" />
                      <span>Company GSTIN</span>
                    </button>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sendReceiptNotifications}
                      onChange={(e) => setSendReceiptNotifications(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 cursor-pointer"
                    />
                    <span className="text-[11px] text-slate-700 font-medium">
                      Send instant e-Receipt via WhatsApp &amp; Email
                    </span>
                  </label>
                </div>

                {/* Quick Summary Confirm & Pro-forma Print */}
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmReservation}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all text-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Booking</span>
                    <ShortcutBadge variant="outline" size="xs" className="bg-white/20 text-white border-white/30">F4 / Enter</ShortcutBadge>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                      notify('Printing Pro-forma Advance Receipt...', 'info');
                    }}
                    className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Print Pro-forma Receipt</span>
                    <ShortcutBadge variant="default" size="xs">Ctrl + P</ShortcutBadge>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Steps 1 & 2 Right Sticky Summary Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    Booking Summary
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                    {bookingCategory === 'CORPORATE' ? 'CORPORATE' : bookingCategory === 'GROUP' ? 'GROUP' : 'ADVANCE'}
                  </span>
                </div>

                {/* Room & Stay Dates */}
                <div className="space-y-1.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-blue-900">
                      {selectedRooms.length > 0 ? (
                        selectedRooms.map((r) => `Room ${r.number} – ${r.type}`).join(', ')
                      ) : (
                        <span className="text-slate-400 font-normal italic">No room selected yet</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {nights} {nights === 1 ? 'Night' : 'Nights'} • {adults} Adults, {childrenCount} Kids
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 text-[11px]">
                    <span>Check-in:</span>
                    <span className="font-bold text-slate-900">{checkInDate}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 text-[11px]">
                    <span>Check-out:</span>
                    <span className="font-bold text-slate-900">{checkOutDate}</span>
                  </div>
                  {currentStep === 2 && (
                    <div className="flex items-center justify-between text-slate-600 text-[11px]">
                      <span>Plan / Meal:</span>
                      <span className="font-bold text-slate-900">
                        {currentRatePlan.tag} • {(mealPlanChoice || 'EP').split(' ')[0]}
                      </span>
                    </div>
                  )}
                </div>

                {/* Financial Breakdown */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Room Charges:</span>
                    <span className="font-mono font-bold text-slate-900">₹{roomCharges.toLocaleString('en-IN')}</span>
                  </div>
                  {mealPlanCharges > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Meal Plan ({currentMealPlan.code}):</span>
                      <span className="font-mono font-bold text-slate-900">₹{mealPlanCharges.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Room GST (12%):</span>
                    <span className="font-mono font-medium text-slate-700">₹{roomTaxes.toLocaleString('en-IN')}</span>
                  </div>
                  {totalAddonsAmount > 0 && (
                    <>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Extra Services:</span>
                        <span className="font-mono font-medium text-slate-700">₹{addonsSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Services Svc + GST:</span>
                        <span className="font-mono font-medium text-slate-700">₹{(addonsServiceCharge + addonsTaxes).toLocaleString('en-IN')}</span>
                      </div>
                    </>
                  )}

                  {/* Total Amount */}
                  <div className="pt-2.5 border-t border-slate-200 flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Amount</span>
                      <span className="text-[10px] text-slate-400">(Inclusive of GST)</span>
                    </div>
                    <div className="text-xl font-black text-blue-600 font-mono">
                      ₹{grandTotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Free Cancellation Alert */}
                <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-2.5 text-xs flex items-start gap-2">
                  <CalendarCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold text-[11px]">Free Cancellation</strong>
                    <span className="text-[10px] leading-snug">Cancel up to 24 hours before check-in.</span>
                  </div>
                </div>
              </div>

              {/* Returning Guest Quick Lookup Card on Step 2 */}
              {currentStep === 2 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      Returning Guest
                    </h3>
                    <ShortcutBadge variant="primary" size="xs">F5</ShortcutBadge>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSearchGuestModal(true)}
                    className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Find Past Guest Record</span>
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
      )}

      {/* =====================================================================
       * MODAL A: "SEARCH GUEST – PREVIOUS STAYS" (image_603c1b.jpg)
       * ===================================================================== */}
      {showSearchGuestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div data-form-container="true" onKeyDown={handleFormKeyDown} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Search Guest – Previous Stays</h3>
                  <p className="text-[11px] text-slate-500">Search existing guest and view stay history</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSearchGuestModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Criteria Tabs */}
            <div className="px-5 pt-3 pb-2 border-b border-slate-100 flex items-center gap-2 flex-shrink-0 overflow-x-auto no-scrollbar">
              {[
                { key: 'name', label: 'Search by Name' },
                { key: 'mobile', label: 'Mobile Number' },
                { key: 'email', label: 'Email ID' },
                { key: 'id', label: 'ID Proof' },
                { key: 'company', label: 'Company' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSearchGuestTab(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    searchGuestTab === tab.key ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Bar Strip */}
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white flex-shrink-0">
              <div className="flex items-center gap-2 flex-1 min-w-[280px]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchGuestQuery}
                    onChange={(e) => setSearchGuestQuery(e.target.value)}
                    placeholder="Search guest name, phone, email..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 outline-none focus:border-blue-500"
                    autoFocus
                  />
                  {searchGuestQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchGuestQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  data-submit-btn="true"
                  onClick={() => notify(`Searching for "${searchGuestQuery}"...`, 'info')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                  <ShortcutBadge variant="primary" size="xs">F5</ShortcutBadge>
                </button>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showActiveGuestsOnly}
                    onChange={(e) => setShowActiveGuestsOnly(e.target.checked)}
                    className="w-3.5 h-3.5 text-blue-600 rounded"
                  />
                  <span>Show active guests only</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setShowSearchGuestModal(false);
                    setShowAddGuestModal(true);
                  }}
                  className="border border-blue-600 text-blue-600 hover:bg-blue-50 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New Guest</span>
                  <ShortcutBadge variant="outline" size="xs">F3</ShortcutBadge>
                </button>
              </div>
            </div>

            {/* Modal Body: 2-Column Split View */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* Left Pane (Search Results - approx 35%) */}
              <div className="md:col-span-4 p-4 overflow-y-auto space-y-2.5 max-h-[50vh] md:max-h-none">
                <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider pb-1">
                  Matching Profiles ({MOCK_GUEST_DATABASE.length})
                </div>

                {MOCK_GUEST_DATABASE.map((guest) => {
                  const isSelected = selectedSearchGuest?.id === guest.id;
                  return (
                    <div
                      key={guest.id}
                      onClick={() => setSelectedSearchGuest(guest)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/50 shadow-2xs ring-1 ring-blue-500'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {guest.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{guest.title} {guest.firstName} {guest.lastName}</span>
                          {guest.vipStatus && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">VIP</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">{guest.mobile}</div>
                        <div className="text-[10px] text-slate-400 truncate">{guest.email}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Pane (Guest Profile & History - approx 65%) */}
              <div className="md:col-span-8 p-5 overflow-y-auto space-y-4 max-h-[50vh] md:max-h-none">
                {selectedSearchGuest && (
                  <>
                    {/* Guest Profile Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                          {selectedSearchGuest.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              {selectedSearchGuest.title} {selectedSearchGuest.firstName} {selectedSearchGuest.lastName}
                            </h4>
                            {selectedSearchGuest.vipStatus && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                VIP Guest
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">
                            {selectedSearchGuest.mobile} • {selectedSearchGuest.email}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {selectedSearchGuest.gender} • DOB: {selectedSearchGuest.dob} • {selectedSearchGuest.address}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => notify('Guest editor initialized (F4)', 'info')}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs"
                      >
                        Edit Guest (F4)
                      </button>
                    </div>

                    {/* Previous Stays Table (5 rows) */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                        <span>Previous Stays ({selectedSearchGuest.previousStays.length} Stays)</span>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold">100% On-time Settlement</span>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="py-2 px-2 text-center w-8">#</th>
                              <th className="py-2 px-2.5">Booking No.</th>
                              <th className="py-2 px-2.5">Check-in</th>
                              <th className="py-2 px-2.5">Check-out</th>
                              <th className="py-2 px-2 text-center">Nights</th>
                              <th className="py-2 px-2.5">Room Type</th>
                              <th className="py-2 px-2 text-center">Room</th>
                              <th className="py-2 px-2.5 text-right">Total Amount</th>
                              <th className="py-2 px-2 text-center">Status</th>
                              <th className="py-2 px-2 text-center">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedSearchGuest.previousStays.map((stay, idx) => (
                              <tr key={stay.id} className="hover:bg-slate-50/70">
                                <td className="py-2 px-2 text-center font-mono text-slate-400">{idx + 1}</td>
                                <td className="py-2 px-2.5 font-mono font-bold text-blue-700">{stay.bookingNo}</td>
                                <td className="py-2 px-2.5">{stay.checkIn}</td>
                                <td className="py-2 px-2.5">{stay.checkOut}</td>
                                <td className="py-2 px-2 text-center font-mono">{stay.nights}N</td>
                                <td className="py-2 px-2.5">{stay.roomType}</td>
                                <td className="py-2 px-2 text-center font-mono font-bold text-slate-800">{stay.roomNo}</td>
                                <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">₹{stay.amount.toLocaleString('en-IN')}</td>
                                <td className="py-2 px-2 text-center">
                                  <span className="px-2 py-0.2 rounded-full text-[9px] font-bold uppercase bg-slate-100 text-slate-700">
                                    {stay.status}
                                  </span>
                                </td>
                                <td className="py-2 px-2 text-center">
                                  <button type="button" className="text-blue-600 hover:underline font-bold text-[11px]">View</button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Preferences & Notes Footer */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div><strong className="text-slate-700 font-semibold">Room Preference:</strong> <span className="text-slate-600">{selectedSearchGuest.roomPreference}</span></div>
                      <div><strong className="text-slate-700 font-semibold">Bed Type:</strong> <span className="text-slate-600">{selectedSearchGuest.bedPreference}</span></div>
                      <div><strong className="text-slate-700 font-semibold">Guest Notes:</strong> <span className="text-slate-600">{selectedSearchGuest.specialNotes}</span></div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowSearchGuestModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel (Esc)
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectedSearchGuest) handleSelectSearchedGuest(selectedSearchGuest);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-2"
              >
                <span>Select Guest & Auto-fill</span>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-700 text-white">Enter ↵</kbd>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL B: "ADD GUEST" (image_603c22.jpg)
       * ===================================================================== */}
      {showAddGuestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Add Guest</h3>
                  <p className="text-[11px] text-slate-500">Enter companion or additional guest details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGuestModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSaveNewGuest} data-form-container="true" onKeyDown={handleFormKeyDown} className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              {/* Row 1: Title, First Name, Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Title</label>
                  <MoliaanSelect
                    value={newGuestForm.title}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, title: val })}
                    options={['Mr.', 'Ms.', 'Mrs.', 'Master']}
                    size="md"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="First Name"
                    value={newGuestForm.firstName}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, firstName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                    autoFocus
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={newGuestForm.lastName}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, lastName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
              </div>

              {/* Row 2: Mobile Number, Email ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={newGuestForm.mobile}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, mobile: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Email ID</label>
                  <input
                    type="email"
                    placeholder="companion@email.com"
                    value={newGuestForm.email}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Row 3: ID Proof Type, Number, Upload Button */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">ID Proof Type</label>
                  <MoliaanSelect
                    value={newGuestForm.idProofType}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, idProofType: val })}
                    options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                    size="md"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">ID Proof Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 4821 9920 1143"
                    value={newGuestForm.idProofNumber}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, idProofNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div className="sm:col-span-4">
                  <GuestIdDocumentPicker
                    compact
                    documentUrl={newGuestForm.idDocumentUrl}
                    documentName={newGuestForm.idDocumentName}
                    onChange={({ documentUrl, documentName }) =>
                      setNewGuestForm((prev) => ({
                        ...prev,
                        idDocumentUrl: documentUrl,
                        idDocumentName: documentName
                      }))
                    }
                    notify={notify}
                  />
                </div>
              </div>

              {/* Row 4: Nationality, DOB, Gender, Relationship */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Nationality</label>
                  <MoliaanSelect
                    value={newGuestForm.nationality}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, nationality: val })}
                    options={['Indian', 'American', 'British', 'Other']}
                    size="md"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={newGuestForm.dob}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, dob: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Gender</label>
                  <MoliaanSelect
                    value={newGuestForm.gender}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, gender: val })}
                    options={['Male', 'Female', 'Other']}
                    size="md"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Relationship</label>
                  <MoliaanSelect
                    value={newGuestForm.relationship}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, relationship: val })}
                    options={['Friend', 'Spouse', 'Child', 'Colleague', 'Other']}
                    size="md"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={newGuestForm.sameAddress}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, sameAddress: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Same address as primary guest ({primaryGuest.address})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={newGuestForm.addAnother}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, addAnother: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-blue-900">Add another guest after save</span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddGuestModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel (Esc)
                </button>

                <button
                  type="submit"
                  data-submit-btn="true"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-2"
                >
                  <span>Save Guest</span>
                  <ShortcutBadge variant="primary" size="xs">F2 / ↵</ShortcutBadge>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewReservationModule;
