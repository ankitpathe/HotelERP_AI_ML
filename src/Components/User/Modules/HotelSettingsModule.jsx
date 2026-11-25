import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { safeSetItem, hashPin, verifyPin, obfuscateSecret, deobfuscateSecret } from '../../../Utils/safeStorage';
import { INITIAL_ROOMS } from '../../../Utils/initialRooms';
import RoomServiceQRPanel from './Settings/RoomServiceQRPanel';
import {
  Settings,
  Search,
  Building2,
  BedDouble,
  Utensils,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Download,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Edit3,
  X,
  ChevronRight,
  Wifi,
  Tv,
  Coffee,
  Sparkles,
  Wrench,
  Bell,
  Printer,
  QrCode,
  ShieldAlert,
  SlidersHorizontal,
  KeyRound,
  Eye,
  EyeOff,
  Filter,
  Check,
  AlertCircle,
  HelpCircle,
  Hash,
  Layers,
  LayoutGrid,
  Users,
  DollarSign,
  Clock,
  MapPin,
  FileText,
  Copy,
  Ban,
  RefreshCw,
  Smartphone,
  ExternalLink,
  ChefHat,
  Key,
  Wind,
  Bath,
  Sun,
  Maximize2,
  Volume2,
  Flame,
  Star,
  Award,
  Lock,
  Percent
} from 'lucide-react';

/* =========================================================================
 * 1. DEFAULT CONFIGURATION STATE (INDIAN HOSPITALITY STANDARD)
 * Preserves 100% of underlying configuration keys for ERP compatibility
 * ========================================================================= */
const DEFAULT_CONFIG = {
  hotelProperty: {
    tradeName: 'ABC Grand Hotel & Convention Center',
    starCategory: '4-Star Luxury',
    primaryEmail: 'frontdesk@abcgrandhotel.com',
    landline: '+91 7622 234500',
    mobile: '+91 98260 12345',
    address: '12-14 VIP Road, Near Airport Circle',
    city: 'Chhindwara',
    state: 'Madhya Pradesh',
    pinCode: '480001',
    gstin: '23AAAAA0000A1Z5',
    sacCode: '996311 (Hotel Accommodation)',
    restaurantSacCode: '996331 (Restaurant Service)',
    legalEntityName: 'ABC Grand Hospitality Pvt Ltd',
    checkInTime: '12:00 PM',
    checkOutTime: '11:00 AM',
    gracePeriodMins: 60,
    lateCheckoutHourlyPercent: 30,
    currencySymbol: '₹',
    currencyCode: 'INR',
    timezone: 'Asia/Kolkata (GMT +05:30)'
  },
  roomSettings: {
    categories: [
      { id: 'cat-1', name: 'Deluxe King', baseTariff: 3200, extraBed: 800, maxGuests: 2, bedType: '1 King Bed' },
      { id: 'cat-2', name: 'Standard Twin', baseTariff: 2800, extraBed: 700, maxGuests: 2, bedType: '2 Twin Beds' },
      { id: 'cat-3', name: 'Executive Suite', baseTariff: 6500, extraBed: 1200, maxGuests: 4, bedType: '1 King Bed + 1 Sofa' },
      { id: 'cat-4', name: 'Presidential Suite', baseTariff: 12000, extraBed: 2000, maxGuests: 4, bedType: '2 King Beds' }
    ],
    weekendSurgeEnabled: true,
    weekendSurgePercent: 15,
    amenities: {
      wifi: true,
      smartTv: true,
      miniBar: true,
      geyser: true,
      dentalKit: true,
      teaMaker: true,
      hairDryer: false,
      balcony: true
    }
  },
  restaurantPOS: {
    sections: ['Main Dining Hall', 'AC Family Section', 'Garden Terrace', 'Rooftop Lounge'],
    sectionsList: [
      { id: 'sec-1', name: 'Main Dining Hall', steward: 'Suresh Kumar', serviceChargePercent: 5, floor: 'Ground Floor' },
      { id: 'sec-2', name: 'AC Family Section', steward: 'Ramesh Singh', serviceChargePercent: 5, floor: 'Ground Floor' },
      { id: 'sec-3', name: 'Garden Terrace', steward: 'Vikram Joshi', serviceChargePercent: 5, floor: '1st Floor' },
      { id: 'sec-4', name: 'Rooftop Lounge', steward: 'Amit Sharma', serviceChargePercent: 5, floor: 'Rooftop' }
    ],
    gstSlab: '5% (Without ITC)',
    serviceChargeEnabled: true,
    serviceChargePercent: 5,
    takeawayPackagingFee: 30,
    containerChargePerItem: 10,
    autoRoundOffPaise: true,
    billFootnote: 'Thank you for dining with ABC Grand Hotel & Convention Center! FSSAI Lic #12345678901234. Taxes as applicable.',
    kotNormalWarningMins: 15,
    kotRushWarningMins: 25,
    autoPrintKOTOnPunch: true,
    stationRouting: [
      { id: 'stn-1', station: 'Hot Kitchen', printerWidth: '80mm (Standard)', ip: '192.168.1.201', port: 9100, kdsChannel: 'KDS-01 (Mains & Curries)' },
      { id: 'stn-2', station: 'Tandoori Bhatti', printerWidth: '80mm (Standard)', ip: '192.168.1.202', port: 9100, kdsChannel: 'KDS-02 (Tandoor & Starters)' },
      { id: 'stn-3', station: 'Bar/Pantry', printerWidth: '58mm (Compact)', ip: '192.168.1.203', port: 9100, kdsChannel: 'KDS-03 (Beverages & Desserts)' },
      { id: 'stn-4', station: 'Bakery', printerWidth: '58mm (Compact)', ip: '192.168.1.204', port: 9100, kdsChannel: 'KDS-04 (Bakery & Breads)' }
    ]
  },
  inventorySettings: {
    uoms: ['Kg', 'Ltr', 'Pcs', 'Packets', 'Bundle', 'Boxes', 'Cans'],
    lowStockThresholdPercent: 10,
    expiryAlertDaysBuffer: 3,
    autoDeductRecipeIngredients: true,
    mandatoryGRN: true
  },
  paymentBilling: {
    gatewayProvider: 'Razorpay',
    razorpayKeyId: 'rzp_live_abcgrand_882910',
    razorpayKeySecret: '••••••••••••••••••••••••••••',
    merchantVpa: 'abcgrandhotel@icici',
    soundboxProvider: 'Paytm Soundbox 4G',
    roomInvoicePrefix: 'INV-2026/',
    posInvoicePrefix: 'POS-2026/',
    kotSlipPrefix: 'KOT-',
    autoRoundOffPaise: true,
    allowPartialSettlement: true
  },
  guestReservation: {
    mandatoryIdProof: ['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License'],
    freeCancellationHoursPrior: 24,
    retentionChargeWithinHours: '1 Night Room Tariff',
    allowUnmarriedCouples: true,
    corporateDiscountPercent: 10,
    loyaltyTiers: [
      { tier: 'Silver', minStays: 2, discountPercent: 5 },
      { tier: 'Gold', minStays: 6, discountPercent: 10 },
      { tier: 'Platinum', minStays: 15, discountPercent: 15 }
    ]
  },
  housekeepingSettings: {
    standardRoomMins: 25,
    suiteRoomMins: 45,
    linenDeductionOnCheckin: {
      bathTowels: 2,
      soaps: 2,
      dentalKits: 1,
      shampooBottles: 2
    },
    inspectionChecklist: [
      'Fresh Bedlinen and Pillows Stretched',
      'Bath Towels & Toiletries Replenished',
      'AC Filter Cleaned & Remote Operational',
      'Minibar Restocked & Documented',
      'Floor Sanitized & Fragranced'
    ],
    shiftStaffCounts: { morning: 4, evening: 3, night: 1 },
    autoAssignDirtyRooms: true
  },
  maintenanceSettings: {
    defectCategories: [
      'Air Conditioning & HVAC',
      'Plumbing & Faucets',
      'Electrical & Lighting',
      'Carpentry & Locks',
      'Audio/Visual & Smart TVs'
    ],
    amcContracts: [
      { vendor: 'Otis Elevator India Pvt Ltd', equipment: 'Passenger Elevators (x2)', renewalDate: '15 Jan 2027', phone: '+91 22 6678 9000' },
      { vendor: 'Kirloskar Cummins Power', equipment: '125 kVA Standby DG Set', renewalDate: '28 Mar 2027', phone: '+91 20 2538 4000' },
      { vendor: 'Kent RO Systems Enterprise', equipment: 'Commercial RO Plant (500 LPH)', renewalDate: '10 Nov 2026', phone: '+91 120 307 5000' }
    ],
    preventiveIntervals: {
      acDeepWashDays: 30,
      tankDisinfectionDays: 90,
      generatorServicingDays: 60
    },
    autoTriggerMaintenanceTickets: true,
    technicianSmsAlertsEnabled: true,
    audibleChimeOnWorkstation: true,
    escalationMinutes: 30
  },
  staffSecurity: {
    sessionTimeoutMinutes: 30,
    twoFactorAuthEnabled: true,
    twoFactorRoles: ['Administrator', 'General Manager'],
    managerPinRequiredForVoid: true,
    managerPin: '8821',
    managerPinHash: hashPin('8821'),
    immutableAuditLogging: true,
    auditRetentionDays: 365,
    logFailedLogins: true,
    ipRestrictionMode: 'All Authorized Networks'
  },
  notificationSettings: {
    whatsappGatewayProvider: 'Wati / Gupshup',
    whatsappApiKey: 'wti_live_99214_sec_key_token',
    sendRoomBookingVoucher: true,
    sendDigitalBillOnCheckout: true,
    sendDiningKotBill: true,
    smtpHost: 'smtp.sendgrid.net',
    smtpPort: 587,
    smtpUser: 'apikey',
    soundAlarmOnNewBooking: true,
    chimeSound: 'Standard Bell'
  },
  hardwarePrinters: {
    receiptPrinterWidth: '80mm (Standard)',
    connectionInterface: 'Network LAN (IP: 192.168.1.200)',
    printerIpAddress: '192.168.1.200',
    printerPort: 9100,
    autoCutPaper: true,
    cashDrawerOpenPulse: true,
    hotFoodStationPrinter: 'Kitchen Printer 1 (Hot Food Line - 192.168.1.201)',
    barStationPrinter: 'Bar Printer 2 (Beverages & Cocktails - 192.168.1.202)'
  },
  channelManager: {
    engineProvider: 'Staah Max 2-Way Sync',
    apiKey: 'staah_pms_sync_key_99410',
    activeChannels: ['MakeMyTrip', 'Agoda', 'Booking.com', 'Goibibo', 'OYO'],
    availableChannels: ['MakeMyTrip', 'Agoda', 'Booking.com', 'Goibibo', 'OYO', 'Airbnb'],
    overbookingProtection: true,
    bufferRooms: 1,
    rateParityEnforced: true,
    maxAllowedDiscrepancyPercent: 0,
    lastSyncTimestamp: 'Just now'
  }
};

/* =========================================================================
 * 2. INITIAL RESTAURANT TABLES (12 TABLES)
 * Synced with moliaan_pos_tables
 * ========================================================================= */
const DEFAULT_RESTAURANT_TABLES = [
  { id: 'T-01', code: 'T-01', name: 'Table 1', section: 'Main Dining Hall', capacity: '2-Seater', seats: 2, shape: 'Square', floor: 'Ground Floor', minSpend: 0, isVip: false, status: 'Available', active: true, items: [] },
  { id: 'T-02', code: 'T-02', name: 'Table 2', section: 'Main Dining Hall', capacity: '4-Seater', seats: 4, shape: 'Square', floor: 'Ground Floor', minSpend: 0, isVip: false, status: 'Occupied', active: true, items: [{ code: '101', name: 'Paneer Butter Masala', qty: 2 }] },
  { id: 'T-03', code: 'T-03', name: 'Table 3', section: 'Main Dining Hall', capacity: '2-Seater', seats: 2, shape: 'Square', floor: 'Ground Floor', minSpend: 0, isVip: false, status: 'Available', active: true, items: [] },
  { id: 'T-04', code: 'T-04', name: 'Table 4', section: 'Main Dining Hall', capacity: '2-Seater', seats: 2, shape: 'Square', floor: 'Ground Floor', minSpend: 0, isVip: false, status: 'Occupied', active: true, items: [{ code: '103', name: 'Dum Murgh Biryani', qty: 1 }] },
  { id: 'T-05', code: 'T-05', name: 'Table 5', section: 'AC Family Section', capacity: '4-Seater', seats: 4, shape: 'Square', floor: 'Ground Floor', minSpend: 0, isVip: false, status: 'Available', active: true, items: [] },
  { id: 'T-06', code: 'T-06', name: 'Table 6', section: 'AC Family Section', capacity: '4-Seater', seats: 4, shape: 'Square', floor: 'Ground Floor', minSpend: 0, isVip: false, status: 'Available', active: true, items: [] },
  { id: 'T-07', code: 'T-07', name: 'Table 7', section: 'AC Family Section', capacity: '6-Seater', seats: 6, shape: 'Round', floor: 'Ground Floor', minSpend: 500, isVip: true, status: 'Available', active: true, items: [] },
  { id: 'T-08', code: 'T-08', name: 'Table 8', section: 'Garden Terrace', capacity: '4-Seater', seats: 4, shape: 'Round', floor: '1st Floor', minSpend: 0, isVip: false, status: 'Occupied', active: true, items: [{ code: '104', name: 'Butter Tandoori Roti', qty: 4 }] },
  { id: 'T-09', code: 'T-09', name: 'Table 9', section: 'Garden Terrace', capacity: '2-Seater', seats: 2, shape: 'Square', floor: '1st Floor', minSpend: 0, isVip: false, status: 'Available', active: true, items: [] },
  { id: 'T-10', code: 'T-10', name: 'Table 10', section: 'Garden Terrace', capacity: '4-Seater', seats: 4, shape: 'Square', floor: '1st Floor', minSpend: 0, isVip: false, status: 'Available', active: true, items: [] },
  { id: 'T-11', code: 'T-11', name: 'Table 11', section: 'Rooftop Lounge', capacity: '4-Seater', seats: 4, shape: 'Booth', floor: 'Rooftop', minSpend: 800, isVip: true, status: 'Occupied', active: true, items: [{ code: '101', name: 'Paneer Butter Masala', qty: 2 }] },
  { id: 'T-12', code: 'T-12', name: 'Table 12', section: 'Rooftop Lounge', capacity: '8-Seater Family', seats: 8, shape: 'Family Long', floor: 'Rooftop', minSpend: 1500, isVip: true, status: 'Available', active: true, items: [] }
];

/* =========================================================================
 * 3. INITIAL F&B MENU CATALOG
 * Synced with moliaan_pos_menu_master & moliaan_pos_menu_items
 * ========================================================================= */
