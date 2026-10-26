import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../../Context/HotelContext';
import {
  BedDouble,
  Tag,
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  Search,
  SlidersHorizontal,
  ArrowLeft,
  Save,
  RotateCcw,
  ShieldCheck,
  Layers,
  Calendar,
  ChevronRight,
  HelpCircle,
  Info,
  CheckCircle2,
  AlertCircle,
  Percent,
  DollarSign,
  Users,
  RefreshCw,
  Key,
  Shield,
  Coffee,
  Wifi,
  Ban,
  DoorOpen,
  Globe,
  ListFilter,
  ArrowUpDown,
  UtensilsCrossed,
  Receipt,
  Tv,
  Wind
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';
import { FOCUS_RING_CLASS } from '../../../../Utils/focusTokens';

/* =========================================================================
 * OTA DISTRIBUTION CONFIGURATIONS & OPTIONS (Strict Zero Native Selects)
 * ========================================================================= */
const SIZE_UNIT_OPTIONS = [
  { value: 'Sq. Ft', label: 'Sq. Ft (Square Feet)' },
  { value: 'Sq. Mtr', label: 'Sq. Mtr (Square Meters)' },
  { value: 'Sq. Yd', label: 'Sq. Yd (Square Yards)' }
];

const BED_TYPE_OPTIONS = [
  { value: 'Large bed (King size)', label: 'Large bed (King size)' },
  { value: 'Queen Bed', label: 'Queen Bed' },
  { value: 'Twin Beds', label: 'Twin Beds (2 Singles)' },
  { value: 'Single Bed', label: 'Single Bed' },
  { value: 'Bunk Bed', label: 'Bunk Bed (Dormitory)' },
  { value: 'Triple Bed', label: 'Triple Bed' }
];

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active (Available for Booking)' },
  { value: 'Inactive', label: 'Inactive (Disabled)' }
];

const MARKUP_OPTIONS = [
  { value: '-10%', label: '-10% (Discount)' },
  { value: '-5%', label: '-5% (Discount)' },
  { value: '0%', label: '0% (Parity / No Markup)' },
  { value: '+5%', label: '+5% Markup' },
  { value: '+10%', label: '+10% Markup' },
  { value: '+12%', label: '+12% Markup' },
  { value: '+15%', label: '+15% Markup' },
  { value: '+18%', label: '+18% Markup' },
  { value: '+20%', label: '+20% Markup' },
  { value: '+25%', label: '+25% Markup' }
];

// Helper to compute live OTA sell price based on markup string (e.g. "+10%")
const calculateChannelPrice = (basePrice, markupStr) => {
  const base = Number(basePrice) || 0;
  if (!markupStr) return base;
  const numeric = parseFloat(String(markupStr).replace('%', ''));
  if (isNaN(numeric)) return base;
  return Math.round(base * (1 + numeric / 100));
};

const OTA_CHANNEL_CONFIGS = [
  {
    key: 'mmt',
    name: 'MakeMyTrip / Goibibo',
    category: 'India Domestic OTA',
    badge: 'MMT',
    badgeBg: 'bg-rose-600 text-white',
    description: 'Direct XML connectivity for instant rate & inventory parity across MMT & Goibibo networks.'
  },
  {
    key: 'bookingCom',
    name: 'Booking.com',
    category: 'Global Inbound & International',
    badge: 'B.',
    badgeBg: 'bg-[#003580] text-white',
    description: 'Pushes live allotments and dynamic seasonal rate multipliers to worldwide Booking.com guests.'
  },
  {
    key: 'oyo',
    name: 'OYO Rooms',
    category: 'Budget & Network Aggregator',
    badge: 'OYO',
    badgeBg: 'bg-[#ee2e24] text-white',
    description: 'Automated channel distribution with dynamic flash pricing and corporate tie-ins.'
  },
  {
    key: 'agoda',
    name: 'Agoda',
    category: 'Asia-Pacific & Inbound Leisure',
    badge: 'agoda',
    badgeBg: 'bg-[#0a9f5d] text-white font-bold',
    description: 'Reaches high-converting APAC, Middle East and Southeast Asian leisure travelers.'
  }
];

/* =========================================================================
 * INITIAL MASTER DATA (Matching Reference Specification 1:1)
 * ========================================================================= */
const INITIAL_ROOM_TYPES = [
  {
    id: 1,
    name: 'Deluxe Room',
    code: 'DLX',
    baseOccupancy: { adult: 2, child: 0 },
    maxOccupancy: { adult: 3, child: 0 },
    noOfBeds: 1,
    bedType: 'Large bed (King size)',
    roomSize: 140,
    sizeUnit: 'Sq. Ft',
    price: { room: 1500, extraAdult: 400, extraChild: 300 },
    status: 'Active',
    description: 'Spacious climate-controlled room with king-size bed, workstation and city view.',
    visibleOnDirectWebsite: true,
    otaChannels: {
      oyo: { enabled: true, markup: '0%' },
      mmt: { enabled: true, markup: '+10%' },
      bookingCom: { enabled: true, markup: '+15%' },
      agoda: { enabled: false, markup: '0%' }
    }
  },
  {
    id: 2,
    name: 'Dorm',
    code: 'DRM',
    baseOccupancy: { adult: 1, child: 0 },
    maxOccupancy: { adult: 1, child: 0 },
    noOfBeds: 1,
    bedType: 'Single Bed',
    roomSize: 85,
    sizeUnit: 'Sq. Ft',
    price: { room: 500, extraAdult: 500, extraChild: 500 },
    status: 'Active',
    description: 'Budget-friendly shared dormitory pod with personal locker, reading light and socket.',
    visibleOnDirectWebsite: true,
    otaChannels: {
      oyo: { enabled: false, markup: '0%' },
      mmt: { enabled: true, markup: '+5%' },
      bookingCom: { enabled: false, markup: '0%' },
      agoda: { enabled: true, markup: '+5%' }
    }
  },
  {
    id: 3,
    name: 'Elite room',
    code: 'ELT',
    baseOccupancy: { adult: 2, child: 0 },
    maxOccupancy: { adult: 4, child: 0 },
    noOfBeds: 1,
    bedType: 'Large bed (King size)',
    roomSize: 220,
    sizeUnit: 'Sq. Ft',
    price: { room: 1000, extraAdult: 500, extraChild: 200 },
    status: 'Active',
    description: 'Executive tier room with luxury bedding, private balcony and minibar amenities.',
    visibleOnDirectWebsite: true,
    otaChannels: {
      oyo: { enabled: true, markup: '+5%' },
      mmt: { enabled: true, markup: '+12%' },
      bookingCom: { enabled: true, markup: '+18%' },
      agoda: { enabled: true, markup: '+10%' }
    }
  },
  {
    id: 4,
    name: 'Premium Triple',
    code: 'PMP',
    baseOccupancy: { adult: 3, child: 0 },
    maxOccupancy: { adult: 4, child: 0 },
    noOfBeds: 2,
    bedType: 'Twin Beds',
    roomSize: 260,
    sizeUnit: 'Sq. Ft',
    price: { room: 2500, extraAdult: 500, extraChild: 500 },
    status: 'Active',
    description: 'Family triple room configured with 1 king bed and 1 single bed for group comfort.',
    visibleOnDirectWebsite: true,
    otaChannels: {
      oyo: { enabled: false, markup: '0%' },
      mmt: { enabled: true, markup: '+15%' },
      bookingCom: { enabled: true, markup: '+20%' },
      agoda: { enabled: false, markup: '0%' }
    }
  }
];

