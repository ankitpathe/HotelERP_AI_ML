import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';
import { USER_ROLES } from '../../../Config/rbacConfig';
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
  Shield,
  ShieldCheck,
  ShieldAlert,
  Bell,
  SlidersHorizontal,
  Cpu,
  Lock,
  Unlock,
  Key,
  Check,
  X,
  ChevronRight,
  RotateCcw,
  Printer,
  Clock,
  Package,
  QrCode,
  Receipt,
  Calendar,
  Smartphone,
  Mail,
  Database,
  Globe,
  Webhook,
  Cable,
  UserCog,
  ArrowRight,
  Wifi,
  Tv,
  Coffee,
  CheckCircle2,
  HardDrive,
  RefreshCw,
  AlertCircle,
  UtensilsCrossed,
  MessageSquare,
  Moon,
  ToggleLeft,
  ToggleRight,
  Save,
  ArrowLeft,
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 12 CONFIGURATION QUADRANTS METADATA (3 Rows x 4 Columns = 12 Quadrants)
 * ========================================================================= */
export const SETTINGS_QUADRANTS = [
  // ROW 1: Operational Core
  {
    id: 0,
    key: 'hotelProperty',
    title: 'Hotel & Property Settings',
    desc: 'Property metadata, taxes, checkout & templates',
    icon: Building2,
    color: 'blue',
    role: 'GM',
    items: [
      { id: 'hotelInfo', name: 'Hotel Information', desc: 'Name, contact, address & star rating' },
      { id: 'currencyTax', name: 'Currency & Tax Settings', desc: 'Base GST %, cess & currency' },
      { id: 'printTemplates', name: 'Print Templates', desc: 'Folio header, KOT & logo watermark' },
      { id: 'businessHours', name: 'Business Hours & Check-in', desc: 'Check-in 14:00, check-out 11:00' },
    ],
  },
  {
    id: 1,
    key: 'roomSettings',
    title: 'Room Settings',
    desc: 'Room types, pricing rules, amenities & floor plan',
    icon: BedDouble,
    color: 'indigo',
    role: 'GM',
    items: [
      { id: 'roomTypes', name: 'Room Types & Categories', desc: 'Deluxe, Super Deluxe, Executive Suite' },
      { id: 'roomRates', name: 'Room Rates & Plans Suite', desc: 'Base rack rates, meal plans & add-ons' },
      { id: 'pricingRules', name: 'Pricing Rules & Tiers', desc: 'Dynamic surge, weekend markup' },
      { id: 'amenities', name: 'Amenities Catalog', desc: 'Wi-Fi, AC, Smart TV & Mini-bar' },
      { id: 'floorWing', name: 'Floor & Wing Mapping', desc: 'East Wing, West Wing & RFID locks' },
    ],
  },
  {
    id: 2,
    key: 'restaurantPOS',
    title: 'Restaurant & POS Settings',
    desc: 'Dining tables, kitchen KDS, menu & service charges',
    icon: Utensils,
    color: 'amber',
    role: 'GM',
    items: [
      { id: 'tableLayout', name: 'Table & Section Layout', desc: 'Main Hall, Terrace & AC Lounge' },
      { id: 'kitchenKDS', name: 'Kitchen Stations & KDS', desc: '3 KDS displays, target prep times' },
      { id: 'menuCategories', name: 'Menu Categories', desc: '8 active dining categories' },
      { id: 'taxesCharges', name: 'Taxes & Service Charges', desc: 'F&B GST 5%, 5% Service Charge' },
    ],
  },
  {
    id: 3,
    key: 'inventorySettings',
    title: 'Inventory Settings',
    desc: 'Unit measures, par levels, alerts & suppliers',
    icon: Boxes,
    color: 'emerald',
    role: 'GM',
    items: [
      { id: 'unitMeasures', name: 'Unit Measures', desc: 'Kg, Litres, Packets, Boxes, Pieces' },
      { id: 'parLevels', name: 'Par Levels & Stock Alerts', desc: 'Auto low-stock alerts, 20% par' },
      { id: 'suppliersVendors', name: 'Suppliers & Vendors', desc: 'Net 30 days terms, GRN mandatory' },
      { id: 'stockCategories', name: 'Stock Categories', desc: '6 store departments mapped' },
    ],
  },

  // ROW 2: Operations & Guest Services
  {
    id: 4,
    key: 'paymentBilling',
    title: 'Payment & Billing Settings',
    desc: 'Gateways, GSTIN invoicing, payment modes & folios',
    icon: CreditCard,
    color: 'purple',
    role: 'GM',
    items: [
      { id: 'paymentGateways', name: 'Payment Gateways', desc: 'Razorpay, Paytm Dynamic QR' },
      { id: 'taxInvoicing', name: 'Tax Invoicing & GSTIN', desc: 'Prefix ABCG/26-27/, SAC codes' },
      { id: 'paymentModes', name: 'Payment Modes', desc: 'Cash, UPI, Credit Card, Direct Bill' },
      { id: 'folioRules', name: 'Folio & Billing Rules', desc: 'Auto round-off, split folios, 50% adv' },
    ],
  },
  {
    id: 5,
    key: 'guestReservation',
    title: 'Guest & Reservation Settings',
    desc: 'ID verification, cancellation, loyalty & channels',
    icon: Users,
    color: 'cyan',
    role: 'GM',
    items: [
      { id: 'idProof', name: 'ID Proof Verification', desc: 'Aadhaar, Passport, webcam photo' },
      { id: 'cancellation', name: 'Cancellation Policies', desc: '24 hr free cancel, 50% fee' },
      { id: 'loyaltyVIP', name: 'Guest Loyalty & VIP', desc: 'Moliaan Club rewards, tier perks' },
      { id: 'bookingChannels', name: 'Booking Channels & OTA', desc: 'Instant 2-way sync, 5% walk-in' },
    ],
  },
  {
    id: 6,
    key: 'housekeepingSettings',
    title: 'Housekeeping Settings',
    desc: 'Cleaning checklists, shift hours, timers & linen',
    icon: Sparkles,
    color: 'teal',
    role: 'GM',
    items: [
      { id: 'cleaningChecklist', name: 'Cleaning Checklist', desc: '18-step deep clean, inspection' },
      { id: 'shiftAllocation', name: 'Attendant Shift Allocation', desc: 'Morning, evening & night rosters' },
      { id: 'turnaroundTimers', name: 'Turnaround Timers', desc: 'Standard 25m, Suite 45m' },
      { id: 'linenSupplies', name: 'Linen & HK Supplies', desc: 'Towel par, 2-day linen change' },
    ],
  },
  {
    id: 7,
    key: 'maintenanceSettings',
    title: 'Maintenance Settings',
    desc: 'Defect categories, AMC vendors, preventive schedules',
    icon: Wrench,
    color: 'orange',
    role: 'GM',
    items: [
      { id: 'defectCategories', name: 'Defect Categories', desc: 'Plumbing, AC, electrical & carpentry' },
      { id: 'assetAMC', name: 'Asset AMC Registry', desc: 'Otis Lifts, Cummins 125kVA, RO' },
      { id: 'preventiveSchedules', name: 'Preventive Schedules', desc: 'AC 30d wash, tank 90d clean' },
      { id: 'technicianTeams', name: 'Technician Teams', desc: '4 staff techs, auto SMS alerts' },
    ],
  },

  // ROW 3: Security, Platform & Enterprise Administration
  {
    id: 8,
    key: 'staffSecurity',
    title: 'Staff & Security Settings',
    desc: 'Role permissions, session timeout, 2FA & audit logs',
    icon: ShieldAlert,
    color: 'rose',
    role: 'Admin',
    items: [
      { id: 'roleAccess', name: 'Role Access Matrix', desc: 'Dept isolation, dual-approval voids' },
      { id: 'sessionTimeout', name: 'Session Timeout & PIN', desc: '15m auto logout, 4-digit PIN' },
      { id: 'twoFactorAuth', name: 'Two-Factor Authentication', desc: 'Mandatory admin 2FA, OTP' },
      { id: 'auditLogs', name: 'Audit Logs & Activity', desc: 'Track voids, rate overrides, 365d' },
    ],
  },
  {
    id: 9,
    key: 'notificationSettings',
    title: 'Notification Settings',
    desc: 'WhatsApp gateway, SMTP email, push alarms & alerts',
    icon: Bell,
    color: 'sky',
    role: 'GM',
    items: [
      { id: 'smsWhatsApp', name: 'SMS & WhatsApp Gateway', desc: 'Gupshup API, arrival key & bill' },
      { id: 'emailSMTP', name: 'Email SMTP Alerts', desc: 'SendGrid host, daily audit report' },
      { id: 'pushAlerts', name: 'Push Notifications', desc: 'Chime on new booking, sound alarms' },
      { id: 'staffTriggers', name: 'Staff Alert Triggers', desc: 'Guest waiting > 10m, dirty > 90m' },
    ],
  },
  {
    id: 10,
    key: 'systemPreferences',
    title: 'System Preferences',
    desc: 'Cloud database backup, language, timezone & health',
    icon: SlidersHorizontal,
    color: 'slate',
    role: 'Admin',
    items: [
      { id: 'dbBackup', name: 'Database Backup & Restore', desc: 'Daily AWS S3 03:00 AM backup' },
      { id: 'langDateFormat', name: 'Language & Date Format', desc: 'English, DD/MM/YYYY, 12h' },
      { id: 'timezoneCurrency', name: 'Timezone & Currency', desc: 'Asia/Kolkata +5:30, ₹ INR' },
      { id: 'debugHealth', name: 'Debug & System Health', desc: 'Enterprise v2.6.4, 99.98% uptime' },
    ],
  },
  {
    id: 11,
    key: 'integrationAPI',
    title: 'Integration & API',
    desc: 'Channel manager, door locks, webhooks & printers',
    icon: Cpu,
    color: 'violet',
    role: 'Admin',
    items: [
      { id: 'channelManager', name: 'Channel Manager API', desc: 'Staah Max 2-way real-time push' },
      { id: 'doorLockSystem', name: 'Door Lock Keycard System', desc: 'Orbita RFID COM3 serial integration' },
      { id: 'webhooks', name: 'Webhooks & Zapier', desc: 'Realtime PMS events, HMAC key' },
      { id: 'posHardware', name: 'POS Hardware & Printers', desc: 'ESC/POS 192.168.1.200 printer' },
    ],
  },
];

/* =========================================================================
 * ALL MOLIAANSELECT DROPDOWN OPTIONS (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const CURRENCY_OPTIONS = [
  { value: 'INR', label: 'INR (₹ - Indian Rupee)' },
  { value: 'USD', label: 'USD ($ - US Dollar)' },
  { value: 'EUR', label: 'EUR (€ - Euro)' },
  { value: 'GBP', label: 'GBP (£ - British Pound)' },
  { value: 'AED', label: 'AED (د.إ - UAE Dirham)' },
  { value: 'SGD', label: 'SGD (S$ - Singapore Dollar)' },
];

const ROOM_GST_OPTIONS = [
  { value: '0%', label: '0% (Exempt Tariffs)' },
  { value: '5%', label: '5% Standard Small Hotel GST' },
  { value: '12%', label: '12% Standard Room GST (Tariff ₹1,000 - ₹7,500)' },
  { value: '18%', label: '18% Luxury Room GST (Tariff > ₹7,500)' },
  { value: '28%', label: '28% Ultra Luxury GST' },
];

const RESTAURANT_GST_OPTIONS = [
  { value: '0%', label: '0% (Exempt Non-AC Items)' },
  { value: '5%', label: '5% Standard Restaurant GST (No ITC)' },
  { value: '12%', label: '12% Dining & Banquet GST' },
  { value: '18%', label: '18% Liquor / Banquet AC GST' },
];

const SERVICE_CHARGE_OPTIONS = [
  { value: '0%', label: '0% (No Service Charge)' },
  { value: '5%', label: '5% Standard Hospitality Service Charge' },
  { value: '7%', label: '7% Operational Charge' },
  { value: '10%', label: '10% Luxury Service Charge' },
];

const ROOM_TYPE_OPTIONS = [
  { value: 'Deluxe Room', label: 'Deluxe Room (Executive Double)' },
  { value: 'Super Deluxe', label: 'Super Deluxe Room (King Bed)' },
  { value: 'Executive Suite', label: 'Executive Suite (Living + Bed)' },
  { value: 'Family Suite', label: 'Family Suite (2 Queen Beds)' },
  { value: 'Presidential Suite', label: 'Presidential Suite (Royal Panorama)' },
];

const KEYCARD_SYSTEM_OPTIONS = [
  { value: 'RFID Mifare 1K', label: 'RFID Mifare 1K (Contactless High Security)' },
  { value: 'Magnetic Stripe ISO', label: 'Magnetic Stripe ISO 7811' },
  { value: 'Bluetooth Smart BLE', label: 'Mobile Bluetooth Key (BLE Guest App)' },
];

const PAYMENT_GATEWAY_OPTIONS = [
  { value: 'Razorpay Payment Gateway', label: 'Razorpay Payment Gateway (Instant UPI + Cards)' },
  { value: 'Paytm Business Gateway', label: 'Paytm Business Gateway (Soundbox Integrated)' },
  { value: 'PhonePe PG', label: 'PhonePe Enterprise Payment Gateway' },
  { value: 'Stripe Global Gateway', label: 'Stripe Global Gateway (International Cards)' },
  { value: 'PineLabs EDC Terminal', label: 'PineLabs Android Cloud POS Terminal' },
];

const UPI_QR_OPTIONS = [
  { value: 'Paytm Soundbox + Dynamic Screen QR', label: 'Paytm Soundbox + Dynamic Screen QR' },
  { value: 'PhonePe Smart POS Dynamic QR', label: 'PhonePe Smart POS Dynamic QR' },
  { value: 'Razorpay Smart Screen QR', label: 'Razorpay Smart Screen QR' },
  { value: 'Static Merchant QR Display', label: 'Static Merchant UPI QR Display' },
];

const PAYMENT_TERMS_OPTIONS = [
  { value: 'Immediate Upon Delivery', label: 'Immediate Upon Delivery (COD)' },
  { value: 'Net 15 Days', label: 'Net 15 Days' },
  { value: 'Net 30 Days', label: 'Net 30 Days (Standard)' },
  { value: 'Net 45 Days', label: 'Net 45 Days' },
  { value: 'Net 60 Days', label: 'Net 60 Days' },
];

const DEFECT_PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low (Scheduled Maintenance - 24h SLA)' },
  { value: 'Medium', label: 'Medium (Standard Operations - 4h SLA)' },
  { value: 'High', label: 'High (Guest Occupied Room - 1h SLA)' },
  { value: 'Urgent', label: 'Urgent (HVAC / Elevator Down - Immediate)' },
];

const BACKUP_FREQ_OPTIONS = [
  { value: 'Daily at 03:00 AM IST', label: 'Daily at 03:00 AM IST (Automated Night Snapshot)' },
  { value: 'Every 12 Hours', label: 'Every 12 Hours (Twice Daily)' },
  { value: 'Weekly on Sunday Night', label: 'Weekly on Sunday Night' },
  { value: 'Real-time Continuous Sync', label: 'Real-time Continuous WAL Streaming' },
];

const DATE_FORMAT_OPTIONS = [
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (e.g. 24/10/2026 - Indian Standard)' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (e.g. 10/24/2026 - US Standard)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO 8601 Database Format)' },
];

const TIME_FORMAT_OPTIONS = [
  { value: '12-Hour (04:30 PM)', label: '12-Hour Clock with AM/PM (04:30 PM)' },
  { value: '24-Hour (16:30)', label: '24-Hour Military Clock (16:30)' },
];

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata (IST +05:30)', label: 'Asia/Kolkata (IST +05:30 - Indian Standard Time)' },
  { value: 'Asia/Dubai (GST +04:00)', label: 'Asia/Dubai (GST +04:00 - Gulf Standard Time)' },
  { value: 'UTC (+00:00)', label: 'UTC (+00:00 - Universal Coordinated Time)' },
  { value: 'America/New_York (EST -05:00)', label: 'America/New_York (EST -05:00 - Eastern Time)' },
];

const THERMAL_PRINTER_WIDTHS = [
  { value: '80mm', label: '80mm (Standard POS Thermal Width - 3.15 inch)' },
  { value: '58mm', label: '58mm (Compact Portable Thermal Width - 2.28 inch)' },
];

const CHANNEL_MANAGER_OPTIONS = [
  { value: 'Staah Max Channel Manager', label: 'Staah Max 2-Way Channel Engine (Real-time)' },
  { value: 'SiteMinder Channel Engine', label: 'SiteMinder Central Channel Switch' },
  { value: 'RateGain Dhisco Switch', label: 'RateGain Dhisco Global Distribution' },
  { value: 'eZee Centrix 2-Way', label: 'eZee Centrix 2-Way PMS Engine' },
];

const DOOR_LOCK_PROTOCOLS = [
  { value: 'Orbita RFID Lock SDK v4.2', label: 'Orbita RFID Lock SDK v4.2 (COM / Network)' },
  { value: 'VingCard VisionLine Protocol', label: 'VingCard VisionLine Protocol (ASSA ABLOY)' },
  { value: 'Salto Space Wireless System', label: 'Salto Space Wireless Virtual Network' },
  { value: 'Dormakaba Saflok Protocol', label: 'Dormakaba Saflok Messenger LENS' },
];

const ROLE_DEFAULT_OPTIONS = [
  { value: 'Front Office', label: 'Front Office / Receptionist Executive' },
  { value: 'Restaurant POS', label: 'Restaurant POS & Captain' },
  { value: 'Housekeeping Supervisor', label: 'Housekeeping Supervisor' },
  { value: 'Accounts & Finance', label: 'Accounts & Finance Controller' },
  { value: 'Kitchen Chef', label: 'Kitchen Master & KDS Chef' },
  { value: 'Maintenance Engineer', label: 'Maintenance & Facility Engineer' },
];

const KOT_PRINTER_OPTIONS = [
  { value: 'Kitchen Main Line (192.168.1.201)', label: 'Kitchen Main Hot Line (192.168.1.201)' },
  { value: 'Tandoor / Grill (192.168.1.202)', label: 'Tandoor / Grill Section (192.168.1.202)' },
  { value: 'Bar Station (192.168.1.203)', label: 'Bar & Beverage Dispense (192.168.1.203)' },
  { value: 'Bakery & Dessert (192.168.1.204)', label: 'Bakery & Cold Desserts (192.168.1.204)' },
];

const LINEN_FREQUENCY_OPTIONS = [
  { value: 'Daily', label: 'Daily (Ultra Luxury Guest Service)' },
  { value: 'Every 2 Days (Daily on Request)', label: 'Every 2 Days (Daily on Request - Recommended)' },
  { value: 'Every 3 Days', label: 'Every 3 Days (Eco Green Conservation)' },
  { value: 'On Guest Checkout Only', label: 'On Guest Checkout Only' },
];

const AC_FILTER_CLEAN_OPTIONS = [
  { value: 'Every 15 Days', label: 'Every 15 Days (High Dust Traffic)' },
  { value: 'Every 30 Days', label: 'Every 30 Days (Standard Recommended)' },
  { value: 'Every 60 Days', label: 'Every 60 Days' },
  { value: 'Quarterly', label: 'Quarterly (Low Occupancy Seasons)' },
];

const OVERHEAD_TANK_OPTIONS = [
  { value: 'Every 30 Days', label: 'Every 30 Days' },
  { value: 'Every 90 Days', label: 'Every 90 Days (Quarterly Deep Clean)' },
  { value: 'Every 180 Days', label: 'Every 180 Days (Semi-Annual)' },
  { value: 'Annually', label: 'Annually' },
];

const TWO_FA_METHODS_OPTIONS = [
  { value: 'Google Authenticator / Authy', label: 'Authenticator App (Google / Authy TOTP)' },
  { value: 'SMS OTP Direct', label: 'SMS OTP via Mobile Gateway' },
  { value: 'Hardware Security Key (FIDO2)', label: 'Hardware FIDO2 Security Key (YubiKey)' },
];

const AUDIT_RETENTION_OPTIONS = [
  { value: '90 Days', label: '90 Days (Standard Quarterly)' },
  { value: '180 Days', label: '180 Days (Half-Yearly)' },
  { value: '365 Days', label: '365 Days (1 Full Financial Year)' },
  { value: '730 Days', label: '730 Days (2 Financial Years Compliance)' },
  { value: 'Permanent Archive', label: 'Permanent Immutable Cloud Archive' },
];

const THEME_APPEARANCE_OPTIONS = [
  { value: 'Light Luxe Slate', label: 'Light Luxe Slate (Enterprise Daylight)' },
  { value: 'Dark OLED Executive', label: 'Dark OLED Executive (Night Audit)' },
  { value: 'System Synchronized', label: 'System Synchronized (Follow OS Theme)' },
];

const WHATSAPP_PROVIDER_OPTIONS = [
  { value: 'Gupshup Enterprise API', label: 'Gupshup Enterprise Official Business API' },
  { value: 'Twilio WhatsApp Business', label: 'Twilio Global WhatsApp API' },
  { value: 'Wati Enterprise Gateway', label: 'Wati Enterprise Direct Gateway' },
  { value: 'Meta Cloud API Direct', label: 'Meta WhatsApp Cloud Direct Graph API' },
];

const CASH_DRAWER_PROTOCOLS = [
  { value: 'ESC/POS Standard (Pin 2)', label: 'ESC/POS Standard (RJ11 Pin 2 Kick)' },
  { value: 'Star Micronics Standard', label: 'Star Micronics Peripheral Drive' },
  { value: 'Epson Direct Kick-Out', label: 'Epson Native Dual Solenoid Drive' },
];

const SCANNER_MODES = [
  { value: 'USB HID Keyboard Emulation', label: 'USB HID Keyboard Emulation (Standard)' },
  { value: 'Virtual Serial COM Port', label: 'Virtual Serial COM Port (CDC Emulation)' },
  { value: 'Bluetooth BLE Direct', label: 'Bluetooth Low Energy (BLE Direct Pair)' },
];

const CANCELLATION_WINDOW_OPTIONS = [
  { value: 12, label: '12 Hours Before Check-in' },
  { value: 24, label: '24 Hours Before Check-in (Standard)' },
  { value: 48, label: '48 Hours Before Check-in' },
  { value: 72, label: '72 Hours Before Check-in (Strict Peak Policy)' },
];

const ADVANCE_HORIZON_OPTIONS = [
  { value: 90, label: '90 Days in Advance' },
  { value: 180, label: '180 Days in Advance (6 Months)' },
  { value: 365, label: '365 Days in Advance (1 Year)' },
];

const MIN_ADVANCE_DEPOSIT_OPTIONS = [
  { value: '30%', label: '30% of Total Estimated Stay' },
  { value: '50%', label: '50% of Total Estimated Stay (Standard)' },
  { value: '100%', label: '100% Full Advance Prepayment Required' },
];

const KOT_COPIES_OPTIONS = [
  { value: '1 Copy', label: '1 Copy (Kitchen Only)' },
  { value: '2 Copies', label: '2 Copies (Kitchen + Captain)' },
  { value: '3 Copies', label: '3 Copies (Kitchen + Captain + Audit Cashier)' },
];

const FIRST_DAY_OF_WEEK_OPTIONS = [
  { value: 'Monday', label: 'Monday (Standard Business Week)' },
  { value: 'Sunday', label: 'Sunday' },
];

/* =========================================================================
 * INITIAL CONFIGURATION ENGINE STATE (Persisted in localStorage)
 * ========================================================================= */
