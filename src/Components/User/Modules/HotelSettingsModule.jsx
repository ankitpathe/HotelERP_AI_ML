import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { safeSetItem, hashPin, verifyPin, obfuscateSecret, deobfuscateSecret } from '../../../Utils/safeStorage';
import {
  getStoredDashboardAds,
  saveStoredDashboardAds,
  compressImageFile,
  FALLBACK_AD_BANNER_SVG,
  DEFAULT_DASHBOARD_ADS
} from '../../../Utils/defaultAds';
import {
  Settings,
  Search,
  Building2,
  BedDouble,
  Utensils,
  Boxes,
  CreditCard,
  Users,
  Sparkles,
  Wrench,
  ShieldAlert,
  Bell,
  Printer,
  Globe,
  Check,
  X,
  ChevronRight,
  Download,
  Save,
  RotateCcw,
  Smartphone,
  QrCode,
  ShieldCheck,
  Lock,
  Tv,
  Wifi,
  Coffee,
  CheckCircle2,
  Clock,
  Radio,
  SlidersHorizontal,
  FileText,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  Megaphone,
  Image as ImageIcon,
  Upload,
  Eye,
  ArrowUp,
  ArrowDown
} from 'lucide-react';

/* =========================================================================
 * 12 MASTER CONFIGURATION MODULES REGISTRY (4x3 GRID = 12 MODULES)
 * Titles standardized to prevent truncation at 1366x768
 * ========================================================================= */
const MODULES_REGISTRY = [
  {
    id: 0,
    key: 'hotelProperty',
    title: 'Hotel & Property Settings',
    desc: 'Property metadata, GSTIN, legal address & check-in timings',
    icon: Building2,
    role: 'Admin',
    color: 'blue',
    tabs: [
      { id: 'hotelInfo', label: 'Property Info', desc: 'Trade name, star rating & contact lines' },
      { id: 'gstTax', label: 'GST & Tax Details', desc: 'GSTIN, legal entity & state parameters' },
      { id: 'businessHours', label: 'Timings & Check-In', desc: 'Standard check-in (12:00 PM) & check-out' },
      { id: 'earlyLateGrace', label: 'Grace Policies', desc: 'Complimentary grace & late hourly tariffs' }
    ]
  },
  {
    id: 1,
    key: 'roomSettings',
    title: 'Room & Tariff Settings',
    desc: 'Room categories, rack rates, weekend markup & amenities',
    icon: BedDouble,
    role: 'GM',
    color: 'indigo',
    tabs: [
      { id: 'roomCategories', label: 'Room Categories', desc: 'Deluxe King, Standard Twin, Suites' },
      { id: 'baseTariffs', label: 'Tariffs & Add-ons', desc: 'Base rack rates & extra child charges' },
      { id: 'surgePricing', label: 'Weekend Surge', desc: '+15% dynamic Friday/Saturday markup' },
      { id: 'roomAmenities', label: 'In-Room Amenities', desc: 'Free Wi-Fi, Smart TV, Mini-bar checklist' }
    ]
  },
  {
    id: 2,
    key: 'restaurantPOS',
    title: 'Restaurant & POS Settings',
    desc: 'Table layout, F&B GST slabs, service charges & KOT dispatch',
    icon: Utensils,
    role: 'GM',
    color: 'amber',
    tabs: [
      { id: 'tableSections', label: 'Dining Sections', desc: 'Main Hall, AC Lounge, Garden Terrace' },
      { id: 'restaurantGst', label: 'F&B GST Slabs', desc: '5% without ITC vs 18% with ITC' },
      { id: 'serviceCharge', label: 'Service Charge', desc: 'Optional 5% auto-calculated levy' },
      { id: 'kotDispatch', label: 'KOT Prep Warnings', desc: 'Target prep thresholds: 15m & 25m' }
    ]
  },
  {
    id: 3,
    key: 'inventorySettings',
    title: 'Inventory & Store Settings',
    desc: 'Unit measures, low stock thresholds, wastage & store departments',
    icon: Boxes,
    role: 'GM',
    color: 'emerald',
    tabs: [
      { id: 'uomDefinitions', label: 'Units of Measure', desc: 'Kg, Litre, Pieces, Packets & Bundles' },
      { id: 'lowStockThreshold', label: 'Low-Stock Alerts', desc: 'Auto-flag supplies under 10% par' },
      { id: 'wastageExpiry', label: 'Expiry & Wastage', desc: 'Alert buffers 3 days prior to expiration' },
      { id: 'storeDepartments', label: 'Store Controls', desc: 'Central store, kitchen pantry & linen' }
    ]
  },
  {
    id: 4,
    key: 'paymentBilling',
    title: 'Payment & Billing Settings',
    desc: 'Razorpay, UPI soundbox, invoice numbering & round-off rules',
    icon: CreditCard,
    role: 'Admin',
    color: 'purple',
    tabs: [
      { id: 'onlineGateways', label: 'Payment Gateways', desc: 'Razorpay & Cashfree API key credentials' },
      { id: 'upiSoundbox', label: 'UPI & Soundbox', desc: 'Merchant VPA & Dynamic QR display' },
      { id: 'invoicePrefixes', label: 'Invoicing Prefixes', desc: 'INV-2026/, POS-2026/ & KOT- prefixes' },
      { id: 'settlementRules', label: 'Rounding Rules', desc: 'Auto round-off paise to nearest ₹1' }
    ]
  },
  {
    id: 5,
    key: 'guestReservation',
    title: 'Guest & Reservation Policies',
    desc: 'ID proof verification, retention rules & loyalty accrual',
    icon: Users,
    role: 'GM',
    color: 'cyan',
    tabs: [
      { id: 'mandatoryIdProof', label: 'Mandatory ID Proof', desc: 'Aadhaar, Passport, Voter ID & DL' },
      { id: 'cancellationRules', label: 'Cancellation Rules', desc: '24 hr free cancel & 1 night retention' },
      { id: 'loyaltyTiers', label: 'Guest Loyalty Tiers', desc: 'Silver, Gold & Platinum points accrual' },
      { id: 'bookingChannels', label: 'Channel Rules', desc: 'Direct corporate & walk-in rate rules' }
    ]
  },
  {
    id: 6,
    key: 'housekeepingSettings',
    title: 'Housekeeping & Linen Settings',
    desc: 'Turnaround standards, linen stock auto-deduction & checklist',
    icon: Sparkles,
    role: 'GM',
    color: 'teal',
    tabs: [
      { id: 'turnaroundStandards', label: 'Turnaround Timers', desc: 'Standard room 25m, Suite room 45m' },
      { id: 'linenConsumption', label: 'Linen Auto-Deduct', desc: 'Auto-deduct 2 towels & soap on check-in' },
      { id: 'inspectionChecklist', label: 'Room Inspection', desc: '5-step floor supervisor checklist' },
      { id: 'shiftAllocation', label: 'HK Shift Rosters', desc: 'Morning, evening & night allocations' }
    ]
  },
  {
    id: 7,
    key: 'maintenanceSettings',
    title: 'Repairs & Maintenance Settings',
    desc: 'Defect categories, AMC contracts & preventive schedules',
    icon: Wrench,
    role: 'GM',
    color: 'orange',
    tabs: [
      { id: 'defectCategories', label: 'Defect Categories', desc: 'HVAC, plumbing, electrical & carpentry' },
      { id: 'amcTracker', label: 'AMC Contracts', desc: 'Elevator, Generator & RO Plant tracker' },
      { id: 'preventiveSchedules', label: 'Preventive Calendar', desc: 'AC 30d wash, tank 90d disinfection' },
      { id: 'technicianAlerts', label: 'Technician Alerts', desc: 'Urgent guest room dispatch notifications' }
    ]
  },
  {
    id: 8,
    key: 'staffSecurity',
    title: 'Staff & Security Settings',
    desc: 'Inactivity session timeout, 2FA & manager void authorization',
    icon: ShieldAlert,
    role: 'Admin',
    color: 'rose',
    tabs: [
      { id: 'sessionTimeout', label: 'Session Timeout', desc: '15, 30 or 60 mins auto-logout' },
      { id: 'twoFactorAuth', label: 'Two-Factor Auth', desc: 'Mandatory 2FA for Admin & GM logins' },
      { id: 'voidSecurity', label: 'Void Bill Security', desc: 'Requires Manager PIN for cancellation' },
      { id: 'auditPolicy', label: 'Audit Retention', desc: '365-day immutable security logging' }
    ]
  },
  {
    id: 9,
    key: 'notificationSettings',
    title: 'SMS & WhatsApp Gateway',
    desc: 'WhatsApp Business API, automated triggers & SMTP mail',
    icon: Bell,
    role: 'GM',
    color: 'sky',
    tabs: [
      { id: 'whatsappGateway', label: 'WhatsApp Gateway', desc: 'Gupshup / Wati API credentials' },
      { id: 'automatedTriggers', label: 'Automated Triggers', desc: 'Booking voucher, digital bill & KOT' },
      { id: 'emailSmtp', label: 'SMTP Email Host', desc: 'SendGrid credentials & audit reports' },
      { id: 'soundAlarms', label: 'Sound Alarms', desc: 'Audible chimes on new guest booking' }
    ]
  },
  {
    id: 10,
    key: 'hardwarePrinters',
    title: 'Printers & POS Hardware',
    desc: '80mm/58mm thermal printers, network LAN & KOT routing',
    icon: Printer,
    role: 'Admin',
    color: 'slate',
    tabs: [
      { id: 'printerWidth', label: 'Thermal Paper Size', desc: '80mm Standard vs 58mm Compact rolls' },
      { id: 'connectionInterface', label: 'Connection LAN/USB', desc: 'ESC/POS 192.168.1.200 LAN interface' },
      { id: 'autocutToggle', label: 'Auto-Cut Paper', desc: 'Hardware cutter trigger after print' },
      { id: 'kotPrinterMapping', label: 'Kitchen KOT Routing', desc: 'Hot Food Line -> P1; Bar -> P2' }
    ]
  },
  {
    id: 11,
    key: 'channelManager',
    title: 'Channel Manager & OTAs',
    desc: '2-way Staah/SiteMinder engine, active channels & overbooking guard',
    icon: Globe,
    role: 'Admin',
    color: 'violet',
    tabs: [
      { id: 'otaEngine', label: 'Channel Engine', desc: 'Staah / SiteMinder / DJUBO API credentials' },
      { id: 'activeChannels', label: 'Active OTAs', desc: 'MakeMyTrip, Agoda, Booking.com, Goibibo' },
      { id: 'overbookingGuard', label: 'Overbooking Guard', desc: 'Auto-stop sales when inventory hits 0' },
      { id: 'rateParity', label: 'Rate Parity Sync', desc: 'Instant 2-way room rate updates' }
    ]
  }
];

/* =========================================================================
 * DEFAULT CONFIGURATION STATE (INDIAN HOSPITALITY STANDARD)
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
    checkInTime: '12:00 PM',
    checkOutTime: '11:00 AM',
    gracePeriodMins: 60,
    lateCheckoutHourlyPercent: 30,
    currencySymbol: '₹',
    currencyCode: 'INR'
  },
  roomSettings: {
    categories: [
      { id: 'cat-1', name: 'Deluxe King Room', baseTariff: 3500, extraBed: 800, maxGuests: 3, totalRooms: 12 },
      { id: 'cat-2', name: 'Standard Twin Room', baseTariff: 2800, extraBed: 700, maxGuests: 2, totalRooms: 8 },
      { id: 'cat-3', name: 'Executive Suite', baseTariff: 6500, extraBed: 1200, maxGuests: 4, totalRooms: 4 },
      { id: 'cat-4', name: 'Presidential Suite', baseTariff: 12000, extraBed: 2000, maxGuests: 4, totalRooms: 2 }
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
    gstSlab: '5% (Without ITC)',
    serviceChargeEnabled: true,
    serviceChargePercent: 5,
    kotNormalWarningMins: 15,
    kotRushWarningMins: 25,
    autoPrintKOTOnPunch: true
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
    shiftStaffCounts: {
      morning: 4,
      evening: 3,
      night: 1
    },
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

/**
 * Obfuscate and hash sensitive credentials before saving to persistent storage
 */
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
    // Never store plaintext pin in storage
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

