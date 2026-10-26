import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Calendar,
  Search,
  RotateCcw,
  Wifi,
  Tv,
  Coffee,
  Wind,
  BedDouble,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  List,
  Grid3X3,
  CalendarDays,
  Tag,
  ShieldCheck,
  ChevronRight,
  Accessibility,
  Check
} from 'lucide-react';

import { FOCUS_RING_CLASS, FocusBadge } from '../../../Utils/focusTokens';
import { useSpatialNavigation } from '../../../Hooks/useSpatialNavigation';
import { handleFormKeyDown, useFormEnterNavigation, scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';



// Room Types Catalog
const ROOM_CATALOG = [
  {
    id: 'deluxe',
    name: 'Deluxe Room',
    subtitle: 'Well furnished AC room',
    category: 'Deluxe',
    count: 10,
    maxOccupancy: 2,
    bedType: 'King Bed',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv },
      { id: 'coffee', name: 'Coffee', icon: Coffee }
    ],
    rate: 2500,
    badgeText: '10 Available',
    smoking: false,
    accessible: false,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'executive',
    name: 'Executive Room',
    subtitle: 'Spacious with city view',
    category: 'Executive',
    count: 6,
    maxOccupancy: 2,
    bedType: 'King Bed',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv },
      { id: 'coffee', name: 'Coffee', icon: Coffee },
      { id: 'sparkles', name: 'City View', icon: Sparkles }
    ],
    rate: 3500,
    badgeText: '6 Available',
    smoking: false,
    accessible: false,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'suite',
    name: 'Suite Room',
    subtitle: 'Premium suite with lounge',
    category: 'Suite',
    count: 3,
    maxOccupancy: 4,
    bedType: 'King Bed',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv },
      { id: 'coffee', name: 'Coffee', icon: Coffee },
      { id: 'sparkles', name: 'Lounge', icon: Sparkles }
    ],
    rate: 5000,
    badgeText: '3 Available',
    smoking: false,
    accessible: false,
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'family',
    name: 'Family Room',
    subtitle: 'Ideal for families',
    category: 'Family Room',
    count: 5,
    maxOccupancy: 4,
    bedType: '2 Queen Beds',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv },
      { id: 'coffee', name: 'Coffee', icon: Coffee }
    ],
    rate: 4000,
    badgeText: '5 Available',
    smoking: false,
    accessible: false,
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'standard',
    name: 'Standard Room',
    subtitle: 'Comfortable & affordable',
    category: 'Standard',
    count: 8,
    maxOccupancy: 2,
    bedType: 'Queen Bed',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv }
    ],
    rate: 1800,
    badgeText: '8 Available',
    smoking: true,
    accessible: false,
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'twin',
    name: 'Twin Room',
    subtitle: 'Two single beds',
    category: 'Twin',
    count: 4,
    maxOccupancy: 2,
    bedType: 'Twin Bed',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv },
      { id: 'coffee', name: 'Coffee', icon: Coffee }
    ],
    rate: 2200,
    badgeText: '4 Available',
    smoking: false,
    accessible: false,
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'accessible',
    name: 'Accessible Room',
    subtitle: 'Specially designed',
    category: 'Accessible Room',
    count: 2,
    maxOccupancy: 2,
    bedType: 'King Bed',
    amenities: [
      { id: 'ac', name: 'AC', icon: Wind },
      { id: 'wifi', name: 'Wifi', icon: Wifi },
      { id: 'tv', name: 'TV', icon: Tv },
      { id: 'accessible', name: 'Roll-in Shower', icon: Accessibility }
    ],
    rate: 2800,
    badgeText: '2 Available',
    smoking: false,
    accessible: true,
    image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=600&auto=format&fit=crop&q=80'
  }
];

