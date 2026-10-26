import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  CalendarX,
  Crown,
  Globe,
  Camera,
  FileCheck,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Percent,
  Calculator,
  Award,
  Sparkles,
  Sliders,
  DollarSign
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const ID_TYPE_OPTIONS = [
  { value: 'Aadhaar, Passport, DL, Voter ID', label: 'All Standard Govt IDs (Aadhaar, Passport, DL, Voter ID)' },
  { value: 'Passport & Visa Only (International)', label: 'Passport & Valid Visa Only (Strict Foreign Desk)' },
  { value: 'Aadhaar Card Mandatory', label: 'Aadhaar Card Priority (UIDAI QR Verification)' },
];

const CANCELLATION_WINDOW_OPTIONS = [
  { value: '12', label: '12 Hours Prior to 12:00 PM Check-In' },
  { value: '24', label: '24 Hours Prior (Standard Industry Policy)' },
  { value: '48', label: '48 Hours Prior (Peak Weekend Season)' },
  { value: '72', label: '72 Hours Prior (Non-Refundable Seasonal Window)' },
];

const CANCEL_CHARGE_OPTIONS = [
  { value: '25%', label: '25% Retention of Room Tariff' },
  { value: '50%', label: '50% Retention (Standard Cancellation Charge)' },
  { value: '100%', label: '100% Full First Night Retention' },
];

const CHANNEL_SYNC_OPTIONS = [
  { value: 'Instant 2-Way Push', label: 'Instant 2-Way Realtime API Push (MakeMyTrip, Booking.com, Agoda)' },
  { value: 'Hourly Scheduled', label: 'Hourly Scheduled Polling Batch' },
  { value: 'Manual Sync', label: 'Manual Channel Manager Sync Only' },
];

const WALKIN_DISCOUNT_OPTIONS = [
  { value: '0%', label: '0% (Standard Published Rack Tariff)' },
  { value: '5%', label: '5% Courtesy Walk-In Discount' },
  { value: '10%', label: '10% Direct Guest Privilege Rate' },
  { value: '15%', label: '15% Manager Discretionary Walk-In Rate' },
];

