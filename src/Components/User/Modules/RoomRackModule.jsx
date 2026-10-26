import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  BedDouble,
  Sparkles,
  Wrench,
  Ban,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Search,
  Plus,
  LogIn,
  SlidersHorizontal,
  Calendar as CalendarIcon,
  List,
  Grid3X3,
  Printer,
  Users,
  ArrowRightLeft,
  ShieldAlert,
  CheckCircle2,
  X,
  User,
  Clock,
  CreditCard,
  RefreshCw,
  Layers,
  Wifi,
  Wind,
  Tv,
  Tag,
  UserPlus,
  ShieldCheck,
  Check,
  Phone
} from 'lucide-react';

import { FOCUS_RING_CLASS, FocusBadge } from '../../../Utils/focusTokens';
import { useSpatialNavigation } from '../../../Hooks/useSpatialNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';


// Saturated, High-Contrast Status Tokens (Deep Contrast, Instant Recognition)
const STATUS_CONFIG = {
  Available: {
    container: 'bg-[#dcfce7] border-2 border-[#86efac] hover:border-[#4ade80]',
    textAndIcon: 'text-[#15803d]',
    roomNumber: 'text-slate-950 font-black',
    statusTag: 'text-xs font-bold text-[#166534]',
    label: 'Available',
    dot: 'bg-[#15803d]',
    icon: BedDouble
  },
  Occupied: {
    container: 'bg-[#fee2e2] border-2 border-[#fca5a5] hover:border-[#f87171]',
    textAndIcon: 'text-[#b91c1c]',
    roomNumber: 'text-slate-950 font-black',
    statusTag: 'text-xs font-bold text-[#991b1b] truncate',
    label: 'Occupied',
    dot: 'bg-[#b91c1c]',
    icon: BedDouble
  },
  Reserved: {
    container: 'bg-[#ede9fe] border-2 border-[#c4b5fd] hover:border-[#a78bfa]',
    textAndIcon: 'text-[#6d28d9]',
    roomNumber: 'text-slate-950 font-black',
    statusTag: 'text-xs font-bold text-[#5b21b6] truncate',
    label: 'Reserved',
    dot: 'bg-[#6d28d9]',
    icon: BedDouble
  },
  Dirty: {
    container: 'bg-[#fef3c7] border-2 border-[#fcd34d] hover:border-[#fbbf24]',
    textAndIcon: 'text-[#b45309]',
    roomNumber: 'text-slate-950 font-black',
    statusTag: 'text-xs font-bold text-[#b45309]',
    label: 'Dirty',
    dot: 'bg-[#b45309]',
    icon: Sparkles
  },
  Maintenance: {
    container: 'bg-[#ccfbf1] border-2 border-[#5eead4] hover:border-[#2dd4bf]',
    textAndIcon: 'text-[#0f766e]',
    roomNumber: 'text-slate-950 font-black',
    statusTag: 'text-xs font-bold text-[#0f766e]',
    label: 'Maintenance',
    dot: 'bg-[#0f766e]',
    icon: Wrench
  },
  'Out of Order': {
    container: 'bg-[#e2e8f0] border-2 border-[#94a3b8] hover:border-[#64748b]',
    textAndIcon: 'text-slate-600',
    roomNumber: 'text-slate-950 font-black',
    statusTag: 'text-xs font-bold text-slate-600',
    label: 'Out of Order',
    dot: 'bg-slate-600',
    icon: Ban
  }
};

// ID Proof and Surcharge Billing Options for Extra Guests
const ID_PROOF_OPTIONS = [
  { value: 'Aadhaar Card', label: 'Aadhaar Card (UIDAI)' },
  { value: 'Passport', label: 'Passport (International)' },
  { value: 'Driving License', label: 'Driving License (DL)' },
  { value: 'Voter ID', label: 'Voter ID (Election Commission)' },
  { value: 'PAN Card', label: 'PAN / National ID Card' }
];

const BILLING_TYPE_OPTIONS = [
  { value: 'PER_NIGHT', label: 'Per Night (Recurring)' },
  { value: 'ONE_TIME_FLAT', label: 'One-Time Flat Surcharge' }
];

// 60 Rooms Mock Data across 4 Floors (15 Rooms per Floor)
const INITIAL_ROOMS = [
  // Ground Floor (Floor 1: Rooms 101 - 115)
  { id: '101', floor: 'Ground Floor', type: 'Deluxe King', status: 'Available', rate: 3200, bed: '1 King Bed' },
  { id: '102', floor: 'Ground Floor', type: 'Deluxe King', status: 'Occupied', guest: 'Amit Verma', phone: '+91 98201 22340', checkIn: '16 Oct, 02:00 PM', checkOut: '18 Oct, 11:00 AM', rate: 3200, folio: 6400, paid: 6400, balance: 0, channel: 'Direct Walk-in', guestCount: 2 },
  { id: '103', floor: 'Ground Floor', type: 'Standard Twin', status: 'Available', rate: 2800, bed: '2 Single Beds' },
  { id: '104', floor: 'Ground Floor', type: 'Executive Suite', status: 'Reserved', guest: 'Vikramaditya Roy', phone: '+91 98231 44510', checkIn: '17 Oct, 12:30 PM', checkOut: '19 Oct, 11:00 AM', rate: 5500, folio: 11000, paid: 11000, balance: 0, channel: 'MakeMyTrip' },
  { id: '105', floor: 'Ground Floor', type: 'Deluxe King', status: 'Available', rate: 3200, bed: '1 King Bed' },
  { id: '106', floor: 'Ground Floor', type: 'Standard Twin', status: 'Dirty', rate: 2800, bed: '2 Single Beds', notes: 'Checkout done. Turndown & linen change required.' },
  { id: '107', floor: 'Ground Floor', type: 'Deluxe King', status: 'Maintenance', rate: 3200, bed: '1 King Bed', notes: 'HVAC Air Conditioner cooling coil servicing.' },
  { id: '108', floor: 'Ground Floor', type: 'Executive Suite', status: 'Available', rate: 5500, bed: '1 King + Living Area' },
  { id: '109', floor: 'Ground Floor', type: 'Deluxe King', status: 'Available', rate: 3200, bed: '1 King Bed' },
  { id: '110', floor: 'Ground Floor', type: 'Standard Twin', status: 'Available', rate: 2800, bed: '2 Single Beds' },
  { id: '111', floor: 'Ground Floor', type: 'Deluxe King', status: 'Available', rate: 3200, bed: '1 King Bed' },
  { id: '112', floor: 'Ground Floor', type: 'Standard Twin', status: 'Reserved', guest: 'Kavita Chawla', phone: '+91 97110 56214', checkIn: '17 Oct, 03:15 PM', checkOut: '18 Oct, 11:00 AM', rate: 2800, folio: 2800, paid: 2800, balance: 0, channel: 'Agoda' },
  { id: '113', floor: 'Ground Floor', type: 'Executive Suite', status: 'Available', rate: 5500, bed: '1 King + Living Area' },
  { id: '114', floor: 'Ground Floor', type: 'Deluxe King', status: 'Available', rate: 3200, bed: '1 King Bed' },
  { id: '115', floor: 'Ground Floor', type: 'Standard Twin', status: 'Available', rate: 2800, bed: '2 Single Beds' },

  // First Floor (Floor 2: Rooms 201 - 215)
  { id: '201', floor: 'First Floor', type: 'Deluxe King', status: 'Available', rate: 3500, bed: '1 King Bed' },
  { id: '202', floor: 'First Floor', type: 'Executive Club', status: 'Occupied', guest: 'Rohan Mehra', phone: '+91 91672 90123', checkIn: '15 Oct, 04:00 PM', checkOut: '19 Oct, 11:00 AM', rate: 4500, folio: 18000, paid: 0, balance: 18000, channel: 'Corporate (TCS)' },
  { id: '203', floor: 'First Floor', type: 'Standard Twin', status: 'Available', rate: 3000, bed: '2 Single Beds' },
  { id: '204', floor: 'First Floor', type: 'Deluxe King', status: 'Available', rate: 3500, bed: '1 King Bed' },
  { id: '205', floor: 'First Floor', type: 'Executive Suite', status: 'Reserved', guest: 'Neha Singh', phone: '+91 98199 43210', checkIn: '17 Oct, 01:00 PM', checkOut: '19 Oct, 11:00 AM', rate: 5800, folio: 11600, paid: 5000, balance: 6600, channel: 'Direct Call' },
  { id: '206', floor: 'First Floor', type: 'Deluxe King', status: 'Available', rate: 3500, bed: '1 King Bed' },
  { id: '207', floor: 'First Floor', type: 'Deluxe Twin', status: 'Available', rate: 3200, bed: '2 Single Beds' },
  { id: '208', floor: 'First Floor', type: 'Deluxe King', status: 'Occupied', guest: 'Dr. Sunita Deshmukh', phone: '+91 94220 88712', checkIn: '16 Oct, 01:00 PM', checkOut: '17 Oct, 11:00 AM', rate: 3500, folio: 3500, paid: 0, balance: 3500, channel: 'Direct Call' },
  { id: '209', floor: 'First Floor', type: 'Standard Twin', status: 'Available', rate: 3000, bed: '2 Single Beds' },
  { id: '210', floor: 'First Floor', type: 'Deluxe King', status: 'Available', rate: 3500, bed: '1 King Bed' },
  { id: '211', floor: 'First Floor', type: 'Executive Club', status: 'Available', rate: 4500, bed: '1 King Bed' },
  { id: '212', floor: 'First Floor', type: 'Standard Twin', status: 'Available', rate: 3000, bed: '2 Single Beds' },
  { id: '213', floor: 'First Floor', type: 'Deluxe King', status: 'Available', rate: 3500, bed: '1 King Bed' },
  { id: '214', floor: 'First Floor', type: 'Executive Suite', status: 'Available', rate: 5800, bed: '1 King + Balcony' },
  { id: '215', floor: 'First Floor', type: 'Standard Twin', status: 'Available', rate: 3000, bed: '2 Single Beds' },

  // Second Floor (Floor 3: Rooms 301 - 315)
  { id: '301', floor: 'Second Floor', type: 'Deluxe King', status: 'Available', rate: 3800, bed: '1 King Bed' },
  { id: '302', floor: 'Second Floor', type: 'Standard Twin', status: 'Available', rate: 3200, bed: '2 Single Beds' },
  { id: '303', floor: 'Second Floor', type: 'Super Deluxe', status: 'Occupied', guest: 'Siddharth Jain', phone: '+91 99203 88124', checkIn: '14 Oct, 03:00 PM', checkOut: '18 Oct, 11:00 AM', rate: 4200, folio: 16800, paid: 16800, balance: 0, channel: 'Booking.com' },
  { id: '304', floor: 'Second Floor', type: 'Deluxe King', status: 'Available', rate: 3800, bed: '1 King Bed' },
  { id: '305', floor: 'Second Floor', type: 'Family Suite', status: 'Reserved', guest: 'Amitabh Sen', phone: '+91 98912 33451', checkIn: '17 Oct, 02:00 PM', checkOut: '20 Oct, 11:00 AM', rate: 6500, folio: 19500, paid: 4000, balance: 15500, channel: 'Booking.com' },
  { id: '306', floor: 'Second Floor', type: 'Executive Suite', status: 'Reserved', guest: 'Pooja Hegde', phone: '+91 98331 77650', checkIn: '17 Oct, 05:00 PM', checkOut: '19 Oct, 11:00 AM', rate: 6000, folio: 12000, paid: 12000, balance: 0, channel: 'MakeMyTrip' },
  { id: '307', floor: 'Second Floor', type: 'Deluxe King', status: 'Available', rate: 3800, bed: '1 King Bed' },
  { id: '308', floor: 'Second Floor', type: 'Deluxe King', status: 'Occupied', guest: 'Karan Johar', phone: '+91 98210 11223', checkIn: '16 Oct, 06:00 PM', checkOut: '18 Oct, 11:00 AM', rate: 3800, folio: 7600, paid: 7600, balance: 0, channel: 'Direct Walk-in' },
  { id: '309', floor: 'Second Floor', type: 'Standard Twin', status: 'Available', rate: 3200, bed: '2 Single Beds' },
  { id: '310', floor: 'Second Floor', type: 'Presidential Suite', status: 'Occupied', guest: 'Meera Singhania', phone: '+91 98111 23456', checkIn: '16 Oct, 12:00 PM', checkOut: '17 Oct, 12:00 PM', rate: 9800, folio: 9800, paid: 9800, balance: 0, channel: 'VIP Desk' },
  { id: '311', floor: 'Second Floor', type: 'Super Deluxe', status: 'Available', rate: 4200, bed: '1 King Bed' },
  { id: '312', floor: 'Second Floor', type: 'Deluxe King', status: 'Available', rate: 3800, bed: '1 King Bed' },
  { id: '313', floor: 'Second Floor', type: 'Standard Twin', status: 'Available', rate: 3200, bed: '2 Single Beds' },
  { id: '314', floor: 'Second Floor', type: 'Deluxe King', status: 'Available', rate: 3800, bed: '1 King Bed' },
  { id: '315', floor: 'Second Floor', type: 'Family Suite', status: 'Reserved', guest: 'Rakesh Sharma', phone: '+91 94140 55432', checkIn: '17 Oct, 04:30 PM', checkOut: '19 Oct, 11:00 AM', rate: 6500, folio: 13000, paid: 13000, balance: 0, channel: 'MakeMyTrip' },

  // Third Floor (Floor 4: Rooms 401 - 415)
  { id: '401', floor: 'Third Floor', type: 'Deluxe King', status: 'Available', rate: 4000, bed: '1 King Bed' },
  { id: '402', floor: 'Third Floor', type: 'Standard Twin', status: 'Available', rate: 3500, bed: '2 Single Beds' },
  { id: '403', floor: 'Third Floor', type: 'Executive Suite', status: 'Available', rate: 6200, bed: '1 King + City View' },
  { id: '404', floor: 'Third Floor', type: 'Presidential Suite', status: 'Occupied', guest: 'Gaurav Kapoor', phone: '+91 98765 43210', checkIn: '15 Oct, 01:00 PM', checkOut: '18 Oct, 11:00 AM', rate: 8500, folio: 25500, paid: 25500, balance: 0, channel: 'Direct Corporate' },
  { id: '405', floor: 'Third Floor', type: 'Super Deluxe', status: 'Reserved', guest: 'Ananya Panday', phone: '+91 98200 99887', checkIn: '17 Oct, 03:00 PM', checkOut: '19 Oct, 11:00 AM', rate: 4500, folio: 9000, paid: 9000, balance: 0, channel: 'Agoda' },
  { id: '406', floor: 'Third Floor', type: 'Presidential Suite', status: 'Out of Order', rate: 8500, bed: 'Master Suite', notes: 'Bathroom plumbing overhaul & tile replacement.' },
  { id: '407', floor: 'Third Floor', type: 'Deluxe King', status: 'Available', rate: 4000, bed: '1 King Bed' },
  { id: '408', floor: 'Third Floor', type: 'Super Deluxe', status: 'Occupied', guest: 'Kabir Thapar', phone: '+91 99300 44556', checkIn: '16 Oct, 05:00 PM', checkOut: '19 Oct, 11:00 AM', rate: 4500, folio: 13500, paid: 5000, balance: 8500, channel: 'Booking.com' },
  { id: '409', floor: 'Third Floor', type: 'Standard Twin', status: 'Available', rate: 3500, bed: '2 Single Beds' },
  { id: '410', floor: 'Third Floor', type: 'Deluxe King', status: 'Available', rate: 4000, bed: '1 King Bed' },
  { id: '411', floor: 'Third Floor', type: 'Super Deluxe', status: 'Available', rate: 4500, bed: '1 King Bed' },
  { id: '412', floor: 'Third Floor', type: 'Standard Twin', status: 'Available', rate: 3500, bed: '2 Single Beds' },
  { id: '413', floor: 'Third Floor', type: 'Deluxe King', status: 'Available', rate: 4000, bed: '1 King Bed' },
  { id: '414', floor: 'Third Floor', type: 'Executive Suite', status: 'Available', rate: 6200, bed: '1 King + Balcony' },
  { id: '415', floor: 'Third Floor', type: 'Reserved', guest: 'Rajeev Khandelwal', status: 'Reserved', phone: '+91 98222 33110', checkIn: '17 Oct, 06:00 PM', checkOut: '18 Oct, 11:00 AM', rate: 6200, folio: 6200, paid: 6200, balance: 0, channel: 'MakeMyTrip' }
];

