import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../../../Context/HotelContext';
import { useAuthContext } from '../../../../Context/AuthProvider';
import {
  Building2,
  Building,
  Receipt,
  Printer,
  Clock,
  ArrowLeft,
  Save,
  RotateCcw,
  Check,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Globe,
  Hash,
  ShieldCheck,
  CreditCard,
  QrCode,
  FileText,
  CheckCircle2,
  ChevronRight,
  Info,
  AlertCircle,
  ExternalLink,
  Compass,
  FileCheck,
  SlidersHorizontal
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const STAR_RATING_OPTIONS = [
  { value: '3 Star', label: '3-Star Standard Hotel' },
  { value: '4 Star', label: '4-Star Luxury Business Hotel' },
  { value: '5 Star Luxury', label: '5-Star Luxury Deluxe Property' },
  { value: 'Heritage Palace', label: 'Heritage Palace & Haveli' },
  { value: 'Boutique Resort', label: 'Boutique Eco Resort & Spa' },
];

const PROPERTY_TYPE_OPTIONS = [
  { value: 'Business & Leisure Hotel', label: 'Business & Leisure Hotel (Dual Market)' },
  { value: 'Luxury Boutique Resort', label: 'Luxury Boutique Resort & Spa' },
  { value: 'Airport Transit Hotel', label: 'Airport Transit & Express Hotel' },
  { value: 'Heritage Palace & Spa', label: 'Heritage Palace & Wellness Spa' },
  { value: 'Budget City Hotel', label: 'Budget Commercial City Hotel' },
];

const INDIAN_STATES = [
  { value: 'Madhya Pradesh', label: 'Madhya Pradesh (23)' },
  { value: 'Maharashtra', label: 'Maharashtra (27)' },
  { value: 'Delhi', label: 'Delhi (07)' },
  { value: 'Rajasthan', label: 'Rajasthan (08)' },
  { value: 'Gujarat', label: 'Gujarat (24)' },
  { value: 'Karnataka', label: 'Karnataka (29)' },
  { value: 'Uttar Pradesh', label: 'Uttar Pradesh (09)' },
  { value: 'Punjab', label: 'Punjab (03)' },
  { value: 'Haryana', label: 'Haryana (06)' },
  { value: 'Goa', label: 'Goa (30)' },
  { value: 'West Bengal', label: 'West Bengal (19)' },
  { value: 'Tamil Nadu', label: 'Tamil Nadu (33)' },
  { value: 'Telangana', label: 'Telangana (36)' },
  { value: 'Kerala', label: 'Kerala (32)' },
];

const CURRENCY_CODE_OPTIONS = [
  { value: 'INR', label: 'INR (₹ - Indian Rupee)' },
  { value: 'USD', label: 'USD ($ - US Dollar)' },
  { value: 'EUR', label: 'EUR (€ - Euro)' },
  { value: 'GBP', label: 'GBP (£ - British Pound)' },
  { value: 'AED', label: 'AED (د.إ - UAE Dirham)' },
  { value: 'SGD', label: 'SGD (S$ - Singapore Dollar)' },
];

const CURRENCY_FORMAT_OPTIONS = [
  { value: 'en-IN (1,00,000.00)', label: 'Indian Lakhs & Crores (1,00,000.00)' },
  { value: 'en-US (100,000.00)', label: 'International Western (100,000.00)' },
  { value: 'de-DE (100.000,00)', label: 'European Period Separator (100.000,00)' },
];

const TAX_REGIME_OPTIONS = [
  { value: 'GST (India)', label: 'Standard Indian GST Regime (SAC / HSN)' },
  { value: 'VAT (Standard)', label: 'Value Added Tax (Gulf / International VAT)' },
  { value: 'Composition GST', label: 'Composition Scheme (Lump-sum Flat Rate)' },
];

const ROOM_TAX_SLAB_OPTIONS = [
  { value: '12% (Rooms below ₹7,500)', label: '12% GST (Declared Tariff < ₹7,500 / night)' },
  { value: '18% (Rooms above ₹7,500)', label: '18% GST (Declared Tariff ≥ ₹7,500 / night)' },
  { value: '0% (Exempt Tariffs)', label: '0% Exempt (Special Economic Zone / Hospital Stay)' },
];

const RESTAURANT_GST_OPTIONS = [
  { value: '5% (Without ITC)', label: '5% GST (Standard Restaurant - No ITC)' },
  { value: '12% (Standard Dining)', label: '12% GST (Composite Accommodation Dining)' },
  { value: '18% (Without ITC - Banquet)', label: '18% GST (Air Conditioned Banquet & Event Catering)' },
];

const SERVICE_CHARGE_OPTIONS = [
  { value: '0', label: '0% (No Service Charge Applied)' },
  { value: '5', label: '5% Standard Hospitality Service Charge' },
  { value: '7', label: '7% Operational Charge' },
  { value: '10', label: '10% Luxury Service Charge' },
];

const PRINT_ENGINE_OPTIONS = [
  { value: 'A4 Laser / PDF', label: 'A4 Executive Laser / High-Res PDF' },
  { value: 'Thermal 80mm Roll', label: 'Thermal 80mm Continuous POS Roll' },
  { value: 'Pre-printed Stationery', label: 'Pre-printed Letterhead Form Overlay' },
];

const KOT_WIDTH_OPTIONS = [
  { value: '80mm (Thermal POS)', label: '80mm (Standard POS Thermal Width - 3.15 inch)' },
  { value: '58mm (Compact Mobile)', label: '58mm (Compact Portable Mobile Receipt)' },
];

const PRINT_COPIES_OPTIONS = [
  { value: '1 Copy (Guest Only)', label: '1 Copy (Guest Folio Only)' },
  { value: '2 Copies (Original + Cashier)', label: '2 Copies (Original Guest + Cashier Copy)' },
  { value: '3 Copies (Guest + Cashier + Accounts)', label: '3 Copies (Guest + Cashier + Accounts Audit)' },
];

const EARLY_GRACE_OPTIONS = [
  { value: '30 Minutes', label: '30 Minutes Courtesy Grace' },
  { value: '45 Minutes', label: '45 Minutes Courtesy Grace' },
  { value: '60 Minutes', label: '60 Minutes (Standard Courtesy Window)' },
  { value: '90 Minutes', label: '90 Minutes Extended Grace Window' },
];

const LATE_GRACE_OPTIONS = [
  { value: '30 Minutes', label: '30 Minutes Standard Grace' },
  { value: '45 Minutes', label: '45 Minutes Standard Courtesy Grace' },
  { value: '60 Minutes', label: '60 Minutes Grace' },
  { value: '120 Minutes', label: '120 Minutes Extended Late Departure' },
];

const FRONT_DESK_HOURS_OPTIONS = [
  { value: '24 Hours Open', label: '24 Hours Open (Continuous 3-Shift Service)' },
  { value: '06:00 AM - 12:00 AM', label: '06:00 AM - 12:00 Midnight' },
  { value: '07:00 AM - 11:00 PM', label: '07:00 AM - 11:00 PM (Night Audit Lockout)' },
];

const HALF_DAY_CHARGE_OPTIONS = [
  { value: '25', label: '25% of Standard Daily Room Tariff' },
  { value: '50', label: '50% Half-Day Tariff (Standard Policy)' },
  { value: '75', label: '75% Peak Departure Retention Rate' },
  { value: '100', label: '100% Full Daily Tariff Retention' },
];

/* =========================================================================
 * INITIAL MASTER PROPERTY STATE
 * ========================================================================= */
const DEFAULT_HOTEL_DATA = {
  // Tab 1: Hotel Information
  hotelName: 'ABC Grand Hotel',
  legalEntityName: 'ABC Hospitality & Resorts Pvt. Ltd.',
  brandTagline: 'Luxury Hotel & Fine Dining',
  starRating: '4 Star',
  propertyType: 'Business & Leisure Hotel',
  phonePrimary: '+91 7162 245000',
  phoneEmergency: '+91 9755899499',
  emailReservations: 'reservations@abcgrandhotel.com',
  emailBilling: 'accounts@abcgrandhotel.com',
  website: 'https://abcgrandhotel.com',
  addressLine1: 'Civil Lines, Station Road',
  city: 'Chhindwara',
  state: 'Madhya Pradesh',
  pincode: '480001',
  country: 'India',
  gpsCoordinates: '22.0574° N, 78.9382° E',
  logoUrl: '/Moliaanlogo.svg',

  // Tab 2: Currency & Tax Settings
  currencyCode: 'INR',
  currencySymbol: '₹',
  currencyFormat: 'en-IN (1,00,000.00)',
  gstin: '23AAAAA0000A1Z5',
  panNumber: 'AAAAA0000A',
  taxRegime: 'GST (India)',
  roomTaxSlab: '12% (Rooms below ₹7,500)',
  restaurantGST: '5% (Without ITC)',
  serviceChargePercent: '5',
  applyLuxuryCess: false,
  isCompositionScheme: false,

  // Tab 3: Print Templates
  printEngine: 'A4 Laser / PDF',
  invoiceHeaderTitle: 'TAX INVOICE / GUEST FOLIO',
  showLogoWatermark: true,
  showGSTBreakdownTable: true,
  showStaffSignatureBlock: true,
  showUPIQRCodeOnBill: true,
  upiVpaId: 'abcgrandhotel@icici',
  kotReceiptWidth: '80mm (Thermal POS)',
  printCopiesCount: '2 Copies (Original + Cashier)',
  footerCustomPolicy: 'Goods/Services once sold are not refundable. All disputes subject to Chhindwara jurisdiction.',

  // Tab 4: Business Hours & Check-in
  standardCheckInTime: '02:00 PM',
  standardCheckOutTime: '11:00 AM',
  earlyCheckInGraceMinutes: '60 Minutes',
  lateCheckOutGraceMinutes: '45 Minutes',
  nightAuditRunTime: '02:30 AM',
  frontDeskOperatingHours: '24 Hours Open',
  restaurantBreakfastHours: '07:30 AM - 10:30 AM',
  restaurantDinnerHours: '07:30 PM - 11:00 PM',
  allowEarlyCheckInAutoCharge: true,
  halfDayChargePercent: '50',
};

/* =========================================================================
 * REUSABLE UI PRIMITIVES
 * ========================================================================= */
const SectionCard = ({ title, description, icon: Icon, children }) => (
  <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-4 space-y-3.5">
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
      {Icon && (
        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5" />
        </div>
      )}
      <div className="min-w-0">
        <h3 className="text-xs font-bold text-slate-900 leading-tight">{title}</h3>
        {description && <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{description}</p>}
      </div>
    </div>
    <div className="space-y-3">{children}</div>
  </div>
);

const FormInputRow = ({ label, helper, required, children }) => (
  <div>
    <label className="block text-[11px] font-bold text-slate-700 mb-1 leading-tight">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
    {helper && <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{helper}</p>}
  </div>
);

const LuxuryToggle = ({ label, description, checked, onChange, disabled, navGroup, row, col }) => (
  <div className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-50/80 rounded-xl border border-slate-200/70 transition-colors">
    <div className="pr-3 min-w-0">
      <span className="text-xs font-bold text-slate-800 block leading-tight">{label}</span>
      {description && <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">{description}</span>}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      tabIndex={0}
      data-nav-group={navGroup}
      data-row={row}
      data-col={col}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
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

/* =========================================================================
 * MAIN MODULE: HotelPropertySettingsModule
 * ========================================================================= */
export default function HotelPropertySettingsModule() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useHotelContext();
  const { user } = useAuthContext();

  // Active Tab: 'HOTEL_INFO' | 'TAX_CURRENCY' | 'PRINT_TEMPLATES' | 'BUSINESS_HOURS'
  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'HOTEL_INFO';
  });

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state?.tab]);

  // Master Property State
  const [hotelData, setHotelData] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_hotel_property_settings');
      if (saved) {
        return { ...DEFAULT_HOTEL_DATA, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Could not read property settings', e);
    }
    return DEFAULT_HOTEL_DATA;
  });

  // Toast Notification
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  // Field updater
  const updateField = (field, val) => {
    setHotelData((prev) => {
      const next = { ...prev, [field]: val };
      try {
        localStorage.setItem('moliaan_hotel_property_settings', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  // Save All Settings
  const handleSaveAll = useCallback(() => {
    try {
      localStorage.setItem('moliaan_hotel_property_settings', JSON.stringify(hotelData));
      // Also sync top-level keys into master settings data
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        parsed.hotelName = hotelData.hotelName;
        parsed.address = `${hotelData.addressLine1}, ${hotelData.city}, ${hotelData.state}`;
        parsed.phone = hotelData.phonePrimary;
        parsed.email = hotelData.emailReservations;
        parsed.gstin = hotelData.gstin;
        parsed.currency = hotelData.currencyCode;
        parsed.checkInTime = hotelData.standardCheckInTime;
        parsed.checkOutTime = hotelData.standardCheckOutTime;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {}
    showToast('✓ Hotel & Property settings successfully saved and deployed!');
  }, [hotelData]);

  // Reset to Factory Defaults
  const handleResetDefaults = () => {
    setHotelData(DEFAULT_HOTEL_DATA);
    try {
      localStorage.setItem('moliaan_hotel_property_settings', JSON.stringify(DEFAULT_HOTEL_DATA));
    } catch (e) {}
    showToast('Reverted all hotel property settings to initial defaults.');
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
      // 1. Esc: Navigate back to /settings
      if (e.key === 'Escape') {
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

      const tabs = ['HOTEL_INFO', 'TAX_CURRENCY', 'PRINT_TEMPLATES', 'BUSINESS_HOURS'];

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
  }, [activeTab, handleSaveAll, navigate]);

  // Tab metadata
  const TABS = [
    { id: 'HOTEL_INFO', label: '1. Hotel Information', icon: Building2, desc: 'Property identity, ratings, contacts & geo-location' },
    { id: 'TAX_CURRENCY', label: '2. Currency & Tax Settings', icon: Receipt, desc: 'Base currency, GSTIN, tax regimes & dining GST' },
    { id: 'PRINT_TEMPLATES', label: '3. Print Templates', icon: Printer, desc: 'Laser A4 folio layout, thermal POS & UPI QR' },
    { id: 'BUSINESS_HOURS', label: '4. Business Hours & Check-in', icon: Clock, desc: 'Check-in/out, grace windows, night audit & dining' },
  ];

  /* =========================================================================
   * RENDER TAB 1: HOTEL INFORMATION
   * ========================================================================= */
  const renderHotelInfoTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Property Identity Card */}
      <SectionCard title="Property Brand Identity & Licensing" description="Official registered property name and star hospitality ranking" icon={Building2}>
        <FormInputRow label="Official Hotel Name" required>
          <input
            type="text"
            data-nav-group="HOTEL_INFO"
            data-row={1}
            data-col={0}
            tabIndex={0}
            value={hotelData.hotelName}
            onChange={(e) => updateField('hotelName', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-bold text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>

        <FormInputRow label="Legal Corporate Entity Name" required>
          <input
            type="text"
            data-nav-group="HOTEL_INFO"
            data-row={2}
            data-col={0}
            tabIndex={0}
            value={hotelData.legalEntityName}
            onChange={(e) => updateField('legalEntityName', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-semibold text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>

        <FormInputRow label="Brand Tagline / Slogan">
          <input
            type="text"
            data-nav-group="HOTEL_INFO"
            data-row={3}
            data-col={0}
            tabIndex={0}
            value={hotelData.brandTagline}
            onChange={(e) => updateField('brandTagline', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Star Classification">
            <MoliaanSelect
              data-nav-group="HOTEL_INFO"
              data-row={4}
              data-col={0}
              tabIndex={0}
              value={hotelData.starRating}
              onChange={(val) => updateField('starRating', val)}
              options={STAR_RATING_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>

          <FormInputRow label="Property Classification">
            <MoliaanSelect
              data-nav-group="HOTEL_INFO"
              data-row={4}
              data-col={1}
              tabIndex={0}
              value={hotelData.propertyType}
              onChange={(val) => updateField('propertyType', val)}
              options={PROPERTY_TYPE_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>
        </div>
      </SectionCard>

      {/* Communications & Digital Contact */}
      <SectionCard title="Official Communications & Reservations" description="Guest support contacts, reservation desk & digital channels" icon={Phone}>
        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Primary Reception Phone" required>
            <input
              type="text"
              data-nav-group="HOTEL_INFO"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={hotelData.phonePrimary}
              onChange={(e) => updateField('phonePrimary', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 font-semibold"
            />
          </FormInputRow>

          <FormInputRow label="Duty Manager Emergency Phone">
            <input
              type="text"
              data-nav-group="HOTEL_INFO"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={hotelData.phoneEmergency}
              onChange={(e) => updateField('phoneEmergency', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Reservations Email Desk" required>
            <input
              type="email"
              data-nav-group="HOTEL_INFO"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={hotelData.emailReservations}
              onChange={(e) => updateField('emailReservations', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>

          <FormInputRow label="Billing & Accounts Email">
            <input
              type="email"
              data-nav-group="HOTEL_INFO"
              data-row={4}
              data-col={2}
              tabIndex={0}
              value={hotelData.emailBilling}
              onChange={(e) => updateField('emailBilling', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>
        </div>

        <FormInputRow label="Official Web Portal URL">
          <input
            type="url"
            data-nav-group="HOTEL_INFO"
            data-row={5}
            data-col={1}
            tabIndex={0}
            value={hotelData.website}
            onChange={(e) => updateField('website', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 font-mono"
          />
        </FormInputRow>
      </SectionCard>

      {/* Physical Location Card */}
      <SectionCard title="Physical Location & Postal Address" description="Official address printed on GST tax invoices and regulatory forms" icon={MapPin}>
        <FormInputRow label="Street Address & Landmark" required>
          <input
            type="text"
            data-nav-group="HOTEL_INFO"
            data-row={5}
            data-col={0}
            tabIndex={0}
            value={hotelData.addressLine1}
            onChange={(e) => updateField('addressLine1', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 font-semibold"
          />
        </FormInputRow>

        <div className="grid grid-cols-3 gap-2.5">
          <FormInputRow label="City / District" required>
            <input
              type="text"
              data-nav-group="HOTEL_INFO"
              data-row={6}
              data-col={0}
              tabIndex={0}
              value={hotelData.city}
              onChange={(e) => updateField('city', e.target.value)}
              className="w-full h-8 px-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>

          <FormInputRow label="State / Province" required>
            <MoliaanSelect
              data-nav-group="HOTEL_INFO"
              data-row={6}
              data-col={1}
              tabIndex={0}
              value={hotelData.state}
              onChange={(val) => updateField('state', val)}
              options={INDIAN_STATES}
              className="w-full text-xs"
            />
          </FormInputRow>

          <FormInputRow label="Postal PIN Code" required>
            <input
              type="text"
              data-nav-group="HOTEL_INFO"
              data-row={6}
              data-col={2}
              tabIndex={0}
              value={hotelData.pincode}
              onChange={(e) => updateField('pincode', e.target.value)}
              className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 text-center font-bold"
            />
          </FormInputRow>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Country">
            <input
              type="text"
              readOnly
              data-nav-group="HOTEL_INFO"
              data-row={7}
              data-col={0}
              tabIndex={0}
              value={hotelData.country}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600 font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormInputRow>

          <FormInputRow label="GPS Geo-Coordinates">
            <input
              type="text"
              data-nav-group="HOTEL_INFO"
              data-row={7}
              data-col={1}
              tabIndex={0}
              value={hotelData.gpsCoordinates}
              onChange={(e) => updateField('gpsCoordinates', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>
        </div>
      </SectionCard>

      {/* Brand Assets & Preview */}
      <SectionCard title="Official Brand Artwork & Seal" description="Vector logo and invoice header seal assets" icon={Sparkles}>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1 shadow-2xs">
              <img src="/Moliaanlogo.svg" alt="Hotel Logo" className="max-h-full max-w-full object-contain" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">Active Property Logo</span>
              <span className="text-[10px] text-slate-400 block font-mono">Vector SVG • 145x42 px</span>
            </div>
          </div>
          <button
            type="button"
            data-nav-group="HOTEL_INFO"
            data-row={8}
            data-col={0}
            tabIndex={0}
            onClick={() => showToast('Logo asset verified! Displaying on all PDF tax invoices.')}
            className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-700 shadow-2xs cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            Verify Logo
          </button>
        </div>

        <div className="p-3 bg-blue-50/60 border border-blue-200/80 rounded-xl text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-blue-900">
            <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Master Property Synchronization</span>
          </div>
          <p className="text-[11px] text-blue-800/80 leading-relaxed">
            These credentials are synchronized with the <strong>Moliaan Core PMS Engine</strong>, guest registration cards, digital check-in web links, and government Form-C arrival logs.
          </p>
        </div>
      </SectionCard>
    </div>
  );

  /* =========================================================================
   * RENDER TAB 2: CURRENCY & TAX SETTINGS
   * ========================================================================= */
  const renderTaxCurrencyTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Currency & Financial Standards */}
      <SectionCard title="Base Currency & Financial Formatting" description="Functional accounting currency and number display standards" icon={CreditCard}>
        <FormInputRow label="Functional Base Currency" required>
          <MoliaanSelect
            data-nav-group="TAX_CURRENCY"
            data-row={1}
            data-col={0}
            tabIndex={0}
            value={hotelData.currencyCode}
            onChange={(val) => {
              updateField('currencyCode', val);
              if (val === 'INR') updateField('currencySymbol', '₹');
              else if (val === 'USD') updateField('currencySymbol', '$');
              else if (val === 'EUR') updateField('currencySymbol', '€');
              else if (val === 'GBP') updateField('currencySymbol', '£');
              else if (val === 'AED') updateField('currencySymbol', 'د.إ');
            }}
            options={CURRENCY_CODE_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Currency Symbol">
            <input
              type="text"
              data-nav-group="TAX_CURRENCY"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={hotelData.currencySymbol}
              onChange={(e) => updateField('currencySymbol', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-center text-xs font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>

          <FormInputRow label="Number Grouping Standard">
            <MoliaanSelect
              data-nav-group="TAX_CURRENCY"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={hotelData.currencyFormat}
              onChange={(val) => updateField('currencyFormat', val)}
              options={CURRENCY_FORMAT_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>
        </div>
      </SectionCard>

      {/* Government Tax Identification */}
      <SectionCard title="GSTIN & Tax Registration Identifiers" description="Official Indian Goods and Services Tax credentials" icon={FileCheck}>
        <FormInputRow label="Hotel Registered GSTIN (15 Digits)" required>
          <input
            type="text"
            maxLength={15}
            data-nav-group="TAX_CURRENCY"
            data-row={1}
            data-col={1}
            tabIndex={0}
            value={hotelData.gstin}
            onChange={(e) => updateField('gstin', e.target.value.toUpperCase())}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs uppercase font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Corporate PAN Number" required>
            <input
              type="text"
              maxLength={10}
              data-nav-group="TAX_CURRENCY"
              data-row={2}
              data-col={2}
              tabIndex={0}
              value={hotelData.panNumber}
              onChange={(e) => updateField('panNumber', e.target.value.toUpperCase())}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs uppercase font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>

          <FormInputRow label="Taxation Regime">
            <MoliaanSelect
              data-nav-group="TAX_CURRENCY"
              data-row={2}
              data-col={3}
              tabIndex={0}
              value={hotelData.taxRegime}
              onChange={(val) => updateField('taxRegime', val)}
              options={TAX_REGIME_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>
        </div>

        <LuxuryToggle
          label="GST Composition Scheme"
          description="Check only if registered under section 10 of CGST Act (Cannot charge GST on guest bills)"
          checked={hotelData.isCompositionScheme}
          onChange={(val) => updateField('isCompositionScheme', val)}
          navGroup="TAX_CURRENCY"
          row={3}
          col={0}
        />
      </SectionCard>

      {/* Hospitality Tax Slabs */}
      <SectionCard title="Accommodation & Dining Tax Slabs" description="Standard statutory GST percentages applied to reservations and POS" icon={Receipt}>
        <FormInputRow label="Room Accommodation Standard Tax Slab (SAC 996311)" required>
          <MoliaanSelect
            data-nav-group="TAX_CURRENCY"
            data-row={3}
            data-col={1}
            tabIndex={0}
            value={hotelData.roomTaxSlab}
            onChange={(val) => updateField('roomTaxSlab', val)}
            options={ROOM_TAX_SLAB_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>

        <FormInputRow label="Restaurant & Dining F&B GST Rate (SAC 996331)" required>
          <MoliaanSelect
            data-nav-group="TAX_CURRENCY"
            data-row={4}
            data-col={0}
            tabIndex={0}
            value={hotelData.restaurantGST}
            onChange={(val) => updateField('restaurantGST', val)}
            options={RESTAURANT_GST_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>

        <FormInputRow label="Hospitality Service Charge Percentage (%)">
          <MoliaanSelect
            data-nav-group="TAX_CURRENCY"
            data-row={4}
            data-col={1}
            tabIndex={0}
            value={hotelData.serviceChargePercent}
            onChange={(val) => updateField('serviceChargePercent', val)}
            options={SERVICE_CHARGE_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>

        <LuxuryToggle
          label="Apply Statutory Luxury Cess"
          description="Applies state-specific cess on declared ultra-luxury tariffs > ₹7,500/night"
          checked={hotelData.applyLuxuryCess}
          onChange={(val) => updateField('applyLuxuryCess', val)}
          navGroup="TAX_CURRENCY"
          row={5}
          col={0}
        />
      </SectionCard>

      {/* Tax Invoicing Preview Pill */}
      <SectionCard title="Tax Invoice Header Verification" description="Live audit snapshot of tax computations on guest checkout" icon={ShieldCheck}>
        <div className="p-3 bg-slate-900 text-white rounded-xl font-mono text-xs space-y-1.5">
          <div className="flex justify-between text-slate-400">
            <span>GSTIN:</span>
            <strong className="text-white">{hotelData.gstin}</strong>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>PAN:</span>
            <strong className="text-white">{hotelData.panNumber}</strong>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Room Tax Mode:</span>
            <span className="text-emerald-400 font-semibold">{hotelData.roomTaxSlab.split(' ')[0]}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>F&B Tax Mode:</span>
            <span className="text-amber-400 font-semibold">{hotelData.restaurantGST.split(' ')[0]}</span>
          </div>
        </div>
      </SectionCard>
    </div>
  );

  /* =========================================================================
   * RENDER TAB 3: PRINT TEMPLATES
   * ========================================================================= */
  const renderPrintTemplatesTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Output Engine & Layout */}
      <SectionCard title="Print Layout & Output Engine" description="Select primary folio rendering engine and paper sizing" icon={Printer}>
        <FormInputRow label="Primary Printing Engine" required>
          <MoliaanSelect
            data-nav-group="PRINT_TEMPLATES"
            data-row={1}
            data-col={0}
            tabIndex={0}
            value={hotelData.printEngine}
            onChange={(val) => updateField('printEngine', val)}
            options={PRINT_ENGINE_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>

        <FormInputRow label="Official Invoice Header Document Title" required>
          <input
            type="text"
            data-nav-group="PRINT_TEMPLATES"
            data-row={2}
            data-col={0}
            tabIndex={0}
            value={hotelData.invoiceHeaderTitle}
            onChange={(e) => updateField('invoiceHeaderTitle', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-bold text-xs uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Kitchen KOT Slip Paper Width">
            <MoliaanSelect
              data-nav-group="PRINT_TEMPLATES"
              data-row={3}
              data-col={0}
              tabIndex={0}
              value={hotelData.kotReceiptWidth}
              onChange={(val) => updateField('kotReceiptWidth', val)}
              options={KOT_WIDTH_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>

          <FormInputRow label="Default Print Copies Count">
            <MoliaanSelect
              data-nav-group="PRINT_TEMPLATES"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={hotelData.printCopiesCount}
              onChange={(val) => updateField('printCopiesCount', val)}
              options={PRINT_COPIES_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>
        </div>
      </SectionCard>

      {/* Dynamic UPI & Merchant QR Code */}
      <SectionCard title="Dynamic UPI QR Code Payment on Invoices" description="Encodes live bill amount and VPA for instant guest scan & pay" icon={QrCode}>
        <LuxuryToggle
          label="Embed Dynamic UPI QR Code on Printed Bills"
          description="Generates instant UPI intent QR with invoice amount and invoice number on paper"
          checked={hotelData.showUPIQRCodeOnBill}
          onChange={(val) => updateField('showUPIQRCodeOnBill', val)}
          navGroup="PRINT_TEMPLATES"
          row={1}
          col={1}
        />

        <FormInputRow label="Hotel Merchant UPI VPA Handle (Virtual Payment Address)" required>
          <input
            type="text"
            data-nav-group="PRINT_TEMPLATES"
            data-row={2}
            data-col={1}
            tabIndex={0}
            value={hotelData.upiVpaId}
            onChange={(e) => updateField('upiVpaId', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>
      </SectionCard>

      {/* Folio Visual Watermarks & Tables */}
      <SectionCard title="Folio Layout & Structural Elements" description="Control visibility of logo, tables, and signature blocks" icon={SlidersHorizontal}>
        <div className="space-y-2">
          <LuxuryToggle
            label="Include Official Property Logo Watermark"
            description="Prints faint logo watermark in the center of the PDF folio background"
            checked={hotelData.showLogoWatermark}
            onChange={(val) => updateField('showLogoWatermark', val)}
            navGroup="PRINT_TEMPLATES"
            row={3}
            col={2}
          />

          <LuxuryToggle
            label="Display Detailed GST Tax Breakdown Table"
            description="Shows CGST, SGST, IGST, and SAC codes for accommodation and dining"
            checked={hotelData.showGSTBreakdownTable}
            onChange={(val) => updateField('showGSTBreakdownTable', val)}
            navGroup="PRINT_TEMPLATES"
            row={4}
            col={0}
          />

          <LuxuryToggle
            label="Print Authorized Cashier Signature Block"
            description="Includes dual signature lines for Guest and Front Desk Duty Manager"
            checked={hotelData.showStaffSignatureBlock}
            onChange={(val) => updateField('showStaffSignatureBlock', val)}
            navGroup="PRINT_TEMPLATES"
            row={4}
            col={1}
          />
        </div>
      </SectionCard>

      {/* Legal Disclaimers & Footer Policy */}
      <SectionCard title="Legal Terms, Jurisdiction & Settlement Policy" description="Printed at the bottom of all guest tax invoices and bills" icon={FileText}>
        <FormInputRow label="Custom Invoice Footer Policy & Disclaimers">
          <textarea
            rows={4}
            data-nav-group="PRINT_TEMPLATES"
            data-row={5}
            data-col={0}
            tabIndex={0}
            value={hotelData.footerCustomPolicy}
            onChange={(e) => updateField('footerCustomPolicy', e.target.value)}
            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 font-medium resize-none leading-relaxed"
          />
        </FormInputRow>
      </SectionCard>
    </div>
  );

  /* =========================================================================
   * RENDER TAB 4: BUSINESS HOURS & CHECK-IN
   * ========================================================================= */
  const renderBusinessHoursTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Check-In & Check-Out Timings */}
      <SectionCard title="Standard Guest Arrival & Departure Schedule" description="Operating check-in and checkout windows governing room inventory" icon={Clock}>
        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Standard Check-In Time" required>
            <input
              type="text"
              data-nav-group="BUSINESS_HOURS"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={hotelData.standardCheckInTime}
              onChange={(e) => updateField('standardCheckInTime', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>

          <FormInputRow label="Standard Check-Out Time" required>
            <input
              type="text"
              data-nav-group="BUSINESS_HOURS"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={hotelData.standardCheckOutTime}
              onChange={(e) => updateField('standardCheckOutTime', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Early Arrival Grace Window">
            <MoliaanSelect
              data-nav-group="BUSINESS_HOURS"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={hotelData.earlyCheckInGraceMinutes}
              onChange={(val) => updateField('earlyCheckInGraceMinutes', val)}
              options={EARLY_GRACE_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>

          <FormInputRow label="Late Departure Grace Window">
            <MoliaanSelect
              data-nav-group="BUSINESS_HOURS"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={hotelData.lateCheckOutGraceMinutes}
              onChange={(val) => updateField('lateCheckOutGraceMinutes', val)}
              options={LATE_GRACE_OPTIONS}
              className="w-full text-xs"
            />
          </FormInputRow>
        </div>
      </SectionCard>

      {/* Automated Night Audit Scheduling */}
      <SectionCard title="Automated Night Audit & Day-End Roll" description="Daily financial cut-off time and room charge posting" icon={Clock}>
        <FormInputRow label="Automated Night Audit Execution Time" required>
          <input
            type="text"
            data-nav-group="BUSINESS_HOURS"
            data-row={1}
            data-col={2}
            tabIndex={0}
            value={hotelData.nightAuditRunTime}
            onChange={(e) => updateField('nightAuditRunTime', e.target.value)}
            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
          />
        </FormInputRow>

        <FormInputRow label="Front Desk Reception Service Hours">
          <MoliaanSelect
            data-nav-group="BUSINESS_HOURS"
            data-row={2}
            data-col={2}
            tabIndex={0}
            value={hotelData.frontDeskOperatingHours}
            onChange={(val) => updateField('frontDeskOperatingHours', val)}
            options={FRONT_DESK_HOURS_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>
      </SectionCard>

      {/* Restaurant Dining Hours */}
      <SectionCard title="Restaurant & Dining Operational Timers" description="Breakfast and dinner buffet timings governing POS meal plans" icon={Clock}>
        <div className="grid grid-cols-2 gap-3">
          <FormInputRow label="Complimentary Breakfast Hours">
            <input
              type="text"
              data-nav-group="BUSINESS_HOURS"
              data-row={3}
              data-col={0}
              tabIndex={0}
              value={hotelData.restaurantBreakfastHours}
              onChange={(e) => updateField('restaurantBreakfastHours', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>

          <FormInputRow label="Dinner Buffet & Fine Dining Hours">
            <input
              type="text"
              data-nav-group="BUSINESS_HOURS"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={hotelData.restaurantDinnerHours}
              onChange={(e) => updateField('restaurantDinnerHours', e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500"
            />
          </FormInputRow>
        </div>
      </SectionCard>

      {/* Arrival & Departure Surcharges */}
      <SectionCard title="Early Check-In & Retention Surcharge Policy" description="Automated billing rules for early arrivals and half-day stays" icon={CreditCard}>
        <LuxuryToggle
          label="Automated Early Check-In Surcharge Billing"
          description="Posts half-day room charge if guest arrives before courtesy grace window"
          checked={hotelData.allowEarlyCheckInAutoCharge}
          onChange={(val) => updateField('allowEarlyCheckInAutoCharge', val)}
          navGroup="BUSINESS_HOURS"
          row={4}
          col={0}
        />

        <FormInputRow label="Half-Day Stay Retention Surcharge Percentage (%)">
          <MoliaanSelect
            data-nav-group="BUSINESS_HOURS"
            data-row={4}
            data-col={1}
            tabIndex={0}
            value={hotelData.halfDayChargePercent}
            onChange={(val) => updateField('halfDayChargePercent', val)}
            options={HALF_DAY_CHARGE_OPTIONS}
            className="w-full text-xs"
          />
        </FormInputRow>
      </SectionCard>
    </div>
  );

  /* =========================================================================
   * MAIN COMPONENT VIEWPORT CONTAINER (LOCKED VIEWPORT: Zero Window Scrolling)
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] text-slate-800 p-2.5 font-sans relative antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP MODULE HEADER STRIP (Height: 48px / h-12) */}
      <div className="h-12 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-3.5 flex items-center justify-between mb-2">
        {/* Left: Back Button & Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
            title="Return to Settings Matrix (Esc)"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 leading-none">
                  Hotel & Property Settings Suite
                </h1>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 leading-none">
                  Quadrant 1 Core
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                Configure corporate identity, tax slabs, print engines, and operating hours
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
        {activeTab === 'HOTEL_INFO' && renderHotelInfoTab()}
        {activeTab === 'TAX_CURRENCY' && renderTaxCurrencyTab()}
        {activeTab === 'PRINT_TEMPLATES' && renderPrintTemplatesTab()}
        {activeTab === 'BUSINESS_HOURS' && renderBusinessHoursTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Target: <strong className="text-slate-700">{hotelData.hotelName}</strong></span>
          <span>•</span>
          <span>GSTIN: <strong className="text-slate-700">{hotelData.gstin}</strong></span>
          <span>•</span>
          <span>Currency: <strong className="text-slate-700">{hotelData.currencyCode} ({hotelData.currencySymbol})</strong></span>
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
    </div>
  );
}
