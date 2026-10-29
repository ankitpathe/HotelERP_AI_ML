import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../../Context/HotelContext';
import { useAuthContext } from '../../../../Context/AuthProvider';
import {
  BedDouble,
  Receipt,
  Sparkles,
  Layers,
  Building,
  Building2,
  ArrowLeft,
  Save,
  RotateCcw,
  Check,
  Plus,
  Trash2,
  Edit3,
  SlidersHorizontal,
  Wifi,
  Wind,
  Tv,
  Wine,
  Lock,
  Coffee,
  Key,
  ShieldCheck,
  TrendingUp,
  Percent,
  DollarSign,
  Users,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ChevronRight,
  Info,
  X,
  Tag,
  HelpCircle,
  Maximize2,
  Eye,
  CreditCard,
  Flame,
  BadgePercent,
  Globe
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const ROOM_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active & Bookable' },
  { value: 'Maintenance', label: 'Maintenance Hold' },
  { value: 'Inactive', label: 'Inactive / Hidden' },
];

const ADULT_CAPACITY_OPTIONS = [
  { value: '1', label: '1 Adult' },
  { value: '2', label: '2 Adults (Standard Couple)' },
  { value: '3', label: '3 Adults (Triple Sharing)' },
  { value: '4', label: '4 Adults (Family / Group)' },
  { value: '6', label: '6 Adults (Suite Maximum)' },
];

const CHILD_CAPACITY_OPTIONS = [
  { value: '0', label: '0 Children (Adults Only)' },
  { value: '1', label: '1 Child' },
  { value: '2', label: '2 Children' },
  { value: '3', label: '3 Children' },
];

const SURGE_THRESHOLD_OPTIONS = [
  { value: '70', label: '70% Occupancy (Early Surge)' },
  { value: '75', label: '75% Occupancy' },
  { value: '80', label: '80% Occupancy (Optimal Balance)' },
  { value: '85', label: '85% Occupancy' },
  { value: '90', label: '90% Occupancy (High Demand Trigger)' },
];

const CANCELLATION_HOURS_OPTIONS = [
  { value: '12', label: '12 Hours prior to Check-in' },
  { value: '24', label: '24 Hours prior to Check-in (Standard)' },
  { value: '48', label: '48 Hours prior to Check-in (Peak Season)' },
  { value: '72', label: '72 Hours prior to Check-in (Strict)' },
  { value: '0', label: 'Non-Refundable (Guaranteed Tariff)' },
];

const SEASONAL_MULTIPLIER_OPTIONS = [
  { value: '1.0', label: 'Regular Season (Standard 1.00x Tariff)' },
  { value: '1.15', label: 'Corporate Rush Season (1.15x Markup)' },
  { value: '1.25', label: 'Festive & Diwali Season (1.25x Markup)' },
  { value: '1.50', label: 'Peak New Year / Holiday Surge (1.50x Markup)' },
  { value: '0.85', label: 'Monsoon Low Season (0.85x Discount)' },
];

const AMENITY_CATEGORY_OPTIONS = [
  { value: 'Connectivity', label: 'Connectivity & Tech' },
  { value: 'Climate', label: 'Climate & Air Conditioning' },
  { value: 'Entertainment', label: 'Entertainment & Media' },
  { value: 'Refreshment', label: 'Refreshment & Mini-bar' },
  { value: 'Security', label: 'Security & Safe Storage' },
  { value: 'Kitchenette', label: 'Kitchenette & Coffee' },
  { value: 'Bathroom', label: 'Bathroom & Toiletries' },
  { value: 'Wellness', label: 'Wellness & Spa Essentials' },
];

const AMENITY_ICON_OPTIONS = [
  { value: 'Wifi', label: 'Wi-Fi Wireless (Wifi)' },
  { value: 'Wind', label: 'Air Conditioner / Ventilation (Wind)' },
  { value: 'Tv', label: 'Television / Smart Display (Tv)' },
  { value: 'Wine', label: 'Mini-bar / Beverages (Wine)' },
  { value: 'Lock', label: 'Digital RFID Safe (Lock)' },
  { value: 'Coffee', label: 'Coffee & Espresso Maker (Coffee)' },
  { value: 'Sparkles', label: 'Luxury Spa Kit (Sparkles)' },
  { value: 'ShieldCheck', label: 'Sanitized Security Seal (ShieldCheck)' },
];

const ASSIGNED_ROOMS_OPTIONS = [
  { value: 'All Rooms', label: 'All Room Types (Global Standard)' },
  { value: 'Deluxe, Suite', label: 'Deluxe & Executive Suite Only' },
  { value: 'Executive Suite', label: 'Executive Suite Exclusive' },
  { value: 'Super Deluxe', label: 'Super Deluxe Exclusive' },
  { value: 'Standard Room', label: 'Standard Room Only' },
];

const FLOOR_OPTIONS = [
  { value: 'Ground Floor', label: 'Ground Floor (Level 0)' },
  { value: '1st Floor', label: '1st Floor (Level 1)' },
  { value: '2nd Floor', label: '2nd Floor (Level 2)' },
  { value: '3rd Floor', label: '3rd Floor (Level 3 - Suites)' },
  { value: '4th Floor', label: '4th Floor (Level 4)' },
  { value: 'Rooftop Lounge', label: 'Rooftop / Sky Terrace' },
];

const LOCK_TYPE_OPTIONS = [
  { value: 'Orbita RFID Mifare', label: 'Orbita RFID Mifare 13.56 MHz' },
  { value: 'VingCard Assa Abloy', label: 'VingCard Assa Abloy Visionline RFID' },
  { value: 'Dormakaba Saflok', label: 'Dormakaba Saflok Quantum BLE' },
  { value: 'Smart BLE / Keypad', label: 'Smart BLE Mobile Digital Keypad' },
  { value: 'Traditional Brass Key', label: 'Traditional Heavy Brass Master Key' },
];