const DEFAULT_MENU_MASTER = [
  { id: 'menu-1', code: '001', barcode: 'DOSA001', name: 'Masala Dosa', description: 'Crispy fermented rice crepe filled with fragrant spiced potato masala', category: 'Breakfast', diet: 'Pure Veg', isVeg: true, station: 'Hot Kitchen', rate: 120, halfRate: 75, packagingRate: 15, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-1', name: 'Extra Butter', price: 20 }] },
  { id: 'menu-2', code: '002', barcode: 'IDLI002', name: 'Idli Sambar (2 Pcs)', description: 'Steamed rice & lentil cakes served with piping hot dal sambar and coconut chutney', category: 'Breakfast', diet: 'Pure Veg', isVeg: true, station: 'Hot Kitchen', rate: 90, halfRate: 55, packagingRate: 15, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [] },
  { id: 'menu-3', code: '003', barcode: 'POHA003', name: 'Indori Poha', description: 'Flattened rice tempered with mustard, fennel seeds, peanuts & fresh coriander', category: 'Breakfast', diet: 'Pure Veg', isVeg: true, station: 'Hot Kitchen', rate: 70, halfRate: 45, packagingRate: 10, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-2', name: 'Extra Sev / Ratlami', price: 10 }] },
  { id: 'menu-4', code: '004', barcode: 'PARA004', name: 'Aloo Pyaz Paratha', description: 'Stuffed whole wheat tandoor paratha served with curd and homemade pickle', category: 'Breakfast', diet: 'Pure Veg', isVeg: true, station: 'Hot Kitchen', rate: 90, halfRate: 55, packagingRate: 15, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-3', name: 'Extra White Makhan', price: 25 }] },
  { id: 'menu-5', code: '101', barcode: 'PBM101', name: 'Paneer Butter Masala', description: 'Succulent cottage cheese in satin-smooth tomato cashew gravy finished with cream', category: 'Main Course', diet: 'Pure Veg', isVeg: true, station: 'Hot Kitchen', rate: 220, halfRate: 140, packagingRate: 20, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-4', name: 'Extra Cream Swirl', price: 25 }, { id: 'm-5', name: 'Less Spicy', price: 0 }] },
  { id: 'menu-6', code: '102', barcode: 'DAL102', name: 'Dal Makhani Bukhara', description: 'Black lentils slow-cooked overnight with ginger, garlic and creamy churned butter', category: 'Main Course', diet: 'Pure Veg', isVeg: true, station: 'Hot Kitchen', rate: 190, halfRate: 120, packagingRate: 20, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [] },
  { id: 'menu-7', code: '103', barcode: 'BIRY103', name: 'Dum Murgh Biryani', description: 'Aromatic basmati rice layered with spiced marinated chicken and saffron notes', category: 'Main Course', diet: 'Non-Veg', isVeg: false, station: 'Hot Kitchen', rate: 320, halfRate: 200, packagingRate: 25, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-6', name: 'Extra Burani Raita', price: 35 }] },
  { id: 'menu-8', code: '104', barcode: 'ROTI104', name: 'Butter Tandoori Roti', description: 'Crisp whole wheat bread baked in clay tandoor glazed with farm butter', category: 'Breads', diet: 'Pure Veg', isVeg: true, station: 'Tandoori Bhatti', rate: 30, halfRate: 20, packagingRate: 5, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [] },
  { id: 'menu-9', code: '105', barcode: 'NAAN105', name: 'Garlic Butter Naan', description: 'Fine flour leavened bread infused with roasted garlic and coriander sprigs', category: 'Breads', diet: 'Pure Veg', isVeg: true, station: 'Tandoori Bhatti', rate: 65, halfRate: 40, packagingRate: 10, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-7', name: 'Extra Cheese Stuffed', price: 40 }] },
  { id: 'menu-10', code: '201', barcode: 'CHAI201', name: 'Masala Cutting Chai', description: 'Brewed Assam CTC tea leaves infused with ginger, cardamom and whole spices', category: 'Beverages', diet: 'Pure Veg', isVeg: true, station: 'Bar/Pantry', rate: 25, halfRate: 15, packagingRate: 10, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [] },
  { id: 'menu-11', code: '202', barcode: 'COFF202', name: 'South Indian Filter Coffee', description: 'Traditional chicory blend frothed with scalded milk in dabara set', category: 'Beverages', diet: 'Pure Veg', isVeg: true, station: 'Bar/Pantry', rate: 45, halfRate: 30, packagingRate: 10, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [] },
  { id: 'menu-12', code: '301', barcode: 'GUL301', name: 'Hot Gulab Jamun (2 Pcs)', description: 'Khoya dumplings fried to deep copper and soaked in green cardamom syrup', category: 'Desserts', diet: 'Pure Veg', isVeg: true, station: 'Bar/Pantry', rate: 85, halfRate: 50, packagingRate: 15, gstSlab: '5%', inStock: true, isAvailable: true, modifiers: [{ id: 'm-8', name: 'With Vanilla Scoop', price: 45 }] }
];

/* =========================================================================
 * 4. SANITIZATION HELPERS FOR PERSISTENT STORAGE
 * ========================================================================= */
export const sanitizeSettingsForStorage = (cfg) => {
  if (!cfg) return cfg;
  const cloned = JSON.parse(JSON.stringify(cfg));
  if (cloned.staffSecurity) {
    const rawPin = cloned.staffSecurity.managerPin;
    if (rawPin && rawPin !== '••••' && !rawPin.startsWith('sha256_')) {
      cloned.staffSecurity.managerPinHash = hashPin(rawPin);
    } else if (!cloned.staffSecurity.managerPinHash) {
      cloned.staffSecurity.managerPinHash = hashPin('8821');
    }
    cloned.staffSecurity.managerPin = '••••';
  }
  if (cloned.notificationSettings?.whatsappApiKey) {
    cloned.notificationSettings.whatsappApiKey = obfuscateSecret(cloned.notificationSettings.whatsappApiKey);
  }
  if (cloned.channelManager?.apiKey) {
    cloned.channelManager.apiKey = obfuscateSecret(cloned.channelManager.apiKey);
  }
  return cloned;
};

export const deserializeSettingsFromStorage = (parsed) => {
  if (!parsed) return null;
  const cloned = JSON.parse(JSON.stringify(parsed));
  if (cloned.notificationSettings?.whatsappApiKey) {
    cloned.notificationSettings.whatsappApiKey = deobfuscateSecret(cloned.notificationSettings.whatsappApiKey);
  }
  if (cloned.channelManager?.apiKey) {
    cloned.channelManager.apiKey = deobfuscateSecret(cloned.channelManager.apiKey);
  }
  return cloned;
};

/* =========================================================================
 * 5. MASTER NAVIGATION CONFIGURATION (TWO-TIER WORKSPACE)
 * ========================================================================= */
const MASTER_TABS = [
  {
    id: 'property',
    label: 'Property & Tax Profile',
    desc: 'Hotel info, GSTIN & check-in/out timings',
    icon: Building2,
    badge: 'Master 1'
  },
  {
    id: 'rooms',
    label: 'Rooms & Floors Master',
    desc: 'Room inventory, floor series & tariffs',
    icon: BedDouble,
    badge: 'Master 2'
  },
  {
    id: 'restaurant',
    label: 'Restaurant, Tables & Menu Master',
    desc: 'Dining tables, menu, taxes & Room Service QR',
    icon: Utensils,
    badge: 'Master 3'
  },
  {
    id: 'billing',
    label: 'Billing, UPI & Hardware',
    desc: 'Gateways, UPI VPA & thermal printers',
    icon: CreditCard,
    badge: 'Master 4'
  },
  {
    id: 'policies',
    label: 'Policies & Automation',
    desc: 'ID proof rules, 2FA & WhatsApp alerts',
    icon: ShieldCheck,
    badge: 'Master 5'
  }
];

export default function HotelSettingsModule({ notify: externalNotify }) {
  const navigate = useNavigate();
  const hotelCtx = useHotelContext();

  const notify = useCallback((msg, type = 'success') => {
    if (externalNotify) {
      externalNotify(msg, type);
    }
    setToastMessage(msg);
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 3000);
  }, [externalNotify]);

  // 1. Core Config State
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_hotel_master_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        const deserialized = deserializeSettingsFromStorage(parsed);
        return {
          ...DEFAULT_CONFIG,
          ...deserialized,
          hotelProperty: { ...DEFAULT_CONFIG.hotelProperty, ...(deserialized?.hotelProperty || {}) },
          roomSettings: { ...DEFAULT_CONFIG.roomSettings, ...(deserialized?.roomSettings || {}) },
          restaurantPOS: { ...DEFAULT_CONFIG.restaurantPOS, ...(deserialized?.restaurantPOS || {}) },
          inventorySettings: { ...DEFAULT_CONFIG.inventorySettings, ...(deserialized?.inventorySettings || {}) },
          paymentBilling: { ...DEFAULT_CONFIG.paymentBilling, ...(deserialized?.paymentBilling || {}) },
          guestReservation: { ...DEFAULT_CONFIG.guestReservation, ...(deserialized?.guestReservation || {}) },
          housekeepingSettings: { ...DEFAULT_CONFIG.housekeepingSettings, ...(deserialized?.housekeepingSettings || {}) },
          maintenanceSettings: { ...DEFAULT_CONFIG.maintenanceSettings, ...(deserialized?.maintenanceSettings || {}) },
          staffSecurity: { ...DEFAULT_CONFIG.staffSecurity, ...(deserialized?.staffSecurity || {}) },
          notificationSettings: { ...DEFAULT_CONFIG.notificationSettings, ...(deserialized?.notificationSettings || {}) },
          hardwarePrinters: { ...DEFAULT_CONFIG.hardwarePrinters, ...(deserialized?.hardwarePrinters || {}) },
          channelManager: { ...DEFAULT_CONFIG.channelManager, ...(deserialized?.channelManager || {}) }
        };
      }
    } catch (e) {
      console.warn('Could not parse moliaan_hotel_master_settings', e);
    }
    return DEFAULT_CONFIG;
  });

  // 2. Physical Dining Tables State (moliaan_pos_tables)
  const [tables, setTables] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_tables');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(t => ({
            ...t,
            code: t.code || t.id || 'T-01',
            seats: t.seats || (t.capacity?.includes('2') ? 2 : t.capacity?.includes('4') ? 4 : t.capacity?.includes('6') ? 6 : 8),
            shape: t.shape || 'Square',
            floor: t.floor || 'Ground Floor',
            minSpend: t.minSpend !== undefined ? Number(t.minSpend) : 0,
            isVip: t.isVip !== undefined ? Boolean(t.isVip) : false,
            active: t.active !== undefined ? t.active : true,
            section: t.section || 'Main Dining Hall',
            items: Array.isArray(t.items) ? t.items : []
          }));
        }
      }
    } catch (e) {
      console.warn('Could not parse moliaan_pos_tables', e);
    }
    return DEFAULT_RESTAURANT_TABLES;
  });

  // 3. F&B Menu Catalog State (moliaan_pos_menu_master & moliaan_pos_menu_items)
  const [menuDishes, setMenuDishes] = useState(() => {
    try {
      const savedMaster = localStorage.getItem('moliaan_pos_menu_master');
      if (savedMaster) {
        const parsed = JSON.parse(savedMaster);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(item => ({
            ...item,
            barcode: item.barcode || '',
            description: item.description || '',
            packagingRate: Number(item.packagingRate || 10),
            inStock: item.inStock !== false && item.isAvailable !== false,
            isAvailable: item.inStock !== false && item.isAvailable !== false,
            modifiers: Array.isArray(item.modifiers) ? item.modifiers : []
          }));
        }
      }
      const savedItems = localStorage.getItem('moliaan_pos_menu_items');
      if (savedItems) {
        const parsed = JSON.parse(savedItems);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => ({
            id: item.id || `menu-auto-${idx}`,
            code: item.code || String(idx + 101),
            barcode: item.barcode || '',
            name: item.name,
            description: item.description || '',
            category: item.category || 'Main Course',
            diet: item.diet || (item.isVeg ? 'Pure Veg' : 'Non-Veg'),
            isVeg: item.isVeg !== undefined ? item.isVeg : true,
            station: item.station || 'Hot Kitchen',
            rate: Number(item.price || item.rate) || 180,
            halfRate: Number(item.halfRate) || Math.round(Number(item.price || item.rate || 180) * 0.65) || 110,
            packagingRate: Number(item.packagingRate || 10),
            gstSlab: item.gstSlab || '5%',
            inStock: item.inStock !== false && item.isAvailable !== false,
            isAvailable: item.inStock !== false && item.isAvailable !== false,
            modifiers: Array.isArray(item.modifiers) ? item.modifiers : []
          }));
        }
      }
    } catch (e) {
      console.warn('Could not parse moliaan_pos_menu_master', e);
    }
    return DEFAULT_MENU_MASTER;
  });

  // 4. Physical Rooms Inventory State (moliaan_hotel_rooms)
  const [rooms, setRooms] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_hotel_rooms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not parse moliaan_hotel_rooms', e);
    }
    return INITIAL_ROOMS;
  });

  // Save changes indicators
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Two-Tier Navigation State
  const [activeMaster, setActiveMaster] = useState('property');
  const [subTab, setSubTab] = useState('tables'); // contextual based on activeMaster
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  // Sync subTab defaults when activeMaster changes
  useEffect(() => {
    if (activeMaster === 'restaurant') setSubTab('tables');
    else if (activeMaster === 'rooms') setSubTab('inventory');
    else if (activeMaster === 'billing') setSubTab('gateways');
    else if (activeMaster === 'policies') setSubTab('guest');
  }, [activeMaster]);

  // Seed storage once on mount
  useEffect(() => {
    try {
      if (!localStorage.getItem('moliaan_hotel_master_settings')) {
        const sanitized = sanitizeSettingsForStorage(config);
        safeSetItem('moliaan_hotel_master_settings', sanitized);
        safeSetItem('moliaan_master_settings', sanitized);
      }
      if (!localStorage.getItem('moliaan_pos_tables')) {
        safeSetItem('moliaan_pos_tables', tables);
      }
      if (!localStorage.getItem('moliaan_pos_menu_master')) {
        safeSetItem('moliaan_pos_menu_master', menuDishes);
        safeSetItem('moliaan_pos_menu_items', menuDishes);
      }
      if (!localStorage.getItem('moliaan_hotel_rooms')) {
        safeSetItem('moliaan_hotel_rooms', rooms);
      }
    } catch (e) {
      console.warn('Could not seed initial storage', e);
    }
  }, []);

  // Update nested config
  const updateConfig = useCallback((moduleKey, key, value) => {
    setConfig(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [key]: value
      }
    }));
    setHasUnsavedChanges(true);
  }, []);

  /* =========================================================================
   * DINING TABLES CRUD STATE & HANDLERS (FULL POS FLOOR SPEC)
   * ========================================================================= */
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [showBulkTableModal, setShowBulkTableModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrTable, setQrTable] = useState(null);
  const [editingTableId, setEditingTableId] = useState(null);
  const [tableFilterSection, setTableFilterSection] = useState('All');
  const [tableFilterCapacity, setTableFilterCapacity] = useState('All');

  const initialTableForm = useMemo(() => ({
    code: '',
    name: '',
    section: 'Main Dining Hall',
    capacity: '4-Seater',
    seats: 4,
    shape: 'Square',
    floor: 'Ground Floor',
    minSpend: 0,
    isVip: false,
    active: true
  }), []);

  const [tableForm, setTableForm] = useState(initialTableForm);

  const [bulkTableForm, setBulkTableForm] = useState({
    prefix: 'T-',
    fromNumber: 11,
    toNumber: 15,
    section: 'Garden Terrace',
    capacity: '4-Seater',
    seats: 4,
    shape: 'Square',
    floor: '1st Floor',
    minSpend: 0,
    isVip: false
  });

  const handleOpenAddTable = () => {
    setEditingTableId(null);
    const nextNum = tables.length + 1;
    const nextCode = nextNum < 10 ? `T-0${nextNum}` : `T-${nextNum}`;
    setTableForm({
      code: nextCode,
      name: `Table ${nextNum}`,
      section: config.restaurantPOS.sections[0] || 'Main Dining Hall',
      capacity: '4-Seater',
      seats: 4,
      shape: 'Square',
      floor: 'Ground Floor',
      minSpend: 0,
      isVip: false,
      active: true
    });
    setShowAddTableModal(true);
  };

  const handleOpenEditTable = (t) => {
    setEditingTableId(t.id || t.code);
    setTableForm({
      code: t.code || t.id,
      name: t.name || t.code,
      section: t.section || 'Main Dining Hall',
      capacity: t.capacity || '4-Seater',
      seats: t.seats || 4,
      shape: t.shape || 'Square',
      floor: t.floor || 'Ground Floor',
      minSpend: t.minSpend || 0,
      isVip: Boolean(t.isVip),
      active: t.active !== undefined ? t.active : true
    });
    setShowAddTableModal(true);
  };

  const handleOpenQrModal = (t) => {
    setQrTable(t);
    setShowQrModal(true);
  };

  const handleSaveTableForm = (e) => {
    if (e) e.preventDefault();
    const cleanCode = tableForm.code.trim().toUpperCase();
    if (!cleanCode) {
      notify('Please enter a valid Table Code (e.g. T-05)', 'error');
      return;
    }

    // Unique Table Code enforcement
    const isDuplicate = tables.some(t => {
      const existing = (t.code || t.id || '').toUpperCase();
      if (editingTableId) {
        return existing === cleanCode && (t.id !== editingTableId && t.code !== editingTableId);
      }
      return existing === cleanCode;
    });

    if (isDuplicate) {
      notify(`Table code "${cleanCode}" already exists! Please use a unique table code.`, 'error');
      return;
    }

    const seatsNum = parseInt(tableForm.seats, 10) || (tableForm.capacity?.includes('2') ? 2 : tableForm.capacity?.includes('4') ? 4 : tableForm.capacity?.includes('6') ? 6 : 8);

    let updated;
    if (editingTableId) {
      updated = tables.map(t => {
        if ((t.id === editingTableId) || (t.code === editingTableId)) {
          return {
            ...t,
            code: cleanCode,
            name: tableForm.name.trim() || cleanCode,
            section: tableForm.section,
            capacity: `${seatsNum}-Seater`,
            seats: seatsNum,
            shape: tableForm.shape,
            floor: tableForm.floor,
            minSpend: Number(tableForm.minSpend) || 0,
            isVip: Boolean(tableForm.isVip),
            active: tableForm.active
          };
        }
        return t;
      });
      notify(`Table "${cleanCode}" updated successfully!`, 'success');
    } else {
      const newTable = {
        id: cleanCode,
        code: cleanCode,
        name: tableForm.name.trim() || cleanCode,
        section: tableForm.section,
        capacity: `${seatsNum}-Seater`,
        seats: seatsNum,
        shape: tableForm.shape,
        floor: tableForm.floor,
        minSpend: Number(tableForm.minSpend) || 0,
        isVip: Boolean(tableForm.isVip),
        status: 'Available',
        startedAt: null,
        steward: 'Suresh',
        notes: '',
        items: [],
        active: tableForm.active
      };
      updated = [...tables, newTable];
      notify(`Table "${cleanCode}" (${seatsNum} Seats) added to ${tableForm.section}!`, 'success');
    }

    setTables(updated);
    safeSetItem('moliaan_pos_tables', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_tables', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:tables-updated', { detail: updated }));
    setShowAddTableModal(false);
    setEditingTableId(null);
  };

  // Bulk Table Generator Handler
  const handleGenerateBulkTables = (e) => {
    if (e) e.preventDefault();
    const start = parseInt(bulkTableForm.fromNumber, 10);
    const end = parseInt(bulkTableForm.toNumber, 10);
    if (isNaN(start) || isNaN(end) || start > end) {
      notify('Please enter a valid From and To range', 'error');
      return;
    }
    const prefix = (bulkTableForm.prefix || 'T-').trim().toUpperCase();
    const seatsNum = Number(bulkTableForm.seats) || 4;

    const generated = [];
    for (let num = start; num <= end; num++) {
      const codeStr = `${prefix}${num < 10 ? '0' + num : num}`;
      generated.push({
        id: codeStr,
        code: codeStr,
        name: `Table ${num}`,
        section: bulkTableForm.section,
        capacity: `${seatsNum}-Seater`,
        seats: seatsNum,
        shape: bulkTableForm.shape || 'Square',
        floor: bulkTableForm.floor || '1st Floor',
        minSpend: Number(bulkTableForm.minSpend) || 0,
        isVip: Boolean(bulkTableForm.isVip),
        status: 'Available',
        startedAt: null,
        steward: 'Suresh',
        notes: '',
        items: [],
        active: true
      });
    }

    const existingMap = new Map(tables.map(t => [(t.code || t.id).toUpperCase(), t]));
    generated.forEach(t => existingMap.set((t.code || t.id).toUpperCase(), t));
    const updated = Array.from(existingMap.values());

    setTables(updated);
    safeSetItem('moliaan_pos_tables', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_tables', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:tables-updated', { detail: updated }));
    notify(`Generated ${generated.length} tables (${prefix}${start < 10 ? '0' + start : start} to ${prefix}${end}) in "${bulkTableForm.section}"!`, 'success');
    setShowBulkTableModal(false);
  };

  // ACTIVE RUNNING ORDERS DELETION GUARD
  const handleDeleteTable = (idOrCode) => {
    const target = tables.find(t => (t.id === idOrCode || t.code === idOrCode));
    if (target) {
      const hasActiveOrders = Array.isArray(target.items) && target.items.length > 0;
      const isOccupied = target.status === 'Occupied' || target.status === 'Running';
      if (hasActiveOrders || isOccupied) {
        notify(`⚠️ Cannot delete Table "${target.code || target.name}": Table has active running orders or is currently Occupied! Please settle or clear the table in Restaurant POS first.`, 'error');
        return;
      }
    }

    const updated = tables.filter(t => (t.id !== idOrCode && t.code !== idOrCode));
    setTables(updated);
    safeSetItem('moliaan_pos_tables', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_tables', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:tables-updated', { detail: updated }));
    notify(`Table removed from restaurant layout.`, 'info');
  };

  const handleToggleTableActive = (idOrCode) => {
    const updated = tables.map(t => {
      if (t.id === idOrCode || t.code === idOrCode) {
        return { ...t, active: !t.active };
      }
      return t;
    });
    setTables(updated);
    safeSetItem('moliaan_pos_tables', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_tables', newValue: JSON.stringify(updated) }));
  };

  /* =========================================================================
   * F&B MENU CATALOG CRUD STATE & HANDLERS (FULL POS SPEC + MODIFIERS)
   * ========================================================================= */
  const [showAddDishModal, setShowAddDishModal] = useState(false);
  const [editingDishId, setEditingDishId] = useState(null);
  const [menuFilterCategory, setMenuFilterCategory] = useState('All');
  const [menuFilterDiet, setMenuFilterDiet] = useState('All');

  // Modifiers Builder State & Billing Hardware States
  const [newModifierName, setNewModifierName] = useState('');
  const [newModifierPrice, setNewModifierPrice] = useState('');
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [testUpiAmount, setTestUpiAmount] = useState(500);

  const initialDishForm = useMemo(() => ({
    code: '',
    barcode: '',
    name: '',
    description: '',
    category: 'Starters',
    diet: 'Pure Veg',
    isVeg: true,
    station: 'Hot Kitchen',
    prepTimeMins: 15,
    spiceLevel: 'Medium',
    isChefSpecial: false,
    isBestSeller: false,
    isJainAvailable: false,
    allergens: [],
    rate: 220,
    halfRate: 140,
    packagingRate: 15,
    gstSlab: '5%',
    inStock: true,
    modifiers: []
  }), []);

  const [dishForm, setDishForm] = useState(initialDishForm);

  const toggleDishAllergen = (allergen) => {
    setDishForm(prev => {
      const list = Array.isArray(prev.allergens) ? prev.allergens : [];
      if (list.includes(allergen)) {
        return { ...prev, allergens: list.filter(a => a !== allergen) };
      } else {
        return { ...prev, allergens: [...list, allergen] };
      }
    });
  };

  const handleSimulateSoundbox = () => {
    notify(`🔊 Soundbox Voice Alert: "Paytm par ₹${testUpiAmount} prapt hue!" (UPI Audio Chime Verified)`, 'success');
  };

  const handleTestPrintReceipt = () => {
    notify(`🖨️ ESC/POS Thermal Receipt Print packet dispatched to ${config.hardwarePrinters.printerIpAddress}:${config.hardwarePrinters.printerPort}!`, 'info');
  };

  const handleOpenAddDish = () => {
    setEditingDishId(null);
    const nextCode = String(menuDishes.length + 101);
    setDishForm({
      code: nextCode,
      barcode: `POS-${nextCode}`,
      name: '',
      description: '',
      category: 'Starters',
      diet: 'Pure Veg',
      isVeg: true,
      station: 'Hot Kitchen',
      prepTimeMins: 15,
      spiceLevel: 'Medium',
      isChefSpecial: false,
      isBestSeller: false,
      isJainAvailable: false,
      allergens: [],
      rate: 260,
      halfRate: 160,
      packagingRate: 15,
      gstSlab: '5%',
      inStock: true,
      modifiers: []
    });
    setNewModifierName('');
    setNewModifierPrice('');
    setShowAddDishModal(true);
  };

  const handleOpenEditDish = (d) => {
    setEditingDishId(d.id || d.code);
    setDishForm({
      code: d.code,
      barcode: d.barcode || `POS-${d.code}`,
      name: d.name,
      description: d.description || '',
      category: d.category || 'Main Course',
      diet: d.diet || (d.isVeg ? 'Pure Veg' : 'Non-Veg'),
      isVeg: d.isVeg !== undefined ? d.isVeg : true,
      station: d.station || 'Hot Kitchen',
      prepTimeMins: Number(d.prepTimeMins) || 15,
      spiceLevel: d.spiceLevel || 'Medium',
      isChefSpecial: Boolean(d.isChefSpecial),
      isBestSeller: Boolean(d.isBestSeller),
      isJainAvailable: Boolean(d.isJainAvailable),
      allergens: Array.isArray(d.allergens) ? d.allergens : [],
      rate: d.rate || d.price || 180,
      halfRate: d.halfRate || Math.round((d.rate || 180) * 0.65),
      packagingRate: d.packagingRate || 15,
      gstSlab: d.gstSlab || '5%',
      inStock: d.inStock !== false && d.isAvailable !== false,
      modifiers: Array.isArray(d.modifiers) ? [...d.modifiers] : []
    });
    setNewModifierName('');
    setNewModifierPrice('');
    setShowAddDishModal(true);
  };

  // Modifier Actions
  const handleAddModifier = () => {
    if (!newModifierName.trim()) {
      notify('Please enter an Add-on / Modifier name (e.g. Extra Mint Dip)', 'error');
      return;
    }
    const priceNum = Number(newModifierPrice) || 0;
    const newMod = {
      id: `mod-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: newModifierName.trim(),
      price: priceNum
    };
    setDishForm(prev => ({
      ...prev,
      modifiers: [...(prev.modifiers || []), newMod]
    }));
    setNewModifierName('');
    setNewModifierPrice('');
    notify(`Added modifier "${newMod.name}" (+₹${priceNum})`, 'info');
  };

  const handleRemoveModifier = (index) => {
    setDishForm(prev => ({
      ...prev,
      modifiers: (prev.modifiers || []).filter((_, i) => i !== index)
    }));
  };

  // Toggle Live Stock / 86 Out of Stock
  const handleToggleDishStock = (idOrCode) => {
    let dishName = '';
    let nextStatus = false;
    const updated = menuDishes.map(d => {
      if (d.id === idOrCode || d.code === idOrCode) {
        dishName = d.name;
        nextStatus = !Boolean(d.inStock !== false && d.isAvailable !== false);
        return {
          ...d,
          inStock: nextStatus,
          isAvailable: nextStatus
        };
      }
      return d;
    });

    setMenuDishes(updated);
    safeSetItem('moliaan_pos_menu_master', updated);
    safeSetItem('moliaan_pos_menu_items', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_master', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_items', newValue: JSON.stringify(updated) }));

    if (nextStatus) {
      notify(`Dish "${dishName}" is now IN-STOCK! Accepting orders in POS.`, 'success');
    } else {
      notify(`Dish "${dishName}" marked 86 OUT OF STOCK! Disabled in POS.`, 'info');
    }
  };

  // Duplicate Dish
  const handleDuplicateDish = (d) => {
    const newCode = `${d.code}-CP`;
    const duplicated = {
      ...d,
      id: `menu-dup-${Date.now()}`,
      code: newCode,
      name: `${d.name} (Copy)`,
      barcode: d.barcode ? `${d.barcode}-CP` : '',
      inStock: true,
      isAvailable: true
    };
    const updated = [...menuDishes, duplicated];
    setMenuDishes(updated);
    safeSetItem('moliaan_pos_menu_master', updated);
    safeSetItem('moliaan_pos_menu_items', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_master', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_items', newValue: JSON.stringify(updated) }));
    notify(`Duplicated "${d.name}" as "${duplicated.name}" (Code #${newCode})!`, 'success');
  };

  const handleSaveDishForm = (e) => {
    if (e) e.preventDefault();
    const cleanName = dishForm.name.trim();
    const cleanCode = dishForm.code.trim();

    if (!cleanName) {
      notify('Please enter a valid Dish Name (e.g. Murgh Malai Tikka)', 'error');
      return;
    }
    if (!cleanCode) {
      notify('Please enter an Item Code (e.g. 108)', 'error');
      return;
    }

    const rateNum = Number(dishForm.rate);
    if (isNaN(rateNum) || rateNum <= 0) {
      notify('Dish rate must be greater than ₹0!', 'error');
      return;
    }

    // Unique Item Code Validation
    const codeConflict = menuDishes.some(d => {
      const existing = String(d.code).toLowerCase();
      if (editingDishId) {
        return existing === cleanCode.toLowerCase() && (d.id !== editingDishId && d.code !== editingDishId);
      }
      return existing === cleanCode.toLowerCase();
    });

    if (codeConflict) {
      notify(`An item with Code "${cleanCode}" already exists! Please use a unique code.`, 'error');
      return;
    }

    const halfRateNum = dishForm.halfRate ? Number(dishForm.halfRate) : Math.round(rateNum * 0.65);
    const packagingNum = dishForm.packagingRate ? Number(dishForm.packagingRate) : 15;
    const isVegVal = dishForm.diet === 'Pure Veg' || dishForm.diet === 'Vegan' || dishForm.isVeg;

    let updated;
    if (editingDishId) {
      updated = menuDishes.map(d => {
        if (d.id === editingDishId || d.code === editingDishId) {
          return {
            ...d,
            code: cleanCode,
            barcode: dishForm.barcode.trim(),
            name: cleanName,
            description: dishForm.description.trim(),
            category: dishForm.category,
            diet: dishForm.diet,
            isVeg: isVegVal,
            station: dishForm.station,
            prepTimeMins: Number(dishForm.prepTimeMins) || 15,
            spiceLevel: dishForm.spiceLevel || 'Medium',
            isChefSpecial: Boolean(dishForm.isChefSpecial),
            isBestSeller: Boolean(dishForm.isBestSeller),
            isJainAvailable: Boolean(dishForm.isJainAvailable),
            allergens: dishForm.allergens || [],
            rate: rateNum,
            price: rateNum,
            halfRate: halfRateNum,
            packagingRate: packagingNum,
            gstSlab: dishForm.gstSlab,
            inStock: dishForm.inStock !== false,
            isAvailable: dishForm.inStock !== false,
            modifiers: dishForm.modifiers || []
          };
        }
        return d;
      });
      notify(`Dish "${cleanName}" updated successfully!`, 'success');
    } else {
      const newDish = {
        id: `menu-${Date.now()}`,
        code: cleanCode,
        barcode: dishForm.barcode.trim(),
        name: cleanName,
        description: dishForm.description.trim(),
        category: dishForm.category,
        diet: dishForm.diet,
        isVeg: isVegVal,
        station: dishForm.station,
        prepTimeMins: Number(dishForm.prepTimeMins) || 15,
        spiceLevel: dishForm.spiceLevel || 'Medium',
        isChefSpecial: Boolean(dishForm.isChefSpecial),
        isBestSeller: Boolean(dishForm.isBestSeller),
        isJainAvailable: Boolean(dishForm.isJainAvailable),
        allergens: dishForm.allergens || [],
        rate: rateNum,
        price: rateNum,
        halfRate: halfRateNum,
        packagingRate: packagingNum,
        gstSlab: dishForm.gstSlab,
        inStock: dishForm.inStock !== false,
        isAvailable: dishForm.inStock !== false,
        modifiers: dishForm.modifiers || []
      };
      updated = [...menuDishes, newDish];
      notify(`Dish "${cleanName}" (₹${rateNum}) added to menu catalog!`, 'success');
    }

    setMenuDishes(updated);
    safeSetItem('moliaan_pos_menu_master', updated);
    safeSetItem('moliaan_pos_menu_items', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_master', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_items', newValue: JSON.stringify(updated) }));
    setShowAddDishModal(false);
    setEditingDishId(null);
  };

  const handleDeleteDish = (idOrCode) => {
    const updated = menuDishes.filter(d => d.id !== idOrCode && d.code !== idOrCode);
    setMenuDishes(updated);
    safeSetItem('moliaan_pos_menu_master', updated);
    safeSetItem('moliaan_pos_menu_items', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_master', newValue: JSON.stringify(updated) }));
    notify(`Dish removed from menu.`, 'info');
  };

  /* =========================================================================
   * DINING SECTIONS MANAGEMENT (FULL CRUD)
   * ========================================================================= */
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [sectionForm, setSectionForm] = useState({
    name: '',
    steward: 'Suresh Kumar',
    serviceChargePercent: 5,
    floor: 'Ground Floor'
  });

  const handleSaveSection = (e) => {
    if (e) e.preventDefault();
    const sName = sectionForm.name.trim();
    if (!sName) {
      notify('Please enter a Section Name (e.g. Poolside Cabana)', 'error');
      return;
    }
    const currentSections = config.restaurantPOS.sectionsList || [];
    if (currentSections.some(s => s.name.toLowerCase() === sName.toLowerCase())) {
      notify(`Section "${sName}" already exists!`, 'error');
      return;
    }
    const newSec = {
      id: `sec-${Date.now()}`,
      name: sName,
      steward: sectionForm.steward.trim() || 'Suresh Kumar',
      serviceChargePercent: Number(sectionForm.serviceChargePercent) || 5,
      floor: sectionForm.floor || 'Ground Floor'
    };
    const updatedList = [...currentSections, newSec];
    const updatedNames = [...(config.restaurantPOS.sections || []), sName];
    updateConfig('restaurantPOS', 'sectionsList', updatedList);
    updateConfig('restaurantPOS', 'sections', updatedNames);
    setShowAddSectionModal(false);
    setSectionForm({ name: '', steward: 'Suresh Kumar', serviceChargePercent: 5, floor: 'Ground Floor' });
    notify(`Section "${sName}" added to restaurant layout!`, 'success');
  };

  const handleDeleteSection = (secName) => {
    const tablesWithSec = tables.filter(t => t.section === secName);
    if (tablesWithSec.length > 0) {
      notify(`Cannot delete Section "${secName}": ${tablesWithSec.length} tables are currently assigned! Reassign tables first.`, 'error');
      return;
    }
    const updatedList = (config.restaurantPOS.sectionsList || []).filter(s => s.name !== secName);
    const updatedNames = (config.restaurantPOS.sections || []).filter(s => s !== secName);
    updateConfig('restaurantPOS', 'sectionsList', updatedList);
    updateConfig('restaurantPOS', 'sections', updatedNames);
    notify(`Section "${secName}" removed from layout.`, 'info');
  };

  /* =========================================================================
   * ROOMS & INVENTORY CRUD HANDLERS (ENTERPRISE PMS & INVENTORY SPEC)
   * ========================================================================= */
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showBulkRoomModal, setShowBulkRoomModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomFilterFloor, setRoomFilterFloor] = useState('All');
  const [roomFilterCategory, setRoomFilterCategory] = useState('All');
  const [roomFilterStatus, setRoomFilterStatus] = useState('All');
  const [roomFilterWing, setRoomFilterWing] = useState('All');
  const [roomTableSearch, setRoomTableSearch] = useState('');

  const initialRoomForm = useMemo(() => ({
    roomNumber: '',
    floor: '1st Floor',
    wing: 'Main Wing',
    type: 'Deluxe King',
    bed: '1 King Bed',
    rate: 3200,
    basePrice: 3200,
    weekendRate: 3680,
    extraBedCharge: 800,
    dayUseRate: 1800,
    maxAdults: 2,
    maxChildren: 1,
    maxGuests: 3,
    roomSizeSqFt: 350,
    viewType: 'City View',
    smokingPolicy: 'Non-Smoking',
    isAccessible: false,
    connectingRoom: 'None',
    keycardLockId: '',
    status: 'Available',
    cleanliness: 'Clean',
    amenities: ['WiFi', 'SmartTV', 'AC', 'Safe', 'Geyser', 'WorkDesk'],
    maintenanceNotes: '',
    isOtaEnabled: true,
    otaChannels: ['MMT', 'OYO', 'BOOKING_COM'],
    otaDynamicRate: 3400
  }), []);

  const [roomForm, setRoomForm] = useState(initialRoomForm);

  const [bulkRoomForm, setBulkRoomForm] = useState({
    startNumber: 101,
    endNumber: 110,
    floor: '1st Floor',
    wing: 'Main Wing',
    type: 'Deluxe King',
    rate: 3200,
    bed: '1 King Bed'
  });

  const handleOpenAddRoom = () => {
    setEditingRoomId(null);
    setRoomForm(initialRoomForm);
    setShowAddRoomModal(true);
  };

  const toggleRoomAmenity = (amenityName) => {
    setRoomForm(prev => {
      const list = Array.isArray(prev.amenities) ? prev.amenities : [];
      if (list.includes(amenityName)) {
        return { ...prev, amenities: list.filter(a => a !== amenityName) };
      } else {
        return { ...prev, amenities: [...list, amenityName] };
      }
    });
  };

  const toggleRoomOtaChannel = (channelName) => {
    setRoomForm(prev => {
      const list = Array.isArray(prev.otaChannels) ? prev.otaChannels : [];
      if (list.includes(channelName)) {
        return { ...prev, otaChannels: list.filter(c => c !== channelName) };
      } else {
        return { ...prev, otaChannels: [...list, channelName] };
      }
    });
  };

  const handleOpenEditRoom = (room) => {
    setEditingRoomId(room.id || room.roomNumber);
    setRoomForm({
      roomNumber: room.roomNumber || room.id || '',
      floor: room.floor || '1st Floor',
      wing: room.wing || 'Main Wing',
      type: room.type || 'Deluxe King',
      bed: room.bed || '1 King Bed',
      rate: Number(room.rate || room.basePrice) || 3200,
      basePrice: Number(room.basePrice || room.rate) || 3200,
      weekendRate: Number(room.weekendRate) || Math.round(Number(room.rate || 3200) * 1.15),
      extraBedCharge: Number(room.extraBedCharge) || 800,
      dayUseRate: Number(room.dayUseRate) || Math.round(Number(room.rate || 3200) * 0.55),
      maxAdults: Number(room.adults || room.maxAdults) || (room.type?.includes('Suite') ? 4 : 2),
      maxChildren: Number(room.children || room.maxChildren) || 1,
      maxGuests: Number(room.maxGuests) || (room.type?.includes('Suite') ? 5 : 3),
      roomSizeSqFt: Number(room.roomSizeSqFt) || (room.type?.includes('Suite') ? 550 : 320),
      viewType: room.viewType || 'City View',
      smokingPolicy: room.smokingPolicy || 'Non-Smoking',
      isAccessible: Boolean(room.isAccessible),
      connectingRoom: room.connectingRoom || 'None',
      keycardLockId: room.keycardLockId || `DL-${room.roomNumber}`,
      status: room.status || 'Available',
      cleanliness: room.cleanliness || (room.status === 'Dirty' ? 'Dirty' : 'Clean'),
      amenities: Array.isArray(room.amenities) && room.amenities.length > 0
        ? room.amenities
        : ['WiFi', 'SmartTV', 'AC', 'Safe', 'Geyser', 'WorkDesk'],
      maintenanceNotes: room.maintenanceNotes || '',
      isOtaEnabled: room.isOtaEnabled !== undefined ? room.isOtaEnabled : true,
      otaChannels: Array.isArray(room.otaChannels) ? room.otaChannels : ['MMT', 'OYO', 'BOOKING_COM'],
      otaDynamicRate: Number(room.otaDynamicRate) || Number(room.rate) || 3200
    });
    setShowAddRoomModal(true);
  };

  const handleDuplicateRoom = (room) => {
    const rawNum = parseInt(room.roomNumber, 10);
    const nextNum = isNaN(rawNum) ? `${room.roomNumber}-Copy` : String(rawNum + 1);
    setEditingRoomId(null);
    setRoomForm({
      ...initialRoomForm,
      roomNumber: nextNum,
      floor: room.floor || '1st Floor',
      wing: room.wing || 'Main Wing',
      type: room.type || 'Deluxe King',
      bed: room.bed || '1 King Bed',
      rate: Number(room.rate || room.basePrice) || 3200,
      basePrice: Number(room.basePrice || room.rate) || 3200,
      weekendRate: Number(room.weekendRate) || Math.round(Number(room.rate || 3200) * 1.15),
      extraBedCharge: Number(room.extraBedCharge) || 800,
      dayUseRate: Number(room.dayUseRate) || Math.round(Number(room.rate || 3200) * 0.55),
      maxAdults: Number(room.adults || room.maxAdults) || (room.type?.includes('Suite') ? 4 : 2),
      maxChildren: Number(room.children || room.maxChildren) || 1,
      maxGuests: Number(room.maxGuests) || (room.type?.includes('Suite') ? 5 : 3),
      roomSizeSqFt: Number(room.roomSizeSqFt) || (room.type?.includes('Suite') ? 550 : 320),
      viewType: room.viewType || 'City View',
      smokingPolicy: room.smokingPolicy || 'Non-Smoking',
      isAccessible: Boolean(room.isAccessible),
      connectingRoom: 'None',
      keycardLockId: `DL-${nextNum}`,
      status: 'Available',
      cleanliness: 'Clean',
      amenities: Array.isArray(room.amenities) && room.amenities.length > 0
        ? room.amenities
        : ['WiFi', 'SmartTV', 'AC', 'Safe', 'Geyser', 'WorkDesk'],
      maintenanceNotes: '',
      isOtaEnabled: room.isOtaEnabled !== undefined ? room.isOtaEnabled : true,
      otaChannels: Array.isArray(room.otaChannels) ? room.otaChannels : ['MMT', 'OYO', 'BOOKING_COM'],
      otaDynamicRate: Number(room.otaDynamicRate) || Number(room.rate) || 3200
    });
    setShowAddRoomModal(true);
    notify(`Cloned config from Room ${room.roomNumber}. Review and save as Room ${nextNum}!`, 'info');
  };

  const handleSaveSingleRoom = (e) => {
    if (e) e.preventDefault();
    const cleanNum = (roomForm.roomNumber || '').trim();
    if (!cleanNum) {
      notify('Please enter a valid Room Number', 'error');
      return;
    }

    const nowIso = new Date().toISOString();
    const nowTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const nowDateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    const formattedTimestamp = `${nowTimeStr} • ${nowDateStr}`;

    const existingRoom = rooms.find(r => r.roomNumber === cleanNum || r.id === cleanNum);

    const targetRoom = {
      ...(existingRoom || {}),
      id: cleanNum,
      roomNumber: cleanNum,
      floor: roomForm.floor,
      wing: roomForm.wing,
      type: roomForm.type,
      bed: roomForm.bed,
      rate: Number(roomForm.rate) || 3200,
      basePrice: Number(roomForm.rate) || 3200,
      weekendRate: Number(roomForm.weekendRate) || Math.round(Number(roomForm.rate) * 1.15),
      extraBedCharge: Number(roomForm.extraBedCharge) || 800,
      dayUseRate: Number(roomForm.dayUseRate) || Math.round(Number(roomForm.rate) * 0.55),
      maxAdults: Number(roomForm.maxAdults) || 2,
      maxChildren: Number(roomForm.maxChildren) || 1,
      maxGuests: (Number(roomForm.maxAdults) || 2) + (Number(roomForm.maxChildren) || 1),
      roomSizeSqFt: Number(roomForm.roomSizeSqFt) || 320,
      viewType: roomForm.viewType,
      smokingPolicy: roomForm.smokingPolicy,
      isAccessible: Boolean(roomForm.isAccessible),
      connectingRoom: roomForm.connectingRoom || 'None',
      keycardLockId: (roomForm.keycardLockId || '').trim() || `DL-${cleanNum}`,
      status: roomForm.status,
      cleanliness: roomForm.status === 'Dirty' ? 'Dirty' : (roomForm.cleanliness || 'Clean'),
      amenities: roomForm.amenities,
      maintenanceNotes: roomForm.maintenanceNotes || '',
      isOtaEnabled: Boolean(roomForm.isOtaEnabled),
      otaChannels: roomForm.otaChannels,
      otaDynamicRate: Number(roomForm.otaDynamicRate) || Number(roomForm.rate),
      statusUpdatedAt: nowIso,
      lastUpdatedLabel: formattedTimestamp,
      updatedBy: 'Admin / Master Settings'
    };

    let updated;
    if (editingRoomId) {
      updated = rooms.map(r => (r.id === editingRoomId || r.roomNumber === editingRoomId) ? targetRoom : r);
      notify(`Room ${cleanNum} configuration updated successfully!`, 'success');
    } else {
      updated = [targetRoom, ...rooms.filter(r => r.roomNumber !== cleanNum && r.id !== cleanNum)];
      notify(`Room ${cleanNum} (${targetRoom.type}) added to hotel inventory!`, 'success');
    }

    setRooms(updated);
    safeSetItem('moliaan_hotel_rooms', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_hotel_rooms', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:rooms-updated', { detail: updated }));
    setShowAddRoomModal(false);
    setEditingRoomId(null);
  };

  const handleQuickStatusChange = (roomNum, newStatus) => {
    const nowIso = new Date().toISOString();
    const nowTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const nowDateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    const formattedTimestamp = `${nowTimeStr} • ${nowDateStr}`;

    const updated = rooms.map(r => {
      if (r.roomNumber === roomNum || r.id === roomNum) {
        return {
          ...r,
          status: newStatus,
          cleanliness: newStatus === 'Dirty' ? 'Dirty' : (newStatus === 'Available' ? 'Clean' : r.cleanliness),
          statusUpdatedAt: nowIso,
          lastUpdatedLabel: formattedTimestamp,
          updatedBy: 'Admin / Settings'
        };
      }
      return r;
    });

    setRooms(updated);
    safeSetItem('moliaan_hotel_rooms', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_hotel_rooms', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:rooms-updated', { detail: updated }));
    notify(`Room ${roomNum} status changed to "${newStatus}"`, 'info');
  };

  const handleDeleteRoom = (roomNum) => {
    const target = rooms.find(r => r.roomNumber === roomNum || r.id === roomNum);
    if (target && (target.status === 'Occupied' || target.guest)) {
      notify(`⚠️ Cannot delete Room "${roomNum}": Room is currently Occupied by ${target.guest || 'active guest'}! Settle and check out the guest first.`, 'error');
      return;
    }

    const updated = rooms.filter(r => r.roomNumber !== roomNum && r.id !== roomNum);
    setRooms(updated);
    safeSetItem('moliaan_hotel_rooms', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_hotel_rooms', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:rooms-updated', { detail: updated }));
    notify(`Room ${roomNum} permanently removed from inventory.`, 'info');
  };

  const handleGenerateBulkRooms = (e) => {
    if (e) e.preventDefault();
    const start = parseInt(bulkRoomForm.startNumber, 10);
    const end = parseInt(bulkRoomForm.endNumber, 10);

    if (isNaN(start) || isNaN(end) || start > end) {
      notify('Please enter a valid start and end room range', 'error');
      return;
    }

    const nowIso = new Date().toISOString();
    const nowTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const nowDateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    const formattedTimestamp = `${nowTimeStr} • ${nowDateStr}`;
    const rateNum = Number(bulkRoomForm.rate) || 3200;

    const generated = [];
    for (let num = start; num <= end; num++) {
      const roomStr = String(num);
      generated.push({
        id: roomStr,
        roomNumber: roomStr,
        floor: bulkRoomForm.floor,
        wing: bulkRoomForm.wing || 'Main Wing',
        type: bulkRoomForm.type,
        bed: bulkRoomForm.bed || '1 King Bed',
        rate: rateNum,
        basePrice: rateNum,
        weekendRate: Math.round(rateNum * 1.15),
        extraBedCharge: 800,
        dayUseRate: Math.round(rateNum * 0.55),
        maxAdults: bulkRoomForm.type.includes('Suite') ? 4 : 2,
        maxChildren: 1,
        maxGuests: bulkRoomForm.type.includes('Suite') ? 5 : 3,
        roomSizeSqFt: bulkRoomForm.type.includes('Suite') ? 550 : 320,
        viewType: 'City View',
        smokingPolicy: 'Non-Smoking',
        isAccessible: false,
        connectingRoom: 'None',
        keycardLockId: `DL-${roomStr}`,
        status: 'Available',
        cleanliness: 'Clean',
        amenities: ['WiFi', 'SmartTV', 'AC', 'Safe', 'Geyser', 'WorkDesk'],
        maintenanceNotes: '',
        isOtaEnabled: true,
        otaChannels: ['MMT', 'OYO', 'BOOKING_COM'],
        otaDynamicRate: rateNum,
        statusUpdatedAt: nowIso,
        lastUpdatedLabel: formattedTimestamp,
        updatedBy: 'Bulk Room Generator'
      });
    }

    const existingMap = new Map(rooms.map(r => [r.roomNumber, r]));
    generated.forEach(r => existingMap.set(r.roomNumber, r));
    const updated = Array.from(existingMap.values()).sort((a, b) => parseInt(a.roomNumber, 10) - parseInt(b.roomNumber, 10));

    setRooms(updated);
    safeSetItem('moliaan_hotel_rooms', updated);
    window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_hotel_rooms', newValue: JSON.stringify(updated) }));
    window.dispatchEvent(new CustomEvent('moliaan:rooms-updated', { detail: updated }));
    notify(`Generated ${generated.length} rooms (${start} to ${end}) on ${bulkRoomForm.floor}!`, 'success');
    setShowBulkRoomModal(false);
  };

  /* =========================================================================
   * GLOBAL SAVE ALL CHANGES (F8 / CTRL+S)
   * ========================================================================= */
  const handleSaveAllChanges = useCallback(() => {
    try {
      const sanitized = sanitizeSettingsForStorage(config);
      safeSetItem('moliaan_hotel_master_settings', sanitized);
      safeSetItem('moliaan_master_settings', sanitized);
      safeSetItem('moliaan_pos_tables', tables);
      safeSetItem('moliaan_pos_menu_master', menuDishes);
      safeSetItem('moliaan_pos_menu_items', menuDishes);
      safeSetItem('moliaan_hotel_rooms', rooms);

      window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_hotel_master_settings', newValue: JSON.stringify(sanitized) }));
      window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_tables', newValue: JSON.stringify(tables) }));
      window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_pos_menu_master', newValue: JSON.stringify(menuDishes) }));
      window.dispatchEvent(new StorageEvent('storage', { key: 'moliaan_hotel_rooms', newValue: JSON.stringify(rooms) }));

      setHasUnsavedChanges(false);
      notify('All 5 Master Configurations & Real-Time Data successfully saved to local database!', 'success');
    } catch (e) {
      console.error('Error saving settings:', e);
      notify('Failed to save master settings', 'error');
    }
  }, [config, tables, menuDishes, rooms, notify]);

  /* =========================================================================
   * BACKUP SYSTEM (F4)
   * ========================================================================= */
  const handleBackupSystem = useCallback(() => {
    try {
      const backupData = {
        meta: {
          app: 'Moliaan Hotel ERP Enterprise Workstation',
          version: '2.4.0',
          exportedAt: new Date().toISOString(),
          hotelName: config.hotelProperty.tradeName,
          gstin: config.hotelProperty.gstin
        },
        hotelMasterSettings: config,
        restaurantTables: tables,
        menuCatalog: menuDishes,
        roomInventory: rooms
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `hotel-master-backup-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      notify('Full System JSON Backup successfully generated and downloaded!', 'success');
    } catch (e) {
      console.error('Backup error:', e);
      notify('Failed to export system backup', 'error');
    }
  }, [config, tables, menuDishes, rooms, notify]);

  /* =========================================================================
   * KEYBOARD WORKSTATION SHORTCUTS ENGINE
   * F3: Search | F8: Save All | 1-5: Switch Master Tabs | Esc: Cancel
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      // F3 or /: Focus Search
      if (e.key === 'F3' || (!isInput && e.key === '/')) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // F8 or Ctrl+S: Save All
      if (e.key === 'F8' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's')) {
        e.preventDefault();
        handleSaveAllChanges();
        return;
      }

      // Esc: Close Modals or Clear Search
      if (e.key === 'Escape') {
        if (showAddTableModal) setShowAddTableModal(false);
        else if (showBulkTableModal) setShowBulkTableModal(false);
        else if (showQrModal) setShowQrModal(false);
        else if (showAddDishModal) setShowAddDishModal(false);
        else if (showAddSectionModal) setShowAddSectionModal(false);
        else if (showAddRoomModal) {
          setShowAddRoomModal(false);
          setEditingRoomId(null);
        }
        else if (showBulkRoomModal) setShowBulkRoomModal(false);
        else if (roomTableSearch) setRoomTableSearch('');
        else if (searchQuery) setSearchQuery('');
        return;
      }

      // 1 to 5: Switch Master Tabs (when no input focused)
      if (!isInput && !showAddTableModal && !showBulkTableModal && !showQrModal && !showAddDishModal && !showAddSectionModal && !showAddRoomModal && !showBulkRoomModal) {
        if (e.key === '1') setActiveMaster('property');
        else if (e.key === '2') setActiveMaster('rooms');
        else if (e.key === '3') setActiveMaster('restaurant');
        else if (e.key === '4') setActiveMaster('billing');
        else if (e.key === '5') setActiveMaster('policies');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleSaveAllChanges,
    showAddTableModal,
    showBulkTableModal,
    showQrModal,
    showAddDishModal,
    showAddSectionModal,
    showAddRoomModal,
    showBulkRoomModal,
    roomTableSearch,
    searchQuery
  ]);

  /* =========================================================================
   * FILTERED DATA COMPUTATIONS & KPI METRICS
   * ========================================================================= */
  const filteredTables = useMemo(() => {
    return tables.filter(t => {
      const matchSection = tableFilterSection === 'All' || t.section === tableFilterSection;
      const matchCapacity = tableFilterCapacity === 'All' || t.capacity === tableFilterCapacity || String(t.seats) === tableFilterCapacity;
      const matchSearch = !searchQuery.trim() ||
        (t.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.section || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.floor || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchSection && matchCapacity && matchSearch;
    });
  }, [tables, tableFilterSection, tableFilterCapacity, searchQuery]);

  const filteredDishes = useMemo(() => {
    return menuDishes.filter(d => {
      const matchCat = menuFilterCategory === 'All' || d.category === menuFilterCategory;
      const matchDiet = menuFilterDiet === 'All' ||
        (menuFilterDiet === 'Pure Veg' || menuFilterDiet === 'Veg' ? Boolean(d.isVeg) : !d.isVeg);
      const q = searchQuery.trim().toLowerCase();
      const matchSearch = !q ||
        (d.name || '').toLowerCase().includes(q) ||
        (d.code || '').toLowerCase().includes(q) ||
        (d.barcode || '').toLowerCase().includes(q) ||
        (d.station || '').toLowerCase().includes(q) ||
        (d.category || '').toLowerCase().includes(q);
      return matchCat && matchDiet && matchSearch;
    });
  }, [menuDishes, menuFilterCategory, menuFilterDiet, searchQuery]);

  const roomMetrics = useMemo(() => {
    const total = rooms.length;
    const available = rooms.filter(r => r.status === 'Available').length;
    const occupied = rooms.filter(r => r.status === 'Occupied').length;
    const dirty = rooms.filter(r => r.status === 'Dirty').length;
    const maintenance = rooms.filter(r => r.status === 'Under Maintenance' || r.status === 'Maintenance').length;
    const totalCapacity = rooms.reduce((sum, r) => sum + (Number(r.maxGuests) || 2), 0);
    const occupancyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;
    return { total, available, occupied, dirty, maintenance, totalCapacity, occupancyRate };
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    return rooms.filter(r => {
      const matchFloor = roomFilterFloor === 'All' || r.floor === roomFilterFloor;
      const matchCat = roomFilterCategory === 'All' || r.type === roomFilterCategory;
      const matchStatus = roomFilterStatus === 'All' || r.status === roomFilterStatus;
      const matchWing = roomFilterWing === 'All' || (r.wing || 'Main Wing') === roomFilterWing;
      const q = (roomTableSearch || searchQuery).trim().toLowerCase();
      const matchSearch = !q ||
        String(r.roomNumber || '').toLowerCase().includes(q) ||
        (r.type || '').toLowerCase().includes(q) ||
        (r.wing || '').toLowerCase().includes(q) ||
        (r.keycardLockId || '').toLowerCase().includes(q) ||
        (r.bed || '').toLowerCase().includes(q) ||
        (r.viewType || '').toLowerCase().includes(q) ||
        (r.guest || '').toLowerCase().includes(q);
      return matchFloor && matchCat && matchStatus && matchWing && matchSearch;
    });
  }, [rooms, roomFilterFloor, roomFilterCategory, roomFilterStatus, roomFilterWing, roomTableSearch, searchQuery]);

  const diningCapacityTotal = useMemo(() => {
    return tables.reduce((sum, t) => sum + (t.active ? (t.seats || 4) : 0), 0);
  }, [tables]);

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* Toast Notification Banner */}
      {showSaveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-emerald-500 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage || 'Settings successfully saved to local database!'}</span>
        </div>
      )}

      {/* =========================================================================
       * STEP 1: CLEAN HEADER (ZERO ADS BUTTON)
       * Search [F3] • Save All Changes [F8]
       * ========================================================================= */}
      <header className="h-13 px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 z-20 shadow-2xs">
        {/* Left: Icon + Title + Breadcrumbs */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
                Hotel Master Settings & Workstation
              </span>
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Admin Level</span>
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium hidden sm:block">
              {config.hotelProperty.tradeName} • GSTIN: {config.hotelProperty.gstin}
            </div>
          </div>
        </div>

        {/* Center: Search Omnibar [F3] */}
        <div className="relative w-72 lg:w-96 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            ref={searchInputRef}
            id="input-omnibar-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tables, menu, rooms, tax settings... (F3 or /)"
            className="w-full h-9 pl-9 pr-14 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder-slate-400 font-medium"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 z-10"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="absolute right-2.5 top-2 bg-slate-200/80 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">
              F3
            </kbd>
          )}
        </div>

        {/* Right: Clean Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Save All Changes (F8) */}
          <button
            type="button"
            id="btn-save-all"
            onClick={handleSaveAllChanges}
            className={'h-9 px-3.5 rounded-lg text-white text-xs font-bold shadow-xs flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ' + (
              hasUnsavedChanges
                ? 'bg-indigo-600 hover:bg-indigo-700 ring-2 ring-indigo-400 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700'
            )}
          >
            <Save className="w-4 h-4" />
            <span>Save All Changes</span>
            <kbd className="bg-indigo-700 text-indigo-200 text-[10px] px-1 py-0.5 rounded font-mono">F8</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * STEP 2: TWO-TIER WORKSPACE NAVIGATION TABS (5 CORE MASTERS)
       * ========================================================================= */}
      <div className="bg-white border-b border-slate-200 px-4 pt-2.5 pb-0 shrink-0 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {MASTER_TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeMaster === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-master-${tab.id}`}
                onClick={() => setActiveMaster(tab.id)}
                className={'flex items-center gap-2 px-3.5 py-2.5 rounded-t-lg border-b-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ' + (
                  isActive
                    ? 'border-indigo-600 text-indigo-700 bg-indigo-50/60 shadow-2xs'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                <Icon className={'w-4 h-4 ' + (isActive ? 'text-indigo-600' : 'text-slate-400')} />
                <span>{tab.label}</span>
                <span className={'text-[9px] px-1.5 py-0.2 rounded font-mono ' + (
                  isActive ? 'bg-indigo-200/70 text-indigo-900' : 'bg-slate-100 text-slate-500'
                )}>
                  [{idx + 1}]
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
       * STEP 3: DEDICATED FULL-PAGE WORKSPACE (ZERO SLIDE DRAWERS)
       * ========================================================================= */}
      <main className="flex-1 overflow-y-auto p-4">
        {/* =====================================================================
         * MASTER 1: PROPERTY & STATUTORY TAX PROFILE (CBIC / GST COMPLIANT)
         * ===================================================================== */}
        {activeMaster === 'property' && (
          <div className="space-y-4 max-w-6xl mx-auto animate-in fade-in duration-150">
            {/* Header Compliance & Verification Hero Banner */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0 shadow-2xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">Property Identity & Statutory Tax Profile</h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>CBIC & GSTIN Validated</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Official trade name, statutory GSTIN compliance, FSSAI licensing, and operational check-in standards
                  </p>
                </div>
              </div>

              {/* Status Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-mono text-[11px]">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  <span>GSTIN: <b>{config.hotelProperty.gstin}</b></span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>PAN: <b>{config.hotelProperty.gstin?.substring(2, 12) || 'AAAAA0000A'}</b></span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 font-semibold text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>In: <b>{config.hotelProperty.checkInTime}</b> • Out: <b>{config.hotelProperty.checkOutTime}</b></span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* CARD 1: HOTEL CORPORATE IDENTITY & CONTACT */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3 lg:col-span-1">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Property Contact & Metadata</span>
                </h3>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Hotel Trade / Brand Name *</label>
                    <input
                      type="text"
                      id="input-hotel-name"
                      value={config.hotelProperty.tradeName}
                      onChange={(e) => updateConfig('hotelProperty', 'tradeName', e.target.value)}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Registered Legal Corporate Entity</label>
                    <input
                      type="text"
                      value={config.hotelProperty.legalEntityName || 'ABC Grand Hospitality Pvt Ltd'}
                      onChange={(e) => updateConfig('hotelProperty', 'legalEntityName', e.target.value)}
                      placeholder="e.g. ABC Grand Hospitality Pvt Ltd"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Star Category</label>
                      <select
                        value={config.hotelProperty.starCategory}
                        onChange={(e) => updateConfig('hotelProperty', 'starCategory', e.target.value)}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-medium cursor-pointer"
                      >
                        <option>3-Star Premium</option>
                        <option>4-Star Luxury</option>
                        <option>5-Star Heritage</option>
                        <option>Boutique Resort</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">State Jurisdiction</label>
                      <input
                        type="text"
                        value={config.hotelProperty.state || 'Madhya Pradesh (23)'}
                        onChange={(e) => updateConfig('hotelProperty', 'state', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Primary Reservations Email</label>
                    <input
                      type="email"
                      value={config.hotelProperty.primaryEmail}
                      onChange={(e) => updateConfig('hotelProperty', 'primaryEmail', e.target.value)}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Front Desk Landline</label>
                      <input
                        type="text"
                        value={config.hotelProperty.landline}
                        onChange={(e) => updateConfig('hotelProperty', 'landline', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Mobile / WhatsApp</label>
                      <input
                        type="text"
                        id="input-hotel-phone"
                        value={config.hotelProperty.mobile}
                        onChange={(e) => updateConfig('hotelProperty', 'mobile', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-mono font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Complete Physical Hotel Address</label>
                    <textarea
                      rows={2}
                      value={config.hotelProperty.address}
                      onChange={(e) => updateConfig('hotelProperty', 'address', e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 2: TAX & GST PROFILE */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3.5 lg:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tax &amp; GST Profile</span>
                  </h3>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Auto-Applied on Bills
                  </span>
                </div>

                {/* Main Essential Tax Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      GSTIN Number
                    </label>
                    <input
                      type="text"
                      id="input-hotel-gstin"
                      maxLength={15}
                      value={config.hotelProperty.gstin}
                      onChange={(e) => updateConfig('hotelProperty', 'gstin', e.target.value.toUpperCase())}
                      placeholder="e.g. 23AAAAA0000A1Z5"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-900 uppercase tracking-wider"
                    />
                    <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
                      15-digit GST number • PAN: <b className="font-mono text-slate-700">{config.hotelProperty.gstin?.substring(2, 12) || '—'}</b>
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      FSSAI Food License #
                    </label>
                    <input
                      type="text"
                      value={config.hotelProperty.fssaiNumber || '12345678901234'}
                      onChange={(e) => updateConfig('hotelProperty', 'fssaiNumber', e.target.value)}
                      placeholder="e.g. 12345678901234"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-800"
                    />
                    <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
                      Printed on restaurant &amp; food bills
                    </span>
                  </div>
                </div>

                {/* Simple GST Rate Summary */}
                <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Automatic GST Rates</span>
                    </span>
                    <span className="text-[10px] text-slate-500">Split equally into CGST + SGST on invoices</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-600">Rooms ≤ ₹7,500</span>
                      <span className="text-sm font-bold font-mono text-indigo-600">12%</span>
                    </div>
                    <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-600">Rooms &gt; ₹7,500</span>
                      <span className="text-sm font-bold font-mono text-indigo-600">18%</span>
                    </div>
                    <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-600">Restaurant / Food</span>
                      <span className="text-sm font-bold font-mono text-emerald-600">5%</span>
                    </div>
                  </div>
                </div>

                {/* Collapsible Advanced Tax Codes (SAC) */}
                <details className="group bg-slate-50/60 rounded-lg border border-slate-200/80 px-3 py-2 text-xs">
                  <summary className="cursor-pointer list-none flex items-center justify-between text-[11px] font-semibold text-slate-600 hover:text-slate-900 select-none">
                    <span>Advanced Tax Codes (SAC) — pre-filled for Indian hotels</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 transition-transform group-open:rotate-90" />
                  </summary>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 mt-2 border-t border-slate-200/70">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Room SAC Code</label>
                      <input
                        type="text"
                        value={config.hotelProperty.sacCode}
                        onChange={(e) => updateConfig('hotelProperty', 'sacCode', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white font-mono text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Restaurant SAC Code</label>
                      <input
                        type="text"
                        value={config.hotelProperty.restaurantSacCode}
                        onChange={(e) => updateConfig('hotelProperty', 'restaurantSacCode', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white font-mono text-slate-800"
                      />
                    </div>
                  </div>
                </details>

                {/* Check-In, Check-Out & Operational Grace Standards */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Check-In, Check-Out & Operational Grace Standards</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Check-In Time</label>
                      <input
                        type="text"
                        value={config.hotelProperty.checkInTime}
                        onChange={(e) => updateConfig('hotelProperty', 'checkInTime', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Check-Out Time</label>
                      <input
                        type="text"
                        value={config.hotelProperty.checkOutTime}
                        onChange={(e) => updateConfig('hotelProperty', 'checkOutTime', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Complimentary Grace (Mins)</label>
                      <input
                        type="number"
                        value={config.hotelProperty.gracePeriodMins}
                        onChange={(e) => updateConfig('hotelProperty', 'gracePeriodMins', Number(e.target.value))}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Late Checkout Fee (%/Hr)</label>
                      <input
                        type="number"
                        value={config.hotelProperty.lateCheckoutHourlyPercent}
                        onChange={(e) => updateConfig('hotelProperty', 'lateCheckoutHourlyPercent', Number(e.target.value))}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
         * MASTER 2: ROOMS & FLOORS MASTER
         * ===================================================================== */}
        {activeMaster === 'rooms' && (
          <div className="space-y-4 max-w-6xl mx-auto animate-in fade-in duration-150">
            {/* Sub-Tabs Selector */}
            <div className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSubTab('inventory')}
                  className={'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ' + (
                    subTab === 'inventory' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  Physical Room Inventory ({rooms.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('categories')}
                  className={'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ' + (
                    subTab === 'categories' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  Room Categories & Tariffs
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('amenities')}
                  className={'px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ' + (
                    subTab === 'amenities' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  In-Room Amenities
                </button>
              </div>

              {subTab === 'inventory' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    id="btn-bulk-rooms"
                    onClick={() => setShowBulkRoomModal(true)}
                    className="h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-slate-600" />
                    <span>Bulk Room Generator</span>
                  </button>
                  <button
                    type="button"
                    id="btn-add-room"
                    onClick={handleOpenAddRoom}
                    className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Room</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-Tab 1: Physical Room Inventory */}
            {subTab === 'inventory' && (
              <div className="space-y-3">
                {/* 1. ROOM INVENTORY KPI SUMMARY CARDS */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Rooms</div>
                      <div className="text-xl font-bold font-mono text-slate-900 mt-0.5">{roomMetrics.total}</div>
                      <div className="text-[10px] text-slate-500 font-medium">All Wings & Floors</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <BedDouble className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Ready / Clean</div>
                      <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">{roomMetrics.available}</div>
                      <div className="text-[10px] text-emerald-700/80 font-medium">Available for Check-in</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Occupied</div>
                      <div className="text-xl font-bold font-mono text-blue-600 mt-0.5">{roomMetrics.occupied}</div>
                      <div className="text-[10px] text-blue-700/80 font-medium">{roomMetrics.occupancyRate}% Occupancy</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Dirty / Turnover</div>
                      <div className="text-xl font-bold font-mono text-amber-600 mt-0.5">{roomMetrics.dirty}</div>
                      <div className="text-[10px] text-amber-700/80 font-medium">Needs Housekeeping</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Maintenance / OOD</div>
                      <div className="text-xl font-bold font-mono text-rose-600 mt-0.5">{roomMetrics.maintenance}</div>
                      <div className="text-[10px] text-rose-700/80 font-medium">Out of Order</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Guest Capacity</div>
                      <div className="text-xl font-bold font-mono text-purple-600 mt-0.5">{roomMetrics.totalCapacity}</div>
                      <div className="text-[10px] text-purple-700/80 font-medium">Max Hotel Pax</div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* 2. ADVANCED FILTERS & SEARCH STRIP */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                  <div className="p-3 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {/* Search Bar */}
                      <div className="relative w-56">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
                        <input
                          type="text"
                          value={roomTableSearch}
                          onChange={(e) => setRoomTableSearch(e.target.value)}
                          placeholder="Search room, wing, lock, type..."
                          className="w-full h-7 pl-8 pr-7 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                        />
                        {roomTableSearch && (
                          <button
                            type="button"
                            onClick={() => setRoomTableSearch('')}
                            className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Floor Filter */}
                      <select
                        value={roomFilterFloor}
                        onChange={(e) => setRoomFilterFloor(e.target.value)}
                        className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium text-slate-700 cursor-pointer"
                      >
                        <option value="All">All Floors</option>
                        <option value="Ground Floor">Ground Floor</option>
                        <option value="1st Floor">1st Floor</option>
                        <option value="2nd Floor">2nd Floor</option>
                        <option value="3rd Floor">3rd Floor</option>
                        <option value="4th Floor">4th Floor</option>
                        <option value="5th Floor">5th Floor</option>
                        <option value="Penthouse">Penthouse</option>
                      </select>

                      {/* Wing Filter */}
                      <select
                        value={roomFilterWing}
                        onChange={(e) => setRoomFilterWing(e.target.value)}
                        className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium text-slate-700 cursor-pointer"
                      >
                        <option value="All">All Wings / Blocks</option>
                        <option value="Main Wing">Main Wing</option>
                        <option value="East Tower">East Tower</option>
                        <option value="Poolside Wing">Poolside Wing</option>
                        <option value="Executive Tower">Executive Tower</option>
                        <option value="Heritage Block">Heritage Block</option>
                        <option value="Garden Villa">Garden Villa</option>
                      </select>

                      {/* Category Filter */}
                      <select
                        value={roomFilterCategory}
                        onChange={(e) => setRoomFilterCategory(e.target.value)}
                        className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium text-slate-700 cursor-pointer"
                      >
                        <option value="All">All Categories</option>
                        <option value="Deluxe King">Deluxe King</option>
                        <option value="Standard Twin">Standard Twin</option>
                        <option value="Executive Suite">Executive Suite</option>
                        <option value="Presidential Suite">Presidential Suite</option>
                        <option value="Family Suite">Family Suite</option>
                        <option value="Studio Room">Studio Room</option>
                        <option value="Club Room">Club Room</option>
                      </select>

                      {/* Live Status Filter */}
                      <select
                        value={roomFilterStatus}
                        onChange={(e) => setRoomFilterStatus(e.target.value)}
                        className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium text-slate-700 cursor-pointer"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Available">Available (Clean)</option>
                        <option value="Occupied">Occupied</option>
                        <option value="Dirty">Dirty (Turnover)</option>
                        <option value="Under Maintenance">Under Maintenance</option>
                      </select>

                      {/* Clear Filters Button */}
                      {(roomFilterFloor !== 'All' || roomFilterCategory !== 'All' || roomFilterStatus !== 'All' || roomFilterWing !== 'All' || roomTableSearch) && (
                        <button
                          type="button"
                          onClick={() => {
                            setRoomFilterFloor('All');
                            setRoomFilterCategory('All');
                            setRoomFilterStatus('All');
                            setRoomFilterWing('All');
                            setRoomTableSearch('');
                          }}
                          className="h-7 px-2 text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-md flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset Filters</span>
                        </button>
                      )}
                    </div>

                    <div className="text-slate-500 font-medium">
                      Showing <b>{filteredRooms.length}</b> of {rooms.length} configured rooms
                    </div>
                  </div>

                  {/* 3. COMPREHENSIVE ROOMS TABLE */}
                  <div className="overflow-x-auto max-h-[540px]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-100/90 text-slate-600 uppercase text-[10px] font-bold sticky top-0 z-10 backdrop-blur-xs">
                        <tr>
                          <th className="py-2.5 px-3">Room & Wing</th>
                          <th className="py-2.5 px-3">Category & Bedding</th>
                          <th className="py-2.5 px-3">Floor & View</th>
                          <th className="py-2.5 px-3">Capacity & Size</th>
                          <th className="py-2.5 px-3">Tariffs (₹)</th>
                          <th className="py-2.5 px-3">Amenities</th>
                          <th className="py-2.5 px-3">Live Status</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRooms.map((r) => (
                          <tr key={r.roomNumber || r.id} className="hover:bg-slate-50/80 transition-colors">
                            {/* Room & Wing */}
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 font-mono text-sm">
                                  Room {r.roomNumber}
                                </span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                  {r.wing || 'Main Wing'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50/80 px-1.5 py-0.2 rounded border border-indigo-200 flex items-center gap-1">
                                  <Key className="w-2.5 h-2.5" />
                                  <span>Lock: {r.keycardLockId || `DL-${r.roomNumber}`}</span>
                                </span>
                                {r.connectingRoom && r.connectingRoom !== 'None' && (
                                  <span className="text-[10px] font-medium text-purple-700 bg-purple-50 px-1 py-0.2 rounded border border-purple-200">
                                    🔗 {r.connectingRoom}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Category & Bedding */}
                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-slate-900">{r.type}</div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <BedDouble className="w-3 h-3 text-slate-400" />
                                <span>{r.bed || '1 King Bed'}</span>
                              </div>
                            </td>

                            {/* Floor & View */}
                            <td className="py-2.5 px-3">
                              <div className="text-slate-700 font-medium">{r.floor}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                                  {r.viewType || 'City View'}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  {r.smokingPolicy === 'Smoking Allowed' ? '🚬 Smoking' : '🚭 Non-Smk'}
                                </span>
                                {r.isAccessible && (
                                  <span className="text-[10px] text-blue-600 font-bold" title="Wheelchair Accessible">
                                    ♿
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Capacity & Size */}
                            <td className="py-2.5 px-3">
                              <div className="font-medium text-slate-800">
                                {r.maxAdults || (r.type?.includes('Suite') ? 4 : 2)}A + {r.maxChildren || 1}C
                                <span className="text-slate-500 font-normal ml-1">({r.maxGuests || 3} Pax)</span>
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                {r.roomSizeSqFt || (r.type?.includes('Suite') ? 550 : 320)} sq.ft
                              </div>
                            </td>

                            {/* Tariffs */}
                            <td className="py-2.5 px-3 font-mono">
                              <div className="font-bold text-slate-900">
                                ₹{(r.rate || r.basePrice || 3200).toLocaleString('en-IN')}
                                <span className="text-[10px] font-normal text-slate-500 ml-1">rack</span>
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                Wknd: ₹{(r.weekendRate || Math.round((r.rate || 3200) * 1.15)).toLocaleString('en-IN')} • Ex: ₹{(r.extraBedCharge || 800).toLocaleString('en-IN')}
                              </div>
                            </td>

                            {/* Amenities Badges */}
                            <td className="py-2.5 px-3">
                              <div className="flex flex-wrap items-center gap-1 max-w-[170px]">
                                {(r.amenities && Array.isArray(r.amenities) && r.amenities.length > 0
                                  ? r.amenities
                                  : ['WiFi', 'SmartTV', 'AC', 'Safe']
                                ).slice(0, 3).map((am, amIdx) => (
                                  <span
                                    key={amIdx}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                                  >
                                    {am}
                                  </span>
                                ))}
                                {(r.amenities?.length || 4) > 3 && (
                                  <span className="px-1 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500">
                                    +{(r.amenities?.length || 4) - 3}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Live Status with Quick Switcher */}
                            <td className="py-2.5 px-3">
                              <div className="relative inline-block">
                                <select
                                  value={r.status || 'Available'}
                                  onChange={(e) => handleQuickStatusChange(r.roomNumber, e.target.value)}
                                  className={'px-2 py-1 rounded-md text-[10px] font-bold uppercase cursor-pointer border ' + (
                                    r.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' :
                                    r.status === 'Occupied' ? 'bg-blue-50 text-blue-700 border-blue-300' :
                                    r.status === 'Dirty' ? 'bg-amber-50 text-amber-700 border-amber-300' :
                                    'bg-rose-50 text-rose-700 border-rose-300'
                                  )}
                                >
                                  <option value="Available">Available (Clean)</option>
                                  <option value="Occupied">Occupied</option>
                                  <option value="Dirty">Dirty (Turnover)</option>
                                  <option value="Under Maintenance">Under Maintenance</option>
                                </select>
                              </div>
                              {r.lastUpdatedLabel && (
                                <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                                  {r.lastUpdatedLabel}
                                </div>
                              )}
                            </td>

                            {/* Actions: Edit, Duplicate, Delete */}
                            <td className="py-2.5 px-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditRoom(r)}
                                  className="p-1 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                                  title="Edit Room Configuration"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateRoom(r)}
                                  className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
                                  title="Clone / Duplicate Room"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRoom(r.roomNumber)}
                                  className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                                  title="Delete Room"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredRooms.length === 0 && (
                          <tr>
                            <td colSpan="8" className="py-8 text-center text-slate-400">
                              <BedDouble className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                              <p className="font-semibold text-slate-600">No rooms match the selected filters</p>
                              <p className="text-[11px] text-slate-400">Try adjusting your search query, floor or category filter.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-Tab 2: Room Categories */}
            {subTab === 'categories' && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase">Tariff Master & Weekend Dynamic Surge</h3>
                    <p className="text-xs text-slate-500">Base rack rates, extra guest bed charges, and Friday/Saturday markup</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.roomSettings.weekendSurgeEnabled}
                        onChange={(e) => updateConfig('roomSettings', 'weekendSurgeEnabled', e.target.checked)}
                        className="rounded text-indigo-600"
                      />
                      <span>Weekend Dynamic Surge (+{config.roomSettings.weekendSurgePercent}%)</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {config.roomSettings.categories.map((cat, idx) => (
                    <div key={cat.id || idx} className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>{cat.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">Max {cat.maxGuests} Pax</span>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Base Rack Rate (₹)</label>
                        <input
                          type="number"
                          value={cat.baseTariff}
                          onChange={(e) => {
                            const updated = [...config.roomSettings.categories];
                            updated[idx].baseTariff = Number(e.target.value);
                            updateConfig('roomSettings', 'categories', updated);
                          }}
                          className="w-full h-7 px-2 border border-slate-200 rounded bg-white font-mono font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold mb-0.5">Extra Bed Tariff (₹)</label>
                        <input
                          type="number"
                          value={cat.extraBed}
                          onChange={(e) => {
                            const updated = [...config.roomSettings.categories];
                            updated[idx].extraBed = Number(e.target.value);
                            updateConfig('roomSettings', 'categories', updated);
                          }}
                          className="w-full h-7 px-2 border border-slate-200 rounded bg-white font-mono text-slate-700"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Tab 3: In-Room Amenities */}
            {subTab === 'amenities' && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-100 pb-2">
                  Complimentary Guest In-Room Amenities Checklist
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {Object.entries(config.roomSettings.amenities).map(([key, isChecked]) => (
                    <label key={key} className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 cursor-pointer hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const updated = { ...config.roomSettings.amenities, [key]: e.target.checked };
                          updateConfig('roomSettings', 'amenities', updated);
                        }}
                        className="rounded text-indigo-600"
                      />
                      <span className="font-medium text-slate-800 capitalize">
                        {key.replace(/([A-Z])/g, ' $1')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Tab 4: Room Service QR Codes */}
            {subTab === 'room-qr' && <RoomServiceQRPanel notify={notify} />}
          </div>
        )}

        {/* =====================================================================
         * MASTER 3: RESTAURANT, TABLES & MENU MASTER (FULL POS SPEC)
         * ===================================================================== */}
        {activeMaster === 'restaurant' && (
          <div className="space-y-4 max-w-6xl mx-auto animate-in fade-in duration-150">
            {/* Top Metrics & Sub-Tabs Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="btn-subtab-tables"
                  onClick={() => setSubTab('tables')}
                  className={'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ' + (
                    subTab === 'tables' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Physical Dining Tables ({tables.length})</span>
                </button>
                <button
                  type="button"
                  id="btn-subtab-menu"
                  onClick={() => setSubTab('menu')}
                  className={'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ' + (
                    subTab === 'menu' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>F&B Menu Catalog ({menuDishes.length})</span>
                </button>
                <button
                  type="button"
                  id="btn-subtab-sections"
                  onClick={() => setSubTab('sections')}
                  className={'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ' + (
                    subTab === 'sections' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Dining Sections & Service Taxes</span>
                </button>
                <button
                  type="button"
                  id="btn-open-room-qr-suite"
                  onClick={() => navigate('/settings/restaurant-pos', { state: { tab: 'ROOM_QR' } })}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                  title="Open 10-Room QR Code Generator & POS Settings Suite"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Room Service QR & POS Suite ↗</span>
                </button>
                <button
                  type="button"
                  id="btn-subtab-room-qr"
                  onClick={() => setSubTab('room-qr')}
                  className={'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ' + (
                    subTab === 'room-qr' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Room Service QR</span>
                </button>
              </div>

              {/* Action Buttons based on subTab */}
              {subTab === 'tables' && (
                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-medium px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Total Seating Capacity: <b>{tables.reduce((acc, t) => acc + (t.seats || 4), 0)} Guests</b></span>
                  </div>
                  <button
                    type="button"
                    id="btn-bulk-tables"
                    onClick={() => setShowBulkTableModal(true)}
                    className="h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Layers className="w-3.5 h-3.5 text-slate-600" />
                    <span>Bulk Table Generator</span>
                  </button>
                  <button
                    type="button"
                    id="btn-add-table"
                    onClick={handleOpenAddTable}
                    className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Table</span>
                  </button>
                </div>
              )}

              {subTab === 'menu' && (
                <button
                  type="button"
                  id="btn-add-dish"
                  onClick={handleOpenAddDish}
                  className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Menu Dish</span>
                </button>
              )}

              {subTab === 'sections' && (
                <button
                  type="button"
                  id="btn-add-section"
                  onClick={() => setShowAddSectionModal(true)}
                  className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Section</span>
                </button>
              )}
            </div>

            {/* Sub-Tab 1: Physical Dining Tables Grid */}
            {subTab === 'tables' && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                {/* Filter and Section Selector */}
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">Section:</span>
                    <select
                      value={tableFilterSection}
                      onChange={(e) => setTableFilterSection(e.target.value)}
                      className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium"
                    >
                      <option>All</option>
                      {config.restaurantPOS.sections.map(s => <option key={s}>{s}</option>)}
                    </select>

                    <span className="font-bold text-slate-700 ml-2">Capacity:</span>
                    <select
                      value={tableFilterCapacity}
                      onChange={(e) => setTableFilterCapacity(e.target.value)}
                      className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium"
                    >
                      <option>All</option>
                      <option value="2-Seater">2-Seater (2 Seats)</option>
                      <option value="4-Seater">4-Seater (4 Seats)</option>
                      <option value="6-Seater">6-Seater (6 Seats)</option>
                      <option value="8-Seater Family">8-Seater Family (8 Seats)</option>
                    </select>
                  </div>
                  <div className="text-slate-500 font-medium">
                    Showing <b>{filteredTables.length}</b> of {tables.length} tables
                  </div>
                </div>

                {/* Real Physical Dining Tables Table */}
                <div className="overflow-x-auto max-h-[520px]">
                  <table className="w-full text-left border-collapse text-xs" id="table-dining-grid">
                    <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-bold sticky top-0 z-10">
                      <tr>
                        <th className="py-2.5 px-3">Table Code</th>
                        <th className="py-2.5 px-3">Display Name</th>
                        <th className="py-2.5 px-3">Dining Section</th>
                        <th className="py-2.5 px-3">Seating Capacity</th>
                        <th className="py-2.5 px-3">Floor / Zone</th>
                        <th className="py-2.5 px-3">Min Spend / Cover</th>
                        <th className="py-2.5 px-3">Live Status</th>
                        <th className="py-2.5 px-3 text-center">Active</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTables.map((t) => (
                        <tr key={t.id || t.code} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-indigo-700 font-mono text-xs">
                            <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 rounded inline-flex items-center gap-1">
                              <span>{t.code || t.id}</span>
                              {t.isVip && (
                                <span className="text-[9px] px-1 py-0.2 bg-amber-100 text-amber-800 rounded font-bold uppercase tracking-wider">
                                  VIP
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">
                            {t.name || t.code}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 font-medium">
                            {t.section || 'Main Dining Hall'}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono text-[11px]">
                              {t.seats || 4} Seats ({t.capacity || '4-Seater'})
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 font-medium">
                            {t.floor || 'Ground Floor'}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            ₹{(t.minSpend || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={'px-2 py-0.5 rounded text-[10px] font-bold uppercase ' + (
                              t.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              'bg-blue-50 text-blue-700 border border-blue-200'
                            )}>
                              {t.status || 'Available'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={t.active !== false}
                              onChange={() => handleToggleTableActive(t.id || t.code)}
                              className="rounded text-indigo-600 cursor-pointer"
                              title="Toggle Active/Inactive"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                id={`btn-view-qr-${t.code || t.id}`}
                                onClick={() => handleOpenQrModal(t)}
                                className="p-1 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded transition-colors"
                                title="View Table Standee QR Code"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                id={`btn-edit-table-${t.code || t.id}`}
                                onClick={() => handleOpenEditTable(t)}
                                className="p-1 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded transition-colors"
                                title="Edit Table"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                id={`btn-delete-table-${t.code || t.id}`}
                                onClick={() => handleDeleteTable(t.id || t.code)}
                                className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                title="Delete Table"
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
            )}

            {/* Sub-Tab 2: F&B Menu Catalog & Pricing */}
            {subTab === 'menu' && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                {/* Category & Diet Filters */}
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">Category:</span>
                    <select
                      value={menuFilterCategory}
                      onChange={(e) => setMenuFilterCategory(e.target.value)}
                      className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium"
                    >
                      <option>All</option>
                      <option>Breakfast</option>
                      <option>Starters</option>
                      <option>Main Course</option>
                      <option>Breads</option>
                      <option>Beverages</option>
                      <option>Desserts</option>
                      <option>Combos</option>
                    </select>

                    <span className="font-bold text-slate-700 ml-2">Diet:</span>
                    <select
                      value={menuFilterDiet}
                      onChange={(e) => setMenuFilterDiet(e.target.value)}
                      className="h-7 px-2 border border-slate-200 rounded-md bg-white font-medium"
                    >
                      <option>All</option>
                      <option value="Pure Veg">Pure Veg</option>
                      <option value="Non-Veg">Non-Veg</option>
                    </select>
                  </div>
                  <div className="text-slate-500 font-medium">
                    Showing <b>{filteredDishes.length}</b> of {menuDishes.length} dishes in catalog
                  </div>
                </div>

                {/* Real Menu Dishes Table */}
                <div className="overflow-x-auto max-h-[520px]">
                  <table className="w-full text-left border-collapse text-xs" id="table-menu-catalog">
                    <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-bold sticky top-0 z-10">
                      <tr>
                        <th className="py-2.5 px-3">Item Code & Shortcode</th>
                        <th className="py-2.5 px-3">Dish Name & Description</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Diet Type</th>
                        <th className="py-2.5 px-3">Kitchen Station</th>
                        <th className="py-2.5 px-3">Full Rate</th>
                        <th className="py-2.5 px-3">Half Rate</th>
                        <th className="py-2.5 px-3">Takeaway Charge</th>
                        <th className="py-2.5 px-3">GST Slab</th>
                        <th className="py-2.5 px-3 text-center">Stock Status</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDishes.map((d) => {
                        const inStockNow = d.inStock !== false && d.isAvailable !== false;
                        return (
                          <tr key={d.id || d.code} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-700">
                              <span className="text-indigo-700">#{d.code}</span>
                              {d.barcode && (
                                <span className="block text-[10px] text-slate-400 font-mono font-normal">
                                  {d.barcode}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-900">{d.name}</div>
                              {d.description && (
                                <div className="text-[10px] text-slate-500 line-clamp-1 max-w-xs">{d.description}</div>
                              )}
                              {d.modifiers && d.modifiers.length > 0 && (
                                <span className="inline-flex items-center gap-0.5 mt-0.5 text-[9px] font-semibold bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded border border-indigo-100">
                                  +{d.modifiers.length} Add-on{d.modifiers.length > 1 ? 's' : ''} ({d.modifiers.map(m => m.name).join(', ')})
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700 font-medium">{d.category}</td>
                            <td className="py-2.5 px-3">
                              <span className={'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ' + (
                                d.isVeg ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                              )}>
                                <span className={'w-1.5 h-1.5 rounded-full ' + (d.isVeg ? 'bg-emerald-500' : 'bg-rose-500')} />
                                <span>{d.diet || (d.isVeg ? 'PURE VEG' : 'NON-VEG')}</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 font-medium">{d.station || 'Hot Kitchen'}</td>
                            <td className="py-2.5 px-3 font-bold font-mono text-slate-900">
                              ₹{(d.rate || d.price || 150).toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-500">
                              ₹{(d.halfRate || Math.round((d.rate || 150) * 0.65)).toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-500">
                              ₹{(d.packagingRate || 15).toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">{d.gstSlab || '5%'}</td>
                            <td className="py-2.5 px-3 text-center">
                              <button
                                type="button"
                                id={`btn-toggle-stock-${d.code}`}
                                onClick={() => handleToggleDishStock(d.id || d.code)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer inline-flex items-center gap-1 ${
                                  inStockNow
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 shadow-2xs'
                                    : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 shadow-2xs'
                                }`}
                                title="Click to toggle In-Stock / 86 Out of Stock"
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${inStockNow ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                                <span>{inStockNow ? 'In-Stock' : '86 Out of Stock'}</span>
                              </button>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  id={`btn-edit-dish-${d.code}`}
                                  onClick={() => handleOpenEditDish(d)}
                                  className="p-1 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded transition-colors"
                                  title="Edit Dish & Modifiers"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  id={`btn-duplicate-dish-${d.code}`}
                                  onClick={() => handleDuplicateDish(d)}
                                  className="p-1 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded transition-colors"
                                  title="Duplicate Dish"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  id={`btn-delete-dish-${d.code}`}
                                  onClick={() => handleDeleteDish(d.id || d.code)}
                                  className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                  title="Delete Dish"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Sub-Tab 3: Dining Sections & Taxes */}
            {subTab === 'sections' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Dining Sections CRUD */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <h3 className="text-xs font-bold text-slate-900 uppercase flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Dining Area Sections ({(config.restaurantPOS.sectionsList || []).length})</span>
                      </h3>
                      <button
                        type="button"
                        id="btn-add-section-inner"
                        onClick={() => setShowAddSectionModal(true)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Section</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(config.restaurantPOS.sectionsList || [
                        { id: 'sec-1', name: 'Main Dining Hall', steward: 'Suresh Kumar', serviceChargePercent: 5, floor: 'Ground Floor' },
                        { id: 'sec-2', name: 'AC Family Section', steward: 'Ramesh Singh', serviceChargePercent: 5, floor: 'Ground Floor' },
                        { id: 'sec-3', name: 'Garden Terrace', steward: 'Vikram Joshi', serviceChargePercent: 5, floor: '1st Floor' },
                        { id: 'sec-4', name: 'Rooftop Lounge', steward: 'Amit Sharma', serviceChargePercent: 5, floor: 'Rooftop' }
                      ]).map((sec, idx) => {
                        const tableCount = tables.filter(t => t.section === sec.name).length;
                        return (
                          <div key={sec.id || idx} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                            <div>
                              <div className="font-bold text-slate-900">{sec.name}</div>
                              <div className="text-[11px] text-slate-500 font-medium">
                                Captain: <b>{sec.steward || 'Suresh'}</b> • Floor: <b>{sec.floor || 'Ground Floor'}</b> • Service Charge: <b>{sec.serviceChargePercent || 5}%</b>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                                {tableCount} Tables
                              </span>
                              <button
                                type="button"
                                id={`btn-delete-section-${idx}`}
                                onClick={() => handleDeleteSection(sec.name)}
                                className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                title="Delete Section"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Taxes & Global POS Billing Rules */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                    <h3 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-100 pb-2 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Global POS Billing & Tax Rules</span>
                    </h3>
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">F&B GST Slab Structure</label>
                        <select
                          value={config.restaurantPOS.gstSlab}
                          onChange={(e) => updateConfig('restaurantPOS', 'gstSlab', e.target.value)}
                          className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-medium"
                        >
                          <option>5% (Without ITC)</option>
                          <option>18% (With Input Tax Credit)</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50/50">
                        <div>
                          <div className="font-bold text-slate-800">Auto-Apply Service Charge</div>
                          <div className="text-[11px] text-slate-500">Discretionary levy on dine-in guest bills</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={config.restaurantPOS.serviceChargePercent}
                            onChange={(e) => updateConfig('restaurantPOS', 'serviceChargePercent', Number(e.target.value))}
                            className="w-14 h-7 px-1.5 border border-slate-200 rounded text-center font-mono font-bold"
                          />
                          <span className="font-bold text-slate-600">%</span>
                          <input
                            type="checkbox"
                            checked={config.restaurantPOS.serviceChargeEnabled}
                            onChange={(e) => updateConfig('restaurantPOS', 'serviceChargeEnabled', e.target.checked)}
                            className="rounded text-indigo-600 cursor-pointer ml-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Takeaway Order Packaging (₹)</label>
                          <input
                            type="number"
                            value={config.restaurantPOS.takeawayPackagingFee || 30}
                            onChange={(e) => updateConfig('restaurantPOS', 'takeawayPackagingFee', Number(e.target.value))}
                            className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Per Container Charge (₹)</label>
                          <input
                            type="number"
                            value={config.restaurantPOS.containerChargePerItem || 10}
                            onChange={(e) => updateConfig('restaurantPOS', 'containerChargePerItem', Number(e.target.value))}
                            className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/50">
                        <div>
                          <div className="font-bold text-slate-800">Auto-Round Off Bill (Nearest ₹1)</div>
                          <div className="text-[11px] text-slate-500">Eliminates decimal paise on POS invoices</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={config.restaurantPOS.autoRoundOffPaise !== false}
                          onChange={(e) => updateConfig('restaurantPOS', 'autoRoundOffPaise', e.target.checked)}
                          className="rounded text-indigo-600 cursor-pointer"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">POS Bill Footnote / Tax Invoice Terms</label>
                        <input
                          type="text"
                          id="input-pos-footnote"
                          value={config.restaurantPOS.billFootnote || ''}
                          onChange={(e) => updateConfig('restaurantPOS', 'billFootnote', e.target.value)}
                          placeholder="e.g. Thank you for dining with ABC Grand! FSSAI Lic #..."
                          className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-medium"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* KOT & Kitchen Station Routing Matrix */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-100 pb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Printer className="w-3.5 h-3.5 text-slate-600" />
                      <span>KOT & Kitchen Station Routing Matrix</span>
                    </span>
                    <span className="text-[10px] text-slate-500 normal-case font-normal">
                      Maps menu stations to thermal KOT ticket printers and KDS screens
                    </span>
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] font-bold">
                        <tr>
                          <th className="py-2 px-3">Kitchen Station</th>
                          <th className="py-2 px-3">Thermal Printer Slip Width</th>
                          <th className="py-2 px-3">Station IP Interface</th>
                          <th className="py-2 px-3">KDS Screen Channel</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(config.restaurantPOS.stationRouting || [
                          { id: 'stn-1', station: 'Hot Kitchen', printerWidth: '80mm (Standard)', ip: '192.168.1.201', port: 9100, kdsChannel: 'KDS-01 (Mains & Curries)' },
                          { id: 'stn-2', station: 'Tandoori Bhatti', printerWidth: '80mm (Standard)', ip: '192.168.1.202', port: 9100, kdsChannel: 'KDS-02 (Tandoor & Starters)' },
                          { id: 'stn-3', station: 'Bar/Pantry', printerWidth: '58mm (Compact)', ip: '192.168.1.203', port: 9100, kdsChannel: 'KDS-03 (Beverages & Desserts)' },
                          { id: 'stn-4', station: 'Bakery', printerWidth: '58mm (Compact)', ip: '192.168.1.204', port: 9100, kdsChannel: 'KDS-04 (Bakery & Breads)' }
                        ]).map((rt, idx) => (
                          <tr key={rt.id || idx} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-1.5">
                              <ChefHat className="w-3.5 h-3.5 text-indigo-600" />
                              <span>{rt.station}</span>
                            </td>
                            <td className="py-2.5 px-3">
                              <select
                                value={rt.printerWidth}
                                onChange={(e) => {
                                  const currentRouting = config.restaurantPOS.stationRouting || [];
                                  const updated = currentRouting.map((r, i) => i === idx ? { ...r, printerWidth: e.target.value } : r);
                                  updateConfig('restaurantPOS', 'stationRouting', updated);
                                }}
                                className="h-7 px-2 border border-slate-200 rounded bg-slate-50 font-medium"
                              >
                                <option>80mm (Standard)</option>
                                <option>58mm (Compact)</option>
                              </select>
                            </td>
                            <td className="py-2.5 px-3 font-mono">
                              <input
                                type="text"
                                value={rt.ip}
                                onChange={(e) => {
                                  const currentRouting = config.restaurantPOS.stationRouting || [];
                                  const updated = currentRouting.map((r, i) => i === idx ? { ...r, ip: e.target.value } : r);
                                  updateConfig('restaurantPOS', 'stationRouting', updated);
                                }}
                                className="h-7 px-2 border border-slate-200 rounded bg-slate-50 font-mono text-slate-800"
                              />
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="text"
                                value={rt.kdsChannel}
                                onChange={(e) => {
                                  const currentRouting = config.restaurantPOS.stationRouting || [];
                                  const updated = currentRouting.map((r, i) => i === idx ? { ...r, kdsChannel: e.target.value } : r);
                                  updateConfig('restaurantPOS', 'stationRouting', updated);
                                }}
                                className="h-7 px-2 border border-slate-200 rounded bg-slate-50 font-semibold text-slate-800"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-Tab 4: Room Service QR Codes */}
            {subTab === 'room-qr' && <RoomServiceQRPanel notify={notify} />}
          </div>
        )}

        {/* =====================================================================
         * MASTER 4: BILLING, UPI & HARDWARE (ENTERPRISE PAYMENT HUB)
         * ===================================================================== */}
        {activeMaster === 'billing' && (
          <div className="space-y-4 max-w-6xl mx-auto animate-in fade-in duration-150">
            {/* HERO CARD: MERCHANT UPI DYNAMIC QR & VOICE SOUNDBOX TERMINAL */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                {/* Standee Visual & Merchant Details */}
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex flex-col items-center justify-center shrink-0 shadow-2xs">
                    <QrCode className="w-7 h-7" />
                    <span className="text-[9px] font-mono font-bold mt-0.5">UPI 2.0</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900">Merchant UPI Standee & Soundbox Terminal</h2>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Live for Counter Settlements</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      Zero-MDR Bharat UPI QR codes, instant settlement VPA, and wireless audio soundbox voice chimes
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px] font-bold text-slate-700">Merchant VPA:</span>
                      <code className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {config.paymentBilling.merchantVpa || 'abcgrandhotel@icici'}
                      </code>
                    </div>
                  </div>
                </div>

                {/* Soundbox Audio Chime Simulator */}
                <div className="w-full lg:w-auto bg-slate-50/90 p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 shrink-0">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{config.paymentBilling.soundboxProvider || 'Paytm Soundbox 4G'}</span>
                        <span className="text-[9px] text-emerald-600 font-bold">● Online</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">Auto-Announces Guest Payments</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 w-full sm:w-auto">
                    <div className="relative w-24">
                      <span className="absolute left-2 top-1.5 text-xs text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        value={testUpiAmount}
                        onChange={(e) => setTestUpiAmount(Number(e.target.value))}
                        className="w-full h-7 pl-5 pr-1.5 border border-slate-200 rounded-lg bg-white text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSimulateSoundbox}
                      className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap shadow-2xs"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Test Voice Chime</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* CARD 1: DIGITAL PAYMENT GATEWAYS (RAZORPAY / CASHFREE) */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Online Payment Gateway & API Integration</span>
                  </h3>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    🟢 Gateway Operational
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Gateway Provider</label>
                      <select
                        value={config.paymentBilling.gatewayProvider}
                        onChange={(e) => updateConfig('paymentBilling', 'gatewayProvider', e.target.value)}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-bold text-slate-900 cursor-pointer"
                      >
                        <option>Razorpay</option>
                        <option>Cashfree Payments</option>
                        <option>Paytm Payment Gateway</option>
                        <option>Stripe India</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Environment Mode</label>
                      <select
                        defaultValue="Live Production Mode"
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs cursor-pointer border-emerald-300"
                      >
                        <option>Live Production Mode</option>
                        <option>Sandbox / Test Simulation</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Live Key ID / Client App ID</label>
                    <input
                      type="text"
                      value={config.paymentBilling.razorpayKeyId}
                      onChange={(e) => updateConfig('paymentBilling', 'razorpayKeyId', e.target.value)}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-semibold text-slate-900"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-slate-700">API Key Secret (Secure)</label>
                      <button
                        type="button"
                        onClick={() => setShowSecretKey(!showSecretKey)}
                        className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                      >
                        {showSecretKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{showSecretKey ? 'Hide Secret' : 'Reveal Secret'}</span>
                      </button>
                    </div>
                    <input
                      type={showSecretKey ? 'text' : 'password'}
                      value={config.paymentBilling.razorpayKeySecret}
                      onChange={(e) => updateConfig('paymentBilling', 'razorpayKeySecret', e.target.value)}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-semibold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Merchant UPI VPA (Static & Dynamic QR)</label>
                    <input
                      type="text"
                      id="input-hotel-vpa"
                      value={config.paymentBilling.merchantVpa}
                      onChange={(e) => updateConfig('paymentBilling', 'merchantVpa', e.target.value)}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                    <div>
                      <div className="font-bold text-slate-800">Auto-Capture Payments</div>
                      <div className="text-[10px] text-slate-500">Instantly capture card & UPI transactions upon success</div>
                    </div>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 2: INVOICE NUMBERING, FOLIO SERIES & STATUTORY TERMS */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Sequential Invoice & Folio Series Prefix Engine</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">Series FY 2026-27</span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Room Folio Prefix</label>
                      <input
                        type="text"
                        value={config.paymentBilling.roomInvoicePrefix}
                        onChange={(e) => updateConfig('paymentBilling', 'roomInvoicePrefix', e.target.value)}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                      />
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Ex: {config.paymentBilling.roomInvoicePrefix}00142</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">POS Bill Prefix</label>
                      <input
                        type="text"
                        value={config.paymentBilling.posInvoicePrefix}
                        onChange={(e) => updateConfig('paymentBilling', 'posInvoicePrefix', e.target.value)}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                      />
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Ex: {config.paymentBilling.posInvoicePrefix}08912</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">KOT Slip Prefix</label>
                      <input
                        type="text"
                        value={config.paymentBilling.kotSlipPrefix}
                        onChange={(e) => updateConfig('paymentBilling', 'kotSlipPrefix', e.target.value)}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                      />
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Ex: {config.paymentBilling.kotSlipPrefix}4021</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                      <div>
                        <div className="font-bold text-slate-800">Auto-Round Off Paise to Nearest ₹1</div>
                        <div className="text-[10px] text-slate-500">Eliminates fractional decimal paise on final tax bills</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.paymentBilling.autoRoundOffPaise}
                        onChange={(e) => updateConfig('paymentBilling', 'autoRoundOffPaise', e.target.checked)}
                        className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                      <div>
                        <div className="font-bold text-slate-800">Allow Partial / Multi-Mode Settlement</div>
                        <div className="text-[10px] text-slate-500">Allows splitting folio across Cash, Card, and UPI payments</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.paymentBilling.allowPartialSettlement !== false}
                        onChange={(e) => updateConfig('paymentBilling', 'allowPartialSettlement', e.target.checked)}
                        className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Official Tax Invoice Terms & Legal Notice</label>
                    <textarea
                      rows={2}
                      value={config.restaurantPOS.billFootnote || 'Thank you for dining with ABC Grand! All taxes are computed per statutory HSN/SAC regulations. Disputed items must be reported within 24 hours.'}
                      onChange={(e) => updateConfig('restaurantPOS', 'billFootnote', e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs resize-none font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* CARD 3: ESC/POS THERMAL RECEIPT & HARDWARE HUB */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3 lg:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Printer className="w-3.5 h-3.5 text-slate-700" />
                    <span>ESC/POS Thermal Receipt & Cash Drawer Hardware Network</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleTestPrintReceipt}
                    className="h-7 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Send ESC/POS Test Slip</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Paper Roll Width</label>
                    <select
                      value={config.hardwarePrinters.receiptPrinterWidth}
                      onChange={(e) => updateConfig('hardwarePrinters', 'receiptPrinterWidth', e.target.value)}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-semibold cursor-pointer"
                    >
                      <option>80mm (Standard - 576 dots)</option>
                      <option>58mm (Compact - 384 dots)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Network Socket IP Address</label>
                    <input
                      type="text"
                      value={config.hardwarePrinters.printerIpAddress}
                      onChange={(e) => updateConfig('hardwarePrinters', 'printerIpAddress', e.target.value)}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Raw Port (Default 9100)</label>
                    <input
                      type="number"
                      value={config.hardwarePrinters.printerPort}
                      onChange={(e) => updateConfig('hardwarePrinters', 'printerPort', Number(e.target.value))}
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={config.hardwarePrinters.autoCutPaper !== false}
                        onChange={(e) => updateConfig('hardwarePrinters', 'autoCutPaper', e.target.checked)}
                        className="rounded text-indigo-600 w-4 h-4"
                      />
                      <span className="font-bold text-slate-800">Auto-Cut Paper</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={config.hardwarePrinters.cashDrawerOpenPulse !== false}
                        onChange={(e) => updateConfig('hardwarePrinters', 'cashDrawerOpenPulse', e.target.checked)}
                        className="rounded text-indigo-600 w-4 h-4"
                      />
                      <span className="font-bold text-slate-800">Cash Drawer Pulse</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
         * MASTER 5: POLICIES & AUTOMATION (OPERATIONAL WORKFLOW SUITE)
         * ===================================================================== */}
        {activeMaster === 'policies' && (
          <div className="space-y-4 max-w-6xl mx-auto animate-in fade-in duration-150">
            {/* 1. AUTOMATED OPERATIONS & REAL-TIME EVENT TRIGGERS */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Automated Operational Triggers & Guest Event Workflows
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Event-driven background automation triggers for front desk, housekeeping, and guest communication
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ⚡ 6 Active Automations
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  {
                    id: 'sendRoomBookingVoucher',
                    title: 'WhatsApp Booking Voucher',
                    trigger: 'Event: Booking Confirmed',
                    desc: 'Instantly sends confirmed PDF voucher, Google Maps directions, and hotel contact to guest mobile.',
                    checked: config.notificationSettings.sendRoomBookingVoucher,
                    field: 'notificationSettings',
                    color: 'text-emerald-700'
                  },
                  {
                    id: 'sendDigitalBillOnCheckout',
                    title: 'Digital Tax Invoice on Checkout',
                    trigger: 'Event: Folio Settled',
                    desc: 'Dispatches GST tax invoice PDF and payment receipt to guest via WhatsApp and Email upon checkout.',
                    checked: config.notificationSettings.sendDigitalBillOnCheckout,
                    field: 'notificationSettings',
                    color: 'text-indigo-700'
                  },
                  {
                    id: 'autoAssignDirtyRooms',
                    title: 'Housekeeping Turnover Alert',
                    trigger: 'Event: Room Marked Checkout',
                    desc: 'Automatically dispatches cleaning task to floor steward in Housekeeping Workstation.',
                    checked: config.housekeepingSettings.autoAssignDirtyRooms,
                    field: 'housekeepingSettings',
                    color: 'text-amber-700'
                  },
                  {
                    id: 'autoTriggerMaintenanceTickets',
                    title: 'Auto Maintenance Ticket',
                    trigger: 'Event: Room Marked Out of Order',
                    desc: 'Instantly files repair ticket in Repairs & Fixes Module and notifies chief maintenance engineer.',
                    checked: config.maintenanceSettings.autoTriggerMaintenanceTickets,
                    field: 'maintenanceSettings',
                    color: 'text-rose-700'
                  },
                  {
                    id: 'twoFactorAuthEnabled',
                    title: 'Mandatory Admin & GM 2FA',
                    trigger: 'Security: Privilege Logins',
                    desc: 'Enforces two-factor cryptographic authentication and PIN verification for GM and Admin roles.',
                    checked: config.staffSecurity.twoFactorAuthEnabled,
                    field: 'staffSecurity',
                    color: 'text-purple-700'
                  },
                  {
                    id: 'soundAlarmOnNewBooking',
                    title: 'Audible Workstation Chime',
                    trigger: 'Alert: OTA / Web Booking',
                    desc: 'Plays an audible notification chime at the front desk workstation whenever a new reservation arrives.',
                    checked: config.notificationSettings.soundAlarmOnNewBooking,
                    field: 'notificationSettings',
                    color: 'text-blue-700'
                  }
                ].map((auto) => (
                  <div key={auto.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900">{auto.title}</span>
                        <input
                          type="checkbox"
                          checked={auto.checked !== false}
                          onChange={(e) => updateConfig(auto.field, auto.id, e.target.checked)}
                          className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                        />
                      </div>
                      <div className={`text-[10px] font-bold font-mono mt-0.5 ${auto.color}`}>
                        {auto.trigger}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {auto.desc}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-slate-600">Workflow Status:</span>
                      <span className={'font-bold ' + (auto.checked !== false ? 'text-emerald-700' : 'text-slate-400')}>
                        {auto.checked !== false ? 'Active & Running' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 2. STATUTORY GUEST ID PROOF & VERIFICATION POLICIES */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                    <span>Statutory Guest Identity Verification Rules</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">Police / C-Form Compliant</span>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="block text-[11px] font-bold text-slate-700">Mandatory Government Photo IDs Allowed:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License'].map(idType => {
                      const isChecked = config.guestReservation.mandatoryIdProof.includes(idType);
                      return (
                        <label key={idType} className={'flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-all ' + (
                          isChecked ? 'bg-cyan-50/60 border-cyan-300 text-cyan-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-700'
                        )}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              let updated;
                              if (e.target.checked) updated = [...config.guestReservation.mandatoryIdProof, idType];
                              else updated = config.guestReservation.mandatoryIdProof.filter(i => i !== idType);
                              updateConfig('guestReservation', 'mandatoryIdProof', updated);
                            }}
                            className="rounded text-cyan-600 cursor-pointer"
                          />
                          <span className="text-xs">{idType}</span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="pt-2 space-y-2 border-t border-slate-100">
                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                      <div>
                        <div className="font-bold text-slate-800">C-Form Registration for Foreign Nationals</div>
                        <div className="text-[10px] text-slate-500">Prompts for Passport & Visa scanning on check-in</div>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                      <div>
                        <div className="font-bold text-slate-800">Unmarried Couples Policy</div>
                        <div className="text-[10px] text-slate-500">Permit adult guests with valid legal individual government IDs</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.guestReservation.allowUnmarriedCouples !== false}
                        onChange={(e) => updateConfig('guestReservation', 'allowUnmarriedCouples', e.target.checked)}
                        className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. STAFF SECURITY & WORKSTATION ACCESS GOVERNANCE */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-rose-600" />
                    <span>Staff Security, PIN Authority & Session Control</span>
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">SOC2 / PCI Standard</span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                    <div>
                      <div className="font-bold text-slate-800">Manager Security PIN for POS Voids / Discounts</div>
                      <div className="text-[10px] text-slate-500">Requires supervisor 4-digit PIN before voiding billed orders</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.staffSecurity.managerPinRequiredForVoid !== false}
                      onChange={(e) => updateConfig('staffSecurity', 'managerPinRequiredForVoid', e.target.checked)}
                      className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                    <div>
                      <div className="font-bold text-slate-800">Immutable Audit Trail Logging</div>
                      <div className="text-[10px] text-slate-500">Logs every rate change, check-in, and void into tamper-evident log</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.staffSecurity.immutableAuditLogging !== false}
                      onChange={(e) => updateConfig('staffSecurity', 'immutableAuditLogging', e.target.checked)}
                      className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Inactivity Screen Auto-Lock</label>
                      <select
                        value={config.staffSecurity.sessionTimeoutMinutes}
                        onChange={(e) => updateConfig('staffSecurity', 'sessionTimeoutMinutes', Number(e.target.value))}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs font-bold text-slate-900 cursor-pointer"
                      >
                        <option value={15}>15 Minutes</option>
                        <option value={30}>30 Minutes (Recommended)</option>
                        <option value={60}>60 Minutes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Supervisor Override PIN</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={config.staffSecurity.managerPin || '8821'}
                        onChange={(e) => updateConfig('staffSecurity', 'managerPin', e.target.value)}
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900 text-center tracking-widest"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* =========================================================================
       * INLINE ACCESSIBLE MODALS (ZERO SLIDE DRAWERS)
       * ========================================================================= */}
      {/* 1. ADD / EDIT DINING TABLE MODAL */}
      {showAddTableModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  {editingTableId ? 'Edit Dining Table' : 'Add Physical Dining Table'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddTableModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTableForm} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Table Code *</label>
                  <input
                    type="text"
                    id="input-table-code"
                    required
                    value={tableForm.code}
                    onChange={(e) => setTableForm({ ...tableForm, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. T-05"
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Table Display Name</label>
                  <input
                    type="text"
                    id="input-table-name"
                    value={tableForm.name}
                    onChange={(e) => setTableForm({ ...tableForm, name: e.target.value })}
                    placeholder="e.g. Table 5"
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Dining Section</label>
                  <select
                    id="select-table-section"
                    value={tableForm.section}
                    onChange={(e) => setTableForm({ ...tableForm, section: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  >
                    {config.restaurantPOS.sections.map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Floor / Zone</label>
                  <select
                    id="select-table-floor"
                    value={tableForm.floor}
                    onChange={(e) => setTableForm({ ...tableForm, floor: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  >
                    <option>Ground Floor</option>
                    <option>1st Floor</option>
                    <option>2nd Floor</option>
                    <option>Rooftop</option>
                    <option>Poolside</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Seats (Capacity)</label>
                  <select
                    id="select-table-capacity"
                    value={tableForm.capacity}
                    onChange={(e) => {
                      const val = e.target.value;
                      const s = val.includes('2') ? 2 : val.includes('4') ? 4 : val.includes('6') ? 6 : val.includes('8') ? 8 : 12;
                      setTableForm({ ...tableForm, capacity: val, seats: s });
                    }}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-semibold"
                  >
                    <option value="2-Seater">2 Seats</option>
                    <option value="4-Seater">4 Seats</option>
                    <option value="6-Seater">6 Seats</option>
                    <option value="8-Seater Family">8 Seats</option>
                    <option value="12-Seater Banquet">12 Seats</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Table Shape</label>
                  <select
                    id="select-table-shape"
                    value={tableForm.shape}
                    onChange={(e) => setTableForm({ ...tableForm, shape: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white"
                  >
                    <option value="Square">Square</option>
                    <option value="Round">Round</option>
                    <option value="Booth">Booth</option>
                    <option value="Family Long">Family Long</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Min Spend (₹)</label>
                  <input
                    type="number"
                    id="input-table-minspend"
                    value={tableForm.minSpend || 0}
                    onChange={(e) => setTableForm({ ...tableForm, minSpend: Number(e.target.value) })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    id="chk-table-vip"
                    checked={tableForm.isVip}
                    onChange={(e) => setTableForm({ ...tableForm, isVip: e.target.checked })}
                    className="rounded text-amber-600 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-amber-900">Priority / VIP Table</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    id="chk-table-active"
                    checked={tableForm.active}
                    onChange={(e) => setTableForm({ ...tableForm, active: e.target.checked })}
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-800">Active (Accepting Orders)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTableModal(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-table"
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Save Table
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. BULK TABLE GENERATOR MODAL */}
      {showBulkTableModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">Bulk Dining Table Generator</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkTableModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateBulkTables} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Prefix</label>
                  <input
                    type="text"
                    id="input-bulk-prefix"
                    value={bulkTableForm.prefix}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, prefix: e.target.value })}
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">From No *</label>
                  <input
                    type="number"
                    id="input-bulk-from"
                    required
                    value={bulkTableForm.fromNumber}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, fromNumber: Number(e.target.value) })}
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">To No *</label>
                  <input
                    type="number"
                    id="input-bulk-to"
                    required
                    value={bulkTableForm.toNumber}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, toNumber: Number(e.target.value) })}
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Dining Section</label>
                  <select
                    id="select-bulk-section"
                    value={bulkTableForm.section}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, section: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  >
                    {config.restaurantPOS.sections.map(sec => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Floor / Zone</label>
                  <select
                    id="select-bulk-floor"
                    value={bulkTableForm.floor}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, floor: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  >
                    <option>Ground Floor</option>
                    <option>1st Floor</option>
                    <option>2nd Floor</option>
                    <option>Rooftop</option>
                    <option>Garden Terrace</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Seating Capacity</label>
                  <select
                    id="select-bulk-capacity"
                    value={bulkTableForm.seats}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, seats: Number(e.target.value) })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-semibold"
                  >
                    <option value={2}>2 Seats (2-Seater)</option>
                    <option value={4}>4 Seats (4-Seater)</option>
                    <option value={6}>6 Seats (6-Seater)</option>
                    <option value={8}>8 Seats (Family Long)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Min Spend (₹)</label>
                  <input
                    type="number"
                    id="input-bulk-minspend"
                    value={bulkTableForm.minSpend}
                    onChange={(e) => setBulkTableForm({ ...bulkTableForm, minSpend: Number(e.target.value) })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkTableModal(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-generate-tables"
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Generate Tables
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. DIGITAL SELF-ORDERING QR STANDEE MODAL */}
      {showQrModal && qrTable && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide">
                <QrCode className="w-4 h-4 text-indigo-600" />
                <span>Digital Self-Ordering QR Standee</span>
              </div>
              <button
                type="button"
                id="btn-close-qr-modal"
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Standee Acrylic Card Preview */}
            <div className="bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 text-white p-5 rounded-xl shadow-lg border border-indigo-800/40 space-y-3">
              <div className="text-[10px] uppercase tracking-widest text-indigo-300 font-bold">
                {config.hotelProperty.tradeName}
              </div>
              <div className="text-xl font-black text-white tracking-wide">
                {qrTable.name || qrTable.code}
              </div>
              <div className="text-[11px] text-slate-300 font-medium">
                {qrTable.section} • {qrTable.seats || 4} Seats
              </div>

              {/* QR Code Illustration */}
              <div className="bg-white p-3 rounded-lg inline-block shadow-inner">
                <svg className="w-36 h-36 mx-auto text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                  {/* Position detection patterns */}
                  <rect x="5" y="5" width="26" height="26" fill="black" rx="2" />
                  <rect x="9" y="9" width="18" height="18" fill="white" />
                  <rect x="13" y="13" width="10" height="10" fill="black" />

                  <rect x="69" y="5" width="26" height="26" fill="black" rx="2" />
                  <rect x="73" y="9" width="18" height="18" fill="white" />
                  <rect x="77" y="13" width="10" height="10" fill="black" />

                  <rect x="5" y="69" width="26" height="26" fill="black" rx="2" />
                  <rect x="9" y="73" width="18" height="18" fill="white" />
                  <rect x="13" y="77" width="10" height="10" fill="black" />

                  {/* Simulated matrix cells */}
                  <rect x="36" y="8" width="6" height="6" />
                  <rect x="48" y="12" width="6" height="6" />
                  <rect x="40" y="24" width="6" height="6" />
                  <rect x="56" y="20" width="6" height="6" />
                  <rect x="12" y="38" width="6" height="6" />
                  <rect x="24" y="44" width="6" height="6" />
                  <rect x="38" y="38" width="8" height="8" fill="#4f46e5" />
                  <rect x="54" y="44" width="6" height="6" />
                  <rect x="72" y="38" width="6" height="6" />
                  <rect x="84" y="48" width="6" height="6" />
                  <rect x="44" y="56" width="6" height="6" />
                  <rect x="60" y="62" width="6" height="6" />
                  <rect x="38" y="74" width="6" height="6" />
                  <rect x="50" y="82" width="6" height="6" />
                  <rect x="68" y="74" width="6" height="6" />
                  <rect x="82" y="82" width="6" height="6" />
                </svg>
              </div>

              <div className="text-[11px] font-bold text-amber-300">
                Scan to View Menu, Call Waiter & Pay UPI
              </div>
            </div>

            {/* Direct URL Badge & Copy Action */}
            <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-left text-xs space-y-1.5">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Direct Table URL:</span>
              <code className="block text-[11px] text-indigo-700 font-mono font-bold bg-white p-1.5 rounded border border-slate-200 break-all select-all">
                {`http://localhost:5173/menu?table=${qrTable.code || qrTable.id}`}
              </code>
              <button
                type="button"
                id="btn-copy-standee-url"
                onClick={() => {
                  const url = `http://localhost:5173/menu?table=${qrTable.code || qrTable.id}`;
                  if (navigator?.clipboard) {
                    navigator.clipboard.writeText(url);
                  }
                  notify(`Standee URL copied for ${qrTable.code || qrTable.name}!`, 'success');
                }}
                className="w-full h-7 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <Copy className="w-3 h-3" />
                <span>Copy Standee URL</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. PROFESSIONAL ADD / EDIT MENU DISH MODAL (ENTERPRISE CULINARY ENGINE) */}
      {showAddDishModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <ChefHat className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span>{editingDishId ? `Edit Menu Dish: ${dishForm.name || '#' + dishForm.code}` : 'Add New Dish to F&B Menu Catalog'}</span>
                    {editingDishId && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                        Editing Dish
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Configure culinary specifications, dietary flags, spice meter, pricing and kitchen routing
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDishModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Body */}
            <form onSubmit={handleSaveDishForm} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* SECTION 1: DISH IDENTIFICATION & KITCHEN ROUTING */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <Utensils className="w-3.5 h-3.5 text-indigo-600" />
                  <span>1. Item Identification & Kitchen Production Station</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Item Code # *</label>
                    <input
                      type="text"
                      id="input-dish-code"
                      required
                      value={dishForm.code}
                      onChange={(e) => setDishForm({ ...dishForm, code: e.target.value })}
                      placeholder="e.g. 108"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Barcode / POS Shortcode</label>
                    <input
                      type="text"
                      id="input-dish-barcode"
                      value={dishForm.barcode}
                      onChange={(e) => setDishForm({ ...dishForm, barcode: e.target.value.toUpperCase() })}
                      placeholder="e.g. MMT108"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800 uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Kitchen Station *</label>
                    <select
                      id="select-dish-station"
                      value={dishForm.station}
                      onChange={(e) => setDishForm({ ...dishForm, station: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 cursor-pointer"
                    >
                      <option value="Hot Kitchen">Hot Kitchen (Curries & Mains)</option>
                      <option value="Tandoori Bhatti">Tandoori Bhatti (Kebabs & Breads)</option>
                      <option value="Bar/Pantry">Bar/Pantry (Beverages & Shakes)</option>
                      <option value="Bakery">Bakery (Desserts & Confectionery)</option>
                      <option value="Chinese Wok">Chinese Wok (Noodles & Starters)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Dish Name *</label>
                    <input
                      type="text"
                      id="input-dish-name"
                      required
                      value={dishForm.name}
                      onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                      placeholder="e.g. Murgh Malai Tikka / Paneer Lababdar"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Menu Category *</label>
                    <select
                      id="select-dish-category"
                      value={dishForm.category}
                      onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-900 cursor-pointer"
                    >
                      <option>Breakfast</option>
                      <option>Starters</option>
                      <option>Main Course</option>
                      <option>Breads</option>
                      <option>Beverages</option>
                      <option>Desserts</option>
                      <option>Combos</option>
                      <option>Chinese</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Est. Preparation Time (Minutes)</label>
                    <div className="relative">
                      <Clock className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={dishForm.prepTimeMins || 15}
                        onChange={(e) => setDishForm({ ...dishForm, prepTimeMins: Number(e.target.value) })}
                        placeholder="15"
                        className="w-full h-8 pl-8 pr-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Spice Meter</label>
                    <div className="flex items-center gap-1.5 h-8">
                      {['Mild', 'Medium', 'Spicy', 'Extra Hot'].map((lvl) => {
                        const isSelected = (dishForm.spiceLevel || 'Medium') === lvl;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setDishForm({ ...dishForm, spiceLevel: lvl })}
                            className={'flex-1 h-full rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ' + (
                              isSelected
                                ? (lvl === 'Mild' ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-2xs' :
                                   lvl === 'Medium' ? 'bg-amber-50 border-amber-400 text-amber-800 shadow-2xs' :
                                   lvl === 'Spicy' ? 'bg-orange-50 border-orange-400 text-orange-800 shadow-2xs' :
                                   'bg-rose-50 border-rose-400 text-rose-800 shadow-2xs')
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            )}
                          >
                            <Flame className={'w-3 h-3 ' + (isSelected ? 'text-current' : 'text-slate-400')} />
                            <span>{lvl}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: DIETARY, BADGES & ALLERGENS */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>2. Dietary Standards, Badges & Allergen Declarations</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Diet Classification *</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {[
                        { id: 'Pure Veg', label: 'Pure Veg', color: 'bg-emerald-50 text-emerald-700 border-emerald-300' },
                        { id: 'Non-Veg', label: 'Non-Veg', color: 'bg-rose-50 text-rose-700 border-rose-300' },
                        { id: 'Egg', label: 'Egg', color: 'bg-amber-50 text-amber-700 border-amber-300' },
                        { id: 'Vegan', label: 'Vegan', color: 'bg-teal-50 text-teal-700 border-teal-300' }
                      ].map((diet) => {
                        const isDietActive = dishForm.diet === diet.id || (diet.id === 'Pure Veg' && dishForm.isVeg && !dishForm.diet);
                        return (
                          <button
                            key={diet.id}
                            type="button"
                            onClick={() => {
                              const isVegVal = diet.id === 'Pure Veg' || diet.id === 'Vegan';
                              setDishForm({ ...dishForm, diet: diet.id, isVeg: isVegVal });
                            }}
                            className={'h-8 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ' + (
                              isDietActive ? `${diet.color} ring-1 ring-current font-extrabold` : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            )}
                          >
                            <span className={'w-2 h-2 rounded-full ' + (isDietActive ? 'bg-current' : 'bg-slate-300')} />
                            <span>{diet.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Special Culinary Badges</label>
                    <div className="flex items-center gap-2 h-8">
                      <label className={'flex-1 h-full px-2 rounded-lg border flex items-center justify-center gap-1.5 font-bold text-[11px] cursor-pointer transition-all ' + (
                        dishForm.isChefSpecial ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-white border-slate-200 text-slate-600'
                      )}>
                        <input
                          type="checkbox"
                          checked={dishForm.isChefSpecial || false}
                          onChange={(e) => setDishForm({ ...dishForm, isChefSpecial: e.target.checked })}
                          className="rounded text-amber-600"
                        />
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span>Chef's Special</span>
                      </label>

                      <label className={'flex-1 h-full px-2 rounded-lg border flex items-center justify-center gap-1.5 font-bold text-[11px] cursor-pointer transition-all ' + (
                        dishForm.isBestSeller ? 'bg-blue-50 border-blue-300 text-blue-800' : 'bg-white border-slate-200 text-slate-600'
                      )}>
                        <input
                          type="checkbox"
                          checked={dishForm.isBestSeller || false}
                          onChange={(e) => setDishForm({ ...dishForm, isBestSeller: e.target.checked })}
                          className="rounded text-blue-600"
                        />
                        <Award className="w-3 h-3 text-blue-600" />
                        <span>Best Seller</span>
                      </label>

                      <label className={'flex-1 h-full px-2 rounded-lg border flex items-center justify-center gap-1.5 font-bold text-[11px] cursor-pointer transition-all ' + (
                        dishForm.isJainAvailable ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-slate-200 text-slate-600'
                      )}>
                        <input
                          type="checkbox"
                          checked={dishForm.isJainAvailable || false}
                          onChange={(e) => setDishForm({ ...dishForm, isJainAvailable: e.target.checked })}
                          className="rounded text-emerald-600"
                        />
                        <span>🌾 Jain Opt</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Common Allergens Checklist */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Allergen Declarations</label>
                  <div className="flex flex-wrap items-center gap-2">
                    {['Dairy', 'Nuts', 'Gluten', 'Soy', 'Shellfish', 'Mustard'].map((allergen) => {
                      const isAllergenPresent = (dishForm.allergens || []).includes(allergen);
                      return (
                        <button
                          key={allergen}
                          type="button"
                          onClick={() => toggleDishAllergen(allergen)}
                          className={'px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ' + (
                            isAllergenPresent
                              ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          )}
                        >
                          <span>{allergen}</span>
                          {isAllergenPresent && <Check className="w-3 h-3 text-rose-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SECTION 3: PRICING, PORTIONS & GST SLAB */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <DollarSign className="w-3.5 h-3.5 text-indigo-600" />
                  <span>3. Portion Rates & Statutory Tax Slabs (₹ INR)</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Portion Rate (₹) *</label>
                    <input
                      type="number"
                      id="input-dish-rate"
                      required
                      value={dishForm.rate}
                      onChange={(e) => setDishForm({ ...dishForm, rate: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Half Portion Rate (₹)</label>
                    <input
                      type="number"
                      id="input-dish-half-rate"
                      value={dishForm.halfRate}
                      onChange={(e) => setDishForm({ ...dishForm, halfRate: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Takeaway Charge (₹)</label>
                    <input
                      type="number"
                      id="input-dish-packaging-rate"
                      value={dishForm.packagingRate}
                      onChange={(e) => setDishForm({ ...dishForm, packagingRate: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">GST Tax Slab</label>
                    <select
                      id="select-dish-gst"
                      value={dishForm.gstSlab}
                      onChange={(e) => setDishForm({ ...dishForm, gstSlab: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-800 cursor-pointer"
                    >
                      <option value="0%">0% (Exempted)</option>
                      <option value="5%">5% (Standard F&B)</option>
                      <option value="12%">12% (Packaged Food)</option>
                      <option value="18%">18% (Alcoholic/Premium)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 4: DESCRIPTION & INGREDIENTS */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-[11px] font-bold text-slate-700">Culinary Description & Preparation Recipe</label>
                <textarea
                  rows={2}
                  id="input-dish-desc"
                  value={dishForm.description}
                  onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                  placeholder="e.g. Boneless succulent chicken kebabs marinated in cashew paste, processed cheese, cardamom & cream..."
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs text-slate-800 resize-none font-medium"
                />
              </div>

              {/* SECTION 5: MODIFIERS & ADD-ONS BUILDER */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Item Modifiers & Custom Add-ons ({(dishForm.modifiers || []).length} Attached)</span>
                  </span>
                  <span className="text-[10px] text-slate-500">e.g. Extra Mint Dip, Extra Cheese, Butter Cube</span>
                </div>

                {/* Modifiers List */}
                <div className="flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto">
                  {(dishForm.modifiers || []).map((mod, mIdx) => (
                    <div key={mod.id || mIdx} className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-xs shadow-2xs">
                      <span className="font-semibold text-slate-800">{mod.name}</span>
                      <span className="font-mono font-bold text-emerald-700">+₹{mod.price}</span>
                      <button
                        type="button"
                        id={`btn-remove-modifier-${mIdx}`}
                        onClick={() => handleRemoveModifier(mIdx)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5 rounded"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {(!dishForm.modifiers || dishForm.modifiers.length === 0) && (
                    <div className="text-[11px] text-slate-400 italic py-1">
                      No custom modifiers attached. Add add-ons using the inputs below:
                    </div>
                  )}
                </div>

                {/* Add Modifier Input Row */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                  <input
                    type="text"
                    id="input-modifier-name"
                    value={newModifierName}
                    onChange={(e) => setNewModifierName(e.target.value)}
                    placeholder="Add-on Name (e.g. Extra Mint Dip)"
                    className="flex-1 h-7 px-2 border border-slate-200 rounded-lg bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <input
                    type="number"
                    id="input-modifier-price"
                    value={newModifierPrice}
                    onChange={(e) => setNewModifierPrice(e.target.value)}
                    placeholder="Price ₹"
                    className="w-20 h-7 px-2 border border-slate-200 rounded-lg bg-white text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    id="btn-add-modifier"
                    onClick={handleAddModifier}
                    className="h-7 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* SECTION 6: LIVE POS STOCK STATUS */}
              <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900 text-xs">Live Restaurant POS Stock Availability</div>
                  <div className="text-[10px] text-slate-500">
                    When enabled, this dish appears in Restaurant POS and QR Digital Menus.
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    id="chk-dish-instock"
                    checked={dishForm.inStock !== false}
                    onChange={(e) => setDishForm({ ...dishForm, inStock: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span className={'text-xs font-bold px-2 py-0.5 rounded-full border ' + (
                    dishForm.inStock !== false
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-rose-50 text-rose-700 border-rose-300'
                  )}>
                    {dishForm.inStock !== false ? '🟢 In-Stock' : '🔴 86 Out of Stock'}
                  </span>
                </label>
              </div>

              {/* Modal Actions Footer */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddDishModal(false)}
                  className="h-8 px-4 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-dish"
                  className="h-8 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingDishId ? 'Update Menu Item' : 'Add Dish to Catalog'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. ADD DINING SECTION MODAL */}
      {showAddSectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">Add Dining Area Section</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSectionModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Section Name *</label>
                <input
                  type="text"
                  id="input-section-name"
                  required
                  value={sectionForm.name}
                  onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                  placeholder="e.g. Poolside Cabana / Garden Terrace"
                  className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Assigned Captain / Steward</label>
                  <input
                    type="text"
                    id="input-section-steward"
                    value={sectionForm.steward}
                    onChange={(e) => setSectionForm({ ...sectionForm, steward: e.target.value })}
                    placeholder="e.g. Suresh Kumar"
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Floor Mapping</label>
                  <select
                    id="select-section-floor"
                    value={sectionForm.floor}
                    onChange={(e) => setSectionForm({ ...sectionForm, floor: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium"
                  >
                    <option>Ground Floor</option>
                    <option>1st Floor</option>
                    <option>2nd Floor</option>
                    <option>Rooftop</option>
                    <option>Garden Area</option>
                    <option>Poolside</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Base Service Charge (%)</label>
                <input
                  type="number"
                  id="input-section-sc"
                  value={sectionForm.serviceChargePercent}
                  onChange={(e) => setSectionForm({ ...sectionForm, serviceChargePercent: Number(e.target.value) })}
                  className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSectionModal(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-save-section"
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Save Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. COMPREHENSIVE ADD / EDIT SINGLE ROOM MODAL */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <BedDouble className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <span>{editingRoomId ? `Edit Room ${roomForm.roomNumber}` : 'Add New Room to Hotel Inventory'}</span>
                    {editingRoomId && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                        Editing Mode
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Configure physical specifications, RFID lock hardware, bedding, tariffs, amenities and housekeeping status
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddRoomModal(false);
                  setEditingRoomId(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Body */}
            <form onSubmit={handleSaveSingleRoom} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* SECTION 1: IDENTIFICATION & HARDWARE LOCATION */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>1. Room Identification & Hardware Location</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Room Number *</label>
                    <input
                      type="text"
                      required
                      value={roomForm.roomNumber}
                      onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                      placeholder="e.g. 101, 204, G-12"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Floor Level *</label>
                    <select
                      value={roomForm.floor}
                      onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 cursor-pointer"
                    >
                      <option>Ground Floor</option>
                      <option>1st Floor</option>
                      <option>2nd Floor</option>
                      <option>3rd Floor</option>
                      <option>4th Floor</option>
                      <option>5th Floor</option>
                      <option>Penthouse</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Building Wing / Block *</label>
                    <select
                      value={roomForm.wing}
                      onChange={(e) => setRoomForm({ ...roomForm, wing: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 cursor-pointer"
                    >
                      <option>Main Wing</option>
                      <option>East Tower</option>
                      <option>Poolside Wing</option>
                      <option>Executive Tower</option>
                      <option>Heritage Block</option>
                      <option>Garden Villa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      RFID / Smart Door Lock ID
                    </label>
                    <div className="relative">
                      <Key className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        value={roomForm.keycardLockId}
                        onChange={(e) => setRoomForm({ ...roomForm, keycardLockId: e.target.value })}
                        placeholder="e.g. DL-101, RFID-204"
                        className="w-full h-8 pl-8 pr-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Inter-Connecting Room</label>
                    <input
                      type="text"
                      value={roomForm.connectingRoom}
                      onChange={(e) => setRoomForm({ ...roomForm, connectingRoom: e.target.value })}
                      placeholder="e.g. 102 (or None)"
                      className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">View Type</label>
                    <select
                      value={roomForm.viewType}
                      onChange={(e) => setRoomForm({ ...roomForm, viewType: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 cursor-pointer"
                    >
                      <option>City View</option>
                      <option>Pool View</option>
                      <option>Garden View</option>
                      <option>Mountain View</option>
                      <option>Courtyard View</option>
                      <option>Atrium View</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: CATEGORY, BEDDING & OCCUPANCY */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <BedDouble className="w-3.5 h-3.5 text-indigo-600" />
                  <span>2. Category, Bedding Configuration & Occupancy</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Category / Type *</label>
                    <select
                      value={roomForm.type}
                      onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-900 cursor-pointer"
                    >
                      <option>Deluxe King</option>
                      <option>Standard Twin</option>
                      <option>Executive Suite</option>
                      <option>Presidential Suite</option>
                      <option>Family Suite</option>
                      <option>Studio Room</option>
                      <option>Club Room</option>
                      <option>Deluxe Ocean/Garden</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Bedding Configuration *</label>
                    <select
                      value={roomForm.bed}
                      onChange={(e) => setRoomForm({ ...roomForm, bed: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 cursor-pointer"
                    >
                      <option>1 King Bed</option>
                      <option>2 Twin Beds</option>
                      <option>1 Queen Bed</option>
                      <option>King + Single Sofa Bed</option>
                      <option>2 Double Beds</option>
                      <option>Single Bed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Max Adults</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={roomForm.maxAdults}
                      onChange={(e) => setRoomForm({ ...roomForm, maxAdults: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Max Children</label>
                    <input
                      type="number"
                      min="0"
                      max="6"
                      value={roomForm.maxChildren}
                      onChange={(e) => setRoomForm({ ...roomForm, maxChildren: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Room Area (sq. ft)</label>
                    <input
                      type="number"
                      value={roomForm.roomSizeSqFt}
                      onChange={(e) => setRoomForm({ ...roomForm, roomSizeSqFt: Number(e.target.value) })}
                      placeholder="e.g. 350"
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Smoking Policy</label>
                    <select
                      value={roomForm.smokingPolicy}
                      onChange={(e) => setRoomForm({ ...roomForm, smokingPolicy: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800 cursor-pointer"
                    >
                      <option>Non-Smoking</option>
                      <option>Smoking Allowed</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex items-center gap-4 pt-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={roomForm.isAccessible}
                        onChange={(e) => setRoomForm({ ...roomForm, isAccessible: e.target.checked })}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="font-semibold text-slate-800">♿ Wheelchair & Mobility Accessible</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* SECTION 3: TARIFFS & DYNAMIC RATES */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <DollarSign className="w-3.5 h-3.5 text-indigo-600" />
                  <span>3. Tariffs & Dynamic Rates (₹ INR)</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Base Rack Tariff (₹) *</label>
                    <input
                      type="number"
                      required
                      value={roomForm.rate}
                      onChange={(e) => setRoomForm({ ...roomForm, rate: Number(e.target.value), basePrice: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Weekend Surge Tariff (₹)</label>
                    <input
                      type="number"
                      value={roomForm.weekendRate}
                      onChange={(e) => setRoomForm({ ...roomForm, weekendRate: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Extra Bed Charge (₹)</label>
                    <input
                      type="number"
                      value={roomForm.extraBedCharge}
                      onChange={(e) => setRoomForm({ ...roomForm, extraBedCharge: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Day-Use / Hourly Rate (₹)</label>
                    <input
                      type="number"
                      value={roomForm.dayUseRate}
                      onChange={(e) => setRoomForm({ ...roomForm, dayUseRate: Number(e.target.value) })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: IN-ROOM AMENITIES CHECKLIST */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>4. Complimentary In-Room Amenities Checklist ({(roomForm.amenities || []).length} Selected)</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium">Click chip to toggle on/off</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {[
                    { id: 'WiFi', label: 'High-Speed Wi-Fi', icon: Wifi },
                    { id: 'SmartTV', label: '4K Smart TV / OTT', icon: Tv },
                    { id: 'AC', label: 'Climate Control AC', icon: Wind },
                    { id: 'MiniBar', label: 'Mini Bar & Fridge', icon: Sparkles },
                    { id: 'Safe', label: 'Electronic Digital Safe', icon: ShieldCheck },
                    { id: 'Geyser', label: 'Hot Water Geyser', icon: Sparkles },
                    { id: 'Balcony', label: 'Sit-out Balcony', icon: Sun },
                    { id: 'Bathtub', label: 'Luxury Bathtub', icon: Bath },
                    { id: 'WorkDesk', label: 'Ergonomic Work Desk', icon: LayoutGrid },
                    { id: 'TeaMaker', label: 'Tea & Coffee Station', icon: Coffee },
                    { id: 'HairDryer', label: 'Hair Dryer & Kit', icon: Sparkles },
                    { id: 'Bathrobes', label: 'Bathrobes & Slippers', icon: Sparkles }
                  ].map((amenity) => {
                    const isChecked = (roomForm.amenities || []).includes(amenity.id);
                    const AmenityIcon = amenity.icon;
                    return (
                      <button
                        key={amenity.id}
                        type="button"
                        onClick={() => toggleRoomAmenity(amenity.id)}
                        className={'px-2.5 py-2 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ' + (
                          isChecked
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-900 shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100/60'
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <AmenityIcon className={'w-3.5 h-3.5 shrink-0 ' + (isChecked ? 'text-indigo-600' : 'text-slate-400')} />
                          <span className="font-semibold text-[11px] truncate">{amenity.label}</span>
                        </div>
                        {isChecked ? (
                          <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0 ml-1" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded border border-slate-300 shrink-0 ml-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SECTION 5: HOUSEKEEPING, NOTES & OTA CHANNELS */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                  <span>5. Housekeeping, Maintenance Notes & OTA Channels</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Initial Housekeeping Status *
                    </label>
                    <select
                      value={roomForm.status}
                      onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}
                      className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-900 cursor-pointer"
                    >
                      <option value="Available">Available (Clean & Ready)</option>
                      <option value="Occupied">Occupied (Guest In-Room)</option>
                      <option value="Dirty">Dirty (Needs Housekeeping)</option>
                      <option value="Under Maintenance">Under Maintenance (Out of Order)</option>
                      <option value="Reserved">Reserved (Incoming Booking)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      OTA Channels Distribution
                    </label>
                    <div className="flex items-center gap-2 h-8">
                      {['MMT', 'OYO', 'BOOKING_COM', 'AGODA'].map((ch) => {
                        const isAllotted = (roomForm.otaChannels || []).includes(ch);
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => toggleRoomOtaChannel(ch)}
                            className={'px-2 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer ' + (
                              isAllotted
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            )}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Housekeeping & Maintenance Notes / History
                  </label>
                  <textarea
                    rows={2}
                    value={roomForm.maintenanceNotes}
                    onChange={(e) => setRoomForm({ ...roomForm, maintenanceNotes: e.target.value })}
                    placeholder="e.g. Fresh paint, mattress replaced on Oct 2026, AC condenser serviced..."
                    className="w-full p-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* Modal Actions Footer */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddRoomModal(false);
                    setEditingRoomId(null);
                  }}
                  className="h-8 px-4 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingRoomId ? 'Update Room Configuration' : 'Add Room to Inventory'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. BULK ROOM GENERATOR MODAL */}
      {showBulkRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">Bulk Room Generator</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkRoomModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateBulkRooms} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Start Room No *</label>
                  <input
                    type="number"
                    required
                    value={bulkRoomForm.startNumber}
                    onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, startNumber: e.target.value })}
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">End Room No *</label>
                  <input
                    type="number"
                    required
                    value={bulkRoomForm.endNumber}
                    onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, endNumber: e.target.value })}
                    className="w-full h-8 px-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Floor *</label>
                  <select
                    value={bulkRoomForm.floor}
                    onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, floor: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium cursor-pointer"
                  >
                    <option>Ground Floor</option>
                    <option>1st Floor</option>
                    <option>2nd Floor</option>
                    <option>3rd Floor</option>
                    <option>4th Floor</option>
                    <option>5th Floor</option>
                    <option>Penthouse</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Building Wing *</label>
                  <select
                    value={bulkRoomForm.wing || 'Main Wing'}
                    onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, wing: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium cursor-pointer"
                  >
                    <option>Main Wing</option>
                    <option>East Tower</option>
                    <option>Poolside Wing</option>
                    <option>Executive Tower</option>
                    <option>Heritage Block</option>
                    <option>Garden Villa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Category *</label>
                  <select
                    value={bulkRoomForm.type}
                    onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, type: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-semibold cursor-pointer"
                  >
                    <option>Deluxe King</option>
                    <option>Standard Twin</option>
                    <option>Executive Suite</option>
                    <option>Presidential Suite</option>
                    <option>Family Suite</option>
                    <option>Studio Room</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Bedding *</label>
                  <select
                    value={bulkRoomForm.bed || '1 King Bed'}
                    onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, bed: e.target.value })}
                    className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-medium cursor-pointer"
                  >
                    <option>1 King Bed</option>
                    <option>2 Twin Beds</option>
                    <option>1 Queen Bed</option>
                    <option>King + Single Sofa Bed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Base Tariff (₹) *</label>
                <input
                  type="number"
                  value={bulkRoomForm.rate}
                  onChange={(e) => setBulkRoomForm({ ...bulkRoomForm, rate: Number(e.target.value) })}
                  className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white font-mono font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkRoomModal(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Generate Rooms
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