// Special Packages
const SPECIAL_PACKAGES = [
  {
    id: 'bar',
    title: 'Best Available Rate',
    desc: 'Lowest price, flexible cancellation',
    discount: 0
  },
  {
    id: 'bb',
    title: 'Bed & Breakfast',
    desc: 'Room + Breakfast included',
    discount: 0,
    extra: '+₹450/person'
  },
  {
    id: 'stay3pay2',
    title: 'Stay 3 Pay 2',
    desc: 'Book 3 nights, pay for 2',
    discount: 0
  },
  {
    id: 'nonref',
    title: 'Non-Refundable',
    desc: 'Extra 10% discount',
    discount: 10
  }
];

export const RoomAvailabilityModule = () => {
  const { activeModal: contextActiveModal, setActiveModal: contextSetActiveModal, notify = () => {} } = useHotelContext() || {};
  const [localActiveModal, setLocalActiveModal] = useState(null);
  const activeModal = contextActiveModal !== undefined ? contextActiveModal : localActiveModal;
  const setActiveModal = contextSetActiveModal || setLocalActiveModal;

  // Search Parameters State
  const [checkInDate, setCheckInDate] = useState('18-09-2026 Thu');
  const [checkOutDate, setCheckOutDate] = useState('20-09-2026 Sat');
  const [nights, setNights] = useState(2);
  const [roomCount, setRoomCount] = useState(1);
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('All');
  const [selectedRatePlan, setSelectedRatePlan] = useState('Best Available Rate');

  // Quick Filter Pill Checkboxes
  const [activePills, setActivePills] = useState({
    Deluxe: false,
    Executive: false,
    Suite: false,
    'Family Room': false,
    Smoking: false,
    'Non-Smoking': false,
    'Accessible Room': false
  });

  // Filtered rooms list (declared before selection states & effects)
  const filteredRooms = useMemo(() => {
    return ROOM_CATALOG.filter((room) => {
      // Type Dropdown Filter
      if (selectedTypeFilter !== 'All' && room.category !== selectedTypeFilter) {
        return false;
      }
      // Quick Pill Filters
      const activeKeys = Object.entries(activePills).filter(([_, active]) => active);
      if (activeKeys.length > 0) {
        for (const [key] of activeKeys) {
          if (key === 'Deluxe' && room.category !== 'Deluxe') return false;
          if (key === 'Executive' && room.category !== 'Executive') return false;
          if (key === 'Suite' && room.category !== 'Suite') return false;
          if (key === 'Family Room' && room.category !== 'Family Room') return false;
          if (key === 'Smoking' && !room.smoking) return false;
          if (key === 'Non-Smoking' && room.smoking) return false;
          if (key === 'Accessible Room' && !room.accessible) return false;
        }
      }
      return true;
    });
  }, [selectedTypeFilter, activePills]);

  // View Switcher: 'list' | 'card' | 'calendar'
  const [viewMode, setViewMode] = useState('list');

  // Selected Room Index (0 to ROOM_CATALOG.length - 1)
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);

  // Selected Special Package
  const [selectedPackageId, setSelectedPackageId] = useState('bar');

  // Multi-Zone Keyboard Navigation Manager
  // Zone 0: Search & Filters, Zone 1: Room Selection (default), Zone 2: Packages, Zone 3: Summary Actions
  const [currentZone, setCurrentZone] = useState(1);
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [actionButtonIdx, setActionButtonIdx] = useState(0);
  const [filterControlIdx, setFilterControlIdx] = useState(0);

  // Row element refs for auto-scroll
  const containerRef = useRef(null);
  const rowRefs = useRef({});

  // Input refs for keyboard focus
  const checkInInputRef = useRef(null);

  // Spatial Navigation Hook for DOM-driven Arrow Key navigation across interactive controls
  useSpatialNavigation(containerRef, !activeModal);

  // Form Enter-to-Next Navigation Hook
  useFormEnterNavigation(containerRef);



  // Auto-scroll selected room row into view with header clearance
  useEffect(() => {
    if (filteredRooms[selectedRowIndex]) {
      const room = filteredRooms[selectedRowIndex];
      const el = rowRefs.current[room.id];
      if (el) {
        scrollElementIntoSafeView(el, 80);
      }
    }
  }, [selectedRowIndex, filteredRooms]);

  // Toggle quick filter pill
  const togglePill = (pillName) => {
    setActivePills((prev) => ({
      ...prev,
      [pillName]: !prev[pillName]
    }));
  };

  // Reset all filters (F6)
  const handleResetFilters = () => {
    setCheckInDate('18-09-2026 Thu');
    setCheckOutDate('20-09-2026 Sat');
    setNights(2);
    setRoomCount(1);
    setAdults(2);
    setChildrenCount(0);
    setSelectedTypeFilter('All');
    setSelectedRatePlan('Best Available Rate');
    setActivePills({
      Deluxe: false,
      Executive: false,
      Suite: false,
      'Family Room': false,
      Smoking: false,
      'Non-Smoking': false,
      'Accessible Room': false
    });
    setSelectedPackageId('bar');
    setSelectedPkgIndex(0);
    notify('Filters reset to default configuration (F6)', 'info');
  };

  // Keep selectedRowIndex bounded within filtered results
  useEffect(() => {
    if (selectedRowIndex >= filteredRooms.length) {
      setSelectedRowIndex(Math.max(0, filteredRooms.length - 1));
    }
  }, [filteredRooms, selectedRowIndex]);

  // Current active room object
  const currentRoom = filteredRooms[selectedRowIndex] || ROOM_CATALOG[0];

  // Pricing Calculation
  const selectedPackage = SPECIAL_PACKAGES.find((p) => p.id === selectedPackageId) || SPECIAL_PACKAGES[0];
  const discountPercent = selectedPackage.discount || 0;
  const baseRate = currentRoom ? currentRoom.rate : 2500;
  const discountedRate = Math.round(baseRate * (1 - discountPercent / 100));
  const subtotal = discountedRate * nights * roomCount;
  const taxes = Math.round(subtotal * 0.12); // 12% GST
  const grandTotal = subtotal + taxes;

  // Pure Mouse-Free Keyboard Handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'SELECT' || activeEl.tagName === 'TEXTAREA');

      // F5 -> Focus Check-In Date or trigger search
      if (e.key === 'F5') {
        e.preventDefault();
        setCurrentZone(0);
        setFilterControlIdx(8);
        if (checkInInputRef.current) {
          checkInInputRef.current.focus();
        }
        notify(`Searching live room availability for ${checkInDate}...`, 'info');
        return;
      }

      // F6 -> Reset Filters
      if (e.key === 'F6') {
        e.preventDefault();
        handleResetFilters();
        return;
      }

      // Ctrl + G -> Group Booking
      if ((e.ctrlKey || e.metaKey) && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        setActiveModal('NEW_BOOKING');
        notify('Group allocation triggered for selected category', 'info');
        return;
      }

      // Enter inside any form input moves to next input or search button
      if (isInput && e.key === 'Enter') {
        handleFormKeyDown(e);
        return;
      }

      // Enter -> Proceed to Book if not inside inputs
      if (e.key === 'Enter' && !isInput) {
        e.preventDefault();
        handleProceedToBook();
        return;
      }

      if (isInput) return;

      // Tab / Shift+Tab navigation between Zones (0: Filters, 1: Rooms, 2: Packages, 3: Summary Actions)
      if (e.key === 'Tab') {
        e.preventDefault();
        setCurrentZone((prev) => (e.shiftKey ? (prev - 1 + 4) % 4 : (prev + 1) % 4));
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    filteredRooms,
    selectedRowIndex,
    checkInDate,
    nights,
    currentRoom,
    grandTotal,
    notify,
    currentZone,
    filterControlIdx,
    selectedPkgIndex,
    actionButtonIdx
  ]);

  // Handle Proceed to Book
  const handleProceedToBook = () => {
    setActiveModal('NEW_BOOKING');
    notify(`Booking initiated for ${currentRoom.name} (${nights} Nights · Total ₹${grandTotal.toLocaleString('en-IN')})`, 'success');
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col gap-4 text-slate-800 pb-14 font-sans">
      {/* =========================================================================
       * 1. BREADCRUMB & PAGE HEADER
       * ========================================================================= */}
      <div>
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
          <span className="hover:text-slate-800 cursor-pointer">Home</span>
          <span>&gt;</span>
          <span className="hover:text-slate-800 cursor-pointer">Front Desk</span>
          <span>&gt;</span>
          <span className="font-semibold text-slate-900">Availability Search</span>
        </nav>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Room Availability Search
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Find and book the best rooms for your guests
        </p>
      </div>

      {/* =========================================================================
       * 2. SEARCH & FILTER BAR
       * ========================================================================= */}
      <div data-form-container="true" onKeyDown={handleFormKeyDown} className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs space-y-3 overflow-visible py-2">
        {/* Row 1: Inputs & Selects Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-2.5 items-end overflow-visible">
          {/* Check-in Date */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-1 relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Check-in</label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={checkInInputRef}
                type="text"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className={`w-full bg-slate-50/60 border border-slate-300 rounded-lg text-xs py-2 pl-8 pr-2 font-medium text-slate-800 transition-all focus:bg-white focus:outline-none ${
                  currentZone === 0 && filterControlIdx === 0 ? FOCUS_RING_CLASS : ''
                }`}
              />
            </div>
            {currentZone === 0 && filterControlIdx === 0 && <FocusBadge label="CHECK-IN" />}
          </div>

          {/* Check-out Date */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-1 relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Check-out</label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className={`w-full bg-slate-50/60 border border-slate-300 rounded-lg text-xs py-2 pl-8 pr-2 font-medium text-slate-800 transition-all focus:bg-white focus:outline-none ${
                  currentZone === 0 && filterControlIdx === 1 ? FOCUS_RING_CLASS : ''
                }`}
              />
            </div>
            {currentZone === 0 && filterControlIdx === 1 && <FocusBadge label="CHECK-OUT" />}
          </div>

          {/* Nights Counter */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Nights</label>
            <input
              type="number"
              min="1"
              value={nights}
              onChange={(e) => setNights(Math.max(1, parseInt(e.target.value) || 1))}
              className={`w-full bg-slate-50/60 border border-slate-300 rounded-lg text-xs py-2 px-2.5 font-bold text-slate-800 text-center transition-all focus:bg-white focus:outline-none ${
                currentZone === 0 && filterControlIdx === 2 ? FOCUS_RING_CLASS : ''
              }`}
            />
            {currentZone === 0 && filterControlIdx === 2 && <FocusBadge label="NIGHTS" />}
          </div>

          {/* Rooms Counter */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Rooms</label>
            <input
              type="number"
              min="1"
              value={roomCount}
              onChange={(e) => setRoomCount(Math.max(1, parseInt(e.target.value) || 1))}
              className={`w-full bg-slate-50/60 border border-slate-300 rounded-lg text-xs py-2 px-2.5 font-bold text-slate-800 text-center transition-all focus:bg-white focus:outline-none ${
                currentZone === 0 && filterControlIdx === 3 ? FOCUS_RING_CLASS : ''
              }`}
            />
            {currentZone === 0 && filterControlIdx === 3 && <FocusBadge label="ROOMS" />}
          </div>

          {/* Adults */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Adults</label>
            <input
              type="number"
              min="1"
              value={adults}
              onChange={(e) => setAdults(Math.max(1, parseInt(e.target.value) || 1))}
              className={`w-full bg-slate-50/60 border border-slate-300 rounded-lg text-xs py-2 px-2.5 font-bold text-slate-800 text-center transition-all focus:bg-white focus:outline-none ${
                currentZone === 0 && filterControlIdx === 4 ? FOCUS_RING_CLASS : ''
              }`}
            />
            {currentZone === 0 && filterControlIdx === 4 && <FocusBadge label="ADULTS" />}
          </div>

          {/* Children */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Children</label>
            <input
              type="number"
              min="0"
              value={childrenCount}
              onChange={(e) => setChildrenCount(Math.max(0, parseInt(e.target.value) || 0))}
              className={`w-full bg-slate-50/60 border border-slate-300 rounded-lg text-xs py-2 px-2.5 font-bold text-slate-800 text-center transition-all focus:bg-white focus:outline-none ${
                currentZone === 0 && filterControlIdx === 5 ? FOCUS_RING_CLASS : ''
              }`}
            />
            {currentZone === 0 && filterControlIdx === 5 && <FocusBadge label="KIDS" />}
          </div>

          {/* Room Type */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Room Type</label>
            <MoliaanSelect
              value={selectedTypeFilter}
              onChange={(val) => setSelectedTypeFilter(val)}
              options={[
                { value: 'All', label: 'All Types' },
                { value: 'Deluxe', label: 'Deluxe Room' },
                { value: 'Executive', label: 'Executive Room' },
                { value: 'Suite', label: 'Suite Room' },
                { value: 'Family Room', label: 'Family Room' },
                { value: 'Standard', label: 'Standard Room' },
                { value: 'Twin', label: 'Twin Room' },
                { value: 'Accessible Room', label: 'Accessible Room' },
              ]}
              size="sm"
              buttonClassName={currentZone === 0 && filterControlIdx === 6 ? FOCUS_RING_CLASS : ''}
            />
            {currentZone === 0 && filterControlIdx === 6 && <FocusBadge label="TYPE" />}
          </div>

          {/* Rate Plan */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Rate Plan</label>
            <MoliaanSelect
              value={selectedRatePlan}
              onChange={(val) => setSelectedRatePlan(val)}
              options={[
                'Best Available Rate',
                'Bed & Breakfast',
                'Stay 3 Pay 2',
                'Non-Refundable',
              ]}
              size="sm"
              buttonClassName={currentZone === 0 && filterControlIdx === 7 ? FOCUS_RING_CLASS : ''}
            />
            {currentZone === 0 && filterControlIdx === 7 && <FocusBadge label="PLAN" />}
          </div>

          {/* Search Button (F5) */}
          <div className="relative">
            <button
              type="button"
              data-submit-btn="true"
              onClick={() => notify(`Availability matrix refreshed for ${checkInDate}`, 'info')}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 shadow-sm text-xs cursor-pointer transition-all focus:outline-none ${
                currentZone === 0 && filterControlIdx === 8 ? FOCUS_RING_CLASS : ''
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="text-[10px] font-mono font-bold px-1 py-0.5 rounded bg-blue-800 text-blue-100 border border-blue-500">
                F5
              </kbd>
            </button>
            {currentZone === 0 && filterControlIdx === 8 && <FocusBadge label="F5 ↵" />}
          </div>
        </div>

        {/* Row 2: Quick Filter Checkboxes & Reset */}
        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Filters:</span>
            {Object.keys(activePills).map((pill) => {
              const active = activePills[pill];
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => togglePill(pill)}
                  className={`border rounded-lg text-xs px-2.5 py-1 flex items-center gap-1.5 cursor-pointer transition-all ${
                    active
                      ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-2xs'
                      : 'bg-slate-50/80 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] border ${
                    active ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
                  }`}>
                    {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span>{pill}</span>
                </button>
              );
            })}
          </div>

          {/* Reset Action */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold px-3 py-1 rounded-lg text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-blue-600 focus:outline-none"
          >
            <RotateCcw className="w-3 h-3 text-slate-500" />
            <span>Reset</span>
            <kbd className="text-[10px] font-mono font-bold px-1 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
              F6
            </kbd>
          </button>
        </div>
      </div>

      {/* =========================================================================
       * 3. MAIN OPERATIONAL LAYOUT (2-COLUMN GRID)
       * ========================================================================= */}
      <div className="flex flex-col lg:flex-row gap-5 items-start w-full">
        {/* =====================================================================
         * LEFT COLUMN (~75% Width): Available Rooms Table & Offers
         * ===================================================================== */}
        <div className="flex-1 w-full lg:w-[75%] space-y-4">
          {/* Header & View Switcher */}
          <div className="flex items-center justify-between pb-1">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Available Rooms</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {checkInDate} – {checkOutDate} | {nights} Nights
              </p>
            </div>

            {/* View Switcher Pill */}
            <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('card')}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                  viewMode === 'card'
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>Card View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                  viewMode === 'calendar'
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Calendar View</span>
              </button>
            </div>
          </div>

          {/* Rooms Table (List View) */}
          {viewMode === 'list' ? (
            <div className="w-full border border-slate-200/90 rounded-xl overflow-visible bg-white shadow-xs py-1">
              <div className="overflow-x-auto overflow-y-visible">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200">
                      <th className="py-2.5 px-3 w-10 text-center">Select</th>
                      <th className="py-2.5 px-3">Room Type</th>
                      <th className="py-2.5 px-3 text-center">Rooms</th>
                      <th className="py-2.5 px-3 text-center">Max Occ</th>
                      <th className="py-2.5 px-3">Bed Type</th>
                      <th className="py-2.5 px-3">Amenities</th>
                      <th className="py-2.5 px-3 text-right">Rate / Night</th>
                      <th className="py-2.5 px-3 text-right">Total ({nights}N)</th>
                      <th className="py-2.5 px-3 text-center">Availability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 overflow-visible">
                    {filteredRooms.map((room, index) => {
                      const isSelected = index === selectedRowIndex;
                      const roomTotal = room.rate * nights;

                      return (
                        <tr
                          key={room.id}
                          ref={(el) => {
                            rowRefs.current[room.id] = el;
                          }}
                          tabIndex={0}
                          onFocus={() => {
                            setCurrentZone(1);
                            setSelectedRowIndex(index);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedRowIndex(index);
                            }
                          }}
                          onClick={() => {
                            setCurrentZone(1);
                            setSelectedRowIndex(index);
                          }}
                          className={`cursor-pointer transition-all relative select-none ${
                            isSelected && currentZone === 1
                              ? `bg-blue-50/80 border-l-4 border-l-blue-600 ${FOCUS_RING_CLASS}`
                              : isSelected
                              ? 'bg-blue-50/70 border-l-4 border-l-blue-600 font-medium'
                              : 'hover:bg-slate-50/80 border-l-4 border-l-transparent'
                          }`}
                        >
                          {/* Radio Selection */}
                          <td className="py-3 px-3 text-center relative">
                            <input
                              type="radio"
                              name="selectedRoomRadio"
                              checked={isSelected}
                              onChange={() => {
                                setCurrentZone(1);
                                setSelectedRowIndex(index);
                              }}
                              className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                            />
                            {isSelected && currentZone === 1 && <FocusBadge label="ENTER ↵" />}
                          </td>

                          {/* Room Type */}
                          <td className="py-3 px-3">
                            <div className="font-bold text-slate-900 text-sm">{room.name}</div>
                            <div className="text-[11px] text-slate-500">{room.subtitle}</div>
                          </td>

                          {/* Room Count */}
                          <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                            {room.count}
                          </td>

                          {/* Max Occupancy */}
                          <td className="py-3 px-3 text-center">
                            <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                              {room.maxOccupancy}
                            </span>
                          </td>

                          {/* Bed Type */}
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center gap-1.5 text-slate-700">
                              <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-medium">{room.bedType}</span>
                            </span>
                          </td>

                          {/* Amenities */}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2 text-slate-500">
                              {room.amenities.map((amenity) => {
                                const AmenityIcon = amenity.icon;
                                return (
                                  <span key={amenity.id} title={amenity.name} className="hover:text-blue-600">
                                    <AmenityIcon className="w-4 h-4" />
                                  </span>
                                );
                              })}
                            </div>
                          </td>

                          {/* Rate per Night */}
                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 text-sm">
                            ₹{room.rate.toLocaleString('en-IN')}
                          </td>

                          {/* Total for Nights */}
                          <td className="py-3 px-3 text-right font-mono font-black text-blue-700 text-sm">
                            ₹{roomTotal.toLocaleString('en-IN')}
                          </td>

                          {/* Availability Badge */}
                          <td className="py-3 px-3 text-center">
                            <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold text-xs px-2.5 py-0.5 rounded-full whitespace-nowrap">
                              {room.badgeText}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : viewMode === 'card' ? (
            /* Card View Alternative */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 overflow-visible py-1">
              {filteredRooms.map((room, index) => {
                const isSelected = index === selectedRowIndex;
                return (
                  <div
                    key={room.id}
                    ref={(el) => {
                      rowRefs.current[room.id] = el;
                    }}
                    tabIndex={0}
                    onFocus={() => {
                      setCurrentZone(1);
                      setSelectedRowIndex(index);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRowIndex(index);
                      }
                    }}
                    onClick={() => {
                      setCurrentZone(1);
                      setSelectedRowIndex(index);
                    }}
                    className={`bg-white border rounded-xl p-3.5 cursor-pointer transition-all flex flex-col justify-between relative ${
                      isSelected && currentZone === 1
                        ? FOCUS_RING_CLASS
                        : isSelected
                        ? 'border-2 border-blue-600 shadow-md ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {isSelected && currentZone === 1 && <FocusBadge label="ENTER ↵" />}
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-slate-900 text-sm">{room.name}</span>
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold text-[10px] px-2 py-0.5 rounded-full">
                          {room.badgeText}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">{room.subtitle}</p>
                      <div className="text-xs text-slate-600 space-y-1 mb-3">
                        <div>Bed: <span className="font-semibold text-slate-800">{room.bedType}</span></div>
                        <div>Max Occ: <span className="font-semibold text-slate-800">{room.maxOccupancy} Guests</span></div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">Rate / Night</span>
                      <span className="font-mono font-black text-slate-900 text-base">₹{room.rate.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Calendar View */
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <CalendarDays className="w-10 h-10 text-blue-600 mx-auto" />
              <h4 className="text-sm font-bold text-slate-900">Tape Chart View</h4>
              <p className="text-xs text-slate-500">Real-time room blocks across October 2026</p>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="mt-2 bg-blue-600 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg"
              >
                Back to List View
              </button>
            </div>
          )}

          {/* ===================================================================
           * C. SPECIAL OFFERS & PACKAGES
           * =================================================================== */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mt-4 mb-2 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-blue-600" />
              <span>Special Offers & Packages</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 overflow-visible py-1">
              {SPECIAL_PACKAGES.map((pkg, pIdx) => {
                const isSelected = pkg.id === selectedPackageId;
                const isFocused = currentZone === 2 && selectedPkgIndex === pIdx;
                return (
                  <div
                    key={pkg.id}
                    tabIndex={0}
                    onFocus={() => {
                      setCurrentZone(2);
                      setSelectedPkgIndex(pIdx);
                      setSelectedPackageId(pkg.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedPkgIndex(pIdx);
                        setSelectedPackageId(pkg.id);
                      }
                    }}
                    onClick={() => {
                      setCurrentZone(2);
                      setSelectedPkgIndex(pIdx);
                      setSelectedPackageId(pkg.id);
                    }}
                    className={`rounded-xl p-3 bg-white cursor-pointer transition-all select-none flex flex-col justify-between relative ${
                      isFocused
                        ? `${FOCUS_RING_CLASS} bg-blue-50/40`
                        : isSelected
                        ? 'border-2 border-blue-600 bg-blue-50/30 shadow-xs'
                        : 'border border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {isFocused && <FocusBadge label="PACKAGE" />}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900 text-xs">{pkg.title}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-tight">{pkg.desc}</p>
                    </div>
                    {pkg.extra && (
                      <span className="mt-2 text-[10px] font-mono font-bold text-blue-700 bg-blue-100/60 px-1.5 py-0.5 rounded self-start">
                        {pkg.extra}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* =====================================================================
         * RIGHT COLUMN (~25% Width): Sticky Booking Summary Panel
         * ===================================================================== */}
        <aside className="w-full lg:w-[25%] lg:sticky lg:top-4 space-y-4 flex-shrink-0">
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm space-y-3.5 overflow-visible">
            <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
              Your Selection
            </h3>

            {/* Room Preview */}
            <div className="space-y-2">
              <img
                src={currentRoom.image}
                alt={currentRoom.name}
                className="w-full h-32 rounded-lg object-cover border border-slate-200"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <div className="flex items-baseline justify-between">
                <span className="text-base font-bold text-slate-900">{currentRoom.name}</span>
                <span className="text-xs font-semibold text-slate-600">
                  ₹{discountedRate.toLocaleString('en-IN')} / night
                </span>
              </div>
            </div>

            {/* Reservation Details Breakdown */}
            <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Check-in:</span>
                <span className="font-semibold text-slate-900">{checkInDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-out:</span>
                <span className="font-semibold text-slate-900">{checkOutDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration:</span>
                <span className="font-bold text-slate-900">{nights} Nights</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rooms & Guests:</span>
                <span className="font-semibold text-slate-900">
                  {roomCount} Room, {adults} Adults{childrenCount > 0 ? `, ${childrenCount} Kids` : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Package:</span>
                <span className="font-semibold text-blue-700">{selectedPackage.title}</span>
              </div>
            </div>

            {/* Price Summary Divider */}
            <div className="space-y-1.5 text-xs pt-1">
              <div className="flex justify-between text-slate-600">
                <span>Room Rate ({nights} Nights):</span>
                <span className="font-mono font-semibold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes & Charges (12%):</span>
                <span className="font-mono font-semibold text-slate-900">₹{taxes.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-bold text-slate-900">Total Amount:</span>
                <span className="text-xl font-black text-blue-600 font-mono">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2 overflow-visible py-1">
              {/* Primary: Proceed to Book */}
              <div className="relative">
                <button
                  type="button"
                  onClick={handleProceedToBook}
                  onFocus={() => { setCurrentZone(3); setActionButtonIdx(0); }}
                  className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl w-full flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all text-sm focus:outline-none ${
                    currentZone === 3 && actionButtonIdx === 0 ? FOCUS_RING_CLASS : ''
                  }`}
                >
                  <span>Proceed to Book</span>
                  <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-800 text-blue-100 border border-blue-500">
                    Enter ↵
                  </kbd>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
                {currentZone === 3 && actionButtonIdx === 0 && <FocusBadge label="ENTER ↵" />}
              </div>

              {/* Secondary: Group Booking */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('NEW_BOOKING');
                    notify('Group booking allocation initiated (Ctrl + G)', 'info');
                  }}
                  onFocus={() => { setCurrentZone(3); setActionButtonIdx(1); }}
                  className={`border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold py-2 px-3 rounded-lg w-full text-xs flex items-center justify-center gap-2 cursor-pointer transition-all focus:outline-none ${
                    currentZone === 3 && actionButtonIdx === 1 ? FOCUS_RING_CLASS : ''
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  <span>Add to Group Booking</span>
                  <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600">
                    Ctrl + G
                  </kbd>
                </button>
                {currentZone === 3 && actionButtonIdx === 1 && <FocusBadge label="ENTER ↵" />}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default RoomAvailabilityModule;
