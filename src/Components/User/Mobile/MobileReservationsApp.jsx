import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';
import MoliaanSelect from '../../Common/MoliaanSelect';
import Sidebar from '../Pages/Sidebar';
import {
  ArrowLeft,
  Building2,
  Users,
  UtensilsCrossed,
  Clock,
  Sparkles,
  Search,
  Plus,
  Calendar,
  Filter,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Phone,
  Printer,
  LogIn,
  LogOut,
  Key,
  Globe,
  UserCheck,
  AlertCircle,
  X,
  Check,
  Crown,
  BedDouble,
  CreditCard,
  SlidersHorizontal,
  CalendarDays,
  CalendarRange,
  Receipt,
  Mail,
  RefreshCw,
  ArrowRightLeft,
  ShieldCheck,
  List,
  Command,
  FileText,
  Menu,
  LayoutDashboard
} from 'lucide-react';

// Multi-day timeline calendar dates (14-day tape matrix)
const TIMELINE_DATES = [
  { id: '2026-09-18', day: '18', month: 'Sep', weekday: 'Thu', label: '18 Sep Thu', isToday: true },
  { id: '2026-09-19', day: '19', month: 'Sep', weekday: 'Fri', label: '19 Sep Fri', isToday: false },
  { id: '2026-09-20', day: '20', month: 'Sep', weekday: 'Sat', label: '20 Sep Sat', isToday: false },
  { id: '2026-09-21', day: '21', month: 'Sep', weekday: 'Sun', label: '21 Sep Sun', isToday: false },
  { id: '2026-09-22', day: '22', month: 'Sep', weekday: 'Mon', label: '22 Sep Mon', isToday: false },
  { id: '2026-09-23', day: '23', month: 'Sep', weekday: 'Tue', label: '23 Sep Tue', isToday: false },
  { id: '2026-09-24', day: '24', month: 'Sep', weekday: 'Wed', label: '24 Sep Wed', isToday: false },
  { id: '2026-09-25', day: '25', month: 'Sep', weekday: 'Thu', label: '25 Sep Thu', isToday: false },
  { id: '2026-09-26', day: '26', month: 'Sep', weekday: 'Fri', label: '26 Sep Fri', isToday: false },
  { id: '2026-09-27', day: '27', month: 'Sep', weekday: 'Sat', label: '27 Sep Sat', isToday: false },
  { id: '2026-09-28', day: '28', month: 'Sep', weekday: 'Sun', label: '28 Sep Sun', isToday: false },
  { id: '2026-09-29', day: '29', month: 'Sep', weekday: 'Mon', label: '29 Sep Mon', isToday: false },
  { id: '2026-09-30', day: '30', month: 'Sep', weekday: 'Tue', label: '30 Sep Tue', isToday: false },
  { id: '2026-10-01', day: '01', month: 'Oct', weekday: 'Wed', label: '01 Oct Wed', isToday: false }
];

// Room Catalog reference
const ROOM_CATALOG = [
  { roomNo: '101', type: 'Deluxe King', floor: 'Ground Floor', rate: 3500 },
  { roomNo: '102', type: 'Deluxe AC', floor: 'Ground Floor', rate: 3500 },
  { roomNo: '104', type: 'Executive Suite', floor: 'Ground Floor', rate: 4500 },
  { roomNo: '201', type: 'Standard Twin', floor: 'First Floor', rate: 2800 },
  { roomNo: '204', type: 'Executive Suite', floor: 'First Floor', rate: 5000 },
  { roomNo: '208', type: 'Deluxe King', floor: 'First Floor', rate: 3500 },
  { roomNo: '301', type: 'Deluxe King', floor: 'Second Floor', rate: 3500 },
  { roomNo: '305', type: 'Family Suite', floor: 'Second Floor', rate: 6500 },
  { roomNo: '404', type: 'Presidential Suite', floor: 'Third Floor', rate: 8500 }
];

// Status styling configuration
const STATUS_STYLES = {
  Confirmed: {
    bg: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    label: 'Confirmed'
  },
  'Checked-in': {
    bg: 'bg-blue-600',
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    label: 'Checked-in'
  },
  'Checked-out': {
    bg: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    label: 'Checked-out'
  },
  Reserved: {
    bg: 'bg-purple-600',
    badge: 'bg-purple-50 text-purple-800 border-purple-200',
    label: 'Reserved'
  },
  'Needs Room': {
    bg: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    label: 'Unassigned'
  },
  Blocked: {
    bg: 'bg-slate-600',
    badge: 'bg-slate-100 text-slate-800 border-slate-300',
    label: 'Blocked'
  }
};