const INITIAL_CONFIG_STATE = {
  // Master Top-Level Operational Fields
  hotelName: 'ABC Grand Hotel',
  address: 'Station Road, Opposite Collectorate Square, Chhindwara, MP',
  phone: '+91 7162 245890',
  email: 'info@abcgrandhotel.com',
  gstin: '23AAACA1234D1Z8',
  currency: 'INR',
  taxRate: '12%',
  checkInTime: '14:00',
  checkOutTime: '11:00',
  baseTariff: 2800,
  maxOccupancy: 3,
  autoCleanStatus: true,
  defaultKOTPrinter: 'Kitchen Main Line (192.168.1.201)',
  serviceChargePercent: '5%',
  autoPrintKOT: true,
  lowStockAlertThreshold: '20%',
  autoPOThreshold: 50,
  enableUPI: true,
  enableCash: true,
  enableCard: true,
  invoicePrefix: 'ABCG/26-27/',
  requireIDProofOnCheckin: true,
  allowGuestCancellation: true,
  autoAssignRoomsOnCheckout: true,
  turnDownServiceReminder: true,
  preventiveMaintenanceSchedule: true,
  autoDispatchCriticalTickets: true,
  sessionTimeoutMinutes: 15,
  enforce2FA: true,
  smsAlerts: true,
  emailAlerts: true,
  whatsappInvoices: true,
  dateFormat: 'DD/MM/YYYY',
  themeAppearance: 'Light Luxe Slate',
  channelManagerSync: true,
  paymentGatewayKey: 'rzp_live_k7h298bdf78103',

  // 1. Hotel & Property Settings
  hotelProperty: {
    hotelInfo: {
      propertyName: 'ABC Grand Hotel',
      brandCode: 'ABCG-01',
      starRating: '4-Star Luxury',
      contactPhone: '+91 7162 245890',
      officialEmail: 'info@abcgrandhotel.com',
      address: 'Station Road, Opposite Collectorate Square, Chhindwara, MP',
      pinCode: '480001',
      website: 'www.abcgrandhotel.com',
    },
    currencyTax: {
      currency: 'INR',
      roomGSTRate: '12%',
      restaurantGSTRate: '5%',
      serviceChargeRate: '5%',
      luxuryCess: '0%',
      taxInclusivePricing: false,
    },
    printTemplates: {
      invoiceHeaderNote: 'Thank you for choosing ABC Grand Hotel. We hope to welcome you again soon!',
      invoiceFooterTerms: 'Standard checkout 11:00 AM. Government taxes and service charges as applicable.',
      showGSTINOnBills: true,
      autoPrintKOTCopies: '2 Copies',
      printLogoOnInvoice: true,
      thermalPrinterWidth: '80mm',
      autoPrintKOT: true,
    },
    businessHours: {
      standardCheckIn: '14:00',
      standardCheckOut: '11:00',
      gracePeriodMins: 30,
      earlyCheckInSurchargeRate: '25%',
      nightAuditAutomatedTime: '03:00 AM',
      autoCloseDayAtNightAudit: true,
    },
  },

  // 2. Room Settings
  roomSettings: {
    roomTypes: {
      defaultRoomType: 'Deluxe Room',
      baseAdultOccupancy: 2,
      maxExtraAdults: 1,
      maxExtraChildren: 1,
      baseTariff: 2800,
      extraBedCharge: 800,
    },
    pricingRules: {
      weekendMarkupRate: '15%',
      seasonalPeakMarkupRate: '25%',
      corporateDiscountRate: '10%',
      allowFrontDeskSpotDiscount: true,
      maxSpotDiscountLimit: '15%',
      dynamicSurgePricing: true,
    },
    amenities: {
      freeWiFi: true,
      splitAC: true,
      smartTV: true,
      miniFridge: true,
      luxuryToiletries: true,
      teaCoffeeMaker: true,
      jacuzziBath: false,
      roomBalcony: true,
      ironBoard: true,
      electronicSafe: true,
    },
    floorWing: {
      activeWings: 'East Wing, West Wing, Garden Pavilion',
      totalFloors: 4,
      keycardEncoderSystem: 'RFID Mifare 1K',
      autoAssignCleanRoomsFirst: true,
      autoAssignRoomsOnCheckout: true,
    },
  },

  // 3. Restaurant & POS Settings
  restaurantPOS: {
    tableLayout: {
      diningSections: 'Main Hall, Poolside Terrace, AC Private Lounge',
      totalDiningTables: 24,
      allowTableMerging: true,
      tableHoldMins: 15,
      defaultGuestCoverCount: 4,
      requireCoverCount: true,
    },
    kitchenKDS: {
      activeKDSStations: 3,
      autoBumpOnDispatch: true,
      targetPrepTimeMins: 18,
      soundAlertOnNewKOT: true,
      defaultKOTPrinter: 'Kitchen Main Line (192.168.1.201)',
      autoPrintKOT: true,
    },
    menuCategories: {
      activeCategories: 'Starters, North Indian, South Indian, Chinese, Tandoori, Breads, Desserts, Beverages',
      autoHideOutOfStock: true,
      displayDietaryIcons: true,
      allowChefComplimentary: true,
      splitBarKOT: true,
    },
    taxesCharges: {
      applyRestaurantGST: true,
      applyServiceCharge: true,
      serviceChargePercent: '5%',
      allowWaivingServiceCharge: true,
      autoPrintOnSettlement: true,
    },
  },

  // 4. Inventory Settings
  inventorySettings: {
    unitMeasures: {
      primaryUnits: 'Kilograms (Kg), Litres (Ltr), Packets (Pkt), Boxes (Box), Pieces (Pcs)',
      allowFractionQuantities: true,
      strictBatchTracking: true,
      autoComputeYield: true,
    },
    parLevels: {
      enableLowStockAlerts: true,
      lowStockAlertThreshold: '20%',
      criticalStockThreshold: '10%',
      safetyBufferDays: 7,
      autoPOThreshold: 50,
      emailAlertStoreManager: true,
    },
    suppliersVendors: {
      defaultPaymentTerms: 'Net 30 Days',
      requireGRNBeforeBilling: true,
      requireDualApprovalAbove25k: true,
      enableVendorSLATracking: true,
    },
    stockCategories: {
      storeDepartments: 'Dry Provisions, Dairy & Fresh, Housekeeping Linens, Guest Toiletries, Engineering Spares, Bar & Beverages',
      enableCategoryCostCenter: true,
      autoExpenseConsumables: true,
    },
  },

  // 5. Payment & Billing Settings
  paymentBilling: {
    paymentGateways: {
      primaryGateway: 'Razorpay Payment Gateway',
      paymentGatewayKey: 'rzp_live_k7h298bdf78103',
      upiDynamicQRMode: 'Paytm Soundbox + Dynamic Screen QR',
      enableCreditCardSurcharge: false,
      testSandboxMode: false,
    },
    taxInvoicing: {
      invoicePrefix: 'ABCG/26-27/',
      startingInvoiceNumber: 1001,
      hotelGSTIN: '23AAACA1234D1Z8',
      sacCodeAccommodation: '996311',
      sacCodeRestaurant: '996331',
      eInvoiceEnabled: true,
    },
    paymentModes: {
      enableCash: true,
      enableUPI: true,
      enableCard: true,
      allowCash: true,
      allowUPI: true,
      allowCorporateBilling: true,
      allowBankTransferCheque: true,
      maxCashLimitWithoutPAN: 199999,
    },
    folioRules: {
      autoRoundOffPaise: true,
      enableSplitFolio: true,
      mandatoryAdvanceDepositCheckIn: true,
      minAdvanceDepositRate: '50%',
      autoCloseZeroBalanceFolios: true,
    },
  },

  // 6. Guest & Reservation Settings
  guestReservation: {
    idProof: {
      mandatoryGovtIDAtCheckIn: true,
      requireIDProofOnCheckin: true,
      allowedIDTypes: 'Aadhaar Card, Passport, Driving License, Voter ID',
      captureIDPhotoWebcam: true,
      requireForeignGuestFormC: true,
      enableDigitalGuestSignature: true,
    },
    cancellation: {
      freeCancellationWindowHours: 24,
      allowGuestCancellation: true,
      standardCancellationCharge: '50%',
      nonRefundableRatePlanEnabled: true,
      autoRefundToOriginalSource: true,
    },
    loyaltyVIP: {
      enableMoliaanClubRewards: true,
      pointsPer100Spent: 10,
      silverTierThreshold: 25000,
      goldTierThreshold: 75000,
      complimentaryBreakfastForVIP: true,
      vipFreeRoomUpgrade: true,
    },
    bookingChannels: {
      channelSyncMode: 'Instant 2-Way Push',
      directWalkInDiscountRate: '5%',
      enableOTAChannels: true,
      maxAdvanceBookingDays: 180,
      autoConfirmDirectBookings: true,
    },
  },

  // 7. Housekeeping Settings
  housekeepingSettings: {
    cleaningChecklist: {
      departureDeepCleanSteps: 18,
      stayoverExpressCleanSteps: 8,
      autoCleanStatus: true,
      mandatorySupervisorInspection: true,
      requireRoomPhotoUpload: false,
    },
    shiftAllocation: {
      morningShiftHours: '07:00 AM - 03:30 PM',
      eveningShiftHours: '03:00 PM - 11:30 PM',
      nightShiftHours: '11:00 PM - 07:30 AM',
      maxRoomsPerAttendant: 14,
      autoDistributeDirtyRooms: true,
    },
    turnaroundTimers: {
      standardRoomCleanMins: 25,
      suiteRoomCleanMins: 45,
      supervisorAlertOverdueMins: 35,
      rushCleanTimerMins: 15,
      turnDownServiceReminder: true,
    },
    linenSupplies: {
      linenChangeFrequency: 'Every 2 Days (Daily on Request)',
      bathTowelParPerGuest: 2,
      handTowelParPerGuest: 1,
      floorMatParPerBath: 1,
      autoDeductLinenPar: true,
    },
  },

  // 8. Maintenance Settings
  maintenanceSettings: {
    defectCategories: {
      activeClassifications: 'Plumbing, Electrical, HVAC Air Conditioning, Carpentry, Masonry, Electronics, Painting',
      defaultPriorityLevel: 'Medium',
      autoAssignDepartment: true,
      allowGuestReportViaQR: true,
    },
    assetAMC: {
      elevatorAMCVendor: 'Otis Elevators India Ltd.',
      generatorAMCVendor: 'Cummins India Silent 125 kVA',
      commercialROVendor: 'Kent Commercial RO Plant',
      hvacMaintenanceVendor: 'Daikin VRV Technical Services',
      fireSafetyAuditDueDate: '15 Nov 2026',
    },
    preventiveSchedules: {
      acFilterWashFrequency: 'Every 30 Days',
      overheadTankCleanFrequency: 'Every 90 Days',
      generatorLoadTestFrequency: 'Weekly on Monday',
      pestControlFrequency: 'Fortnightly',
      preventiveMaintenanceSchedule: true,
    },
    technicianTeams: {
      internalTechniciansCount: 4,
      maxSLAResolutionHours: 4,
      allowFrontDeskDirectTickets: true,
      autoSMSTechnicianHighPriority: true,
      autoDispatchCriticalTickets: true,
    },
  },

  // 9. Staff & Security Settings [Admin Only]
  staffSecurity: {
    roleAccess: {
      defaultRoleForNewStaff: 'Front Office',
      strictDepartmentIsolation: true,
      dualApprovalForBillingVoids: true,
      masterPasswordOverrideForGM: true,
      allowStaffSelfPasswordReset: false,
    },
    sessionTimeout: {
      autoLogoutInactivityMins: 15,
      sessionTimeoutMinutes: 15,
      mandatoryPOS4DigitPIN: true,
      maxFailedAttemptsBeforeLockout: 5,
      lockoutDurationMins: 30,
    },
    twoFactorAuth: {
      mandatory2FAForAdmins: true,
      enforce2FA: true,
      allowed2FAMethods: 'Google Authenticator / Authy',
      rememberTrustedDeviceDays: 14,
      enforce2FAOnOwnerRole: true,
    },
    auditLogs: {
      logAllInvoiceModifications: true,
      logRoomRateOverrides: true,
      logCashDrawerOpens: true,
      auditLogRetentionDays: '365 Days',
    },
  },

  // 10. Notification Settings
  notificationSettings: {
    smsWhatsApp: {
      whatsAppProvider: 'Gupshup Enterprise API',
      smsAlerts: true,
      whatsappInvoices: true,
      sendWhatsAppBookingConfirm: true,
      sendCheckInDigitalWelcome: true,
      sendDigitalBillPDFOnCheckout: true,
    },
    emailSMTP: {
      smtpHost: 'smtp.sendgrid.net',
      smtpPort: '587 (TLS)',
      senderEmail: 'noreply@moliaanhotel.com',
      emailAlerts: true,
      sendDailyNightAuditReport: true,
      dailySalesReportRecipients: 'gm@abcgrand.com, accounts@abcgrand.com',
    },
    pushAlerts: {
      enableBrowserPushNotifications: true,
      soundChimeNewOnlineBooking: true,
      soundBuzzerHighPriorityMaintenance: true,
      highOccupancyAlertThreshold: '85%',
    },
    staffTriggers: {
      alertGuestWaitingOver10Mins: true,
      alertHKSupervisorRoomDirtyOver90Mins: true,
      alertGMDailySalesAbove1Lakh: true,
      vipArrivalPagingAlert: true,
    },
  },

  // 11. System Preferences [Admin Only]
  systemPreferences: {
    dbBackup: {
      automatedCloudBackup: true,
      autoBackupToS3: true,
      backupFrequency: 'Daily at 03:00 AM IST',
      cloudTarget: 'AWS S3 Mumbai (ap-south-1)',
      retainedBackupDays: '30 Days',
      lastBackupTimestamp: 'Today, 03:00 AM (Verified)',
    },
    langDateFormat: {
      primaryLanguage: 'English (India)',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12-Hour (04:30 PM)',
      firstDayOfWeek: 'Monday',
      themeAppearance: 'Light Luxe Slate',
    },
    timezoneCurrency: {
      systemTimezone: 'Asia/Kolkata (IST +05:30)',
      currencySymbol: '₹',
      currencyDecimals: '2 Decimals',
      numberFormatStyle: 'Indian Lakhs / Crores (1,00,000)',
    },
    debugHealth: {
      systemEnvironment: 'Production Enterprise v2.6.4',
      serverUptimeStatus: 'Healthy (Uptime: 99.98%)',
      memoryAllocation: '342 MB / 2048 MB',
      enableVerboseAPILogs: false,
    },
  },

  // 12. Integration & API [Admin Only]
  integrationAPI: {
    channelManager: {
      channelManagerEngine: 'Staah Max Channel Manager',
      channelManagerSync: true,
      twoWayRealtimeSync: true,
      syncAvailabilityInstantly: true,
      lastSyncStatus: '2 Minutes Ago (Success 200 OK)',
      apiKeyChannelManager: 'staah_api_live_9921_secret',
    },
    doorLockSystem: {
      keycardEncoderProtocol: 'Orbita RFID Lock SDK v4.2',
      comPortSetting: 'COM3 (9600 Baud)',
      encoderMachineIP: '192.168.1.180',
      hotelLockBuildingCode: 'ABCG-BLD-01',
      autoIssueKeycardsCheckIn: true,
    },
    webhooks: {
      outgoingWebhooksEnabled: true,
      endpointURL: 'https://api.moliaanhotel.com/v1/webhooks/pms-events',
      subscribedEvents: 'Reservation Created, Checked-In, Check-Out, Folio Settled',
      hmacSecretKey: 'whsec_9a8f7c6e5d4b3a210fedcba',
      retryFailedWebhookCount: '3 Retries',
    },
    posHardware: {
      thermalReceiptPrinterIP: '192.168.1.200',
      defaultKOTPrinter: 'Kitchen Main Line (192.168.1.201)',
      cashDrawerProtocol: 'ESC/POS Standard (Pin 2)',
      barcodeScannerMode: 'USB HID Keyboard Emulation',
      poleDisplayComPort: 'COM4 (9600)',
    },
  },
};

/* =========================================================================
 * REUSABLE DRAWER FORM CONTROLS
 * ========================================================================= */