export const RoomRackModule = () => {
  const navigate = useNavigate();
  const {
    activeModal: contextActiveModal,
    setActiveModal: contextSetActiveModal,
    notify = () => {},
    rooms: sharedRooms,
    setRooms: setSharedRooms,
    updateRoomStatus,
    postRoomCharge
  } = useHotelContext() || {};
  const [localActiveModal, setLocalActiveModal] = useState(null);
  const activeModal = contextActiveModal !== undefined ? contextActiveModal : localActiveModal;
  const setActiveModal = contextSetActiveModal || setLocalActiveModal;

  // Rooms Data State (Synchronized via HotelContext)
  const [localRooms, setLocalRooms] = useState(INITIAL_ROOMS);
  const rooms = sharedRooms || localRooms;
  const setRooms = setSharedRooms || setLocalRooms;

  // Filters State
  const [selectedFloor, setSelectedFloor] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('rack'); // 'rack' | 'list' | 'calendar'

  // Accordion Floors Collapse/Expand state
  const [collapsedFloors, setCollapsedFloors] = useState({});

  // Multi-Zone Keyboard Focus Manager
  // Zone 0: Header Actions, Zone 1: Filter Controls, Zone 2: Room Grid (default), Zone 3: Sidebar Quick Actions
  const [currentZone, setCurrentZone] = useState(2);
  const [topActionIdx, setTopActionIdx] = useState(0);
  const [filterIdx, setFilterIdx] = useState(0);
  const [sidebarActionIdx, setSidebarActionIdx] = useState(0);

  // Active keyboard cursor index across all filtered visible rooms
  const [focusedRoomIndex, setFocusedRoomIndex] = useState(0);

  // Operational Room Detail Drawer
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [activeDrawer, setActiveDrawer] = useState(null);

  // Quick Action visual keypress feedback indicator
  const [activeShortcutFeedback, setActiveShortcutFeedback] = useState(null);

  // Interactive Calendar: 17 Oct 2026 active date
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(17);

  // Search input and room element refs
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const roomCardRefs = useRef({});
  const drawerRef = useRef(null);
  const drawerCloseBtnRef = useRef(null);
  const primaryDrawerBtnRef = useRef(null);
  const previousActiveElementRef = useRef(null);

  // Extra Guest & Rollaway Bed Workflow State
  const [isExtraGuestModalOpen, setIsExtraGuestModalOpen] = useState(false);
  const [extraGuestForm, setExtraGuestForm] = useState({
    guestName: '',
    contactPhone: '',
    idProofType: 'Aadhaar Card',
    idNumber: '',
    requireExtraRollawayBed: true,
    extraGuestRatePerNight: 500,
    extraBedRollawayCharge: 300,
    billingType: 'PER_NIGHT',
    stayNightsRemaining: 2,
    remarks: '',
    autoDispatchHousekeeping: true
  });

  // Calculate live dynamic surcharge preview
  const calculatedTotalSurcharge = useMemo(() => {
    const guestRate = Number(extraGuestForm.extraGuestRatePerNight) || 0;
    const bedRate = extraGuestForm.requireExtraRollawayBed ? (Number(extraGuestForm.extraBedRollawayCharge) || 0) : 0;
    const nights = Number(extraGuestForm.stayNightsRemaining) || 1;

    if (extraGuestForm.billingType === 'PER_NIGHT') {
      return (guestRate + bedRate) * nights;
    }
    return guestRate + bedRate;
  }, [
    extraGuestForm.extraGuestRatePerNight,
    extraGuestForm.extraBedRollawayCharge,
    extraGuestForm.requireExtraRollawayBed,
    extraGuestForm.stayNightsRemaining,
    extraGuestForm.billingType
  ]);

  // Open modal with pre-filled defaults
  const handleOpenExtraGuestModal = () => {
    if (!selectedRoom) return;
    setExtraGuestForm({
      guestName: '',
      contactPhone: '',
      idProofType: 'Aadhaar Card',
      idNumber: '',
      requireExtraRollawayBed: true,
      extraGuestRatePerNight: 500,
      extraBedRollawayCharge: 300,
      billingType: 'PER_NIGHT',
      stayNightsRemaining: 2,
      remarks: '',
      autoDispatchHousekeeping: true
    });
    setIsExtraGuestModalOpen(true);
  };

  // Submit and save extra guest & bed surcharge
  const handleSaveExtraGuest = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (!selectedRoom) return;

    if (!extraGuestForm.guestName.trim()) {
      notify('Please enter the extra guest\'s full name.', 'warning');
      return;
    }

    const guestRate = Number(extraGuestForm.extraGuestRatePerNight) || 0;
    const bedRate = extraGuestForm.requireExtraRollawayBed ? (Number(extraGuestForm.extraBedRollawayCharge) || 0) : 0;
    const nights = Number(extraGuestForm.stayNightsRemaining) || 1;
    const totalSurcharge = extraGuestForm.billingType === 'PER_NIGHT'
      ? (guestRate + bedRate) * nights
      : (guestRate + bedRate);

    const newExtraGuest = {
      id: `EG-${Date.now().toString().slice(-4)}`,
      name: extraGuestForm.guestName.trim(),
      phone: extraGuestForm.contactPhone.trim() || 'N/A',
      idProofType: extraGuestForm.idProofType,
      idNumber: extraGuestForm.idNumber.trim() || 'Pending verification',
      hasBed: extraGuestForm.requireExtraRollawayBed,
      ratePerNight: guestRate,
      bedCharge: bedRate,
      billingType: extraGuestForm.billingType,
      stayNightsRemaining: nights,
      totalSurcharge,
      remarks: extraGuestForm.remarks.trim(),
      autoHousekeeping: extraGuestForm.autoDispatchHousekeeping,
      addedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const hkDispatchNote = extraGuestForm.autoDispatchHousekeeping
      ? `HK DISPATCH: Deliver ${extraGuestForm.requireExtraRollawayBed ? '1x Rollaway Bed & fresh bedding' : 'extra linen set'} for ${extraGuestForm.guestName.trim()}`
      : '';

    const updatedNotes = hkDispatchNote
      ? (selectedRoom.notes ? `${selectedRoom.notes} | ${hkDispatchNote}` : hkDispatchNote)
      : selectedRoom.notes;

    const currentGuestCount = selectedRoom.guestCount || 2;
    const updatedRoom = {
      ...selectedRoom,
      guestCount: currentGuestCount + 1,
      hasExtraBed: selectedRoom.hasExtraBed || extraGuestForm.requireExtraRollawayBed,
      extraGuests: [...(selectedRoom.extraGuests || []), newExtraGuest],
      folio: (Number(selectedRoom.folio) || 0) + totalSurcharge,
      balance: (Number(selectedRoom.balance) || 0) + totalSurcharge,
      notes: updatedNotes
    };

    // Update in Context and Local state
    if (updateRoomStatus) {
      updateRoomStatus(selectedRoom.id, selectedRoom.status, {
        guestCount: updatedRoom.guestCount,
        hasExtraBed: updatedRoom.hasExtraBed,
        extraGuests: updatedRoom.extraGuests,
        folio: updatedRoom.folio,
        balance: updatedRoom.balance,
        notes: updatedNotes
      });
    }

    if (postRoomCharge) {
      const chargeItems = [
        {
          name: `Extra Guest Surcharge (${extraGuestForm.guestName.trim()})`,
          qty: extraGuestForm.billingType === 'PER_NIGHT' ? nights : 1,
          price: guestRate * (extraGuestForm.billingType === 'PER_NIGHT' ? nights : 1)
        }
      ];
      if (extraGuestForm.requireExtraRollawayBed && bedRate > 0) {
        chargeItems.push({
          name: `Extra Rollaway Bed Charge`,
          qty: extraGuestForm.billingType === 'PER_NIGHT' ? nights : 1,
          price: bedRate * (extraGuestForm.billingType === 'PER_NIGHT' ? nights : 1)
        });
      }
      postRoomCharge(
        selectedRoom.id,
        totalSurcharge,
        `EXG-${selectedRoom.id}-${Date.now().toString().slice(-4)}`,
        chargeItems,
        selectedRoom.guest || extraGuestForm.guestName.trim()
      );
    }

    setRooms((prev) => prev.map((r) => (r.id === selectedRoom.id ? updatedRoom : r)));
    setSelectedRoom(updatedRoom);
    setIsExtraGuestModalOpen(false);

    notify(
      `Extra guest "${extraGuestForm.guestName.trim()}" added to Room ${selectedRoom.id}! +₹${totalSurcharge.toLocaleString('en-IN')} added to Folio.${extraGuestForm.autoDispatchHousekeeping ? ' Housekeeping dispatched.' : ''}`,
      'success'
    );
  };

  // Direct Navigation & Desk Actions
  const handleNewBooking = () => {
    navigate('/new-reservation');
  };

  const handleCheckIn = () => {
    navigate('/front-desk');
  };

  // Instant Status Switcher Handler for Quick Room Inspector Drawer
  const handleStatusChangeInDrawer = (newStatus) => {
    if (!selectedRoom) return;
    if (updateRoomStatus) {
      updateRoomStatus(selectedRoom.id, newStatus);
    }
    setRooms((prev) =>
      prev.map((r) => (r.id === selectedRoom.id ? { ...r, status: newStatus } : r))
    );
    setSelectedRoom((prev) => ({ ...prev, status: newStatus }));
    notify(`Room ${selectedRoom.id} status changed to ${newStatus}`, 'success');
  };

  // Spatial Navigation Hook for DOM-driven Arrow Key navigation across interactive controls
  useSpatialNavigation(containerRef, !activeModal && !selectedRoom && !activeDrawer && !isExtraGuestModalOpen);

  // Auto-Focus Primary Button on Drawer Open
  useEffect(() => {
    if (selectedRoom) {
      setTimeout(() => {
        primaryDrawerBtnRef.current?.focus();
      }, 50);
    }
  }, [selectedRoom]);

  // Direct Escape key handling and focus management when Room Details drawer or Extra Guest Modal is open
  useEffect(() => {
    if (!selectedRoom && !activeDrawer && !isExtraGuestModalOpen) return;

    previousActiveElementRef.current = document.activeElement;

    const handleKeyDown = (e) => {
      // Direct Escape key handling (capturing phase)
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (isExtraGuestModalOpen) {
          setIsExtraGuestModalOpen(false);
          return;
        }
        setSelectedRoom(null);
        if (setActiveDrawer) setActiveDrawer(null);
        return;
      }

      // If modal is open, avoid executing drawer shortcuts
      if (isExtraGuestModalOpen) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          handleSaveExtraGuest();
        }
        return;
      }

      // Drawer quick operational hotkeys
      if (e.key === 'F4') {
        e.preventDefault();
        e.stopPropagation();
        handleRoomAction('CHECK_IN', selectedRoom);
        return;
      }
      if (e.key === 'F2') {
        e.preventDefault();
        e.stopPropagation();
        handleRoomAction('NEW_BOOKING', selectedRoom);
        return;
      }
      if (e.key === 'F8') {
        e.preventDefault();
        e.stopPropagation();
        handleRoomAction('BILLING', selectedRoom);
        return;
      }

      // Focus trap inside drawer on Tab / Shift + Tab
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const firstElement = focusables[0];
        const lastElement = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === 'function') {
        previousActiveElementRef.current.focus();
      }
    };
  }, [selectedRoom, activeDrawer, isExtraGuestModalOpen, extraGuestForm]);

  // Toggle Accordion floor
  const toggleFloor = (floorName) => {
    setCollapsedFloors((prev) => ({
      ...prev,
      [floorName]: !prev[floorName]
    }));
  };

  // Filtered rooms list
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (selectedFloor !== 'All' && r.floor !== selectedFloor) return false;
      if (selectedType !== 'All' && r.type !== selectedType) return false;
      if (selectedStatus !== 'All' && r.status !== selectedStatus) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchId = r.id.toLowerCase().includes(query);
        const matchGuest = r.guest ? r.guest.toLowerCase().includes(query) : false;
        const matchType = r.type.toLowerCase().includes(query);
        if (!matchId && !matchGuest && !matchType) return false;
      }
      return true;
    });
  }, [rooms, selectedFloor, selectedType, selectedStatus, searchQuery]);

  // Group filtered rooms by floor
  const floorGroups = useMemo(() => {
    const groups = {
      'Ground Floor': [],
      'First Floor': [],
      'Second Floor': [],
      'Third Floor': []
    };
    filteredRooms.forEach((room) => {
      if (groups[room.floor]) {
        groups[room.floor].push(room);
      }
    });
    return groups;
  }, [filteredRooms]);

  // Status Counts & Percentages (Live Dynamic)
  const statusCounts = useMemo(() => {
    const counts = {
      Available: 0,
      Occupied: 0,
      Reserved: 0,
      Dirty: 0,
      Maintenance: 0,
      'Out of Order': 0
    };
    rooms.forEach((r) => {
      if (counts[r.status] !== undefined) {
        counts[r.status]++;
      }
    });
    const total = rooms.length;
    return {
      counts,
      total,
      percentages: {
        Available: Math.round((counts.Available / total) * 100) || 0,
        Occupied: Math.round((counts.Occupied / total) * 100) || 0,
        Reserved: Math.round((counts.Reserved / total) * 100) || 0,
        Dirty: Math.round((counts.Dirty / total) * 100) || 0,
        Maintenance: Math.round((counts.Maintenance / total) * 100) || 0,
        'Out of Order': Math.round((counts['Out of Order'] / total) * 100) || 0
      }
    };
  }, [rooms]);

  // Trigger quick action with visual keypress indicator
  const triggerQuickAction = (actionId, label, callback) => {
    setActiveShortcutFeedback(actionId);
    setTimeout(() => setActiveShortcutFeedback(null), 800);
    callback();
  };

  // Keyboard navigation & hotkeys listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If slide-over drawer is open, let drawer's dedicated hook & focus trap manage keys
      if (selectedRoom || activeDrawer) return;

      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'SELECT' || activeEl.tagName === 'TEXTAREA');

      // F5 to focus Search Input
      if (e.key === 'F5') {
        e.preventDefault();
        setCurrentZone(1);
        setFilterIdx(3);
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
        return;
      }

      // F2 -> New Booking
      if (e.key === 'F2') {
        e.preventDefault();
        navigate('/new-reservation');
        return;
      }

      // F4 -> Front Desk Check-In
      if (e.key === 'F4') {
        e.preventDefault();
        navigate('/front-desk');
        return;
      }

      // F7 -> Modify Booking Modal / Drawer
      if (e.key === 'F7') {
        e.preventDefault();
        if (filteredRooms[focusedRoomIndex]) {
          setSelectedRoom(filteredRooms[focusedRoomIndex]);
        }
        return;
      }

      // Ctrl + W -> Walk-in Guest
      if ((e.ctrlKey || e.metaKey) && (e.key === 'w' || e.key === 'W')) {
        e.preventDefault();
        triggerQuickAction('CTRL_W', 'Walk-in Guest', () => {
          navigate('/new-reservation');
          notify('Walk-in booking flow activated', 'info');
        });
        return;
      }

      // Ctrl + G -> Group Booking
      if ((e.ctrlKey || e.metaKey) && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        triggerQuickAction('CTRL_G', 'Group Booking', () => {
          navigate('/new-reservation');
          notify('Group block allocation opened', 'info');
        });
        return;
      }

      // Ctrl + R -> Room Change
      if ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        triggerQuickAction('CTRL_R', 'Room Change', () => {
          if (filteredRooms[focusedRoomIndex]) {
            notify(`Room Change mode for Room ${filteredRooms[focusedRoomIndex].id}: Select target room`, 'info');
          } else {
            notify('Select a room to change', 'info');
          }
        });
        return;
      }

      // Ctrl + B -> Room Block
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        triggerQuickAction('CTRL_B', 'Room Block', () => {
          if (filteredRooms[focusedRoomIndex]) {
            const current = filteredRooms[focusedRoomIndex];
            const newStatus = current.status === 'Out of Order' ? 'Available' : 'Out of Order';
            if (updateRoomStatus) {
              updateRoomStatus(current.id, newStatus);
            }
            setRooms((prev) =>
              prev.map((r) => (r.id === current.id ? { ...r, status: newStatus } : r))
            );
            notify(`Room ${current.id} status changed to ${newStatus}`, 'info');
          }
        });
        return;
      }

      // Ctrl + P -> Print Room Rack
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        triggerQuickAction('CTRL_P', 'Print Room Rack', () => {
          window.print();
        });
        return;
      }

      // Escape -> clear search
      if (e.key === 'Escape') {
        if (searchQuery) {
          setSearchQuery('');
        }
        return;
      }

      if (isInput) return;

      // Enter key triggers action on focused room card
      if (e.key === 'Enter') {
        if (currentZone === 2 && filteredRooms[focusedRoomIndex]) {
          e.preventDefault();
          setSelectedRoom(filteredRooms[focusedRoomIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    filteredRooms,
    focusedRoomIndex,
    selectedRoom,
    activeDrawer,
    searchQuery,
    currentZone,
    topActionIdx,
    filterIdx,
    sidebarActionIdx,
    setActiveModal,
    notify,
    navigate,
    updateRoomStatus
  ]);

  // Auto-scroll focused room into viewport if needed
  useEffect(() => {
    if (filteredRooms[focusedRoomIndex]) {
      const roomId = filteredRooms[focusedRoomIndex].id;
      const el = roomCardRefs.current[roomId];
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [focusedRoomIndex, filteredRooms]);

  // Operational Action Handlers
  const handleRoomAction = (actionType, room) => {
    if (!room) return;

    if (actionType === 'CHECK_IN') {
      notify(`Directing to Front Desk check-in for Room ${room.id}...`, 'info');
      setSelectedRoom(null);
      navigate('/front-desk', { state: { preselectedRoom: room.id } });
    } else if (actionType === 'NEW_BOOKING') {
      notify(`Opening reservation wizard for Room ${room.id} (${room.type})...`, 'info');
      setSelectedRoom(null);
      navigate('/new-reservation', { state: { preselectedRoomType: room.type, preselectedRoomId: room.id } });
    } else if (actionType === 'MARK_CLEAN') {
      if (updateRoomStatus) {
        updateRoomStatus(room.id, 'Available', { notes: 'Cleaned and inspected.' });
      }
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, status: 'Available', notes: 'Cleaned and inspected.' } : r))
      );
      notify(`Room ${room.id} marked Clean & Inspected!`, 'success');
      setSelectedRoom(null);
    } else if (actionType === 'MARK_DIRTY') {
      if (updateRoomStatus) {
        updateRoomStatus(room.id, 'Dirty', { notes: 'Housekeeping requested from Room Rack.' });
      }
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, status: 'Dirty', notes: 'Housekeeping requested from Room Rack.' } : r))
      );
      notify(`Room ${room.id} marked as Dirty / Turnover requested.`, 'warning');
      setSelectedRoom(null);
    } else if (actionType === 'MARK_MAINTENANCE') {
      if (updateRoomStatus) {
        updateRoomStatus(room.id, 'Maintenance', { notes: 'Maintenance repair ticket issued from Room Rack.' });
      }
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, status: 'Maintenance', notes: 'Maintenance repair ticket issued from Room Rack.' } : r))
      );
      notify(`Room ${room.id} placed in Maintenance.`, 'warning');
      setSelectedRoom(null);
    } else if (actionType === 'RELEASE_ROOM') {
      if (updateRoomStatus) {
        updateRoomStatus(room.id, 'Available', { notes: '' });
      }
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, status: 'Available', notes: '' } : r))
      );
      notify(`Room ${room.id} released to Available inventory.`, 'success');
      setSelectedRoom(null);
    } else if (actionType === 'BILLING') {
      notify(`Opening Folio & Settlement for Room ${room.id}...`, 'info');
      setSelectedRoom(null);
      navigate('/front-desk', { state: { preselectedRoom: room.id, openFolio: true } });
    } else if (actionType === 'KOT') {
      notify(`Opening Restaurant & Room Service POS for Room ${room.id}...`, 'info');
      setSelectedRoom(null);
      navigate('/restaurant-pos', { state: { preselectedRoom: room.id } });
    }
  };

  // Calendar parameters for October 2026 (Oct 1, 2026 is Thursday -> offset 4)
  const daysInMonth = 31;
  const firstDayOffset = 4;

  return (
    <div ref={containerRef} className="-m-5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 gap-2 font-sans text-slate-800">
      {/* =========================================================================
       * 1. TOP HEADER & ACTIONS BAR (Executive Header, No Floating Chip Glitches)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-visible shrink-0">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-0.5 font-medium">
            <span className="hover:text-slate-700 cursor-pointer" onClick={() => navigate('/dashboard')}>Home</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="hover:text-slate-700 cursor-pointer" onClick={() => navigate('/front-desk')}>Front Desk</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-slate-900 font-semibold">Room Rack</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Front Desk – Room Rack
            <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Live Matrix
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live room matrix and desk operations at a glance
          </p>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap overflow-visible py-1">
          {/* + New Booking F2 */}
          <button
            type="button"
            onClick={handleNewBooking}
            onFocus={() => { setCurrentZone(0); setTopActionIdx(0); }}
            className={`bg-[#1d4ed8] text-white hover:bg-blue-700 font-semibold text-xs px-3.5 py-2 rounded-lg shadow-sm inline-flex items-center gap-2 transition-all cursor-pointer focus:outline-none ${
              currentZone === 0 && topActionIdx === 0 ? FOCUS_RING_CLASS : ''
            }`}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ New Booking</span>
            <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-800/80 text-blue-100 border border-blue-600">
              F2
            </kbd>
          </button>

          {/* Check-In F4 */}
          <button
            type="button"
            onClick={handleCheckIn}
            onFocus={() => { setCurrentZone(0); setTopActionIdx(1); }}
            className={`bg-[#15803d] text-white hover:bg-green-700 font-semibold text-xs px-3.5 py-2 rounded-lg shadow-sm inline-flex items-center gap-2 transition-all cursor-pointer focus:outline-none ${
              currentZone === 0 && topActionIdx === 1 ? FOCUS_RING_CLASS : ''
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Check-In</span>
            <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-green-800/80 text-green-100 border border-green-600">
              F4
            </kbd>
          </button>

          {/* F7 Modify */}
          <button
            type="button"
            onClick={() => {
              if (filteredRooms[focusedRoomIndex]) {
                setSelectedRoom(filteredRooms[focusedRoomIndex]);
              } else {
                notify('Select a room to inspect / modify', 'info');
              }
            }}
            onFocus={() => { setCurrentZone(0); setTopActionIdx(2); }}
            className={`bg-[#ea580c] text-white hover:bg-orange-700 font-semibold text-xs px-3.5 py-2 rounded-lg shadow-sm inline-flex items-center gap-2 transition-all cursor-pointer focus:outline-none ${
              currentZone === 0 && topActionIdx === 2 ? FOCUS_RING_CLASS : ''
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Modify</span>
            <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-orange-800/80 text-orange-100 border border-orange-600">
              F7
            </kbd>
          </button>

          {/* Room Rates & Types Suite Link */}
          <button
            type="button"
            onClick={() => navigate('/settings/room-rates')}
            className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-blue-600 font-semibold text-xs px-3 py-2 rounded-lg shadow-2xs inline-flex items-center gap-1.5 transition-all cursor-pointer focus:outline-none"
            title="Manage Room Rates & Types (/settings/room-rates)"
          >
            <Tag className="w-3.5 h-3.5 text-blue-600" />
            <span>Room Rates</span>
          </button>

          {/* More Actions ▾ */}
          <div className="relative group">
            <button
              type="button"
              onFocus={() => { setCurrentZone(0); setTopActionIdx(3); }}
              className={`bg-white border border-slate-300 text-slate-700 font-medium text-xs px-3 py-2 rounded-lg shadow-2xs inline-flex items-center gap-1.5 hover:bg-slate-50 transition-all cursor-pointer focus:outline-none ${
                currentZone === 0 && topActionIdx === 3 ? FOCUS_RING_CLASS : ''
              }`}
            >
              <span>More Actions</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 hidden group-hover:block z-30 animate-in fade-in slide-in-from-top-1">
              <button
                type="button"
                onClick={() => navigate('/settings/room-rates')}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-b border-slate-100"
              >
                <Tag className="w-4 h-4 text-blue-600" />
                <span>Room Rates & Types</span>
                <span className="ml-auto text-[10px] font-mono text-slate-400">Settings</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <Printer className="w-4 h-4 text-slate-400" />
                <span>Print Room Rack</span>
                <span className="ml-auto text-[10px] font-mono text-slate-400">Ctrl+P</span>
              </button>
              <button
                type="button"
                onClick={() => notify('Room Rack CSV report exported successfully', 'success')}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <List className="w-4 h-4 text-slate-400" />
                <span>Export to CSV</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRooms(INITIAL_ROOMS);
                  notify('Room Rack status refreshed from PMS server', 'info');
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 border-t border-slate-100"
              >
                <RefreshCw className="w-4 h-4 text-slate-400" />
                <span>Refresh Live Matrix</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 2. MAIN SCROLLABLE 2-COLUMN WORKSPACE (78% Left / 22% Right Sticky)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        <div className="flex flex-col lg:flex-row gap-4 items-start w-full pb-2">
        {/* =====================================================================
         * LEFT COLUMN: Main Content & High-Contrast Room Grid (approx 78%)
         * ===================================================================== */}
        <div className="flex-1 w-full lg:w-[78%] space-y-4">
          {/* Filters & Status Legend Bar */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-xs space-y-3 overflow-visible py-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 overflow-visible">
              {/* Dropdowns */}
              <div className="flex flex-wrap items-center gap-2 overflow-visible">
                {/* Floor Dropdown */}
                <div className="relative">
                  <MoliaanSelect
                    value={selectedFloor}
                    onChange={(val) => setSelectedFloor(val)}
                    onFocus={() => { setCurrentZone(1); setFilterIdx(0); }}
                    options={[
                      { value: 'All', label: 'Floor (All Floors)' },
                      { value: 'Ground Floor', label: 'Ground Floor (100s)' },
                      { value: 'First Floor', label: 'First Floor (200s)' },
                      { value: 'Second Floor', label: 'Second Floor (300s)' },
                      { value: 'Third Floor', label: 'Third Floor (400s)' },
                    ]}
                    size="sm"
                    className="w-40"
                    buttonClassName={currentZone === 1 && filterIdx === 0 ? FOCUS_RING_CLASS : ''}
                  />
                  {currentZone === 1 && filterIdx === 0 && <FocusBadge label="FLOOR" />}
                </div>

                {/* Room Type Dropdown */}
                <div className="relative">
                  <MoliaanSelect
                    value={selectedType}
                    onChange={(val) => setSelectedType(val)}
                    onFocus={() => { setCurrentZone(1); setFilterIdx(1); }}
                    options={[
                      { value: 'All', label: 'Room Type (All Types)' },
                      'Deluxe King',
                      'Standard Twin',
                      'Super Deluxe',
                      'Executive Suite',
                      'Presidential Suite',
                    ]}
                    size="sm"
                    className="w-44"
                    buttonClassName={currentZone === 1 && filterIdx === 1 ? FOCUS_RING_CLASS : ''}
                  />
                  {currentZone === 1 && filterIdx === 1 && <FocusBadge label="TYPE" />}
                </div>

                {/* Status Dropdown */}
                <div className="relative">
                  <MoliaanSelect
                    value={selectedStatus}
                    onChange={(val) => setSelectedStatus(val)}
                    onFocus={() => { setCurrentZone(1); setFilterIdx(2); }}
                    options={[
                      { value: 'All', label: 'Room Status (All Status)' },
                      { value: 'Available', label: `Available (${statusCounts.counts.Available})` },
                      { value: 'Occupied', label: `Occupied (${statusCounts.counts.Occupied})` },
                      { value: 'Reserved', label: `Reserved (${statusCounts.counts.Reserved})` },
                      { value: 'Dirty', label: `Dirty (${statusCounts.counts.Dirty})` },
                      { value: 'Maintenance', label: `Maintenance (${statusCounts.counts.Maintenance})` },
                      { value: 'Out of Order', label: `Out of Order (${statusCounts.counts['Out of Order']})` },
                    ]}
                    size="sm"
                    className="w-48"
                    buttonClassName={currentZone === 1 && filterIdx === 2 ? FOCUS_RING_CLASS : ''}
                  />
                  {currentZone === 1 && filterIdx === 2 && <FocusBadge label="STATUS" />}
                </div>
              </div>

              {/* Search & View Toggle */}
              <div className="flex items-center gap-2 overflow-visible">
                {/* Search Input with F5 badge */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => { setCurrentZone(1); setFilterIdx(3); }}
                    placeholder="Search room no. or guest name (F5)"
                    className={`bg-white border border-slate-300 rounded-lg text-xs py-1.5 pl-8 pr-8 text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none w-60 sm:w-64 ${
                      currentZone === 1 && filterIdx === 3 ? FOCUS_RING_CLASS : ''
                    }`}
                  />
                  <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded border border-slate-200">
                    F5
                  </kbd>
                  {currentZone === 1 && filterIdx === 3 && <FocusBadge label="SEARCH" />}
                </div>

                {/* View Toggle Pill */}
                <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('rack')}
                    className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 focus:ring-2 focus:ring-blue-600 focus:outline-none ${
                      viewMode === 'rack'
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <Grid3X3 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Room Rack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 focus:ring-2 focus:ring-blue-600 focus:outline-none ${
                      viewMode === 'list'
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">List View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('calendar')}
                    className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 focus:ring-2 focus:ring-blue-600 focus:outline-none ${
                      viewMode === 'calendar'
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Calendar View</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Legend Row with Saturated Dots */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Legend:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#15803d]" />
                <span className="text-emerald-900">Available ({statusCounts.counts.Available})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#b91c1c]" />
                <span className="text-rose-900">Occupied ({statusCounts.counts.Occupied})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#6d28d9]" />
                <span className="text-purple-900">Reserved ({statusCounts.counts.Reserved})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#b45309]" />
                <span className="text-amber-900">Dirty ({statusCounts.counts.Dirty})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-[#0f766e]" />
                <span className="text-teal-900">Maintenance ({statusCounts.counts.Maintenance})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-slate-600" />
                <span className="text-slate-800">Out of Order ({statusCounts.counts['Out of Order']})</span>
              </div>
            </div>
          </div>

          {/* ===================================================================
           * FLOOR SECTIONS & HIGH-CONTRAST ROOM GRID
           * =================================================================== */}
          {viewMode === 'rack' ? (
            <div className="space-y-4">
              {Object.entries(floorGroups).map(([floorName, floorRooms]) => {
                if (floorRooms.length === 0) return null;

                const isCollapsed = collapsedFloors[floorName];
                const avail = floorRooms.filter((r) => r.status === 'Available').length;
                const occ = floorRooms.filter((r) => r.status === 'Occupied').length;
                const res = floorRooms.filter((r) => r.status === 'Reserved').length;

                return (
                  <div key={floorName} className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs overflow-visible py-2">
                    {/* Collapsible Accordion Header */}
                    <div
                      onClick={() => toggleFloor(floorName)}
                      className="flex items-center justify-between cursor-pointer select-none pb-2 border-b border-slate-100 hover:text-blue-600 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {isCollapsed ? (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                        <h3 className="text-sm font-bold text-slate-900 tracking-tight">{floorName}</h3>
                      </div>
                      <div className="text-xs text-slate-500 font-medium">
                        {floorRooms.length} Rooms | <span className="text-[#15803d] font-bold">{avail} Available</span> |{' '}
                        <span className="text-[#b91c1c] font-bold">{occ} Occupied</span> |{' '}
                        <span className="text-[#6d28d9] font-bold">{res} Reserved</span>
                      </div>
                    </div>

                    {/* 8-Column Room Grid */}
                    {!isCollapsed && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 mt-3 overflow-visible py-1">
                        {floorRooms.map((room) => {
                          const config = STATUS_CONFIG[room.status] || STATUS_CONFIG.Available;
                          const IconComp = config.icon;
                          const overallIndex = filteredRooms.findIndex((r) => r.id === room.id);
                          const isFocused = currentZone === 2 && overallIndex === focusedRoomIndex;

                          return (
                            <div
                              key={room.id}
                              ref={(el) => {
                                roomCardRefs.current[room.id] = el;
                              }}
                              tabIndex={0}
                              onFocus={() => {
                                setCurrentZone(2);
                                setFocusedRoomIndex(overallIndex);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedRoom(room);
                                }
                              }}
                              onClick={() => {
                                setCurrentZone(2);
                                setFocusedRoomIndex(overallIndex);
                                setSelectedRoom(room);
                              }}
                              className={`${config.container} min-h-[105px] p-2.5 rounded-xl flex flex-col justify-between relative cursor-pointer outline-none select-none transition-all duration-100 ${
                                isFocused
                                  ? FOCUS_RING_CLASS
                                  : 'shadow-2xs'
                              }`}
                            >
                              {/* High-Visibility Keyboard Cursor Badge */}
                              {isFocused && <FocusBadge label="ENTER ↵" />}

                              {/* Top Row: Room Number & Icon */}
                              <div className="flex items-center justify-between">
                                <span className="text-base font-black text-slate-950 font-mono tracking-tight">
                                  {room.id}
                                </span>
                                <IconComp className={`w-4 h-4 ${config.textAndIcon}`} />
                              </div>

                              {/* Middle Row: Room Type */}
                              <div className="text-[11px] text-slate-700 font-semibold truncate mt-0.5">
                                {room.type}
                              </div>

                              {/* Bottom Row: Saturated Status Tag / Guest Name */}
                              <div className="mt-2 pt-1 border-t border-slate-900/10">
                                {room.status === 'Available' && (
                                  <span className="text-xs font-bold text-[#166534] block">Available</span>
                                )}
                                {room.status === 'Occupied' && (
                                  <div>
                                    <span className="text-xs font-bold text-[#991b1b] truncate block" title={room.guest}>
                                      {room.guest}
                                    </span>
                                    {((room.extraGuests && room.extraGuests.length > 0) || room.hasExtraBed) && (
                                      <div className="flex items-center gap-1 mt-0.5">
                                        {room.extraGuests && room.extraGuests.length > 0 && (
                                          <span className="text-[9px] font-bold bg-blue-100 text-blue-800 px-1 py-0.2 rounded">
                                            +{room.extraGuests.length} Extra
                                          </span>
                                        )}
                                        {room.hasExtraBed && (
                                          <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1 py-0.2 rounded flex items-center gap-0.5">
                                            <BedDouble className="w-2.5 h-2.5" /> Bed
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                                {room.status === 'Reserved' && (
                                  <span className="text-xs font-bold text-[#5b21b6] truncate block" title={room.guest}>
                                    {room.guest || 'Reserved'}
                                  </span>
                                )}
                                {room.status === 'Dirty' && (
                                  <span className="text-xs font-bold text-[#b45309] block">Dirty</span>
                                )}
                                {room.status === 'Maintenance' && (
                                  <span className="text-xs font-bold text-[#0f766e] block">Maintenance</span>
                                )}
                                {room.status === 'Out of Order' && (
                                  <span className="text-xs font-bold text-slate-600 block">Out of Order</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : viewMode === 'list' ? (
            /* List View Alternative */
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Room No</th>
                    <th className="py-3 px-4">Floor</th>
                    <th className="py-3 px-4">Room Type</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Current Guest</th>
                    <th className="py-3 px-4 text-right">Rate / Night</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRooms.map((room) => {
                    const config = STATUS_CONFIG[room.status] || STATUS_CONFIG.Available;
                    return (
                      <tr
                        key={room.id}
                        onClick={() => setSelectedRoom(room)}
                        className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono font-black text-slate-950">{room.id}</td>
                        <td className="py-2.5 px-4 text-slate-600">{room.floor}</td>
                        <td className="py-2.5 px-4 font-semibold text-slate-800">{room.type}</td>
                        <td className="py-2.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${config.container}`}>
                            <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                            {room.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-800 font-semibold">
                          <span>{room.guest || '—'}</span>
                          {room.extraGuests && room.extraGuests.length > 0 && (
                            <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                              +{room.extraGuests.length} Extra
                            </span>
                          )}
                          {room.hasExtraBed && (
                            <span className="ml-1 text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                              +Bed
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-black text-slate-900">
                          ₹{room.rate.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRoom(room);
                            }}
                            className="text-blue-600 hover:text-blue-800 font-bold focus:underline"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            /* Calendar View */
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs text-center space-y-3">
              <CalendarIcon className="w-10 h-10 text-blue-600 mx-auto" />
              <h4 className="text-base font-bold text-slate-900">Tape Chart & Gantt Calendar</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Real-time booking matrix for October 2026. Switch back to Room Rack for physical floor-by-floor view.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('rack')}
                className="mt-2 bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
              >
                Switch to Room Rack View
              </button>
            </div>
          )}
        </div>

        {/* =====================================================================
         * RIGHT COLUMN: Operational Sidebar Widget (approx 22% width, sticky)
         * ===================================================================== */}
        <aside className="w-full lg:w-[22%] lg:sticky lg:top-4 space-y-4 flex-shrink-0">
          {/* 1. Mini Interactive Calendar (17 Oct Active Highlight) */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
            {/* Month/Year Header */}
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedCalendarDay(Math.max(1, selectedCalendarDay - 1))}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-900 tracking-tight">October 2026</span>
              <button
                type="button"
                onClick={() => setSelectedCalendarDay(Math.min(31, selectedCalendarDay + 1))}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday Labels */}
            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 py-1">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>

            {/* Dates Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {/* Empty leading offset */}
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="h-7 w-7" />
              ))}

              {/* Days 1 to 31 */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isSelected = day === selectedCalendarDay;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      setSelectedCalendarDay(day);
                      notify(`Calendar date filtered to ${day} Oct 2026`, 'info');
                    }}
                    className={`h-7 w-7 mx-auto rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white font-bold shadow-sm rounded-full scale-105'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Room Status Summary Box */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Room Status Summary
            </h4>

            <div className="space-y-1.5 text-xs">
              {/* Available */}
              <div
                onClick={() => setSelectedStatus(selectedStatus === 'Available' ? 'All' : 'Available')}
                className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  selectedStatus === 'Available' ? 'bg-[#dcfce7] text-[#166534] font-bold border border-[#86efac]' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803d]" />
                  <span>Available</span>
                </div>
                <span className="font-mono font-bold text-[#15803d]">
                  {statusCounts.counts.Available} ({statusCounts.percentages.Available}%)
                </span>
              </div>

              {/* Occupied */}
              <div
                onClick={() => setSelectedStatus(selectedStatus === 'Occupied' ? 'All' : 'Occupied')}
                className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  selectedStatus === 'Occupied' ? 'bg-[#fee2e2] text-[#991b1b] font-bold border border-[#fca5a5]' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#b91c1c]" />
                  <span>Occupied</span>
                </div>
                <span className="font-mono font-bold text-[#b91c1c]">
                  {statusCounts.counts.Occupied} ({statusCounts.percentages.Occupied}%)
                </span>
              </div>

              {/* Reserved */}
              <div
                onClick={() => setSelectedStatus(selectedStatus === 'Reserved' ? 'All' : 'Reserved')}
                className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  selectedStatus === 'Reserved' ? 'bg-[#ede9fe] text-[#5b21b6] font-bold border border-[#c4b5fd]' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6d28d9]" />
                  <span>Reserved</span>
                </div>
                <span className="font-mono font-bold text-[#6d28d9]">
                  {statusCounts.counts.Reserved} ({statusCounts.percentages.Reserved}%)
                </span>
              </div>

              {/* Dirty */}
              <div
                onClick={() => setSelectedStatus(selectedStatus === 'Dirty' ? 'All' : 'Dirty')}
                className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  selectedStatus === 'Dirty' ? 'bg-[#fef3c7] text-[#b45309] font-bold border border-[#fcd34d]' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#b45309]" />
                  <span>Dirty</span>
                </div>
                <span className="font-mono font-bold text-[#b45309]">
                  {statusCounts.counts.Dirty} ({statusCounts.percentages.Dirty}%)
                </span>
              </div>

              {/* Maintenance */}
              <div
                onClick={() => setSelectedStatus(selectedStatus === 'Maintenance' ? 'All' : 'Maintenance')}
                className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  selectedStatus === 'Maintenance' ? 'bg-[#ccfbf1] text-[#0f766e] font-bold border border-[#5eead4]' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0f766e]" />
                  <span>Maintenance</span>
                </div>
                <span className="font-mono font-bold text-[#0f766e]">
                  {statusCounts.counts.Maintenance} ({statusCounts.percentages.Maintenance}%)
                </span>
              </div>

              {/* Out of Order */}
              <div
                onClick={() => setSelectedStatus(selectedStatus === 'Out of Order' ? 'All' : 'Out of Order')}
                className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                  selectedStatus === 'Out of Order' ? 'bg-[#e2e8f0] text-slate-900 font-bold border border-[#94a3b8]' : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                  <span>Out of Order</span>
                </div>
                <span className="font-mono font-bold text-slate-700">
                  {statusCounts.counts['Out of Order']} ({statusCounts.percentages['Out of Order']}%)
                </span>
              </div>
            </div>

            {/* Total Rooms Bold */}
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between font-bold text-xs text-slate-900">
              <span>Total Rooms:</span>
              <span className="font-mono text-slate-900 font-black">
                {statusCounts.total} (100%)
              </span>
            </div>
          </div>

          {/* 3. Quick Actions with Hardware Keycap Badges & Feedback */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-2 overflow-visible py-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Quick Desk Actions
            </h4>

            {/* Walk-in Guest */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  triggerQuickAction('CTRL_W', 'Walk-in Guest', () => {
                    navigate('/new-reservation');
                    notify('Walk-in booking flow opened', 'info');
                  });
                }}
                onFocus={() => { setCurrentZone(3); setSidebarActionIdx(0); }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
                  activeShortcutFeedback === 'CTRL_W'
                    ? 'bg-blue-600 text-white border-blue-600 scale-95 shadow-md'
                    : currentZone === 3 && sidebarActionIdx === 0
                    ? `${FOCUS_RING_CLASS} bg-white`
                    : 'text-slate-700 hover:bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className={`w-4 h-4 ${activeShortcutFeedback === 'CTRL_W' ? 'text-white' : 'text-blue-600'}`} />
                  <span>Walk-in Guest</span>
                </div>
                <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.06)]">
                  Ctrl + W
                </kbd>
              </button>
              {currentZone === 3 && sidebarActionIdx === 0 && <FocusBadge label="ENTER ↵" />}
            </div>

            {/* Group Booking */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  triggerQuickAction('CTRL_G', 'Group Booking', () => {
                    navigate('/new-reservation');
                    notify('Group block allocation opened', 'info');
                  });
                }}
                onFocus={() => { setCurrentZone(3); setSidebarActionIdx(1); }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
                  activeShortcutFeedback === 'CTRL_G'
                    ? 'bg-blue-600 text-white border-blue-600 scale-95 shadow-md'
                    : currentZone === 3 && sidebarActionIdx === 1
                    ? `${FOCUS_RING_CLASS} bg-white`
                    : 'text-slate-700 hover:bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Layers className={`w-4 h-4 ${activeShortcutFeedback === 'CTRL_G' ? 'text-white' : 'text-purple-600'}`} />
                  <span>Group Booking</span>
                </div>
                <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.06)]">
                  Ctrl + G
                </kbd>
              </button>
              {currentZone === 3 && sidebarActionIdx === 1 && <FocusBadge label="ENTER ↵" />}
            </div>

            {/* Room Change */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  triggerQuickAction('CTRL_R', 'Room Change', () => {
                    if (filteredRooms[focusedRoomIndex]) {
                      notify(`Room switch initiated for Room ${filteredRooms[focusedRoomIndex].id}`, 'info');
                    } else {
                      notify('Select a room first to initiate change', 'info');
                    }
                  });
                }}
                onFocus={() => { setCurrentZone(3); setSidebarActionIdx(2); }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
                  activeShortcutFeedback === 'CTRL_R'
                    ? 'bg-blue-600 text-white border-blue-600 scale-95 shadow-md'
                    : currentZone === 3 && sidebarActionIdx === 2
                    ? `${FOCUS_RING_CLASS} bg-white`
                    : 'text-slate-700 hover:bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className={`w-4 h-4 ${activeShortcutFeedback === 'CTRL_R' ? 'text-white' : 'text-amber-600'}`} />
                  <span>Room Change</span>
                </div>
                <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.06)]">
                  Ctrl + R
                </kbd>
              </button>
              {currentZone === 3 && sidebarActionIdx === 2 && <FocusBadge label="ENTER ↵" />}
            </div>

            {/* Room Block */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  triggerQuickAction('CTRL_B', 'Room Block', () => {
                    if (filteredRooms[focusedRoomIndex]) {
                      const current = filteredRooms[focusedRoomIndex];
                      const newStatus = current.status === 'Out of Order' ? 'Available' : 'Out of Order';
                      setRooms((prev) =>
                        prev.map((r) => (r.id === current.id ? { ...r, status: newStatus } : r))
                      );
                      notify(`Room ${current.id} status toggled to ${newStatus}`, 'info');
                    }
                  });
                }}
                onFocus={() => { setCurrentZone(3); setSidebarActionIdx(3); }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
                  activeShortcutFeedback === 'CTRL_B'
                    ? 'bg-blue-600 text-white border-blue-600 scale-95 shadow-md'
                    : currentZone === 3 && sidebarActionIdx === 3
                    ? `${FOCUS_RING_CLASS} bg-white`
                    : 'text-slate-700 hover:bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert className={`w-4 h-4 ${activeShortcutFeedback === 'CTRL_B' ? 'text-white' : 'text-rose-600'}`} />
                  <span>Room Block</span>
                </div>
                <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.06)]">
                  Ctrl + B
                </kbd>
              </button>
              {currentZone === 3 && sidebarActionIdx === 3 && <FocusBadge label="ENTER ↵" />}
            </div>

            {/* Print Room Rack */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  triggerQuickAction('CTRL_P', 'Print Room Rack', () => {
                    window.print();
                  });
                }}
                onFocus={() => { setCurrentZone(3); setSidebarActionIdx(4); }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer focus:outline-none ${
                  activeShortcutFeedback === 'CTRL_P'
                    ? 'bg-blue-600 text-white border-blue-600 scale-95 shadow-md'
                    : currentZone === 3 && sidebarActionIdx === 4
                    ? `${FOCUS_RING_CLASS} bg-white`
                    : 'text-slate-700 hover:bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Printer className={`w-4 h-4 ${activeShortcutFeedback === 'CTRL_P' ? 'text-white' : 'text-slate-600'}`} />
                  <span>Print Room Rack</span>
                </div>
                <kbd className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.06)]">
                  Ctrl + P
                </kbd>
              </button>
              {currentZone === 3 && sidebarActionIdx === 4 && <FocusBadge label="ENTER ↵" />}
            </div>
          </div>
        </aside>
      </div>
    </div>

      {/* =========================================================================
       * 3. BOTTOM SHORTCUT LEGEND & LIVE STATUS FOOTER (Shrink-0, Zero Page Scroll)
       * ========================================================================= */}
      <footer className="bg-white border border-slate-200/90 rounded-xl px-4 py-2 shadow-2xs flex flex-wrap items-center justify-between text-xs text-slate-600 shrink-0 gap-2 select-none">
        <div className="flex items-center gap-3 flex-wrap font-medium">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hotkeys:</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">F2</kbd>
            New Booking
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">F4</kbd>
            Check-In
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">F5</kbd>
            Search
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">F7</kbd>
            Modify Room
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">Enter</kbd>
            Room Inspector
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">Esc</kbd>
            Close Drawer / Clear
          </span>
        </div>
        <div className="flex items-center gap-3 font-semibold text-[11px]">
          <span className="text-slate-500">Live Status:</span>
          <span className="text-[#15803d]">Avail: {statusCounts.counts.Available}</span>
          <span className="text-[#b91c1c]">Occ: {statusCounts.counts.Occupied}</span>
          <span className="text-[#6d28d9]">Res: {statusCounts.counts.Reserved}</span>
          <span className="text-[#b45309]">Dirty: {statusCounts.counts.Dirty}</span>
          <span className="text-[#0f766e]">Maint: {statusCounts.counts.Maintenance}</span>
          <span className="text-slate-500 font-bold border-l pl-2 border-slate-200">Total: {statusCounts.total}</span>
        </div>
      </footer>

      {/* =========================================================================
       * 4. QUICK ROOM INSPECTOR DRAWER (Slide-in Executive Drawer)
       * ========================================================================= */}
      {selectedRoom && (
        <div
          onClick={() => setSelectedRoom(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md sm:max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-in slide-in-from-right duration-200"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 font-mono font-black text-lg">
                  {selectedRoom.id}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-slate-900">
                      Room {selectedRoom.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${STATUS_CONFIG[selectedRoom.status]?.container || 'bg-slate-100 text-slate-700'}`}>
                      {selectedRoom.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {selectedRoom.floor} • {selectedRoom.type}
                  </p>
                </div>
              </div>
              <button
                ref={drawerCloseBtnRef}
                type="button"
                onClick={() => setSelectedRoom(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 focus:ring-2 focus:ring-blue-600 focus:outline-none cursor-pointer transition-colors"
                title="Close Inspector (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body - Scrollable */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-700">
              {/* 1. Quick Status Switcher (Interactive MoliaanSelect) */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Operational Status
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Instant Live Update</span>
                </div>
                <MoliaanSelect
                  value={selectedRoom.status}
                  onChange={(newStatus) => handleStatusChangeInDrawer(newStatus)}
                  options={[
                    { value: 'Available', label: '🟢 Available (Ready for Guest)' },
                    { value: 'Occupied', label: '🔴 Occupied (In-House Guest)' },
                    { value: 'Reserved', label: '🟣 Reserved (Confirmed Booking)' },
                    { value: 'Dirty', label: '🟡 Dirty (Housekeeping Required)' },
                    { value: 'Maintenance', label: '🔵 Maintenance (Work Order)' },
                    { value: 'Out of Order', label: '⚫ Out of Order (OOO Blocked)' }
                  ]}
                  size="sm"
                  className="w-full"
                />
              </div>

              {/* 2. Room Specifications & Tariff */}
              <div className="bg-white rounded-xl p-3.5 border border-slate-200/90 shadow-2xs space-y-2.5">
                <h5 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <BedDouble className="w-4 h-4 text-blue-600" />
                  Room Specifications
                </h5>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Floor Location</span>
                    <span className="font-bold text-slate-800">{selectedRoom.floor}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Room Category</span>
                    <span className="font-bold text-slate-800">{selectedRoom.type}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Bed Setup</span>
                    <span className="font-semibold text-slate-800">
                      {selectedRoom.hasExtraBed ? `${selectedRoom.bed || '1 King Bed'} + 1 Extra Bed` : (selectedRoom.bed || '1 King Bed')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Max Occupancy</span>
                    <span className="font-semibold text-slate-800">
                      {selectedRoom.guestCount ? `${selectedRoom.guestCount} Guests Registered` : '2 Adults + 1 Child'}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Standard Tariff:</span>
                  <span className="font-mono font-black text-sm text-slate-950">
                    ₹{selectedRoom.rate?.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">/ night</span>
                  </span>
                </div>
              </div>

              {/* 3. Guest / Folio Information (If Occupied or Reserved) */}
              {(selectedRoom.status === 'Occupied' || selectedRoom.status === 'Reserved') && (
                <div className="bg-blue-50/60 rounded-xl p-3.5 border border-blue-200 space-y-2.5">
                  <h5 className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center justify-between border-b border-blue-200/60 pb-1.5">
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-blue-600" />
                      Current In-House Guest / Folio
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                      {selectedRoom.channel || 'Direct'}
                    </span>
                  </h5>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Primary Guest:</span>
                      <span className="font-bold text-slate-950">{selectedRoom.guest || 'Not specified'}</span>
                    </div>
                    {selectedRoom.phone && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Contact Number:</span>
                        <span className="font-mono font-semibold text-slate-800">{selectedRoom.phone}</span>
                      </div>
                    )}
                    {selectedRoom.checkIn && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Check-In:</span>
                        <span className="text-slate-800 font-medium">{selectedRoom.checkIn}</span>
                      </div>
                    )}
                    {selectedRoom.checkOut && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Check-Out:</span>
                        <span className="text-slate-800 font-medium">{selectedRoom.checkOut}</span>
                      </div>
                    )}
                    {selectedRoom.folio !== undefined && (
                      <div className="pt-2 border-t border-blue-200/60 space-y-1">
                        <div className="flex justify-between text-slate-600">
                          <span>Total Folio Amount:</span>
                          <span className="font-mono font-bold text-slate-900">₹{selectedRoom.folio?.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Advance Paid:</span>
                          <span className="font-mono font-bold text-emerald-700">₹{selectedRoom.paid?.toLocaleString('en-IN') || 0}</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-blue-200/40 font-bold">
                          <span className="text-slate-700">Balance Due:</span>
                          <span className={`font-mono ${selectedRoom.balance > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            ₹{selectedRoom.balance?.toLocaleString('en-IN') || 0}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3.1 Extra In-Room Occupants & Rollaway Bed */}
              {selectedRoom.extraGuests && selectedRoom.extraGuests.length > 0 && (
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-200/90 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-emerald-200/60 pb-1.5">
                    <span className="font-bold text-emerald-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-600" />
                      Extra In-Room Guests ({selectedRoom.extraGuests.length})
                    </span>
                    {selectedRoom.hasExtraBed && (
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <BedDouble className="w-3 h-3 text-amber-600" />
                        Rollaway Bed Active
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {selectedRoom.extraGuests.map((guest, idx) => (
                      <div key={guest.id || idx} className="bg-white rounded-lg p-2.5 border border-emerald-200/60 shadow-2xs text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span className="flex items-center gap-1.5">
                            <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
                            {guest.name}
                          </span>
                          <span className="font-mono text-emerald-700 font-extrabold text-xs">
                            +₹{guest.totalSurcharge?.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                          {guest.phone && guest.phone !== 'N/A' && <span>📞 {guest.phone}</span>}
                          {guest.idProofType && <span>🪪 {guest.idProofType}: {guest.idNumber}</span>}
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                          <span className="flex items-center gap-1">
                            {guest.hasBed ? (
                              <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                ✓ Extra Bed Provided
                              </span>
                            ) : (
                              <span className="text-slate-400">No extra bed</span>
                            )}
                            <span>•</span>
                            <span>{guest.billingType === 'PER_NIGHT' ? `${guest.stayNightsRemaining} Nights Recurring` : 'One-Time Flat'}</span>
                          </span>
                          <span className="text-slate-400 font-mono">{guest.addedAt}</span>
                        </div>
                        {guest.remarks && (
                          <div className="text-[10px] text-slate-500 italic pt-0.5">
                            Note: {guest.remarks}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Amenities Highlights */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Room Amenities
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                    <Wifi className="w-3 h-3 text-blue-500" /> High-Speed WiFi
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                    <Wind className="w-3 h-3 text-teal-500" /> Climate AC
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                    <Tv className="w-3 h-3 text-purple-500" /> Smart TV
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Daily HK
                  </span>
                </div>
              </div>

              {/* 5. Operational Notes / Work Orders */}
              {selectedRoom.notes && (
                <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 text-amber-900">
                  <div className="font-bold text-[11px] uppercase mb-1 flex items-center gap-1">
                    <Wrench className="w-3.5 h-3.5 text-amber-600" />
                    Operational Note / Work Order:
                  </div>
                  <p className="text-xs leading-relaxed">{selectedRoom.notes}</p>
                </div>
              )}
            </div>

            {/* Drawer Operational Actions Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2 shrink-0">
              {selectedRoom.status === 'Available' && (
                <>
                  <button
                    ref={primaryDrawerBtnRef}
                    type="button"
                    onClick={() => handleRoomAction('CHECK_IN', selectedRoom)}
                    className="w-full bg-[#15803d] hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Check-In Guest to Room {selectedRoom.id} (F4)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoomAction('NEW_BOOKING', selectedRoom)}
                    className="w-full bg-[#1d4ed8] hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Reservation for Room {selectedRoom.id} (F2)</span>
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleRoomAction('MARK_DIRTY', selectedRoom)}
                      className="flex-1 bg-white border border-amber-300 text-amber-800 hover:bg-amber-50 font-semibold py-1.5 px-3 rounded-lg text-xs cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                    >
                      Mark Dirty
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRoomAction('MARK_MAINTENANCE', selectedRoom)}
                      className="flex-1 bg-white border border-teal-300 text-teal-800 hover:bg-teal-50 font-semibold py-1.5 px-3 rounded-lg text-xs cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                    >
                      Maintenance Ticket
                    </button>
                  </div>
                </>
              )}

              {selectedRoom.status === 'Occupied' && (
                <>
                  <button
                    ref={primaryDrawerBtnRef}
                    type="button"
                    onClick={() => handleRoomAction('BILLING', selectedRoom)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>View Folio / Settle Bill (F8)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenExtraGuestModal}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-emerald-600 focus:outline-none transition-all active:scale-[0.99]"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ Add Extra Guest / Rollaway Bed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoomAction('KOT', selectedRoom)}
                    className="w-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  >
                    <span>Add Room Service / POS KOT</span>
                  </button>
                </>
              )}

              {selectedRoom.status === 'Reserved' && (
                <>
                  <button
                    ref={primaryDrawerBtnRef}
                    type="button"
                    onClick={() => handleRoomAction('CHECK_IN', selectedRoom)}
                    className="w-full bg-[#15803d] hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Execute Check-In (F4)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRoomAction('NEW_BOOKING', selectedRoom)}
                    className="w-full bg-white border border-purple-300 text-purple-700 hover:bg-purple-50 font-semibold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  >
                    <span>Modify / Rebook (F2)</span>
                  </button>
                </>
              )}

              {selectedRoom.status === 'Dirty' && (
                <button
                  ref={primaryDrawerBtnRef}
                  type="button"
                  onClick={() => handleRoomAction('MARK_CLEAN', selectedRoom)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Clean & Inspected (Ready for Guest)</span>
                </button>
              )}

              {(selectedRoom.status === 'Maintenance' || selectedRoom.status === 'Out of Order') && (
                <button
                  ref={primaryDrawerBtnRef}
                  type="button"
                  onClick={() => handleRoomAction('RELEASE_ROOM', selectedRoom)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Work Order & Release Room</span>
                </button>
              )}

              <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                <span>Press <kbd className="font-mono bg-slate-200 text-slate-700 px-1 py-0.5 rounded text-[10px]">Esc</kbd> to close drawer</span>
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  className="text-slate-600 hover:text-slate-900 font-semibold hover:underline cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Add Extra Guest & Rollaway Bed Modal */}
      {isExtraGuestModalOpen && selectedRoom && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={() => setIsExtraGuestModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <span>Add Extra Guest & Bed Surcharge</span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-bold border border-blue-200">
                      Room {selectedRoom.id}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {selectedRoom.type} • Primary: {selectedRoom.guest || 'In-House Guest'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsExtraGuestModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                title="Close modal (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSaveExtraGuest} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-700">
                {/* 1. Guest Personal Information */}
                <div className="space-y-3">
                  <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5 pb-1 border-b border-slate-100">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Extra Guest Identification</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={extraGuestForm.guestName}
                        onChange={(e) => setExtraGuestForm((prev) => ({ ...prev, guestName: e.target.value }))}
                        placeholder="e.g. Ramesh Chandra"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        value={extraGuestForm.contactPhone}
                        onChange={(e) => setExtraGuestForm((prev) => ({ ...prev, contactPhone: e.target.value }))}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        ID Proof Document Type
                      </label>
                      <MoliaanSelect
                        value={extraGuestForm.idProofType}
                        onChange={(val) => setExtraGuestForm((prev) => ({ ...prev, idProofType: val }))}
                        options={ID_PROOF_OPTIONS}
                        size="md"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        ID Document Reference / Number
                      </label>
                      <input
                        type="text"
                        value={extraGuestForm.idNumber}
                        onChange={(e) => setExtraGuestForm((prev) => ({ ...prev, idNumber: e.target.value }))}
                        placeholder="e.g. 5482 1928 9021 or Z7892341"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all uppercase font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Rollaway Bed Toggle Card */}
                <div
                  onClick={() =>
                    setExtraGuestForm((prev) => ({
                      ...prev,
                      requireExtraRollawayBed: !prev.requireExtraRollawayBed
                    }))
                  }
                  className={`p-3 rounded-xl border transition-all cursor-pointer select-none flex items-start gap-3 ${
                    extraGuestForm.requireExtraRollawayBed
                      ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-300 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="pt-0.5">
                    <input
                      type="checkbox"
                      checked={extraGuestForm.requireExtraRollawayBed}
                      onChange={(e) =>
                        setExtraGuestForm((prev) => ({
                          ...prev,
                          requireExtraRollawayBed: e.target.checked
                        }))
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <BedDouble className="w-4 h-4 text-emerald-600" />
                        <span>Request Extra Rollaway Spring Bed</span>
                      </div>
                      <span className="font-mono font-bold text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                        +₹{extraGuestForm.extraBedRollawayCharge} / night
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      Supplies 1x folding rollaway cot with orthopedic spring mattress, sanitized linen, duvet and pillow set.
                    </p>
                  </div>
                </div>

                {/* 3. Tariff & Surcharges Configuration */}
                <div className="space-y-3">
                  <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5 pb-1 border-b border-slate-100">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Billing & Rates Configuration</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Guest Surcharge (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        value={extraGuestForm.extraGuestRatePerNight}
                        onChange={(e) =>
                          setExtraGuestForm((prev) => ({
                            ...prev,
                            extraGuestRatePerNight: Math.max(0, Number(e.target.value))
                          }))
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-bold bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Bed Charge (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        disabled={!extraGuestForm.requireExtraRollawayBed}
                        value={extraGuestForm.extraBedRollawayCharge}
                        onChange={(e) =>
                          setExtraGuestForm((prev) => ({
                            ...prev,
                            extraBedRollawayCharge: Math.max(0, Number(e.target.value))
                          }))
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-bold bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Schedule
                      </label>
                      <MoliaanSelect
                        value={extraGuestForm.billingType}
                        onChange={(val) => setExtraGuestForm((prev) => ({ ...prev, billingType: val }))}
                        options={BILLING_TYPE_OPTIONS}
                        size="sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Stay Nights
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={extraGuestForm.stayNightsRemaining}
                        onChange={(e) =>
                          setExtraGuestForm((prev) => ({
                            ...prev,
                            stayNightsRemaining: Math.max(1, Number(e.target.value))
                          }))
                        }
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-bold bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Real-Time Dynamic Surcharge Preview Card */}
                <div className="bg-gradient-to-br from-emerald-50 to-blue-50 border border-emerald-200/90 rounded-xl p-3.5 space-y-2">
                  <div className="text-[11px] font-bold text-emerald-950 uppercase tracking-wider flex items-center justify-between border-b border-emerald-200/60 pb-1">
                    <span>Live Folio Charge Breakdown</span>
                    <span className="font-mono font-bold text-slate-600">
                      {extraGuestForm.billingType === 'PER_NIGHT'
                        ? `${extraGuestForm.stayNightsRemaining} Night(s)`
                        : 'One-Time Flat Charge'}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Extra Guest Fee:</span>
                      <span className="font-mono font-semibold">
                        {extraGuestForm.billingType === 'PER_NIGHT'
                          ? `₹${extraGuestForm.extraGuestRatePerNight} × ${extraGuestForm.stayNightsRemaining} = ₹${(Number(extraGuestForm.extraGuestRatePerNight) || 0) * (Number(extraGuestForm.stayNightsRemaining) || 1)}`
                          : `₹${extraGuestForm.extraGuestRatePerNight} (Flat)`}
                      </span>
                    </div>

                    {extraGuestForm.requireExtraRollawayBed ? (
                      <div className="flex justify-between text-slate-600">
                        <span>Rollaway Bed Fee:</span>
                        <span className="font-mono font-semibold">
                          {extraGuestForm.billingType === 'PER_NIGHT'
                            ? `₹${extraGuestForm.extraBedRollawayCharge} × ${extraGuestForm.stayNightsRemaining} = ₹${(Number(extraGuestForm.extraBedRollawayCharge) || 0) * (Number(extraGuestForm.stayNightsRemaining) || 1)}`
                            : `₹${extraGuestForm.extraBedRollawayCharge} (Flat)`}
                        </span>
                      </div>
                    ) : (
                      <div className="flex justify-between text-slate-400 italic text-[11px]">
                        <span>Rollaway Bed:</span>
                        <span>Not Requested (₹0)</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-emerald-200 flex justify-between items-center font-bold">
                      <span className="text-emerald-950">Total Surcharge Posted to Folio:</span>
                      <span className="font-mono font-black text-sm text-emerald-700">
                        +₹{calculatedTotalSurcharge.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5. Housekeeping Auto-Dispatch Request */}
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-amber-200 bg-amber-50/60 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={extraGuestForm.autoDispatchHousekeeping}
                    onChange={(e) =>
                      setExtraGuestForm((prev) => ({
                        ...prev,
                        autoDispatchHousekeeping: e.target.checked
                      }))
                    }
                    className="mt-0.5 w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-amber-950 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      Auto-Dispatch Housekeeping Delivery Request
                    </span>
                    <span className="text-[11px] text-amber-800 block mt-0.5 leading-snug">
                      Automatically issues a priority HK work order to deliver rollaway cot, fresh linen, extra towels & amenities to Room {selectedRoom.id}.
                    </span>
                  </div>
                </label>

                {/* 6. Remarks / Instructions */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Front Desk Remarks / Instructions
                  </label>
                  <input
                    type="text"
                    value={extraGuestForm.remarks}
                    onChange={(e) => setExtraGuestForm((prev) => ({ ...prev, remarks: e.target.value }))}
                    placeholder="e.g. Additional relative staying; extra water bottle requested"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
                <div className="text-[11px] text-slate-500">
                  Press <kbd className="font-mono bg-slate-200 text-slate-700 px-1 py-0.5 rounded text-[10px]">Esc</kbd> to cancel
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsExtraGuestModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-emerald-600 focus:outline-none transition-all active:scale-95"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Confirm & Post Surcharge (↵)</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomRackModule;