// Default seed reservations data
const DEFAULT_RESERVATIONS = [
  {
    id: 'BK-1082',
    bookingNo: 'BK-1082',
    guestName: 'Rahul Mehra',
    phone: '+91 98201 11223',
    email: 'rahul.mehra@gmail.com',
    roomNo: '102',
    roomType: 'Deluxe AC',
    floor: 'Ground Floor',
    checkInDate: '2026-09-18',
    checkOutDate: '2026-09-21',
    dates: '18 Sep - 21 Sep',
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: '2',
    children: '0',
    totalAmount: 7500,
    advancePaid: 7500,
    balance: 0,
    status: 'Confirmed',
    source: 'MakeMyTrip',
    vip: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1085',
    bookingNo: 'BK-1085',
    guestName: 'Ananya Roy',
    phone: '+91 98110 44552',
    email: 'ananya.roy@outlook.com',
    roomNo: '204',
    roomType: 'Executive Suite',
    floor: 'First Floor',
    checkInDate: '2026-09-18',
    checkOutDate: '2026-09-20',
    dates: '18 Sep - 20 Sep',
    nights: 2,
    pax: { adults: 1, children: 0 },
    adults: '1',
    children: '0',
    totalAmount: 10000,
    advancePaid: 5000,
    balance: 5000,
    status: 'Confirmed',
    source: 'Walk-In',
    vip: true,
    idProof: 'Passport Verified'
  },
  {
    id: 'BK-1090',
    bookingNo: 'BK-1090',
    guestName: 'Sunil Patil',
    phone: '+91 94220 33118',
    email: 'sunil.patil@rediffmail.com',
    roomNo: 'Unassigned',
    roomType: 'Standard Twin',
    floor: 'Pending Floor Allocation',
    checkInDate: '2026-09-18',
    checkOutDate: '2026-09-22',
    dates: '18 Sep - 22 Sep',
    nights: 4,
    pax: { adults: 2, children: 0 },
    adults: '2',
    children: '0',
    totalAmount: 8800,
    advancePaid: 0,
    balance: 8800,
    status: 'Needs Room',
    source: 'Booking.com',
    vip: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1049',
    bookingNo: 'BK-1049',
    guestName: 'Vikramaditya Roy',
    phone: '+91 98765 43210',
    email: 'vikram.roy@advisory.com',
    roomNo: '104',
    roomType: 'Executive Suite',
    floor: 'Ground Floor',
    checkInDate: '2026-09-17',
    checkOutDate: '2026-09-20',
    dates: '17 Sep - 20 Sep',
    nights: 3,
    pax: { adults: 2, children: 1 },
    adults: '2',
    children: '1',
    totalAmount: 13500,
    advancePaid: 13500,
    balance: 0,
    status: 'Checked-in',
    source: 'MakeMyTrip',
    vip: true,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1055',
    bookingNo: 'BK-1055',
    guestName: 'Dr. Sunita Deshmukh',
    phone: '+91 98220 99881',
    email: 'dr.sunita@aiims.edu',
    roomNo: '208',
    roomType: 'Deluxe King',
    floor: 'First Floor',
    checkInDate: '2026-09-16',
    checkOutDate: '2026-09-19',
    dates: '16 Sep - 19 Sep',
    nights: 3,
    pax: { adults: 1, children: 0 },
    adults: '1',
    children: '0',
    totalAmount: 10500,
    advancePaid: 10500,
    balance: 0,
    status: 'Checked-in',
    source: 'OYO',
    vip: false,
    idProof: 'Driving License'
  },
  {
    id: 'BK-1061',
    bookingNo: 'BK-1061',
    guestName: 'Amitabh Sen & Family',
    phone: '+91 98912 33451',
    email: 'amitabh.sen@tcs.com',
    roomNo: '305',
    roomType: 'Family Suite',
    floor: 'Second Floor',
    checkInDate: '2026-09-15',
    checkOutDate: '2026-09-18',
    dates: '15 Sep - 18 Sep',
    nights: 3,
    pax: { adults: 3, children: 1 },
    adults: '3',
    children: '1',
    totalAmount: 19500,
    advancePaid: 15500,
    balance: 4000,
    status: 'Checked-out',
    source: 'Corporate',
    vip: false,
    idProof: 'Corporate ID'
  },
  {
    id: 'BK-1064',
    bookingNo: 'BK-1064',
    guestName: 'Rajesh Agrawal',
    phone: '+91 98200 44321',
    email: 'rajesh.agrawal@gmail.com',
    roomNo: '204',
    roomType: 'Deluxe King',
    floor: 'First Floor',
    checkInDate: '2026-09-16',
    checkOutDate: '2026-09-18',
    dates: '16 Sep - 18 Sep',
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: '2',
    children: '0',
    totalAmount: 7600,
    advancePaid: 6150,
    balance: 1450,
    status: 'Checked-out',
    source: 'Walk-In',
    vip: false,
    idProof: 'Aadhaar Verified'
  }
];