const OVERBOOKING_OPTIONS = [
  { value: '0% Strict', label: '0% Strict (Zero Overbooking Permitted)' },
  { value: '2% Safety Margin', label: '2% Safety Cushion (Offset Average No-shows)' },
  { value: '5% Aggressive', label: '5% Peak Season Yield Overbooking' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_GUEST_SETTINGS = {
  // Tab 1: ID Proof Verification
  mandatoryGovtIDAtCheckIn: true,
  requireIDProofOnCheckin: true,
  allowedIDTypes: 'Aadhaar, Passport, DL, Voter ID',
  captureIDPhotoWebcam: true,
  requireForeignGuestFormC: true,
  enableDigitalGuestSignature: true,
  maskAadhaarFirst8Digits: true,

  // Tab 2: Cancellation Policies
  freeCancellationWindowHours: '24',
  allowGuestCancellation: true,
  standardCancellationCharge: '50%',
  nonRefundableRatePlanEnabled: true,
  autoRefundToOriginalSource: true,
  noshowRetentionHours: '24 Hours',

  // Tab 3: Guest Loyalty & VIP
  enableMoliaanClubRewards: true,
  pointsPer100Spent: '10',
  silverTierThreshold: '25000',
  goldTierThreshold: '75000',
  complimentaryBreakfastForVIP: true,
  vipFreeRoomUpgrade: true,
  loyaltyRedemptionValue: '0.50',

  // Tab 4: Booking Channels & OTA
  channelSyncMode: 'Instant 2-Way Push',
  directWalkInDiscountRate: '5%',
  enableOTAChannels: true,
  maxAdvanceBookingDays: '180',
  autoConfirmDirectBookings: true,
  overbookingSafetyMargin: '0% Strict'
};

/* =========================================================================
 * REUSABLE LUXURY TOGGLE SWITCH
 * ========================================================================= */
const LuxuryToggle = ({ label, description, checked, onChange, disabled, navGroup, row, col }) => (
  <div className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-50/80 rounded-xl border border-slate-200/70 transition-colors">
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-1 ${
        checked ? 'bg-cyan-600' : 'bg-slate-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

/* =========================================================================
 * MAIN COMPONENT: GuestReservationSettingsModule
 * ========================================================================= */
export default function GuestReservationSettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'ID_PROOF';
  });

  const [guestSettings, setGuestSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_guest_reservation_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_GUEST_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read guestSettings from localStorage', e);
    }
    return DEFAULT_GUEST_SETTINGS;
  });

  // Simulator in Tab 2
  const [simTariff, setSimTariff] = useState('4000');
  const [simHoursBefore, setSimHoursBefore] = useState('14');

  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setGuestSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_guest_reservation_settings', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.guestReservation) parsed.guestReservation = {};
        parsed.guestReservation.guestSettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving guest settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(guestSettings);
    showToast('✓ Guest & Reservation policies successfully saved & synchronized!');
    if (notify) {
      notify('Guest & Reservation settings updated', 'success');
    }
  }, [guestSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setGuestSettings(DEFAULT_GUEST_SETTINGS);
    persistAll(DEFAULT_GUEST_SETTINGS);
    showToast('Reverted Guest & Reservation Settings to factory defaults.');
  };

  /* =========================================================================
   * 2D SPATIAL KEYBOARD ENGINE: Arrow navigation, F8 save, Esc back
   * ========================================================================= */
  useEffect(() => {
    const timer = setTimeout(() => {
      const firstEl = document.querySelector(`[data-nav-group="CONTENT_FORM"][data-row="1"][data-col="0"]`) ||
                      document.querySelector(`[data-nav-group="CONTENT_FORM"]`);
      if (firstEl) firstEl.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [activeTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/settings');
        return;
      }

      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveAll();
        return;
      }

      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleResetDefaults();
        return;
      }

      const tabs = ['ID_PROOF', 'CANCELLATION', 'LOYALTY_VIP', 'BOOKING_CHANNELS'];
      if (e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        setActiveTab(tabs[parseInt(e.key, 10) - 1]);
        return;
      }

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

      if (e.key === ' ' && active?.getAttribute('role') === 'switch') {
        e.preventDefault();
        active.click();
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (isInputText && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          return;
        }

        const navGroup = active?.getAttribute('data-nav-group');
        const currentRow = parseInt(active?.getAttribute('data-row') ?? '-1', 10);
        const currentCol = parseInt(active?.getAttribute('data-col') ?? '-1', 10);

        if (currentRow !== -1 && currentCol !== -1 && navGroup) {
          e.preventDefault();
          let targetRow = currentRow;
          let targetCol = currentCol;

          if (e.key === 'ArrowUp') targetRow -= 1;
          if (e.key === 'ArrowDown') targetRow += 1;
          if (e.key === 'ArrowLeft') targetCol -= 1;
          if (e.key === 'ArrowRight') targetCol += 1;

          let nextEl = document.querySelector(`[data-nav-group="${navGroup}"][data-row="${targetRow}"][data-col="${targetCol}"]`);

          if (!nextEl && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            const sameRowEls = document.querySelectorAll(`[data-nav-group="${navGroup}"][data-row="${targetRow}"]`);
            if (sameRowEls.length > 0) nextEl = sameRowEls[0];
          }

          if (nextEl) nextEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, handleSaveAll, navigate]);

  // Simulator in Tab 2
  const cancelSim = useMemo(() => {
    const tariff = Math.max(0, parseFloat(simTariff) || 0);
    const hours = Math.max(0, parseFloat(simHoursBefore) || 0);
    const windowHours = parseFloat(guestSettings.freeCancellationWindowHours) || 24;

    const isFree = hours >= windowHours;
    let retentionPct = 0;
    if (!isFree) {
      if (guestSettings.standardCancellationCharge === '25%') retentionPct = 25;
      else if (guestSettings.standardCancellationCharge === '50%') retentionPct = 50;
      else retentionPct = 100;
    }

    const retentionAmount = (tariff * retentionPct) / 100;
    const refundAmount = tariff - retentionAmount;

    return {
      isFree,
      retentionPct,
      retentionAmount,
      refundAmount
    };
  }, [simTariff, simHoursBefore, guestSettings]);

  /* =========================================================================
   * TAB 1: ID Proof Verification
   * ========================================================================= */
  const renderIdProofTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <ShieldCheck className="w-4 h-4 text-cyan-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Mandatory Guest Identity Proof & Compliance</h3>
            <p className="text-[10px] text-slate-400">Enforce police registration regulations, foreign guest Form-C and digital signatures</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Permitted Govt Photo Identification Documents</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={guestSettings.allowedIDTypes}
              onChange={(val) => updateField('allowedIDTypes', val)}
              options={ID_TYPE_OPTIONS}
              size="sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <LuxuryToggle
              label="Mandatory Govt ID Upload at Check-In"
              description="Front desk agent cannot issue room keycard without attaching scanned ID or photo"
              checked={guestSettings.mandatoryGovtIDAtCheckIn}
              onChange={(val) => updateField('mandatoryGovtIDAtCheckIn', val)}
              navGroup="CONTENT_FORM"
              row={2}
              col={0}
            />

            <LuxuryToggle
              label="Webcam Guest Photo Capture"
              description="Activates counter webcam to snap guest portrait during registration card check-in"
              checked={guestSettings.captureIDPhotoWebcam}
              onChange={(val) => updateField('captureIDPhotoWebcam', val)}
              navGroup="CONTENT_FORM"
              row={2}
              col={1}
            />

            <LuxuryToggle
              label="Mandatory Form-C for Foreign Passport Holders"
              description="Requires passport, Indian visa number and port of entry capture for Bureau of Immigration report"
              checked={guestSettings.requireForeignGuestFormC}
              onChange={(val) => updateField('requireForeignGuestFormC', val)}
              navGroup="CONTENT_FORM"
              row={3}
              col={0}
            />

            <LuxuryToggle
              label="Digital Guest Signature on Tablet / Screen"
              description="Prompts guest to digitally sign Terms & Conditions on counter touchscreen stylus"
              checked={guestSettings.enableDigitalGuestSignature}
              onChange={(val) => updateField('enableDigitalGuestSignature', val)}
              navGroup="CONTENT_FORM"
              row={3}
              col={1}
            />

            <LuxuryToggle
              label="Mask First 8 Digits of Aadhaar (UIDAI Compliance)"
              description="Automatically masks first 8 digits (XXXX-XXXX-1234) on uploaded files to comply with privacy laws"
              checked={guestSettings.maskAadhaarFirst8Digits}
              onChange={(val) => updateField('maskAadhaarFirst8Digits', val)}
              navGroup="CONTENT_FORM"
              row={4}
              col={0}
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2: Cancellation Policies
   * ========================================================================= */
  const renderCancellationTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-1">
      <div className="lg:col-span-7 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
            <CalendarX className="w-4 h-4 text-cyan-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Booking Cancellation & No-Show Policies</h3>
              <p className="text-[10px] text-slate-400">Configure free courtesy cancellation windows, retention charges and auto-refunds</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Free Courtesy Cancellation Window</span>
                <span className="text-[10px] text-slate-400 block">Hours prior to check-in time (12:00 PM) for 100% penalty-free cancellation</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="CONTENT_FORM"
                  data-row={1}
                  data-col={0}
                  tabIndex={0}
                  value={guestSettings.freeCancellationWindowHours}
                  onChange={(val) => updateField('freeCancellationWindowHours', val)}
                  options={CANCELLATION_WINDOW_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Standard Late Cancellation Retention</span>
                <span className="text-[10px] text-slate-400 block">Tariff percentage retained when cancelled after courtesy window</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="CONTENT_FORM"
                  data-row={2}
                  data-col={0}
                  tabIndex={0}
                  value={guestSettings.standardCancellationCharge}
                  onChange={(val) => updateField('standardCancellationCharge', val)}
                  options={CANCEL_CHARGE_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            <LuxuryToggle
              label="Allow Self-Service Guest Online Cancellation"
              description="Permits guests to cancel via reservation lookup link without calling front desk"
              checked={guestSettings.allowGuestCancellation}
              onChange={(val) => updateField('allowGuestCancellation', val)}
              navGroup="CONTENT_FORM"
              row={3}
              col={0}
            />

            <LuxuryToggle
              label="Enable Non-Refundable Promotional Rate Plans"
              description="Permits discounted promotional tariffs with strict 100% zero-refund policy"
              checked={guestSettings.nonRefundableRatePlanEnabled}
              onChange={(val) => updateField('nonRefundableRatePlanEnabled', val)}
              navGroup="CONTENT_FORM"
              row={4}
              col={0}
            />

            <LuxuryToggle
              label="Auto-Process Gateway Refund to Original Payment Source"
              description="Automatically triggers Razorpay/Paytm refund API on validated cancellations"
              checked={guestSettings.autoRefundToOriginalSource}
              onChange={(val) => updateField('autoRefundToOriginalSource', val)}
              navGroup="CONTENT_FORM"
              row={5}
              col={0}
            />
          </div>
        </div>
      </div>

      {/* Simulator Right Column */}
      <div className="lg:col-span-5 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
            <Calculator className="w-4 h-4 text-cyan-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Cancellation Retention Simulator</h3>
              <p className="text-[10px] text-slate-400">Test refund amount and retention penalties</p>
            </div>
          </div>

          <div className="space-y-2 mb-3">
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Simulated Daily Room Tariff (₹)</label>
              <input
                type="number"
                data-nav-group="CONTENT_FORM"
                data-row={6}
                data-col={0}
                tabIndex={0}
                value={simTariff}
                onChange={(e) => setSimTariff(e.target.value)}
                className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Hours Prior to Check-In (Time of Cancellation)</label>
              <input
                type="number"
                data-nav-group="CONTENT_FORM"
                data-row={6}
                data-col={1}
                tabIndex={0}
                value={simHoursBefore}
                onChange={(e) => setSimHoursBefore(e.target.value)}
                className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-slate-500">Eligibility Status:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                  cancelSim.isFree
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}
              >
                {cancelSim.isFree ? '100% Free Courtesy Cancellation' : `Late Cancellation (${cancelSim.retentionPct}% Retention)`}
              </span>
            </div>

            <div className="space-y-1 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Room Tariff Paid:</span>
                <span className="font-bold text-slate-800">₹{parseFloat(simTariff).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Hotel Retention Penalty:</span>
                <span className="font-bold">-₹{cancelSim.retentionAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-300 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Refund Due to Guest:</span>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                ₹{cancelSim.refundAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3: Guest Loyalty & VIP
   * ========================================================================= */
  const renderLoyaltyVipTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Crown className="w-4 h-4 text-cyan-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Moliaan Club Loyalty & VIP Privileges</h3>
            <p className="text-[10px] text-slate-400">Configure point accruals, tier qualifications and VIP complimentary upgrades</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Points Earned per ₹100 Spent</label>
            <input
              type="number"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={guestSettings.pointsPer100Spent}
              onChange={(e) => updateField('pointsPer100Spent', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Silver Tier Threshold (₹ Spend)</label>
            <input
              type="number"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={guestSettings.silverTierThreshold}
              onChange={(e) => updateField('silverTierThreshold', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Gold Tier Threshold (₹ Spend)</label>
            <input
              type="number"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={2}
              tabIndex={0}
              value={guestSettings.goldTierThreshold}
              onChange={(e) => updateField('goldTierThreshold', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <LuxuryToggle
            label="Enable Moliaan Club Loyalty Program"
            description="Tracks guest visits, auto-accumulates reward points and triggers birthday greetings"
            checked={guestSettings.enableMoliaanClubRewards}
            onChange={(val) => updateField('enableMoliaanClubRewards', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Complimentary Breakfast for Gold & VIP Guests"
            description="Automatically includes free buffet breakfast on room folio for qualifying VIP members"
            checked={guestSettings.complimentaryBreakfastForVIP}
            onChange={(val) => updateField('complimentaryBreakfastForVIP', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={1}
          />

          <LuxuryToggle
            label="Auto-Assign Complimentary Upgrade on Availability"
            description="Promotes VIP bookings to next room category if clean vacancy exists on check-in date"
            checked={guestSettings.vipFreeRoomUpgrade}
            onChange={(val) => updateField('vipFreeRoomUpgrade', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={2}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 4: Booking Channels & OTA
   * ========================================================================= */
  const renderBookingChannelsTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Globe className="w-4 h-4 text-cyan-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">OTA Channels & Direct Booking Rules</h3>
            <p className="text-[10px] text-slate-400">Manage 2-way channel manager synchronization, direct walk-in discounts and overbooking limits</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">OTA Channel Sync Mode</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={guestSettings.channelSyncMode}
              onChange={(val) => updateField('channelSyncMode', val)}
              options={CHANNEL_SYNC_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Direct Walk-In Courtesy Discount</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={guestSettings.directWalkInDiscountRate}
              onChange={(val) => updateField('directWalkInDiscountRate', val)}
              options={WALKIN_DISCOUNT_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Overbooking Safety Margin</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={2}
              tabIndex={0}
              value={guestSettings.overbookingSafetyMargin}
              onChange={(val) => updateField('overbookingSafetyMargin', val)}
              options={OVERBOOKING_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Enable 2-Way OTA Channel Synchronization"
            description="Pushes real-time rates & room inventory to MakeMyTrip, Agoda, Booking.com, and Goibibo"
            checked={guestSettings.enableOTAChannels}
            onChange={(val) => updateField('enableOTAChannels', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Instant Auto-Confirmation for Direct Bookings"
            description="Automatically dispatches booking voucher and SMS confirmation without manual front desk review"
            checked={guestSettings.autoConfirmDirectBookings}
            onChange={(val) => updateField('autoConfirmDirectBookings', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900/90 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700/60 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER RIBBON */}
      <div className="h-12 shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Guest & Reservation Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">Identity Verification, Cancellation Rules, VIP Loyalty & OTA Channels</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden xl:flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/60">
            <span>[← →] 2D Navigation</span>
            <span>•</span>
            <span>[Alt + 1-4] Tabs</span>
            <span>•</span>
            <span>[Space] Toggle</span>
            <span>•</span>
            <span>[F8] Save</span>
            <span>•</span>
            <span>[Esc] Back</span>
          </div>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={handleResetDefaults}
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            title="Reset to Factory Defaults (Alt + R)"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={handleSaveAll}
            className="h-8 px-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            title="Save Guest Configuration (F8)"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Changes (F8)</span>
          </button>
        </div>
      </div>

      {/* 2. TAB SELECTION RIBBON (4 Sub-Workstations) */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-2 flex items-center justify-between my-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => setActiveTab('ID_PROOF')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-cyan-500 focus:outline-none ${
              activeTab === 'ID_PROOF'
                ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>1. ID Proof Verification</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('CANCELLATION')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-cyan-500 focus:outline-none ${
              activeTab === 'CANCELLATION'
                ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <CalendarX className="w-3.5 h-3.5" />
            <span>2. Cancellation Policies</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('LOYALTY_VIP')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-cyan-500 focus:outline-none ${
              activeTab === 'LOYALTY_VIP'
                ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>3. Guest Loyalty & VIP</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('BOOKING_CHANNELS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-cyan-500 focus:outline-none ${
              activeTab === 'BOOKING_CHANNELS'
                ? 'bg-cyan-50 text-cyan-800 border border-cyan-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>4. Booking Channels & OTA</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Cancel Window: <strong className="text-cyan-700">{guestSettings.freeCancellationWindowHours}h Free</strong></span>
          <span>•</span>
          <span>Sync: <strong className="text-slate-800">{guestSettings.channelSyncMode}</strong></span>
          <span>•</span>
          <span>Loyalty: <strong className="text-emerald-700">{guestSettings.enableMoliaanClubRewards ? 'Active' : 'Off'}</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'ID_PROOF' && renderIdProofTab()}
        {activeTab === 'CANCELLATION' && renderCancellationTab()}
        {activeTab === 'LOYALTY_VIP' && renderLoyaltyVipTab()}
        {activeTab === 'BOOKING_CHANNELS' && renderBookingChannelsTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>ID Check: <strong className="text-slate-700">{guestSettings.mandatoryGovtIDAtCheckIn ? 'Mandatory' : 'Optional'}</strong></span>
          <span>•</span>
          <span>Webcam: <strong className="text-slate-700">{guestSettings.captureIDPhotoWebcam ? 'Active' : 'Off'}</strong></span>
          <span>•</span>
          <span>Walk-In Disc: <strong className="text-slate-700">{guestSettings.directWalkInDiscountRate}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-cyan-500 focus:outline-none"
          >
            Exit (Esc)
          </button>
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={handleSaveAll}
            className="h-7 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-cyan-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