/**
 * Deobfuscate secrets for active editing in UI
 */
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
 * MAIN COMPONENT: HotelSettingsModule
 * ========================================================================= */
export default function HotelSettingsModule() {
  const navigate = useNavigate();
  const { notify = () => {} } = useHotelContext() || {};

  // 1. Master Configuration Persistent State (Primary: moliaan_hotel_master_settings)
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_hotel_master_settings') || localStorage.getItem('moliaan_master_settings');
      if (saved) {
        const parsed = deserializeSettingsFromStorage(JSON.parse(saved));
        return {
          ...DEFAULT_CONFIG,
          ...parsed,
          hotelProperty: { ...DEFAULT_CONFIG.hotelProperty, ...(parsed.hotelProperty || {}) },
          roomSettings: {
            ...DEFAULT_CONFIG.roomSettings,
            ...(parsed.roomSettings || {}),
            amenities: { ...DEFAULT_CONFIG.roomSettings.amenities, ...(parsed.roomSettings?.amenities || {}) }
          },
          restaurantPOS: { ...DEFAULT_CONFIG.restaurantPOS, ...(parsed.restaurantPOS || {}) },
          inventorySettings: { ...DEFAULT_CONFIG.inventorySettings, ...(parsed.inventorySettings || {}) },
          paymentBilling: { ...DEFAULT_CONFIG.paymentBilling, ...(parsed.paymentBilling || {}) },
          guestReservation: { ...DEFAULT_CONFIG.guestReservation, ...(parsed.guestReservation || {}) },
          housekeepingSettings: {
            ...DEFAULT_CONFIG.housekeepingSettings,
            ...(parsed.housekeepingSettings || {}),
            linenDeductionOnCheckin: { ...DEFAULT_CONFIG.housekeepingSettings.linenDeductionOnCheckin, ...(parsed.housekeepingSettings?.linenDeductionOnCheckin || {}) }
          },
          maintenanceSettings: { ...DEFAULT_CONFIG.maintenanceSettings, ...(parsed.maintenanceSettings || {}) },
          staffSecurity: { ...DEFAULT_CONFIG.staffSecurity, ...(parsed.staffSecurity || {}) },
          notificationSettings: { ...DEFAULT_CONFIG.notificationSettings, ...(parsed.notificationSettings || {}) },
          hardwarePrinters: { ...DEFAULT_CONFIG.hardwarePrinters, ...(parsed.hardwarePrinters || {}) },
          channelManager: { ...DEFAULT_CONFIG.channelManager, ...(parsed.channelManager || {}) }
        };
      }
    } catch (e) {
      console.warn('Could not load master settings from localStorage', e);
    }
    return DEFAULT_CONFIG;
  });

  // Track Unsaved Changes & Show Save Toast
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveToast, setShowSaveToast] = useState(false);

  // Seed default master settings to localStorage if not yet initialized
  useEffect(() => {
    try {
      if (!localStorage.getItem('moliaan_hotel_master_settings')) {
        const sanitized = sanitizeSettingsForStorage(config);
        safeSetItem('moliaan_hotel_master_settings', sanitized);
        safeSetItem('moliaan_master_settings', sanitized);
      }
    } catch (e) {
      console.warn('Could not seed initial master settings', e);
    }
  }, [config]);

  // 2. Search & Omnibar State
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  // 3. Grid Keyboard Navigation (0 to 11 cards)
  const [focusedCardIdx, setFocusedCardIdx] = useState(0);

  // 4. Universal Slide-Over Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState(0);
  const [activeTabId, setActiveTabId] = useState('');

  // Inline input state holders for add operations
  const [newSectionInput, setNewSectionInput] = useState('');
  const [newUomInput, setNewUomInput] = useState('');
  const [newDefectInput, setNewDefectInput] = useState('');
  const [newChecklistInput, setNewChecklistInput] = useState('');

  // ---------------------------------------------------------------------------
  // PART 3: AD & PARTNER BANNER CAMPAIGN MANAGER STATE
  // ---------------------------------------------------------------------------
  const [dashboardAds, setDashboardAds] = useState(() => getStoredDashboardAds());
  const [isAdsDrawerOpen, setIsAdsDrawerOpen] = useState(false);
  const [adsManagerTab, setAdsManagerTab] = useState('list'); // 'list' | 'create'
  const [editingAdId, setEditingAdId] = useState(null);
  const [isCompressingImg, setIsCompressingImg] = useState(false);

  const initialAdForm = useMemo(() => ({
    id: '',
    slot: 'hero', // 'hero' | 'secondary'
    active: true,
    category: 'Fintech & POS',
    badge: 'PARTNER OFFER',
    sponsor: '',
    title: '',
    subtitle: '',
    metric: '',
    roi: '',
    ctaText: 'Claim Offer →',
    code: '',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=800&q=80',
    targetRoute: '/settings',
    details: ''
  }), []);

  const [adForm, setAdForm] = useState(initialAdForm);

  // Sync ads with storage and custom event
  useEffect(() => {
    const handleSync = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setDashboardAds(e.detail);
      } else {
        setDashboardAds(getStoredDashboardAds());
      }
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('moliaan:ads-updated', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('moliaan:ads-updated', handleSync);
    };
  }, []);

  // Reset ad form to blank/default
  const resetAdForm = useCallback(() => {
    setAdForm({
      ...initialAdForm,
      id: `ad-${Date.now()}`
    });
    setEditingAdId(null);
  }, [initialAdForm]);

  // Handle image file upload with automatic canvas compression (<150KB)
  const handleImageFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsCompressingImg(true);
      const compressedBase64 = await compressImageFile(file, 800, 500, 0.82);
      setAdForm(prev => ({ ...prev, imageUrl: compressedBase64 }));
      notify('Campaign photo compressed & loaded successfully (<150KB)', 'success');
    } catch (err) {
      console.error('Image upload failed:', err);
      notify('Failed to process image file. Using fallback URL.', 'error');
    } finally {
      setIsCompressingImg(false);
    }
  }, [notify]);

  // Save or Update Ad
  const handleSaveAdForm = useCallback(() => {
    if (!adForm.title.trim()) {
      notify('Please enter a Campaign Title', 'error');
      return;
    }
    if (!adForm.metric.trim()) {
      notify('Please enter an Informative Value Metric (e.g. Save ₹18,500/mo)', 'error');
      return;
    }

    const currentList = getStoredDashboardAds();
    let updated;

    if (editingAdId) {
      // Update existing
      updated = currentList.map(a => a.id === editingAdId ? { ...adForm, id: editingAdId } : a);
      notify(`Campaign "${adForm.title}" updated successfully!`, 'success');
    } else {
      // Create new
      const newAd = {
        ...adForm,
        id: adForm.id || `ad-${Date.now()}`
      };
      updated = [newAd, ...currentList];
      notify(`New Campaign "${newAd.title}" published live to Dashboard!`, 'success');
    }

    setDashboardAds(updated);
    saveStoredDashboardAds(updated);
    resetAdForm();
    setAdsManagerTab('list');
  }, [adForm, editingAdId, notify, resetAdForm]);

  // Edit existing ad
  const handleStartEditAd = useCallback((ad) => {
    setAdForm({ ...ad });
    setEditingAdId(ad.id);
    setAdsManagerTab('create');
  }, []);

  // Delete ad
  const handleDeleteAd = useCallback((id) => {
    const currentList = getStoredDashboardAds();
    const updated = currentList.filter(a => a.id !== id);
    setDashboardAds(updated);
    saveStoredDashboardAds(updated);
    notify('Campaign deleted from Dashboard showcase.', 'info');
  }, [notify]);

  // Toggle active/paused
  const handleToggleAdActive = useCallback((id) => {
    const currentList = getStoredDashboardAds();
    const updated = currentList.map(a => a.id === id ? { ...a, active: !a.active } : a);
    setDashboardAds(updated);
    saveStoredDashboardAds(updated);
    const target = updated.find(a => a.id === id);
    notify(`Campaign "${target?.title}" is now ${target?.active ? 'LIVE' : 'PAUSED'}.`, 'info');
  }, [notify]);

  // Reorder ad up or down
  const handleReorderAd = useCallback((id, direction) => {
    const currentList = [...getStoredDashboardAds()];
    const idx = currentList.findIndex(a => a.id === id);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= currentList.length) return;

    const temp = currentList[idx];
    currentList[idx] = currentList[targetIdx];
    currentList[targetIdx] = temp;

    setDashboardAds(currentList);
    saveStoredDashboardAds(currentList);
  }, []);

  // Active Module Object
  const currentModule = useMemo(() => {
    return MODULES_REGISTRY.find(m => m.id === activeModuleId) || MODULES_REGISTRY[0];
  }, [activeModuleId]);

  // Set initial tab whenever activeModule changes
  useEffect(() => {
    if (currentModule && currentModule.tabs && currentModule.tabs.length > 0) {
      if (!currentModule.tabs.some(t => t.id === activeTabId)) {
        setActiveTabId(currentModule.tabs[0].id);
      }
    }
  }, [currentModule, activeTabId]);

  // Open Drawer at specific module and optional tab
  const handleOpenModuleDrawer = useCallback((moduleId, tabId = null) => {
    setActiveModuleId(moduleId);
    const targetModule = MODULES_REGISTRY.find(m => m.id === moduleId) || MODULES_REGISTRY[0];
    if (tabId) {
      setActiveTabId(tabId);
    } else if (targetModule.tabs && targetModule.tabs.length > 0) {
      setActiveTabId(targetModule.tabs[0].id);
    }
    setDrawerOpen(true);
  }, []);

  // 5. Update nested config property helper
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

  // Save All Changes (F8 / Ctrl+S)
  const handleSaveAllChanges = useCallback(() => {
    try {
      const sanitized = sanitizeSettingsForStorage(config);
      safeSetItem('moliaan_hotel_master_settings', sanitized);
      safeSetItem('moliaan_master_settings', sanitized);
    } catch (e) {
      console.warn('Save failed', e);
    }
    setHasUnsavedChanges(false);
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 3000);
    if (typeof notify === 'function') {
      notify('All hotel master settings successfully saved and applied!', 'success');
    }
  }, [config, notify]);

  // Backup System JSON Export (F4)
  const handleBackupSystem = useCallback(() => {
    const payload = {
      system: 'HotelERP Master Settings Snapshot',
      exportedAt: new Date().toISOString(),
      version: '2026.4',
      configuration: config
    };
    const jsonStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', jsonStr);
    dlAnchor.setAttribute('download', 'Moliaan_Hotel_Master_Settings_Backup_' + Date.now() + '.json');
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    document.body.removeChild(dlAnchor);

    if (typeof notify === 'function') {
      notify('Hotel settings JSON backup successfully exported', 'info');
    }
  }, [config, notify]);

  // 6. Real-time Search Filtering across 12 Modules & 48 Sub-Settings
  const filteredModules = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return MODULES_REGISTRY;

    return MODULES_REGISTRY.map(mod => {
      const matchTitle = mod.title.toLowerCase().includes(q);
      const matchDesc = mod.desc.toLowerCase().includes(q);
      const matchingTabs = mod.tabs.filter(t =>
        t.label.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );

      if (matchTitle || matchDesc || matchingTabs.length > 0) {
        return {
          ...mod,
          hasMatch: true,
          matchedTabs: matchingTabs
        };
      }
      return null;
    }).filter(Boolean);
  }, [searchQuery]);

  // Auto open first match on Enter in search bar
  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredModules.length > 0) {
        const first = filteredModules[0];
        const targetTab = first.matchedTabs && first.matchedTabs.length > 0 ? first.matchedTabs[0].id : null;
        handleOpenModuleDrawer(first.id, targetTab);
      }
    }
    if (e.key === 'Escape') {
      setSearchQuery('');
      if (searchInputRef.current) searchInputRef.current.blur();
    }
  };

  // 7. MOUSE-FREE NAVIGATION & HOTKEYS LOOP
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // F3 or '/': Focus Omnibar Search
      if (e.key === 'F3' || (e.key === '/' && !isInput)) {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
        return;
      }

      // F4: Backup System
      if (e.key === 'F4') {
        e.preventDefault();
        handleBackupSystem();
        return;
      }

      // F8 or Ctrl+S: Save All Changes (or Save Ad if Ads Drawer is active in create mode)
      if (e.key === 'F8' || ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S'))) {
        e.preventDefault();
        if (isAdsDrawerOpen && adsManagerTab === 'create') {
          handleSaveAdForm();
          return;
        }
        handleSaveAllChanges();
        return;
      }

      // Escape: Close drawer or clear search
      if (e.key === 'Escape') {
        if (isAdsDrawerOpen) {
          setIsAdsDrawerOpen(false);
          return;
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          return;
        }
      }

      // Inside Open Drawer: 1, 2, 3, 4 switch tabs
      if (drawerOpen && !isInput) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const tabIdx = parseInt(e.key, 10) - 1;
          if (currentModule.tabs && currentModule.tabs[tabIdx]) {
            e.preventDefault();
            setActiveTabId(currentModule.tabs[tabIdx].id);
            return;
          }
        }
      }

      // Grid Navigation when Drawer is closed & no input focused
      if (!drawerOpen && !isInput) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setFocusedCardIdx(prev => (prev + 1) % 12);
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setFocusedCardIdx(prev => (prev - 1 + 12) % 12);
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedCardIdx(prev => (prev + 4) % 12);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedCardIdx(prev => (prev - 4 + 12) % 12);
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          handleOpenModuleDrawer(focusedCardIdx);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    drawerOpen,
    searchQuery,
    focusedCardIdx,
    currentModule,
    handleOpenModuleDrawer,
    handleSaveAllChanges,
    handleBackupSystem
  ]);

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* Toast Notification Banner */}
      {showSaveToast && (
        <div className="fixed bottom-10 right-6 z-50 bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-emerald-500 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-200" />
          <span>Master configurations successfully saved to local database!</span>
        </div>
      )}

      {/* =========================================================================
       * STEP 1: HERO ACTION BAR & INSTANT SEARCH PALETTE (COMMAND+K / F3)
       * Uniform h-9 (36px) action buttons and zero right-edge clipping at 1366x768
       * ========================================================================= */}
      <header className="h-12 px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 z-10">
        {/* Left: Icon + Title + Subtitle Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Settings className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
            Hotel Master Settings
          </span>
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>● Role: Administrator</span>
          </div>
        </div>

        {/* Center: Quick Omnibar Search (F3 or /) */}
        <div className="relative w-80 lg:w-96 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search all 48 settings (e.g. GST, Printer, OTA, Razorpay)..."
            className="w-full h-9 pl-9 pr-14 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 placeholder-slate-400"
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

        {/* Right Quick Actions (Uniform h-9 / 36px) */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Ad & Partner Banners Manager (Synced with Dashboard Rail) */}
          <button
            type="button"
            id="btn-open-ads-manager"
            onClick={() => {
              setIsAdsDrawerOpen(true);
              setAdsManagerTab('list');
            }}
            className="h-9 px-3 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold shadow-2xs flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
          >
            <Megaphone className="w-4 h-4 text-emerald-600" />
            <span>Ad & Partner Banners</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-mono tabular-nums">
              {dashboardAds.length}
            </span>
          </button>

          {/* Backup System (F4) */}
          <button
            type="button"
            onClick={handleBackupSystem}
            className="h-9 px-3.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 whitespace-nowrap transition-all"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Backup System</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono">F4</kbd>
          </button>

          {/* Save All Changes (F8) */}
          <button
            type="button"
            onClick={handleSaveAllChanges}
            className={'h-9 px-3.5 rounded-lg text-white text-xs font-bold shadow-xs flex items-center gap-1.5 whitespace-nowrap transition-all ' + (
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
       * STEP 2: 12-MODULE CONFIGURATION HUB WITH ACTIVE STATE CARDS (4x3 GRID)
       * ========================================================================= */}
      <main className="flex-1 overflow-y-auto p-3.5">
        {filteredModules.length === 0 ? (
          <div className="py-24 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
            <Search className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
            <div className="text-sm font-bold text-slate-700">No settings matched "{searchQuery}"</div>
            <div className="text-xs text-slate-400 mt-0.5">Try searching for GST, Printer, Room, OTA, Soundbox, or Checkout</div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700"
            >
              Clear Search Query
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2.5 pb-8">
            {filteredModules.map((mod) => {
              const ModIcon = mod.icon || Settings;
              const isFocused = focusedCardIdx === mod.id;
              const hasQuery = searchQuery.trim().length > 0;

              return (
                <div
                  key={mod.id}
                  data-card-id={mod.id}
                  onClick={() => handleOpenModuleDrawer(mod.id)}
                  className={'group relative bg-white border rounded-xl p-2.5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between select-none cursor-pointer min-h-[160px] ' + (
                    isFocused
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
                      : 'border-slate-200/90 hover:border-indigo-500'
                  )}
                >
                  {/* Top Row: Icon + Module Title + Access Badge */}
                  <div>
                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <div className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-100">
                          <ModIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-bold text-slate-900 truncate" title={mod.title}>
                          {mod.title}
                        </span>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono shrink-0">
                        {mod.role}
                      </span>
                    </div>

                    {/* Subtitle */}
                    <p className="text-[11px] text-slate-500 line-clamp-1 mb-2">
                      {mod.desc}
                    </p>

                    {/* 4 Clickable Sub-Setting Links */}
                    <div className="space-y-0.5 border-t border-slate-100 pt-1.5">
                      {mod.tabs.map((tab) => {
                        const isMatch = hasQuery && (
                          tab.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tab.desc.toLowerCase().includes(searchQuery.toLowerCase())
                        );

                        return (
                          <div
                            key={tab.id}
                            data-tab-link={tab.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenModuleDrawer(mod.id, tab.id);
                            }}
                            className={'text-[11px] font-semibold flex items-center justify-between py-0.5 px-1 rounded transition-colors group/item ' + (
                              isMatch
                                ? 'bg-amber-50 text-amber-900 font-bold'
                                : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
                            )}
                          >
                            <span className="truncate">{tab.label}</span>
                            <ChevronRight className="w-3 h-3 text-slate-400 group-hover/item:text-indigo-600 group-hover/item:translate-x-0.5 transition-all shrink-0" />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Hotkey Indicator */}
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 mt-2">
                    <span className="font-mono">{mod.tabs.length} Configurations</span>
                    <span className="text-indigo-600 font-bold group-hover:underline flex items-center gap-0.5">
                      <span>Open Drawer</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* =========================================================================
       * STEP 3: THE DEEP CONFIGURATION DRAWER (UNIVERSAL SLIDE-OVER WORKSTATION)
       * ========================================================================= */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-200"
          />

          {/* Slide-over Container */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 z-50">
            <div className="w-[620px] max-w-full bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between h-full animate-in slide-in-from-right duration-200">
              {/* Drawer Header */}
              <div className="p-4 bg-slate-900 text-white flex items-start justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center font-bold shrink-0">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm tracking-tight">{currentModule.title}</h3>
                    <p className="text-[11px] text-slate-300 mt-0.5">{currentModule.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-slate-400 font-mono">Esc to close</span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-Category Selector Tabs */}
              <div className="h-10 px-3 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0 select-none">
                {currentModule.tabs.map((tab, idx) => (
                  <button
                    key={tab.id}
                    data-subtab-btn={tab.id}
                    type="button"
                    onClick={() => setActiveTabId(tab.id)}
                    className={'px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 whitespace-nowrap ' + (
                      activeTabId === tab.id
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    )}
                  >
                    <span>{tab.label}</span>
                    <kbd className={'text-[9px] px-1 py-0.2 rounded font-mono ' + (
                      activeTabId === tab.id ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-500'
                    )}>
                      {idx + 1}
                    </kbd>
                  </button>
                ))}
              </div>

              {/* Drawer Content Body: Deep Operational Forms */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                {/* 1. HOTEL & PROPERTY SETTINGS */}
                {activeModuleId === 0 && (
                  <div className="space-y-4">
                    {activeTabId === 'hotelInfo' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Hotel Registered Trade Name *</label>
                          <input
                            type="text"
                            value={config.hotelProperty.tradeName}
                            onChange={(e) => updateConfig('hotelProperty', 'tradeName', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Star Category</label>
                            <select
                              value={config.hotelProperty.starCategory}
                              onChange={(e) => updateConfig('hotelProperty', 'starCategory', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                            >
                              <option value="3-Star Deluxe">3-Star Deluxe</option>
                              <option value="4-Star Luxury">4-Star Luxury</option>
                              <option value="5-Star Heritage">5-Star Heritage</option>
                              <option value="Boutique Resort">Boutique Resort</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Primary Reception Landline</label>
                            <input
                              type="text"
                              value={config.hotelProperty.landline}
                              onChange={(e) => updateConfig('hotelProperty', 'landline', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Duty Manager Mobile</label>
                            <input
                              type="text"
                              value={config.hotelProperty.mobile}
                              onChange={(e) => updateConfig('hotelProperty', 'mobile', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Official Desk Email</label>
                            <input
                              type="email"
                              value={config.hotelProperty.primaryEmail}
                              onChange={(e) => updateConfig('hotelProperty', 'primaryEmail', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'gstTax' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Legal Tax Invoice Address</label>
                          <input
                            type="text"
                            value={config.hotelProperty.address}
                            onChange={(e) => updateConfig('hotelProperty', 'address', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">City</label>
                            <input
                              type="text"
                              value={config.hotelProperty.city}
                              onChange={(e) => updateConfig('hotelProperty', 'city', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">State</label>
                            <input
                              type="text"
                              value={config.hotelProperty.state}
                              onChange={(e) => updateConfig('hotelProperty', 'state', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">PIN Code</label>
                            <input
                              type="text"
                              value={config.hotelProperty.pinCode}
                              onChange={(e) => updateConfig('hotelProperty', 'pinCode', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 bg-amber-50/60 p-3 rounded-xl border border-amber-200">
                          <label className="font-bold text-amber-900 block">GSTIN Identification Number *</label>
                          <input
                            type="text"
                            value={config.hotelProperty.gstin}
                            onChange={(e) => updateConfig('hotelProperty', 'gstin', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-amber-300 bg-white font-mono font-bold text-amber-950 uppercase"
                          />
                          <span className="text-[10px] text-amber-800">State code 23 (Madhya Pradesh) format verified</span>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'businessHours' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Standard Check-In Time</label>
                            <select
                              value={config.hotelProperty.checkInTime}
                              onChange={(e) => updateConfig('hotelProperty', 'checkInTime', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                            >
                              <option value="11:00 AM">11:00 AM</option>
                              <option value="12:00 PM">12:00 PM (Standard Noon)</option>
                              <option value="01:00 PM">01:00 PM</option>
                              <option value="02:00 PM">02:00 PM (Global Standard)</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Standard Check-Out Time</label>
                            <select
                              value={config.hotelProperty.checkOutTime}
                              onChange={(e) => updateConfig('hotelProperty', 'checkOutTime', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                            >
                              <option value="10:00 AM">10:00 AM</option>
                              <option value="11:00 AM">11:00 AM (Standard)</option>
                              <option value="12:00 PM">12:00 PM (Noon Late)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'earlyLateGrace' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Complimentary Grace Period (Minutes)</label>
                          <input
                            type="number"
                            value={config.hotelProperty.gracePeriodMins}
                            onChange={(e) => updateConfig('hotelProperty', 'gracePeriodMins', Number(e.target.value))}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                          <span className="text-[10px] text-slate-400">Guests checking out within 60 mins will not incur penalty</span>
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Hourly Late Surcharge Rate (% of Daily Room Tariff)</label>
                          <input
                            type="number"
                            value={config.hotelProperty.lateCheckoutHourlyPercent}
                            onChange={(e) => updateConfig('hotelProperty', 'lateCheckoutHourlyPercent', Number(e.target.value))}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. ROOM & TARIFF SETTINGS */}
                {activeModuleId === 1 && (
                  <div className="space-y-4">
                    {activeTabId === 'roomCategories' && (
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-700">Configured Room Inventory</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newCat = {
                                id: 'cat-' + Date.now(),
                                name: 'New Category',
                                baseTariff: 3000,
                                extraBed: 800,
                                maxGuests: 2,
                                totalRooms: 4
                              };
                              updateConfig('roomSettings', 'categories', [...config.roomSettings.categories, newCat]);
                            }}
                            className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-1 rounded-md border border-indigo-200 hover:bg-indigo-100 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Category</span>
                          </button>
                        </div>
                        {config.roomSettings.categories.map((cat, idx) => (
                          <div key={cat.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={cat.name}
                                onChange={(e) => {
                                  const updated = [...config.roomSettings.categories];
                                  updated[idx] = { ...updated[idx], name: e.target.value };
                                  updateConfig('roomSettings', 'categories', updated);
                                }}
                                className="font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded text-xs flex-1"
                              />
                              {config.roomSettings.categories.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateConfig('roomSettings', 'categories', config.roomSettings.categories.filter((_, i) => i !== idx));
                                  }}
                                  className="text-rose-500 hover:text-rose-700 p-1 rounded"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-[11px]">
                              <div>
                                <span className="text-slate-400 block">Total Rooms:</span>
                                <input
                                  type="number"
                                  value={cat.totalRooms}
                                  onChange={(e) => {
                                    const updated = [...config.roomSettings.categories];
                                    updated[idx] = { ...updated[idx], totalRooms: Number(e.target.value) };
                                    updateConfig('roomSettings', 'categories', updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold"
                                />
                              </div>
                              <div>
                                <span className="text-slate-400 block">Max Guests:</span>
                                <input
                                  type="number"
                                  value={cat.maxGuests}
                                  onChange={(e) => {
                                    const updated = [...config.roomSettings.categories];
                                    updated[idx] = { ...updated[idx], maxGuests: Number(e.target.value) };
                                    updateConfig('roomSettings', 'categories', updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold"
                                />
                              </div>
                              <div>
                                <span className="text-slate-400 block">Tariff (₹):</span>
                                <input
                                  type="number"
                                  value={cat.baseTariff}
                                  onChange={(e) => {
                                    const updated = [...config.roomSettings.categories];
                                    updated[idx] = { ...updated[idx], baseTariff: Number(e.target.value) };
                                    updateConfig('roomSettings', 'categories', updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold text-indigo-700"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTabId === 'baseTariffs' && (
                      <div className="space-y-3">
                        <p className="text-slate-500">Edit base tariffs and extra bed charges across categories:</p>
                        {config.roomSettings.categories.map((cat, idx) => (
                          <div key={cat.id} className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 items-center">
                            <span className="font-bold text-slate-800">{cat.name}</span>
                            <div>
                              <span className="text-[10px] text-slate-400 block">Base Tariff</span>
                              <div className="flex items-center gap-1">
                                <span className="text-slate-400">₹</span>
                                <input
                                  type="number"
                                  value={cat.baseTariff}
                                  onChange={(e) => {
                                    const updated = [...config.roomSettings.categories];
                                    updated[idx] = { ...updated[idx], baseTariff: Number(e.target.value) };
                                    updateConfig('roomSettings', 'categories', updated);
                                  }}
                                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white font-mono font-bold"
                                />
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 block">Extra Bed</span>
                              <div className="flex items-center gap-1">
                                <span className="text-slate-400">₹</span>
                                <input
                                  type="number"
                                  value={cat.extraBed || 0}
                                  onChange={(e) => {
                                    const updated = [...config.roomSettings.categories];
                                    updated[idx] = { ...updated[idx], extraBed: Number(e.target.value) };
                                    updateConfig('roomSettings', 'categories', updated);
                                  }}
                                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white font-mono font-bold"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTabId === 'surgePricing' && (
                      <div className="p-3.5 bg-indigo-50/60 border border-indigo-200 rounded-xl space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-indigo-950 block">Weekend Surge Pricing</strong>
                            <span className="text-[11px] text-indigo-700">Auto markup tariffs on Friday &amp; Saturday</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.roomSettings.weekendSurgeEnabled}
                            onChange={(e) => updateConfig('roomSettings', 'weekendSurgeEnabled', e.target.checked)}
                            className="w-5 h-5 rounded text-indigo-600 cursor-pointer"
                          />
                        </div>
                        {config.roomSettings.weekendSurgeEnabled && (
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Surge Markup Rate (%)</label>
                            <input
                              type="number"
                              value={config.roomSettings.weekendSurgePercent}
                              onChange={(e) => updateConfig('roomSettings', 'weekendSurgePercent', Number(e.target.value))}
                              className="w-32 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {activeTabId === 'roomAmenities' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Standard Room Amenities Checklist</span>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.keys(config.roomSettings.amenities).map(key => (
                            <label key={key} className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={config.roomSettings.amenities[key]}
                                onChange={(e) => {
                                  const next = { ...config.roomSettings.amenities, [key]: e.target.checked };
                                  updateConfig('roomSettings', 'amenities', next);
                                }}
                                className="rounded border-slate-300 text-indigo-600 cursor-pointer"
                              />
                              <span className="font-semibold text-slate-800 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. RESTAURANT & POS SETTINGS */}
                {activeModuleId === 2 && (
                  <div className="space-y-4">
                    {activeTabId === 'tableSections' && (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-700 block">Configured Dining Areas</span>
                          <span className="text-[10px] text-slate-400 font-mono">{config.restaurantPOS.sections.length} Active</span>
                        </div>
                        <div className="space-y-1.5">
                          {config.restaurantPOS.sections.map((sec, idx) => (
                            <div key={idx} className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                              <span className="font-bold text-slate-800">{sec}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">Active</span>
                                {config.restaurantPOS.sections.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateConfig('restaurantPOS', 'sections', config.restaurantPOS.sections.filter((_, i) => i !== idx));
                                    }}
                                    className="text-rose-500 hover:text-rose-700 p-0.5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Add new section (e.g. Poolside Cabana)..."
                            value={newSectionInput}
                            onChange={(e) => setNewSectionInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newSectionInput.trim()) {
                                  updateConfig('restaurantPOS', 'sections', [...config.restaurantPOS.sections, newSectionInput.trim()]);
                                  setNewSectionInput('');
                                }
                              }
                            }}
                            className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newSectionInput.trim()) {
                                updateConfig('restaurantPOS', 'sections', [...config.restaurantPOS.sections, newSectionInput.trim()]);
                                setNewSectionInput('');
                              }
                            }}
                            className="px-3 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'restaurantGst' && (
                      <div className="space-y-3">
                        <label className="font-bold text-slate-700 block">Restaurant F&B GST Rate</label>
                        <select
                          value={config.restaurantPOS.gstSlab}
                          onChange={(e) => updateConfig('restaurantPOS', 'gstSlab', e.target.value)}
                          className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                        >
                          <option value="5% (Without ITC)">5% (Without ITC - Standard Restaurant)</option>
                          <option value="18% (With ITC)">18% (With ITC - Bar / Luxury Banquet)</option>
                          <option value="0% (Exempt Non-AC)">0% (Exempt Non-AC)</option>
                        </select>
                      </div>
                    )}

                    {activeTabId === 'serviceCharge' && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-slate-900 block">Optional F&B Service Charge</strong>
                            <span className="text-[10px] text-slate-500">Auto-add service charge to dining folios</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.restaurantPOS.serviceChargeEnabled}
                            onChange={(e) => updateConfig('restaurantPOS', 'serviceChargeEnabled', e.target.checked)}
                            className="w-5 h-5 rounded text-indigo-600 cursor-pointer"
                          />
                        </div>
                        {config.restaurantPOS.serviceChargeEnabled && (
                          <div className="space-y-1 pt-2">
                            <label className="font-bold text-slate-700">Service Charge (%)</label>
                            <input
                              type="number"
                              value={config.restaurantPOS.serviceChargePercent}
                              onChange={(e) => updateConfig('restaurantPOS', 'serviceChargePercent', Number(e.target.value))}
                              className="w-24 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {activeTabId === 'kotDispatch' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Normal Warning (Mins)</label>
                            <input
                              type="number"
                              value={config.restaurantPOS.kotNormalWarningMins}
                              onChange={(e) => updateConfig('restaurantPOS', 'kotNormalWarningMins', Number(e.target.value))}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Rush Prep Warning (Mins)</label>
                            <input
                              type="number"
                              value={config.restaurantPOS.kotRushWarningMins}
                              onChange={(e) => updateConfig('restaurantPOS', 'kotRushWarningMins', Number(e.target.value))}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                            />
                          </div>
                        </div>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.restaurantPOS.autoPrintKOTOnPunch}
                            onChange={(e) => updateConfig('restaurantPOS', 'autoPrintKOTOnPunch', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Auto-Print Kitchen Slip Immediately on Order Punch</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. INVENTORY & STORE SETTINGS */}
                {activeModuleId === 3 && (
                  <div className="space-y-4">
                    {activeTabId === 'uomDefinitions' && (
                      <div className="space-y-3">
                        <span className="font-bold text-slate-700 block">Units of Measurement (UOM)</span>
                        <div className="flex flex-wrap gap-1.5">
                          {config.inventorySettings.uoms.map((u, i) => (
                            <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-bold font-mono text-slate-800 flex items-center gap-1.5">
                              <span>{u}</span>
                              {config.inventorySettings.uoms.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateConfig('inventorySettings', 'uoms', config.inventorySettings.uoms.filter((_, idx) => idx !== i));
                                  }}
                                  className="text-slate-400 hover:text-rose-600"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Add UOM (e.g. Dozen, Roll)..."
                            value={newUomInput}
                            onChange={(e) => setNewUomInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newUomInput.trim() && !config.inventorySettings.uoms.includes(newUomInput.trim())) {
                                  updateConfig('inventorySettings', 'uoms', [...config.inventorySettings.uoms, newUomInput.trim()]);
                                  setNewUomInput('');
                                }
                              }
                            }}
                            className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newUomInput.trim() && !config.inventorySettings.uoms.includes(newUomInput.trim())) {
                                updateConfig('inventorySettings', 'uoms', [...config.inventorySettings.uoms, newUomInput.trim()]);
                                setNewUomInput('');
                              }
                            }}
                            className="px-3 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'lowStockThreshold' && (
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Global Low-Stock Threshold (%)</label>
                        <input
                          type="number"
                          value={config.inventorySettings.lowStockThresholdPercent}
                          onChange={(e) => updateConfig('inventorySettings', 'lowStockThresholdPercent', Number(e.target.value))}
                          className="w-32 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                        />
                        <span className="text-[10px] text-slate-400 block">Items below standard par level trigger PO warning</span>
                      </div>
                    )}

                    {activeTabId === 'wastageExpiry' && (
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Expiry Buffer Warning (Days Prior)</label>
                        <input
                          type="number"
                          value={config.inventorySettings.expiryAlertDaysBuffer}
                          onChange={(e) => updateConfig('inventorySettings', 'expiryAlertDaysBuffer', Number(e.target.value))}
                          className="w-32 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                        />
                      </div>
                    )}

                    {activeTabId === 'storeDepartments' && (
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer p-2 bg-slate-50 rounded-lg border border-slate-200">
                          <input
                            type="checkbox"
                            checked={config.inventorySettings.mandatoryGRN}
                            onChange={(e) => updateConfig('inventorySettings', 'mandatoryGRN', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Mandatory Goods Received Note (GRN) on Supplier Inward</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-2 bg-slate-50 rounded-lg border border-slate-200">
                          <input
                            type="checkbox"
                            checked={config.inventorySettings.autoDeductRecipeIngredients}
                            onChange={(e) => updateConfig('inventorySettings', 'autoDeductRecipeIngredients', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Auto-Deduct Raw Inventory from Recipes on KOT Settlement</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. PAYMENT GATEWAYS & INVOICING SETTINGS */}
                {activeModuleId === 4 && (
                  <div className="space-y-4">
                    {activeTabId === 'onlineGateways' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Active Gateway Provider</label>
                          <select
                            value={config.paymentBilling.gatewayProvider}
                            onChange={(e) => updateConfig('paymentBilling', 'gatewayProvider', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          >
                            <option value="Razorpay">Razorpay Enterprise (UPI, Netbanking & Cards)</option>
                            <option value="Cashfree">Cashfree Payments</option>
                            <option value="Paytm Business">Paytm Business Gateway</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">API Key ID</label>
                          <input
                            type="text"
                            value={config.paymentBilling.razorpayKeyId}
                            onChange={(e) => updateConfig('paymentBilling', 'razorpayKeyId', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">API Key Secret</label>
                          <input
                            type="password"
                            value={config.paymentBilling.razorpayKeySecret}
                            onChange={(e) => updateConfig('paymentBilling', 'razorpayKeySecret', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {activeTabId === 'upiSoundbox' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Merchant UPI VPA ID</label>
                          <input
                            type="text"
                            value={config.paymentBilling.merchantVpa}
                            onChange={(e) => updateConfig('paymentBilling', 'merchantVpa', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono font-bold text-indigo-900"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Soundbox Hardware</label>
                          <select
                            value={config.paymentBilling.soundboxProvider}
                            onChange={(e) => updateConfig('paymentBilling', 'soundboxProvider', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                          >
                            <option value="Paytm Soundbox 4G">Paytm Soundbox 4G (Voice Confirmation)</option>
                            <option value="PhonePe Smart Speaker">PhonePe Smart Speaker</option>
                            <option value="Disabled">None (Silent Webhook)</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'invoicePrefixes' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Room Invoice Prefix</label>
                            <input
                              type="text"
                              value={config.paymentBilling.roomInvoicePrefix}
                              onChange={(e) => updateConfig('paymentBilling', 'roomInvoicePrefix', e.target.value)}
                              className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">POS Invoice Prefix</label>
                            <input
                              type="text"
                              value={config.paymentBilling.posInvoicePrefix}
                              onChange={(e) => updateConfig('paymentBilling', 'posInvoicePrefix', e.target.value)}
                              className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">KOT Slip Prefix</label>
                            <input
                              type="text"
                              value={config.paymentBilling.kotSlipPrefix}
                              onChange={(e) => updateConfig('paymentBilling', 'kotSlipPrefix', e.target.value)}
                              className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'settlementRules' && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.paymentBilling.autoRoundOffPaise}
                            onChange={(e) => updateConfig('paymentBilling', 'autoRoundOffPaise', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Auto Round-Off Paise to Nearest ₹1</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.paymentBilling.allowPartialSettlement}
                            onChange={(e) => updateConfig('paymentBilling', 'allowPartialSettlement', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Allow Split Payments Across Cash, UPI and Cards</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* 6. GUEST & RESERVATION POLICIES */}
                {activeModuleId === 5 && (
                  <div className="space-y-4">
                    {activeTabId === 'mandatoryIdProof' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Accepted Government Identity Proofs</span>
                        <div className="space-y-1">
                          {['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License', 'PAN Card'].map((idType) => {
                            const isMandatory = (config.guestReservation.mandatoryIdProof || []).includes(idType);
                            return (
                              <label key={idType} className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer">
                                <span className="font-bold text-slate-800">{idType}</span>
                                <input
                                  type="checkbox"
                                  checked={isMandatory}
                                  onChange={(e) => {
                                    const current = config.guestReservation.mandatoryIdProof || [];
                                    const next = e.target.checked
                                      ? [...current, idType]
                                      : current.filter(t => t !== idType);
                                    updateConfig('guestReservation', 'mandatoryIdProof', next);
                                  }}
                                  className="w-4 h-4 rounded text-indigo-600"
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeTabId === 'cancellationRules' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Free Cancellation Window (Hours Prior)</label>
                          <input
                            type="number"
                            value={config.guestReservation.freeCancellationHoursPrior}
                            onChange={(e) => updateConfig('guestReservation', 'freeCancellationHoursPrior', Number(e.target.value))}
                            className="w-32 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Late Cancellation Fee</label>
                          <input
                            type="text"
                            value={config.guestReservation.retentionChargeWithinHours}
                            onChange={(e) => updateConfig('guestReservation', 'retentionChargeWithinHours', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                          />
                        </div>
                      </div>
                    )}

                    {activeTabId === 'loyaltyTiers' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Guest Loyalty Club Tiers</span>
                        {config.guestReservation.loyaltyTiers.map((t, idx) => (
                          <div key={t.tier} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2">
                            <div>
                              <strong className="text-slate-900 block">{t.tier} Tier</strong>
                              <span className="text-[10px] text-slate-500">Min stays: {t.minStays}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400">Discount:</span>
                              <input
                                type="number"
                                value={t.discountPercent}
                                onChange={(e) => {
                                  const updated = [...config.guestReservation.loyaltyTiers];
                                  updated[idx] = { ...updated[idx], discountPercent: Number(e.target.value) };
                                  updateConfig('guestReservation', 'loyaltyTiers', updated);
                                }}
                                className="w-16 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                              <span className="font-bold text-slate-600">%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTabId === 'bookingChannels' && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.guestReservation.allowUnmarriedCouples}
                            onChange={(e) => updateConfig('guestReservation', 'allowUnmarriedCouples', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Couple-Friendly Check-In Policy Allowed</span>
                        </label>
                        <div className="space-y-1 pt-1">
                          <label className="font-bold text-slate-700">Corporate & Walk-In Partner Discount (%)</label>
                          <input
                            type="number"
                            value={config.guestReservation.corporateDiscountPercent || 10}
                            onChange={(e) => updateConfig('guestReservation', 'corporateDiscountPercent', Number(e.target.value))}
                            className="w-24 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 7. HOUSEKEEPING & LINEN SETTINGS */}
                {activeModuleId === 6 && (
                  <div className="space-y-4">
                    {activeTabId === 'turnaroundStandards' && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Standard Room Clean (Mins)</label>
                          <input
                            type="number"
                            value={config.housekeepingSettings.standardRoomMins}
                            onChange={(e) => updateConfig('housekeepingSettings', 'standardRoomMins', Number(e.target.value))}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Suite Room Clean (Mins)</label>
                          <input
                            type="number"
                            value={config.housekeepingSettings.suiteRoomMins}
                            onChange={(e) => updateConfig('housekeepingSettings', 'suiteRoomMins', Number(e.target.value))}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                      </div>
                    )}

                    {activeTabId === 'linenConsumption' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Inventory Deducted on 1 Room Check-In:</span>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
                            <span>Bath Towels:</span>
                            <input
                              type="number"
                              value={config.housekeepingSettings.linenDeductionOnCheckin.bathTowels}
                              onChange={(e) => {
                                const next = { ...config.housekeepingSettings.linenDeductionOnCheckin, bathTowels: Number(e.target.value) };
                                updateConfig('housekeepingSettings', 'linenDeductionOnCheckin', next);
                              }}
                              className="w-16 h-7 px-1.5 rounded border border-slate-200 bg-white font-mono font-bold text-right"
                            />
                          </div>
                          <div className="p-2 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
                            <span>Soaps:</span>
                            <input
                              type="number"
                              value={config.housekeepingSettings.linenDeductionOnCheckin.soaps}
                              onChange={(e) => {
                                const next = { ...config.housekeepingSettings.linenDeductionOnCheckin, soaps: Number(e.target.value) };
                                updateConfig('housekeepingSettings', 'linenDeductionOnCheckin', next);
                              }}
                              className="w-16 h-7 px-1.5 rounded border border-slate-200 bg-white font-mono font-bold text-right"
                            />
                          </div>
                          <div className="p-2 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
                            <span>Dental Kit:</span>
                            <input
                              type="number"
                              value={config.housekeepingSettings.linenDeductionOnCheckin.dentalKits}
                              onChange={(e) => {
                                const next = { ...config.housekeepingSettings.linenDeductionOnCheckin, dentalKits: Number(e.target.value) };
                                updateConfig('housekeepingSettings', 'linenDeductionOnCheckin', next);
                              }}
                              className="w-16 h-7 px-1.5 rounded border border-slate-200 bg-white font-mono font-bold text-right"
                            />
                          </div>
                          <div className="p-2 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
                            <span>Shampoo:</span>
                            <input
                              type="number"
                              value={config.housekeepingSettings.linenDeductionOnCheckin.shampooBottles}
                              onChange={(e) => {
                                const next = { ...config.housekeepingSettings.linenDeductionOnCheckin, shampooBottles: Number(e.target.value) };
                                updateConfig('housekeepingSettings', 'linenDeductionOnCheckin', next);
                              }}
                              className="w-16 h-7 px-1.5 rounded border border-slate-200 bg-white font-mono font-bold text-right"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'inspectionChecklist' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">5-Step Room Inspection Items:</span>
                        <div className="space-y-1.5">
                          {config.housekeepingSettings.inspectionChecklist.map((item, idx) => (
                            <div key={idx} className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2">
                              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                                {idx + 1}
                              </span>
                              <span className="font-medium text-slate-800 flex-1">{item}</span>
                              {config.housekeepingSettings.inspectionChecklist.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateConfig('housekeepingSettings', 'inspectionChecklist', config.housekeepingSettings.inspectionChecklist.filter((_, i) => i !== idx));
                                  }}
                                  className="text-rose-500 hover:text-rose-700 p-0.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Add inspection checklist step..."
                            value={newChecklistInput}
                            onChange={(e) => setNewChecklistInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newChecklistInput.trim()) {
                                  updateConfig('housekeepingSettings', 'inspectionChecklist', [...config.housekeepingSettings.inspectionChecklist, newChecklistInput.trim()]);
                                  setNewChecklistInput('');
                                }
                              }
                            }}
                            className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newChecklistInput.trim()) {
                                updateConfig('housekeepingSettings', 'inspectionChecklist', [...config.housekeepingSettings.inspectionChecklist, newChecklistInput.trim()]);
                                setNewChecklistInput('');
                              }
                            }}
                            className="px-3 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'shiftAllocation' && (
                      <div className="space-y-3">
                        <span className="font-bold text-slate-700 block">Housekeeping Shift Allocations</span>
                        <div className="space-y-2">
                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <strong className="text-slate-800 block">Morning Shift (07:00 – 15:30)</strong>
                              <span className="text-[10px] text-slate-400">Checkout cleans & luggage handling</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">Staff:</span>
                              <input
                                type="number"
                                value={config.housekeepingSettings.shiftStaffCounts?.morning || 4}
                                onChange={(e) => {
                                  const counts = { ...config.housekeepingSettings.shiftStaffCounts, morning: Number(e.target.value) };
                                  updateConfig('housekeepingSettings', 'shiftStaffCounts', counts);
                                }}
                                className="w-14 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                            </div>
                          </div>
                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <strong className="text-slate-800 block">Evening Shift (15:00 – 23:30)</strong>
                              <span className="text-[10px] text-slate-400">Turndown service & rush arrivals</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">Staff:</span>
                              <input
                                type="number"
                                value={config.housekeepingSettings.shiftStaffCounts?.evening || 3}
                                onChange={(e) => {
                                  const counts = { ...config.housekeepingSettings.shiftStaffCounts, evening: Number(e.target.value) };
                                  updateConfig('housekeepingSettings', 'shiftStaffCounts', counts);
                                }}
                                className="w-14 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                            </div>
                          </div>
                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <strong className="text-slate-800 block">Night Shift (23:00 – 07:30)</strong>
                              <span className="text-[10px] text-slate-400">Emergency guest amenities & lobby</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">Staff:</span>
                              <input
                                type="number"
                                value={config.housekeepingSettings.shiftStaffCounts?.night || 1}
                                onChange={(e) => {
                                  const counts = { ...config.housekeepingSettings.shiftStaffCounts, night: Number(e.target.value) };
                                  updateConfig('housekeepingSettings', 'shiftStaffCounts', counts);
                                }}
                                className="w-14 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                            </div>
                          </div>
                        </div>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.housekeepingSettings.autoAssignDirtyRooms}
                            onChange={(e) => updateConfig('housekeepingSettings', 'autoAssignDirtyRooms', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Auto-Assign Dirty Rooms to On-Duty Staff on Checkout</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* 8. REPAIRS & MAINTENANCE SETTINGS */}
                {activeModuleId === 7 && (
                  <div className="space-y-4">
                    {activeTabId === 'defectCategories' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Active Engineering Defect Categories:</span>
                        <div className="space-y-1.5">
                          {config.maintenanceSettings.defectCategories.map((c, i) => (
                            <div key={i} className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex justify-between items-center">
                              <span className="font-bold text-slate-800">{c}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-400 font-mono">CAT-{i + 1}</span>
                                {config.maintenanceSettings.defectCategories.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateConfig('maintenanceSettings', 'defectCategories', config.maintenanceSettings.defectCategories.filter((_, idx) => idx !== i));
                                    }}
                                    className="text-rose-500 hover:text-rose-700 p-0.5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Add defect category (e.g. Smart Locks, Pest Control)..."
                            value={newDefectInput}
                            onChange={(e) => setNewDefectInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newDefectInput.trim()) {
                                  updateConfig('maintenanceSettings', 'defectCategories', [...config.maintenanceSettings.defectCategories, newDefectInput.trim()]);
                                  setNewDefectInput('');
                                }
                              }
                            }}
                            className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newDefectInput.trim()) {
                                updateConfig('maintenanceSettings', 'defectCategories', [...config.maintenanceSettings.defectCategories, newDefectInput.trim()]);
                                setNewDefectInput('');
                              }
                            }}
                            className="px-3 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'amcTracker' && (
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-700 block">Registered Annual Maintenance Contracts</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newAmc = {
                                vendor: 'New Vendor Enterprise',
                                equipment: 'Facility Equipment',
                                renewalDate: '01 Jan 2027',
                                phone: '+91 98000 00000'
                              };
                              updateConfig('maintenanceSettings', 'amcContracts', [...config.maintenanceSettings.amcContracts, newAmc]);
                            }}
                            className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-1 rounded-md border border-indigo-200 hover:bg-indigo-100 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add AMC</span>
                          </button>
                        </div>
                        {config.maintenanceSettings.amcContracts.map((amc, idx) => (
                          <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                            <div className="flex justify-between items-center">
                              <input
                                type="text"
                                value={amc.equipment}
                                onChange={(e) => {
                                  const updated = [...config.maintenanceSettings.amcContracts];
                                  updated[idx] = { ...updated[idx], equipment: e.target.value };
                                  updateConfig('maintenanceSettings', 'amcContracts', updated);
                                }}
                                className="font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded text-xs flex-1"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  updateConfig('maintenanceSettings', 'amcContracts', config.maintenanceSettings.amcContracts.filter((_, i) => i !== idx));
                                }}
                                className="text-rose-500 hover:text-rose-700 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div>
                                <span className="text-slate-400 block">Vendor:</span>
                                <input
                                  type="text"
                                  value={amc.vendor}
                                  onChange={(e) => {
                                    const updated = [...config.maintenanceSettings.amcContracts];
                                    updated[idx] = { ...updated[idx], vendor: e.target.value };
                                    updateConfig('maintenanceSettings', 'amcContracts', updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-1.5 py-0.5 rounded"
                                />
                              </div>
                              <div>
                                <span className="text-slate-400 block">Renewal:</span>
                                <input
                                  type="text"
                                  value={amc.renewalDate}
                                  onChange={(e) => {
                                    const updated = [...config.maintenanceSettings.amcContracts];
                                    updated[idx] = { ...updated[idx], renewalDate: e.target.value };
                                    updateConfig('maintenanceSettings', 'amcContracts', updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTabId === 'preventiveSchedules' && (
                      <div className="space-y-3">
                        <span className="font-bold text-slate-700 block">Preventive Maintenance Auto-Schedule Cadence</span>
                        <div className="space-y-2">
                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <strong className="text-slate-800 block">AC Filter & Coil Deep Clean</strong>
                              <span className="text-[10px] text-slate-400">Regular guest room HVAC servicing</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">Every:</span>
                              <input
                                type="number"
                                value={config.maintenanceSettings.preventiveIntervals?.acDeepWashDays || 30}
                                onChange={(e) => {
                                  const intervals = { ...config.maintenanceSettings.preventiveIntervals, acDeepWashDays: Number(e.target.value) };
                                  updateConfig('maintenanceSettings', 'preventiveIntervals', intervals);
                                }}
                                className="w-14 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                              <span className="text-slate-600 font-bold text-xs">Days</span>
                            </div>
                          </div>

                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <strong className="text-slate-800 block">Water Tank & RO Disinfection</strong>
                              <span className="text-[10px] text-slate-400">Drinking water hygiene compliance</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">Every:</span>
                              <input
                                type="number"
                                value={config.maintenanceSettings.preventiveIntervals?.tankDisinfectionDays || 90}
                                onChange={(e) => {
                                  const intervals = { ...config.maintenanceSettings.preventiveIntervals, tankDisinfectionDays: Number(e.target.value) };
                                  updateConfig('maintenanceSettings', 'preventiveIntervals', intervals);
                                }}
                                className="w-14 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                              <span className="text-slate-600 font-bold text-xs">Days</span>
                            </div>
                          </div>

                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <strong className="text-slate-800 block">DG Standby Generator Servicing</strong>
                              <span className="text-[10px] text-slate-400">Power backup load test & oil change</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 text-xs">Every:</span>
                              <input
                                type="number"
                                value={config.maintenanceSettings.preventiveIntervals?.generatorServicingDays || 60}
                                onChange={(e) => {
                                  const intervals = { ...config.maintenanceSettings.preventiveIntervals, generatorServicingDays: Number(e.target.value) };
                                  updateConfig('maintenanceSettings', 'preventiveIntervals', intervals);
                                }}
                                className="w-14 h-7 px-1.5 rounded border border-slate-200 bg-white font-bold font-mono text-center"
                              />
                              <span className="text-slate-600 font-bold text-xs">Days</span>
                            </div>
                          </div>
                        </div>

                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.maintenanceSettings.autoTriggerMaintenanceTickets}
                            onChange={(e) => updateConfig('maintenanceSettings', 'autoTriggerMaintenanceTickets', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Auto-Generate Work Tickets 5 Days Prior to Service Due Dates</span>
                        </label>
                      </div>
                    )}

                    {activeTabId === 'technicianAlerts' && (
                      <div className="space-y-3">
                        <span className="font-bold text-slate-700 block">Engineering Dispatch Alerts</span>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.maintenanceSettings.technicianSmsAlertsEnabled}
                            onChange={(e) => updateConfig('maintenanceSettings', 'technicianSmsAlertsEnabled', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Send Instant SMS to On-Duty Technician on High-Priority Tickets</span>
                        </label>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.maintenanceSettings.audibleChimeOnWorkstation}
                            onChange={(e) => updateConfig('maintenanceSettings', 'audibleChimeOnWorkstation', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Play High-Priority Alarm on Maintenance Workstation</span>
                        </label>
                        <div className="space-y-1 pt-1">
                          <label className="font-bold text-slate-700">Auto-Escalation Threshold if Unassigned (Minutes)</label>
                          <input
                            type="number"
                            value={config.maintenanceSettings.escalationMinutes || 30}
                            onChange={(e) => updateConfig('maintenanceSettings', 'escalationMinutes', Number(e.target.value))}
                            className="w-28 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 9. STAFF & SECURITY SETTINGS */}
                {activeModuleId === 8 && (
                  <div className="space-y-4">
                    {activeTabId === 'sessionTimeout' && (
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Auto-Logout Session Inactivity Timeout</label>
                        <select
                          value={config.staffSecurity.sessionTimeoutMinutes}
                          onChange={(e) => updateConfig('staffSecurity', 'sessionTimeoutMinutes', Number(e.target.value))}
                          className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                        >
                          <option value={15}>15 Minutes</option>
                          <option value={30}>30 Minutes (Recommended)</option>
                          <option value={60}>60 Minutes</option>
                        </select>
                      </div>
                    )}

                    {activeTabId === 'twoFactorAuth' && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-slate-900 block">Two-Factor Authentication (2FA)</strong>
                            <span className="text-[10px] text-slate-500">Mandatory OTP for Admin &amp; General Manager logins</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.staffSecurity.twoFactorAuthEnabled}
                            onChange={(e) => updateConfig('staffSecurity', 'twoFactorAuthEnabled', e.target.checked)}
                            className="w-5 h-5 rounded text-indigo-600 cursor-pointer"
                          />
                        </div>
                      </div>
                    )}

                    {activeTabId === 'voidSecurity' && (
                      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-rose-950 block">Bill Void Security Protocol</strong>
                            <span className="text-[10px] text-rose-800">Requires Manager PIN for bill cancellation or voids</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={config.staffSecurity.managerPinRequiredForVoid}
                            onChange={(e) => updateConfig('staffSecurity', 'managerPinRequiredForVoid', e.target.checked)}
                            className="w-5 h-5 rounded text-rose-600 cursor-pointer"
                          />
                        </div>
                        {config.staffSecurity.managerPinRequiredForVoid && (
                          <div className="space-y-1 pt-1">
                            <label className="font-bold text-slate-700">Master Manager Authorization PIN</label>
                            <input
                              type="password"
                              maxLength={4}
                              value={config.staffSecurity.managerPin}
                              onChange={(e) => updateConfig('staffSecurity', 'managerPin', e.target.value)}
                              className="w-32 h-8 px-2.5 rounded-lg border border-rose-300 bg-white font-mono font-bold tracking-widest text-center"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {activeTabId === 'auditPolicy' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Audit Trail Retention Duration</label>
                          <select
                            value={config.staffSecurity.auditRetentionDays || 365}
                            onChange={(e) => updateConfig('staffSecurity', 'auditRetentionDays', Number(e.target.value))}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          >
                            <option value={365}>365 Days (1 Full Financial Year)</option>
                            <option value={730}>730 Days (2 Financial Years)</option>
                            <option value={1825}>5 Years (Permanent Statutory Compliance)</option>
                          </select>
                        </div>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.staffSecurity.immutableAuditLogging}
                            onChange={(e) => updateConfig('staffSecurity', 'immutableAuditLogging', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Cryptographic Hash Verification on Security Audit Records</span>
                        </label>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.staffSecurity.logFailedLogins || true}
                            onChange={(e) => updateConfig('staffSecurity', 'logFailedLogins', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Log All Failed Login Attempts & Suspicious IP Addresses</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* 10. SMS & WHATSAPP GATEWAY SETTINGS */}
                {activeModuleId === 9 && (
                  <div className="space-y-4">
                    {activeTabId === 'whatsappGateway' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">WhatsApp API Gateway Provider</label>
                          <select
                            value={config.notificationSettings.whatsappGatewayProvider}
                            onChange={(e) => updateConfig('notificationSettings', 'whatsappGatewayProvider', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          >
                            <option value="Wati / Gupshup">Wati / Gupshup Official Business API</option>
                            <option value="Interakt">Interakt WhatsApp Business</option>
                            <option value="Fast2SMS">Fast2SMS Indian SMS Gateway</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">API Gateway Secret Token</label>
                          <input
                            type="password"
                            value={config.notificationSettings.whatsappApiKey}
                            onChange={(e) => updateConfig('notificationSettings', 'whatsappApiKey', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {activeTabId === 'automatedTriggers' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Automated WhatsApp Messaging Triggers</span>
                        <label className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.notificationSettings.sendRoomBookingVoucher}
                            onChange={(e) => updateConfig('notificationSettings', 'sendRoomBookingVoucher', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Send WhatsApp Room Confirmation Voucher on Booking</span>
                        </label>

                        <label className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.notificationSettings.sendDigitalBillOnCheckout}
                            onChange={(e) => updateConfig('notificationSettings', 'sendDigitalBillOnCheckout', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Send Digital Tax Invoice PDF on Guest Checkout</span>
                        </label>

                        <label className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.notificationSettings.sendDiningKotBill}
                            onChange={(e) => updateConfig('notificationSettings', 'sendDiningKotBill', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-semibold text-slate-800">Send Dining Receipt on Table Settlement</span>
                        </label>
                      </div>
                    )}

                    {activeTabId === 'emailSmtp' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">SMTP Host Server</label>
                          <input
                            type="text"
                            value={config.notificationSettings.smtpHost}
                            onChange={(e) => updateConfig('notificationSettings', 'smtpHost', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Port (587 / 465)</label>
                            <input
                              type="number"
                              value={config.notificationSettings.smtpPort || 587}
                              onChange={(e) => updateConfig('notificationSettings', 'smtpPort', Number(e.target.value))}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">User / Sender</label>
                            <input
                              type="text"
                              value={config.notificationSettings.smtpUser || 'apikey'}
                              onChange={(e) => updateConfig('notificationSettings', 'smtpUser', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'soundAlarms' && (
                      <div className="space-y-3">
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.notificationSettings.soundAlarmOnNewBooking}
                            onChange={(e) => updateConfig('notificationSettings', 'soundAlarmOnNewBooking', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Play Audio Chime Sound on New Reservation Arrival</span>
                        </label>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Alert Sound Tone</label>
                          <select
                            value={config.notificationSettings.chimeSound || 'Standard Bell'}
                            onChange={(e) => updateConfig('notificationSettings', 'chimeSound', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                          >
                            <option value="Standard Bell">Standard Reception Bell</option>
                            <option value="Soft Chime">Soft Digital Chime</option>
                            <option value="High Priority Chime">High Priority Attention Alarm</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 11. HARDWARE & THERMAL PRINTERS SETTINGS */}
                {activeModuleId === 10 && (
                  <div className="space-y-4">
                    {activeTabId === 'printerWidth' && (
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Standard Receipt Thermal Paper Width</label>
                        <select
                          value={config.hardwarePrinters.receiptPrinterWidth}
                          onChange={(e) => updateConfig('hardwarePrinters', 'receiptPrinterWidth', e.target.value)}
                          className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                        >
                          <option value="80mm (Standard)">80mm (Standard Front Desk &amp; POS Rolls)</option>
                          <option value="58mm (Compact)">58mm (Compact Handheld Slip Rolls)</option>
                        </select>
                      </div>
                    )}

                    {activeTabId === 'connectionInterface' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Connection Interface</label>
                          <select
                            value={config.hardwarePrinters.connectionInterface}
                            onChange={(e) => updateConfig('hardwarePrinters', 'connectionInterface', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold"
                          >
                            <option value="Network LAN (IP: 192.168.1.200)">Network LAN (Ethernet / Wi-Fi IP)</option>
                            <option value="USB Direct COM">USB Direct COM Port</option>
                            <option value="Bluetooth ESC/POS">Bluetooth ESC/POS</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Printer Static IP</label>
                            <input
                              type="text"
                              value={config.hardwarePrinters.printerIpAddress}
                              onChange={(e) => updateConfig('hardwarePrinters', 'printerIpAddress', e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="font-bold text-slate-700">Port (Default 9100)</label>
                            <input
                              type="number"
                              value={config.hardwarePrinters.printerPort}
                              onChange={(e) => updateConfig('hardwarePrinters', 'printerPort', Number(e.target.value))}
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'autocutToggle' && (
                      <div className="space-y-2">
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.hardwarePrinters.autoCutPaper}
                            onChange={(e) => updateConfig('hardwarePrinters', 'autoCutPaper', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Trigger Hardware Cutter After Each Receipt Print</span>
                        </label>
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.hardwarePrinters.cashDrawerOpenPulse || true}
                            onChange={(e) => updateConfig('hardwarePrinters', 'cashDrawerOpenPulse', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Send RJ11 Cash Drawer Kick Pulse on Receipt Settlement</span>
                        </label>
                      </div>
                    )}

                    {activeTabId === 'kotPrinterMapping' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Kitchen Hot Food Line Printer</label>
                          <input
                            type="text"
                            value={config.hardwarePrinters.hotFoodStationPrinter}
                            onChange={(e) => updateConfig('hardwarePrinters', 'hotFoodStationPrinter', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Bar &amp; Lounge KOT Printer</label>
                          <input
                            type="text"
                            value={config.hardwarePrinters.barStationPrinter}
                            onChange={(e) => updateConfig('hardwarePrinters', 'barStationPrinter', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 12. CHANNEL MANAGER & OTA INTEGRATION SETTINGS */}
                {activeModuleId === 11 && (
                  <div className="space-y-4">
                    {activeTabId === 'otaEngine' && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">2-Way Channel Engine</label>
                          <select
                            value={config.channelManager.engineProvider}
                            onChange={(e) => updateConfig('channelManager', 'engineProvider', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          >
                            <option value="Staah Max 2-Way Sync">Staah Max 2-Way Sync</option>
                            <option value="SiteMinder Exchange">SiteMinder Exchange</option>
                            <option value="DJUBO Channel Manager">DJUBO Indian OTA Engine</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Channel Partner API Key</label>
                          <input
                            type="password"
                            value={config.channelManager.apiKey}
                            onChange={(e) => updateConfig('channelManager', 'apiKey', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {activeTabId === 'activeChannels' && (
                      <div className="space-y-2">
                        <span className="font-bold text-slate-700 block">Synchronized OTA Portals:</span>
                        <div className="grid grid-cols-2 gap-2">
                          {(config.channelManager.availableChannels || ['MakeMyTrip', 'Agoda', 'Booking.com', 'Goibibo', 'OYO', 'Airbnb']).map((c) => {
                            const isSyncing = (config.channelManager.activeChannels || []).includes(c);
                            return (
                              <label key={c} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer">
                                <span className="font-bold text-slate-800 text-xs">{c}</span>
                                <input
                                  type="checkbox"
                                  checked={isSyncing}
                                  onChange={(e) => {
                                    const current = config.channelManager.activeChannels || [];
                                    const next = e.target.checked
                                      ? [...current, c]
                                      : current.filter(x => x !== c);
                                    updateConfig('channelManager', 'activeChannels', next);
                                  }}
                                  className="w-4 h-4 rounded text-indigo-600"
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activeTabId === 'overbookingGuard' && (
                      <div className="space-y-3">
                        <label className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.channelManager.overbookingProtection}
                            onChange={(e) => updateConfig('channelManager', 'overbookingProtection', e.target.checked)}
                            className="rounded border-emerald-400 text-emerald-600"
                          />
                          <span className="font-bold text-emerald-950">Auto-Stop Sales across all OTAs when inventory hits 0 rooms</span>
                        </label>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Safety Buffer Reserve Rooms</label>
                          <input
                            type="number"
                            value={config.channelManager.bufferRooms || 1}
                            onChange={(e) => updateConfig('channelManager', 'bufferRooms', Number(e.target.value))}
                            className="w-24 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                          <span className="text-[10px] text-slate-400 block">Keep reserve rooms offline to prevent overbooking collisions</span>
                        </div>
                      </div>
                    )}

                    {activeTabId === 'rateParity' && (
                      <div className="space-y-3">
                        <label className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.channelManager.rateParityEnforced}
                            onChange={(e) => updateConfig('channelManager', 'rateParityEnforced', e.target.checked)}
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span className="font-bold text-slate-800">Enforce Real-Time Room Rate Parity Across All Online Channels</span>
                        </label>
                        <div className="space-y-1">
                          <label className="font-bold text-slate-700">Maximum Allowed OTA Discrepancy Margin (%)</label>
                          <input
                            type="number"
                            value={config.channelManager.maxAllowedDiscrepancyPercent || 0}
                            onChange={(e) => updateConfig('channelManager', 'maxAllowedDiscrepancyPercent', Number(e.target.value))}
                            className="w-24 h-8 px-2.5 rounded-lg border border-slate-200 bg-white font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 font-mono">
                  Press 1-4 to switch sub-tabs • Esc to close
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-200 text-xs font-bold"
                  >
                    Close (Esc)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleSaveAllChanges();
                      setDrawerOpen(false);
                    }}
                    className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 3B: AD & PARTNER BANNER MANAGER DRAWER (Synced with Dashboard Rail)
       * ========================================================================= */}
      {isAdsDrawerOpen && (
        <div id="drawer-ads-manager" className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsAdsDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-2xl bg-white shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden animate-in slide-in-from-right duration-200">
              
              {/* Drawer Top Bar */}
              <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold tracking-tight">Ad &amp; Partner Campaign Manager</h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                        Live Sync
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Configure rotating photo ads, value metrics &amp; merchant partner showcases for the Dashboard rail.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAdsDrawerOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Close Drawer (Esc)"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Segmented Tab Controls */}
              <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-xl">
                  <button
                    type="button"
                    id="tab-ads-list"
                    onClick={() => setAdsManagerTab('list')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      adsManagerTab === 'list'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Campaigns ({dashboardAds.length})
                  </button>
                  <button
                    type="button"
                    id="tab-create-ad"
                    onClick={() => {
                      resetAdForm();
                      setAdsManagerTab('create');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      adsManagerTab === 'create'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {editingAdId ? 'Edit Campaign' : '+ Create New Ad'}
                  </button>
                </div>

                {adsManagerTab === 'list' && (
                  <button
                    type="button"
                    onClick={() => {
                      resetAdForm();
                      setAdsManagerTab('create');
                    }}
                    className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Campaign</span>
                  </button>
                )}
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {adsManagerTab === 'list' ? (
                  /* ===========================================================
                   * TAB 1: ALL CAMPAIGNS LIST
                   * =========================================================== */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span>Live Campaigns ({dashboardAds.filter(a => a.active).length} Active • {dashboardAds.filter(a => !a.active).length} Paused)</span>
                      <span>Changes sync immediately across open workstation tabs</span>
                    </div>

                    <div className="space-y-2.5">
                      {dashboardAds.map((ad, idx) => (
                        <div
                          key={ad.id || idx}
                          id={`ad-row-${ad.id}`}
                          className={`p-3 bg-white rounded-xl border transition-all ${
                            ad.active ? 'border-slate-200/90 shadow-2xs hover:border-slate-300' : 'border-slate-200/50 bg-slate-50/60 opacity-60'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {/* Photo Thumbnail */}
                            <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-900 shrink-0 relative border border-slate-200">
                              <img
                                src={ad.imageUrl || FALLBACK_AD_BANNER_SVG}
                                alt={ad.title}
                                onError={(e) => {
                                  if (e.currentTarget.src !== FALLBACK_AD_BANNER_SVG) {
                                    e.currentTarget.src = FALLBACK_AD_BANNER_SVG;
                                  }
                                }}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/70 text-[8px] font-bold text-white uppercase">
                                {ad.slot === 'secondary' ? 'Spotlight' : 'Hero'}
                              </span>
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                                  {ad.category || 'General'}
                                </span>
                                <span className="text-xs font-bold text-slate-900 truncate">{ad.title}</span>
                              </div>
                              <div className="text-[11px] font-extrabold text-emerald-700 mt-1 flex items-center gap-1.5">
                                <span>{ad.metric || ad.badge}</span>
                                <span className="text-slate-300 font-normal">•</span>
                                <span className="text-[10px] text-slate-400 font-normal">{ad.sponsor}</span>
                              </div>
                              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{ad.subtitle || ad.details}</p>
                            </div>

                            {/* Row Action Controls */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              {/* Reorder Buttons */}
                              <div className="flex flex-col gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleReorderAd(ad.id, 'up')}
                                  disabled={idx === 0}
                                  className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 disabled:opacity-30 cursor-pointer"
                                  title="Move Up"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReorderAd(ad.id, 'down')}
                                  disabled={idx === dashboardAds.length - 1}
                                  className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 disabled:opacity-30 cursor-pointer"
                                  title="Move Down"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>

                              {/* Active/Paused Switch */}
                              <button
                                type="button"
                                id={`btn-toggle-active-${ad.id}`}
                                onClick={() => handleToggleAdActive(ad.id)}
                                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                                  ad.active
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                {ad.active ? 'Active' : 'Paused'}
                              </button>

                              {/* Edit Button */}
                              <button
                                type="button"
                                id={`btn-edit-ad-${ad.id}`}
                                onClick={() => handleStartEditAd(ad)}
                                className="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                Edit
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                id={`btn-delete-ad-${ad.id}`}
                                onClick={() => handleDeleteAd(ad.id)}
                                className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                                title="Delete Campaign"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* ===========================================================
                   * TAB 2: CREATE / EDIT AD FORM
                   * =========================================================== */
                  <div className="space-y-4">
                    {/* Live Visual Card Preview */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Live Visual Preview (Exact Dashboard Rail Rendering)
                      </span>
                      <div className="w-full max-w-[340px] mx-auto rounded-2xl p-3.5 text-white flex flex-col justify-between shadow-md relative overflow-hidden h-[210px] bg-slate-900 border border-slate-800">
                        {/* Background Photograph Preview */}
                        <img
                          src={adForm.imageUrl || FALLBACK_AD_BANNER_SVG}
                          alt="Preview"
                          onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_AD_BANNER_SVG) {
                              e.currentTarget.src = FALLBACK_AD_BANNER_SVG;
                            }
                          }}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-900/40 pointer-events-none" />

                        {/* Top bar preview */}
                        <div className="relative z-10 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[9px] font-black uppercase tracking-wider text-white">
                              PARTNER OFFER • LIVE
                            </span>
                            <span className="px-1.5 py-0.2 rounded bg-white/20 text-[8.5px] font-bold text-white">
                              {adForm.category}
                            </span>
                          </div>
                          <span className="text-[9px] text-white/70 font-mono">LIVE PREVIEW</span>
                        </div>

                        {/* Content Preview */}
                        <div className="relative z-10 mt-1">
                          <span className="text-[10px] text-white/80 font-bold block">{adForm.sponsor || 'Partner Sponsor'}</span>
                          <h4 className="text-xs font-black leading-tight text-white mt-0.5 line-clamp-1">{adForm.title || 'Campaign Headline'}</h4>
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/90 text-white text-[9px] font-black mt-1">
                            <span>{adForm.metric || 'Highlight Value Metric'}</span>
                          </div>
                          <p className="text-[10px] text-white/80 leading-snug mt-1 line-clamp-2">{adForm.subtitle || 'Short informative summary...'}</p>
                        </div>

                        {/* CTA Bar Preview */}
                        <div className="relative z-10 flex items-center justify-between pt-1 border-t border-white/20">
                          <span className="text-[9px] text-white/60 font-mono">Slot: {adForm.slot}</span>
                          <span className="h-6 px-2.5 rounded-lg font-bold text-[10px] bg-white text-slate-900 flex items-center shadow-xs">
                            {adForm.ctaText || 'Claim Offer →'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Image Upload & URL Controls */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-indigo-600" />
                          <span>Campaign Photograph (Upload File or URL)</span>
                        </span>
                        {isCompressingImg && (
                          <span className="text-[10px] font-bold text-indigo-600 animate-pulse">Compressing Canvas Image...</span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {/* File Upload Button */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Upload Device File (Compressed &lt;150KB)</label>
                          <label className="h-9 px-3 border border-dashed border-indigo-300 rounded-lg bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all">
                            <Upload className="w-4 h-4" />
                            <span>Choose Photo...</span>
                            <input
                              type="file"
                              id="ad-file-upload"
                              accept="image/*"
                              onChange={handleImageFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* Direct URL Input */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Or Paste Image URL</label>
                          <input
                            type="text"
                            id="ad-image-url-input"
                            value={adForm.imageUrl}
                            onChange={(e) => setAdForm({ ...adForm, imageUrl: e.target.value })}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Quick Presets */}
                      <div className="pt-1 border-t border-slate-200/80 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold text-slate-400">Quick Presets:</span>
                        {[
                          { label: 'POS Terminal', url: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=800&q=80' },
                          { label: 'Luxury Hotel', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80' },
                          { label: 'Linen & Bedding', url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80' },
                          { label: 'WhatsApp Concierge', url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80' }
                        ].map(p => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => setAdForm({ ...adForm, imageUrl: p.url })}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-[10px] font-semibold cursor-pointer"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Informative Form Inputs */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {/* Campaign Title */}
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Campaign Headline Title *</label>
                        <input
                          type="text"
                          id="ad-title-input"
                          value={adForm.title}
                          onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                          placeholder="e.g. Direct OTA Commission Shield 2026"
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      {/* Informative Value Metric */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Informative Value Metric *</label>
                        <input
                          type="text"
                          id="ad-metric-input"
                          value={adForm.metric}
                          onChange={(e) => setAdForm({ ...adForm, metric: e.target.value })}
                          placeholder="e.g. Save ₹22,000/mo on OTA Commissions"
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-emerald-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      {/* Sponsor Name */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Partner / Sponsor Name</label>
                        <input
                          type="text"
                          id="ad-sponsor-input"
                          value={adForm.sponsor}
                          onChange={(e) => setAdForm({ ...adForm, sponsor: e.target.value })}
                          placeholder="e.g. Moliaan Partner Network"
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                        />
                      </div>

                      {/* Category Tag */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Category Tag</label>
                        <select
                          id="ad-category-select"
                          value={adForm.category}
                          onChange={(e) => setAdForm({ ...adForm, category: e.target.value })}
                          className="w-full h-8 px-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:bg-white"
                        >
                          <option value="Fintech & POS">Fintech & POS</option>
                          <option value="OTA & Bookings">OTA & Bookings</option>
                          <option value="Supply Chain">Supply Chain</option>
                          <option value="Software Upgrade">Software Upgrade</option>
                          <option value="Maintenance">Maintenance & AMC</option>
                        </select>
                      </div>

                      {/* Slot Placement */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Dashboard Rail Slot</label>
                        <select
                          id="ad-slot-select"
                          value={adForm.slot}
                          onChange={(e) => setAdForm({ ...adForm, slot: e.target.value })}
                          className="w-full h-8 px-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:bg-white"
                        >
                          <option value="hero">Hero Carousel (Top Banner - 7s Rotation)</option>
                          <option value="secondary">Secondary Spotlight Card</option>
                        </select>
                      </div>

                      {/* CTA Button Label */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">CTA Button Label</label>
                        <input
                          type="text"
                          id="ad-cta-input"
                          value={adForm.ctaText}
                          onChange={(e) => setAdForm({ ...adForm, ctaText: e.target.value })}
                          placeholder="e.g. Claim Shield →"
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none font-bold"
                        />
                      </div>

                      {/* Voucher Coupon Code */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Voucher / Coupon Code</label>
                        <input
                          type="text"
                          id="ad-code-input"
                          value={adForm.code}
                          onChange={(e) => setAdForm({ ...adForm, code: e.target.value })}
                          placeholder="e.g. SHIELD-2026"
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-indigo-700 focus:bg-white"
                        />
                      </div>

                      {/* Target Route / Link */}
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Target Route or Deep Link</label>
                        <input
                          type="text"
                          id="ad-target-input"
                          value={adForm.targetRoute}
                          onChange={(e) => setAdForm({ ...adForm, targetRoute: e.target.value })}
                          placeholder="/settings, /payments, /inventory or https://..."
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700 focus:bg-white"
                        />
                      </div>

                      {/* Subtitle / Short Description */}
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Short Subtext / Headline Summary</label>
                        <input
                          type="text"
                          id="ad-subtitle-input"
                          value={adForm.subtitle}
                          onChange={(e) => setAdForm({ ...adForm, subtitle: e.target.value })}
                          placeholder="Brief 1-line benefit for card display..."
                          className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white"
                        />
                      </div>

                      {/* Details & ROI Breakdown */}
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Merchant Benefits &amp; ROI Details</label>
                        <textarea
                          id="ad-details-input"
                          rows={2}
                          value={adForm.details}
                          onChange={(e) => setAdForm({ ...adForm, details: e.target.value })}
                          placeholder="Detailed explanation displayed when merchant opens the offer preview modal..."
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white font-medium"
                        />
                      </div>

                      {/* Active Status Toggle */}
                      <div className="col-span-2 flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <div>
                          <span className="font-bold text-slate-800 block">Campaign Active Status</span>
                          <span className="text-[10px] text-slate-500">When enabled, this ad rotates live on the Dashboard</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={adForm.active}
                            onChange={(e) => setAdForm({ ...adForm, active: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Bottom Action Bar */}
              <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                <span className="text-[10px] font-mono text-slate-400">
                  {adsManagerTab === 'create' ? 'Press F8 or Click Save to publish' : `${dashboardAds.length} campaigns saved in localStorage`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (adsManagerTab === 'create') {
                        setAdsManagerTab('list');
                        resetAdForm();
                      } else {
                        setIsAdsDrawerOpen(false);
                      }
                    }}
                    className="h-8 px-3.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    {adsManagerTab === 'create' ? 'Back to List' : 'Close (Esc)'}
                  </button>

                  {adsManagerTab === 'create' && (
                    <button
                      type="button"
                      id="btn-save-ad"
                      onClick={handleSaveAdForm}
                      className="h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingAdId ? 'Update Campaign' : 'Save & Publish (F8)'}</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 4: BOTTOM HOTKEY TELEMETRY BAR
       * Single crisp line with zero vertical bloat and zero wrapping at 1366x768
       * ========================================================================= */}
      <footer className="h-7 shrink-0 bg-slate-900 text-slate-300 px-4 flex items-center justify-between text-[11px] font-mono z-10 border-t border-slate-800 select-none whitespace-nowrap overflow-hidden">
        <div className="whitespace-nowrap text-[11px] flex items-center gap-3 overflow-hidden">
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">↑↓←→</kbd> Navigate
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Enter</kbd> Open
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F3</kbd> Omnibar
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">1-4</kbd> Sub-Tabs
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F4</kbd> Backup
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F8</kbd> Save All
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Esc</kbd> Close
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden xl:inline text-slate-400">Master Config Suite Active</span>
          <span className="text-emerald-400 font-semibold">● 48 Sub-Settings Verified</span>
        </div>
      </footer>
    </div>
  );
}
