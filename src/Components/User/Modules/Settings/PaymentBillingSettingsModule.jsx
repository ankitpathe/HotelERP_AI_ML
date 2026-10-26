import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CreditCard,
  Receipt,
  QrCode,
  DollarSign,
  Percent,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  ShieldCheck,
  FileText,
  Key,
  Building,
  Split,
  Plus,
  Trash2,
  Edit3,
  X,
  BadgeCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const GATEWAY_OPTIONS = [
  { value: 'Razorpay Enterprise', label: 'Razorpay Enterprise (Webhooks + PG + Dynamic UPI)' },
  { value: 'Paytm Dynamic QR', label: 'Paytm Soundbox + Dynamic Screen POS QR' },
  { value: 'PineLabs POS', label: 'PineLabs Android Cloud POS EDC' },
  { value: 'PhonePe PG', label: 'PhonePe Merchant Gateway & Smart QR' },
];

const SAC_ROOM_OPTIONS = [
  { value: '996311 (Hotel Accommodation)', label: 'SAC 996311: Room Accommodation Services (Hotels/Resorts)' },
  { value: '996312 (Short-stay Accommodation)', label: 'SAC 996312: Camp & Short-stay Lodging Services' },
];

const SAC_REST_OPTIONS = [
  { value: '996331 (Restaurant & Catering Services)', label: 'SAC 996331: Restaurant Food & Beverage Services' },
  { value: '996332 (Outdoor Catering)', label: 'SAC 996332: Banquet & Outdoor Event Catering' },
];

const ADVANCE_PERCENT_OPTIONS = [
  { value: '0', label: '0% (No Mandatory Advance Required)' },
  { value: '25', label: '25% Partial Advance Deposit' },
  { value: '50', label: '50% Standard Check-In Security Deposit' },
  { value: '100', label: '100% Full Advance Pre-Payment' },
];