const FLOOR_STATUS_OPTIONS = [
  { value: 'Operational', label: 'Operational & Guest Ready' },
  { value: 'Renovation', label: 'Under Renovation / Painting' },
  { value: 'Maintenance', label: 'Scheduled Lock Maintenance' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_ROOM_TYPES = [
  { id: 1, name: 'Deluxe Room', code: 'DLX', basePrice: 2400, capacityAdults: 2, capacityKids: 1, totalRooms: 12, status: 'Active', isOtaEnabled: true, otaChannels: ['OYO', 'MMT', 'BOOKING_COM'], otaDynamicRate: 2600 },
  { id: 2, name: 'Super Deluxe', code: 'SDX', basePrice: 3800, capacityAdults: 2, capacityKids: 2, totalRooms: 8, status: 'Active', isOtaEnabled: true, otaChannels: ['OYO', 'MMT', 'BOOKING_COM'], otaDynamicRate: 4100 },
  { id: 3, name: 'Executive Suite', code: 'STE', basePrice: 6200, capacityAdults: 4, capacityKids: 2, totalRooms: 4, status: 'Active', isOtaEnabled: true, otaChannels: ['OYO', 'MMT', 'BOOKING_COM'], otaDynamicRate: 6700 },
  { id: 4, name: 'Standard Room', code: 'STD', basePrice: 1800, capacityAdults: 2, capacityKids: 0, totalRooms: 6, status: 'Active', isOtaEnabled: false, otaChannels: ['Walk-In'], otaDynamicRate: 1800 }
];

const DEFAULT_PRICING_RULES = {
  weekendMarkupPercent: '15',
  applyWeekendDays: ['Friday', 'Saturday'],
  enableDynamicSurge: true,
  surgeThresholdPercent: '80',
  surgeIncreasePercent: '20',
  corporateDiscountPercent: '10',
  extraBedCharge: '800',
  childAbove6Charge: '400',
  cancellationFreeHours: '24',
  seasonalMultiplier: '1.0'
};

const DEFAULT_AMENITIES_LIST = [
  { id: 1, name: 'High-speed Wi-Fi', category: 'Connectivity', icon: 'Wifi', isFree: true, assignedRooms: 'All Rooms' },
  { id: 2, name: 'Split Air Conditioner', category: 'Climate', icon: 'Wind', isFree: true, assignedRooms: 'All Rooms' },
  { id: 3, name: '55" 4K Smart TV', category: 'Entertainment', icon: 'Tv', isFree: true, assignedRooms: 'Deluxe, Suite' },
  { id: 4, name: 'Mini-Bar & Snacks', category: 'Refreshment', icon: 'Wine', isFree: false, assignedRooms: 'Executive Suite' },
  { id: 5, name: 'Digital RFID Safe Box', category: 'Security', icon: 'Lock', isFree: true, assignedRooms: 'All Rooms' },
  { id: 6, name: 'Espresso Coffee Maker', category: 'Kitchenette', icon: 'Coffee', isFree: false, assignedRooms: 'Executive Suite' }
];

const DEFAULT_FLOOR_WING_MAPPING = [
  { id: 1, floorNumber: '1st Floor', wing: 'East Wing', roomsRange: '101 - 110', lockType: 'Orbita RFID Mifare', status: 'Operational' },
  { id: 2, floorNumber: '1st Floor', wing: 'West Wing', roomsRange: '111 - 120', lockType: 'Orbita RFID Mifare', status: 'Operational' },
  { id: 3, floorNumber: '2nd Floor', wing: 'East Wing', roomsRange: '201 - 210', lockType: 'Orbita RFID Mifare', status: 'Operational' },
  { id: 4, floorNumber: '2nd Floor', wing: 'West Wing', roomsRange: '211 - 220', lockType: 'Orbita RFID Mifare', status: 'Operational' },
  { id: 5, floorNumber: '3rd Floor', wing: 'Penthouse / Suites', roomsRange: '301 - 304', lockType: 'Smart BLE / Keypad', status: 'Operational' }
];

// Helper to render lucide icon dynamically
const renderAmenityIcon = (iconName, className = 'w-4 h-4 text-blue-600') => {
  switch (iconName) {
    case 'Wifi': return <Wifi className={className} />;
    case 'Wind': return <Wind className={className} />;
    case 'Tv': return <Tv className={className} />;
    case 'Wine': return <Wine className={className} />;
    case 'Lock': return <Lock className={className} />;
    case 'Coffee': return <Coffee className={className} />;
    case 'ShieldCheck': return <ShieldCheck className={className} />;
    default: return <Sparkles className={className} />;
  }
};

/* =========================================================================
 * MAIN MODULE: RoomSettingsModule
 * ========================================================================= */
export default function RoomSettingsModule() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useHotelContext();
  const { user } = useAuthContext();

  // Active Tab: 'ROOM_TYPES' | 'PRICING_RULES' | 'AMENITIES' | 'FLOOR_WING'
  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'ROOM_TYPES';
  });

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state?.tab]);

  // Master State with LocalStorage Persistence
  const [roomTypes, setRoomTypes] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_room_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.roomTypes && Array.isArray(parsed.roomTypes)) return parsed.roomTypes;
      }
    } catch (e) {
      console.warn('Could not read roomTypes', e);
    }
    return DEFAULT_ROOM_TYPES;
  });

  const [pricingRules, setPricingRules] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_room_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.pricingRules) return { ...DEFAULT_PRICING_RULES, ...parsed.pricingRules };
      }
    } catch (e) {
      console.warn('Could not read pricingRules', e);
    }
    return DEFAULT_PRICING_RULES;
  });

  const [amenitiesList, setAmenitiesList] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_room_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.amenitiesList && Array.isArray(parsed.amenitiesList)) return parsed.amenitiesList;
      }
    } catch (e) {
      console.warn('Could not read amenitiesList', e);
    }
    return DEFAULT_AMENITIES_LIST;
  });

  const [floorWingMapping, setFloorWingMapping] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_room_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.floorWingMapping && Array.isArray(parsed.floorWingMapping)) return parsed.floorWingMapping;
      }
    } catch (e) {
      console.warn('Could not read floorWingMapping', e);
    }
    return DEFAULT_FLOOR_WING_MAPPING;
  });

  // Modal Dialog States
  const [isAddRoomModalOpen, setIsAddRoomModalOpen] = useState(false);
  const [editingRoomType, setEditingRoomType] = useState(null);

  const [isAddAmenityModalOpen, setIsAddAmenityModalOpen] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState(null);

  const [isAddFloorModalOpen, setIsAddFloorModalOpen] = useState(false);
  const [editingFloor, setEditingFloor] = useState(null);

  // Amenity Category Filter in Tab 3
  const [selectedAmenityCategory, setSelectedAmenityCategory] = useState('ALL');

  // Interactive Live Rate Simulator State in Tab 2
  const [simRoomCode, setSimRoomCode] = useState('DLX');
  const [simIsWeekend, setSimIsWeekend] = useState(false);
  const [simOccupancy, setSimOccupancy] = useState('85');
  const [simExtraBed, setSimExtraBed] = useState(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Synchronize master bundle to localStorage
  const persistAll = useCallback((rTypes, pRules, aList, fList) => {
    try {
      const bundle = {
        roomTypes: rTypes,
        pricingRules: pRules,
        amenitiesList: aList,
        floorWingMapping: fList,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('moliaan_room_settings', JSON.stringify(bundle));

      // Also sync to master settings data
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.roomSettings) parsed.roomSettings = {};
        parsed.roomSettings.roomTypesList = rTypes;
        parsed.roomSettings.pricingRules = pRules;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving room settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(roomTypes, pricingRules, amenitiesList, floorWingMapping);
    showToast('✓ Room Settings Suite successfully saved & synchronized across PMS!');
    if (notify) {
      notify('Room configurations updated successfully', 'success');
    }
  }, [roomTypes, pricingRules, amenitiesList, floorWingMapping, persistAll, notify]);

  // Reset to Factory Defaults
  const handleResetDefaults = () => {
    setRoomTypes(DEFAULT_ROOM_TYPES);
    setPricingRules(DEFAULT_PRICING_RULES);
    setAmenitiesList(DEFAULT_AMENITIES_LIST);
    setFloorWingMapping(DEFAULT_FLOOR_WING_MAPPING);
    persistAll(DEFAULT_ROOM_TYPES, DEFAULT_PRICING_RULES, DEFAULT_AMENITIES_LIST, DEFAULT_FLOOR_WING_MAPPING);
    showToast('Reverted Room Settings to factory defaults.');
  };

  /* =========================================================================
   * 2D SPATIAL KEYBOARD ENGINE: Arrow navigation, F8 save, Esc back
   * ========================================================================= */
  useEffect(() => {
    // Auto-focus first input when active tab changes
    const timer = setTimeout(() => {
      const firstEl = document.querySelector(`[data-nav-group="${activeTab}"][data-row="1"][data-col="0"]`) ||
                      document.querySelector(`[data-nav-group="${activeTab}"]`);
      if (firstEl) {
        firstEl.focus();
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [activeTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Esc: Navigate back to /settings if no modal is open
      if (e.key === 'Escape') {
        if (isAddRoomModalOpen || isAddAmenityModalOpen || isAddFloorModalOpen) {
          setIsAddRoomModalOpen(false);
          setEditingRoomType(null);
          setIsAddAmenityModalOpen(false);
          setEditingAmenity(null);
          setIsAddFloorModalOpen(false);
          setEditingFloor(null);
          return;
        }
        e.preventDefault();
        navigate('/settings');
        return;
      }

      // 2. F8: Save All Settings
      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveAll();
        return;
      }

      // 3. Alt + R: Reset Defaults
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleResetDefaults();
        return;
      }

      const tabs = ['ROOM_TYPES', 'PRICING_RULES', 'AMENITIES', 'FLOOR_WING'];

      // 4. Alt + 1/2/3/4: Jump to tab
      if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        setActiveTab(tabs[parseInt(e.key, 10) - 1]);
        return;
      }

      // 5. Alt + Left / Alt + Right: Fast tab cycling from anywhere
      if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const currentIdx = tabs.indexOf(activeTab);
        if (e.key === 'ArrowRight') {
          setActiveTab(tabs[currentIdx < tabs.length - 1 ? currentIdx + 1 : 0]);
        } else {
          setActiveTab(tabs[currentIdx > 0 ? currentIdx - 1 : tabs.length - 1]);
        }
        return;
      }

      // Do not intercept if modal is open
      if (isAddRoomModalOpen || isAddAmenityModalOpen || isAddFloorModalOpen) {
        return;
      }

      const active = document.activeElement;
      const isInputText = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') && active.type !== 'checkbox';

      // 6. 2D Spatial Arrow Traversal
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        // Allow text cursor movement inside text inputs if not holding Alt
        if (isInputText && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey) {
          return;
        }

        e.preventDefault();
        const currentRow = parseInt(active?.getAttribute('data-row') || '1', 10);
        const currentCol = parseInt(active?.getAttribute('data-col') || '0', 10);
        const group = active?.getAttribute('data-nav-group') || activeTab;

        // If currently on TAB_RIBBON and ArrowDown pressed -> enter active panel row 1
        if (group === 'TAB_RIBBON' && e.key === 'ArrowDown') {
          const firstPanelEl = document.querySelector(`[data-nav-group="${activeTab}"][data-row="1"][data-col="0"]`) ||
                               document.querySelector(`[data-nav-group="${activeTab}"]`);
          if (firstPanelEl) {
            firstPanelEl.focus();
            firstPanelEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
          return;
        }

        // If currently on row 1 and ArrowUp pressed -> jump to TAB_RIBBON
        if (currentRow === 1 && e.key === 'ArrowUp') {
          const tabBtn = document.querySelector(`[data-nav-group="TAB_RIBBON"][data-tab-id="${activeTab}"]`) ||
                         document.querySelector(`[data-nav-group="TAB_RIBBON"]`);
          if (tabBtn) {
            tabBtn.focus();
            tabBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
          return;
        }

        // If on TAB_RIBBON and Left/Right pressed -> switch active tab
        if (group === 'TAB_RIBBON') {
          const currentIdx = tabs.indexOf(activeTab);
          let targetIdx = currentIdx;
          if (e.key === 'ArrowRight') targetIdx = currentIdx < tabs.length - 1 ? currentIdx + 1 : 0;
          if (e.key === 'ArrowLeft') targetIdx = currentIdx > 0 ? currentIdx - 1 : tabs.length - 1;
          setActiveTab(tabs[targetIdx]);
          setTimeout(() => {
            const nextTabBtn = document.querySelector(`[data-nav-group="TAB_RIBBON"][data-tab-id="${tabs[targetIdx]}"]`);
            if (nextTabBtn) nextTabBtn.focus();
          }, 30);
          return;
        }

        let targetRow = currentRow;
        let targetCol = currentCol;

        if (e.key === 'ArrowUp') targetRow = Math.max(1, currentRow - 1);
        if (e.key === 'ArrowDown') targetRow = currentRow + 1;
        if (e.key === 'ArrowLeft') targetCol = Math.max(0, currentCol - 1);
        if (e.key === 'ArrowRight') targetCol = currentCol + 1;

        // Find next matching element
        let nextEl = document.querySelector(`[data-nav-group="${group}"][data-row="${targetRow}"][data-col="${targetCol}"]`);
        
        // Fallback nearest row element agar column exact match na mile
        if (!nextEl && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          nextEl = document.querySelector(`[data-nav-group="${group}"][data-row="${targetRow}"]`);
        }

        if (nextEl) {
          nextEl.focus();
          nextEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      }

      // 7. Space key toggles custom switches and checkboxes
      if (e.key === ' ' && active?.getAttribute('role') === 'switch') {
        e.preventDefault();
        active.click();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, handleSaveAll, navigate, isAddRoomModalOpen, isAddAmenityModalOpen, isAddFloorModalOpen]);

  // Tab Ribbon Metadata
  const TABS = [
    { id: 'ROOM_TYPES', label: '1. Room Types & Categories', icon: BedDouble, desc: 'Base rack rates, capacities & inventory count' },
    { id: 'PRICING_RULES', label: '2. Pricing Rules & Tiers', icon: BadgePercent, desc: 'Weekend markup, dynamic surge & rate simulator' },
    { id: 'AMENITIES', label: '3. Amenities Catalog', icon: Sparkles, desc: 'Room amenities, complimentary flags & room allocations' },
    { id: 'FLOOR_WING', label: '4. Floor & Wing Mapping', icon: Layers, desc: 'Floor levels, wings, room ranges & RFID lock protocols' },
  ];

  // Derived Summary Metrics
  const totalInventoryRooms = useMemo(() => {
    return roomTypes.reduce((sum, r) => sum + (Number(r.totalRooms) || 0), 0);
  }, [roomTypes]);

  const avgRackRate = useMemo(() => {
    if (roomTypes.length === 0) return 0;
    const total = roomTypes.reduce((sum, r) => sum + (Number(r.basePrice) || 0), 0);
    return Math.round(total / roomTypes.length);
  }, [roomTypes]);

  // Live Simulator Computed Rate
  const simulatedRateCalculation = useMemo(() => {
    const selectedRoom = roomTypes.find((r) => r.code === simRoomCode) || roomTypes[0] || { basePrice: 2400, name: 'Deluxe' };
    const base = Number(selectedRoom.basePrice) || 2400;

    // Weekend markup
    let weekendExtra = 0;
    if (simIsWeekend) {
      const wkPct = Number(pricingRules.weekendMarkupPercent) || 0;
      weekendExtra = Math.round((base * wkPct) / 100);
    }

    // Dynamic surge markup
    let surgeExtra = 0;
    const occVal = Number(simOccupancy) || 0;
    const threshVal = Number(pricingRules.surgeThresholdPercent) || 80;
    if (pricingRules.enableDynamicSurge && occVal >= threshVal) {
      const surgePct = Number(pricingRules.surgeIncreasePercent) || 0;
      surgeExtra = Math.round((base * surgePct) / 100);
    }

    // Seasonal Multiplier
    const multiplier = parseFloat(pricingRules.seasonalMultiplier) || 1.0;
    const seasonalSubtotal = (base + weekendExtra + surgeExtra) * multiplier;

    // Extra bed
    const extraBedFee = simExtraBed ? (Number(pricingRules.extraBedCharge) || 800) : 0;

    const totalBeforeTax = Math.round(seasonalSubtotal + extraBedFee);
    const estimatedGst = totalBeforeTax >= 7500 ? Math.round(totalBeforeTax * 0.18) : Math.round(totalBeforeTax * 0.12);
    const finalTotal = totalBeforeTax + estimatedGst;

    return {
      selectedRoom,
      base,
      weekendExtra,
      surgeExtra,
      multiplier,
      extraBedFee,
      totalBeforeTax,
      estimatedGst,
      finalTotal
    };
  }, [simRoomCode, simIsWeekend, simOccupancy, simExtraBed, roomTypes, pricingRules]);

  /* =========================================================================
   * TAB 1: ROOM TYPES & CATEGORIES
   * ========================================================================= */
  const renderRoomTypesTab = () => {
    return (
      <div className="space-y-3">
        {/* Top Summary Metrics Pill Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Categories</p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{roomTypes.length} Tiers</h3>
              <p className="text-[10px] text-emerald-600 font-medium">100% Active in PMS</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <BedDouble className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Inventory</p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{totalInventoryRooms} Units</h3>
              <p className="text-[10px] text-slate-500 font-medium">Physical sellable rooms</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Building className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Average Rack Rate</p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">₹{avgRackRate.toLocaleString('en-IN')}</h3>
              <p className="text-[10px] text-slate-500 font-medium">Base tariff excluding taxes</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Rate Range</p>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                ₹{Math.min(...roomTypes.map(r => r.basePrice || 0)).toLocaleString('en-IN')} - ₹{Math.max(...roomTypes.map(r => r.basePrice || 0)).toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-slate-500 font-medium">Min to Max tier</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <BadgePercent className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Room Types Master Table Card */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3 border-b border-slate-200/80 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Configured Room Categories & Rack Tariffs</h4>
                <p className="text-[10px] text-slate-500">Edit tariffs, guest capacities, and inventory allocations directly</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/settings/room-rates')}
                className="h-7 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
                title="Open Room Rates & Types Suite (/settings/room-rates)"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Room Rates Suite →</span>
              </button>

              <button
                type="button"
                data-nav-group="ROOM_TYPES"
                data-row={1}
                data-col={0}
                tabIndex={0}
                onClick={() => {
                  setEditingRoomType({
                    name: '',
                    code: '',
                    basePrice: 2500,
                    capacityAdults: 2,
                    capacityKids: 1,
                    totalRooms: 10,
                    status: 'Active',
                    isOtaEnabled: true,
                    otaChannels: ['OYO', 'MMT', 'BOOKING_COM'],
                    otaDynamicRate: 2700
                  });
                  setIsAddRoomModalOpen(true);
                }}
                className="h-7 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Room Type</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/70 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Category Code</th>
                  <th className="py-2.5 px-3">Room Type Name</th>
                  <th className="py-2.5 px-3">Base Tariff (₹ / Night)</th>
                  <th className="py-2.5 px-3">Capacity (Adults + Kids)</th>
                  <th className="py-2.5 px-3">Total Inventory</th>
                  <th className="py-2.5 px-3">OTA Allotment</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {roomTypes.map((room, idx) => (
                  <tr key={room.id || idx} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                      <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200/80">
                        {room.code}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{room.name}</span>
                        {room.code === 'STE' && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                            Suite Tier
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 font-mono text-xs">₹</span>
                        <input
                          type="number"
                          data-nav-group="ROOM_TYPES"
                          data-row={2 + idx}
                          data-col={0}
                          tabIndex={0}
                          value={room.basePrice}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            const next = roomTypes.map((r, i) => i === idx ? { ...r, basePrice: val } : r);
                            setRoomTypes(next);
                            persistAll(next, pricingRules, amenitiesList, floorWingMapping);
                          }}
                          className="w-24 h-6 px-1.5 text-xs font-mono font-bold bg-white border border-slate-200 rounded focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                          <Users className="w-3 h-3 text-slate-400" />
                          <span>{room.capacityAdults} Ad</span>
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          +{room.capacityKids} Ch
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          data-nav-group="ROOM_TYPES"
                          data-row={2 + idx}
                          data-col={1}
                          tabIndex={0}
                          value={room.totalRooms}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            const next = roomTypes.map((r, i) => i === idx ? { ...r, totalRooms: val } : r);
                            setRoomTypes(next);
                            persistAll(next, pricingRules, amenitiesList, floorWingMapping);
                          }}
                          className="w-16 h-6 px-1.5 text-xs font-mono font-bold bg-white border border-slate-200 rounded focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-slate-400 text-[10px]">Rooms</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      {room.isOtaEnabled !== false ? (
                        <div className="flex items-center gap-1 flex-wrap">
                          {(room.otaChannels || ['OYO', 'MMT', 'BOOKING_COM']).map((ch) => (
                            <span key={ch} className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              {ch}
                            </span>
                          ))}
                          <span className="text-[10px] font-mono font-semibold text-slate-500">
                            ₹{room.otaDynamicRate || Math.round((room.basePrice || 2400) * 1.08)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                          Direct Walk-In Only
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="w-32">
                        <MoliaanSelect
                          data-nav-group="ROOM_TYPES"
                          data-row={2 + idx}
                          data-col={2}
                          tabIndex={0}
                          value={room.status}
                          onChange={(val) => {
                            const next = roomTypes.map((r, i) => i === idx ? { ...r, status: val } : r);
                            setRoomTypes(next);
                            persistAll(next, pricingRules, amenitiesList, floorWingMapping);
                          }}
                          options={ROOM_STATUS_OPTIONS}
                          size="sm"
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          data-nav-group="ROOM_TYPES"
                          data-row={2 + idx}
                          data-col={3}
                          tabIndex={0}
                          onClick={() => {
                            setEditingRoomType({ ...room, index: idx });
                            setIsAddRoomModalOpen(true);
                          }}
                          className="w-6 h-6 rounded flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          title="Edit Details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-nav-group="ROOM_TYPES"
                          data-row={2 + idx}
                          data-col={4}
                          tabIndex={0}
                          onClick={() => {
                            if (roomTypes.length <= 1) {
                              showToast('⚠ Cannot delete the last remaining room type.');
                              return;
                            }
                            if (window.confirm(`Are you sure you want to remove "${room.name}"?`)) {
                              const next = roomTypes.filter((_, i) => i !== idx);
                              setRoomTypes(next);
                              persistAll(next, pricingRules, amenitiesList, floorWingMapping);
                              showToast(`Removed room type ${room.name}`);
                            }
                          }}
                          className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
                          title="Delete Room Type"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  /* =========================================================================
   * TAB 2: PRICING RULES & TIERS
   * ========================================================================= */
  const renderPricingRulesTab = () => {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Left Column: Rules & Surge Configuration (7 Columns) */}
          <div className="lg:col-span-7 space-y-3">
            {/* Card 1: Weekend Markup & Dynamic Surge */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Weekend Markup & Dynamic Surge Algorithm</h4>
                    <p className="text-[10px] text-slate-400">Automate peak weekend and high-occupancy yield management</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500">Dynamic Surge</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={pricingRules.enableDynamicSurge}
                    data-nav-group="PRICING_RULES"
                    data-row={1}
                    data-col={0}
                    tabIndex={0}
                    onClick={() => {
                      const next = { ...pricingRules, enableDynamicSurge: !pricingRules.enableDynamicSurge };
                      setPricingRules(next);
                      persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                    }}
                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                      pricingRules.enableDynamicSurge ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform absolute top-0.5 ${
                        pricingRules.enableDynamicSurge ? 'left-4.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Weekend Markup Percentage (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      data-nav-group="PRICING_RULES"
                      data-row={2}
                      data-col={0}
                      tabIndex={0}
                      value={pricingRules.weekendMarkupPercent}
                      onChange={(e) => {
                        const next = { ...pricingRules, weekendMarkupPercent: e.target.value };
                        setPricingRules(next);
                        persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                      }}
                      className="w-full h-8 px-2.5 pr-8 text-xs font-mono font-bold bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <span className="absolute right-2.5 top-2 text-xs font-bold text-slate-400">%</span>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Automatic addition applied to weekend reservations</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Weekend Applicable Days
                  </label>
                  <div className="flex items-center gap-1.5 h-8">
                    {['Friday', 'Saturday', 'Sunday'].map((day, dIdx) => {
                      const isSelected = pricingRules.applyWeekendDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          data-nav-group="PRICING_RULES"
                          data-row={2}
                          data-col={1 + dIdx}
                          tabIndex={0}
                          onClick={() => {
                            let nextDays;
                            if (isSelected) {
                              nextDays = pricingRules.applyWeekendDays.filter(d => d !== day);
                            } else {
                              nextDays = [...pricingRules.applyWeekendDays, day];
                            }
                            const next = { ...pricingRules, applyWeekendDays: nextDays };
                            setPricingRules(next);
                            persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                          }}
                          className={`h-7 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer border focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                            isSelected
                              ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-2xs'
                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {day.slice(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Toggle which calendar nights trigger weekend tariff</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Occupancy Surge Threshold
                  </label>
                  <MoliaanSelect
                    data-nav-group="PRICING_RULES"
                    data-row={3}
                    data-col={0}
                    tabIndex={0}
                    value={pricingRules.surgeThresholdPercent}
                    onChange={(val) => {
                      const next = { ...pricingRules, surgeThresholdPercent: val };
                      setPricingRules(next);
                      persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                    }}
                    options={SURGE_THRESHOLD_OPTIONS}
                    size="sm"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">Surge pricing activates when hotel occupancy crosses this</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Surge Increase Percentage (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      data-nav-group="PRICING_RULES"
                      data-row={3}
                      data-col={1}
                      tabIndex={0}
                      value={pricingRules.surgeIncreasePercent}
                      onChange={(e) => {
                        const next = { ...pricingRules, surgeIncreasePercent: e.target.value };
                        setPricingRules(next);
                        persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                      }}
                      className="w-full h-8 px-2.5 pr-8 text-xs font-mono font-bold bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <span className="absolute right-2.5 top-2 text-xs font-bold text-slate-400">%</span>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Additional yield markup added during high occupancy</p>
                </div>
              </div>
            </div>

            {/* Card 2: Tier Surcharges & Cancellation Policies */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Corporate Discounts, Extra Bed & Child Policies</h4>
                  <p className="text-[10px] text-slate-400">Standard PMS guest add-on charges and seasonal tariff multipliers</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Extra Bed Charge (₹ / Night)
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-2 text-xs font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      data-nav-group="PRICING_RULES"
                      data-row={4}
                      data-col={0}
                      tabIndex={0}
                      value={pricingRules.extraBedCharge}
                      onChange={(e) => {
                        const next = { ...pricingRules, extraBedCharge: e.target.value };
                        setPricingRules(next);
                        persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                      }}
                      className="w-full h-8 pl-6 pr-2.5 text-xs font-mono font-bold bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Standard rollaway bed charge for additional guest</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Child (Above 6 Years) Fee (₹ / Night)
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-2 text-xs font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      data-nav-group="PRICING_RULES"
                      data-row={4}
                      data-col={1}
                      tabIndex={0}
                      value={pricingRules.childAbove6Charge}
                      onChange={(e) => {
                        const next = { ...pricingRules, childAbove6Charge: e.target.value };
                        setPricingRules(next);
                        persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                      }}
                      className="w-full h-8 pl-6 pr-2.5 text-xs font-mono font-bold bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Children below 6 years remain complimentary</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Corporate Account Discount (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      data-nav-group="PRICING_RULES"
                      data-row={5}
                      data-col={0}
                      tabIndex={0}
                      value={pricingRules.corporateDiscountPercent}
                      onChange={(e) => {
                        const next = { ...pricingRules, corporateDiscountPercent: e.target.value };
                        setPricingRules(next);
                        persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                      }}
                      className="w-full h-8 px-2.5 pr-8 text-xs font-mono font-bold bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <span className="absolute right-2.5 top-2 text-xs font-bold text-slate-400">%</span>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Direct deduction applied for corporate master bookings</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Free Cancellation Deadline
                  </label>
                  <MoliaanSelect
                    data-nav-group="PRICING_RULES"
                    data-row={5}
                    data-col={1}
                    tabIndex={0}
                    value={pricingRules.cancellationFreeHours}
                    onChange={(val) => {
                      const next = { ...pricingRules, cancellationFreeHours: val };
                      setPricingRules(next);
                      persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                    }}
                    options={CANCELLATION_HOURS_OPTIONS}
                    size="sm"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">Window prior to check-in for full refund</p>
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Seasonal Rate Multiplier Preset
                  </label>
                  <MoliaanSelect
                    data-nav-group="PRICING_RULES"
                    data-row={6}
                    data-col={0}
                    tabIndex={0}
                    value={pricingRules.seasonalMultiplier}
                    onChange={(val) => {
                      const next = { ...pricingRules, seasonalMultiplier: val };
                      setPricingRules(next);
                      persistAll(roomTypes, next, amenitiesList, floorWingMapping);
                    }}
                    options={SEASONAL_MULTIPLIER_OPTIONS}
                    size="sm"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">Global seasonal coefficient multiplying all rack rates across channels</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Tariff Simulator (5 Columns) */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-3 sticky top-0">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Maximize2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Live Rate Calculation Simulator</h4>
                  <p className="text-[10px] text-slate-400">Test PMS pricing algorithm with live operational parameters</p>
                </div>
              </div>

              {/* Simulation Controls */}
              <div className="space-y-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Select Room Tier</label>
                  <MoliaanSelect
                    data-nav-group="PRICING_RULES"
                    data-row={7}
                    data-col={0}
                    tabIndex={0}
                    value={simRoomCode}
                    onChange={(val) => setSimRoomCode(val)}
                    options={roomTypes.map(r => ({ value: r.code, label: `${r.name} (${r.code}) - ₹${r.basePrice}` }))}
                    size="sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Night Type</label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        data-nav-group="PRICING_RULES"
                        data-row={8}
                        data-col={0}
                        tabIndex={0}
                        onClick={() => setSimIsWeekend(false)}
                        className={`flex-1 h-7 rounded-lg text-xs font-bold transition-all border focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                          !simIsWeekend
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        Weekday
                      </button>
                      <button
                        type="button"
                        data-nav-group="PRICING_RULES"
                        data-row={8}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => setSimIsWeekend(true)}
                        className={`flex-1 h-7 rounded-lg text-xs font-bold transition-all border focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                          simIsWeekend
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        Weekend
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Simulated Occupancy</label>
                    <MoliaanSelect
                      data-nav-group="PRICING_RULES"
                      data-row={8}
                      data-col={2}
                      tabIndex={0}
                      value={simOccupancy}
                      onChange={(val) => setSimOccupancy(val)}
                      options={[
                        { value: '60', label: '60% (Below Surge)' },
                        { value: '75', label: '75% (Moderate)' },
                        { value: '85', label: '85% (Surge Active)' },
                        { value: '95', label: '95% (Peak Surge)' },
                      ]}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-semibold text-slate-700">Add Rollaway Extra Bed</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={simExtraBed}
                    data-nav-group="PRICING_RULES"
                    data-row={9}
                    data-col={0}
                    tabIndex={0}
                    onClick={() => setSimExtraBed(!simExtraBed)}
                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                      simExtraBed ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform absolute top-0.5 ${
                        simExtraBed ? 'left-4.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Computed Live Bill Breakup */}
              <div className="p-3 rounded-xl bg-slate-900 text-white space-y-2 font-mono text-xs shadow-inner">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 text-[11px] font-sans">
                  <span className="font-bold text-blue-400">Yield Engine Breakdown</span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                    {simRoomCode}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-300">
                  <span>Base Tariff:</span>
                  <span>₹{simulatedRateCalculation.base.toLocaleString('en-IN')}</span>
                </div>

                {simIsWeekend && (
                  <div className="flex items-center justify-between text-amber-400">
                    <span>Weekend Markup (+{pricingRules.weekendMarkupPercent}%):</span>
                    <span>+₹{simulatedRateCalculation.weekendExtra.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {simulatedRateCalculation.surgeExtra > 0 && (
                  <div className="flex items-center justify-between text-rose-400">
                    <span>Dynamic Surge (+{pricingRules.surgeIncreasePercent}%):</span>
                    <span>+₹{simulatedRateCalculation.surgeExtra.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {simulatedRateCalculation.extraBedFee > 0 && (
                  <div className="flex items-center justify-between text-indigo-400">
                    <span>Extra Bed Fee:</span>
                    <span>+₹{simulatedRateCalculation.extraBedFee.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-slate-300 text-[11px]">
                  <span>Subtotal:</span>
                  <span>₹{simulatedRateCalculation.totalBeforeTax.toLocaleString('en-IN')}</span>
                </div>

                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span>GST ({simulatedRateCalculation.totalBeforeTax >= 7500 ? '18%' : '12%'}):</span>
                  <span>₹{simulatedRateCalculation.estimatedGst.toLocaleString('en-IN')}</span>
                </div>

                <div className="pt-2 border-t border-slate-700 flex items-center justify-between text-sm font-bold text-emerald-400 font-sans">
                  <span>Final Estimated Rate:</span>
                  <span className="font-mono">₹{simulatedRateCalculation.finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* =========================================================================
   * TAB 3: AMENITIES CATALOG
   * ========================================================================= */
  const renderAmenitiesTab = () => {
    const filteredAmenities = selectedAmenityCategory === 'ALL'
      ? amenitiesList
      : amenitiesList.filter((a) => a.category.toLowerCase() === selectedAmenityCategory.toLowerCase());

    const categories = ['ALL', 'Connectivity', 'Climate', 'Entertainment', 'Refreshment', 'Security', 'Kitchenette'];

    return (
      <div className="space-y-3">
        {/* Category Filter Pills & Add Button */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {categories.map((cat, catIdx) => {
              const count = cat === 'ALL'
                ? amenitiesList.length
                : amenitiesList.filter(a => a.category.toLowerCase() === cat.toLowerCase()).length;
              const isActive = selectedAmenityCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-nav-group="AMENITIES"
                  data-row={1}
                  data-col={catIdx}
                  tabIndex={0}
                  onClick={() => setSelectedAmenityCategory(cat)}
                  className={`h-7 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`px-1 py-0.2 rounded text-[10px] font-mono ${
                    isActive ? 'bg-blue-200/70 text-blue-900' : 'bg-slate-200/60 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-nav-group="AMENITIES"
            data-row={1}
            data-col={7}
            tabIndex={0}
            onClick={() => {
              setEditingAmenity({
                name: '',
                category: 'Connectivity',
                icon: 'Wifi',
                isFree: true,
                assignedRooms: 'All Rooms'
              });
              setIsAddAmenityModalOpen(true);
            }}
            className="h-7 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Amenity</span>
          </button>
        </div>

        {/* Amenities Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredAmenities.map((amenity, idx) => (
            <div
              key={amenity.id || idx}
              className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                      {renderAmenityIcon(amenity.icon)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">{amenity.name}</h4>
                      <span className="text-[10px] text-slate-400 font-medium">{amenity.category}</span>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      amenity.isFree
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {amenity.isFree ? 'Free' : 'Chargeable'}
                  </span>
                </div>

                <div className="pt-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Assigned To:</span>
                    <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                      {amenity.assignedRooms}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Quick Controls */}
              <div className="pt-2.5 border-t border-slate-100 mt-2 flex items-center justify-between">
                <button
                  type="button"
                  data-nav-group="AMENITIES"
                  data-row={2 + idx}
                  data-col={0}
                  tabIndex={0}
                  onClick={() => {
                    const next = amenitiesList.map((a, i) => i === idx ? { ...a, isFree: !a.isFree } : a);
                    setAmenitiesList(next);
                    persistAll(roomTypes, pricingRules, next, floorWingMapping);
                  }}
                  className="text-[10px] font-bold text-blue-600 hover:underline cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none rounded px-1"
                >
                  Toggle {amenity.isFree ? 'Chargeable' : 'Free'}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-nav-group="AMENITIES"
                    data-row={2 + idx}
                    data-col={1}
                    tabIndex={0}
                    onClick={() => {
                      setEditingAmenity({ ...amenity, index: idx });
                      setIsAddAmenityModalOpen(true);
                    }}
                    className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    data-nav-group="AMENITIES"
                    data-row={2 + idx}
                    data-col={2}
                    tabIndex={0}
                    onClick={() => {
                      if (window.confirm(`Delete amenity "${amenity.name}"?`)) {
                        const next = amenitiesList.filter((_, i) => i !== idx);
                        setAmenitiesList(next);
                        persistAll(roomTypes, pricingRules, next, floorWingMapping);
                        showToast(`Removed amenity "${amenity.name}"`);
                      }
                    }}
                    className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  /* =========================================================================
   * TAB 4: FLOOR & WING MAPPING
   * ========================================================================= */
  const renderFloorWingTab = () => {
    return (
      <div className="space-y-3">
        {/* Floor Blueprint Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3 border-b border-slate-200/80 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Hotel Floor, Wing & Electronic Lock Mapping</h4>
                <p className="text-[10px] text-slate-500">Configure room number ranges, physical wings, and keycard encoder lock types</p>
              </div>
            </div>

            <button
              type="button"
              data-nav-group="FLOOR_WING"
              data-row={1}
              data-col={0}
              tabIndex={0}
              onClick={() => {
                setEditingFloor({
                  floorNumber: '1st Floor',
                  wing: 'East Wing',
                  roomsRange: '101 - 110',
                  lockType: 'Orbita RFID Mifare',
                  status: 'Operational'
                });
                setIsAddFloorModalOpen(true);
              }}
              className="h-7 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Floor / Wing</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/70 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Floor Level</th>
                  <th className="py-2.5 px-3">Wing / Building Block</th>
                  <th className="py-2.5 px-3">Physical Room Numbers</th>
                  <th className="py-2.5 px-3">Door Lock Hardware Type</th>
                  <th className="py-2.5 px-3">Operational Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {floorWingMapping.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-blue-500" />
                        <span>{item.floorNumber}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700">
                      <span>{item.wing}</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                      <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200/80">
                        {item.roomsRange}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.lockType}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        item.status === 'Operational'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          data-nav-group="FLOOR_WING"
                          data-row={2 + idx}
                          data-col={0}
                          tabIndex={0}
                          onClick={() => {
                            setEditingFloor({ ...item, index: idx });
                            setIsAddFloorModalOpen(true);
                          }}
                          className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-nav-group="FLOOR_WING"
                          data-row={2 + idx}
                          data-col={1}
                          tabIndex={0}
                          onClick={() => {
                            if (window.confirm(`Delete floor wing "${item.floorNumber} - ${item.wing}"?`)) {
                              const next = floorWingMapping.filter((_, i) => i !== idx);
                              setFloorWingMapping(next);
                              persistAll(roomTypes, pricingRules, amenitiesList, next);
                              showToast(`Removed ${item.wing}`);
                            }
                          }}
                          className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800 antialiased font-sans">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg border border-slate-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* 1. TOP SUITE NAVIGATION & ACTIONS HEADER (Height: 48px / h-12) */}
      <div className="h-12 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-3.5 flex items-center justify-between mb-2">
        {/* Left: Back Arrow, Brand Icon & Suite Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
            title="Return to Master Settings (Esc)"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <BedDouble className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 leading-none">
                  Room Settings Suite
                </h2>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Quadrant 2 Core
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                Manage room categories, pricing yield algorithms, amenities, and floor mapping
              </p>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={handleResetDefaults}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all cursor-pointer shadow-2xs flex items-center gap-1.5 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            title="Revert to Initial Defaults (Alt + R)"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={handleSaveAll}
            className="h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings (F8)</span>
          </button>
        </div>
      </div>

      {/* 2. HORIZONTAL SUB-PAGE TAB RIBBON (Height: 44px / h-11) */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-2 flex items-center justify-between gap-1.5 mb-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-0">
          {TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-nav-group="TAB_RIBBON"
                data-tab-id={tab.id}
                data-row={0}
                data-col={idx}
                tabIndex={0}
                onClick={() => setActiveTab(tab.id)}
                className={`h-8 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Keyboard Navigation Pill */}
        <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/60 shrink-0">
          <span>[← →] 2D Navigation</span>
          <span>•</span>
          <span>[Alt + 1-4] Switch Tabs</span>
          <span>•</span>
          <span>[Space] Toggle</span>
          <span>•</span>
          <span>[F8] Save</span>
          <span>•</span>
          <span>[Esc] Back</span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB CONTENT WORKSPACE (Zero Viewport Window Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'ROOM_TYPES' && renderRoomTypesTab()}
        {activeTab === 'PRICING_RULES' && renderPricingRulesTab()}
        {activeTab === 'AMENITIES' && renderAmenitiesTab()}
        {activeTab === 'FLOOR_WING' && renderFloorWingTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Inventory: <strong className="text-slate-700">{totalInventoryRooms} Sellable Rooms</strong></span>
          <span>•</span>
          <span>Categories: <strong className="text-slate-700">{roomTypes.length} Tiers</strong></span>
          <span>•</span>
          <span>Dynamic Surge: <strong className="text-slate-700">{pricingRules.enableDynamicSurge ? 'Enabled' : 'Disabled'}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="FOOTER_ACTIONS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            Exit (Esc)
          </button>
          <button
            type="button"
            data-nav-group="FOOTER_ACTIONS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={handleSaveAll}
            className="h-7 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
       * MODAL 1: ADD / EDIT ROOM TYPE
       * ===================================================================== */}
      {isAddRoomModalOpen && editingRoomType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BedDouble className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {editingRoomType.index !== undefined ? 'Edit Room Type' : 'Add New Room Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddRoomModalOpen(false);
                  setEditingRoomType(null);
                }}
                className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Room Category Name</label>
                <input
                  type="text"
                  value={editingRoomType.name}
                  onChange={(e) => setEditingRoomType({ ...editingRoomType, name: e.target.value })}
                  placeholder="e.g. Deluxe Garden View"
                  className="w-full h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Category Code (3-4 Chars)</label>
                  <input
                    type="text"
                    value={editingRoomType.code}
                    onChange={(e) => setEditingRoomType({ ...editingRoomType, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. DGV"
                    maxLength={5}
                    className="w-full h-8 px-2.5 font-mono uppercase bg-white border border-slate-200 rounded-lg text-xs font-bold focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Base Rack Tariff (₹)</label>
                  <input
                    type="number"
                    value={editingRoomType.basePrice}
                    onChange={(e) => setEditingRoomType({ ...editingRoomType, basePrice: Number(e.target.value) || 0 })}
                    className="w-full h-8 px-2.5 font-mono bg-white border border-slate-200 rounded-lg text-xs font-bold focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Adult Capacity</label>
                  <MoliaanSelect
                    value={String(editingRoomType.capacityAdults)}
                    onChange={(val) => setEditingRoomType({ ...editingRoomType, capacityAdults: Number(val) || 2 })}
                    options={ADULT_CAPACITY_OPTIONS}
                    size="sm"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Child Capacity</label>
                  <MoliaanSelect
                    value={String(editingRoomType.capacityKids)}
                    onChange={(val) => setEditingRoomType({ ...editingRoomType, capacityKids: Number(val) || 0 })}
                    options={CHILD_CAPACITY_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Total Rooms Count</label>
                  <input
                    type="number"
                    value={editingRoomType.totalRooms}
                    onChange={(e) => setEditingRoomType({ ...editingRoomType, totalRooms: Number(e.target.value) || 0 })}
                    className="w-full h-8 px-2.5 font-mono bg-white border border-slate-200 rounded-lg text-xs font-bold focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Operational Status</label>
                  <MoliaanSelect
                    value={editingRoomType.status}
                    onChange={(val) => setEditingRoomType({ ...editingRoomType, status: val })}
                    options={ROOM_STATUS_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              {/* Channel Allotment & OTA Pooling Config */}
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-blue-950 uppercase tracking-wider flex items-center gap-1">
                    <Globe className="w-3 h-3 text-blue-600" />
                    OTA Channel Allotment
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingRoomType.isOtaEnabled !== false}
                      onChange={(e) => setEditingRoomType({ ...editingRoomType, isOtaEnabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                    <span className="ml-1.5 text-[10px] font-bold text-blue-900">
                      {editingRoomType.isOtaEnabled !== false ? 'Online Pool' : 'Walk-In'}
                    </span>
                  </label>
                </div>

                {editingRoomType.isOtaEnabled !== false && (
                  <div className="space-y-2 pt-1 border-t border-blue-200/60">
                    <div>
                      <span className="text-[9px] font-bold text-slate-600 block mb-1">Mapped Channels</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {['OYO', 'MMT', 'BOOKING_COM', 'AGODA', 'EXPEDIA'].map((ch) => {
                          const currentChannels = editingRoomType.otaChannels || ['OYO', 'MMT', 'BOOKING_COM'];
                          const isSelected = currentChannels.includes(ch);
                          return (
                            <button
                              key={ch}
                              type="button"
                              onClick={() => {
                                const next = isSelected
                                  ? currentChannels.filter((c) => c !== ch)
                                  : [...currentChannels, ch];
                                setEditingRoomType({ ...editingRoomType, otaChannels: next });
                              }}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {ch}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-600 block mb-0.5">
                        Dynamic Channel Rate (₹)
                      </label>
                      <input
                        type="number"
                        value={editingRoomType.otaDynamicRate || Math.round((editingRoomType.basePrice || 2500) * 1.08)}
                        onChange={(e) =>
                          setEditingRoomType({
                            ...editingRoomType,
                            otaDynamicRate: Number(e.target.value) || 0
                          })
                        }
                        className="w-full h-7 px-2 font-mono bg-white border border-slate-200 rounded text-xs font-bold focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddRoomModalOpen(false);
                  setEditingRoomType(null);
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingRoomType.name.trim() || !editingRoomType.code.trim()) {
                    showToast('⚠ Please provide both Room Name and Category Code');
                    return;
                  }
                  let next;
                  if (editingRoomType.index !== undefined) {
                    next = roomTypes.map((r, i) => i === editingRoomType.index ? editingRoomType : r);
                    showToast(`Updated room type ${editingRoomType.name}`);
                  } else {
                    const newItem = {
                      ...editingRoomType,
                      id: Date.now()
                    };
                    next = [...roomTypes, newItem];
                    showToast(`Added new room type ${editingRoomType.name}`);
                  }
                  setRoomTypes(next);
                  persistAll(next, pricingRules, amenitiesList, floorWingMapping);
                  setIsAddRoomModalOpen(false);
                  setEditingRoomType(null);
                }}
                className="h-8 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
              >
                {editingRoomType.index !== undefined ? 'Save Changes' : 'Create Room Type'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 2: ADD / EDIT AMENITY
       * ===================================================================== */}
      {isAddAmenityModalOpen && editingAmenity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {editingAmenity.index !== undefined ? 'Edit Amenity' : 'Add New Hotel Amenity'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddAmenityModalOpen(false);
                  setEditingAmenity(null);
                }}
                className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Amenity Title</label>
                <input
                  type="text"
                  value={editingAmenity.name}
                  onChange={(e) => setEditingAmenity({ ...editingAmenity, name: e.target.value })}
                  placeholder="e.g. Split Air Conditioner"
                  className="w-full h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Category</label>
                  <MoliaanSelect
                    value={editingAmenity.category}
                    onChange={(val) => setEditingAmenity({ ...editingAmenity, category: val })}
                    options={AMENITY_CATEGORY_OPTIONS}
                    size="sm"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Icon Graphic</label>
                  <MoliaanSelect
                    value={editingAmenity.icon}
                    onChange={(val) => setEditingAmenity({ ...editingAmenity, icon: val })}
                    options={AMENITY_ICON_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Applicable Room Types</label>
                <MoliaanSelect
                  value={editingAmenity.assignedRooms}
                  onChange={(val) => setEditingAmenity({ ...editingAmenity, assignedRooms: val })}
                  options={ASSIGNED_ROOMS_OPTIONS}
                  size="sm"
                />
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/80">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Complimentary Amenity</span>
                  <span className="text-[10px] text-slate-400 block">Free for staying guests without additional charge</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingAmenity({ ...editingAmenity, isFree: !editingAmenity.isFree })}
                  className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                    editingAmenity.isFree ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform absolute top-0.5 ${
                      editingAmenity.isFree ? 'left-4.5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddAmenityModalOpen(false);
                  setEditingAmenity(null);
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingAmenity.name.trim()) {
                    showToast('⚠ Please specify the amenity title');
                    return;
                  }
                  let next;
                  if (editingAmenity.index !== undefined) {
                    next = amenitiesList.map((a, i) => i === editingAmenity.index ? editingAmenity : a);
                    showToast(`Updated amenity ${editingAmenity.name}`);
                  } else {
                    const newItem = { ...editingAmenity, id: Date.now() };
                    next = [...amenitiesList, newItem];
                    showToast(`Added new amenity ${editingAmenity.name}`);
                  }
                  setAmenitiesList(next);
                  persistAll(roomTypes, pricingRules, next, floorWingMapping);
                  setIsAddAmenityModalOpen(false);
                  setEditingAmenity(null);
                }}
                className="h-8 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
              >
                {editingAmenity.index !== undefined ? 'Save Changes' : 'Create Amenity'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 3: ADD / EDIT FLOOR & WING
       * ===================================================================== */}
      {isAddFloorModalOpen && editingFloor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {editingFloor.index !== undefined ? 'Edit Floor & Wing Section' : 'Add Floor & Wing Section'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddFloorModalOpen(false);
                  setEditingFloor(null);
                }}
                className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Floor Level</label>
                  <MoliaanSelect
                    value={editingFloor.floorNumber}
                    onChange={(val) => setEditingFloor({ ...editingFloor, floorNumber: val })}
                    options={FLOOR_OPTIONS}
                    size="sm"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Wing / Block Name</label>
                  <input
                    type="text"
                    value={editingFloor.wing}
                    onChange={(e) => setEditingFloor({ ...editingFloor, wing: e.target.value })}
                    placeholder="e.g. East Wing"
                    className="w-full h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Room Numbers Range</label>
                <input
                  type="text"
                  value={editingFloor.roomsRange}
                  onChange={(e) => setEditingFloor({ ...editingFloor, roomsRange: e.target.value })}
                  placeholder="e.g. 101 - 110"
                  className="w-full h-8 px-2.5 font-mono bg-white border border-slate-200 rounded-lg text-xs font-bold focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Electronic Lock Hardware Type</label>
                <MoliaanSelect
                  value={editingFloor.lockType}
                  onChange={(val) => setEditingFloor({ ...editingFloor, lockType: val })}
                  options={LOCK_TYPE_OPTIONS}
                  size="sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Operational Status</label>
                <MoliaanSelect
                  value={editingFloor.status}
                  onChange={(val) => setEditingFloor({ ...editingFloor, status: val })}
                  options={FLOOR_STATUS_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddFloorModalOpen(false);
                  setEditingFloor(null);
                }}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingFloor.wing.trim() || !editingFloor.roomsRange.trim()) {
                    showToast('⚠ Please provide Wing Name and Room Range');
                    return;
                  }
                  let next;
                  if (editingFloor.index !== undefined) {
                    next = floorWingMapping.map((f, i) => i === editingFloor.index ? editingFloor : f);
                    showToast(`Updated ${editingFloor.wing}`);
                  } else {
                    const newItem = { ...editingFloor, id: Date.now() };
                    next = [...floorWingMapping, newItem];
                    showToast(`Added ${editingFloor.wing}`);
                  }
                  setFloorWingMapping(next);
                  persistAll(roomTypes, pricingRules, amenitiesList, next);
                  setIsAddFloorModalOpen(false);
                  setEditingFloor(null);
                }}
                className="h-8 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
              >
                {editingFloor.index !== undefined ? 'Save Changes' : 'Create Floor Wing'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