const ToggleRow = ({ label, description, checked, onChange, disabled = false }) => (
  <div className="flex items-center justify-between p-2.5 bg-slate-50/80 hover:bg-slate-50 rounded-xl border border-slate-200/70 transition-colors">
    <div className="pr-3 min-w-0">
      <span className="text-xs font-semibold text-slate-800 block leading-tight">{label}</span>
      {description && <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">{description}</span>}
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
        checked ? 'bg-blue-600' : 'bg-slate-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div
        className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

const FormField = ({ label, children, helper }) => (
  <div>
    <label className="block text-[11px] font-bold text-slate-700 mb-1 leading-tight">{label}</label>
    {children}
    {helper && <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{helper}</p>}
  </div>
);

/* =========================================================================
 * MAIN COMPONENT: SettingsModule
 * ========================================================================= */
/* =========================================================================
 * 12 NATIVE MOBILE SETTINGS CATEGORIES & 165 CONFIGURATION ITEMS
 * ========================================================================= */
const MOBILE_SETTINGS_CATEGORIES = [
  {
    id: 'property',
    title: 'Property & Brand Profile',
    icon: Building2,
    color: 'text-blue-600 bg-blue-50 border-blue-200',
    count: '14 settings',
    description: 'Hotel name, GSTIN, address, contacts, star rating, official logo',
    sections: [
      {
        title: 'Brand Identity & Registration',
        items: [
          { key: 'hotelName', label: 'Hotel Brand Name', type: 'text', desc: 'Display name printed on folios and booking slips' },
          { key: 'legalEntityName', label: 'Legal Entity Name', type: 'text', desc: 'Enterprise registration name for statutory tax filing' },
          { key: 'gstin', label: 'Registered GSTIN Number', type: 'text', desc: '15-character GST identification number' },
          { key: 'contactPhone', label: 'Primary Contact Phone', type: 'text', desc: 'Front desk reception primary calling line' },
          { key: 'officialEmail', label: 'Official Reservations Email', type: 'text', desc: 'Primary email for automated folio dispatch' },
          { key: 'propertyAddress', label: 'Property Street Address', type: 'text', desc: 'Full street address and landmark location' },
          { key: 'cityStatePincode', label: 'City, State & Pincode', type: 'text', desc: 'Operating jurisdiction and postal code' },
          { key: 'receptionDeskPhone', label: 'Reception Intercom Extension', type: 'text', desc: 'Internal dialling extension for guest rooms' },
          { key: 'fssaiNumber', label: 'FSSAI Food License Number', type: 'text', desc: 'Food safety registration code for restaurant KOTs' },
          { key: 'hotelWebsite', label: 'Hotel Website URL', type: 'text', desc: 'Direct booking portal address' },
        ]
      },
      {
        title: 'Styling & Logo Preferences',
        items: [
          { key: 'starRating', label: 'Official Star Rating', type: 'select', options: ['3-Star', '4-Star Luxury', '5-Star Deluxe', 'Boutique Heritage'], desc: 'Classification badge shown on guest invoices' },
          { key: 'brandColorTheme', label: 'Brand Color Theme', type: 'select', options: ['Royal Sapphire Blue', 'Emerald Forest Green', 'Imperial Maroon', 'Charcoal Slate'], desc: 'Primary highlight color across printed documents' },
          { key: 'watermarkLogo', label: 'Print Hotel Logo Watermark', type: 'toggle', desc: 'Include brand logo crest on thermal receipts & PDF bills' },
          { key: 'showSocialLinks', label: 'Display Social Media & Reviews', type: 'toggle', desc: 'Show Instagram and Google Maps QR code on bill footer' },
        ]
      }
    ]
  },
  {
    id: 'rooms_tariff',
    title: 'Rooms & Tariff Engine',
    icon: BedDouble,
    color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    count: '22 settings',
    description: 'Base pricing, seasonal rates, extra bed fee, weekend price hikes',
    sections: [
      {
        title: 'Base Category Rack Tariffs',
        items: [
          { key: 'deluxeBaseRate', label: 'Standard Deluxe Base Rate (₹)', type: 'number', desc: 'Default per-night tariff for standard category' },
          { key: 'superDeluxeBaseRate', label: 'Super Deluxe Balcony Rate (₹)', type: 'number', desc: 'Default per-night tariff for balcony rooms' },
          { key: 'suiteBaseRate', label: 'Executive Luxury Suite Rate (₹)', type: 'number', desc: 'Default per-night tariff for suites' },
          { key: 'extraAdultBedding', label: 'Extra Adult Bedding Charge (₹)', type: 'number', desc: 'Rollaway bed fee per adult per night' },
          { key: 'extraChildCharge', label: 'Extra Child Charge (₹)', type: 'number', desc: 'Supplementary charge for children above 6 years' },
          { key: 'singleOccupancyDiscount', label: 'Single Occupancy Discount (₹)', type: 'number', desc: 'Rebate applied when single guest books double room' },
        ]
      },
      {
        title: 'Surge & Pricing Rules',
        items: [
          { key: 'weekendSurgeMarkup', label: 'Weekend Dynamic Surge Markup', type: 'select', options: ['Off (Normal Rate)', '+10% Weekend Surge', '+15% Weekend Surge', '+20% Weekend Surge'], desc: 'Auto surcharge applied on Friday and Saturday nights' },
          { key: 'corporateDiscountRate', label: 'Corporate Partner Preferred Rate', type: 'select', options: ['5% Corporate Discount', '10% Corporate Partner', '15% Key Account VIP'], desc: 'Standard rebate mapped to corporate profile bookings' },
          { key: 'minAdvanceDepositPercent', label: 'Minimum Advance Deposit Requirement', type: 'select', options: ['25% Minimum Advance', '50% Minimum Advance', '100% Full Payment'], desc: 'Mandatory prepayment threshold to confirm reservations' },
          { key: 'overbookingThresholdPercent', label: 'Overbooking Protection Buffer', type: 'select', options: ['0% Strict Block', '5% Controlled Overbooking', '10% High Volume Buffer'], desc: 'Buffer percentage allowed to absorb late cancellations' },
          { key: 'roomCleaningFrequency', label: 'Daily Linen Change Schedule', type: 'select', options: ['Daily Cleaning', 'Alternate Days', 'Upon Guest Request'], desc: 'Default housekeeping turnaround mandate' },
          { key: 'complimentaryWaterBottles', label: 'Complimentary Water Bottles (Count)', type: 'number', desc: 'Packaged mineral water bottles provided daily' },
          { key: 'seasonalSurcharge', label: 'Seasonal Peak Holiday Surcharge', type: 'toggle', desc: 'Activate festival and holiday markup multipliers' },
          { key: 'allowManualRateOverride', label: 'Allow Front Desk Manual Rate Override', type: 'toggle', desc: 'Enable receptionists to alter rates without supervisor PIN' },
          { key: 'complimentaryBreakfastDefault', label: 'Complimentary Breakfast Default', type: 'toggle', desc: 'Include morning breakfast buffet in room tariffs' },
          { key: 'allowEarlyCheckInDiscount', label: 'Allow Early Check-In Discount', type: 'toggle', desc: 'Provide discounted day rate for morning arrivals' },
          { key: 'chargeCancellationFee', label: 'Retain Guaranteed Cancellation Fee', type: 'toggle', desc: 'Deduct first night charge on late booking cancellations' },
          { key: 'walkInAutoBestRate', label: 'Auto-Apply Best Available Walk-In Rate', type: 'toggle', desc: 'Display optimal yield rate automatically for walk-ins' },
          { key: 'hourlyBookingAllowed', label: 'Allow Micro-Stay / Hourly Bookings', type: 'toggle', desc: 'Enable 3-hour and 6-hour transit stay packages' },
          { key: 'smartCardRfidKeycards', label: 'Enforce RFID Smart Keycard Encoding', type: 'toggle', desc: 'Require digital keycard burn upon guest check-in' },
          { key: 'suiteWelcomeFruitBasket', label: 'Auto-Order Welcome Fruit Basket for Suites', type: 'toggle', desc: 'Trigger pantry order automatically on suite check-in' },
          { key: 'petFriendlyStays', label: 'Pet-Friendly Stay Allocations', type: 'toggle', desc: 'Allow companion pets in designated ground-floor wings' },
        ]
      }
    ]
  },
  {
    id: 'checkin_policy',
    title: 'Check-In & Stay Policies',
    icon: Clock,
    color: 'text-amber-600 bg-amber-50 border-amber-200',
    count: '16 settings',
    description: '12:00 PM standard check-in, grace minutes, ID proof rules',
    sections: [
      {
        title: 'Timings & Grace Hours',
        items: [
          { key: 'standardCheckInTime', label: 'Standard Hotel Check-In Time', type: 'select', options: ['11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'], desc: 'Official hotel check-in hour' },
          { key: 'standardCheckOutTime', label: 'Standard Hotel Check-Out Time', type: 'select', options: ['10:00 AM', '11:00 AM', '12:00 PM'], desc: 'Official departure and folio closing hour' },
          { key: 'minCheckInAge', label: 'Minimum Primary Guest Age Limit', type: 'select', options: ['18 Years', '21 Years'], desc: 'Statutory age requirement for reservation booking' },
          { key: 'maxGuestsPerRoom', label: 'Maximum Permissible Occupancy', type: 'select', options: ['2 Adults Max', '3 Adults Max', '4 Adults (Family)'], desc: 'Ceiling on adult guests sharing a single room' },
          { key: 'visitorEntryCutoffTime', label: 'Visitor Night Entry Cut-off Time', type: 'select', options: ['09:00 PM', '10:00 PM', '11:00 PM', 'No Visitors Allowed'], desc: 'Cut-off time for non-registered room visitors' },
          { key: 'checkoutGraceMinutes', label: 'Late Checkout Grace Period (Minutes)', type: 'number', desc: 'Buffer minutes before automated late charges apply' },
          { key: 'lateCheckoutHourlyCharge', label: 'Late Checkout Hourly Charge (₹)', type: 'number', desc: 'Hourly penalty rate after grace period expires' },
        ]
      },
      {
        title: 'Mandatory Stay Safeguards',
        items: [
          { key: 'requireIdProofCheckIn', label: 'Mandatory Government ID Scan on Check-In', type: 'toggle', desc: 'Block check-in confirmation until Aadhaar/Passport is attached' },
          { key: 'foreignGuestFormCMandatory', label: 'Foreign Guest Form-C Passport Logging', type: 'toggle', desc: 'Enforce Bureau of Immigration Form-C passport capture' },
          { key: 'allowLocalIdCouples', label: 'Allow Local ID for Resident Couples', type: 'toggle', desc: 'Permit adult check-ins carrying same-city identification' },
          { key: 'mandatoryGuestSignature', label: 'Capture Digital Signature on Registration Card', type: 'toggle', desc: 'Require guest touchscreen signature upon arrival' },
          { key: 'allowUnmarriedCouples', label: 'Allow Unmarried Consenting Adult Couples', type: 'toggle', desc: 'Welcome adult couples presenting valid identity documents' },
          { key: 'earlyCheckInHalfDayCharge', label: 'Apply Early Arrival Half-Day Surcharge', type: 'toggle', desc: 'Auto-add 50% room tariff for arrivals before 08:00 AM' },
          { key: 'autoAssignRoomOnArrival', label: 'Auto-Select Best Clean Room on Arrival', type: 'toggle', desc: 'Automatically assign vacant inspected room' },
          { key: 'baggageStorageLiabilityDisclaimer', label: 'Print Luggage Liability Disclaimer on Tags', type: 'toggle', desc: 'Include bell desk property liability terms on baggage slips' },
          { key: 'prohibitSmokingInRooms', label: 'Strict Non-Smoking Room Policy Alert', type: 'toggle', desc: 'Show deep cleaning fine reminder on check-in registration' },
        ]
      }
    ]
  },
  {
    id: 'taxes_gst',
    title: 'Taxes & GST Rules',
    icon: Receipt,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    count: '12 settings',
    description: 'Room GST 12%, Food GST 5%, CGST/SGST splits, SAC codes',
    sections: [
      {
        title: 'GST Slabs & Codes',
        items: [
          { key: 'roomGSTRate', label: 'Room Accommodation GST Rate', type: 'select', options: ['0% Exempt (< ₹1,000)', '12% (Rooms ₹1k - ₹7.5k)', '18% (Luxury > ₹7.5k)'], desc: 'Statutory GST tariff slab applied to guest room stays' },
          { key: 'foodGSTRate', label: 'Restaurant & Dining GST Rate', type: 'select', options: ['5% (Standard Restaurant Composite)', '18% (AC Bar & Liquor)'], desc: 'Goods and Services Tax on food and beverage bills' },
          { key: 'taxBillingDisplay', label: 'Tax Billing Presentation Mode', type: 'select', options: ['Exclusive (Base + GST)', 'Inclusive (All-in Tariff)'], desc: 'Whether published rates include tax or calculate at checkout' },
          { key: 'accommodationSacCode', label: 'Hotel Accommodation SAC Code', type: 'text', desc: 'Services Accounting Code for room lodging' },
          { key: 'restaurantSacCode', label: 'Restaurant & Food SAC Code', type: 'text', desc: 'Services Accounting Code for restaurant dining' },
        ]
      },
      {
        title: 'Statutory Automation',
        items: [
          { key: 'autoCgstSgstSplit', label: 'Auto CGST (50%) & SGST (50%) Intra-State Split', type: 'toggle', desc: 'Automatically bifurcate tax into Central and State shares' },
          { key: 'interStateIgstAutoDetect', label: 'Inter-State IGST Auto-Detection', type: 'toggle', desc: 'Charge single IGST when guest state differs from property' },
          { key: 'printGstTaxSummaryBox', label: 'Print Detailed GST Tax Summary on Bill', type: 'toggle', desc: 'Include CGST, SGST, IGST and HSN breakdown footer' },
          { key: 'reverseChargeApplicable', label: 'Reverse Charge Mechanism (RCM) Flag', type: 'toggle', desc: 'Mark specific corporate folios as subject to RCM' },
          { key: 'eInvoiceAutoB2B', label: 'Auto-Generate B2B E-Invoicing QR Code', type: 'toggle', desc: 'Generate IRN and QR code for corporate bills above threshold' },
          { key: 'gstCompositionScheme', label: 'Property Registered under Composition Scheme', type: 'toggle', desc: 'Enforce composite levy rules with no input tax credit' },
          { key: 'displayHsnCodePerItem', label: 'Display HSN/SAC Code per Line Item', type: 'toggle', desc: 'Print 6-digit SAC code beside each billing ledger item' },
        ]
      }
    ]
  },
  {
    id: 'fnb_pos',
    title: 'Restaurant & POS Setup',
    icon: UtensilsCrossed,
    color: 'text-rose-600 bg-rose-50 border-rose-200',
    count: '18 settings',
    description: 'Table counts, KOT kitchen routing, service charge %, chimes',
    sections: [
      {
        title: 'Dining Capacity & Charges',
        items: [
          { key: 'totalTableCount', label: 'Total Restaurant Dining Tables', type: 'number', desc: 'Active dining table capacity in restaurant floor plan' },
          { key: 'maxCoversPerTable', label: 'Average Covers Capacity per Table', type: 'number', desc: 'Standard seating count mapped to tables' },
          { key: 'defaultKitchenPrepMinutes', label: 'Default Target Food Prep Time (Minutes)', type: 'number', desc: 'Expected kitchen turnaround before ticket turns amber' },
          { key: 'discretionaryServiceCharge', label: 'Discretionary Service Charge %', type: 'select', options: ['0% None (Optional)', '5% Discretionary', '10% Premium Banquet'], desc: 'Staff welfare service charge added to restaurant bills' },
          { key: 'dineInRoundingMethod', label: 'Invoice Round-Off Rule', type: 'select', options: ['Nearest ₹1.00', 'No Rounding (Exact Paisa)', 'Round Up to ₹5.00'], desc: 'Algorithm applied to settle fractional bill amounts' },
          { key: 'posTouchGridColumns', label: 'POS Quick Menu Touch Columns', type: 'select', options: ['3 Columns (Large Buttons)', '4 Columns (Comfort)', '5 Columns (Dense)'], desc: 'Grid arrangement on billing cashier workstations' },
        ]
      },
      {
        title: 'Kitchen & Order Automation',
        items: [
          { key: 'kitchenKotRouting', label: 'Smart Kitchen Ticket Routing', type: 'toggle', desc: 'Route beverage items to bar and food items to hot kitchen' },
          { key: 'soundAlertOnNewKot', label: 'Audio Chime Alert on Incoming KOT', type: 'toggle', desc: 'Ring audio buzzer when waitstaff punches dining ticket' },
          { key: 'autoPrintKotOnSave', label: 'Auto-Print Thermal Ticket on Order Save', type: 'toggle', desc: 'Instantly print kitchen ticket upon tapping punch' },
          { key: 'allowWaiterVoidWithoutPin', label: 'Allow Waitstaff to Void Orders without PIN', type: 'toggle', desc: 'Permit item cancellations without supervisor authorization' },
          { key: 'enableBarLiquorModule', label: 'Enable Bar & Alcoholic Beverage Register', type: 'toggle', desc: 'Track liquor peg inventory and excise compliance' },
          { key: 'tableMergeSplitAllowed', label: 'Allow Table Merges & Bill Splits', type: 'toggle', desc: 'Enable joining tables and splitting group invoices' },
          { key: 'enableRoomServiceAutoPost', label: 'Direct Room Service Billing to Guest Folio', type: 'toggle', desc: 'Post room dining orders directly to guest checkout ledger' },
          { key: 'allowDirectTakeawayBilling', label: 'Allow Quick Takeaway / Counter Orders', type: 'toggle', desc: 'Fast billing mode without assigning table numbers' },
          { key: 'mandatoryCaptainAssignment', label: 'Mandatory Table Captain Assignment', type: 'toggle', desc: 'Require server name on every punched order' },
          { key: 'happyHourAutomaticDiscount', label: 'Automatic Happy Hour Tariff Multipliers', type: 'toggle', desc: 'Auto-discount beverage rates during promotional hours' },
          { key: 'printKitchenSpecialNotes', label: 'Print Chef Cooking Notes in Bold', type: 'toggle', desc: 'Highlight instructions like Extra Spicy or No Onion' },
          { key: 'thermalPrinterBuzzerRing', label: 'Trigger Hardware Printer Buzzer Alarm', type: 'toggle', desc: 'Activate internal buzzer on Epson/Star thermal printers' },
        ]
      }
    ]
  },
  {
    id: 'printing',
    title: 'Bill & Thermal Printing',
    icon: Printer,
    color: 'text-slate-700 bg-slate-100 border-slate-300',
    count: '15 settings',
    description: '2-inch / 3-inch roll width, hotel logo on bill, UPI QR on print',
    sections: [
      {
        title: 'Printer Hardware Specs',
        items: [
          { key: 'thermalRollWidth', label: 'Thermal Receipt Paper Width', type: 'select', options: ['3-inch (80mm) Standard', '2-inch (58mm) Compact'], desc: 'Hardware paper roll width in billing stations' },
          { key: 'defaultBillCopiesCount', label: 'Default Number of Printed Bill Copies', type: 'select', options: ['1 Copy (Guest)', '2 Copies (Guest + Account)'], desc: 'How many slips print automatically upon settling' },
          { key: 'receiptTopMarginPadding', label: 'Header Top Margin Spacing', type: 'select', options: ['0mm Zero', '5mm Standard', '10mm Extended'], desc: 'Feed distance before cutting receipt' },
          { key: 'thermalFontScaling', label: 'Thermal Typography Scaling', type: 'select', options: ['Compact (High Density)', 'Normal (Sharp)', 'Large (High Legibility)'], desc: 'Font size hierarchy across receipts' },
          { key: 'taxInvoicePrefix', label: 'Tax Invoice Numbering Prefix', type: 'text', desc: 'Sequential series code e.g. ABCG/26-27/' },
        ]
      },
      {
        title: 'Receipt Header & Footer Content',
        items: [
          { key: 'printLogoHeader', label: 'Print Brand Logo on Thermal Header', type: 'toggle', desc: 'Render monochrome bitmap crest on receipt head' },
          { key: 'printGstQrOnBill', label: 'Print Dynamic UPI Payment QR on Bill', type: 'toggle', desc: 'Render scannable UPI code with exact folio balance' },
          { key: 'printWifiPasswordFooter', label: 'Print Wi-Fi Access Password in Footer', type: 'toggle', desc: 'Provide guest network credentials on checkout slip' },
          { key: 'printTermsDisclaimer', label: 'Print Standard Stay & Settlement Terms', type: 'toggle', desc: 'Include jurisdiction disclaimer and checkout notices' },
          { key: 'autoDrawerKickOnCash', label: 'Auto Cash Drawer Kick on Cash Settlement', type: 'toggle', desc: 'Send RJ11 pulse to open physical till automatically' },
          { key: 'printWaitersNameOnKOT', label: 'Print Server Name on Kitchen Orders', type: 'toggle', desc: 'Display attendant name on preparation ticket' },
          { key: 'printGuestRoomNumberLarge', label: 'Print Room Number in High-Impact Bold', type: 'toggle', desc: 'Make room number clearly identifiable for delivery' },
          { key: 'printHotelGstinBold', label: 'Highlight Hotel GSTIN and PAN Numbers', type: 'toggle', desc: 'Ensure statutory tax credentials are prominent' },
          { key: 'printThankYouVisitAgain', label: 'Print Thank You Greeting Note', type: 'toggle', desc: 'Display hospitable parting greeting at bottom of slip' },
          { key: 'enableThermalBarcodeScan', label: 'Print Barcode for Optical Scanner Recall', type: 'toggle', desc: 'Encode folio number into Code-128 barcode' },
        ]
      }
    ]
  },
  {
    id: 'payments_upi',
    title: 'Payment Modes & UPI QR',
    icon: CreditCard,
    color: 'text-teal-600 bg-teal-50 border-teal-200',
    count: '11 settings',
    description: 'Instant UPI VPA, dynamic QR codes, bank accounts, POS sync',
    sections: [
      {
        title: 'UPI & Merchant Credentials',
        items: [
          { key: 'merchantUpiId', label: 'Primary Merchant UPI VPA ID', type: 'text', desc: 'Direct bank VPA for receiving dynamic UPI payments' },
          { key: 'merchantDisplayName', label: 'Merchant Business Display Name', type: 'text', desc: 'Entity name visible to guests on payment apps' },
          { key: 'bankAccountNumber', label: 'Bank Settlement Account Number', type: 'text', desc: 'Current account number for direct wire transfers' },
          { key: 'bankIfscCode', label: 'Bank Branch IFSC Code', type: 'text', desc: '11-character Indian Financial System Code' },
          { key: 'bankNameBranch', label: 'Bank Name & Branch Location', type: 'text', desc: 'Bank brand and physical branch location' },
        ]
      },
      {
        title: 'Payment Mode Rules',
        items: [
          { key: 'allowCashPayments', label: 'Allow Physical Cash Drawer Settlements', type: 'toggle', desc: 'Enable cash tender option in front desk & restaurant' },
          { key: 'allowCityLedgerCredit', label: 'Allow Direct Corporate Billing (City Ledger)', type: 'toggle', desc: 'Post charges to approved company accounts' },
          { key: 'cardPosEdcSync', label: 'Card POS EDC Machine Terminal Sync', type: 'toggle', desc: 'Transmit settlement amount directly to swipe machine' },
          { key: 'autoVerifyUpiWebhook', label: 'Real-Time UPI Bank Webhook Reconciliation', type: 'toggle', desc: 'Verify incoming payment status without cashier check' },
          { key: 'showBankNeftRtgsOnInvoice', label: 'Show Bank NEFT/RTGS Details on Invoice', type: 'toggle', desc: 'Print wire transfer details on B2B invoices' },
          { key: 'requireOtpForCardRefunds', label: 'Require Manager OTP for Payment Refunds', type: 'toggle', desc: 'Safeguard reversed transactions with authorization' },
        ]
      }
    ]
  },
  {
    id: 'housekeeping_rules',
    title: 'Housekeeping Turnaround',
    icon: Sparkles,
    color: 'text-purple-600 bg-purple-50 border-purple-200',
    count: '10 settings',
    description: 'Auto-dirty on checkout, target cleaning mins, supervisor checks',
    sections: [
      {
        title: 'Turnaround Benchmarks',
        items: [
          { key: 'targetCleaningMinutes', label: 'Target Room Turnaround Cleaning Time', type: 'select', options: ['25 Minutes', '35 Minutes', '45 Minutes'], desc: 'Benchmark minutes allowed before cleaning delay alert' },
          { key: 'dailyLinenChangeSchedule', label: 'Guest Stay Linen Change Protocol', type: 'select', options: ['Daily Fresh Change', 'Alternate Days', 'Upon Guest Request'], desc: 'Standard operating policy for occupied rooms' },
          { key: 'deepCleaningCycleDays', label: 'Deep Cleaning & Sanitization Cycle', type: 'select', options: ['Every 7 Days', 'Every 14 Days', 'Monthly'], desc: 'Periodic deep steam and carpet extraction schedule' },
        ]
      },
      {
        title: 'Status & Inspection Automation',
        items: [
          { key: 'autoDirtyOnCheckout', label: 'Auto-Set Room Dirty on Front Desk Checkout', type: 'toggle', desc: 'Instantly notify housekeeping when guest hands over keys' },
          { key: 'mandatorySupervisorInspection', label: 'Mandatory Supervisor Inspection Pass', type: 'toggle', desc: 'Require supervisor checklist sign-off before releasing room' },
          { key: 'autoNotifyFrontDeskClean', label: 'Auto-Notify Front Desk When Room Ready', type: 'toggle', desc: 'Update front desk rack immediately upon inspection pass' },
          { key: 'oooMaintenanceAlert', label: 'Flag Maintenance Tickets for Dirty Rooms', type: 'toggle', desc: 'Auto-route broken fixtures to engineering team' },
          { key: 'mobileAttendantChecklist', label: 'Require Attendant Digital Item Checklist', type: 'toggle', desc: 'Attendants must verify minibar, towels and amenities' },
          { key: 'laundryTrackingEnabled', label: 'Guest Laundry & Pressing Ledger Tracking', type: 'toggle', desc: 'Track guest laundry outward wash and billing' },
          { key: 'roomTurndownEveningService', label: 'Schedule Evening Room Turndown Service', type: 'toggle', desc: 'Prompt evening housekeeping between 06:00 PM and 08:00 PM' },
        ]
      }
    ]
  },
  {
    id: 'security_access',
    title: 'Security & Staff Access',
    icon: Shield,
    color: 'text-cyan-600 bg-cyan-50 border-cyan-200',
    count: '14 settings',
    description: '4-digit login PINs, discount permission locks, void KOT rules',
    sections: [
      {
        title: 'Authentication & Lockouts',
        items: [
          { key: 'posLoginPinLength', label: 'Staff Terminal Login PIN Length', type: 'select', options: ['4 Digits', '6 Digits'], desc: 'Number of digits required to unlock billing station' },
          { key: 'terminalAutoLockTimeout', label: 'Terminal Auto-Lock Inactivity Timeout', type: 'select', options: ['2 Minutes', '5 Minutes', '10 Minutes', 'Never Auto-Lock'], desc: 'Lock screen when terminal remains unattended' },
          { key: 'maxConsecutiveFailedPins', label: 'Max Failed Login Attempts Before Lockout', type: 'select', options: ['3 Attempts', '5 Attempts', '10 Attempts'], desc: 'Lock terminal and alert supervisor on brute-force attempts' },
          { key: 'managerOverrideMaxDiscountPercent', label: 'Maximum Permissible Manager Discount (%)', type: 'number', desc: 'Hard cap on discretionary rebates managers can apply' },
        ]
      },
      {
        title: 'Role Authorization Checks',
        items: [
          { key: 'requireManagerPinVoidBill', label: 'Require Manager PIN to Void Bills & Orders', type: 'toggle', desc: 'Prevent bill cancellation without supervisory sign-off' },
          { key: 'requireManagerPinDiscount', label: 'Require Manager PIN to Apply Manual Discounts', type: 'toggle', desc: 'Demand authorization for any price reduction' },
          { key: 'allowReceptionistZeroSettle', label: 'Allow Receptionists to Settle Balanced Folios', type: 'toggle', desc: 'Enable front desk staff to close fully-paid accounts' },
          { key: 'twoFactorAuthAdmin', label: 'Enforce Two-Factor Authentication (2FA) for Admins', type: 'toggle', desc: 'Demand OTP authentication for hotel owner and GM logins' },
          { key: 'enforceShiftBlindHandover', label: 'Enforce Shift Cash Register Blind Handover', type: 'toggle', desc: 'Cashiers count cash without seeing system expected total' },
          { key: 'auditLogStaffActions', label: 'Record Immutable Audit Trail of Staff Actions', type: 'toggle', desc: 'Log timestamp and user ID for every critical change' },
          { key: 'allowRemoteStaffLogin', label: 'Allow Remote Off-Premise Operator Login', type: 'toggle', desc: 'Permit billing access outside hotel Wi-Fi network' },
          { key: 'blockConcurrentTerminalSessions', label: 'Block Concurrent Operator Logins on Multiple Screens', type: 'toggle', desc: 'Force logout on old station when staff signs into new' },
          { key: 'requireReasonForComplimentary', label: 'Mandate Written Reason for Complimentary Stays', type: 'toggle', desc: 'Require justification for zero-charge VIP reservations' },
          { key: 'autoBackupAuditTrails', label: 'Auto-Archive Daily Audit Trails to Cloud', type: 'toggle', desc: 'Maintain 7-year regulatory security history' },
        ]
      }
    ]
  },
  {
    id: 'guest_comms',
    title: 'Guest WhatsApp & SMS',
    icon: MessageSquare,
    color: 'text-green-600 bg-green-50 border-green-200',
    count: '13 settings',
    description: 'Instant booking voucher on WhatsApp, checkout PDF bill send',
    sections: [
      {
        title: 'Gateways & Helpdesk',
        items: [
          { key: 'whatsAppProvider', label: 'WhatsApp Business API Gateway Provider', type: 'select', options: ['Official WhatsApp Cloud API', 'Wati Business Partner', 'Gupshup Enterprise'], desc: 'Integration conduit for instant automated messaging' },
          { key: 'smsGatewayProvider', label: 'Transactional SMS Gateway Service', type: 'select', options: ['MSG91 Enterprise', 'Textlocal India', 'Twilio Global'], desc: 'Conduit for critical fallback SMS delivery' },
          { key: 'whatsAppSupportHelpdeskNumber', label: 'Guest WhatsApp Concierge Phone', type: 'text', desc: 'Dedicated line for guest room service & front desk chat' },
        ]
      },
      {
        title: 'Automated Guest Lifecycle Dispatches',
        items: [
          { key: 'sendWhatsAppBookingVoucher', label: 'Send Instant Booking Confirmation Voucher', type: 'toggle', desc: 'Transmit PDF voucher immediately on reservation creation' },
          { key: 'sendWhatsAppWelcomeCheckIn', label: 'Send Check-In Welcome & Wi-Fi Details', type: 'toggle', desc: 'Greet guests with room number and internet credentials' },
          { key: 'sendWhatsAppInvoice', label: 'Transmit Final Tax Invoice PDF on Checkout', type: 'toggle', desc: 'Deliver digital invoice directly to guest phone on settle' },
          { key: 'sendWhatsAppFeedbackReview', label: 'Send Automated Post-Stay Google Review Link', type: 'toggle', desc: 'Request guest feedback 2 hours after checkout' },
          { key: 'preArrivalReminder24h', label: 'Send 24-Hour Pre-Arrival Travel Reminder', type: 'toggle', desc: 'Remind guests of check-in time and directions' },
          { key: 'enableSmsFallbackOnNoWhatsapp', label: 'Enable Fallback SMS when WhatsApp Delivery Fails', type: 'toggle', desc: 'Ensure message delivery if guest lacks data connection' },
          { key: 'autoSendOtpForMobileLogin', label: 'Send SMS OTP for Self Check-In Verification', type: 'toggle', desc: 'Authenticate mobile guest check-in via one-time password' },
          { key: 'guestWifiSmsDelivery', label: 'Deliver Hotel Wi-Fi Access Code via SMS', type: 'toggle', desc: 'Generate unique guest captive portal login via text' },
          { key: 'attachPdfBillDirectWhatsApp', label: 'Attach Actual PDF File (Not Just Web Link)', type: 'toggle', desc: 'Send direct downloadable document into WhatsApp chat' },
          { key: 'sendCheckoutThankYouNote', label: 'Send Hospitable Parting Thank You Message', type: 'toggle', desc: 'Wish guests safe travels immediately upon departure' },
        ]
      }
    ]
  },
  {
    id: 'night_audit',
    title: 'Night Audit & Shift Close',
    icon: Moon,
    color: 'text-violet-600 bg-violet-50 border-violet-200',
    count: '9 settings',
    description: 'Auto shift rollover at midnight, cash shortage limit alerts',
    sections: [
      {
        title: 'Schedule & Limits',
        items: [
          { key: 'autoNightAuditTime', label: 'Automatic Night Audit Reconciliation Time', type: 'select', options: ['01:00 AM', '02:00 AM', '03:00 AM', 'Manual Night Audit Only'], desc: 'Scheduled hour when day-end audit jobs execute' },
          { key: 'maxCashVarianceAllowed', label: 'Max Permissible Drawer Variance Threshold (₹)', type: 'number', desc: 'Acceptable discrepancy before audit flag is triggered' },
        ]
      },
      {
        title: 'Audit Automation Actions',
        items: [
          { key: 'autoPostTariffMidnight', label: 'Auto-Post Room Tariffs & Taxes at Midnight', type: 'toggle', desc: 'Apply lodging charges to all occupied folios automatically' },
          { key: 'rollBusinessDateAuto', label: 'Roll Business Operational Date Automatically', type: 'toggle', desc: 'Advance system business calendar following audit pass' },
          { key: 'emailGmFlashAuditDigest', label: 'Email GM Daily Flash Audit Digest at 08:00 AM', type: 'toggle', desc: 'Send executive summary report to property leadership' },
          { key: 'blockCheckOutDuringAudit', label: 'Block Check-Out Operations During Active Audit Run', type: 'toggle', desc: 'Freeze billing balances while night audit reconciles' },
          { key: 'autoReconcilePendingCards', label: 'Auto-Reconcile Pending Credit Card Settlements', type: 'toggle', desc: 'Match bank terminal batches against system records' },
          { key: 'generateGstrDailySnapshot', label: 'Generate Daily GSTR Tax Compliance Snapshot', type: 'toggle', desc: 'Create daily tax liability backup for monthly filing' },
          { key: 'auditCompletionAlertSms', label: 'Send SMS Alert to Owner on Night Audit Completion', type: 'toggle', desc: 'Notify ownership with total daily collections outturn' },
        ]
      }
    ]
  },
  {
    id: 'backup_data',
    title: 'Cloud Backup & System Data',
    icon: Database,
    color: 'text-slate-900 bg-slate-100 border-slate-300',
    count: '11 settings',
    description: 'Full database export, cloud sync status, reset terminal data',
    sections: [
      {
        title: 'Storage & Schedule',
        items: [
          { key: 'dailyAutoBackupSchedule', label: 'Daily Automatic Database Snapshot Schedule', type: 'select', options: ['Every 6 Hours', 'Daily at 03:00 AM', 'Weekly Sunday Snapshot'], desc: 'Frequency of automated server database archives' },
          { key: 'systemEnvironment', label: 'Active System Operating Environment', type: 'select', options: ['Production (Live)', 'Demo Sandbox (Test)'], desc: 'Live commercial operations versus staff training sandbox' },
          { key: 'cloudStorageProvider', label: 'Cloud Storage Vault Provider', type: 'text', desc: 'Encrypted storage container location' },
          { key: 'emergencyFactoryDataResetPIN', label: 'Factory Reset Authorization PIN', type: 'text', desc: 'Security PIN required to wipe test transactions' },
        ]
      },
      {
        title: 'Encryption & Maintenance',
        items: [
          { key: 'realtimeCloudSync', label: 'Real-Time Database Replication to Cloud', type: 'toggle', desc: 'Maintain live mirror across multiple availability zones' },
          { key: 'encryptBackupAes256', label: 'Encrypt Database Archives with AES-256', type: 'toggle', desc: 'Protect guest and financial records with military encryption' },
          { key: 'allowOfflinePosBillingSync', label: 'Enable Offline POS Billing Cache', type: 'toggle', desc: 'Continue restaurant dining operations if internet drops' },
          { key: 'enableDatabaseHeartbeatMonitor', label: 'Real-Time Database Health & Uptime Monitor', type: 'toggle', desc: 'Alert engineering team instantly on database latency' },
          { key: 'autoExportNightlyCsvArchive', label: 'Auto-Archive Daily CSV Ledgers to Cloud', type: 'toggle', desc: 'Generate permanent flat-file spreadsheet exports' },
          { key: 'exportDatabaseAction', label: 'Export Complete Database Archive (JSON/SQL)', type: 'action', desc: 'Download complete offline snapshot of all hotel data' },
          { key: 'clearTerminalCacheAction', label: 'Clear Local Terminal Browser Cache', type: 'action', desc: 'Purge temporary cached assets and refresh system views' },
        ]
      }
    ]
  }
];

const INITIAL_SETTINGS_STATE = {
  // 1. Property
  hotelName: 'ABC Grand Hotel & Suites',
  legalEntityName: 'ABC Hospitality Pvt. Ltd.',
  gstin: '23AAAAA0000A1Z5',
  contactPhone: '+91 98260 12345',
  officialEmail: 'reservations@abcgrandhotel.com',
  propertyAddress: '124 Palace Road, City Center, M.P. 452001',
  cityStatePincode: 'Indore, M.P. - 452001',
  receptionDeskPhone: 'Ext. 101',
  fssaiNumber: '10019022008451',
  hotelWebsite: 'https://www.abcgrandhotel.com',
  starRating: '4-Star Luxury',
  brandColorTheme: 'Royal Sapphire Blue',
  watermarkLogo: true,
  showSocialLinks: true,

  // 2. Rooms Tariff
  deluxeBaseRate: 2000,
  superDeluxeBaseRate: 2800,
  suiteBaseRate: 4500,
  extraAdultBedding: 750,
  extraChildCharge: 400,
  singleOccupancyDiscount: 200,
  weekendSurgeMarkup: '+15% Weekend Surge',
  corporateDiscountRate: '10% Corporate Partner',
  minAdvanceDepositPercent: '50% Minimum Advance',
  overbookingThresholdPercent: '0% Strict Block',
  roomCleaningFrequency: 'Daily Cleaning',
  complimentaryWaterBottles: 2,
  seasonalSurcharge: true,
  allowManualRateOverride: false,
  complimentaryBreakfastDefault: true,
  allowEarlyCheckInDiscount: false,
  chargeCancellationFee: true,
  walkInAutoBestRate: true,
  hourlyBookingAllowed: false,
  smartCardRfidKeycards: true,
  suiteWelcomeFruitBasket: true,
  petFriendlyStays: false,

  // 3. CheckIn Policy
  standardCheckInTime: '12:00 PM',
  standardCheckOutTime: '11:00 AM',
  minCheckInAge: '18 Years',
  maxGuestsPerRoom: '3 Adults Max',
  visitorEntryCutoffTime: '10:00 PM',
  checkoutGraceMinutes: 30,
  lateCheckoutHourlyCharge: 250,
  requireIdProofCheckIn: true,
  foreignGuestFormCMandatory: true,
  allowLocalIdCouples: true,
  mandatoryGuestSignature: true,
  allowUnmarriedCouples: true,
  earlyCheckInHalfDayCharge: true,
  autoAssignRoomOnArrival: false,
  baggageStorageLiabilityDisclaimer: true,
  prohibitSmokingInRooms: true,

  // 4. Taxes GST
  roomGSTRate: '12% (Rooms ₹1k - ₹7.5k)',
  foodGSTRate: '5% (Standard Restaurant Composite)',
  taxBillingDisplay: 'Exclusive (Base + GST)',
  accommodationSacCode: '996311',
  restaurantSacCode: '996331',
  autoCgstSgstSplit: true,
  interStateIgstAutoDetect: true,
  printGstTaxSummaryBox: true,
  reverseChargeApplicable: false,
  eInvoiceAutoB2B: true,
  gstCompositionScheme: false,
  displayHsnCodePerItem: true,

  // 5. FnB POS
  totalTableCount: 24,
  maxCoversPerTable: 6,
  defaultKitchenPrepMinutes: 15,
  discretionaryServiceCharge: '0% None (Optional)',
  dineInRoundingMethod: 'Nearest ₹1.00',
  posTouchGridColumns: '4 Columns (Comfort)',
  kitchenKotRouting: true,
  soundAlertOnNewKot: true,
  autoPrintKotOnSave: true,
  allowWaiterVoidWithoutPin: false,
  enableBarLiquorModule: true,
  tableMergeSplitAllowed: true,
  enableRoomServiceAutoPost: true,
  allowDirectTakeawayBilling: true,
  mandatoryCaptainAssignment: false,
  happyHourAutomaticDiscount: false,
  printKitchenSpecialNotes: true,
  thermalPrinterBuzzerRing: true,

  // 6. Printing
  thermalRollWidth: '3-inch (80mm) Standard',
  defaultBillCopiesCount: '1 Copy (Guest)',
  receiptTopMarginPadding: '5mm Standard',
  thermalFontScaling: 'Normal (Sharp)',
  taxInvoicePrefix: 'ABCG/26-27/',
  printLogoHeader: true,
  printGstQrOnBill: true,
  printWifiPasswordFooter: true,
  printTermsDisclaimer: true,
  autoDrawerKickOnCash: true,
  printWaitersNameOnKOT: true,
  printGuestRoomNumberLarge: true,
  printHotelGstinBold: true,
  printThankYouVisitAgain: true,
  enableThermalBarcodeScan: false,

  // 7. Payments UPI
  merchantUpiId: 'hotelgrand@icici',
  merchantDisplayName: 'ABC Grand Hotel & Suites',
  bankAccountNumber: '002905001284',
  bankIfscCode: 'ICIC0000029',
  bankNameBranch: 'ICICI Bank, City Center Branch',
  allowCashPayments: true,
  allowCityLedgerCredit: true,
  cardPosEdcSync: true,
  autoVerifyUpiWebhook: true,
  showBankNeftRtgsOnInvoice: true,
  requireOtpForCardRefunds: true,

  // 8. Housekeeping
  targetCleaningMinutes: '35 Minutes',
  dailyLinenChangeSchedule: 'Daily Fresh Change',
  deepCleaningCycleDays: 'Every 14 Days',
  autoDirtyOnCheckout: true,
  mandatorySupervisorInspection: true,
  autoNotifyFrontDeskClean: true,
  oooMaintenanceAlert: true,
  mobileAttendantChecklist: true,
  laundryTrackingEnabled: true,
  roomTurndownEveningService: true,

  // 9. Security Access
  posLoginPinLength: '4 Digits',
  terminalAutoLockTimeout: '5 Minutes',
  maxConsecutiveFailedPins: '3 Attempts',
  managerOverrideMaxDiscountPercent: 20,
  requireManagerPinVoidBill: true,
  requireManagerPinDiscount: true,
  allowReceptionistZeroSettle: true,
  twoFactorAuthAdmin: true,
  enforceShiftBlindHandover: true,
  auditLogStaffActions: true,
  allowRemoteStaffLogin: false,
  blockConcurrentTerminalSessions: true,
  requireReasonForComplimentary: true,
  autoBackupAuditTrails: true,

  // 10. Guest Comms
  whatsAppProvider: 'Official WhatsApp Cloud API',
  smsGatewayProvider: 'MSG91 Enterprise',
  whatsAppSupportHelpdeskNumber: '+91 98260 12345',
  sendWhatsAppBookingVoucher: true,
  sendWhatsAppWelcomeCheckIn: true,
  sendWhatsAppInvoice: true,
  sendWhatsAppFeedbackReview: true,
  preArrivalReminder24h: true,
  enableSmsFallbackOnNoWhatsapp: true,
  autoSendOtpForMobileLogin: true,
  guestWifiSmsDelivery: true,
  attachPdfBillDirectWhatsApp: true,
  sendCheckoutThankYouNote: true,

  // 11. Night Audit
  autoNightAuditTime: '02:00 AM',
  maxCashVarianceAllowed: 50,
  autoPostTariffMidnight: true,
  rollBusinessDateAuto: true,
  emailGmFlashAuditDigest: true,
  blockCheckOutDuringAudit: true,
  autoReconcilePendingCards: true,
  generateGstrDailySnapshot: true,
  auditCompletionAlertSms: false,

  // 12. Backup Data
  dailyAutoBackupSchedule: 'Daily at 03:00 AM',
  systemEnvironment: 'Production (Live)',
  cloudStorageProvider: 'AWS S3 Secured Storage (Mumbai)',
  emergencyFactoryDataResetPIN: '9988',
  realtimeCloudSync: true,
  encryptBackupAes256: true,
  allowOfflinePosBillingSync: true,
  enableDatabaseHeartbeatMonitor: true,
  autoExportNightlyCsvArchive: true,
};

export default function HotelSettingsModule() {
  const navigate = useNavigate();
  const { hotelInfo } = useHotelContext();
  const { user } = useAuthContext();

  // Active Role State (Defaults to logged-in user role or OWNER)
  const [activeRole, setActiveRole] = useState(() => {
    return user?.role === USER_ROLES.OWNER || user?.role === USER_ROLES.SUPER_ADMIN ? 'ADMIN' : 'GM';
  });

  // Persistent Configuration Data
  const [configData, setConfigData] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_settings_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_CONFIG_STATE,
          ...parsed,
          hotelProperty: { ...INITIAL_CONFIG_STATE.hotelProperty, ...parsed.hotelProperty },
          roomSettings: { ...INITIAL_CONFIG_STATE.roomSettings, ...parsed.roomSettings },
          restaurantPOS: { ...INITIAL_CONFIG_STATE.restaurantPOS, ...parsed.restaurantPOS },
          inventorySettings: { ...INITIAL_CONFIG_STATE.inventorySettings, ...parsed.inventorySettings },
          paymentBilling: { ...INITIAL_CONFIG_STATE.paymentBilling, ...parsed.paymentBilling },
          guestReservation: { ...INITIAL_CONFIG_STATE.guestReservation, ...parsed.guestReservation },
          housekeepingSettings: { ...INITIAL_CONFIG_STATE.housekeepingSettings, ...parsed.housekeepingSettings },
          maintenanceSettings: { ...INITIAL_CONFIG_STATE.maintenanceSettings, ...parsed.maintenanceSettings },
          staffSecurity: { ...INITIAL_CONFIG_STATE.staffSecurity, ...parsed.staffSecurity },
          notificationSettings: { ...INITIAL_CONFIG_STATE.notificationSettings, ...parsed.notificationSettings },
          systemPreferences: { ...INITIAL_CONFIG_STATE.systemPreferences, ...parsed.systemPreferences },
          integrationAPI: { ...INITIAL_CONFIG_STATE.integrationAPI, ...parsed.integrationAPI },
        };
      }
    } catch (e) {
      console.warn('Could not read settings from localStorage', e);
    }
    return INITIAL_CONFIG_STATE;
  });

  // Search Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  // Grid Spatial Navigation (0 to 11 cards)
  const [focusedCardIdx, setFocusedCardIdx] = useState(0);

  // Inline Settings Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCardId, setActiveCardId] = useState(0);
  const [activeSubItemId, setActiveSubItemId] = useState('hotelInfo');

  // Admin PIN verification state for GM role unlocking Admin quadrants
  const [adminPin, setAdminPin] = useState('');
  const [isPinUnlocked, setIsPinUnlocked] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Mobile Hub & Spoke State (< 1024px)
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [mobileSettingsState, setMobileSettingsState] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_mobile_settings');
      if (saved) {
        return { ...INITIAL_SETTINGS_STATE, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Could not read mobile settings from localStorage', e);
    }
    return INITIAL_SETTINGS_STATE;
  });

  const toggleMobileSetting = (key) => {
    setMobileSettingsState((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('moliaan_mobile_settings', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const updateMobileSetting = (key, val) => {
    setMobileSettingsState((prev) => {
      const next = { ...prev, [key]: val };
      try {
        localStorage.setItem('moliaan_mobile_settings', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const handleSaveAllMobile = () => {
    try {
      localStorage.setItem('moliaan_mobile_settings', JSON.stringify(mobileSettingsState));
      showToast('All 165 settings saved successfully!');
    } catch (e) {
      showToast('Settings saved locally.');
    }
  };

  const handleResetMobileDefaults = () => {
    if (window.confirm('Reset all 165 settings to hotel system defaults?')) {
      setMobileSettingsState(INITIAL_SETTINGS_STATE);
      try {
        localStorage.setItem('moliaan_mobile_settings', JSON.stringify(INITIAL_SETTINGS_STATE));
        showToast('All settings reset to defaults.');
      } catch (e) {
        showToast('Reset completed.');
      }
    }
  };

  // Search matches across all 165 settings items
  const searchMatchingItems = useMemo(() => {
    const q = (mobileSearchQuery || '').trim().toLowerCase();
    if (!q) return [];
    const results = [];
    MOBILE_SETTINGS_CATEGORIES.forEach((cat) => {
      cat.sections.forEach((sec) => {
        sec.items.forEach((item) => {
          if (
            item.label.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.key.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
          ) {
            results.push({
              ...item,
              categoryId: cat.id,
              categoryTitle: cat.title,
            });
          }
        });
      });
    });
    return results;
  }, [mobileSearchQuery]);

  // Filtered categories with match counts
  const filteredCategories = useMemo(() => {
    const q = (mobileSearchQuery || '').trim().toLowerCase();
    if (!q) return MOBILE_SETTINGS_CATEGORIES;
    return MOBILE_SETTINGS_CATEGORIES.map((cat) => {
      let matches = 0;
      cat.sections.forEach((sec) => {
        sec.items.forEach((item) => {
          if (
            item.label.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.key.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
          ) {
            matches++;
          }
        });
      });
      return matches > 0 || cat.title.toLowerCase().includes(q)
        ? { ...cat, matchingCount: matches }
        : null;
    }).filter(Boolean);
  }, [mobileSearchQuery]);

  // Active Quadrant Object
  const currentQuadrant = useMemo(() => {
    return SETTINGS_QUADRANTS.find((q) => q.id === activeCardId) || SETTINGS_QUADRANTS[0];
  }, [activeCardId]);

  // Is active quadrant restricted for GM role
  const isCardRestricted = useMemo(() => {
    return currentQuadrant.role === 'Admin' && activeRole === 'GM' && !isPinUnlocked;
  }, [currentQuadrant, activeRole, isPinUnlocked]);

  // Open Drawer Helper
  const handleOpenDrawer = (cardId, subItemId = null) => {
    // If Hotel & Property Settings card is clicked, navigate directly to full 4-tab suite
    if (cardId === 0) {
      const tabMap = {
        hotelInfo: 'HOTEL_INFO',
        currencyTax: 'TAX_CURRENCY',
        printTemplates: 'PRINT_TEMPLATES',
        businessHours: 'BUSINESS_HOURS',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'HOTEL_INFO';
      navigate('/settings/hotel-property', { state: { tab: targetTab } });
      return;
    }

    // If Room Settings card is clicked, navigate directly to full 4-tab suite
    if (cardId === 1) {
      if (subItemId === 'roomRates') {
        navigate('/settings/room-rates');
        return;
      }
      const tabMap = {
        roomTypes: 'ROOM_TYPES',
        pricingRules: 'PRICING_RULES',
        amenities: 'AMENITIES',
        floorWing: 'FLOOR_WING',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'ROOM_TYPES';
      navigate('/settings/rooms', { state: { tab: targetTab } });
      return;
    }

    // If Restaurant & POS Settings card is clicked, navigate directly to full 4-tab suite
    if (cardId === 2) {
      const tabMap = {
        tableLayout: 'TABLE_SECTIONS',
        kitchenKDS: 'KDS_STATIONS',
        menuCategories: 'MENU_CATEGORIES',
        taxesCharges: 'TAX_CHARGES',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'TABLE_SECTIONS';
      navigate('/settings/restaurant-pos', { state: { tab: targetTab } });
      return;
    }

    // If Inventory Settings card is clicked, navigate directly to full 4-tab suite
    if (cardId === 3) {
      const tabMap = {
        unitMeasures: 'UNIT_MEASURES',
        parLevels: 'PAR_ALERTS',
        suppliersVendors: 'VENDORS',
        stockCategories: 'STOCK_CATEGORIES',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'UNIT_MEASURES';
      navigate('/settings/inventory', { state: { tab: targetTab } });
      return;
    }

    // If Payment & Billing Settings card is clicked (cardId === 4), navigate directly to full 4-tab suite
    if (cardId === 4) {
      const tabMap = {
        paymentGateways: 'GATEWAYS',
        taxInvoicing: 'TAX_INVOICING',
        paymentModes: 'PAYMENT_MODES',
        folioRules: 'FOLIO_RULES',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'GATEWAYS';
      navigate('/settings/payments', { state: { tab: targetTab } });
      return;
    }

    // If Guest & Reservation Settings card is clicked (cardId === 5), navigate directly to full 4-tab suite
    if (cardId === 5) {
      const tabMap = {
        idProof: 'ID_PROOF',
        cancellation: 'CANCELLATION',
        loyaltyVIP: 'LOYALTY_VIP',
        bookingChannels: 'BOOKING_CHANNELS',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'ID_PROOF';
      navigate('/settings/guest-reservations', { state: { tab: targetTab } });
      return;
    }

    // If Housekeeping Settings card is clicked (cardId === 6), navigate directly to full 4-tab suite
    if (cardId === 6) {
      const tabMap = {
        cleaningChecklist: 'CLEANING_CHECKLIST',
        shiftAllocation: 'SHIFT_ALLOCATION',
        turnaroundTimers: 'TURNAROUND_TIMERS',
        linenSupplies: 'LINEN_SUPPLIES',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'CLEANING_CHECKLIST';
      navigate('/settings/housekeeping-settings', { state: { tab: targetTab } });
      return;
    }

    // If Maintenance Settings card is clicked (cardId === 7), navigate directly to full 4-tab suite
    if (cardId === 7) {
      const tabMap = {
        defectCategories: 'DEFECT_CATEGORIES',
        assetAMC: 'ASSET_AMC',
        preventiveSchedules: 'PREVENTIVE_SCHEDULES',
        technicianTeams: 'TECHNICIAN_TEAMS',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'DEFECT_CATEGORIES';
      navigate('/settings/maintenance-settings', { state: { tab: targetTab } });
      return;
    }

    // If Staff & Security Settings card is clicked (cardId === 8), navigate directly to full 4-tab suite
    if (cardId === 8) {
      const tabMap = {
        roleAccess: 'ROLE_MATRIX',
        sessionTimeout: 'SESSION_TIMEOUT',
        twoFactorAuth: 'TWO_FACTOR_AUTH',
        auditLogs: 'AUDIT_LOGS',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'ROLE_MATRIX';
      navigate('/settings/staff-security', { state: { tab: targetTab } });
      return;
    }

    // If Notification Settings card is clicked (cardId === 9), navigate directly to full 4-tab suite
    if (cardId === 9) {
      const tabMap = {
        smsWhatsApp: 'SMS_WHATSAPP',
        emailSMTP: 'EMAIL_SMTP',
        pushAlerts: 'PUSH_ALERTS',
        staffTriggers: 'STAFF_TRIGGERS',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'SMS_WHATSAPP';
      navigate('/settings/notifications', { state: { tab: targetTab } });
      return;
    }

    // If System Preferences card is clicked (cardId === 10), navigate directly to full 4-tab suite
    if (cardId === 10) {
      const tabMap = {
        dbBackup: 'DB_BACKUP',
        langDateFormat: 'LANG_DATE_FORMAT',
        timezoneCurrency: 'TIMEZONE_CURRENCY',
        debugHealth: 'DEBUG_HEALTH',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'DB_BACKUP';
      navigate('/settings/system-preferences', { state: { tab: targetTab } });
      return;
    }

    // If Integration & API card is clicked (cardId === 11), navigate directly to full 4-tab suite
    if (cardId === 11) {
      const tabMap = {
        channelManager: 'CHANNEL_MANAGER',
        doorLockSystem: 'DOOR_LOCKS',
        webhooks: 'WEBHOOKS',
        posHardware: 'POS_HARDWARE',
      };
      const targetTab = (subItemId && tabMap[subItemId]) ? tabMap[subItemId] : 'CHANNEL_MANAGER';
      navigate('/settings/integrations', { state: { tab: targetTab } });
      return;
    }

    setActiveCardId(cardId);
    const quad = SETTINGS_QUADRANTS.find((q) => q.id === cardId);
    if (subItemId) {
      setActiveSubItemId(subItemId);
    } else if (quad && quad.items && quad.items[0]) {
      setActiveSubItemId(quad.items[0].id);
    }
    setDrawerOpen(true);
    setIsPinUnlocked(false);
    setAdminPin('');
  };

  // Close Drawer Helper
  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setIsPinUnlocked(false);
    setAdminPin('');
  };

  // Update specific setting value helper & auto-persist
  const updateSetting = (quadKey, subKey, field, val) => {
    setConfigData((prev) => {
      const updated = {
        ...prev,
        [quadKey]: {
          ...prev[quadKey],
          [subKey]: {
            ...prev[quadKey]?.[subKey],
            [field]: val,
          },
        },
      };

      // Also sync top-level flat convenience keys if present
      if (field in updated) {
        updated[field] = val;
      }

      try {
        localStorage.setItem('moliaan_settings_data', JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed saving settings to localStorage', err);
      }
      return updated;
    });
  };

  // Save Settings from Drawer
  const handleSaveSettings = () => {
    try {
      localStorage.setItem('moliaan_settings_data', JSON.stringify(configData));
    } catch (e) {
      console.warn(e);
    }
    showToast(`✓ All configurations for "${currentQuadrant.title}" successfully saved!`);
    handleCloseDrawer();
  };

  // Reset Active Quadrant to Defaults
  const handleResetQuadrant = () => {
    const defaultQuadState = INITIAL_CONFIG_STATE[currentQuadrant.key];
    if (defaultQuadState) {
      setConfigData((prev) => {
        const next = {
          ...prev,
          [currentQuadrant.key]: JSON.parse(JSON.stringify(defaultQuadState)),
        };
        try {
          localStorage.setItem('moliaan_settings_data', JSON.stringify(next));
        } catch (e) {}
        return next;
      });
      showToast(`Reverted "${currentQuadrant.title}" to factory defaults.`);
    }
  };

  // Filter quadrants by search query
  const filteredQuadrants = useMemo(() => {
    if (!searchQuery.trim()) return SETTINGS_QUADRANTS;
    const q = searchQuery.toLowerCase().trim();
    return SETTINGS_QUADRANTS.map((quad) => {
      const matchTitle = quad.title.toLowerCase().includes(q) || quad.desc.toLowerCase().includes(q);
      const matchedItems = quad.items.filter(
        (it) => it.name.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q)
      );
      return {
        ...quad,
        isMatched: matchTitle || matchedItems.length > 0,
        matchedItemIds: matchedItems.map((m) => m.id),
      };
    });
  }, [searchQuery]);

  const searchMatchCount = useMemo(() => {
    if (!searchQuery.trim()) return 0;
    return filteredQuadrants.filter((q) => q.isMatched).length;
  }, [filteredQuadrants, searchQuery]);

  /* =========================================================================
   * SPATIAL KEYBOARD ENGINE (100% Mouse-Free Arrow Traversal)
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Esc Key
      if (e.key === 'Escape') {
        if (drawerOpen) {
          e.preventDefault();
          handleCloseDrawer();
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          if (searchInputRef.current) searchInputRef.current.blur();
          return;
        }
      }

      // 2. F8 Key: Save Settings in Drawer
      if (e.key === 'F8') {
        e.preventDefault();
        if (drawerOpen) {
          handleSaveSettings();
        } else {
          showToast('✓ All 12 configuration quadrants are active and synced.');
        }
        return;
      }

      // 3. F3 or '/' Key: Focus Search Input
      if (e.key === 'F3' || (e.key === '/' && !drawerOpen && document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
        return;
      }

      // 4. Drawer Keyboard Controls
      if (drawerOpen) {
        if (e.altKey && (e.key === 'r' || e.key === 'R')) {
          e.preventDefault();
          handleResetQuadrant();
          return;
        }

        // Cycle through sub-item tabs with ArrowLeft / ArrowRight if not typing in input
        const isTyping = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
        if (!isTyping) {
          const currentItems = currentQuadrant.items;
          const currentSubIdx = currentItems.findIndex((it) => it.id === activeSubItemId);

          if (e.key === 'ArrowRight') {
            e.preventDefault();
            const nextIdx = currentSubIdx < currentItems.length - 1 ? currentSubIdx + 1 : 0;
            setActiveSubItemId(currentItems[nextIdx].id);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            const prevIdx = currentSubIdx > 0 ? currentSubIdx - 1 : currentItems.length - 1;
            setActiveSubItemId(currentItems[prevIdx].id);
          }
        }
        return;
      }

      // 5. Grid Arrow Navigation (When Drawer is Closed)
      const isSearchFocused = document.activeElement === searchInputRef.current;
      if (isSearchFocused) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          searchInputRef.current.blur();
          setFocusedCardIdx(0);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const firstMatch = filteredQuadrants.find((q) => q.isMatched);
          if (firstMatch) {
            handleOpenDrawer(firstMatch.id);
          }
        }
        return;
      }

      // 3 Rows x 4 Columns 2D Navigation
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedCardIdx((prev) => (prev + 1) % 12);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedCardIdx((prev) => (prev - 1 + 12) % 12);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedCardIdx((prev) => (prev + 4) % 12);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedCardIdx((prev) => (prev - 4 + 12) % 12);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleOpenDrawer(focusedCardIdx);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    drawerOpen,
    focusedCardIdx,
    currentQuadrant,
    activeSubItemId,
    searchQuery,
    filteredQuadrants,
    isCardRestricted,
    configData,
  ]);

  /* =========================================================================
   * RENDER DRAWER CONTENT GENERATOR: 100% COVERAGE FOR ALL 12 QUADRANTS (48 SUB-ITEMS)
   * ========================================================================= */
  const renderDrawerBody = () => {
    // If GM is attempting to edit Admin quadrant without unlocking
    if (isCardRestricted) {
      return (
        <div className="p-6 bg-rose-50/60 border border-rose-200 rounded-2xl text-center space-y-4 animate-in fade-in zoom-in-95">
          <div className="w-12 h-12 bg-rose-100 text-rose-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 leading-tight">
              Administrator Access Required
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              This quadrant governs core server security, encryption keys, and infrastructure. General Manager role requires administrative elevation.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-rose-200/80 max-w-xs mx-auto space-y-2 text-left">
            <label className="block text-[11px] font-bold text-slate-700">
              Admin Override PIN (Default: 1234)
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                maxLength={6}
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                placeholder="Enter 1234"
                className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-center font-bold text-xs focus:outline-none focus:border-rose-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (adminPin === '1234') {
                    setIsPinUnlocked(true);
                    showToast('Admin override PIN verified! Privileges unlocked.');
                  } else {
                    showToast('Invalid PIN! Use default 1234 or switch to Administrator role.');
                  }
                }}
                className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
              >
                Unlock
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveRole('ADMIN');
                setIsPinUnlocked(true);
                showToast('Switched to Administrator Role (Full Access)');
              }}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer"
            >
              Elevate to Administrator Role
            </button>
          </div>
        </div>
      );
    }

    const currentQuadState = configData[currentQuadrant.key] || {};
    const subState = currentQuadState[activeSubItemId] || {};

    // -----------------------------------------------------------------------
    // QUADRANT 0: HOTEL & PROPERTY SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'hotelProperty') {
      if (activeSubItemId === 'hotelInfo') {
        return (
          <div className="space-y-3.5">
            <FormField label="Hotel Property Name">
              <input
                type="text"
                value={subState.propertyName || ''}
                onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'propertyName', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-semibold text-xs focus:outline-none focus:border-blue-500"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Brand / Unit Code">
                <input
                  type="text"
                  value={subState.brandCode || ''}
                  onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'brandCode', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
              <FormField label="Star Category">
                <input
                  type="text"
                  value={subState.starRating || ''}
                  onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'starRating', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Official Reception Phone">
                <input
                  type="text"
                  value={subState.contactPhone || ''}
                  onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'contactPhone', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
              <FormField label="Official Contact Email">
                <input
                  type="email"
                  value={subState.officialEmail || ''}
                  onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'officialEmail', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
            </div>
            <FormField label="Physical Address & Landmark">
              <textarea
                rows={2}
                value={subState.address || ''}
                onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'address', e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500 resize-none font-medium"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Postal PIN Code">
                <input
                  type="text"
                  value={subState.pinCode || ''}
                  onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'pinCode', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
              <FormField label="Official Website">
                <input
                  type="text"
                  value={subState.website || ''}
                  onChange={(e) => updateSetting('hotelProperty', 'hotelInfo', 'website', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'currencyTax') {
        return (
          <div className="space-y-3.5">
            <FormField label="Default Base Currency">
              <MoliaanSelect
                value={subState.currency || 'INR'}
                onChange={(val) => updateSetting('hotelProperty', 'currencyTax', 'currency', val)}
                options={CURRENCY_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Room Accommodation GST">
                <MoliaanSelect
                  value={subState.roomGSTRate || '12%'}
                  onChange={(val) => updateSetting('hotelProperty', 'currencyTax', 'roomGSTRate', val)}
                  options={ROOM_GST_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
              <FormField label="F&B Restaurant GST">
                <MoliaanSelect
                  value={subState.restaurantGSTRate || '5%'}
                  onChange={(val) => updateSetting('hotelProperty', 'currencyTax', 'restaurantGSTRate', val)}
                  options={RESTAURANT_GST_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Service Charge (%)">
                <MoliaanSelect
                  value={subState.serviceChargeRate || '5%'}
                  onChange={(val) => updateSetting('hotelProperty', 'currencyTax', 'serviceChargeRate', val)}
                  options={SERVICE_CHARGE_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
              <FormField label="Luxury Cess (%)">
                <input
                  type="text"
                  value={subState.luxuryCess || '0%'}
                  onChange={(e) => updateSetting('hotelProperty', 'currencyTax', 'luxuryCess', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
            </div>
            <ToggleRow
              label="Tax-Inclusive Pricing Mode"
              description="Automatically include GST within room rates displayed on booking engine"
              checked={!!subState.taxInclusivePricing}
              onChange={(val) => updateSetting('hotelProperty', 'currencyTax', 'taxInclusivePricing', val)}
            />
          </div>
        );
      }
      if (activeSubItemId === 'printTemplates') {
        return (
          <div className="space-y-3.5">
            <FormField label="Tax Invoice Header Greeting">
              <input
                type="text"
                value={subState.invoiceHeaderNote || ''}
                onChange={(e) => updateSetting('hotelProperty', 'printTemplates', 'invoiceHeaderNote', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
              />
            </FormField>
            <FormField label="Invoice Footer Terms & Conditions">
              <textarea
                rows={2}
                value={subState.invoiceFooterTerms || ''}
                onChange={(e) => updateSetting('hotelProperty', 'printTemplates', 'invoiceFooterTerms', e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500 resize-none"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Thermal Printer Width">
                <MoliaanSelect
                  value={subState.thermalPrinterWidth || '80mm'}
                  onChange={(val) => updateSetting('hotelProperty', 'printTemplates', 'thermalPrinterWidth', val)}
                  options={THERMAL_PRINTER_WIDTHS}
                  className="w-full text-xs"
                />
              </FormField>
              <FormField label="Auto Print KOT Copies">
                <MoliaanSelect
                  value={subState.autoPrintKOTCopies || '2 Copies'}
                  onChange={(val) => updateSetting('hotelProperty', 'printTemplates', 'autoPrintKOTCopies', val)}
                  options={KOT_COPIES_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Display Hotel GSTIN & SAC Code on Folios"
                checked={!!subState.showGSTINOnBills}
                onChange={(val) => updateSetting('hotelProperty', 'printTemplates', 'showGSTINOnBills', val)}
              />
              <ToggleRow
                label="Include Official Property Logo Watermark on PDF"
                checked={!!subState.printLogoOnInvoice}
                onChange={(val) => updateSetting('hotelProperty', 'printTemplates', 'printLogoOnInvoice', val)}
              />
              <ToggleRow
                label="Auto-Print Physical KOT Slip on Punch"
                checked={!!subState.autoPrintKOT}
                onChange={(val) => updateSetting('hotelProperty', 'printTemplates', 'autoPrintKOT', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'businessHours') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Standard Check-In Time">
                <input
                  type="time"
                  value={subState.standardCheckIn || '14:00'}
                  onChange={(e) => updateSetting('hotelProperty', 'businessHours', 'standardCheckIn', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
              <FormField label="Standard Check-Out Time">
                <input
                  type="time"
                  value={subState.standardCheckOut || '11:00'}
                  onChange={(e) => updateSetting('hotelProperty', 'businessHours', 'standardCheckOut', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Checkout Grace Period (Mins)">
                <input
                  type="number"
                  value={subState.gracePeriodMins || 30}
                  onChange={(e) => updateSetting('hotelProperty', 'businessHours', 'gracePeriodMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
              <FormField label="Early Arrival Surcharge Rate">
                <input
                  type="text"
                  value={subState.earlyCheckInSurchargeRate || '25%'}
                  onChange={(e) => updateSetting('hotelProperty', 'businessHours', 'earlyCheckInSurchargeRate', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                />
              </FormField>
            </div>
            <FormField label="Automated Night Audit Run Time">
              <input
                type="text"
                value={subState.nightAuditAutomatedTime || '03:00 AM'}
                onChange={(e) => updateSetting('hotelProperty', 'businessHours', 'nightAuditAutomatedTime', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
              />
            </FormField>
            <ToggleRow
              label="Auto-Close Financial Day at Night Audit"
              description="Roll over room charges, finalize daily ledgers and post room revenue at scheduled time"
              checked={!!subState.autoCloseDayAtNightAudit}
              onChange={(val) => updateSetting('hotelProperty', 'businessHours', 'autoCloseDayAtNightAudit', val)}
            />
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 1: ROOM SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'roomSettings') {
      if (activeSubItemId === 'roomTypes') {
        return (
          <div className="space-y-3.5">
            <FormField label="Default Preferred Room Type">
              <MoliaanSelect
                value={subState.defaultRoomType || 'Deluxe Room'}
                onChange={(val) => updateSetting('roomSettings', 'roomTypes', 'defaultRoomType', val)}
                options={ROOM_TYPE_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-3 gap-2.5">
              <FormField label="Base Adults">
                <input
                  type="number"
                  value={subState.baseAdultOccupancy || 2}
                  onChange={(e) => updateSetting('roomSettings', 'roomTypes', 'baseAdultOccupancy', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Max Extra Adults">
                <input
                  type="number"
                  value={subState.maxExtraAdults || 1}
                  onChange={(e) => updateSetting('roomSettings', 'roomTypes', 'maxExtraAdults', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Max Children">
                <input
                  type="number"
                  value={subState.maxExtraChildren || 1}
                  onChange={(e) => updateSetting('roomSettings', 'roomTypes', 'maxExtraChildren', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Base Standard Tariff (₹ / Night)">
                <input
                  type="number"
                  value={subState.baseTariff || 2800}
                  onChange={(e) => updateSetting('roomSettings', 'roomTypes', 'baseTariff', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-bold text-slate-900"
                />
              </FormField>
              <FormField label="Extra Bed Charge (₹ / Night)">
                <input
                  type="number"
                  value={subState.extraBedCharge || 800}
                  onChange={(e) => updateSetting('roomSettings', 'roomTypes', 'extraBedCharge', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-bold text-slate-900"
                />
              </FormField>
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'pricingRules') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Weekend Surge Markup Rate">
                <input
                  type="text"
                  value={subState.weekendMarkupRate || '15%'}
                  onChange={(e) => updateSetting('roomSettings', 'pricingRules', 'weekendMarkupRate', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Seasonal Peak Markup">
                <input
                  type="text"
                  value={subState.seasonalPeakMarkupRate || '25%'}
                  onChange={(e) => updateSetting('roomSettings', 'pricingRules', 'seasonalPeakMarkupRate', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Corporate Discount Rate">
                <input
                  type="text"
                  value={subState.corporateDiscountRate || '10%'}
                  onChange={(e) => updateSetting('roomSettings', 'pricingRules', 'corporateDiscountRate', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Max Spot Discount Limit">
                <input
                  type="text"
                  value={subState.maxSpotDiscountLimit || '15%'}
                  onChange={(e) => updateSetting('roomSettings', 'pricingRules', 'maxSpotDiscountLimit', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Allow Front Desk Spot Discounts"
                description="Authorizes desk agents to apply discretionary discounts up to max limit"
                checked={!!subState.allowFrontDeskSpotDiscount}
                onChange={(val) => updateSetting('roomSettings', 'pricingRules', 'allowFrontDeskSpotDiscount', val)}
              />
              <ToggleRow
                label="Enable Dynamic Demand Surge Engine"
                description="Automatically adjusts room rack rates based on real-time hotel occupancy"
                checked={!!subState.dynamicSurgePricing}
                onChange={(val) => updateSetting('roomSettings', 'pricingRules', 'dynamicSurgePricing', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'amenities') {
        const amenityKeys = [
          { key: 'freeWiFi', label: 'High-Speed Wi-Fi (100 Mbps Dedicated)' },
          { key: 'splitAC', label: 'Climate-Controlled Inverter Split AC' },
          { key: 'smartTV', label: '43-Inch 4K Android Smart TV' },
          { key: 'miniFridge', label: 'Personal Mini Refrigerator' },
          { key: 'luxuryToiletries', label: 'Moliaan Luxury Herbal Toiletries Kit' },
          { key: 'teaCoffeeMaker', label: 'Electric Kettle & Complimentary Tea Kit' },
          { key: 'jacuzziBath', label: 'En-suite Jacuzzi Hydrotherapy Bath' },
          { key: 'roomBalcony', label: 'Private Outdoor Balcony with Mountain View' },
          { key: 'ironBoard', label: 'Iron & Heavy Steam Ironing Board' },
          { key: 'electronicSafe', label: 'Digital Laptop Safe with Master Code' },
        ];
        return (
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-800 block mb-1">Room Amenities Catalog Switches</span>
            {amenityKeys.map((am) => (
              <ToggleRow
                key={am.key}
                label={am.label}
                checked={!!subState[am.key]}
                onChange={(val) => updateSetting('roomSettings', 'amenities', am.key, val)}
              />
            ))}
          </div>
        );
      }
      if (activeSubItemId === 'floorWing') {
        return (
          <div className="space-y-3.5">
            <FormField label="Registered Hotel Wings">
              <input
                type="text"
                value={subState.activeWings || ''}
                onChange={(e) => updateSetting('roomSettings', 'floorWing', 'activeWings', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
            </FormField>
            <FormField label="Total Functional Floors">
              <input
                type="number"
                value={subState.totalFloors || 4}
                onChange={(e) => updateSetting('roomSettings', 'floorWing', 'totalFloors', Number(e.target.value))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <FormField label="Keycard Encoder Protocol">
              <MoliaanSelect
                value={subState.keycardEncoderSystem || 'RFID Mifare 1K'}
                onChange={(val) => updateSetting('roomSettings', 'floorWing', 'keycardEncoderSystem', val)}
                options={KEYCARD_SYSTEM_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Auto Assign Inspected Clean Rooms First"
                checked={!!subState.autoAssignCleanRoomsFirst}
                onChange={(val) => updateSetting('roomSettings', 'floorWing', 'autoAssignCleanRoomsFirst', val)}
              />
              <ToggleRow
                label="Auto Mark Dirty on Guest Checkout"
                checked={!!subState.autoAssignRoomsOnCheckout}
                onChange={(val) => updateSetting('roomSettings', 'floorWing', 'autoAssignRoomsOnCheckout', val)}
              />
            </div>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 2: RESTAURANT & POS SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'restaurantPOS') {
      if (activeSubItemId === 'tableLayout') {
        return (
          <div className="space-y-3.5">
            <FormField label="Dining Areas & Sections">
              <input
                type="text"
                value={subState.diningSections || ''}
                onChange={(e) => updateSetting('restaurantPOS', 'tableLayout', 'diningSections', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Total Dining Tables">
                <input
                  type="number"
                  value={subState.totalDiningTables || 24}
                  onChange={(e) => updateSetting('restaurantPOS', 'tableLayout', 'totalDiningTables', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Table Hold Duration (Mins)">
                <input
                  type="number"
                  value={subState.tableHoldMins || 15}
                  onChange={(e) => updateSetting('restaurantPOS', 'tableLayout', 'tableHoldMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Default Guest Cover Count">
              <input
                type="number"
                value={subState.defaultGuestCoverCount || 4}
                onChange={(e) => updateSetting('restaurantPOS', 'tableLayout', 'defaultGuestCoverCount', Number(e.target.value))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Allow Table Merging & Splitting"
                description="Allows captains to combine adjacent tables for large family groups"
                checked={!!subState.allowTableMerging}
                onChange={(val) => updateSetting('restaurantPOS', 'tableLayout', 'allowTableMerging', val)}
              />
              <ToggleRow
                label="Require Cover Count Before Punching KOT"
                checked={!!subState.requireCoverCount}
                onChange={(val) => updateSetting('restaurantPOS', 'tableLayout', 'requireCoverCount', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'kitchenKDS') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Active KDS Screen Stations">
                <input
                  type="number"
                  value={subState.activeKDSStations || 3}
                  onChange={(e) => updateSetting('restaurantPOS', 'kitchenKDS', 'activeKDSStations', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Target Kitchen Prep SLA (Mins)">
                <input
                  type="number"
                  value={subState.targetPrepTimeMins || 18}
                  onChange={(e) => updateSetting('restaurantPOS', 'kitchenKDS', 'targetPrepTimeMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Default Primary KOT Printer Destination">
              <MoliaanSelect
                value={subState.defaultKOTPrinter || 'Kitchen Main Line (192.168.1.201)'}
                onChange={(val) => updateSetting('restaurantPOS', 'kitchenKDS', 'defaultKOTPrinter', val)}
                options={KOT_PRINTER_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Auto-Bump Ticket on Chef Dispatch"
                checked={!!subState.autoBumpOnDispatch}
                onChange={(val) => updateSetting('restaurantPOS', 'kitchenKDS', 'autoBumpOnDispatch', val)}
              />
              <ToggleRow
                label="Audio Chime Alert on Incoming KOT"
                checked={!!subState.soundAlertOnNewKOT}
                onChange={(val) => updateSetting('restaurantPOS', 'kitchenKDS', 'soundAlertOnNewKOT', val)}
              />
              <ToggleRow
                label="Simultaneous Physical KOT Slip Printing"
                checked={!!subState.autoPrintKOT}
                onChange={(val) => updateSetting('restaurantPOS', 'kitchenKDS', 'autoPrintKOT', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'menuCategories') {
        return (
          <div className="space-y-3.5">
            <FormField label="Active Dining Categories (Comma Separated)">
              <textarea
                rows={3}
                value={subState.activeCategories || ''}
                onChange={(e) => updateSetting('restaurantPOS', 'menuCategories', 'activeCategories', e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500 font-medium"
              />
            </FormField>
            <div className="space-y-2">
              <ToggleRow
                label="Display Dietary Icons (Veg / Non-Veg / Vegan)"
                checked={!!subState.displayDietaryIcons}
                onChange={(val) => updateSetting('restaurantPOS', 'menuCategories', 'displayDietaryIcons', val)}
              />
              <ToggleRow
                label="Auto-Hide Out of Stock Menu Items from POS"
                checked={!!subState.autoHideOutOfStock}
                onChange={(val) => updateSetting('restaurantPOS', 'menuCategories', 'autoHideOutOfStock', val)}
              />
              <ToggleRow
                label="Allow Chef Complimentary Items"
                checked={!!subState.allowChefComplimentary}
                onChange={(val) => updateSetting('restaurantPOS', 'menuCategories', 'allowChefComplimentary', val)}
              />
              <ToggleRow
                label="Split Bar & Alcohol Orders into Separate KOT"
                checked={!!subState.splitBarKOT}
                onChange={(val) => updateSetting('restaurantPOS', 'menuCategories', 'splitBarKOT', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'taxesCharges') {
        return (
          <div className="space-y-3.5">
            <FormField label="F&B Service Charge Percentage">
              <MoliaanSelect
                value={subState.serviceChargePercent || '5%'}
                onChange={(val) => updateSetting('restaurantPOS', 'taxesCharges', 'serviceChargePercent', val)}
                options={SERVICE_CHARGE_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Apply Restaurant GST (5% Standard)"
                checked={!!subState.applyRestaurantGST}
                onChange={(val) => updateSetting('restaurantPOS', 'taxesCharges', 'applyRestaurantGST', val)}
              />
              <ToggleRow
                label="Apply Discretionary Service Charge"
                checked={!!subState.applyServiceCharge}
                onChange={(val) => updateSetting('restaurantPOS', 'taxesCharges', 'applyServiceCharge', val)}
              />
              <ToggleRow
                label="Allow Cashier to Waive Service Charge on Request"
                checked={!!subState.allowWaivingServiceCharge}
                onChange={(val) => updateSetting('restaurantPOS', 'taxesCharges', 'allowWaivingServiceCharge', val)}
              />
              <ToggleRow
                label="Auto Print Settlement Receipt on Bill Pay"
                checked={!!subState.autoPrintOnSettlement}
                onChange={(val) => updateSetting('restaurantPOS', 'taxesCharges', 'autoPrintOnSettlement', val)}
              />
            </div>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 3: INVENTORY SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'inventorySettings') {
      if (activeSubItemId === 'unitMeasures') {
        return (
          <div className="space-y-3.5">
            <FormField label="Primary Unit Measures Registered">
              <input
                type="text"
                value={subState.primaryUnits || ''}
                onChange={(e) => updateSetting('inventorySettings', 'unitMeasures', 'primaryUnits', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Allow Fractional Quantities (e.g., 0.250 kg)"
                checked={!!subState.allowFractionQuantities}
                onChange={(val) => updateSetting('inventorySettings', 'unitMeasures', 'allowFractionQuantities', val)}
              />
              <ToggleRow
                label="Strict Batch & Expiry Date Tracking"
                description="Requires storekeeper to enter vendor batch number and expiry on every GRN"
                checked={!!subState.strictBatchTracking}
                onChange={(val) => updateSetting('inventorySettings', 'unitMeasures', 'strictBatchTracking', val)}
              />
              <ToggleRow
                label="Auto Compute Yield & Recipe Depletion"
                checked={!!subState.autoComputeYield}
                onChange={(val) => updateSetting('inventorySettings', 'unitMeasures', 'autoComputeYield', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'parLevels') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Low Stock Alert Threshold">
                <input
                  type="text"
                  value={subState.lowStockAlertThreshold || '20%'}
                  onChange={(e) => updateSetting('inventorySettings', 'parLevels', 'lowStockAlertThreshold', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Safety Buffer Duration (Days)">
                <input
                  type="number"
                  value={subState.safetyBufferDays || 7}
                  onChange={(e) => updateSetting('inventorySettings', 'parLevels', 'safetyBufferDays', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Auto Purchase Order Reorder Point (Units)">
              <input
                type="number"
                value={subState.autoPOThreshold || 50}
                onChange={(e) => updateSetting('inventorySettings', 'parLevels', 'autoPOThreshold', Number(e.target.value))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable Low Stock In-App Dashboard Alerts"
                checked={!!subState.enableLowStockAlerts}
                onChange={(val) => updateSetting('inventorySettings', 'parLevels', 'enableLowStockAlerts', val)}
              />
              <ToggleRow
                label="Email Immediate Critical Stock Warning to Store Manager"
                checked={!!subState.emailAlertStoreManager}
                onChange={(val) => updateSetting('inventorySettings', 'parLevels', 'emailAlertStoreManager', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'suppliersVendors') {
        return (
          <div className="space-y-3.5">
            <FormField label="Default Vendor Payment Terms">
              <MoliaanSelect
                value={subState.defaultPaymentTerms || 'Net 30 Days'}
                onChange={(val) => updateSetting('inventorySettings', 'suppliersVendors', 'defaultPaymentTerms', val)}
                options={PAYMENT_TERMS_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Require Physical GRN Verification Before Invoice Booking"
                checked={!!subState.requireGRNBeforeBilling}
                onChange={(val) => updateSetting('inventorySettings', 'suppliersVendors', 'requireGRNBeforeBilling', val)}
              />
              <ToggleRow
                label="Require Dual Approval for POs Above ₹25,000"
                description="Demands GM or Owner sign-off before vendor PO can be issued"
                checked={!!subState.requireDualApprovalAbove25k}
                onChange={(val) => updateSetting('inventorySettings', 'suppliersVendors', 'requireDualApprovalAbove25k', val)}
              />
              <ToggleRow
                label="Enable Vendor Delivery SLA & Rating Tracking"
                checked={!!subState.enableVendorSLATracking}
                onChange={(val) => updateSetting('inventorySettings', 'suppliersVendors', 'enableVendorSLATracking', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'stockCategories') {
        return (
          <div className="space-y-3.5">
            <FormField label="Active Store Departments & Categories">
              <textarea
                rows={3}
                value={subState.storeDepartments || ''}
                onChange={(e) => updateSetting('inventorySettings', 'stockCategories', 'storeDepartments', e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-500 font-medium"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable Departmental Cost Center Mapping"
                checked={!!subState.enableCategoryCostCenter}
                onChange={(val) => updateSetting('inventorySettings', 'stockCategories', 'enableCategoryCostCenter', val)}
              />
              <ToggleRow
                label="Auto-Expense Kitchen Daily Consumables"
                checked={!!subState.autoExpenseConsumables}
                onChange={(val) => updateSetting('inventorySettings', 'stockCategories', 'autoExpenseConsumables', val)}
              />
            </div>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 4: PAYMENT & BILLING SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'paymentBilling') {
      if (activeSubItemId === 'paymentGateways') {
        return (
          <div className="space-y-3.5">
            <FormField label="Primary Online Payment Gateway">
              <MoliaanSelect
                value={subState.primaryGateway || 'Razorpay Payment Gateway'}
                onChange={(val) => updateSetting('paymentBilling', 'paymentGateways', 'primaryGateway', val)}
                options={PAYMENT_GATEWAY_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <FormField label="Live Gateway Key ID">
              <input
                type="text"
                value={subState.paymentGatewayKey || ''}
                onChange={(e) => updateSetting('paymentBilling', 'paymentGateways', 'paymentGatewayKey', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <FormField label="Dynamic UPI QR Soundbox Integration">
              <MoliaanSelect
                value={subState.upiDynamicQRMode || 'Paytm Soundbox + Dynamic Screen QR'}
                onChange={(val) => updateSetting('paymentBilling', 'paymentGateways', 'upiDynamicQRMode', val)}
                options={UPI_QR_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable Credit Card Processing Convenience Fee"
                checked={!!subState.enableCreditCardSurcharge}
                onChange={(val) => updateSetting('paymentBilling', 'paymentGateways', 'enableCreditCardSurcharge', val)}
              />
              <ToggleRow
                label="Gateway Test Sandbox Mode (Simulated Charges)"
                checked={!!subState.testSandboxMode}
                onChange={(val) => updateSetting('paymentBilling', 'paymentGateways', 'testSandboxMode', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'taxInvoicing') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Invoice Numbering Prefix">
                <input
                  type="text"
                  value={subState.invoicePrefix || 'ABCG/26-27/'}
                  onChange={(e) => updateSetting('paymentBilling', 'taxInvoicing', 'invoicePrefix', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Starting Invoice Number">
                <input
                  type="number"
                  value={subState.startingInvoiceNumber || 1001}
                  onChange={(e) => updateSetting('paymentBilling', 'taxInvoicing', 'startingInvoiceNumber', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Registered Hotel GSTIN">
              <input
                type="text"
                value={subState.hotelGSTIN || ''}
                onChange={(e) => updateSetting('paymentBilling', 'taxInvoicing', 'hotelGSTIN', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs uppercase"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="SAC Code: Room Accommodation">
                <input
                  type="text"
                  value={subState.sacCodeAccommodation || '996311'}
                  onChange={(e) => updateSetting('paymentBilling', 'taxInvoicing', 'sacCodeAccommodation', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="SAC Code: F&B Dining">
                <input
                  type="text"
                  value={subState.sacCodeRestaurant || '996331'}
                  onChange={(e) => updateSetting('paymentBilling', 'taxInvoicing', 'sacCodeRestaurant', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
            <ToggleRow
              label="Enable Government E-Invoicing & B2B QR Integration"
              checked={!!subState.eInvoiceEnabled}
              onChange={(val) => updateSetting('paymentBilling', 'taxInvoicing', 'eInvoiceEnabled', val)}
            />
          </div>
        );
      }
      if (activeSubItemId === 'paymentModes') {
        return (
          <div className="space-y-3.5">
            <FormField label="PAN Card Mandatory Above Cash Limit (₹)">
              <input
                type="number"
                value={subState.maxCashLimitWithoutPAN || 199999}
                onChange={(e) => updateSetting('paymentBilling', 'paymentModes', 'maxCashLimitWithoutPAN', Number(e.target.value))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-bold"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Accept Cash Payments"
                checked={!!subState.allowCash}
                onChange={(val) => {
                  updateSetting('paymentBilling', 'paymentModes', 'allowCash', val);
                  updateSetting('paymentBilling', 'paymentModes', 'enableCash', val);
                }}
              />
              <ToggleRow
                label="Accept UPI & Dynamic Screen QR"
                checked={!!subState.allowUPI}
                onChange={(val) => {
                  updateSetting('paymentBilling', 'paymentModes', 'allowUPI', val);
                  updateSetting('paymentBilling', 'paymentModes', 'enableUPI', val);
                }}
              />
              <ToggleRow
                label="Accept Credit & Debit Card Payments"
                checked={!!subState.enableCard}
                onChange={(val) => updateSetting('paymentBilling', 'paymentModes', 'enableCard', val)}
              />
              <ToggleRow
                label="Allow Corporate Direct Billing (City Ledger)"
                checked={!!subState.allowCorporateBilling}
                onChange={(val) => updateSetting('paymentBilling', 'paymentModes', 'allowCorporateBilling', val)}
              />
              <ToggleRow
                label="Allow Bank Transfer (NEFT/RTGS) & Cheque"
                checked={!!subState.allowBankTransferCheque}
                onChange={(val) => updateSetting('paymentBilling', 'paymentModes', 'allowBankTransferCheque', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'folioRules') {
        return (
          <div className="space-y-3.5">
            <FormField label="Minimum Required Advance Deposit at Check-in">
              <MoliaanSelect
                value={subState.minAdvanceDepositRate || '50%'}
                onChange={(val) => updateSetting('paymentBilling', 'folioRules', 'minAdvanceDepositRate', val)}
                options={MIN_ADVANCE_DEPOSIT_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Auto Round-Off Total Bill to Nearest Rupee"
                checked={!!subState.autoRoundOffPaise}
                onChange={(val) => updateSetting('paymentBilling', 'folioRules', 'autoRoundOffPaise', val)}
              />
              <ToggleRow
                label="Enable Multiple Split Folios per Room"
                checked={!!subState.enableSplitFolio}
                onChange={(val) => updateSetting('paymentBilling', 'folioRules', 'enableSplitFolio', val)}
              />
              <ToggleRow
                label="Enforce Mandatory Advance Deposit at Check-In"
                checked={!!subState.mandatoryAdvanceDepositCheckIn}
                onChange={(val) => updateSetting('paymentBilling', 'folioRules', 'mandatoryAdvanceDepositCheckIn', val)}
              />
              <ToggleRow
                label="Auto-Close Zero Balance Folios on Checkout"
                checked={!!subState.autoCloseZeroBalanceFolios}
                onChange={(val) => updateSetting('paymentBilling', 'folioRules', 'autoCloseZeroBalanceFolios', val)}
              />
            </div>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 5: GUEST & RESERVATION SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'guestReservation') {
      if (activeSubItemId === 'idProof') {
        return (
          <div className="space-y-3.5">
            <FormField label="Permitted Government ID Types">
              <input
                type="text"
                value={subState.allowedIDTypes || ''}
                onChange={(e) => updateSetting('guestReservation', 'idProof', 'allowedIDTypes', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Mandatory Government Photo ID at Check-In"
                description="Front desk cannot finalize check-in without scanning ID document"
                checked={!!subState.mandatoryGovtIDAtCheckIn}
                onChange={(val) => {
                  updateSetting('guestReservation', 'idProof', 'mandatoryGovtIDAtCheckIn', val);
                  updateSetting('guestReservation', 'idProof', 'requireIDProofOnCheckin', val);
                }}
              />
              <ToggleRow
                label="Webcam Live Photo Capture on Arrival"
                checked={!!subState.captureIDPhotoWebcam}
                onChange={(val) => updateSetting('guestReservation', 'idProof', 'captureIDPhotoWebcam', val)}
              />
              <ToggleRow
                label="Mandatory Form-C for Foreign Guests"
                checked={!!subState.requireForeignGuestFormC}
                onChange={(val) => updateSetting('guestReservation', 'idProof', 'requireForeignGuestFormC', val)}
              />
              <ToggleRow
                label="Digital Signature Pad on Guest Registration Card"
                checked={!!subState.enableDigitalGuestSignature}
                onChange={(val) => updateSetting('guestReservation', 'idProof', 'enableDigitalGuestSignature', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'cancellation') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Free Cancellation Window">
                <MoliaanSelect
                  value={subState.freeCancellationWindowHours || 24}
                  onChange={(val) => updateSetting('guestReservation', 'cancellation', 'freeCancellationWindowHours', Number(val))}
                  options={CANCELLATION_WINDOW_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
              <FormField label="Late Cancellation Fee">
                <input
                  type="text"
                  value={subState.standardCancellationCharge || '50%'}
                  onChange={(e) => updateSetting('guestReservation', 'cancellation', 'standardCancellationCharge', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Allow Guest Online Self-Cancellation"
                checked={!!subState.allowGuestCancellation}
                onChange={(val) => updateSetting('guestReservation', 'cancellation', 'allowGuestCancellation', val)}
              />
              <ToggleRow
                label="Enable Non-Refundable Discount Rate Plan"
                checked={!!subState.nonRefundableRatePlanEnabled}
                onChange={(val) => updateSetting('guestReservation', 'cancellation', 'nonRefundableRatePlanEnabled', val)}
              />
              <ToggleRow
                label="Auto Refund to Original Payment Source"
                checked={!!subState.autoRefundToOriginalSource}
                onChange={(val) => updateSetting('guestReservation', 'cancellation', 'autoRefundToOriginalSource', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'loyaltyVIP') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-3 gap-2.5">
              <FormField label="Points / ₹100">
                <input
                  type="number"
                  value={subState.pointsPer100Spent || 10}
                  onChange={(e) => updateSetting('guestReservation', 'loyaltyVIP', 'pointsPer100Spent', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Silver Tier Spend (₹)">
                <input
                  type="number"
                  value={subState.silverTierThreshold || 25000}
                  onChange={(e) => updateSetting('guestReservation', 'loyaltyVIP', 'silverTierThreshold', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Gold VIP Spend (₹)">
                <input
                  type="number"
                  value={subState.goldTierThreshold || 75000}
                  onChange={(e) => updateSetting('guestReservation', 'loyaltyVIP', 'goldTierThreshold', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable Moliaan Club Guest Rewards Program"
                checked={!!subState.enableMoliaanClubRewards}
                onChange={(val) => updateSetting('guestReservation', 'loyaltyVIP', 'enableMoliaanClubRewards', val)}
              />
              <ToggleRow
                label="Complimentary Daily Breakfast for Gold VIP Tier"
                checked={!!subState.complimentaryBreakfastForVIP}
                onChange={(val) => updateSetting('guestReservation', 'loyaltyVIP', 'complimentaryBreakfastForVIP', val)}
              />
              <ToggleRow
                label="Priority Free Room Upgrade Subject to Availability"
                checked={!!subState.vipFreeRoomUpgrade}
                onChange={(val) => updateSetting('guestReservation', 'loyaltyVIP', 'vipFreeRoomUpgrade', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'bookingChannels') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Walk-In Direct Discount">
                <input
                  type="text"
                  value={subState.directWalkInDiscountRate || '5%'}
                  onChange={(e) => updateSetting('guestReservation', 'bookingChannels', 'directWalkInDiscountRate', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Max Advance Booking Horizon">
                <MoliaanSelect
                  value={subState.maxAdvanceBookingDays || 180}
                  onChange={(val) => updateSetting('guestReservation', 'bookingChannels', 'maxAdvanceBookingDays', Number(val))}
                  options={ADVANCE_HORIZON_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable Online OTA Channel Integrations (MakeMyTrip, Booking.com, Agoda)"
                checked={!!subState.enableOTAChannels}
                onChange={(val) => updateSetting('guestReservation', 'bookingChannels', 'enableOTAChannels', val)}
              />
              <ToggleRow
                label="Auto-Confirm Instant Guaranteed Direct Bookings"
                checked={!!subState.autoConfirmDirectBookings}
                onChange={(val) => updateSetting('guestReservation', 'bookingChannels', 'autoConfirmDirectBookings', val)}
              />
            </div>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 6: HOUSEKEEPING SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'housekeepingSettings') {
      if (activeSubItemId === 'cleaningChecklist') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Departure Deep Clean Steps">
                <input
                  type="number"
                  value={subState.departureDeepCleanSteps || 18}
                  onChange={(e) => updateSetting('housekeepingSettings', 'cleaningChecklist', 'departureDeepCleanSteps', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Stayover Express Steps">
                <input
                  type="number"
                  value={subState.stayoverExpressCleanSteps || 8}
                  onChange={(e) => updateSetting('housekeepingSettings', 'cleaningChecklist', 'stayoverExpressCleanSteps', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Auto Set Room Clean Status upon Housekeeper Completion"
                checked={!!subState.autoCleanStatus}
                onChange={(val) => updateSetting('housekeepingSettings', 'cleaningChecklist', 'autoCleanStatus', val)}
              />
              <ToggleRow
                label="Mandatory Supervisor Inspection Before Room is Ready"
                checked={!!subState.mandatorySupervisorInspection}
                onChange={(val) => updateSetting('housekeepingSettings', 'cleaningChecklist', 'mandatorySupervisorInspection', val)}
              />
              <ToggleRow
                label="Require Housekeeper Cleanliness Photo Evidence"
                checked={!!subState.requireRoomPhotoUpload}
                onChange={(val) => updateSetting('housekeepingSettings', 'cleaningChecklist', 'requireRoomPhotoUpload', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'shiftAllocation') {
        return (
          <div className="space-y-3.5">
            <FormField label="Morning Shift Hours">
              <input
                type="text"
                value={subState.morningShiftHours || '07:00 AM - 03:30 PM'}
                onChange={(e) => updateSetting('housekeepingSettings', 'shiftAllocation', 'morningShiftHours', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <FormField label="Evening Shift Hours">
              <input
                type="text"
                value={subState.eveningShiftHours || '03:00 PM - 11:30 PM'}
                onChange={(e) => updateSetting('housekeepingSettings', 'shiftAllocation', 'eveningShiftHours', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <FormField label="Night Shift Hours">
              <input
                type="text"
                value={subState.nightShiftHours || '11:00 PM - 07:30 AM'}
                onChange={(e) => updateSetting('housekeepingSettings', 'shiftAllocation', 'nightShiftHours', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Max Rooms / Attendant">
                <input
                  type="number"
                  value={subState.maxRoomsPerAttendant || 14}
                  onChange={(e) => updateSetting('housekeepingSettings', 'shiftAllocation', 'maxRoomsPerAttendant', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <div className="pt-4">
                <ToggleRow
                  label="Auto Distribute Dirty Rooms"
                  checked={!!subState.autoDistributeDirtyRooms}
                  onChange={(val) => updateSetting('housekeepingSettings', 'shiftAllocation', 'autoDistributeDirtyRooms', val)}
                />
              </div>
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'turnaroundTimers') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Standard Room SLA (Mins)">
                <input
                  type="number"
                  value={subState.standardRoomCleanMins || 25}
                  onChange={(e) => updateSetting('housekeepingSettings', 'turnaroundTimers', 'standardRoomCleanMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Executive Suite SLA (Mins)">
                <input
                  type="number"
                  value={subState.suiteRoomCleanMins || 45}
                  onChange={(e) => updateSetting('housekeepingSettings', 'turnaroundTimers', 'suiteRoomCleanMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Supervisor Alert Overdue (Mins)">
                <input
                  type="number"
                  value={subState.supervisorAlertOverdueMins || 35}
                  onChange={(e) => updateSetting('housekeepingSettings', 'turnaroundTimers', 'supervisorAlertOverdueMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Rush Clean Timer (Mins)">
                <input
                  type="number"
                  value={subState.rushCleanTimerMins || 15}
                  onChange={(e) => updateSetting('housekeepingSettings', 'turnaroundTimers', 'rushCleanTimerMins', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <ToggleRow
              label="Evening Turn-Down Service Reminder Alert"
              description="Broadcasts 18:00 notification to evening attendants for chocolates and fresh water"
              checked={!!subState.turnDownServiceReminder}
              onChange={(val) => updateSetting('housekeepingSettings', 'turnaroundTimers', 'turnDownServiceReminder', val)}
            />
          </div>
        );
      }
      if (activeSubItemId === 'linenSupplies') {
        return (
          <div className="space-y-3.5">
            <FormField label="Standard Bed Linen Change Frequency">
              <MoliaanSelect
                value={subState.linenChangeFrequency || 'Every 2 Days (Daily on Request)'}
                onChange={(val) => updateSetting('housekeepingSettings', 'linenSupplies', 'linenChangeFrequency', val)}
                options={LINEN_FREQUENCY_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-3 gap-2.5">
              <FormField label="Bath Towel Par">
                <input
                  type="number"
                  value={subState.bathTowelParPerGuest || 2}
                  onChange={(e) => updateSetting('housekeepingSettings', 'linenSupplies', 'bathTowelParPerGuest', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Hand Towel Par">
                <input
                  type="number"
                  value={subState.handTowelParPerGuest || 1}
                  onChange={(e) => updateSetting('housekeepingSettings', 'linenSupplies', 'handTowelParPerGuest', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Floor Mat Par">
                <input
                  type="number"
                  value={subState.floorMatParPerBath || 1}
                  onChange={(e) => updateSetting('housekeepingSettings', 'linenSupplies', 'floorMatParPerBath', Number(e.target.value))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <ToggleRow
              label="Auto Deduct Linen Par upon Room Allocation"
              checked={!!subState.autoDeductLinenPar}
              onChange={(val) => updateSetting('housekeepingSettings', 'linenSupplies', 'autoDeductLinenPar', val)}
            />
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 7: MAINTENANCE SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'maintenanceSettings') {
      if (activeSubItemId === 'defectCategories') {
        return (
          <div className="space-y-3.5">
            <FormField label="Active Maintenance Defect Classifications">
              <input
                type="text"
                value={subState.activeClassifications || ''}
                onChange={(e) => updateSetting('maintenanceSettings', 'defectCategories', 'activeClassifications', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
            </FormField>
            <FormField label="Default New Ticket Priority Level">
              <MoliaanSelect
                value={subState.defaultPriorityLevel || 'Medium'}
                onChange={(val) => updateSetting('maintenanceSettings', 'defectCategories', 'defaultPriorityLevel', val)}
                options={DEFECT_PRIORITY_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Auto-Assign Department Head on Ticket Creation"
                checked={!!subState.autoAssignDepartment}
                onChange={(val) => updateSetting('maintenanceSettings', 'defectCategories', 'autoAssignDepartment', val)}
              />
              <ToggleRow
                label="Allow In-Room Guest QR Code Defect Reporting"
                checked={!!subState.allowGuestReportViaQR}
                onChange={(val) => updateSetting('maintenanceSettings', 'defectCategories', 'allowGuestReportViaQR', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'assetAMC') {
        return (
          <div className="space-y-3.5">
            <FormField label="Passenger Elevator AMC Vendor">
              <input
                type="text"
                value={subState.elevatorAMCVendor || ''}
                onChange={(e) => updateSetting('maintenanceSettings', 'assetAMC', 'elevatorAMCVendor', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
            <FormField label="Diesel Generator Silent AMC">
              <input
                type="text"
                value={subState.generatorAMCVendor || ''}
                onChange={(e) => updateSetting('maintenanceSettings', 'assetAMC', 'generatorAMCVendor', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
            <FormField label="Commercial RO Water Plant Partner">
              <input
                type="text"
                value={subState.commercialROVendor || ''}
                onChange={(e) => updateSetting('maintenanceSettings', 'assetAMC', 'commercialROVendor', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Central HVAC AMC Vendor">
                <input
                  type="text"
                  value={subState.hvacMaintenanceVendor || 'Daikin VRV Technical Services'}
                  onChange={(e) => updateSetting('maintenanceSettings', 'assetAMC', 'hvacMaintenanceVendor', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </FormField>
              <FormField label="Annual Fire Safety Audit Due">
                <input
                  type="text"
                  value={subState.fireSafetyAuditDueDate || '15 Nov 2026'}
                  onChange={(e) => updateSetting('maintenanceSettings', 'assetAMC', 'fireSafetyAuditDueDate', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'preventiveSchedules') {
        return (
          <div className="space-y-3.5">
            <FormField label="AC Filter Wash & Chemical Cleaning">
              <MoliaanSelect
                value={subState.acFilterWashFrequency || 'Every 30 Days'}
                onChange={(val) => updateSetting('maintenanceSettings', 'preventiveSchedules', 'acFilterWashFrequency', val)}
                options={AC_FILTER_CLEAN_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <FormField label="Overhead Water Reservoir Clean Frequency">
              <MoliaanSelect
                value={subState.overheadTankCleanFrequency || 'Every 90 Days'}
                onChange={(val) => updateSetting('maintenanceSettings', 'preventiveSchedules', 'overheadTankCleanFrequency', val)}
                options={OVERHEAD_TANK_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Generator Load Test">
                <input
                  type="text"
                  value={subState.generatorLoadTestFrequency || 'Weekly on Monday'}
                  onChange={(e) => updateSetting('maintenanceSettings', 'preventiveSchedules', 'generatorLoadTestFrequency', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </FormField>
              <FormField label="Pest Control Frequency">
                <input
                  type="text"
                  value={subState.pestControlFrequency || 'Fortnightly'}
                  onChange={(e) => updateSetting('maintenanceSettings', 'preventiveSchedules', 'pestControlFrequency', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </FormField>
            </div>
            <ToggleRow
              label="Enable Automated Preventive Task Scheduling Engine"
              checked={!!subState.preventiveMaintenanceSchedule}
              onChange={(val) => updateSetting('maintenanceSettings', 'preventiveSchedules', 'preventiveMaintenanceSchedule', val)}
            />
          </div>
        );
      }
      if (activeSubItemId === 'technicianTeams') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="In-House Duty Technicians">
                <input
                  type="number"
                  value={subState.internalTechniciansCount || 4}
                  onChange={(e) => updateSetting('maintenanceSettings', 'technicianTeams', 'internalTechniciansCount', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Max SLA Resolution (Hours)">
                <input
                  type="number"
                  value={subState.maxSLAResolutionHours || 4}
                  onChange={(e) => updateSetting('maintenanceSettings', 'technicianTeams', 'maxSLAResolutionHours', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Allow Front Desk Direct Urgent Ticket Dispatch"
                checked={!!subState.allowFrontDeskDirectTickets}
                onChange={(val) => updateSetting('maintenanceSettings', 'technicianTeams', 'allowFrontDeskDirectTickets', val)}
              />
              <ToggleRow
                label="Instant SMS to Duty Engineer on High Priority"
                checked={!!subState.autoSMSTechnicianHighPriority}
                onChange={(val) => updateSetting('maintenanceSettings', 'technicianTeams', 'autoSMSTechnicianHighPriority', val)}
              />
              <ToggleRow
                label="Auto-Dispatch Critical Tickets to Standby Team"
                checked={!!subState.autoDispatchCriticalTickets}
                onChange={(val) => updateSetting('maintenanceSettings', 'technicianTeams', 'autoDispatchCriticalTickets', val)}
              />
            </div>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 8: STAFF & SECURITY SETTINGS [Admin Protected]
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'staffSecurity') {
      if (activeSubItemId === 'roleAccess') {
        return (
          <div className="space-y-3.5">
            <FormField label="Default Role Assigned to New Staff Accounts">
              <MoliaanSelect
                value={subState.defaultRoleForNewStaff || 'Front Office'}
                onChange={(val) => updateSetting('staffSecurity', 'roleAccess', 'defaultRoleForNewStaff', val)}
                options={ROLE_DEFAULT_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Strict Departmental Workspace Isolation"
                description="Prevents restaurant POS attendants from reading front desk folios"
                checked={!!subState.strictDepartmentIsolation}
                onChange={(val) => updateSetting('staffSecurity', 'roleAccess', 'strictDepartmentIsolation', val)}
              />
              <ToggleRow
                label="Require Manager PIN for KOT & Invoice Voids"
                description="Forces dual-authorization before any bill modification or item cancel"
                checked={!!subState.dualApprovalForBillingVoids}
                onChange={(val) => updateSetting('staffSecurity', 'roleAccess', 'dualApprovalForBillingVoids', val)}
              />
              <ToggleRow
                label="Allow General Manager Emergency Override Key"
                checked={!!subState.masterPasswordOverrideForGM}
                onChange={(val) => updateSetting('staffSecurity', 'roleAccess', 'masterPasswordOverrideForGM', val)}
              />
              <ToggleRow
                label="Allow Staff Self-Service Password Reset"
                checked={!!subState.allowStaffSelfPasswordReset}
                onChange={(val) => updateSetting('staffSecurity', 'roleAccess', 'allowStaffSelfPasswordReset', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'sessionTimeout') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Inactivity Auto-Logout (Mins)">
                <input
                  type="number"
                  value={subState.autoLogoutInactivityMins || 15}
                  onChange={(e) => {
                    updateSetting('staffSecurity', 'sessionTimeout', 'autoLogoutInactivityMins', Number(e.target.value));
                    updateSetting('staffSecurity', 'sessionTimeout', 'sessionTimeoutMinutes', Number(e.target.value));
                  }}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
              <FormField label="Max Failed Attempts">
                <input
                  type="number"
                  value={subState.maxFailedAttemptsBeforeLockout || 5}
                  onChange={(e) => updateSetting('staffSecurity', 'sessionTimeout', 'maxFailedAttemptsBeforeLockout', Number(e.target.value))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Temporary Account Lockout Cooldown (Mins)">
              <input
                type="number"
                value={subState.lockoutDurationMins || 30}
                onChange={(e) => updateSetting('staffSecurity', 'sessionTimeout', 'lockoutDurationMins', Number(e.target.value))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <ToggleRow
              label="Enforce 4-Digit Quick PIN for POS Stations"
              checked={!!subState.mandatoryPOS4DigitPIN}
              onChange={(val) => updateSetting('staffSecurity', 'sessionTimeout', 'mandatoryPOS4DigitPIN', val)}
            />
          </div>
        );
      }
      if (activeSubItemId === 'twoFactorAuth') {
        return (
          <div className="space-y-3.5">
            <FormField label="Permitted 2FA Authentication Methods">
              <MoliaanSelect
                value={subState.allowed2FAMethods || 'Google Authenticator / Authy'}
                onChange={(val) => updateSetting('staffSecurity', 'twoFactorAuth', 'allowed2FAMethods', val)}
                options={TWO_FA_METHODS_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <FormField label="Remember Trusted Workstation Browser (Days)">
              <input
                type="number"
                value={subState.rememberTrustedDeviceDays || 14}
                onChange={(e) => updateSetting('staffSecurity', 'twoFactorAuth', 'rememberTrustedDeviceDays', Number(e.target.value))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enforce Mandatory 2FA for Administrator Roles"
                checked={!!subState.mandatory2FAForAdmins}
                onChange={(val) => {
                  updateSetting('staffSecurity', 'twoFactorAuth', 'mandatory2FAForAdmins', val);
                  updateSetting('staffSecurity', 'twoFactorAuth', 'enforce2FA', val);
                }}
              />
              <ToggleRow
                label="Enforce 2FA on Owner Role Login"
                checked={!!subState.enforce2FAOnOwnerRole}
                onChange={(val) => updateSetting('staffSecurity', 'twoFactorAuth', 'enforce2FAOnOwnerRole', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'auditLogs') {
        return (
          <div className="space-y-3.5">
            <FormField label="System Activity Audit Trail Retention">
              <MoliaanSelect
                value={subState.auditLogRetentionDays || '365 Days'}
                onChange={(val) => updateSetting('staffSecurity', 'auditLogs', 'auditLogRetentionDays', val)}
                options={AUDIT_RETENTION_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Log Every Invoice Void, Discount & Split"
                checked={!!subState.logAllInvoiceModifications}
                onChange={(val) => updateSetting('staffSecurity', 'auditLogs', 'logAllInvoiceModifications', val)}
              />
              <ToggleRow
                label="Log Room Tariff Manual Rate Overrides"
                checked={!!subState.logRoomRateOverrides}
                onChange={(val) => updateSetting('staffSecurity', 'auditLogs', 'logRoomRateOverrides', val)}
              />
              <ToggleRow
                label="Log Cash Drawer Physical Pop-Open Signals"
                checked={!!subState.logCashDrawerOpens}
                onChange={(val) => updateSetting('staffSecurity', 'auditLogs', 'logCashDrawerOpens', val)}
              />
            </div>
            <button
              type="button"
              onClick={() => showToast('Generated encrypted audit trail export PDF (Last 30 Days)!')}
              className="w-full h-9 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
              <span>Export Signed Audit Trail (PDF)</span>
            </button>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 9: NOTIFICATION SETTINGS
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'notificationSettings') {
      if (activeSubItemId === 'smsWhatsApp') {
        return (
          <div className="space-y-3.5">
            <FormField label="Enterprise WhatsApp Messaging Provider">
              <MoliaanSelect
                value={subState.whatsAppProvider || 'Gupshup Enterprise API'}
                onChange={(val) => updateSetting('notificationSettings', 'smsWhatsApp', 'whatsAppProvider', val)}
                options={WHATSAPP_PROVIDER_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable SMS System Alerts"
                checked={!!subState.smsAlerts}
                onChange={(val) => updateSetting('notificationSettings', 'smsWhatsApp', 'smsAlerts', val)}
              />
              <ToggleRow
                label="Send Instant WhatsApp Booking Confirmation"
                checked={!!subState.sendWhatsAppBookingConfirm}
                onChange={(val) => updateSetting('notificationSettings', 'smsWhatsApp', 'sendWhatsAppBookingConfirm', val)}
              />
              <ToggleRow
                label="Send Digital Welcome & Keycard on Check-In"
                checked={!!subState.sendCheckInDigitalWelcome}
                onChange={(val) => updateSetting('notificationSettings', 'smsWhatsApp', 'sendCheckInDigitalWelcome', val)}
              />
              <ToggleRow
                label="Send WhatsApp Invoices & PDF Receipt on Checkout"
                checked={!!subState.sendDigitalBillPDFOnCheckout}
                onChange={(val) => {
                  updateSetting('notificationSettings', 'smsWhatsApp', 'sendDigitalBillPDFOnCheckout', val);
                  updateSetting('notificationSettings', 'smsWhatsApp', 'whatsappInvoices', val);
                }}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'emailSMTP') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Outgoing SMTP Host">
                <input
                  type="text"
                  value={subState.smtpHost || 'smtp.sendgrid.net'}
                  onChange={(e) => updateSetting('notificationSettings', 'emailSMTP', 'smtpHost', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="SMTP Port">
                <input
                  type="text"
                  value={subState.smtpPort || '587 (TLS)'}
                  onChange={(e) => updateSetting('notificationSettings', 'emailSMTP', 'smtpPort', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Official Sender Email Address">
              <input
                type="email"
                value={subState.senderEmail || 'noreply@moliaanhotel.com'}
                onChange={(e) => updateSetting('notificationSettings', 'emailSMTP', 'senderEmail', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
            <FormField label="Daily Management Report Recipients">
              <input
                type="text"
                value={subState.dailySalesReportRecipients || 'gm@abcgrand.com, accounts@abcgrand.com'}
                onChange={(e) => updateSetting('notificationSettings', 'emailSMTP', 'dailySalesReportRecipients', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Enable Automated Email Alerts"
                checked={!!subState.emailAlerts}
                onChange={(val) => updateSetting('notificationSettings', 'emailSMTP', 'emailAlerts', val)}
              />
              <ToggleRow
                label="Send Consolidated Daily Night Audit Email to GM & Owner"
                checked={!!subState.sendDailyNightAuditReport}
                onChange={(val) => updateSetting('notificationSettings', 'emailSMTP', 'sendDailyNightAuditReport', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'pushAlerts') {
        return (
          <div className="space-y-3.5">
            <FormField label="High Occupancy Surge Notification Threshold">
              <input
                type="text"
                value={subState.highOccupancyAlertThreshold || '85%'}
                onChange={(e) => updateSetting('notificationSettings', 'pushAlerts', 'highOccupancyAlertThreshold', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Browser Desktop Push Notifications Active"
                checked={!!subState.enableBrowserPushNotifications}
                onChange={(val) => updateSetting('notificationSettings', 'pushAlerts', 'enableBrowserPushNotifications', val)}
              />
              <ToggleRow
                label="Sound Audio Chime on New Direct Web Booking"
                checked={!!subState.soundChimeNewOnlineBooking}
                onChange={(val) => updateSetting('notificationSettings', 'pushAlerts', 'soundChimeNewOnlineBooking', val)}
              />
              <ToggleRow
                label="Sound Buzzer Siren for High-Priority Engineering Tickets"
                checked={!!subState.soundBuzzerHighPriorityMaintenance}
                onChange={(val) => updateSetting('notificationSettings', 'pushAlerts', 'soundBuzzerHighPriorityMaintenance', val)}
              />
            </div>
          </div>
        );
      }
      if (activeSubItemId === 'staffTriggers') {
        return (
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-800 block mb-1">Automated Staff Threshold Escalations</span>
            <ToggleRow
              label="Alert Duty Manager if Front Desk Guest Waiting > 10 Mins"
              checked={!!subState.alertGuestWaitingOver10Mins}
              onChange={(val) => updateSetting('notificationSettings', 'staffTriggers', 'alertGuestWaitingOver10Mins', val)}
            />
            <ToggleRow
              label="Alert HK Supervisor if Checkout Room Remains Dirty > 90 Mins"
              checked={!!subState.alertHKSupervisorRoomDirtyOver90Mins}
              onChange={(val) => updateSetting('notificationSettings', 'staffTriggers', 'alertHKSupervisorRoomDirtyOver90Mins', val)}
            />
            <ToggleRow
              label="Alert General Manager if Daily Revenue Crosses ₹1,00,000"
              checked={!!subState.alertGMDailySalesAbove1Lakh}
              onChange={(val) => updateSetting('notificationSettings', 'staffTriggers', 'alertGMDailySalesAbove1Lakh', val)}
            />
            <ToggleRow
              label="VIP Guest Arrival Paging Notification to GM"
              checked={!!subState.vipArrivalPagingAlert}
              onChange={(val) => updateSetting('notificationSettings', 'staffTriggers', 'vipArrivalPagingAlert', val)}
            />
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 10: SYSTEM PREFERENCES [Admin Protected]
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'systemPreferences') {
      if (activeSubItemId === 'dbBackup') {
        return (
          <div className="space-y-3.5">
            <ToggleRow
              label="Automated Daily Cloud Backups Active"
              description="Daily point-in-time snapshot committed to encrypted AWS S3"
              checked={!!subState.automatedCloudBackup}
              onChange={(val) => {
                updateSetting('systemPreferences', 'dbBackup', 'automatedCloudBackup', val);
                updateSetting('systemPreferences', 'dbBackup', 'autoBackupToS3', val);
              }}
            />
            <FormField label="Backup Frequency Schedule">
              <MoliaanSelect
                value={subState.backupFrequency || 'Daily at 03:00 AM IST'}
                onChange={(val) => updateSetting('systemPreferences', 'dbBackup', 'backupFrequency', val)}
                options={BACKUP_FREQ_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <FormField label="Target Cloud Storage Container">
              <input
                type="text"
                readOnly
                value={subState.cloudTarget || 'AWS S3 Mumbai (ap-south-1)'}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs text-slate-600"
              />
            </FormField>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs flex justify-between items-center text-emerald-900 font-medium">
              <span>Last Snapshot Verified:</span>
              <strong className="font-mono text-emerald-800">{subState.lastBackupTimestamp || 'Today, 03:00 AM (Verified)'}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                updateSetting('systemPreferences', 'dbBackup', 'lastBackupTimestamp', 'Just Now (Verified 200 OK)');
                showToast('Live snapshot generated! Database archived to AWS S3 container.');
              }}
              className="w-full h-9 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Create On-Demand Database Snapshot Now</span>
            </button>
          </div>
        );
      }
      if (activeSubItemId === 'langDateFormat') {
        return (
          <div className="space-y-3.5">
            <FormField label="System Date Format">
              <MoliaanSelect
                value={subState.dateFormat || 'DD/MM/YYYY'}
                onChange={(val) => updateSetting('systemPreferences', 'langDateFormat', 'dateFormat', val)}
                options={DATE_FORMAT_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Time Format">
                <MoliaanSelect
                  value={subState.timeFormat || '12-Hour (04:30 PM)'}
                  onChange={(val) => updateSetting('systemPreferences', 'langDateFormat', 'timeFormat', val)}
                  options={TIME_FORMAT_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
              <FormField label="First Day of Week">
                <MoliaanSelect
                  value={subState.firstDayOfWeek || 'Monday'}
                  onChange={(val) => updateSetting('systemPreferences', 'langDateFormat', 'firstDayOfWeek', val)}
                  options={FIRST_DAY_OF_WEEK_OPTIONS}
                  className="w-full text-xs"
                />
              </FormField>
            </div>
            <FormField label="Theme Appearance Mode">
              <MoliaanSelect
                value={subState.themeAppearance || 'Light Luxe Slate'}
                onChange={(val) => updateSetting('systemPreferences', 'langDateFormat', 'themeAppearance', val)}
                options={THEME_APPEARANCE_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
          </div>
        );
      }
      if (activeSubItemId === 'timezoneCurrency') {
        return (
          <div className="space-y-3.5">
            <FormField label="Operating Server Timezone">
              <MoliaanSelect
                value={subState.systemTimezone || 'Asia/Kolkata (IST +05:30)'}
                onChange={(val) => updateSetting('systemPreferences', 'timezoneCurrency', 'systemTimezone', val)}
                options={TIMEZONE_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Currency Symbol">
                <input
                  type="text"
                  value={subState.currencySymbol || '₹'}
                  onChange={(e) => updateSetting('systemPreferences', 'timezoneCurrency', 'currencySymbol', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-center font-bold"
                />
              </FormField>
              <FormField label="Decimal Precision">
                <input
                  type="text"
                  value={subState.currencyDecimals || '2 Decimals'}
                  onChange={(e) => updateSetting('systemPreferences', 'timezoneCurrency', 'currencyDecimals', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-center"
                />
              </FormField>
            </div>
            <FormField label="Number Formatting Standard">
              <input
                type="text"
                value={subState.numberFormatStyle || 'Indian Lakhs / Crores (1,00,000)'}
                onChange={(e) => updateSetting('systemPreferences', 'timezoneCurrency', 'numberFormatStyle', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
          </div>
        );
      }
      if (activeSubItemId === 'debugHealth') {
        return (
          <div className="space-y-3.5">
            <div className="p-3 bg-slate-900 text-white rounded-xl font-mono text-[11px] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Environment:</span>
                <span className="text-emerald-400">{subState.systemEnvironment || 'Enterprise v2.6.4'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Node Status:</span>
                <span className="text-emerald-400">{subState.serverUptimeStatus || 'Healthy (Uptime: 99.98%)'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Memory Heap:</span>
                <span className="text-blue-300">{subState.memoryAllocation || '342 MB / 2048 MB'}</span>
              </div>
            </div>
            <ToggleRow
              label="Enable Verbose API Diagnostic Logs"
              checked={!!subState.enableVerboseAPILogs}
              onChange={(val) => updateSetting('systemPreferences', 'debugHealth', 'enableVerboseAPILogs', val)}
            />
            <button
              type="button"
              onClick={() => showToast('Application cache cleared & indexes rebuilt!')}
              className="w-full h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Flush Local Cache & Re-index</span>
            </button>
          </div>
        );
      }
    }

    // -----------------------------------------------------------------------
    // QUADRANT 11: INTEGRATION & API [Admin Protected]
    // -----------------------------------------------------------------------
    if (currentQuadrant.key === 'integrationAPI') {
      if (activeSubItemId === 'channelManager') {
        return (
          <div className="space-y-3.5">
            <FormField label="Connected 2-Way Channel Engine">
              <MoliaanSelect
                value={subState.channelManagerEngine || 'Staah Max Channel Manager'}
                onChange={(val) => updateSetting('integrationAPI', 'channelManager', 'channelManagerEngine', val)}
                options={CHANNEL_MANAGER_OPTIONS}
                className="w-full text-xs"
              />
            </FormField>
            <FormField label="Channel Secret API Key">
              <input
                type="password"
                value={subState.apiKeyChannelManager || 'staah_api_live_9921_secret'}
                onChange={(e) => updateSetting('integrationAPI', 'channelManager', 'apiKeyChannelManager', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleRow
                label="Channel Manager Instant 2-Way Push Active"
                checked={!!subState.twoWayRealtimeSync}
                onChange={(val) => {
                  updateSetting('integrationAPI', 'channelManager', 'twoWayRealtimeSync', val);
                  updateSetting('integrationAPI', 'channelManager', 'channelManagerSync', val);
                }}
              />
              <ToggleRow
                label="Instantly Push Availability on Room Changes"
                checked={!!subState.syncAvailabilityInstantly}
                onChange={(val) => updateSetting('integrationAPI', 'channelManager', 'syncAvailabilityInstantly', val)}
              />
            </div>
            <div className="p-3 bg-slate-100 rounded-xl text-slate-600 font-mono text-[11px] flex justify-between items-center">
              <span>Channel Sync Health:</span>
              <strong className="text-emerald-700">{subState.lastSyncStatus || '2 Minutes Ago (Success 200 OK)'}</strong>
            </div>
            <button
              type="button"
              onClick={() => showToast('Full room inventory resync pushed to connected OTA channels!')}
              className="w-full h-8 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Force Complete Inventory Resync</span>
            </button>
          </div>
        );
      }
      if (activeSubItemId === 'doorLockSystem') {
        return (
          <div className="space-y-3.5">
            <FormField label="Keycard Encoder SDK Protocol">
              <MoliaanSelect
                value={subState.keycardEncoderProtocol || 'Orbita RFID Lock SDK v4.2'}
                onChange={(val) => updateSetting('integrationAPI', 'doorLockSystem', 'keycardEncoderProtocol', val)}
                options={DOOR_LOCK_PROTOCOLS}
                className="w-full text-xs"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Serial COM Port">
                <input
                  type="text"
                  value={subState.comPortSetting || 'COM3 (9600 Baud)'}
                  onChange={(e) => updateSetting('integrationAPI', 'doorLockSystem', 'comPortSetting', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Encoder Machine IP">
                <input
                  type="text"
                  value={subState.encoderMachineIP || '192.168.1.180'}
                  onChange={(e) => updateSetting('integrationAPI', 'doorLockSystem', 'encoderMachineIP', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
            <FormField label="Hotel Building Lock Code">
              <input
                type="text"
                value={subState.hotelLockBuildingCode || 'ABCG-BLD-01'}
                onChange={(e) => updateSetting('integrationAPI', 'doorLockSystem', 'hotelLockBuildingCode', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <ToggleRow
              label="Automatically Prompt Keycard Encoding at Check-In"
              checked={!!subState.autoIssueKeycardsCheckIn}
              onChange={(val) => updateSetting('integrationAPI', 'doorLockSystem', 'autoIssueKeycardsCheckIn', val)}
            />
            <button
              type="button"
              onClick={() => showToast('Encoder connection ping successful! RFID hardware ready on COM3.')}
              className="w-full h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Key className="w-3.5 h-3.5 text-slate-500" />
              <span>Test RFID Encoder Connection</span>
            </button>
          </div>
        );
      }
      if (activeSubItemId === 'webhooks') {
        return (
          <div className="space-y-3.5">
            <ToggleRow
              label="Outgoing Real-time Event Webhooks Active"
              checked={!!subState.outgoingWebhooksEnabled}
              onChange={(val) => updateSetting('integrationAPI', 'webhooks', 'outgoingWebhooksEnabled', val)}
            />
            <FormField label="Webhook Destination Endpoint URL">
              <input
                type="url"
                value={subState.endpointURL || 'https://api.moliaanhotel.com/v1/webhooks/pms-events'}
                onChange={(e) => updateSetting('integrationAPI', 'webhooks', 'endpointURL', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <FormField label="Subscribed Events">
              <input
                type="text"
                value={subState.subscribedEvents || 'Reservation Created, Checked-In, Check-Out, Folio Settled'}
                onChange={(e) => updateSetting('integrationAPI', 'webhooks', 'subscribedEvents', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
            </FormField>
            <FormField label="HMAC SHA-256 Secret Key">
              <input
                type="password"
                value={subState.hmacSecretKey || 'whsec_9a8f7c6e5d4b3a210fedcba'}
                onChange={(e) => updateSetting('integrationAPI', 'webhooks', 'hmacSecretKey', e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
              />
            </FormField>
            <button
              type="button"
              onClick={() => showToast('Test webhook event dispatched! (200 OK Response Received)')}
              className="w-full h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Webhook className="w-3.5 h-3.5 text-violet-600" />
              <span>Send Sample Webhook Event Ping</span>
            </button>
          </div>
        );
      }
      if (activeSubItemId === 'posHardware') {
        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Front Desk Receipt Printer IP">
                <input
                  type="text"
                  value={subState.thermalReceiptPrinterIP || '192.168.1.200'}
                  onChange={(e) => updateSetting('integrationAPI', 'posHardware', 'thermalReceiptPrinterIP', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
              <FormField label="Kitchen KOT Printer IP">
                <input
                  type="text"
                  value={subState.defaultKOTPrinter || '192.168.1.201'}
                  onChange={(e) => updateSetting('integrationAPI', 'posHardware', 'defaultKOTPrinter', e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </FormField>
            </div>
            <FormField label="Cash Drawer Kick-Out Protocol">
              <MoliaanSelect
                value={subState.cashDrawerProtocol || 'ESC/POS Standard (Pin 2)'}
                onChange={(val) => updateSetting('integrationAPI', 'posHardware', 'cashDrawerProtocol', val)}
                options={CASH_DRAWER_PROTOCOLS}
                className="w-full text-xs"
              />
            </FormField>
            <FormField label="USB Barcode Scanner Input Mode">
              <MoliaanSelect
                value={subState.barcodeScannerMode || 'USB HID Keyboard Emulation'}
                onChange={(val) => updateSetting('integrationAPI', 'posHardware', 'barcodeScannerMode', val)}
                options={SCANNER_MODES}
                className="w-full text-xs"
              />
            </FormField>
            <button
              type="button"
              onClick={() => showToast('Cash drawer solenoid pulse signal sent!')}
              className="w-full h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Cable className="w-3.5 h-3.5 text-slate-500" />
              <span>Test Cash Drawer Kick Signal</span>
            </button>
          </div>
        );
      }
    }

    // Default Fallback (Safe guard)
    return (
      <div className="space-y-3 p-4 bg-slate-50 rounded-xl text-center text-slate-500 text-xs">
        <span>Select a sub-item tab above to configure settings.</span>
      </div>
    );
  };

  /* =========================================================================
   * MAIN WORKSTATION RENDER
   * ========================================================================= */
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
       * DESKTOP WORKSTATION VIEW (>= 1024px) - COMPLETE WORKSTATION RETAINED
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f1f5f9] text-slate-800 p-2.5 font-sans relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER STRIP (Height: 48px / h-12) */}
      <div className="h-12 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-3.5 flex items-center justify-between mb-2">
        {/* Left: Module Title & Context */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Settings className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 leading-none">Settings</h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 leading-none">
                Master Configuration Engine
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              Configure system settings, preferences and hotel operations
            </p>
          </div>

          {/* Active Role Context Pill */}
          <div className="ml-4 pl-4 border-l border-slate-200 flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                activeRole === 'ADMIN'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {activeRole === 'ADMIN' ? (
                <>
                  <ShieldCheck className="w-3 h-3 text-purple-600" />
                  <span>Role: Administrator (Full Access)</span>
                </>
              ) : (
                <>
                  <UserCog className="w-3 h-3 text-blue-600" />
                  <span>Role: General Manager (Operations)</span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={() => {
                const nextRole = activeRole === 'ADMIN' ? 'GM' : 'ADMIN';
                setActiveRole(nextRole);
                setIsPinUnlocked(false);
                showToast(`Switched active security context to ${nextRole === 'ADMIN' ? 'Administrator' : 'General Manager'}`);
              }}
              className="text-[10px] text-slate-500 hover:text-slate-900 font-semibold underline cursor-pointer"
              title="Toggle Security Role Context"
            >
              {activeRole === 'ADMIN' ? 'Switch to GM Context' : 'Switch to Admin Context'}
            </button>
          </div>
        </div>

        {/* Right: Search Input & Shortcut Helpers */}
        <div className="flex items-center gap-2.5">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search settings (F3 or /)..."
              className="w-60 h-8 pl-8 pr-7 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white text-xs font-semibold focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            ) : (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-400 bg-slate-200/60 px-1 py-0.2 rounded">
                F3
              </span>
            )}
          </div>

          {/* Search Result Pill */}
          {searchQuery && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-md">
              {searchMatchCount} Quadrants Matched
            </span>
          )}

          {/* Navigation Helper */}
          <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/60">
            <span>[↑↓←→] Navigate</span>
            <span>•</span>
            <span>[Enter] Open</span>
            <span>•</span>
            <span>[Esc] Close</span>
          </div>
        </div>
      </div>

      {/* 12 CONFIGURATION QUADRANTS MATRIX (3 Rows x 4 Columns) */}
      <div className="flex-1 min-h-0 grid grid-cols-4 grid-rows-3 gap-2.5">
        {filteredQuadrants.map((quad) => {
          const QuadIcon = quad.icon || Settings;
          const isFocused = focusedCardIdx === quad.id && !drawerOpen;
          const isMatched = quad.isMatched !== false;
          const isAdminOnly = quad.role === 'Admin';
          const isLockedForGM = isAdminOnly && activeRole === 'GM';

          let iconBg = 'bg-blue-50 text-blue-600 border-blue-200';
          if (quad.color === 'indigo') iconBg = 'bg-indigo-50 text-indigo-600 border-indigo-200';
          else if (quad.color === 'amber') iconBg = 'bg-amber-50 text-amber-600 border-amber-200';
          else if (quad.color === 'emerald') iconBg = 'bg-emerald-50 text-emerald-600 border-emerald-200';
          else if (quad.color === 'purple') iconBg = 'bg-purple-50 text-purple-600 border-purple-200';
          else if (quad.color === 'cyan') iconBg = 'bg-cyan-50 text-cyan-600 border-cyan-200';
          else if (quad.color === 'teal') iconBg = 'bg-teal-50 text-teal-600 border-teal-200';
          else if (quad.color === 'orange') iconBg = 'bg-orange-50 text-orange-600 border-orange-200';
          else if (quad.color === 'rose') iconBg = 'bg-rose-50 text-rose-600 border-rose-200';
          else if (quad.color === 'sky') iconBg = 'bg-sky-50 text-sky-600 border-sky-200';
          else if (quad.color === 'slate') iconBg = 'bg-slate-100 text-slate-700 border-slate-300';
          else if (quad.color === 'violet') iconBg = 'bg-violet-50 text-violet-600 border-violet-200';

          return (
            <div
              key={quad.id}
              onClick={() => handleOpenDrawer(quad.id)}
              onMouseEnter={() => setFocusedCardIdx(quad.id)}
              className={`rounded-xl border p-2.5 flex flex-col justify-between shadow-2xs transition-all cursor-pointer relative overflow-hidden ${
                isFocused
                  ? 'border-blue-500 ring-2 ring-blue-500/30 bg-white shadow-md scale-[1.01]'
                  : isMatched
                  ? 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-white'
                  : 'bg-white/60 border-slate-200/40 opacity-40'
              }`}
            >
              {/* Top: Icon, Title & Role Tag */}
              <div>
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${iconBg}`}>
                      <QuadIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-slate-900 leading-tight truncate">
                        {quad.title}
                      </h3>
                      <p className="text-[10px] text-slate-400 truncate">
                        {quad.desc}
                      </p>
                    </div>
                  </div>

                  {/* Access Level Badge */}
                  <div className="shrink-0 ml-1">
                    {isAdminOnly ? (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5 border ${
                          isLockedForGM
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}
                      >
                        {isLockedForGM ? <Lock className="w-2.5 h-2.5" /> : <ShieldCheck className="w-2.5 h-2.5" />}
                        <span>Admin</span>
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        GM
                      </span>
                    )}
                  </div>
                </div>

                {/* Sub-Items List */}
                <div className="pt-1.5 space-y-1">
                  {quad.items.map((subItem) => {
                    const isItemMatched = quad.matchedItemIds?.includes(subItem.id);
                    return (
                      <div
                        key={subItem.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDrawer(quad.id, subItem.id);
                        }}
                        className={`p-1 rounded-md text-[11px] flex items-center justify-between group transition-colors ${
                          isItemMatched
                            ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200'
                            : 'hover:bg-slate-100/70 text-slate-700'
                        }`}
                      >
                        <div className="truncate pr-1">
                          <span className="font-semibold block leading-tight truncate">{subItem.name}</span>
                          <span className="text-[9px] text-slate-400 block leading-tight truncate">{subItem.desc}</span>
                        </div>
                        <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-blue-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom: Hotkey & Action */}
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span className="font-mono">
                  Card [{quad.id + 1}]
                </span>
                <span className="text-blue-600 font-bold flex items-center gap-0.5 hover:underline">
                  <span>{quad.id === 0 || quad.id === 1 ? 'Open 4-Tab Suite' : 'Open Config'}</span>
                  <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
       * INLINE SETTINGS DETAIL DRAWER (SLIDE-OVER QUICK CONFIG PANEL)
       * ===================================================================== */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-150">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-2xs transition-opacity"
            onClick={handleCloseDrawer}
          />

          {/* Drawer Container (Width: 520px) */}
          <div
            className="relative z-10 w-[520px] max-w-[95vw] h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-in slide-in-from-right duration-200 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between shrink-0 bg-slate-50/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                  {React.createElement(currentQuadrant.icon || Settings, { className: 'w-4 h-4 text-blue-400' })}
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-slate-900 leading-tight truncate">
                    {currentQuadrant.title}
                  </h2>
                  <p className="text-[10px] text-slate-500 leading-tight truncate">
                    {currentQuadrant.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {currentQuadrant.role === 'Admin' && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    Admin Protected
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-all cursor-pointer"
                  title="Close Drawer (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Sub-Item Navigation Tabs Ribbon */}
            <div className="h-10 px-4 border-b border-slate-100 flex items-center gap-1.5 bg-white shrink-0 overflow-x-auto">
              {currentQuadrant.items.map((sub) => {
                const isActive = activeSubItemId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveSubItemId(sub.id)}
                    className={`h-7 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <span>{sub.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Drawer Body Form Controls */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4">
              {renderDrawerBody()}
            </div>

            {/* Pinned Drawer Footer */}
            <div className="h-14 px-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                <span>[Esc] Close</span>
                <span>•</span>
                <span>[Alt+R] Reset</span>
                <span>•</span>
                <span>[F8] Save</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all cursor-pointer shadow-2xs"
                >
                  Cancel (Esc)
                </button>

                <button
                  type="button"
                  onClick={handleResetQuadrant}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                  title="Reset to Factory Defaults (Alt + R)"
                >
                  <RotateCcw className="w-3 h-3 text-slate-500" />
                  <span>Reset Defaults</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Settings (F8)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    {/* End Desktop Workstation View */}

    {/* =========================================================================
     * NATIVE MOBILE APP SETTINGS HUB (< 1024px) - 2-LEVEL HUB & SPOKE ARCHITECTURE
     * ========================================================================= */}
    <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 select-none pb-20">
      
      {/* Universal Standard Mobile Hero Header */}
      <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all cursor-pointer shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Settings className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 leading-tight">Hotel Settings</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-slate-500 font-semibold truncate">
                System Rules, Policies &amp; Tariffs • 165 Options
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetMobileDefaults}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            title="Reset Defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSaveAllMobile}
            className="h-8 px-3 bg-blue-600 active:bg-blue-700 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save All</span>
          </button>
        </div>
      </div>

      {/* Global Instant Search Strip (Across all 165 Settings) */}
      <div className="w-full px-3.5 py-2.5 bg-white border-b border-slate-200 shrink-0">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={mobileSearchQuery}
            onChange={(e) => setMobileSearchQuery(e.target.value)}
            placeholder="Search setting (e.g. GST, Wi-Fi, WhatsApp, Printer)..."
            className="w-full h-10 pl-9 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium placeholder:text-slate-400 shadow-2xs text-slate-800"
          />
          {mobileSearchQuery && (
            <button
              type="button"
              onClick={() => setMobileSearchQuery('')}
              className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center text-xs"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* If Active Search Query: Show Direct Matches List */}
      {mobileSearchQuery.trim() && searchMatchingItems.length > 0 && (
        <div className="px-3.5 pt-3 pb-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">
              Direct Matches ({searchMatchingItems.length} Settings Found)
            </span>
          </div>
          <div className="space-y-1.5 max-h-56 overflow-y-auto mb-2">
            {searchMatchingItems.slice(0, 8).map((match, mIdx) => (
              <div
                key={`${match.key}-${mIdx}`}
                onClick={() => {
                  const parentCat = MOBILE_SETTINGS_CATEGORIES.find((c) => c.id === match.categoryId);
                  if (parentCat) setActiveCategory(parentCat);
                }}
                className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between cursor-pointer active:scale-98 transition-all"
              >
                <div className="min-w-0 pr-2">
                  <span className="text-xs font-bold text-blue-950 block truncate">{match.label}</span>
                  <span className="text-[10px] text-blue-700 block truncate">{match.categoryTitle} • {match.desc}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-blue-500 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Level 1: 12 Category Setting Cards Feed */}
      <div className="space-y-2.5 px-3.5 py-3 flex-1 pb-6">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Configuration Modules (12 Categories)
          </span>
          <span className="text-[10px] font-mono text-slate-400">165 Options Total</span>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
            No settings found matching "{mobileSearchQuery}".
          </div>
        ) : (
          filteredCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => setActiveCategory(cat)}
                className="w-full p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex items-center justify-between gap-3 active:scale-98 transition-all cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${cat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold text-slate-900 truncate">{cat.title}</h3>
                      <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-semibold shrink-0">
                        {cat.matchingCount ? `${cat.matchingCount} matches` : cat.count}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium line-clamp-1 mt-0.5">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
            );
          })
        )}
      </div>

      {/* Level 2: 92vh Detailed Settings Bottom Sheet */}
      {activeCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-200">
          <div className="fixed inset-0" onClick={() => setActiveCategory(null)} />
          
          <div className="relative bg-white rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 overflow-hidden text-left">
            {/* Sheet Drag Handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
            </div>

            {/* Sheet Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${activeCategory.color}`}>
                  {(() => { const ActiveCatIcon = activeCategory.icon; return ActiveCatIcon ? <ActiveCatIcon className="w-4.5 h-4.5" /> : null; })()}
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs font-bold text-slate-900 truncate">{activeCategory.title}</h2>
                  <p className="text-[10px] text-slate-500 font-medium">{activeCategory.count} active configurations</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dynamic Sub-Settings List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[calc(92vh-130px)] text-xs">
              {activeCategory.sections.map((section, sIdx) => (
                <div key={sIdx} className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    {section.title}
                  </span>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    {section.items.map((item, iIdx) => {
                      const isLast = iIdx === section.items.length - 1;
                      const val = mobileSettingsState[item.key];

                      if (item.type === 'toggle') {
                        return (
                          <div
                            key={item.key}
                            className={`flex items-center justify-between gap-3 ${!isLast ? 'pb-2.5 border-b border-slate-200/60' : ''}`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-slate-900 block leading-tight">{item.label}</span>
                              <span className="text-[10px] text-slate-500 block mt-0.5">{item.desc}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleMobileSetting(item.key)}
                              className="text-blue-600 focus:outline-hidden shrink-0 cursor-pointer"
                            >
                              {val ? (
                                <ToggleRight className="w-7 h-7 text-blue-600" />
                              ) : (
                                <ToggleLeft className="w-7 h-7 text-slate-400" />
                              )}
                            </button>
                          </div>
                        );
                      }

                      if (item.type === 'select') {
                        return (
                          <div
                            key={item.key}
                            className={`${!isLast ? 'pb-2.5 border-b border-slate-200/60' : ''}`}
                          >
                            <span className="text-xs font-bold text-slate-900 block mb-0.5">{item.label}</span>
                            <span className="text-[10px] text-slate-500 block mb-1.5">{item.desc}</span>
                            <MoliaanSelect
                              value={val || item.options[0]}
                              onChange={(newV) => updateMobileSetting(item.key, newV)}
                              options={item.options.map((opt) => ({ value: opt, label: opt }))}
                              size="sm"
                            />
                          </div>
                        );
                      }

                      if (item.type === 'number') {
                        return (
                          <div
                            key={item.key}
                            className={`${!isLast ? 'pb-2.5 border-b border-slate-200/60' : ''}`}
                          >
                            <span className="text-xs font-bold text-slate-900 block mb-0.5">{item.label}</span>
                            <span className="text-[10px] text-slate-500 block mb-1">{item.desc}</span>
                            <input
                              type="number"
                              value={val ?? 0}
                              onChange={(e) => updateMobileSetting(item.key, Number(e.target.value))}
                              className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono outline-hidden focus:border-blue-500 text-slate-800"
                            />
                          </div>
                        );
                      }

                      if (item.type === 'text') {
                        return (
                          <div
                            key={item.key}
                            className={`${!isLast ? 'pb-2.5 border-b border-slate-200/60' : ''}`}
                          >
                            <span className="text-xs font-bold text-slate-900 block mb-0.5">{item.label}</span>
                            <span className="text-[10px] text-slate-500 block mb-1">{item.desc}</span>
                            <input
                              type="text"
                              value={val || ''}
                              onChange={(e) => updateMobileSetting(item.key, e.target.value)}
                              className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold outline-hidden focus:border-blue-500 text-slate-800"
                            />
                          </div>
                        );
                      }

                      if (item.type === 'action') {
                        return (
                          <div
                            key={item.key}
                            className={`flex items-center justify-between gap-3 ${!isLast ? 'pb-2.5 border-b border-slate-200/60' : ''}`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-slate-900 block leading-tight">{item.label}</span>
                              <span className="text-[10px] text-slate-500 block mt-0.5">{item.desc}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => showToast(`${item.label} initiated successfully.`)}
                              className="h-8 px-3 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-[11px] font-bold rounded-xl shrink-0 transition-all cursor-pointer shadow-2xs"
                            >
                              Execute
                            </button>
                          </div>
                        );
                      }

                      return null;
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Sheet Save Footer */}
            <div className="p-3 bg-white border-t border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => {
                  showToast(`${activeCategory.title} updated successfully.`);
                  setActiveCategory(null);
                }}
                className="w-full h-11 bg-slate-900 active:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Save {activeCategory.title}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  </div>
);
}

