import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';
import { checkPermission } from '../../../Config/rbacConfig';
import MoliaanSelect from '../../Common/MoliaanSelect';
import {
  ArrowLeft,
  Search,
  SlidersHorizontal,
  X,
  CheckCircle2,
  BedDouble,
  Sparkles,
  Wrench,
  Ban,
  Phone,
  UserCheck,
  Receipt,
  UtensilsCrossed,
  Menu,
  LayoutDashboard,
  Plus,
  ArrowRightLeft,
  LogOut,
  CreditCard,
  DollarSign,
  Package,
  CalendarCheck,
  ShieldCheck,
  Settings,
  BarChart3,
  Check,
  Crown,
  ChevronRight,
  Clock,
  Layers,
  Info,
  Globe,
  Mail,
  Hash
} from 'lucide-react';

/**
 * Reusable Mobile Bottom Sheet for auxiliary dialogs
 */
const MobileBottomSheet = ({ isOpen, onClose, title, subtitle, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center w-full max-w-full overflow-x-hidden">
      {/* Dark Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Sheet Modal Container */}
      <div className="relative w-full max-w-md bg-white rounded-t-3xl shadow-2xl max-h-[88vh] flex flex-col z-10 animate-in slide-in-from-bottom duration-300 ease-out border-t border-slate-200/80 overflow-x-hidden">
        {/* Drag Down Handle */}
        <div
          className="pt-3 pb-1 flex justify-center cursor-pointer select-none"
          onClick={onClose}
        >
          <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight leading-snug">{title}</h3>
            {subtitle && <p className="text-[11px] text-slate-500 font-medium leading-none mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Sheet Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 touch-pan-y overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  );
};

export const MobileFrontDeskApp = ({
  rooms: propRooms,
  updateRoomsPersistently: propUpdateRooms,
  updateRoomStatus: propUpdateStatus,
  notify: propNotify,
  onOpenCheckIn,
  onOpenNewBooking
}) => {
  const navigate = useNavigate();
  const context = useHotelContext() || {};
  const { user, logout } = useAuthContext();

  const rooms = propRooms || context.rooms || [];
  const notify = propNotify || context.notify || (() => {});
  const updateRoomStatus = propUpdateStatus || context.updateRoomStatus;
  const updateRoomsPersistently = propUpdateRooms || context.setRooms;

  // Active Floor Filter: 'ALL' | 'GROUND' | 'FIRST' | 'SECOND' | 'THIRD'
  const [selectedFloorTab, setSelectedFloorTab] = useState('ALL');

  // Active Status Filter: 'ALL' | 'Available' | 'Occupied' | 'Dirty' | 'Maintenance'
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // Search & Filter Bar Toggles
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterBarOpen, setIsFilterBarOpen] = useState(false);

  // Active Room for 92vh Bottom Sheet Drawer
  const [activeRoom, setActiveRoom] = useState(null);

  // Check-In Form State inside Bottom Sheet
  const [bookingSource, setBookingSource] = useState('WALK_IN'); // 'WALK_IN' | 'OTA'
  const [selectedOta, setSelectedOta] = useState('OYO');
  const [otaVoucherNo, setOtaVoucherNo] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [idDocType, setIdDocType] = useState('AADHAAR');
  const [idNumber, setIdNumber] = useState('');
  const [adultCount, setAdultCount] = useState('2');
  const [childCount, setChildCount] = useState('0');
  const [checkInDate, setCheckInDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [hasExtraBed, setHasExtraBed] = useState(false);

  // Sub-Sheet States
  const [isShiftSheetOpen, setIsShiftSheetOpen] = useState(false);
  const [shiftTargetRoomId, setShiftTargetRoomId] = useState('');
  const [isFoodBillSheetOpen, setIsFoodBillSheetOpen] = useState(false);
  const [foodBillAmount, setFoodBillAmount] = useState('');
  const [foodBillItems, setFoodBillItems] = useState('');
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);

  // Reset check-in form when activeRoom changes
  useEffect(() => {
    if (activeRoom) {
      setBookingSource('WALK_IN');
      setSelectedOta('OYO');
      setOtaVoucherNo('');
      setGuestName('');
      setGuestPhone('');
      setGuestEmail('');
      setIdDocType('AADHAAR');
      setIdNumber('');
      setAdultCount('2');
      setChildCount('0');
      setCheckInDate(new Date().toISOString().split('T')[0]);
      setCheckOutDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
      setHasExtraBed(false);
    }
  }, [activeRoom]);

  // Floor Tabs Configuration
  const FLOOR_TABS = [
    { id: 'ALL', label: 'All Floors' },
    { id: 'GROUND', label: 'Ground Floor' },
    { id: 'FIRST', label: '1st Floor' },
    { id: 'SECOND', label: '2nd Floor' },
    { id: 'THIRD', label: '3rd Floor' },
  ];

  // Helper to match room floor
  const matchesFloor = (room, floorTabId) => {
    if (floorTabId === 'ALL') return true;
    const floor = (room.floor || '').toLowerCase();
    if (floorTabId === 'GROUND') return floor.includes('ground');
    if (floorTabId === 'FIRST') return floor.includes('first') || floor.includes('1st') || floor.includes('1');
    if (floorTabId === 'SECOND') return floor.includes('second') || floor.includes('2nd') || floor.includes('2');
    if (floorTabId === 'THIRD') return floor.includes('third') || floor.includes('3rd') || floor.includes('3');
    return true;
  };

  // Filtered Rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      // Floor filter
      if (!matchesFloor(r, selectedFloorTab)) return false;

      // Status filter
      if (selectedStatusFilter !== 'ALL') {
        const normStatus = (r.status || '').toLowerCase();
        const normFilter = selectedStatusFilter.toLowerCase();
        if (normFilter === 'maintenance') {
          if (!normStatus.includes('maint') && !normStatus.includes('order')) return false;
        } else if (normFilter === 'dirty') {
          if (!normStatus.includes('dirt') && !normStatus.includes('clean')) return false;
        } else if (normFilter === 'occupied') {
          if (!normStatus.includes('occup') && !normStatus.includes('reserv')) return false;
        } else if (normFilter === 'available') {
          if (!normStatus.includes('avail')) return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNumber = String(r.roomNumber || r.id).toLowerCase().includes(q);
        const matchGuest = r.guest ? r.guest.toLowerCase().includes(q) : false;
        const matchType = r.type ? r.type.toLowerCase().includes(q) : false;
        if (!matchNumber && !matchGuest && !matchType) return false;
      }

      return true;
    });
  }, [rooms, selectedFloorTab, selectedStatusFilter, searchQuery]);

  // Status Metrics
  const statusCounts = useMemo(() => {
    let available = 0;
    let occupied = 0;
    let dirty = 0;
    let maintenance = 0;

    rooms.forEach((r) => {
      const s = (r.status || '').toLowerCase();
      if (s.includes('avail')) available++;
      else if (s.includes('occup') || s.includes('reserv')) occupied++;
      else if (s.includes('dirt') || s.includes('clean')) dirty++;
      else if (s.includes('maint') || s.includes('order')) maintenance++;
    });

    return { available, occupied, dirty, maintenance, total: rooms.length };
  }, [rooms]);

  // Clean Available Rooms for Room Shift
  const cleanAvailableRooms = useMemo(() => {
    return rooms.filter((r) => (r.status || '').toLowerCase().includes('avail'));
  }, [rooms]);

  // Room Pricing & Tariff Calculations
  const roomBasePrice = Number(activeRoom?.price || activeRoom?.rate || 3200);
  const calculatedTariff = bookingSource === 'OTA' ? roomBasePrice + 200 : roomBasePrice;
  const extraBedCharge = hasExtraBed ? 500 : 0;
  const calculatedSubtotal = calculatedTariff + extraBedCharge;
  const calculatedGst = Math.round(calculatedSubtotal * 0.12);
  const calculatedTotal = calculatedSubtotal + calculatedGst;

  // Active Room Status Flags
  const isRoomAvailable = (activeRoom?.status || '').toUpperCase().includes('AVAIL');
  const isRoomOccupied = (activeRoom?.status || '').toUpperCase().includes('OCCUP') || (activeRoom?.status || '').toUpperCase().includes('RESERV');
  const isRoomDirty = (activeRoom?.status || '').toUpperCase().includes('DIRT');
  const isRoomMaintenance = (activeRoom?.status || '').toUpperCase().includes('MAINT') || (activeRoom?.status || '').toUpperCase().includes('ORDER');

  // =========================================================================
  // ACTIONS
  // =========================================================================

  // 1. Confirm Instant Check-In & Issue Key
  const handleConfirmCheckIn = useCallback(() => {
    if (!activeRoom) return;

    const finalGuestName = guestName.trim() || (bookingSource === 'OTA' ? `${selectedOta} Online Guest` : 'Walk-In Guest');
    const finalPhone = guestPhone.trim() || '+91 98765 43210';
    const channelLabel = bookingSource === 'OTA' ? selectedOta : 'Walk-In';

    const updated = {
      ...activeRoom,
      status: 'Occupied',
      guest: finalGuestName,
      phone: finalPhone,
      email: guestEmail.trim() || null,
      channel: channelLabel,
      voucherNo: bookingSource === 'OTA' ? otaVoucherNo : null,
      rate: calculatedTariff,
      folio: calculatedTotal,
      balance: calculatedTotal,
      paid: 0,
      hasExtraBed,
      checkIn: `${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      idProof: `${idDocType}: ${idNumber || 'Verified at Desk'}`,
      adults: adultCount,
      children: childCount
    };

    if (updateRoomStatus) {
      updateRoomStatus(activeRoom.id, 'Occupied', updated);
    }
    if (updateRoomsPersistently) {
      updateRoomsPersistently((prev) =>
        prev.map((r) => (r.id === activeRoom.id ? updated : r))
      );
    }

    notify(`Checked in ${finalGuestName} to Room ${activeRoom.roomNumber || activeRoom.id}! Key issued.`, 'success');
    setActiveRoom(null);
  }, [
    activeRoom,
    guestName,
    guestPhone,
    guestEmail,
    bookingSource,
    selectedOta,
    otaVoucherNo,
    calculatedTariff,
    calculatedTotal,
    hasExtraBed,
    idDocType,
    idNumber,
    adultCount,
    childCount,
    updateRoomStatus,
    updateRoomsPersistently,
    notify
  ]);

  // 2. Direct Check-Out on Occupied Room
  const handleExecuteCheckOut = useCallback((room) => {
    if (!room) return;

    const updated = {
      ...room,
      status: 'Dirty',
      guest: null,
      phone: null,
      email: null,
      checkIn: null,
      folio: 0,
      balance: 0,
      notes: 'Guest checked out. Housekeeping cleaning required.'
    };

    if (updateRoomStatus) {
      updateRoomStatus(room.id, 'Dirty', updated);
    }
    if (updateRoomsPersistently) {
      updateRoomsPersistently((prev) =>
        prev.map((r) => (r.id === room.id ? updated : r))
      );
    }

    notify(`Room ${room.roomNumber || room.id} checked out and marked for cleaning!`, 'success');
    setActiveRoom(null);
  }, [updateRoomStatus, updateRoomsPersistently, notify]);

  // 3. Mark Clean / Ready
  const handleMarkClean = useCallback((room) => {
    if (!room) return;

    const updated = {
      ...room,
      status: 'Available',
      guest: null,
      phone: null,
      notes: 'Inspected and clean ready for arrival.'
    };

    if (updateRoomStatus) {
      updateRoomStatus(room.id, 'Available', updated);
    }
    if (updateRoomsPersistently) {
      updateRoomsPersistently((prev) =>
        prev.map((r) => (r.id === room.id ? updated : r))
      );
    }

    notify(`Room ${room.roomNumber || room.id} marked clean and available!`, 'success');
    setActiveRoom(null);
  }, [updateRoomStatus, updateRoomsPersistently, notify]);

  // 4. Confirm Room Shift
  const handleConfirmShift = useCallback(() => {
    if (!activeRoom || !shiftTargetRoomId) return;
    const targetRoom = rooms.find((r) => r.id === shiftTargetRoomId);
    if (!targetRoom) {
      notify('Target room not found', 'warning');
      return;
    }

    const updatedTarget = {
      ...targetRoom,
      status: 'Occupied',
      guest: activeRoom.guest,
      phone: activeRoom.phone,
      checkIn: activeRoom.checkIn,
      folio: activeRoom.folio,
      balance: activeRoom.balance,
      channel: activeRoom.channel
    };

    const updatedSource = {
      ...activeRoom,
      status: 'Dirty',
      guest: null,
      phone: null,
      checkIn: null,
      folio: 0,
      balance: 0,
      notes: `Shifted guest to Room ${targetRoom.roomNumber || targetRoom.id}`
    };

    if (updateRoomsPersistently) {
      updateRoomsPersistently((prev) =>
        prev.map((r) => {
          if (r.id === targetRoom.id) return updatedTarget;
          if (r.id === activeRoom.id) return updatedSource;
          return r;
        })
      );
    }

    notify(`Guest shifted to Room ${targetRoom.roomNumber || targetRoom.id}!`, 'success');
    setIsShiftSheetOpen(false);
    setActiveRoom(null);
    setShiftTargetRoomId('');
  }, [activeRoom, shiftTargetRoomId, rooms, updateRoomsPersistently, notify]);

  // 5. Confirm Food Charge Posting
  const handleConfirmFoodBill = useCallback(() => {
    if (!activeRoom || !foodBillAmount.trim()) {
      notify('Please enter bill amount', 'warning');
      return;
    }

    const amountNum = parseFloat(foodBillAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      notify('Please enter valid amount', 'warning');
      return;
    }

    notify(`Added ₹${amountNum.toLocaleString()} food charge to Room ${activeRoom.roomNumber || activeRoom.id}!`, 'success');
    setIsFoodBillSheetOpen(false);
    setActiveRoom(null);
    setFoodBillAmount('');
    setFoodBillItems('');
  }, [activeRoom, foodBillAmount, notify]);

  // More Navigation Modules List
  const rawMoreModules = [
    { label: 'Dashboard Home', icon: LayoutDashboard, path: '/dashboard', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { label: 'Front Desk Overview', icon: UserCheck, path: '/front-desk', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { label: 'Central Bookings', icon: CalendarCheck, path: '/reservations', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { label: 'Restaurant Billing', icon: UtensilsCrossed, path: '/restaurant-pos', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { label: 'Kitchen KOT', icon: UtensilsCrossed, path: '/kitchen-kot', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { label: 'Stock & Inventory', icon: Package, path: '/inventory', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    { label: 'Housekeeping', icon: Sparkles, path: '/housekeeping', color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    { label: 'Repairs & Fixes', icon: Wrench, path: '/maintenance', color: 'bg-sky-50 text-sky-700 border-sky-200' },
    { label: 'Payments & Billing', icon: CreditCard, path: '/payments', color: 'bg-violet-50 text-violet-700 border-violet-200' },
    { label: 'Daily Expenses', icon: DollarSign, path: '/expenses', color: 'bg-pink-50 text-pink-700 border-pink-200' },
    { label: 'Business Reports', icon: BarChart3, path: '/reports', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { label: 'Hotel Settings', icon: Settings, path: '/settings', color: 'bg-stone-50 text-stone-700 border-stone-200' }
  ];

  const moreModules = useMemo(() => {
    return rawMoreModules.filter(m => checkPermission(user?.role, m.path));
  }, [user?.role, rawMoreModules]);

  const handleOpenNewBooking = () => {
    const vacantRoom = rooms.find((r) => r.status === 'Available' || r.status === 'Clean') || rooms[0];
    if (vacantRoom) {
      setActiveRoom(vacantRoom);
    } else {
      navigate('/new-reservation');
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col relative pb-24">
      {/* =========================================================================
       * 1. TOP MODULE TOOLBAR (Title 'Front Desk', Status Pulse, Search, Filter Toggle, + Walk-In)
       * ========================================================================= */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3 py-2 shadow-2xs w-full max-w-full overflow-hidden shrink-0 select-none">
        {/* Row 1: Back + Icon + Title + Room Count + Search & Filter Toggles */}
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
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <BedDouble className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="text-xs font-bold text-slate-900 tracking-tight leading-tight truncate">Front Desk</h1>
              <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {rooms.length} Rooms
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isSearchOpen || searchQuery
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Search Rooms"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsFilterBarOpen((prev) => !prev)}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isFilterBarOpen || selectedStatusFilter !== 'ALL'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              title="Filter by Status"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Action Button (Full Width - Zero Clipping) */}
        <div className="mt-2 pt-2 border-t border-slate-100 w-full">
          <button
            type="button"
            onClick={() => handleOpenNewBooking()}
            className="w-full h-8 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 active:scale-98 transition-all cursor-pointer"
            title="New Walk-In Guest"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ New Walk-In Check-In (F2)</span>
          </button>
        </div>
      </header>

        {/* EXPANDABLE SEARCH INPUT BAR */}
        {isSearchOpen && (
          <div className="px-4 py-2.5 bg-white border-b border-slate-200/80 animate-in slide-in-from-top-1 duration-150">
            <div className="relative flex items-center w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:bg-white focus-within:border-blue-500 transition-all">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Room Number, Guest Name, Type..."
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

        {/* =========================================================================
         * 2. STATUS SUMMARY PILLS (All, Available, Occupied, Dirty, Maintenance)
         * ========================================================================= */}
        <div className="bg-white border-b border-slate-200/90 px-4 py-2 flex items-center justify-between gap-1 overflow-x-auto select-none no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedStatusFilter('ALL')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedStatusFilter === 'ALL'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({statusCounts.total})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatusFilter('Available')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedStatusFilter === 'Available'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100'
            }`}
          >
            Ready ({statusCounts.available})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatusFilter('Occupied')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedStatusFilter === 'Occupied'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'bg-rose-50 text-rose-800 border border-rose-200/80 hover:bg-rose-100'
            }`}
          >
            Occupied ({statusCounts.occupied})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatusFilter('Dirty')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedStatusFilter === 'Dirty'
                ? 'bg-amber-500 text-slate-950 shadow-2xs'
                : 'bg-amber-50 text-amber-900 border border-amber-200/80 hover:bg-amber-100'
            }`}
          >
            Dirty ({statusCounts.dirty})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatusFilter('Maintenance')}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedStatusFilter === 'Maintenance'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-blue-50 text-blue-900 border border-blue-200/80 hover:bg-blue-100'
            }`}
          >
            Repair ({statusCounts.maintenance})
          </button>
        </div>

        {/* =========================================================================
         * 3. FLOOR SEGMENTED CHIPS (Horizontal Swipeable Tab Bar)
         * ========================================================================= */}
        <div className="bg-slate-100/90 px-4 py-2 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto select-none no-scrollbar">
          {FLOOR_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedFloorTab(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedFloorTab === tab.id
                  ? 'bg-white text-blue-600 shadow-xs border border-slate-200/90'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* =========================================================================
         * 4. TOUCH-FIRST ROOM GRID (3-Column Layout, High-Contrast Status Badges)
         * ========================================================================= */}
        <main className="flex-1 p-4 space-y-4 pb-28 overflow-y-auto">
          {filteredRooms.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-700">No rooms match filter</h3>
              <p className="text-xs text-slate-400">Try changing status filter or search query</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedStatusFilter('ALL');
                  setSelectedFloorTab('ALL');
                  setSearchQuery('');
                }}
                className="mt-2 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {filteredRooms.map((room) => {
                const sNorm = (room.status || '').toLowerCase();
                let cardBg = 'bg-white border-slate-200 text-slate-900';
                let badgeBg = 'bg-emerald-100 text-emerald-800';
                let statusLabel = 'Ready';
                let subLabel = '₹ ' + (room.price || room.rate || 3200);

                if (sNorm.includes('avail')) {
                  cardBg = 'bg-emerald-50/80 border-emerald-300 text-emerald-950';
                  badgeBg = 'bg-emerald-200 text-emerald-950';
                  statusLabel = 'Ready';
                  subLabel = '₹ ' + (room.price || room.rate || 3200);
                } else if (sNorm.includes('occup') || sNorm.includes('reserv')) {
                  cardBg = 'bg-rose-50/80 border-rose-300 text-rose-950';
                  badgeBg = 'bg-rose-200 text-rose-950';
                  statusLabel = 'Occupied';
                  subLabel = room.guest ? room.guest.split(' ')[0] : 'In-House';
                } else if (sNorm.includes('dirt') || sNorm.includes('clean')) {
                  cardBg = 'bg-amber-50/80 border-amber-300 text-amber-950';
                  badgeBg = 'bg-amber-200 text-amber-950';
                  statusLabel = 'Dirty';
                  subLabel = 'Housekeeping';
                } else if (sNorm.includes('maint') || sNorm.includes('order')) {
                  cardBg = 'bg-blue-50/80 border-blue-300 text-blue-950';
                  badgeBg = 'bg-blue-200 text-blue-950';
                  statusLabel = 'Repair';
                  subLabel = 'Maintenance';
                }

                return (
                  <div
                    key={room.id}
                    onClick={() => setActiveRoom(room)}
                    className={`${cardBg} min-h-[105px] p-2.5 rounded-2xl border-2 flex flex-col justify-between cursor-pointer active:scale-95 transition-all shadow-2xs select-none`}
                  >
                    {/* Top Row: Room Number & Status Dot */}
                    <div className="flex items-center justify-between">
                      <span className="text-base font-black font-mono tracking-tight text-slate-950">
                        {room.roomNumber || room.id}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          sNorm.includes('avail')
                            ? 'bg-emerald-500'
                            : sNorm.includes('occup')
                            ? 'bg-rose-500'
                            : sNorm.includes('dirt')
                            ? 'bg-amber-500'
                            : 'bg-blue-500'
                        }`}
                      />
                    </div>

                    {/* Middle Row: Room Type */}
                    <div className="text-[10px] font-semibold text-slate-700 truncate leading-tight mt-0.5">
                      {room.type || 'Deluxe'}
                    </div>

                    {/* Bottom Row: High-Contrast Status Pill */}
                    <div className="mt-1.5 pt-1 border-t border-slate-900/10">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded font-sans leading-none ${badgeBg}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold truncate mt-1 text-slate-900 font-mono">
                        {subLabel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* =========================================================================
         * 5. FLOATING ACTION BUTTON (FAB: Bottom-Right '+ New Check-In')
         * ========================================================================= */}
        <button
          type="button"
          onClick={() => {
            const firstAvailable = rooms.find((r) => (r.status || '').toLowerCase().includes('avail'));
            if (firstAvailable) {
              setActiveRoom(firstAvailable);
            } else {
              notify('No clean rooms currently available for check-in', 'warning');
            }
          }}
          className="fixed bottom-20 right-4 z-40 h-12 px-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold rounded-full shadow-lg flex items-center gap-2 transition-transform cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span className="text-xs tracking-wide">New Check-In</span>
        </button>

        {/* =========================================================================
         * 6. NATIVE 92VH SLIDE-UP BOTTOM SHEET (100% Desktop Features from RoomRackModule)
         * ========================================================================= */}
        {activeRoom && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            {/* Backdrop dismiss */}
            <div className="fixed inset-0" onClick={() => setActiveRoom(null)} />

            {/* Native 92vh Slide-Up Bottom Sheet */}
            <div className="relative bg-white rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 w-full max-w-md mx-auto">
              
              {/* Touch Drag Down Handle */}
              <div 
                className="pt-2.5 pb-1 flex justify-center cursor-pointer select-none"
                onClick={() => setActiveRoom(null)}
              >
                <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
              </div>

              {/* 1. Sticky Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border ${
                    isRoomAvailable
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : isRoomOccupied
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : isRoomDirty
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-blue-50 border-blue-200 text-blue-800'
                  }`}>
                    {activeRoom.roomNumber || activeRoom.id}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-sm font-bold text-slate-900">
                        {isRoomAvailable 
                          ? `Instant Check-In — Room ${activeRoom.roomNumber || activeRoom.id}` 
                          : `Room ${activeRoom.roomNumber || activeRoom.id} Details`}
                      </h2>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isRoomAvailable 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : isRoomOccupied
                          ? 'bg-rose-100 text-rose-800'
                          : isRoomDirty
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {activeRoom.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {activeRoom.type} • {activeRoom.floor} • Base: ₹ {roomBasePrice}/night
                    </p>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={() => setActiveRoom(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 active:scale-95 cursor-pointer"
                >
                  <X className="w-4 h-4"/>
                </button>
              </div>

              {/* 2. Scrollable Body with 100% Desktop Features */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                
                {/* A. AVAILABLE ROOM: FULL INSTANT CHECK-IN WORKFLOW */}
                {isRoomAvailable && (
                  <>
                    {/* OTA Channel Distribution Strip */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-blue-600"/> OTA Channel Distribution
                        </span>
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          Pooled to OTAs
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[10px]">
                        <span className="text-slate-500">Mapped: OYO • MMT • Booking.com</span>
                        <span className="font-bold text-slate-800">OTA Tariff: ₹ {roomBasePrice + 200}/night</span>
                      </div>
                    </div>

                    {/* Booking Source Switcher (Walk-In vs OTA Channels) */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                        Channel / Booking Source
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setBookingSource('WALK_IN')}
                          className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                            bookingSource === 'WALK_IN'
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-2xs ring-1 ring-emerald-500'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5"/>
                          <span>Walk-In</span>
                          {bookingSource === 'WALK_IN' && <Check className="w-3.5 h-3.5 ml-1 text-emerald-600"/>}
                        </button>

                        <button
                          type="button"
                          onClick={() => setBookingSource('OTA')}
                          className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                            bookingSource === 'OTA'
                              ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-2xs ring-1 ring-blue-500'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <Globe className="w-3.5 h-3.5"/>
                          <span>OTA Channels</span>
                          {bookingSource === 'OTA' && <Check className="w-3.5 h-3.5 ml-1 text-blue-600"/>}
                        </button>
                      </div>

                      {/* Mode OTA: Channel Selection and Voucher Input */}
                      {bookingSource === 'OTA' && (
                        <div className="mt-2.5 p-3 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2.5 animate-in fade-in slide-in-from-top-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-blue-900">Select OTA Channel</span>
                            <span className="text-[10px] text-blue-600 font-mono">2-Way Block Sync</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            {['OYO', 'MakeMyTrip', 'Booking.com'].map((ota) => (
                              <button
                                key={ota}
                                type="button"
                                onClick={() => setSelectedOta(ota)}
                                className={`h-8 px-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                                  selectedOta === ota
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {ota}
                              </button>
                            ))}
                          </div>
                          <div>
                            <span className="text-[11px] font-semibold text-slate-700 block mb-1">
                              {selectedOta} Booking ID / Voucher No *
                            </span>
                            <input
                              type="text"
                              value={otaVoucherNo}
                              onChange={(e) => setOtaVoucherNo(e.target.value)}
                              placeholder={`e.g. ${selectedOta.toUpperCase()}-98214`}
                              className="w-full h-10 px-3 bg-white border border-blue-200 rounded-xl text-xs font-mono font-bold outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Primary Guest Information Form */}
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Primary Guest Information
                      </label>

                      <div>
                        <span className="text-[11px] font-semibold text-slate-700 block mb-1">Full Name *</span>
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="e.g. Ramesh Sharma"
                          className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-semibold text-slate-700 block mb-1">Mobile Number *</span>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5 pointer-events-none"/>
                          <input
                            type="tel"
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-semibold text-slate-700 block mb-1">Email Address</span>
                        <input
                          type="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="guest@example.com"
                          className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                        />
                      </div>

                      {/* ID Proof Type & Number */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-slate-700 block mb-1">ID Document Type</span>
                          <MoliaanSelect
                            value={idDocType}
                            onChange={setIdDocType}
                            options={[
                              { value: 'AADHAAR', label: 'Aadhaar Card' },
                              { value: 'DRIVING', label: 'Driving License' },
                              { value: 'PASSPORT', label: 'Passport' },
                              { value: 'VOTER', label: 'Voter ID' }
                            ]}
                          />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-slate-700 block mb-1">ID Number / Ref</span>
                          <input
                            type="text"
                            value={idNumber}
                            onChange={(e) => setIdNumber(e.target.value)}
                            placeholder="e.g. 5482 1928 9021"
                            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue-500 font-mono"
                          />
                        </div>
                      </div>

                      {/* Occupancy Counts & Stay Dates */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-slate-700 block mb-1">Adults</span>
                          <MoliaanSelect
                            value={adultCount}
                            onChange={setAdultCount}
                            options={[
                              { value: '1', label: '1 Adult' },
                              { value: '2', label: '2 Adults' },
                              { value: '3', label: '3 Adults' }
                            ]}
                          />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-slate-700 block mb-1">Children</span>
                          <MoliaanSelect
                            value={childCount}
                            onChange={setChildCount}
                            options={[
                              { value: '0', label: '0 Children' },
                              { value: '1', label: '1 Child' },
                              { value: '2', label: '2 Children' }
                            ]}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-slate-700 block mb-1">Check-In Date</span>
                          <input
                            type="date"
                            value={checkInDate}
                            onChange={(e) => setCheckInDate(e.target.value)}
                            className="w-full h-10 px-2 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none font-mono"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-slate-700 block mb-1">Checkout Date</span>
                          <input
                            type="date"
                            value={checkOutDate}
                            onChange={(e) => setCheckOutDate(e.target.value)}
                            className="w-full h-10 px-2 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none font-mono"
                          />
                        </div>
                      </div>

                      {/* Extra Bed Rollaway Option */}
                      <div
                        onClick={() => setHasExtraBed((prev) => !prev)}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors"
                      >
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={hasExtraBed}
                            onChange={(e) => setHasExtraBed(e.target.checked)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                          <span className="text-xs font-semibold text-slate-700">Add Rollaway Bed (+₹500/night)</span>
                        </label>
                        <span className="text-xs font-mono font-bold text-blue-700">
                          {hasExtraBed ? '+₹500' : '₹0'}
                        </span>
                      </div>

                      {/* Tariff & Settlement Breakdown */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Room Tariff (1 Night):</span>
                          <span className="font-bold text-slate-900">₹ {calculatedTariff}</span>
                        </div>
                        {hasExtraBed && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Extra Bed Surcharge:</span>
                            <span className="font-bold text-slate-900">₹ 500</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">GST Tax (12%):</span>
                          <span className="font-bold text-slate-900">₹ {calculatedGst}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-xs">
                          <span className="font-bold text-slate-900">Estimated Total:</span>
                          <span className="font-black text-sm text-emerald-700 font-mono">
                            ₹ {calculatedTotal}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* B. OCCUPIED ROOM: FULL IN-HOUSE MANAGEMENT VIEW */}
                {isRoomOccupied && (
                  <div className="space-y-3">
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Guest Name</span>
                        <span className="font-bold text-slate-900">{activeRoom.guest || 'In-House Guest'}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Phone</span>
                        <span className="font-mono font-medium text-slate-700">{activeRoom.phone || '+91 98765 43210'}</span>
                      </div>
                      {activeRoom.channel && (
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500">Booking Channel</span>
                          <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                            {activeRoom.channel}
                          </span>
                        </div>
                      )}
                      {activeRoom.checkIn && (
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500">Check-In Time</span>
                          <span className="font-medium text-slate-700">{activeRoom.checkIn}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-200">
                        <span className="text-slate-500">Room Bill Balance</span>
                        <span className="font-black text-rose-700 font-mono text-sm">
                          ₹ {activeRoom.balance ?? activeRoom.folio ?? activeRoom.rate ?? 3200}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIsFoodBillSheetOpen(true)}
                        className="h-11 bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <UtensilsCrossed className="w-4 h-4"/>
                        <span>+ Food Bill</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsShiftSheetOpen(true)}
                        className="h-11 bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <ArrowRightLeft className="w-4 h-4 text-amber-700"/>
                        <span>Change Room (F9)</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* C. DIRTY ROOM: TURNOVER & INSPECTION */}
                {isRoomDirty && (
                  <div className="space-y-3">
                    <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 space-y-2 text-amber-900">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-600"/>
                        <span className="text-xs font-bold uppercase tracking-wide">Housekeeping Turnover Due</span>
                      </div>
                      <p className="text-xs text-amber-800 leading-relaxed">
                        {activeRoom.notes || 'Checkout completed. Sanitized linen change, bathroom replenishment, and floor inspection required.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* D. MAINTENANCE / OUT OF ORDER ROOM */}
                {isRoomMaintenance && (
                  <div className="space-y-3">
                    <div className="p-3.5 bg-blue-50 rounded-2xl border border-blue-200 space-y-2 text-blue-900">
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-blue-600"/>
                        <span className="text-xs font-bold uppercase tracking-wide">Maintenance Service Ticket</span>
                      </div>
                      <p className="text-xs text-blue-800 leading-relaxed">
                        {activeRoom.notes || 'Engineering work order active. Routine fixture check, AC servicing, or plumbing inspection ongoing.'}
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* 3. Sticky Primary Action Bar (Thumb Zone) */}
              <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                {isRoomAvailable && (
                  <button
                    type="button"
                    onClick={handleConfirmCheckIn}
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4"/>
                    <span>Confirm Check-In & Issue Key</span>
                  </button>
                )}

                {isRoomOccupied && (
                  <button
                    type="button"
                    onClick={() => handleExecuteCheckOut(activeRoom)}
                    className="w-full h-12 bg-rose-600 hover:bg-rose-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <LogOut className="w-4 h-4"/>
                    <span>Check-Out & Settle Bill</span>
                  </button>
                )}

                {isRoomDirty && (
                  <button
                    type="button"
                    onClick={() => handleMarkClean(activeRoom)}
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4"/>
                    <span>Mark Clean & Inspected (Ready for Guest)</span>
                  </button>
                )}

                {isRoomMaintenance && (
                  <button
                    type="button"
                    onClick={() => handleMarkClean(activeRoom)}
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4"/>
                    <span>Release Room to Available Inventory</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
         * SUB-SHEET 1: CHANGE / SHIFT ROOM MODAL
         * ========================================================================= */}
        <MobileBottomSheet
          isOpen={isShiftSheetOpen}
          onClose={() => setIsShiftSheetOpen(false)}
          title={`Shift Guest from Room ${activeRoom?.roomNumber || activeRoom?.id}`}
          subtitle="Transfer folio and guest booking to another clean room"
        >
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-1 text-amber-900">
              <div className="font-bold">Current Guest: {activeRoom?.guest}</div>
              <div className="text-amber-800">Outstanding Folio: ₹{activeRoom?.balance ?? activeRoom?.folio ?? 3200}</div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Destination Clean Room *
              </label>
              {cleanAvailableRooms.length === 0 ? (
                <p className="text-xs text-rose-600 font-bold p-3 bg-rose-50 rounded-xl border border-rose-200">
                  No clean available rooms found to shift into.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {cleanAvailableRooms.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setShiftTargetRoomId(room.id)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between text-xs transition-all cursor-pointer ${
                        shiftTargetRoomId === room.id
                          ? 'bg-blue-50 border-blue-500 font-bold text-blue-900 ring-2 ring-blue-500/20'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="font-mono font-bold text-sm">Room {room.roomNumber || room.id}</span>
                        <span className="text-slate-500 block text-[11px]">{room.type} • {room.floor}</span>
                      </div>
                      <span className="font-mono text-emerald-700 font-bold">₹{room.price || room.rate || 3200}/night</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!shiftTargetRoomId}
              onClick={handleConfirmShift}
              className="w-full h-11 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>Confirm Room Transfer</span>
            </button>
          </div>
        </MobileBottomSheet>

        {/* =========================================================================
         * SUB-SHEET 2: ADD FOOD BILL TO ROOM FOLIO
         * ========================================================================= */}
        <MobileBottomSheet
          isOpen={isFoodBillSheetOpen}
          onClose={() => setIsFoodBillSheetOpen(false)}
          title={`Add Restaurant Food Charge — Room ${activeRoom?.roomNumber || activeRoom?.id}`}
          subtitle={`Guest: ${activeRoom?.guest || 'In-House'}`}
        >
          <div className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Charge Amount (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={foodBillAmount}
                onChange={(e) => setFoodBillAmount(e.target.value)}
                placeholder="e.g. 650"
                className="w-full h-10 bg-slate-50 border border-slate-200/90 rounded-xl px-3 text-xs text-slate-900 font-mono font-bold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Food Items / Description
              </label>
              <input
                type="text"
                value={foodBillItems}
                onChange={(e) => setFoodBillItems(e.target.value)}
                placeholder="e.g. 2 Paneer Butter Masala, 4 Naan"
                className="w-full h-10 bg-slate-50 border border-slate-200/90 rounded-xl px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmFoodBill}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer mt-2"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Post Charge to Room Folio</span>
            </button>
          </div>
        </MobileBottomSheet>

        {/* =========================================================================
         * SUB-SHEET 3: MORE NAVIGATION MODULES
         * ========================================================================= */}
        <MobileBottomSheet
          isOpen={isMoreSheetOpen}
          onClose={() => setIsMoreSheetOpen(false)}
          title="Hotel Management Modules"
          subtitle="Quick access to all operational workstations"
        >
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {moreModules.map((mod) => {
              const ModIcon = mod.icon;
              return (
                <button
                  key={mod.label}
                  type="button"
                  onClick={() => {
                    setIsMoreSheetOpen(false);
                    navigate(mod.path);
                  }}
                  className={`p-3 rounded-2xl border ${mod.color} flex flex-col items-center justify-center text-center gap-2 active:scale-95 transition-transform cursor-pointer shadow-2xs`}
                >
                  <ModIcon className="w-5 h-5" />
                  <span className="text-[11px] font-bold leading-tight line-clamp-2">{mod.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500 font-medium">Logged in as {user?.name || 'Front Desk'}</div>
            <button
              type="button"
              onClick={() => {
                setIsMoreSheetOpen(false);
                logout();
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </MobileBottomSheet>

      </div>
  );
};

export default MobileFrontDeskApp;