export const MobileReservationsApp = ({
  reservationsData: propReservations,
  setReservationsData: propSetReservations,
  selectedBookingId: propSelectedId,
  setSelectedBookingId: propSetSelectedId,
  notify: propNotify
}) => {
  const navigate = useNavigate();
  const context = useHotelContext() || {};
  const notify = propNotify || context.notify || (() => {});

  // Local or connected state
  const [localReservations, setLocalReservations] = useState(DEFAULT_RESERVATIONS);
  const reservations = propReservations || localReservations;
  const updateReservations = propSetReservations || setLocalReservations;

  // View Switcher Mode: 'ARRIVALS_STAYS' | 'TAPE' | 'ALL'
  const [viewMode, setViewMode] = useState('ARRIVALS_STAYS');

  // Active Status Filter in Arrivals & Stays: 'ARRIVALS' | 'INHOUSE' | 'DEPARTURES' | 'UNASSIGNED'
  const [statusFilter, setStatusFilter] = useState('ARRIVALS');

  // Backward compatibility tab alias
  const activeTab = viewMode === 'TAPE' ? 'TAPE' : viewMode === 'ALL' ? 'ALL' : statusFilter;
  const setActiveTab = (tab) => {
    if (tab === 'TAPE') {
      setViewMode('TAPE');
    } else if (tab === 'ALL') {
      setViewMode('ALL');
    } else {
      setViewMode('ARRIVALS_STAYS');
      setStatusFilter(tab);
    }
  };

  // Sidebar Menu State
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [floorFilter, setFloorFilter] = useState('All Floors');
  const [roomTypeFilter, setRoomTypeFilter] = useState('All Types');
  const [channelFilter, setChannelFilter] = useState('All Channels');

  // Multi-Day Room Timeline (Tape Chart) selected day
  const [selectedTimelineDate, setSelectedTimelineDate] = useState('2026-09-18');

  // Detail Modal / Sheet States
  const [inspectedBooking, setInspectedBooking] = useState(null);
  const [isNewBookingSheetOpen, setIsNewBookingSheetOpen] = useState(false);
  const [isFoodBillSheetOpen, setIsFoodBillSheetOpen] = useState(false);
  const [foodBillAmount, setFoodBillAmount] = useState('');
  const [foodBillDescription, setFoodBillDescription] = useState('');
  const [isPrintSlipSheetOpen, setIsPrintSlipSheetOpen] = useState(false);
  const [isAssignRoomSheetOpen, setIsAssignRoomSheetOpen] = useState(false);
  const [assignTargetRoomNo, setAssignTargetRoomNo] = useState('');

  // New Reservation Form State
  const [newBookingForm, setNewBookingForm] = useState({
    guestName: '',
    phone: '',
    email: '',
    idDocType: 'AADHAAR',
    idNumber: '',
    roomType: 'Deluxe King',
    roomNo: '101',
    checkInDate: '2026-09-18',
    checkOutDate: '2026-09-20',
    adults: '2',
    children: '0',
    source: 'Walk-In',
    tariffPerNight: 3500,
    advancePaid: 3500,
    paymentMode: 'UPI / QR'
  });

  // Physical & Tablet Keyboard Shortcut: F2 to trigger New Booking
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setIsNewBookingSheetOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Calculate categorized collections
  const arrivalsList = useMemo(() => {
    return reservations.filter((r) => r.status === 'Confirmed' || (r.checkInDate === '2026-09-18' && r.status !== 'Checked-in' && r.status !== 'Checked-out'));
  }, [reservations]);

  const inHouseList = useMemo(() => {
    return reservations.filter((r) => r.status === 'Checked-in');
  }, [reservations]);

  const departuresList = useMemo(() => {
    return reservations.filter((r) => r.status === 'Checked-out' || r.checkOutDate === '2026-09-18');
  }, [reservations]);

  const unassignedList = useMemo(() => {
    return reservations.filter((r) => r.roomNo === 'Unassigned' || r.status === 'Needs Room');
  }, [reservations]);

  // Unified Filter Predicate
  const matchesFilters = useCallback((booking) => {
    if (floorFilter !== 'All Floors' && booking.floor !== floorFilter) return false;
    if (roomTypeFilter !== 'All Types' && booking.roomType !== roomTypeFilter) return false;
    if (channelFilter !== 'All Channels' && booking.source !== channelFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = booking.guestName?.toLowerCase().includes(q);
      const matchRoom = String(booking.roomNo)?.toLowerCase().includes(q);
      const matchId = String(booking.bookingNo || booking.id)?.toLowerCase().includes(q);
      const matchPhone = booking.phone?.includes(q);
      if (!matchName && !matchRoom && !matchId && !matchPhone) return false;
    }
    return true;
  }, [floorFilter, roomTypeFilter, channelFilter, searchQuery]);

  // Current active list depending on viewMode & statusFilter
  const currentActiveList = useMemo(() => {
    let baseList = [];
    if (viewMode === 'ALL') {
      baseList = reservations;
    } else if (viewMode === 'TAPE') {
      baseList = reservations;
    } else {
      if (statusFilter === 'ARRIVALS') baseList = arrivalsList;
      else if (statusFilter === 'INHOUSE') baseList = inHouseList;
      else if (statusFilter === 'DEPARTURES') baseList = departuresList;
      else if (statusFilter === 'UNASSIGNED') baseList = unassignedList;
      else baseList = arrivalsList;
    }

    return baseList.filter(matchesFilters);
  }, [viewMode, statusFilter, arrivalsList, inHouseList, departuresList, unassignedList, reservations, matchesFilters]);

  // Action: Fast Check-In
  const handleExecuteCheckIn = (booking) => {
    if (!booking) return;
    const updated = reservations.map((r) => (r.id === booking.id ? { ...r, status: 'Checked-in' } : r));
    updateReservations(updated);
    notify(`Checked in ${booking.guestName} to Room ${booking.roomNo}! Key card activated.`, 'success');
    if (inspectedBooking?.id === booking.id) {
      setInspectedBooking({ ...booking, status: 'Checked-in' });
    }
  };

  // Action: Fast Check-Out
  const handleExecuteCheckOut = (booking) => {
    if (!booking) return;
    const updated = reservations.map((r) => (r.id === booking.id ? { ...r, status: 'Checked-out', balance: 0 } : r));
    updateReservations(updated);
    notify(`Checked out ${booking.guestName} from Room ${booking.roomNo}! Folio settled.`, 'success');
    if (inspectedBooking?.id === booking.id) {
      setInspectedBooking({ ...booking, status: 'Checked-out', balance: 0 });
    }
  };

  // Action: Assign Room to Unassigned Booking
  const handleConfirmAssignRoom = () => {
    if (!inspectedBooking || !assignTargetRoomNo) return;
    const updated = reservations.map((r) => (r.id === inspectedBooking.id ? { ...r, roomNo: assignTargetRoomNo, status: 'Confirmed' } : r));
    updateReservations(updated);
    notify(`Assigned Room ${assignTargetRoomNo} to ${inspectedBooking.guestName}!`, 'success');
    setInspectedBooking({ ...inspectedBooking, roomNo: assignTargetRoomNo, status: 'Confirmed' });
    setIsAssignRoomSheetOpen(false);
  };

  // Action: Add Food Bill Charge
  const handleConfirmFoodBill = () => {
    if (!inspectedBooking || !foodBillAmount.trim()) return;
    const amt = parseFloat(foodBillAmount);
    if (isNaN(amt) || amt <= 0) {
      notify('Please enter valid amount', 'warning');
      return;
    }
    const updated = reservations.map((r) => {
      if (r.id === inspectedBooking.id) {
        return {
          ...r,
          totalAmount: (r.totalAmount || 0) + amt,
          balance: (r.balance || 0) + amt
        };
      }
      return r;
    });
    updateReservations(updated);
    notify(`Posted ₹${amt.toLocaleString()} food charge to Room ${inspectedBooking.roomNo}!`, 'success');
    setInspectedBooking((prev) => ({
      ...prev,
      totalAmount: (prev.totalAmount || 0) + amt,
      balance: (prev.balance || 0) + amt
    }));
    setIsFoodBillSheetOpen(false);
    setFoodBillAmount('');
    setFoodBillDescription('');
  };

  // Action: Create New Reservation Submit
  const handleCreateNewBooking = (e) => {
    e.preventDefault();
    if (!newBookingForm.guestName.trim()) {
      notify('Please enter guest full name', 'warning');
      return;
    }

    const calculatedTotal = Number(newBookingForm.tariffPerNight) * 2;
    const balance = Math.max(0, calculatedTotal - Number(newBookingForm.advancePaid));

    const newBookingObj = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingNo: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      guestName: newBookingForm.guestName.trim(),
      phone: newBookingForm.phone.trim() || '+91 98765 43210',
      email: newBookingForm.email.trim() || 'guest@example.com',
      roomNo: newBookingForm.roomNo,
      roomType: newBookingForm.roomType,
      floor: newBookingForm.roomNo === 'Unassigned' ? 'Pending Allocation' : 'Ground Floor',
      checkInDate: newBookingForm.checkInDate,
      checkOutDate: newBookingForm.checkOutDate,
      dates: `${newBookingForm.checkInDate} - ${newBookingForm.checkOutDate}`,
      nights: 2,
      adults: newBookingForm.adults,
      children: newBookingForm.children,
      totalAmount: calculatedTotal,
      advancePaid: Number(newBookingForm.advancePaid),
      balance,
      status: newBookingForm.roomNo === 'Unassigned' ? 'Needs Room' : 'Confirmed',
      source: newBookingForm.source,
      vip: false,
      idProof: `${newBookingForm.idDocType} Verified`
    };

    updateReservations([newBookingObj, ...reservations]);
    notify(`Created reservation for ${newBookingObj.guestName} (${newBookingObj.id})!`, 'success');
    setIsNewBookingSheetOpen(false);
    setNewBookingForm({
      guestName: '',
      phone: '',
      email: '',
      idDocType: 'AADHAAR',
      idNumber: '',
      roomType: 'Deluxe King',
      roomNo: '101',
      checkInDate: '2026-09-18',
      checkOutDate: '2026-09-20',
      adults: '2',
      children: '0',
      source: 'Walk-In',
      tariffPerNight: 3500,
      advancePaid: 3500,
      paymentMode: 'UPI / QR'
    });
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col relative pb-24">
      {/* =========================================================================
       * 1. TOP HERO HEADER (2-ZONE BALANCED LAYOUT)
       * ========================================================================= */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3 py-2 shadow-2xs w-full max-w-full overflow-hidden shrink-0 select-none">
        {/* Row 1: Back Button + Title + Counter Badge + Search & Filter Toggles */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <CalendarRange className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="text-xs font-bold text-slate-900 tracking-tight truncate leading-tight">Reservations</h1>
              <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded-full bg-blue-100 text-blue-700 border border-blue-200 shrink-0">
                {reservations.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              className={`h-8 w-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                isSearchOpen || searchQuery ? 'bg-blue-50 text-blue-700 border-blue-300' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
              title="Search Bookings"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              className={`h-8 px-2.5 rounded-xl border flex items-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                isFilterOpen || floorFilter !== 'All Floors' || roomTypeFilter !== 'All Types' || channelFilter !== 'All Channels'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title="Master Filters"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {(floorFilter !== 'All Floors' || roomTypeFilter !== 'All Types' || channelFilter !== 'All Channels') && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Action Button (Full Width - Zero Clipping) */}
        <div className="mt-2 pt-2 border-t border-slate-100 w-full">
          <button
            type="button"
            onClick={() => setIsNewBookingSheetOpen(true)}
            className="w-full h-8 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ New Reservation (F2)</span>
          </button>
        </div>
      </header>

        {/* EXPANDABLE MASTER SEARCH BAR */}
        {isSearchOpen && (
          <div className="px-3.5 py-2 bg-white border-b border-slate-200 animate-in slide-in-from-top-1 duration-150 shrink-0">
            <div className="relative flex items-center w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:bg-white focus-within:border-blue-500 transition-all">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest name, room, booking #, phone..."
                className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs ml-1 cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* EXPANDABLE MASTER FILTER DECK */}
        {isFilterOpen && (
          <div className="p-3 bg-white border-b border-slate-200 space-y-2.5 animate-in slide-in-from-top-1 text-xs shrink-0">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Master Filters</span>
              <button
                type="button"
                onClick={() => {
                  setFloorFilter('All Floors');
                  setRoomTypeFilter('All Types');
                  setChannelFilter('All Channels');
                  setSearchQuery('');
                }}
                className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer"
              >
                Reset All
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-[10px] font-bold text-slate-500 block mb-1">Floor</span>
                <MoliaanSelect
                  value={floorFilter}
                  onChange={setFloorFilter}
                  options={['All Floors', 'Ground Floor', 'First Floor', 'Second Floor', 'Third Floor']}
                  size="sm"
                />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 block mb-1">Category</span>
                <MoliaanSelect
                  value={roomTypeFilter}
                  onChange={setRoomTypeFilter}
                  options={['All Types', 'Deluxe King', 'Deluxe AC', 'Standard Twin', 'Executive Suite', 'Family Suite']}
                  size="sm"
                />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 block mb-1">Channel</span>
                <MoliaanSelect
                  value={channelFilter}
                  onChange={setChannelFilter}
                  options={['All Channels', 'Walk-In', 'MakeMyTrip', 'Booking.com', 'OYO', 'Corporate']}
                  size="sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
         * 2. VIEW SWITCHER TABS (3-COLUMN CONTAINED GRID)
         * ========================================================================= */}
        <div className="px-3.5 pt-3 pb-2 bg-white shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('ARRIVALS_STAYS')}
              className={`py-2 px-1 text-center rounded-lg text-xs font-bold transition-all cursor-pointer truncate ${
                viewMode === 'ARRIVALS_STAYS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Arrivals & Stays
            </button>
            <button
              type="button"
              onClick={() => setViewMode('TAPE')}
              className={`py-2 px-1 text-center rounded-lg text-xs font-bold transition-all cursor-pointer truncate ${
                viewMode === 'TAPE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tape Calendar
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ALL')}
              className={`py-2 px-1 text-center rounded-lg text-xs font-bold transition-all cursor-pointer truncate ${
                viewMode === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Bookings
            </button>
          </div>
        </div>

        {/* =========================================================================
         * 3. STATUS COUNTERS STRIP (BALANCED 2X2 GRID)
         * ========================================================================= */}
        {viewMode === 'ARRIVALS_STAYS' && (
          <div className="px-3.5 pb-3 bg-white border-b border-slate-200/80 shrink-0">
            <div className="grid grid-cols-2 gap-2 w-full">
              {/* Expected Arrivals (12) */}
              <button
                type="button"
                onClick={() => setStatusFilter('ARRIVALS')}
                className={`h-11 px-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  statusFilter === 'ARRIVALS'
                    ? 'bg-blue-50 border-blue-500 text-blue-950 shadow-xs ring-1 ring-blue-500/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                  <LogIn className={`w-3.5 h-3.5 shrink-0 ${statusFilter === 'ARRIVALS' ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold truncate">Expected Arrivals</span>
                </div>
                <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  statusFilter === 'ARRIVALS' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}>
                  {arrivalsList.length}
                </span>
              </button>

              {/* In-House Stays (6) */}
              <button
                type="button"
                onClick={() => setStatusFilter('INHOUSE')}
                className={`h-11 px-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  statusFilter === 'INHOUSE'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs ring-1 ring-emerald-500/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                  <Building2 className={`w-3.5 h-3.5 shrink-0 ${statusFilter === 'INHOUSE' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold truncate">In-House Stays</span>
                </div>
                <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  statusFilter === 'INHOUSE' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}>
                  {inHouseList.length}
                </span>
              </button>

              {/* Expected Departures (9) */}
              <button
                type="button"
                onClick={() => setStatusFilter('DEPARTURES')}
                className={`h-11 px-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  statusFilter === 'DEPARTURES'
                    ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-xs ring-1 ring-amber-500/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                  <LogOut className={`w-3.5 h-3.5 shrink-0 ${statusFilter === 'DEPARTURES' ? 'text-amber-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold truncate">Expected Departures</span>
                </div>
                <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  statusFilter === 'DEPARTURES' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'
                }`}>
                  {departuresList.length}
                </span>
              </button>

              {/* Unassigned Rooms (4) */}
              <button
                type="button"
                onClick={() => setStatusFilter('UNASSIGNED')}
                className={`h-11 px-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  statusFilter === 'UNASSIGNED'
                    ? 'bg-rose-50 border-rose-500 text-rose-950 shadow-xs ring-1 ring-rose-500/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                  <Key className={`w-3.5 h-3.5 shrink-0 ${statusFilter === 'UNASSIGNED' ? 'text-rose-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold truncate">Unassigned Rooms</span>
                </div>
                <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  statusFilter === 'UNASSIGNED' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}>
                  {unassignedList.length}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
         * 4. MAIN WORKSPACE BODY
         * ========================================================================= */}
        <main className="flex-1 p-3.5 space-y-3 pb-24 overflow-y-auto">

          {/* VIEW MODE A: MULTI-DAY ROOM TIMELINE MATRIX (TAPE CHART GANTT) */}
          {activeTab === 'TAPE' ? (
            <div className="space-y-3">
              {/* Horizontal Date Picker Strip */}
              <div className="p-2.5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
                    <span>Timeline Date:</span>
                  </span>
                  <span className="font-mono font-bold text-blue-700">
                    {TIMELINE_DATES.find((d) => d.id === selectedTimelineDate)?.label || selectedTimelineDate}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {TIMELINE_DATES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedTimelineDate(d.id)}
                      className={`px-2.5 py-1.5 rounded-xl flex flex-col items-center shrink-0 border transition-all cursor-pointer ${
                        selectedTimelineDate === d.id
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-[9px] font-bold uppercase">{d.weekday}</span>
                      <span className="text-sm font-black font-mono leading-none">{d.day}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Day-by-Day Room Timeline Cards */}
              <div className="space-y-2">
                {ROOM_CATALOG.map((room) => {
                  const roomBooking = reservations.find((r) => String(r.roomNo) === String(room.roomNo));
                  return (
                    <div
                      key={room.roomNo}
                      className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm text-slate-900 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                            Room {room.roomNo}
                          </span>
                          <div>
                            <span className="text-xs font-bold text-slate-800">{room.type}</span>
                            <span className="text-[10px] text-slate-400 block">{room.floor}</span>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-700">₹{room.rate}/N</span>
                      </div>

                      {roomBooking ? (
                        <div
                          onClick={() => setInspectedBooking(roomBooking)}
                          className="p-2.5 bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200 rounded-xl flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              {roomBooking.vip && <Crown className="w-3 h-3 text-amber-500 fill-amber-500" />}
                              <span className="text-xs font-bold text-blue-950">{roomBooking.guestName}</span>
                            </div>
                            <span className="text-[10px] text-blue-700 font-mono block mt-0.5">
                              {roomBooking.bookingNo} • {roomBooking.source}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${STATUS_STYLES[roomBooking.status]?.badge || 'bg-slate-100'}`}>
                              {roomBooking.status}
                            </span>
                            <span className="text-[10px] font-bold text-slate-600 block mt-0.5">
                              {roomBooking.nights} Nights
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-2 bg-emerald-50/50 border border-emerald-200/60 rounded-xl flex items-center justify-between text-xs">
                          <span className="text-emerald-800 font-medium text-[11px] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Clean & Available
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setNewBookingForm((prev) => ({ ...prev, roomNo: room.roomNo, roomType: room.type }));
                              setIsNewBookingSheetOpen(true);
                            }}
                            className="text-[10px] font-bold text-blue-600 bg-white border border-blue-200 px-2 py-0.5 rounded-lg active:scale-95 cursor-pointer"
                          >
                            + Book Now
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* VIEW MODE B: OPERATIONAL RESERVATIONS CARD FEED */
            <div className="space-y-2.5">
              {currentActiveList.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700">No reservations found</h3>
                  <p className="text-xs text-slate-400">Try adjusting active filters or search terms</p>
                  <button
                    type="button"
                    onClick={() => {
                      setFloorFilter('All Floors');
                      setRoomTypeFilter('All Types');
                      setChannelFilter('All Channels');
                      setSearchQuery('');
                    }}
                    className="mt-2 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                currentActiveList.map((res, resIdx) => {
                  return (
                    <div
                      key={`${res.id || "res"}-${resIdx}`}
                      className="p-3.5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs space-y-2.5 hover:border-slate-300 transition-all"
                    >
                      {/* Header row: Room Number badge (left) + Guest Name with VIP crown (center) + Booking ID (right) */}
                      <div className="flex items-center justify-between gap-2">
                        {/* Room Number badge (left) */}
                        <span className={`font-mono font-black text-xs px-2.5 py-1 rounded-lg shrink-0 ${
                          res.roomNo === 'Unassigned' || res.status === 'Needs Room'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-slate-900 text-white'
                        }`}>
                          {res.roomNo === 'Unassigned' ? 'Unassigned' : `Room ${res.roomNo}`}
                        </span>

                        {/* Guest Name with VIP crown (center) */}
                        <div
                          onClick={() => setInspectedBooking(res)}
                          className="flex items-center gap-1.5 min-w-0 flex-1 px-1 cursor-pointer"
                        >
                          <span className="text-xs font-bold text-slate-900 truncate">{res.guestName}</span>
                          {res.vip && <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                        </div>

                        {/* Booking ID (right) */}
                        <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                          #{res.bookingNo || res.id}
                        </span>
                      </div>

                      {/* Middle info strip: Two-column clean key-value layout (grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl) */}
                      <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
                        {/* Column 1: Dates & Duration (18 Sep - 21 Sep • 3 Nights) */}
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dates & Duration</span>
                          <p className="font-bold text-slate-800 truncate mt-0.5">
                            {res.dates || `${res.checkInDate} - ${res.checkOutDate}`}
                          </p>
                          <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                            {res.nights || 1} Night{(res.nights || 1) > 1 ? 's' : ''} • {res.roomType}
                          </p>
                        </div>

                        {/* Column 2: Bill Summary (₹ 7,500 with green Paid or red Due tag) */}
                        <div className="text-right min-w-0">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bill Summary</span>
                          <div className="flex items-center justify-end gap-1.5 mt-0.5">
                            <span className="font-mono font-black text-xs text-slate-900">
                              ₹{Number(res.totalAmount).toLocaleString('en-IN')}
                            </span>
                            {res.balance === 0 ? (
                              <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200 shrink-0">
                                Paid
                              </span>
                            ) : (
                              <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200 shrink-0">
                                Due ₹{Number(res.balance).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
                            Via {res.source}
                          </p>
                        </div>
                      </div>

                      {/* Bottom action row (3 integrated buttons) */}
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                        {/* Primary button (Check-In / Assign Room / Check-Out): flex-1 h-9 rounded-xl font-bold text-xs */}
                        {res.status === 'Needs Room' || res.roomNo === 'Unassigned' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setInspectedBooking(res);
                              setIsAssignRoomSheetOpen(true);
                            }}
                            className="flex-1 h-9 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                          >
                            <Key className="w-3.5 h-3.5" />
                            <span>Assign Room</span>
                          </button>
                        ) : res.status === 'Confirmed' || res.status === 'Reserved' ? (
                          <button
                            type="button"
                            onClick={() => handleExecuteCheckIn(res)}
                            className="flex-1 h-9 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Check-In</span>
                          </button>
                        ) : res.status === 'Checked-in' ? (
                          <button
                            type="button"
                            onClick={() => handleExecuteCheckOut(res)}
                            className="flex-1 h-9 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 active:scale-95 text-white flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Check-Out</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setInspectedBooking(res)}
                            className="flex-1 h-9 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-900 active:scale-95 text-white flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Folio Details</span>
                          </button>
                        )}

                        {/* Food button (+ Food Bill): compact outline button (h-9 px-3 rounded-xl) */}
                        <button
                          type="button"
                          onClick={() => {
                            setInspectedBooking(res);
                            setIsFoodBillSheetOpen(true);
                          }}
                          className="h-9 px-3 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 active:scale-95 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
                        >
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                          <span>+ Food Bill</span>
                        </button>

                        {/* Print button (Print Voucher): square icon button (h-9 w-9 rounded-xl) */}
                        <button
                          type="button"
                          onClick={() => {
                            setInspectedBooking(res);
                            setIsPrintSlipSheetOpen(true);
                          }}
                          className="h-9 w-9 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95 flex items-center justify-center transition-all cursor-pointer shrink-0"
                          title="Print Voucher"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

        </main>

        {/* =========================================================================
         * 4. FLOATING ACTION BUTTON (+ NEW BOOKING)
         * ========================================================================= */}
        <button
          type="button"
          onClick={() => setIsNewBookingSheetOpen(true)}
          className="fixed bottom-20 right-4 z-40 h-12 px-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold rounded-full shadow-lg flex items-center gap-2 transition-transform cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span className="text-xs tracking-wide">New Booking</span>
        </button>

        {/* =========================================================================
         * 5. NATIVE 92VH SLIDE-UP BOTTOM SHEET: BOOKING INSPECTION & DETAILS
         * ========================================================================= */}
        {inspectedBooking && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setInspectedBooking(null)} />
            <div className="relative bg-white rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 w-full max-w-xl mx-auto">
              
              {/* Touch Drag Down Handle */}
              <div className="pt-2.5 pb-1 flex justify-center cursor-pointer select-none" onClick={() => setInspectedBooking(null)}>
                <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
              </div>

              {/* Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-black text-sm">
                    {inspectedBooking.roomNo === 'Unassigned' ? '?' : inspectedBooking.roomNo}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-sm font-bold text-slate-900">{inspectedBooking.guestName}</h2>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLES[inspectedBooking.status]?.badge || 'bg-slate-100'}`}>
                        {inspectedBooking.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Booking #{inspectedBooking.bookingNo || inspectedBooking.id} • {inspectedBooking.source}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedBooking(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 active:scale-95 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                {/* Stay & Room Details */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Room Allocation</span>
                    <span className="font-bold text-slate-900">
                      {inspectedBooking.roomNo === 'Unassigned' ? 'Pending Allocation' : `Room ${inspectedBooking.roomNo} (${inspectedBooking.roomType})`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Floor Location</span>
                    <span className="font-medium text-slate-800">{inspectedBooking.floor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Dates of Stay</span>
                    <span className="font-semibold text-slate-900">{inspectedBooking.dates || `${inspectedBooking.checkInDate} - ${inspectedBooking.checkOutDate}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Duration & Guests</span>
                    <span className="font-medium text-slate-800">{inspectedBooking.nights} Nights • {inspectedBooking.adults || 2} Adults, {inspectedBooking.children || 0} Children</span>
                  </div>
                </div>

                {/* Guest Contact & ID Proof */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mobile Phone</span>
                    <a href={`tel:${inspectedBooking.phone}`} className="font-mono font-bold text-blue-600 hover:underline">
                      {inspectedBooking.phone || '+91 98765 43210'}
                    </a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Email Address</span>
                    <span className="font-medium text-slate-800">{inspectedBooking.email || 'guest@example.com'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ID Verification</span>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {inspectedBooking.idProof || 'Aadhaar Verified'}
                    </span>
                  </div>
                </div>

                {/* Financial Folio Summary */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Room Tariff:</span>
                    <span className="font-mono font-bold text-slate-900">₹{Number(inspectedBooking.totalAmount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Advance Paid:</span>
                    <span className="font-mono font-bold text-emerald-700">₹{Number(inspectedBooking.advancePaid || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200">
                    <span className="font-bold text-slate-900">Outstanding Balance:</span>
                    <span className={`font-mono font-black text-sm ${inspectedBooking.balance === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {inspectedBooking.balance === 0 ? 'Fully Paid (₹0)' : `₹${Number(inspectedBooking.balance).toLocaleString('en-IN')}`}
                    </span>
                  </div>
                </div>

                {/* Sub-Action Shortcuts */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFoodBillSheetOpen(true)}
                    className="h-10 bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                  >
                    <UtensilsCrossed className="w-4 h-4" />
                    <span>+ Food Charge</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPrintSlipSheetOpen(true)}
                    className="h-10 bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Slip</span>
                  </button>
                </div>
              </div>

              {/* Sticky Bottom Action Bar */}
              <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                {inspectedBooking.status === 'Needs Room' || inspectedBooking.roomNo === 'Unassigned' ? (
                  <button
                    type="button"
                    onClick={() => setIsAssignRoomSheetOpen(true)}
                    className="w-full h-12 bg-amber-500 hover:bg-amber-600 active:scale-98 text-slate-950 font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <BedDouble className="w-4 h-4" />
                    <span>Allocate Room to Guest</span>
                  </button>
                ) : inspectedBooking.status === 'Confirmed' || inspectedBooking.status === 'Reserved' ? (
                  <button
                    type="button"
                    onClick={() => handleExecuteCheckIn(inspectedBooking)}
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Confirm Check-In & Issue Key</span>
                  </button>
                ) : inspectedBooking.status === 'Checked-in' ? (
                  <button
                    type="button"
                    onClick={() => handleExecuteCheckOut(inspectedBooking)}
                    className="w-full h-12 bg-rose-600 hover:bg-rose-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Complete Check-Out & Settle Bill</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInspectedBooking(null)}
                    className="w-full h-12 bg-slate-900 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center cursor-pointer"
                  >
                    <span>Close Inspection</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
         * 7. NATIVE 92VH SLIDE-UP BOTTOM SHEET: FULL NEW RESERVATION FORM
         * ========================================================================= */}
        {isNewBookingSheetOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsNewBookingSheetOpen(false)} />
            <div className="relative bg-white rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 w-full max-w-xl mx-auto">
              
              <div className="pt-2.5 pb-1 flex justify-center cursor-pointer select-none" onClick={() => setIsNewBookingSheetOpen(false)}>
                <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
              </div>

              <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">New Guest Reservation</h2>
                  <p className="text-[11px] text-slate-500 font-medium">Create booking & allocate room</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNewBookingSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 active:scale-95 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form id="new-booking-form" onSubmit={handleCreateNewBooking} className="flex-1 overflow-y-auto p-4 space-y-3.5">
                <div>
                  <span className="text-[11px] font-semibold text-slate-700 block mb-1">Guest Full Name *</span>
                  <input
                    type="text"
                    required
                    value={newBookingForm.guestName}
                    onChange={(e) => setNewBookingForm((prev) => ({ ...prev, guestName: e.target.value }))}
                    placeholder="e.g. Ramesh Sharma"
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Mobile Phone *</span>
                    <input
                      type="tel"
                      required
                      value={newBookingForm.phone}
                      onChange={(e) => setNewBookingForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Email Address</span>
                    <input
                      type="email"
                      value={newBookingForm.email}
                      onChange={(e) => setNewBookingForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="guest@example.com"
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* ID Proof Verification */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">ID Document Type</span>
                    <MoliaanSelect
                      value={newBookingForm.idDocType}
                      onChange={(val) => setNewBookingForm((prev) => ({ ...prev, idDocType: val }))}
                      options={[
                        { value: 'AADHAAR', label: 'Aadhaar Card' },
                        { value: 'DRIVING', label: 'Driving License' },
                        { value: 'PASSPORT', label: 'Passport' },
                        { value: 'VOTER', label: 'Voter ID' }
                      ]}
                      size="sm"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">ID Ref Number</span>
                    <input
                      type="text"
                      value={newBookingForm.idNumber}
                      onChange={(e) => setNewBookingForm((prev) => ({ ...prev, idNumber: e.target.value }))}
                      placeholder="e.g. 5482 1928 9021"
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-mono font-medium outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Room Category & Allocation */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Room Category</span>
                    <MoliaanSelect
                      value={newBookingForm.roomType}
                      onChange={(val) => setNewBookingForm((prev) => ({ ...prev, roomType: val }))}
                      options={['Deluxe King', 'Deluxe AC', 'Standard Twin', 'Executive Suite', 'Family Suite']}
                      size="sm"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Room Allocation</span>
                    <MoliaanSelect
                      value={newBookingForm.roomNo}
                      onChange={(val) => setNewBookingForm((prev) => ({ ...prev, roomNo: val }))}
                      options={['Unassigned', '101', '102', '104', '201', '204', '208', '301', '305', '404']}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Stay Dates */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Check-In Date</span>
                    <input
                      type="date"
                      value={newBookingForm.checkInDate}
                      onChange={(e) => setNewBookingForm((prev) => ({ ...prev, checkInDate: e.target.value }))}
                      className="w-full h-10 px-2 bg-white border border-slate-200 rounded-xl text-xs font-mono outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Checkout Date</span>
                    <input
                      type="date"
                      value={newBookingForm.checkOutDate}
                      onChange={(e) => setNewBookingForm((prev) => ({ ...prev, checkOutDate: e.target.value }))}
                      className="w-full h-10 px-2 bg-white border border-slate-200 rounded-xl text-xs font-mono outline-none"
                    />
                  </div>
                </div>

                {/* Booking Channel & Commercials */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Channel / Source</span>
                    <MoliaanSelect
                      value={newBookingForm.source}
                      onChange={(val) => setNewBookingForm((prev) => ({ ...prev, source: val }))}
                      options={['Walk-In', 'MakeMyTrip', 'Booking.com', 'OYO', 'Corporate', 'Direct Phone']}
                      size="sm"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 block mb-1">Advance Collected (₹)</span>
                    <input
                      type="number"
                      min="0"
                      value={newBookingForm.advancePaid}
                      onChange={(e) => setNewBookingForm((prev) => ({ ...prev, advancePaid: e.target.value }))}
                      placeholder="e.g. 3500"
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </form>

              <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                <button
                  type="submit"
                  form="new-booking-form"
                  className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Reservation & Issue Folio</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
         * 8. SUB-SHEET: ADD RESTAURANT FOOD CHARGE TO FOLIO
         * ========================================================================= */}
        {isFoodBillSheetOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsFoodBillSheetOpen(false)} />
            <div className="relative bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 w-full max-w-xl mx-auto p-4 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Post Food Bill to Room Folio</h3>
                  <p className="text-[11px] text-slate-500">Room {inspectedBooking?.roomNo} • {inspectedBooking?.guestName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFoodBillSheetOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Food Bill Amount (₹) *</label>
                <input
                  type="number"
                  min="1"
                  value={foodBillAmount}
                  onChange={(e) => setFoodBillAmount(e.target.value)}
                  placeholder="e.g. 750"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Item Description / Order Ref</label>
                <input
                  type="text"
                  value={foodBillDescription}
                  onChange={(e) => setFoodBillDescription(e.target.value)}
                  placeholder="e.g. 2 Paneer Butter Masala, 4 Butter Roti"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="button"
                onClick={handleConfirmFoodBill}
                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4" />
                <span>Post Charge to Room Folio</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
         * 9. SUB-SHEET: PRINT REGISTRATION SLIP / FOLIO PREVIEW
         * ========================================================================= */}
        {isPrintSlipSheetOpen && inspectedBooking && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsPrintSlipSheetOpen(false)} />
            <div className="relative bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 w-full max-w-xl mx-auto p-4 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Printer className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">Registration Slip Preview</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPrintSlipSheetOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Formatted Printable Voucher */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs font-mono">
                <div className="text-center pb-2 border-b border-dashed border-slate-300">
                  <h4 className="font-bold text-slate-900 text-sm">ABC GRAND PALACE</h4>
                  <p className="text-[10px] text-slate-500">Guest Registration Folio</p>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Voucher #:</span>
                  <span className="font-bold text-slate-900">{inspectedBooking.bookingNo || inspectedBooking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Guest:</span>
                  <span className="font-bold text-slate-900">{inspectedBooking.guestName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Room:</span>
                  <span className="font-bold text-blue-700">Room {inspectedBooking.roomNo} ({inspectedBooking.roomType})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dates:</span>
                  <span>{inspectedBooking.dates || `${inspectedBooking.checkInDate} - ${inspectedBooking.checkOutDate}`}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-dashed border-slate-300">
                  <span className="font-bold text-slate-900">Total Billed:</span>
                  <span className="font-bold text-slate-900">₹{Number(inspectedBooking.totalAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Balance Due:</span>
                  <span className="font-bold text-rose-700">₹{Number(inspectedBooking.balance).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  window.print();
                  notify('Registration slip sent to printer', 'info');
                  setIsPrintSlipSheetOpen(false);
                }}
                className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Guest Registration Slip</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
         * 10. SUB-SHEET: ASSIGN ROOM ALLOCATION
         * ========================================================================= */}
        {isAssignRoomSheetOpen && inspectedBooking && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsAssignRoomSheetOpen(false)} />
            <div className="relative bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 w-full max-w-xl mx-auto p-4 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Assign Room Allocation</h3>
                  <p className="text-[11px] text-slate-500">{inspectedBooking.guestName} • {inspectedBooking.roomType}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAssignRoomSheetOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-700 block">Select Clean Available Room *</label>
                <div className="grid grid-cols-2 gap-2">
                  {ROOM_CATALOG.map((room) => (
                    <button
                      key={room.roomNo}
                      type="button"
                      onClick={() => setAssignTargetRoomNo(room.roomNo)}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        assignTargetRoomNo === room.roomNo
                          ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span className="font-mono font-black text-sm">Room {room.roomNo}</span>
                      <span className="text-[10px] text-slate-500">{room.type}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={!assignTargetRoomNo}
                onClick={handleConfirmAssignRoom}
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Room {assignTargetRoomNo} Allocation</span>
              </button>
            </div>
          </div>
        )}

      </div>
  );
};

export default MobileReservationsApp;