const SURCHARGE_OPTIONS = [
  { value: '0%', label: '0% (MDR Absorbed by Property)' },
  { value: '1.5%', label: '1.5% Debit Card / RuPay Surcharge' },
  { value: '1.8%', label: '1.8% Standard Credit Card MDR Surcharge' },
  { value: '2.0%', label: '2.0% Amex / International Surcharge' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_PAYMENT_SETTINGS = {
  // Tab 1: Payment Gateways
  activeGateway: 'Razorpay Enterprise',
  razorpayKeyId: 'rzp_live_998124001',
  razorpayKeySecret: '••••••••••••••••••••',
  paytmUpiVpa: 'abcgrandhotel@paytm',
  enableDynamicUPIQR: true,
  autoVerifyWebhook: true,
  cardSurchargePercent: '1.8',

  // Tab 2: Tax Invoicing & GSTIN
  invoicePrefix: 'ABCG/26-27/',
  startingInvoiceNumber: '1001',
  gstNumber: '23AAAAA0000A1Z5',
  sacRoomRent: '996311 (Hotel Accommodation)',
  sacRestaurant: '996331 (Restaurant & Catering Services)',
  hsnInventory: '9963',
  taxGroupingEnabled: true,
  showReverseCharge: false,

  // Tab 3: Payment Modes
  modes: [
    { id: 1, name: 'Cash Counter', code: 'CASH', isEnabled: true, requireAuthOver: '50000', surcharge: '0%' },
    { id: 2, name: 'Dynamic UPI QR', code: 'UPI', isEnabled: true, requireAuthOver: '0', surcharge: '0%' },
    { id: 3, name: 'Credit / Debit Card EDC', code: 'CARD', isEnabled: true, requireAuthOver: '0', surcharge: '1.8%' },
    { id: 4, name: 'Direct Bill / City Ledger', code: 'DIRECT_BILL', isEnabled: true, requireAuthOver: '10000', surcharge: '0%' },
    { id: 5, name: 'Online Pre-paid (OTA)', code: 'OTA_VOUCHER', isEnabled: true, requireAuthOver: '0', surcharge: '0%' }
  ],

  // Tab 4: Folio & Billing Rules
  autoRoundOffPaise: true,
  splitFolioAllowed: true,
  minimumAdvanceRequiredPercent: '50',
  autoPostRestaurantToRoom: true,
  allowCheckoutWithPendingBalance: false,
  printTaxSummaryTable: true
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 ${
        checked ? 'bg-purple-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: PaymentBillingSettingsModule
 * ========================================================================= */
export default function PaymentBillingSettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'GATEWAYS';
  });

  const [paymentSettings, setPaymentSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_payment_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_PAYMENT_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read paymentSettings from localStorage', e);
    }
    return DEFAULT_PAYMENT_SETTINGS;
  });

  const [toastMessage, setToastMessage] = useState('');
  const [editingMode, setEditingMode] = useState(null);
  const [isAddModeModalOpen, setIsAddModeModalOpen] = useState(false);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setPaymentSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_payment_settings', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.paymentBilling) parsed.paymentBilling = {};
        parsed.paymentBilling.paymentSettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving payment settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(paymentSettings);
    showToast('✓ Payment & Billing configurations successfully saved & synchronized!');
    if (notify) {
      notify('Payment & Billing settings updated', 'success');
    }
  }, [paymentSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setPaymentSettings(DEFAULT_PAYMENT_SETTINGS);
    persistAll(DEFAULT_PAYMENT_SETTINGS);
    showToast('Reverted Payment & Billing Settings to factory defaults.');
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
        if (isAddModeModalOpen) {
          setIsAddModeModalOpen(false);
          setEditingMode(null);
          return;
        }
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

      const tabs = ['GATEWAYS', 'TAX_INVOICING', 'PAYMENT_MODES', 'FOLIO_RULES'];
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

      if (isAddModeModalOpen) return;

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
  }, [activeTab, isAddModeModalOpen, handleSaveAll, navigate]);

  // Payment Mode toggle & CRUD
  const handleToggleMode = (id) => {
    const updated = paymentSettings.modes.map((m) =>
      m.id === id ? { ...m, isEnabled: !m.isEnabled } : m
    );
    setPaymentSettings((prev) => ({ ...prev, modes: updated }));
    const target = paymentSettings.modes.find((m) => m.id === id);
    showToast(`Payment method "${target?.name}" ${target?.isEnabled ? 'disabled' : 'enabled'}.`);
  };

  const handleSaveMode = (e) => {
    e.preventDefault();
    if (!editingMode || !editingMode.name.trim()) return;

    let updated;
    const exists = paymentSettings.modes.some((m) => m.id === editingMode.id);
    if (exists) {
      updated = paymentSettings.modes.map((m) => (m.id === editingMode.id ? editingMode : m));
    } else {
      updated = [...paymentSettings.modes, editingMode];
    }
    setPaymentSettings((prev) => ({ ...prev, modes: updated }));
    setIsAddModeModalOpen(false);
    setEditingMode(null);
    showToast(`Payment mode "${editingMode.name}" saved!`);
  };

  const handleDeleteMode = (id) => {
    const target = paymentSettings.modes.find((m) => m.id === id);
    if (!target) return;
    if (window.confirm(`Delete payment mode "${target.name}"?`)) {
      const updated = paymentSettings.modes.filter((m) => m.id !== id);
      setPaymentSettings((prev) => ({ ...prev, modes: updated }));
      showToast(`Payment mode "${target.name}" deleted.`);
    }
  };

  /* =========================================================================
   * TAB 1: Payment Gateways
   * ========================================================================= */
  const renderGatewaysTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-purple-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Primary Payment Gateway & UPI Switch</h3>
              <p className="text-[10px] text-slate-400">Configure online reservation payments, merchant webhooks and UPI soundboxes</p>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            Active: {paymentSettings.activeGateway}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Active Gateway Engine</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={paymentSettings.activeGateway}
              onChange={(val) => updateField('activeGateway', val)}
              options={GATEWAY_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Hotel Merchant UPI VPA Handle</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={paymentSettings.paytmUpiVpa}
              onChange={(e) => updateField('paytmUpiVpa', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">API Key ID (Live Production)</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={paymentSettings.razorpayKeyId}
              onChange={(e) => updateField('razorpayKeyId', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">API Secret Key</label>
            <input
              type="password"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={paymentSettings.razorpayKeySecret}
              onChange={(e) => updateField('razorpayKeySecret', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <LuxuryToggle
            label="Enable Dynamic UPI QR on Bill Generation"
            description="Generates instant UPI QR code printed on guest bills with exact settlement amount"
            checked={paymentSettings.enableDynamicUPIQR}
            onChange={(val) => updateField('enableDynamicUPIQR', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <LuxuryToggle
            label="Auto-Verify Inward Webhook Callbacks"
            description="Instantly marks folios settled upon receipt of signed cryptographic gateway webhook"
            checked={paymentSettings.autoVerifyWebhook}
            onChange={(val) => updateField('autoVerifyWebhook', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2: Tax Invoicing & GSTIN
   * ========================================================================= */
  const renderTaxInvoicingTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Receipt className="w-4 h-4 text-purple-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Statutory Tax Invoicing & SAC Codes</h3>
            <p className="text-[10px] text-slate-400">Manage invoice numbering sequences, GSTIN details and statutory service accounting codes</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Invoice Series Prefix</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={paymentSettings.invoicePrefix}
              onChange={(e) => updateField('invoicePrefix', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Starting Invoice Number</label>
            <input
              type="number"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={paymentSettings.startingInvoiceNumber}
              onChange={(e) => updateField('startingInvoiceNumber', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Hotel Legal GSTIN (15 Digits)</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={2}
              tabIndex={0}
              value={paymentSettings.gstNumber}
              onChange={(e) => updateField('gstNumber', e.target.value.toUpperCase())}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">SAC Code: Room Accommodation</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={paymentSettings.sacRoomRent}
              onChange={(val) => updateField('sacRoomRent', val)}
              options={SAC_ROOM_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">SAC Code: F&B Dining</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={paymentSettings.sacRestaurant}
              onChange={(val) => updateField('sacRestaurant', val)}
              options={SAC_REST_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">HSN Chapter: Store Items</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={2}
              tabIndex={0}
              value={paymentSettings.hsnInventory}
              onChange={(e) => updateField('hsnInventory', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          <LuxuryToggle
            label="Enable Multi-Item Tax Grouping on Folio"
            description="Aggregates CGST & SGST neatly into statutory tax breakdown tables"
            checked={paymentSettings.taxGroupingEnabled}
            onChange={(val) => updateField('taxGroupingEnabled', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <LuxuryToggle
            label="Display Reverse Charge Mechanism (RCM) Flag"
            description="Adds formal RCM column for B2B corporate billing as required under GST rules"
            checked={paymentSettings.showReverseCharge}
            onChange={(val) => updateField('showReverseCharge', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3: Payment Modes
   * ========================================================================= */
  const renderPaymentModesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-purple-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Accepted Front Desk & POS Payment Methods</h3>
              <p className="text-[10px] text-slate-400">Configure enabled settlement methods, mandatory manager approval ceilings and surcharges</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={() => {
              setEditingMode({
                id: Date.now(),
                name: '',
                code: 'NEW_MODE',
                isEnabled: true,
                requireAuthOver: '0',
                surcharge: '0%'
              });
              setIsAddModeModalOpen(true);
            }}
            className="h-7 px-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-purple-500 focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Payment Method</span>
          </button>
        </div>

        {/* Payment Modes Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Method Name</th>
                <th className="py-2 px-3">System Code</th>
                <th className="py-2 px-3 text-center">Auth Ceiling (₹)</th>
                <th className="py-2 px-3 text-center">Surcharge Rate</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paymentSettings.modes.map((mode, idx) => (
                <tr key={mode.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span>{mode.name}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold">
                      {mode.code}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-slate-700">
                    {mode.requireAuthOver === '0' ? 'No Limit' : `Above ₹${mode.requireAuthOver}`}
                  </td>
                  <td className="py-2 px-3 text-center font-mono font-semibold text-purple-700">
                    {mode.surcharge}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <button
                      type="button"
                      data-nav-group="CONTENT_FORM"
                      data-row={2 + idx}
                      data-col={0}
                      tabIndex={0}
                      onClick={() => handleToggleMode(mode.id)}
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                        mode.isEnabled
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {mode.isEnabled ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => {
                          setEditingMode({ ...mode });
                          setIsAddModeModalOpen(true);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Method"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={2}
                        tabIndex={0}
                        onClick={() => handleDeleteMode(mode.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete Method"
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

  /* =========================================================================
   * TAB 4: Folio & Billing Rules
   * ========================================================================= */
  const renderFolioRulesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <FileText className="w-4 h-4 text-purple-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Folio Settlement & Accounting Rules</h3>
            <p className="text-[10px] text-slate-400">Configure advance deposits, rounding rules, restaurant-to-room auto-posting and checkout policies</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Minimum Mandatory Advance Deposit Rate</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={paymentSettings.minimumAdvanceRequiredPercent}
              onChange={(val) => updateField('minimumAdvanceRequiredPercent', val)}
              options={ADVANCE_PERCENT_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Automatic Currency Paise Round-Off"
            description="Rounds final guest invoice to nearest whole Rupee (50 paise and above rounds up)"
            checked={paymentSettings.autoRoundOffPaise}
            onChange={(val) => updateField('autoRoundOffPaise', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={1}
          />

          <LuxuryToggle
            label="Enable Multi-Guest Split Folio"
            description="Allows front desk to split room charges, dining and extras into individual sub-folios"
            checked={paymentSettings.splitFolioAllowed}
            onChange={(val) => updateField('splitFolioAllowed', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Auto-Post Restaurant & Room Service Charges to Room Folio"
            description="Permits guest room charging from POS upon signature verification by captain"
            checked={paymentSettings.autoPostRestaurantToRoom}
            onChange={(val) => updateField('autoPostRestaurantToRoom', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={1}
          />

          <LuxuryToggle
            label="Permit Guest Checkout with Pending Balance"
            description="Warning: Only recommended for trusted corporate credit accounts (City Ledger)"
            checked={paymentSettings.allowCheckoutWithPendingBalance}
            onChange={(val) => updateField('allowCheckoutWithPendingBalance', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <LuxuryToggle
            label="Print Comprehensive Statutory Tax Summary on Checkout"
            description="Prints dual summary of SGST, CGST, SAC codes, and taxable values on final guest receipt"
            checked={paymentSettings.printTaxSummaryTable}
            onChange={(val) => updateField('printTaxSummaryTable', val)}
            navGroup="CONTENT_FORM"
            row={3}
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
          <Check className="w-4 h-4 text-purple-400" />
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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-purple-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Payment & Billing Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">Gateways, GSTIN Invoicing, Payment Modes & Folio Settlement Policies</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-purple-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-purple-500 focus:outline-none"
            title="Save Payment Configuration (F8)"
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
            onClick={() => setActiveTab('GATEWAYS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-purple-500 focus:outline-none ${
              activeTab === 'GATEWAYS'
                ? 'bg-purple-50 text-purple-800 border border-purple-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>1. Payment Gateways</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('TAX_INVOICING')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-purple-500 focus:outline-none ${
              activeTab === 'TAX_INVOICING'
                ? 'bg-purple-50 text-purple-800 border border-purple-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>2. Tax Invoicing & GSTIN</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('PAYMENT_MODES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-purple-500 focus:outline-none ${
              activeTab === 'PAYMENT_MODES'
                ? 'bg-purple-50 text-purple-800 border border-purple-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>3. Payment Modes</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('FOLIO_RULES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-purple-500 focus:outline-none ${
              activeTab === 'FOLIO_RULES'
                ? 'bg-purple-50 text-purple-800 border border-purple-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>4. Folio & Billing Rules</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Gateway: <strong className="text-purple-700">{paymentSettings.activeGateway}</strong></span>
          <span>•</span>
          <span>GSTIN: <strong className="text-slate-800">{paymentSettings.gstNumber}</strong></span>
          <span>•</span>
          <span>Modes: <strong className="text-slate-800">{paymentSettings.modes.filter((m) => m.isEnabled).length} Active</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'GATEWAYS' && renderGatewaysTab()}
        {activeTab === 'TAX_INVOICING' && renderTaxInvoicingTab()}
        {activeTab === 'PAYMENT_MODES' && renderPaymentModesTab()}
        {activeTab === 'FOLIO_RULES' && renderFolioRulesTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Prefix: <strong className="text-slate-700">{paymentSettings.invoicePrefix}</strong></span>
          <span>•</span>
          <span>Advance Req: <strong className="text-slate-700">{paymentSettings.minimumAdvanceRequiredPercent}%</strong></span>
          <span>•</span>
          <span>Paise Rounding: <strong className="text-slate-700">{paymentSettings.autoRoundOffPaise ? 'Enabled' : 'Disabled'}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-purple-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-purple-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
       * MODAL: ADD / EDIT PAYMENT MODE
       * ===================================================================== */}
      {isAddModeModalOpen && editingMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {paymentSettings.modes.some((m) => m.id === editingMode.id) ? 'Edit Payment Method' : 'Add Payment Method'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModeModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMode} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Method Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Corporate Cheque, Amex EDC"
                  value={editingMode.name}
                  onChange={(e) => setEditingMode({ ...editingMode, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">System Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CHEQUE, AMEX"
                    value={editingMode.code}
                    onChange={(e) => setEditingMode({ ...editingMode, code: e.target.value.toUpperCase() })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Auth Ceiling Over (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingMode.requireAuthOver}
                    onChange={(e) => setEditingMode({ ...editingMode, requireAuthOver: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Surcharge Rate (%)</label>
                <MoliaanSelect
                  value={editingMode.surcharge}
                  onChange={(val) => setEditingMode({ ...editingMode, surcharge: val })}
                  options={SURCHARGE_OPTIONS}
                  size="sm"
                />
              </div>

              <div className="pt-1">
                <LuxuryToggle
                  label="Method Active & Visible at POS"
                  description="Allows cashier and front desk to select this settlement mode"
                  checked={editingMode.isEnabled}
                  onChange={(val) => setEditingMode({ ...editingMode, isEnabled: val })}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModeModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold"
                >
                  Save Mode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