const INITIAL_RATE_PLANS = [
  {
    id: 'EP',
    code: 'EP',
    name: 'European Plan (Room Only)',
    inclusion: 'Room Stay Only (No Meals Included)',
    markupType: 'flat',
    markupAmount: 0,
    status: 'Active',
    description: 'Standard base rack rate without meal inclusions.'
  },
  {
    id: 'CP',
    code: 'CP',
    name: 'Continental Plan (Bed & Breakfast)',
    inclusion: 'Room Stay + Daily Buffet Breakfast at Restaurant',
    markupType: 'flat',
    markupAmount: 350,
    status: 'Active',
    description: 'Includes breakfast for all base occupants at The Grand Diner.'
  },
  {
    id: 'MAP',
    code: 'MAP',
    name: 'Modified American Plan (Half Board)',
    inclusion: 'Room Stay + Breakfast + Lunch or Dinner',
    markupType: 'flat',
    markupAmount: 850,
    status: 'Active',
    description: 'Includes 2 meals (Breakfast and choice of Lunch/Dinner buffet).'
  },
  {
    id: 'AP',
    code: 'AP',
    name: 'American Plan (Full Board)',
    inclusion: 'Room Stay + All 3 Meals (Breakfast, Lunch & Dinner)',
    markupType: 'flat',
    markupAmount: 1350,
    status: 'Active',
    description: 'Comprehensive luxury dining package covering all 3 meals daily.'
  }
];

const INITIAL_OTA_PLANS = [
  {
    id: 'MMT',
    channel: 'MakeMyTrip',
    commission: 18,
    markup: 10,
    parity: 'Synchronized',
    status: 'Live Sync',
    color: 'rose'
  },
  {
    id: 'BCOM',
    channel: 'Booking.com',
    commission: 15,
    markup: 12,
    parity: 'Synchronized',
    status: 'Live Sync',
    color: 'blue'
  },
  {
    id: 'AGD',
    channel: 'Agoda',
    commission: 14,
    markup: 10,
    parity: 'Synchronized',
    status: 'Live Sync',
    color: 'emerald'
  },
  {
    id: 'GOB',
    channel: 'Goibibo',
    commission: 18,
    markup: 10,
    parity: 'Synchronized',
    status: 'Live Sync',
    color: 'orange'
  },
  {
    id: 'WEB',
    channel: 'Direct Hotel Website',
    commission: 0,
    markup: 0,
    parity: 'Best Rate Guarantee',
    status: 'Live Sync',
    color: 'indigo'
  }
];

const INITIAL_ADD_ONS = [
  {
    id: 1,
    name: 'Extra Rollaway Bed',
    billingType: 'Per Night',
    price: 600,
    taxPercent: 12,
    status: 'Active',
    category: 'Bedding'
  },
  {
    id: 2,
    name: 'Buffet Breakfast Pass',
    billingType: 'Per Pax / Day',
    price: 350,
    taxPercent: 5,
    status: 'Active',
    category: 'Dining'
  },
  {
    id: 3,
    name: 'Airport Chauffeur Transfer',
    billingType: 'Per Trip',
    price: 1200,
    taxPercent: 18,
    status: 'Active',
    category: 'Transport'
  },
  {
    id: 4,
    name: 'Candlelight Dinner Setup',
    billingType: 'Per Stay',
    price: 2500,
    taxPercent: 18,
    status: 'Active',
    category: 'Dining'
  },
  {
    id: 5,
    name: 'Late Checkout (Up to 4 PM)',
    billingType: 'Per Room',
    price: 800,
    taxPercent: 12,
    status: 'Active',
    category: 'Front Desk'
  },
  {
    id: 6,
    name: 'Express Laundry Service',
    billingType: 'Per Bag',
    price: 450,
    taxPercent: 18,
    status: 'Active',
    category: 'Housekeeping'
  }
];

export const RoomRatesModule = () => {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // 5 Horizontal Tabs
  const [activeTab, setActiveTab] = useState('ROOM_TYPES'); // 'ROOM_TYPES' | 'RATES' | 'ROOMS' | 'ONLINE_PLANS' | 'ADD_ONS'
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bedFilter, setBedFilter] = useState('All');

  // Master Data with LocalStorage Persistence
  const [roomTypesData, setRoomTypesData] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_room_types_data') || localStorage.getItem('hotel_room_rates_data');
      return saved ? JSON.parse(saved) : INITIAL_ROOM_TYPES;
    } catch {
      return INITIAL_ROOM_TYPES;
    }
  });

  const [ratePlansData, setRatePlansData] = useState(() => {
    try {
      const saved = localStorage.getItem('hotel_rate_plans_data');
      return saved ? JSON.parse(saved) : INITIAL_RATE_PLANS;
    } catch {
      return INITIAL_RATE_PLANS;
    }
  });

  const [otaPlansData, setOtaPlansData] = useState(() => {
    try {
      const saved = localStorage.getItem('hotel_ota_plans_data');
      return saved ? JSON.parse(saved) : INITIAL_OTA_PLANS;
    } catch {
      return INITIAL_OTA_PLANS;
    }
  });

  const [addOnsData, setAddOnsData] = useState(() => {
    try {
      const saved = localStorage.getItem('hotel_addons_data');
      return saved ? JSON.parse(saved) : INITIAL_ADD_ONS;
    } catch {
      return INITIAL_ADD_ONS;
    }
  });

  // Weekend Markup & Surge Global Settings
  const [weekendMarkup, setWeekendMarkup] = useState('15%');
  const [highSeasonFactor, setHighSeasonFactor] = useState('1.0');

  // Slide-Over Drawer State for Add / Edit Room Type
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRoomTypeId, setEditingRoomTypeId] = useState(null);
  const [editRoomForm, setEditRoomForm] = useState({
    name: 'Deluxe Room',
    code: 'DLX',
    baseAdult: 2,
    maxAdult: 3,
    baseChild: 0,
    maxChild: 0,
    roomPrice: 1500,
    extraAdultPrice: 400,
    extraChildPrice: 300,
    roomSize: 140,
    sizeUnit: 'Sq. Ft',
    noOfBeds: 1,
    bedType: 'Large bed (King size)',
    status: 'Active',
    description: '',
    // OTA & Channel Visibility Controller
    visibleOnDirectWebsite: true,
    otaChannels: {
      oyo: { enabled: true, markup: '0%' },
      mmt: { enabled: true, markup: '+10%' },
      bookingCom: { enabled: true, markup: '+15%' },
      agoda: { enabled: false, markup: '0%' }
    }
  });

  // OTA Channel Toggle Controller
  const handleToggleOTAChannel = (channelKey) => {
    setEditRoomForm((prev) => ({
      ...prev,
      otaChannels: {
        ...prev.otaChannels,
        [channelKey]: {
          ...prev.otaChannels?.[channelKey],
          enabled: !prev.otaChannels?.[channelKey]?.enabled
        }
      }
    }));
  };

  // OTA Channel Markup Controller
  const handleUpdateOTAMarkup = (channelKey, newMarkup) => {
    setEditRoomForm((prev) => ({
      ...prev,
      otaChannels: {
        ...prev.otaChannels,
        [channelKey]: {
          ...prev.otaChannels?.[channelKey],
          markup: newMarkup
        }
      }
    }));
  };

  // Modal State for Add / Edit Rate Plan
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planFormData, setPlanFormData] = useState({
    name: '',
    code: '',
    inclusion: '',
    markupAmount: 0,
    status: 'Active',
    description: ''
  });

  // Keyboard Spatial Navigation Focus Tracking
  // navLevel 0: Header & Tabs, navLevel 1: Table Rows / Interactive Elements
  const [focusedTabIndex, setFocusedTabIndex] = useState(0);
  const [focusedRowIndex, setFocusedRowIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const TABS = useMemo(() => [
    { id: 'ROOM_TYPES', label: 'Room Types', count: roomTypesData.length, icon: BedDouble },
    { id: 'RATES', label: 'Rates', count: ratePlansData.length, icon: Tag },
    { id: 'ROOMS', label: 'Rooms', count: 60, icon: DoorOpen },
    { id: 'ONLINE_PLANS', label: 'Online Plans', count: otaPlansData.length, icon: Globe },
    { id: 'ADD_ONS', label: 'Add-ons', count: addOnsData.length, icon: Sparkles }
  ], [roomTypesData, ratePlansData, otaPlansData, addOnsData]);

  // Sync activeTab with focusedTabIndex
  useEffect(() => {
    const currentIdx = TABS.findIndex((t) => t.id === activeTab);
    if (currentIdx !== -1) {
      setFocusedTabIndex(currentIdx);
    }
  }, [activeTab, TABS]);

  // Toast Notification helper
  const showToast = (msg) => {
    setToastMessage(msg);
    notify(msg, 'success');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Save All state to LocalStorage
  const handleSaveAll = () => {
    try {
      localStorage.setItem('moliaan_room_types_data', JSON.stringify(roomTypesData));
      localStorage.setItem('hotel_room_rates_data', JSON.stringify(roomTypesData));
      localStorage.setItem('hotel_rate_plans_data', JSON.stringify(ratePlansData));
      localStorage.setItem('hotel_ota_plans_data', JSON.stringify(otaPlansData));
      localStorage.setItem('hotel_addons_data', JSON.stringify(addOnsData));
      showToast('All Room Rates & Types configurations successfully persisted to PMS!');
    } catch {
      notify('Failed to save to local storage', 'error');
    }
  };

  // Keyboard spatial navigation engine
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If modal is open, let modal own escape key
      if (isAddModalOpen || isPlanModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsAddModalOpen(false);
          setIsPlanModalOpen(false);
        }
        return;
      }

      // 1. Esc: Back to Settings
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/settings');
        return;
      }

      // 2. F8: Save All Configurations
      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveAll();
        return;
      }

      // 3. F5: Focus Search
      if (e.key === 'F5') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      // 4. Arrow Navigation across Tabs (Horizontal Ribbon)
      if (e.key === 'ArrowRight' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        const nextIdx = (focusedTabIndex + 1) % TABS.length;
        setFocusedTabIndex(nextIdx);
        setActiveTab(TABS[nextIdx].id);
        setFocusedRowIndex(0);
        return;
      }

      if (e.key === 'ArrowLeft' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        const prevIdx = (focusedTabIndex - 1 + TABS.length) % TABS.length;
        setFocusedTabIndex(prevIdx);
        setActiveTab(TABS[prevIdx].id);
        setFocusedRowIndex(0);
        return;
      }

      // 5. ArrowDown / ArrowUp for Table Rows
      if (e.key === 'ArrowDown' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setFocusedRowIndex((prev) => Math.min(prev + 1, filteredRoomTypes.length - 1));
        return;
      }

      if (e.key === 'ArrowUp' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setFocusedRowIndex((prev) => Math.max(prev - 1, 0));
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isAddModalOpen,
    isPlanModalOpen,
    focusedTabIndex,
    focusedRowIndex,
    TABS,
    navigate,
    roomTypesData,
    ratePlansData,
    otaPlansData,
    addOnsData
  ]);

  // Filtered Room Types
  const filteredRoomTypes = useMemo(() => {
    return roomTypesData.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'All' ? true : item.status === statusFilter;
      const matchBeds =
        bedFilter === 'All'
          ? true
          : bedFilter === '1 Bed'
          ? item.noOfBeds === 1
          : bedFilter === '2 Beds'
          ? item.noOfBeds === 2
          : item.noOfBeds >= 3;
      return matchSearch && matchStatus && matchBeds;
    });
  }, [roomTypesData, searchQuery, statusFilter, bedFilter]);

  // Open Add Room Type Drawer
  const handleOpenAddModal = () => {
    setEditingRoomTypeId(null);
    setEditRoomForm({
      name: '',
      code: '',
      baseAdult: 2,
      maxAdult: 3,
      baseChild: 0,
      maxChild: 0,
      roomPrice: 1500,
      extraAdultPrice: 400,
      extraChildPrice: 300,
      roomSize: 140,
      sizeUnit: 'Sq. Ft',
      noOfBeds: 1,
      bedType: 'Large bed (King size)',
      status: 'Active',
      description: '',
      visibleOnDirectWebsite: true,
      otaChannels: {
        oyo: { enabled: true, markup: '0%' },
        mmt: { enabled: true, markup: '+10%' },
        bookingCom: { enabled: true, markup: '+15%' },
        agoda: { enabled: false, markup: '0%' }
      }
    });
    setIsAddModalOpen(true);
  };

  // Open Edit Room Type Drawer
  const handleOpenEditModal = (item) => {
    setEditingRoomTypeId(item.id);
    setEditRoomForm({
      name: item.name || '',
      code: item.code || (item.name ? item.name.substring(0, 3).toUpperCase() : ''),
      baseAdult: item.baseOccupancy?.adult ?? 2,
      baseChild: item.baseOccupancy?.child ?? 0,
      maxAdult: item.maxOccupancy?.adult ?? 3,
      maxChild: item.maxOccupancy?.child ?? 0,
      roomPrice: item.price?.room ?? 1500,
      extraAdultPrice: item.price?.extraAdult ?? 400,
      extraChildPrice: item.price?.extraChild ?? 300,
      roomSize: item.roomSize ?? 140,
      sizeUnit: item.sizeUnit || 'Sq. Ft',
      noOfBeds: item.noOfBeds ?? 1,
      bedType: item.bedType || 'Large bed (King size)',
      status: item.status || 'Active',
      description: item.description || '',
      visibleOnDirectWebsite: item.visibleOnDirectWebsite !== undefined ? item.visibleOnDirectWebsite : true,
      otaChannels: {
        oyo: {
          enabled: item.otaChannels?.oyo?.enabled ?? true,
          markup: item.otaChannels?.oyo?.markup || '0%'
        },
        mmt: {
          enabled: item.otaChannels?.mmt?.enabled ?? true,
          markup: item.otaChannels?.mmt?.markup || '+10%'
        },
        bookingCom: {
          enabled: item.otaChannels?.bookingCom?.enabled ?? true,
          markup: item.otaChannels?.bookingCom?.markup || '+15%'
        },
        agoda: {
          enabled: item.otaChannels?.agoda?.enabled ?? false,
          markup: item.otaChannels?.agoda?.markup || '0%'
        }
      }
    });
    setIsAddModalOpen(true);
  };

  // Save Room Type and Persist to localStorage
  const handleSaveRoomType = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (!editRoomForm.name.trim()) {
      notify('Please enter a valid room type name', 'warning');
      return;
    }

    let updatedList;
    if (editingRoomTypeId) {
      // Edit mode
      updatedList = roomTypesData.map((item) =>
        item.id === editingRoomTypeId
          ? {
              ...item,
              name: editRoomForm.name,
              code: editRoomForm.code || editRoomForm.name.substring(0, 3).toUpperCase(),
              baseOccupancy: { adult: Number(editRoomForm.baseAdult), child: Number(editRoomForm.baseChild) },
              maxOccupancy: { adult: Number(editRoomForm.maxAdult), child: Number(editRoomForm.maxChild) },
              roomSize: Number(editRoomForm.roomSize) || 0,
              sizeUnit: editRoomForm.sizeUnit,
              noOfBeds: Number(editRoomForm.noOfBeds),
              bedType: editRoomForm.bedType,
              price: {
                room: Number(editRoomForm.roomPrice),
                extraAdult: Number(editRoomForm.extraAdultPrice),
                extraChild: Number(editRoomForm.extraChildPrice)
              },
              status: editRoomForm.status,
              description: editRoomForm.description,
              visibleOnDirectWebsite: editRoomForm.visibleOnDirectWebsite,
              otaChannels: editRoomForm.otaChannels
            }
          : item
      );
      setRoomTypesData(updatedList);
      showToast(`Updated "${editRoomForm.name}" & synchronized OTA distribution!`);
    } else {
      // Add mode
      const newId = Date.now();
      const newRoomType = {
        id: newId,
        name: editRoomForm.name,
        code: editRoomForm.code || editRoomForm.name.substring(0, 3).toUpperCase(),
        baseOccupancy: { adult: Number(editRoomForm.baseAdult), child: Number(editRoomForm.baseChild) },
        maxOccupancy: { adult: Number(editRoomForm.maxAdult), child: Number(editRoomForm.maxChild) },
        roomSize: Number(editRoomForm.roomSize) || 0,
        sizeUnit: editRoomForm.sizeUnit,
        noOfBeds: Number(editRoomForm.noOfBeds),
        bedType: editRoomForm.bedType,
        price: {
          room: Number(editRoomForm.roomPrice),
          extraAdult: Number(editRoomForm.extraAdultPrice),
          extraChild: Number(editRoomForm.extraChildPrice)
        },
        status: editRoomForm.status,
        description: editRoomForm.description,
        visibleOnDirectWebsite: editRoomForm.visibleOnDirectWebsite,
        otaChannels: editRoomForm.otaChannels
      };
      updatedList = [...roomTypesData, newRoomType];
      setRoomTypesData(updatedList);
      showToast(`Created new room type "${editRoomForm.name}"!`);
    }

    try {
      localStorage.setItem('moliaan_room_types_data', JSON.stringify(updatedList));
      localStorage.setItem('hotel_room_rates_data', JSON.stringify(updatedList));
    } catch (err) {
      console.error('Storage save error', err);
    }

    setIsAddModalOpen(false);
  };

  // Delete Room Type
  const handleDeleteRoomType = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      setRoomTypesData((prev) => {
        const updated = prev.filter((r) => r.id !== id);
        try {
          localStorage.setItem('moliaan_room_types_data', JSON.stringify(updated));
          localStorage.setItem('hotel_room_rates_data', JSON.stringify(updated));
        } catch {}
        return updated;
      });
      showToast(`Deleted category "${name}"`);
    }
  };

  // Toggle Room Type Status
  const handleToggleStatus = (id) => {
    setRoomTypesData((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r));
      try {
        localStorage.setItem('moliaan_room_types_data', JSON.stringify(updated));
        localStorage.setItem('hotel_room_rates_data', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Quick Room Inventory (60 Rooms Mock Data)
  const physicalRooms = useMemo(() => {
    const list = [];
    for (let f = 1; f <= 4; f++) {
      const floorName = f === 1 ? 'Ground Floor' : f === 2 ? 'First Floor' : f === 3 ? 'Second Floor' : 'Third Floor';
      for (let r = 1; r <= 15; r++) {
        const roomNo = `${f}0${r < 10 ? '0' + r : r}`;
        const typeIndex = (r - 1) % roomTypesData.length;
        const assignedType = roomTypesData[typeIndex]?.name || 'Deluxe Room';
        list.push({
          number: roomNo,
          floor: floorName,
          type: assignedType,
          status: r % 4 === 0 ? 'Occupied' : r % 5 === 0 ? 'Dirty' : 'Available'
        });
      }
    }
    return list;
  }, [roomTypesData]);

  return (
    <div
      ref={containerRef}
      className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f8fafc] p-3 gap-2 font-sans text-slate-800 antialiased"
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 1. TOP HEADER & EXECUTIVE ACTION CONTROLS (Shrink-0)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-visible shrink-0">
        <div>
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-0.5 font-medium">
            <span
              onClick={() => navigate('/settings')}
              className="hover:text-blue-600 cursor-pointer transition-colors"
            >
              Settings
            </span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span
              onClick={() => navigate('/settings/rooms')}
              className="hover:text-blue-600 cursor-pointer transition-colors"
            >
              Room Settings
            </span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-slate-900 font-semibold">Room Rates & Types Suite</span>
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Room Rates & Types Management
            </h1>
            <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Rate Engine v2.4
            </span>
          </div>
        </div>

        {/* Header Right Action Strip */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-2xs transition-all cursor-pointer"
            title="Navigate back to Settings (Esc)"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back (Esc)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Create New Room Type"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Add Room Type</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Save all configurations (F8)"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save All (F8)</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
       * 2. HORIZONTAL 5-TAB RIBBON (Shrink-0, Zero Page Scroll)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-1.5 shadow-2xs flex items-center justify-between gap-2 overflow-x-auto shrink-0">
        <div className="flex items-center gap-1.5">
          {TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isFocused = focusedTabIndex === idx;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setFocusedTabIndex(idx);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                } ${isFocused ? FOCUS_RING_CLASS : ''}`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Global Seasonality Coefficient Indicator */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-500 pr-2">
          <span className="text-[11px] text-slate-400">Weekend Surge:</span>
          <span className="text-emerald-700 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            +{weekendMarkup}
          </span>
        </div>
      </div>

      {/* =========================================================================
       * 3. SCROLLABLE MIDDLE WORKSTATION (flex-1 min-h-0 overflow-y-auto)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
        {/* =====================================================================
         * TAB 1: ROOM TYPES (1:1 Reference Match Table)
         * ===================================================================== */}
        {activeTab === 'ROOM_TYPES' && (
          <div className="space-y-3">
            {/* Top KPI Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Categories</p>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">{roomTypesData.length} Tiers</h3>
                  <p className="text-[10px] text-emerald-600 font-medium">100% Configured</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <BedDouble className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Active Inventory</p>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">
                    {roomTypesData.filter((r) => r.status === 'Active').length} Active
                  </h3>
                  <p className="text-[10px] text-blue-600 font-medium">Sellable on Channels</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Base Tariff Range</p>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">₹500 - ₹2,500</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Avg: ₹1,375 / night</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Tag className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Bed Units</p>
                  <h3 className="text-lg font-black text-slate-900 mt-0.5">
                    {roomTypesData.reduce((acc, r) => acc + (r.noOfBeds || 1), 0)} Beds
                  </h3>
                  <p className="text-[10px] text-purple-600 font-medium">Multi-Occupancy Ready</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  <Users className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Search Input with F5 badge */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Room Type or Code (F5)..."
                    className="bg-slate-50 border border-slate-300 rounded-lg text-xs py-1.5 pl-8 pr-8 text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:bg-white focus:border-blue-500 w-56 sm:w-64"
                  />
                  <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded border border-slate-200">
                    F5
                  </kbd>
                </div>

                {/* Status Dropdown (MoliaanSelect) */}
                <div className="w-36">
                  <MoliaanSelect
                    value={statusFilter}
                    onChange={(val) => setStatusFilter(val)}
                    options={[
                      { value: 'All', label: 'All Statuses' },
                      { value: 'Active', label: 'Active Only' },
                      { value: 'Inactive', label: 'Inactive Only' }
                    ]}
                    size="sm"
                  />
                </div>

                {/* Bed Filter Dropdown (MoliaanSelect) */}
                <div className="w-36">
                  <MoliaanSelect
                    value={bedFilter}
                    onChange={(val) => setBedFilter(val)}
                    options={[
                      { value: 'All', label: 'All Bed Counts' },
                      { value: '1 Bed', label: '1 Bed' },
                      { value: '2 Beds', label: '2 Beds' },
                      { value: '3+ Beds', label: '3+ Beds' }
                    ]}
                    size="sm"
                  />
                </div>
              </div>

              <div className="text-xs text-slate-500 font-medium">
                Showing <strong className="text-slate-900">{filteredRoomTypes.length}</strong> of{' '}
                <strong className="text-slate-900">{roomTypesData.length}</strong> Room Types
              </div>
            </div>

            {/* Main Room Types Table (Exact 1:1 Match to Screenshot Reference) */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4 font-bold">Name</th>
                      <th className="py-3 px-4 font-bold">Base Occupancy</th>
                      <th className="py-3 px-4 font-bold">Max Occupancy</th>
                      <th className="py-3 px-4 font-bold">No of Beds</th>
                      <th className="py-3 px-4 font-bold">Price Details</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRoomTypes.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-400">
                          <BedDouble className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-semibold text-slate-600">No Room Types found</p>
                          <p className="text-[11px] mt-0.5">Try clearing the search query or filters</p>
                        </td>
                      </tr>
                    ) : (
                      filteredRoomTypes.map((item, idx) => {
                        const isFocusedRow = idx === focusedRowIndex;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setFocusedRowIndex(idx)}
                            className={`transition-colors cursor-pointer ${
                              isFocusedRow ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                            }`}
                          >
                            {/* 1. Name & Dimensions */}
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center font-mono font-bold text-xs text-blue-700 shrink-0">
                                  {item.code || item.name.substring(0, 3).toUpperCase()}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-900 block text-xs">
                                    {item.name}
                                  </span>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    {item.roomSize && (
                                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200/60">
                                        {item.roomSize} {item.sizeUnit || 'Sq. Ft'}
                                      </span>
                                    )}
                                    {item.description && (
                                      <span className="text-[10px] text-slate-400 truncate max-w-xs block">
                                        {item.description}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* 2. Base Occupancy */}
                            <td className="py-3 px-4 text-slate-700">
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                {item.baseOccupancy.adult} Adult{item.baseOccupancy.adult > 1 ? 's' : ''}
                                {item.baseOccupancy.child > 0 && `, ${item.baseOccupancy.child} Child`}
                              </span>
                            </td>

                            {/* 3. Max Occupancy */}
                            <td className="py-3 px-4 text-slate-700">
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <Users className="w-3.5 h-3.5 text-blue-500" />
                                {item.maxOccupancy.adult} Adult{item.maxOccupancy.adult > 1 ? 's' : ''}
                                {item.maxOccupancy.child > 0 && `, ${item.maxOccupancy.child} Child`}
                              </span>
                            </td>

                            {/* 4. No of Beds */}
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                                <span>{item.noOfBeds} Bed{item.noOfBeds > 1 ? 's' : ''}</span>
                                <span className="text-[10px] font-normal text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                  {item.bedType || '1 King Bed'}
                                </span>
                              </div>
                            </td>

                            {/* 5. Price Breakdown & OTA Channels */}
                            <td className="py-3 px-4">
                              <div className="space-y-0.5 font-mono text-xs">
                                <div className="font-bold text-slate-900">
                                  Room: <span className="text-blue-700 font-black">₹{item.price.room.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  Ex. Adult: ₹{item.price.extraAdult} | Ex. Child: ₹{item.price.extraChild}
                                </div>
                                {/* Connected OTAs Distribution Badges */}
                                {item.otaChannels && (
                                  <div className="flex flex-wrap gap-1 pt-1 font-sans">
                                    {item.visibleOnDirectWebsite && (
                                      <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded" title="Brand Booking Engine">
                                        Direct
                                      </span>
                                    )}
                                    {item.otaChannels.mmt?.enabled && (
                                      <span className="text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.2 rounded" title="MakeMyTrip">
                                        MMT {item.otaChannels.mmt.markup}
                                      </span>
                                    )}
                                    {item.otaChannels.bookingCom?.enabled && (
                                      <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.2 rounded" title="Booking.com">
                                        B.com {item.otaChannels.bookingCom.markup}
                                      </span>
                                    )}
                                    {item.otaChannels.oyo?.enabled && (
                                      <span className="text-[9px] font-bold bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded" title="OYO">
                                        OYO {item.otaChannels.oyo.markup}
                                      </span>
                                    )}
                                    {item.otaChannels.agoda?.enabled && (
                                      <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded" title="Agoda">
                                        Agoda {item.otaChannels.agoda.markup}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* 6. Status */}
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleStatus(item.id);
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                                  item.status === 'Active'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                {item.status}
                              </button>
                            </td>

                            {/* 7. Actions */}
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenEditModal(item);
                                  }}
                                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 text-slate-600 transition-colors cursor-pointer"
                                  title="Edit Room Type"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteRoomType(item.id, item.name);
                                  }}
                                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 text-slate-400 transition-colors cursor-pointer"
                                  title="Delete Category"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 2: RATES & MEAL PLANS (EP, CP, MAP, AP)
         * ===================================================================== */}
        {activeTab === 'RATES' && (
          <div className="space-y-3">
            {/* Rates Strategy Banner */}
            <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200 block">
                  Master Rate Matrix
                </span>
                <h3 className="text-base font-bold mt-0.5">Meal Plans & Dynamic Pricing Engine</h3>
                <p className="text-xs text-blue-100/80 mt-1 max-w-xl">
                  Configure European (EP), Continental (CP), Modified American (MAP), and American (AP) plans with automatic markup distribution across all room tiers.
                </p>
              </div>

              {/* Weekend Markup Configuration */}
              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/20 space-y-1.5 min-w-[200px]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200 block">
                  Weekend Surge (Fri/Sat)
                </span>
                <div className="w-full">
                  <MoliaanSelect
                    value={weekendMarkup}
                    onChange={(val) => {
                      setWeekendMarkup(val);
                      showToast(`Weekend markup set to ${val}`);
                    }}
                    options={['0%', '10%', '15%', '20%', '25%']}
                    size="sm"
                    className="w-full text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Rate Plans List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ratePlansData.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-700 text-sm">
                        {plan.code}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{plan.name}</h4>
                        <span className="text-[11px] text-emerald-700 font-semibold block">
                          {plan.inclusion}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {plan.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {plan.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Meal Add-on Markup:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {plan.markupAmount === 0 ? 'Base Tariff (₹0)' : `+ ₹${plan.markupAmount} / pax`}
                    </span>
                  </div>

                  {/* Calculated Rates for each Room Type */}
                  <div className="pt-2 border-t border-slate-100 space-y-1 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Effective Tariff Matrix
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 font-mono">
                      {roomTypesData.map((room) => (
                        <div key={room.id} className="bg-slate-50 px-2 py-1 rounded border border-slate-200/60 flex justify-between">
                          <span className="text-slate-600 truncate mr-2">{room.name}:</span>
                          <span className="font-bold text-slate-900">
                            ₹{(room.price.room + plan.markupAmount * room.baseOccupancy.adult).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 3: ROOMS INVENTORY MAPPING (60 Rooms Matrix)
         * ===================================================================== */}
        {activeTab === 'ROOMS' && (
          <div className="space-y-3">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Physical Room Type Inventory Mapping</h3>
                <p className="text-xs text-slate-500">60 physical rooms across 4 floors mapped to master categories</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/rooms')}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>Open Live Room Rack (/rooms)</span>
              </button>
            </div>

            {/* Room Matrix Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
              {physicalRooms.map((room) => (
                <div
                  key={room.number}
                  className="bg-white border border-slate-200/90 rounded-xl p-2.5 shadow-2xs hover:border-blue-400 transition-all space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-slate-900">{room.number}</span>
                    <span className={`w-2 h-2 rounded-full ${room.status === 'Occupied' ? 'bg-rose-500' : room.status === 'Dirty' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  </div>
                  <span className="font-semibold text-slate-700 block truncate text-[11px]" title={room.type}>
                    {room.type}
                  </span>
                  <span className="text-[10px] text-slate-400 block">{room.floor}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 4: ONLINE PLANS (OTA Channel Distribution)
         * ===================================================================== */}
        {activeTab === 'ONLINE_PLANS' && (
          <div className="space-y-3">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2">
              <h3 className="font-bold text-sm text-slate-900">Online OTA & Channel Manager Sync</h3>
              <p className="text-xs text-slate-500">
                Configure rate parity, commission structures, and automatic markup overrides for online distribution channels.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {otaPlansData.map((ota) => (
                <div
                  key={ota.id}
                  className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-5 h-5 text-blue-600" />
                      <h4 className="font-bold text-sm text-slate-900">{ota.channel}</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {ota.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">OTA Commission:</span>
                      <span className="font-mono font-bold text-slate-900">{ota.commission}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Rack Markup:</span>
                      <span className="font-mono font-bold text-blue-700">+{ota.markup}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Parity Rule:</span>
                      <span className="font-semibold text-slate-800">{ota.parity}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => showToast(`Sync triggered for ${ota.channel}`)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold py-1.5 rounded-lg text-xs border border-slate-200 transition-colors"
                    >
                      Push Rates
                    </button>
                    <button
                      type="button"
                      onClick={() => showToast(`Settings opened for ${ota.channel}`)}
                      className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold py-1.5 rounded-lg text-xs border border-blue-200 transition-colors"
                    >
                      Configure
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 5: ADD-ONS & EXTRA SERVICES CATALOG
         * ===================================================================== */}
        {activeTab === 'ADD_ONS' && (
          <div className="space-y-3">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Add-ons & Ancillary Services Catalog</h3>
                <p className="text-xs text-slate-500">Extra beds, dining upgrades, transfers, and guest services</p>
              </div>
              <button
                type="button"
                onClick={() => showToast('Add-on creation modal opened')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add New Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {addOnsData.map((addon) => (
                <div
                  key={addon.id}
                  className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs space-y-2.5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{addon.name}</h4>
                      <span className="text-[10px] text-slate-400 font-medium">{addon.category}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {addon.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Billing Structure:</span>
                      <span className="font-semibold text-slate-800">{addon.billingType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Applicable GST:</span>
                      <span className="font-mono font-bold text-slate-700">{addon.taxPercent}%</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-100">
                      <span className="text-slate-600 font-semibold">Price Before Tax:</span>
                      <span className="font-mono font-black text-slate-950 text-sm">
                        ₹{addon.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => showToast(`Edited ${addon.name}`)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold py-1.5 rounded-lg text-xs border border-slate-200 transition-colors"
                    >
                      Edit Rate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddOnsData((prev) =>
                          prev.map((a) => (a.id === addon.id ? { ...a, status: a.status === 'Active' ? 'Inactive' : 'Active' } : a))
                        );
                        showToast(`Toggled ${addon.name} status`);
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-600 font-semibold rounded-lg text-xs border border-slate-200 transition-colors"
                    >
                      Toggle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * 4. BOTTOM KEYBOARD SHORTCUTS & AUDIT STRIP (Shrink-0, Zero Page Scroll)
       * ========================================================================= */}
      <footer className="bg-white border border-slate-200/90 rounded-xl px-4 py-2 shadow-2xs flex flex-wrap items-center justify-between text-xs text-slate-600 shrink-0 gap-2 select-none">
        <div className="flex items-center gap-3 flex-wrap font-medium">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hotkeys:</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">←/→</kbd>
            Switch Tabs
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">↑/↓</kbd>
            Navigate Rows
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">F5</kbd>
            Search
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">F8</kbd>
            Save All
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-[10px] text-slate-700 shadow-2xs">Esc</kbd>
            Back to Settings
          </span>
        </div>

        <div className="flex items-center gap-3 font-semibold text-[11px]">
          <span className="text-slate-500">Live Status:</span>
          <span className="text-[#15803d]">Categories: {roomTypesData.length}</span>
          <span className="text-[#1d4ed8]">Plans: {ratePlansData.length}</span>
          <span className="text-[#ea580c]">Add-ons: {addOnsData.length}</span>
          <span className="text-slate-500 font-bold border-l pl-2 border-slate-200">
            Total Inventory: 60 Rooms
          </span>
        </div>
      </footer>

      {/* =========================================================================
       * 5. EDIT / ADD ROOM TYPE SLIDE-OVER DRAWER WITH OTA DISTRIBUTION MANAGER
       * ========================================================================= */}
      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-in slide-in-from-right duration-200"
          >
            {/* Drawer Header - Pinned */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 border border-blue-200 text-blue-800 flex items-center justify-center font-bold shadow-2xs">
                  <BedDouble className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">
                      {editingRoomTypeId ? `Edit Room Type: ${editRoomForm.name || 'Category'}` : 'Add New Room Type'}
                    </h3>
                    {editingRoomTypeId && (
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                        {editRoomForm.code || 'CAT'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Room specifications, base occupancy, tariffs & multi-channel OTA distribution
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                title="Close Drawer (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body - Scrollable Form Body */}
            <form id="edit-room-type-form" onSubmit={handleSaveRoomType} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-slate-700">
              {/* 1. General Info & Dimensions */}
              <div className="space-y-3">
                <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <BedDouble className="w-4 h-4 text-blue-600" />
                  <span>General Information & Room Dimensions</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                      Room Type Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={editRoomForm.name}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, name: e.target.value })}
                      placeholder="e.g. Deluxe Room"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/50 focus:bg-white transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                      Category Code
                    </label>
                    <input
                      type="text"
                      value={editRoomForm.code}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. DLX"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono uppercase text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/50 focus:bg-white transition-all font-bold"
                    />
                  </div>
                </div>

                {/* Dimensions & Beds Layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Room Size + Size Unit */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                      Room Size & Area
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="10"
                        value={editRoomForm.roomSize}
                        onChange={(e) => setEditRoomForm({ ...editRoomForm, roomSize: Math.max(0, Number(e.target.value)) })}
                        placeholder="140"
                        className="w-1/2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 focus:bg-white"
                      />
                      <div className="w-1/2">
                        <MoliaanSelect
                          value={editRoomForm.sizeUnit}
                          onChange={(val) => setEditRoomForm({ ...editRoomForm, sizeUnit: val })}
                          options={SIZE_UNIT_OPTIONS}
                          size="md"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bed Configuration */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                      No of Beds & Layout
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={editRoomForm.noOfBeds}
                        onChange={(e) => setEditRoomForm({ ...editRoomForm, noOfBeds: Math.max(1, Number(e.target.value)) })}
                        className="w-20 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 focus:bg-white"
                      />
                      <div className="flex-1">
                        <MoliaanSelect
                          value={editRoomForm.bedType}
                          onChange={(val) => setEditRoomForm({ ...editRoomForm, bedType: val })}
                          options={BED_TYPE_OPTIONS}
                          size="md"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Dropdown */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                    Room Category Status
                  </label>
                  <MoliaanSelect
                    value={editRoomForm.status}
                    onChange={(val) => setEditRoomForm({ ...editRoomForm, status: val })}
                    options={STATUS_OPTIONS}
                    size="md"
                  />
                </div>
              </div>

              {/* 2. Occupancy Limits */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-600" />
                    Occupancy Capacity & Rules
                  </span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    Configures standard guest quotas and maximum thresholds
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Base Occupancy */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200/90 space-y-2">
                    <span className="font-bold text-slate-800 block text-[11px] uppercase">
                      Base Occupancy (Standard Tariff)
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block mb-0.5">Base Adults</span>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={editRoomForm.baseAdult}
                          onChange={(e) => setEditRoomForm({ ...editRoomForm, baseAdult: Math.max(1, Number(e.target.value)) })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block mb-0.5">Base Children</span>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={editRoomForm.baseChild}
                          onChange={(e) => setEditRoomForm({ ...editRoomForm, baseChild: Math.max(0, Number(e.target.value)) })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Max Occupancy */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200/90 space-y-2">
                    <span className="font-bold text-slate-800 block text-[11px] uppercase">
                      Max Occupancy (Hard Cap)
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block mb-0.5">Max Adults</span>
                        <input
                          type="number"
                          min="1"
                          max="15"
                          value={editRoomForm.maxAdult}
                          onChange={(e) => setEditRoomForm({ ...editRoomForm, maxAdult: Math.max(1, Number(e.target.value)) })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block mb-0.5">Max Children</span>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={editRoomForm.maxChild}
                          onChange={(e) => setEditRoomForm({ ...editRoomForm, maxChild: Math.max(0, Number(e.target.value)) })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Base Tariff & Surcharges (₹) */}
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-200/80 space-y-3">
                <div className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-blue-600" />
                    Base Tariff & Extra Guest Surcharges (₹)
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                    Nightly Rates
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-600 font-bold uppercase tracking-wider block">
                      Base Room Price <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={editRoomForm.roomPrice}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, roomPrice: Math.max(0, Number(e.target.value)) })}
                      placeholder="1500"
                      className="w-full px-3 py-2 rounded-xl border border-blue-300 text-xs font-mono font-black text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-600 font-bold uppercase tracking-wider block">
                      Extra Adult Charge
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editRoomForm.extraAdultPrice}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, extraAdultPrice: Math.max(0, Number(e.target.value)) })}
                      placeholder="400"
                      className="w-full px-3 py-2 rounded-xl border border-blue-300 text-xs font-mono font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-600 font-bold uppercase tracking-wider block">
                      Extra Child Charge
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editRoomForm.extraChildPrice}
                      onChange={(e) => setEditRoomForm({ ...editRoomForm, extraChildPrice: Math.max(0, Number(e.target.value)) })}
                      placeholder="300"
                      className="w-full px-3 py-2 rounded-xl border border-blue-300 text-xs font-mono font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 4. OTA Channel Visibility & Distribution Manager */}
              <div className="space-y-3.5 bg-gradient-to-b from-slate-50 to-indigo-50/30 p-4 rounded-2xl border border-indigo-200/80">
                <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider">
                        OTA Channel Visibility & Distribution Manager
                      </h4>
                      <p className="text-[10px] text-slate-500">
                        Live two-way rate multiplier & channel sync across connected travel portals
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live 2-Way Sync
                  </span>
                </div>

                {/* Direct Brand Website & Booking Engine Switch */}
                <div className="bg-white p-3.5 rounded-xl border border-blue-200 shadow-2xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs">
                          Direct Website & Booking Engine
                        </span>
                        <span className="text-[9px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">
                          0% Commission
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        Expose on brand portal at base tariff (₹{Number(editRoomForm.roomPrice || 0).toLocaleString('en-IN')})
                      </span>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editRoomForm.visibleOnDirectWebsite}
                      onChange={(e) => setEditRoomForm((prev) => ({ ...prev, visibleOnDirectWebsite: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Connected OTAs List */}
                <div className="space-y-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                    <span>Connected Global Travel Channels</span>
                    <span>Rate Multiplier / Markup</span>
                  </div>

                  {OTA_CHANNEL_CONFIGS.map((ota) => {
                    const channelState = editRoomForm.otaChannels?.[ota.key] || { enabled: false, markup: '0%' };
                    const sellPrice = calculateChannelPrice(editRoomForm.roomPrice, channelState.markup);

                    return (
                      <div
                        key={ota.key}
                        className={`p-3.5 rounded-xl border transition-all ${
                          channelState.enabled
                            ? 'bg-white border-slate-300 shadow-2xs'
                            : 'bg-slate-100/60 border-slate-200 opacity-70'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          {/* Channel Info */}
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-2xs ${ota.badgeBg}`}>
                              {ota.badge}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 text-xs truncate">
                                  {ota.name}
                                </span>
                                <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                                  {ota.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {ota.description}
                              </p>
                            </div>
                          </div>

                          {/* Controls & Price Preview */}
                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                            {/* Sell Price Tag */}
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block font-semibold uppercase">
                                Sell Price
                              </span>
                              <span className={`font-mono font-black text-xs ${channelState.enabled ? 'text-blue-700' : 'text-slate-400 line-through'}`}>
                                ₹{sellPrice.toLocaleString('en-IN')}
                              </span>
                            </div>

                            {/* Markup Dropdown (MoliaanSelect) */}
                            <div className="w-36">
                              <MoliaanSelect
                                value={channelState.markup || '0%'}
                                onChange={(val) => handleUpdateOTAMarkup(ota.key, val)}
                                options={MARKUP_OPTIONS}
                                size="sm"
                                disabled={!channelState.enabled}
                              />
                            </div>

                            {/* Toggle Switch */}
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={channelState.enabled}
                                onChange={() => handleToggleOTAChannel(ota.key)}
                                className="sr-only peer"
                              />
                              <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                            </label>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Channel Summary Strip */}
                <div className="bg-white/80 p-3 rounded-xl border border-indigo-100 flex items-center justify-between text-[11px] text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800">
                      Active Channels:
                    </span>
                    <span className="font-bold text-indigo-700 font-mono">
                      {Object.values(editRoomForm.otaChannels || {}).filter((ch) => ch?.enabled).length} of 4 Connected
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-slate-500">
                      Direct Engine: <strong className={editRoomForm.visibleOnDirectWebsite ? 'text-emerald-700' : 'text-slate-400'}>{editRoomForm.visibleOnDirectWebsite ? 'Live' : 'Hidden'}</strong>
                    </span>
                  </div>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Parity Guard Ready
                  </span>
                </div>
              </div>

              {/* 5. Description & Notes */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                  Guest-Facing Description & Room Highlights
                </label>
                <textarea
                  rows={2}
                  value={editRoomForm.description}
                  onChange={(e) => setEditRoomForm({ ...editRoomForm, description: e.target.value })}
                  placeholder="Enter guest-facing room description, balcony view details, minibar privileges, etc."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed transition-all"
                />
              </div>
            </form>

            {/* Drawer Luxury Fixed Pinned Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50/95 flex items-center justify-between shrink-0 shadow-lg backdrop-blur-xs">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>OTA distribution rates sync automatically to PMS on save</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  form="edit-room-type-form"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingRoomTypeId ? 'Update Room Type' : 'Save Room Type'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomRatesModule;
