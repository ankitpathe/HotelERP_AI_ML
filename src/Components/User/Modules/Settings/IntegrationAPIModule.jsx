import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Cpu,
  RefreshCw,
  Key,
  Lock,
  Unlock,
  Globe,
  Wifi,
  Terminal,
  Printer,
  Share2,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
  Sliders,
  ExternalLink,
  ShieldCheck,
  Layers,
  Radio,
  Send,
  Zap,
  HardDrive,
  Activity
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const CHANNEL_MANAGER_OPTIONS = [
  { value: 'Staah Max Channel Manager', label: 'STAAH Max Channel Manager (2-Way Full Sync)' },
  { value: 'SiteMinder RT Engine', label: 'SiteMinder Real-Time RT Engine (Global)' },
  { value: 'RateGain RezGain', label: 'RateGain RezGain Enterprise PMS Bridge' },
  { value: 'MyAllocator Cloud', label: 'MyAllocator Cloud API v2' },
  { value: 'Disabled', label: 'Disabled / Direct Desk Reservations Only' },
];

const RATE_MULTIPLIER_OPTIONS = [
  { value: '0%', label: '0% (Strict Rate Parity with Direct Front Desk)' },
  { value: '+5%', label: '+5% Dynamic OTA Markup (Cover OTA Commissions)' },
  { value: '+10%', label: '+10% Dynamic OTA Markup' },
  { value: '+15%', label: '+15% Dynamic OTA Markup' },
  { value: '-5%', label: '-5% Flash Promo Rate Offset' },
];

const DOOR_LOCK_PROTOCOLS = [
  { value: 'Orbita RFID Lock SDK v4.2', label: 'Orbita RFID Lock SDK v4.2 (Standard)' },
  { value: 'VingCard VisionLine / Assa Abloy', label: 'VingCard VisionLine / Assa Abloy TCP/IP' },
  { value: 'Saflok Messenger LENS', label: 'Saflok Messenger LENS (Dormakaba)' },
  { value: 'Adel Lock USB Reader', label: 'Adel Lock USB Mifare / Temic Encoder' },
  { value: 'Beline Offline RFID', label: 'Beline Offline Serial RFID' },
];

const COM_PORT_OPTIONS = [
  { value: 'COM1 (9600 Baud)', label: 'COM1 (9600 Baud, 8-N-1)' },
  { value: 'COM2 (9600 Baud)', label: 'COM2 (9600 Baud, 8-N-1)' },
  { value: 'COM3 (9600 Baud)', label: 'COM3 (9600 Baud, 8-N-1 Standard Encoder)' },
  { value: 'COM4 (19200 Baud)', label: 'COM4 (19200 Baud)' },
  { value: 'COM5 (115200 Baud)', label: 'COM5 (115200 Baud High Speed)' },
  { value: 'TCP/IP Socket Bridge', label: 'TCP/IP Ethernet Socket Bridge (192.168.1.180:8000)' },
];

const KEYCARD_EXPIRATION_GRACE = [
  { value: '0', label: '0 Minutes (Strict Checkout Cutoff at 11:00 AM)' },
  { value: '15', label: '15 Minutes Grace Period' },
  { value: '30', label: '30 Minutes Grace Period (Recommended)' },
  { value: '60', label: '60 Minutes Grace Period' },
];

const WEBHOOK_RETRY_OPTIONS = [
  { value: '1', label: '1 Retry Attempt' },
  { value: '3', label: '3 Retries (Exponential Backoff - Recommended)' },
  { value: '5', label: '5 Retries (High Assurance Mission Critical)' },
  { value: '0', label: '0 Retries (Fire-and-forget Stream)' },
];

const WEBHOOK_TIMEOUT_OPTIONS = [
  { value: '3', label: '3 Seconds (Fast Gateway Timeout)' },
  { value: '5', label: '5 Seconds (Standard Hospitality Webhook)' },
  { value: '10', label: '10 Seconds (Extended Timeout for Zapier/Make)' },
];

const THERMAL_PORT_OPTIONS = [
  { value: '9100', label: 'Port 9100 (Raw JetDirect standard)' },
  { value: '515', label: 'Port 515 (LPR / LPD Protocol)' },
  { value: '631', label: 'Port 631 (IPP Internet Printing Protocol)' },
];

const RECEIPT_PAPER_WIDTH_OPTIONS = [
  { value: '80mm', label: '80mm (Standard 3-Inch High Density Roll)' },
  { value: '58mm', label: '58mm (Compact 2-Inch Thermal Roll)' },
];

const KOT_PRINTER_OPTIONS = [
  { value: 'Kitchen Main Line (192.168.1.201)', label: 'Kitchen Main Line (192.168.1.201)' },
  { value: 'Bar Beverage Station (192.168.1.202)', label: 'Bar Beverage Station (192.168.1.202)' },
  { value: 'Bakery & Dessert Section (192.168.1.203)', label: 'Bakery & Dessert Section (192.168.1.203)' },
  { value: 'Tandoor Live Station (192.168.1.204)', label: 'Tandoor Live Station (192.168.1.204)' },
];

const CASH_DRAWER_OPTIONS = [
  { value: 'ESC/POS Standard (Pin 2)', label: 'ESC/POS Standard Pin 2 Pulse (0, 25, 250)' },
  { value: 'ESC/POS Alternate (Pin 5)', label: 'ESC/POS Alternate Pin 5 Pulse (1, 25, 250)' },
  { value: 'Star Micronics DK Port', label: 'Star Micronics DK Port Protocol' },
  { value: 'Disabled', label: 'Disabled / Manual Physical Key Only' },
];

const BARCODE_SCANNER_OPTIONS = [
  { value: 'USB HID Keyboard Emulation', label: 'USB HID Keyboard Emulation (Plug & Play Auto-Focus)' },
  { value: 'Serial Virtual COM Port', label: 'Serial Virtual COM Port (Direct Stream)' },
  { value: 'Bluetooth Wireless SPP', label: 'Bluetooth Wireless SPP Scanner' },
];

const POLE_DISPLAY_OPTIONS = [
  { value: 'COM4 (9600)', label: 'COM4 (9600 Baud 2x20 VFD Guest Display)' },
  { value: 'COM5 (9600)', label: 'COM5 (9600 Baud 2x20 VFD Guest Display)' },
  { value: 'Disabled / Not Installed', label: 'Disabled / Not Installed' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_INTEGRATION_SETTINGS = {
  // Channel Manager API
  channelManagerEngine: 'Staah Max Channel Manager',
  channelManagerSync: true,
  twoWayRealtimeSync: true,
  syncAvailabilityInstantly: true,
  lastSyncStatus: '2 Minutes Ago (Success 200 OK)',
  apiKeyChannelManager: 'staah_api_live_9921_secret',
  hotelPropertyId: 'STAAH_HOTEL_99412',
  rateMultiplierOta: '0%',
  autoStopSellOnSoldOut: true,

  // Door Lock System
  keycardEncoderProtocol: 'Orbita RFID Lock SDK v4.2',
  comPortSetting: 'COM3 (9600 Baud)',
  encoderMachineIP: '192.168.1.180',
  encoderPort: '8000',
  hotelLockBuildingCode: 'ABCG-BLD-01',
  autoIssueKeycardsCheckIn: true,
  allowKeycardDuplicate: true,
  keycardExpirationGraceMinutes: '30',
  autoDeactivateOnCheckout: true,

  // Webhooks & Zapier
  outgoingWebhooksEnabled: true,
  endpointURL: 'https://api.moliaanhotel.com/v1/webhooks/pms-events',
  subscribedEvents: 'Reservation Created, Checked-In, Check-Out, Folio Settled',
  hmacSecretKey: 'whsec_9a8f7c6e5d4b3a210fedcba',
  retryFailedWebhookCount: '3',
  webhookTimeoutSeconds: '5',
  sendPayloadSignatureHeader: true,

  // POS Hardware & Printers
  thermalReceiptPrinterIP: '192.168.1.200',
  thermalPrinterPort: '9100',
  receiptPaperWidth: '80mm',
  defaultKOTPrinter: 'Kitchen Main Line (192.168.1.201)',
  cashDrawerProtocol: 'ESC/POS Standard (Pin 2)',
  autoKickCashDrawer: true,
  barcodeScannerMode: 'USB HID Keyboard Emulation',
  poleDisplayComPort: 'COM4 (9600)',
  autoCutPaper: true,
  beepOnPrintComplete: true
};

const DEFAULT_CONNECTED_OTAS = [
  { id: 'booking', name: 'Booking.com API', code: 'OTA-BDC', status: 'Operational', latency: '112 ms', lastSync: '1m ago', icon: '🏨' },
  { id: 'agoda', name: 'Agoda YCS v3', code: 'OTA-AGD', status: 'Operational', latency: '138 ms', lastSync: '2m ago', icon: '🌐' },
  { id: 'mmt', name: 'MakeMyTrip / Goibibo IngoMMT', code: 'OTA-MMT', status: 'Operational', latency: '84 ms', lastSync: 'Just now', icon: '✈️' },
  { id: 'airbnb', name: 'Airbnb Host API Sync', code: 'OTA-ABNB', status: 'Operational', latency: '190 ms', lastSync: '3m ago', icon: '🏡' },
];

const DEFAULT_WEBHOOK_LOGS = [
  { id: 101, event: 'reservation.created', target: 'Zapier Webhook Node', status: '200 OK', latency: '82 ms', time: '10:48 AM', payloadId: 'evt_991823' },
  { id: 102, event: 'guest.checked_in', target: 'Moliaan WhatsApp Bot', status: '200 OK', latency: '95 ms', time: '10:15 AM', payloadId: 'evt_991824' },
  { id: 103, event: 'folio.settled', target: 'Tally Accounting Sync', status: '200 OK', latency: '114 ms', time: '09:30 AM', payloadId: 'evt_991825' },
];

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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-1 ${
        checked ? 'bg-violet-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: IntegrationAPIModule
 * ========================================================================= */
export default function IntegrationAPIModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'CHANNEL_MANAGER';
  });

  const [apiSettings, setApiSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_integration_api');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_INTEGRATION_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read apiSettings from localStorage', e);
    }
    return DEFAULT_INTEGRATION_SETTINGS;
  });

  const [toastMessage, setToastMessage] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [webhookLogs, setWebhookLogs] = useState(DEFAULT_WEBHOOK_LOGS);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  }, []);

  const updateField = (key, value) => {
    setApiSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_integration_api', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.integrationAPI) parsed.integrationAPI = {};
        parsed.integrationAPI.channelManager = {
          channelManagerEngine: stateToSave.channelManagerEngine,
          channelManagerSync: stateToSave.channelManagerSync,
          twoWayRealtimeSync: stateToSave.twoWayRealtimeSync,
          syncAvailabilityInstantly: stateToSave.syncAvailabilityInstantly,
          lastSyncStatus: stateToSave.lastSyncStatus,
          apiKeyChannelManager: stateToSave.apiKeyChannelManager,
        };
        parsed.integrationAPI.doorLockSystem = {
          keycardEncoderProtocol: stateToSave.keycardEncoderProtocol,
          comPortSetting: stateToSave.comPortSetting,
          encoderMachineIP: stateToSave.encoderMachineIP,
          hotelLockBuildingCode: stateToSave.hotelLockBuildingCode,
          autoIssueKeycardsCheckIn: stateToSave.autoIssueKeycardsCheckIn,
        };
        parsed.integrationAPI.webhooks = {
          outgoingWebhooksEnabled: stateToSave.outgoingWebhooksEnabled,
          endpointURL: stateToSave.endpointURL,
          subscribedEvents: stateToSave.subscribedEvents,
          hmacSecretKey: stateToSave.hmacSecretKey,
          retryFailedWebhookCount: stateToSave.retryFailedWebhookCount,
        };
        parsed.integrationAPI.posHardware = {
          thermalReceiptPrinterIP: stateToSave.thermalReceiptPrinterIP,
          defaultKOTPrinter: stateToSave.defaultKOTPrinter,
          cashDrawerProtocol: stateToSave.cashDrawerProtocol,
          barcodeScannerMode: stateToSave.barcodeScannerMode,
          poleDisplayComPort: stateToSave.poleDisplayComPort,
        };
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving Integration & API settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(apiSettings);
    showToast('✓ Integration & Hardware APIs successfully saved and registered!');
    if (notify) {
      notify('Integration & Hardware APIs updated', 'success');
    }
  }, [apiSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setApiSettings(DEFAULT_INTEGRATION_SETTINGS);
    persistAll(DEFAULT_INTEGRATION_SETTINGS);
    showToast('Reverted Integration & Hardware API parameters to factory defaults.');
  };

  /* =========================================================================
   * 2D SPATIAL KEYBOARD ENGINE: Arrow navigation, F8 save, Esc back
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Hotkey Alt+1 to Alt+4 for rapid tab switching
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === '1') {
          e.preventDefault();
          setActiveTab('CHANNEL_MANAGER');
          return;
        }
        if (e.key === '2') {
          e.preventDefault();
          setActiveTab('DOOR_LOCKS');
          return;
        }
        if (e.key === '3') {
          e.preventDefault();
          setActiveTab('WEBHOOKS');
          return;
        }
        if (e.key === '4') {
          e.preventDefault();
          setActiveTab('POS_HARDWARE');
          return;
        }
      }

      // F8: Save All Changes
      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveAll();
        return;
      }

      // Escape: Return to master settings grid
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/settings');
        return;
      }

      // Arrow keys navigation
      const isArrow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key);
      if (!isArrow) return;

      const activeEl = document.activeElement;
      if (!activeEl) return;

      // Caret safety inside text inputs
      const isInput = activeEl.tagName === 'INPUT' && !['checkbox', 'radio'].includes(activeEl.type);
      if (isInput) {
        if (e.key === 'ArrowLeft' && activeEl.selectionStart > 0) return;
        if (e.key === 'ArrowRight' && activeEl.selectionEnd < activeEl.value.length) return;
      }

      const currentGroup = activeEl.getAttribute('data-nav-group');
      if (!currentGroup) return;

      const currentRow = parseInt(activeEl.getAttribute('data-row') || '0', 10);
      const currentCol = parseInt(activeEl.getAttribute('data-col') || '0', 10);

      // Tab bar navigation
      if (currentGroup === 'HEADER_TABS') {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const tabs = ['CHANNEL_MANAGER', 'DOOR_LOCKS', 'WEBHOOKS', 'POS_HARDWARE'];
          const idx = tabs.indexOf(activeTab);
          const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
          setActiveTab(tabs[nextIdx]);
          setTimeout(() => {
            const nextTabEl = document.querySelector(`[data-nav-group="HEADER_TABS"][data-col="${nextIdx}"]`);
            if (nextTabEl) nextTabEl.focus();
          }, 10);
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const firstContentEl = document.querySelector('[data-nav-group="CONTENT_FORM"][data-row="0"][data-col="0"]') ||
                                 document.querySelector('[data-nav-group="CONTENT_FORM"]');
          if (firstContentEl) firstContentEl.focus();
          return;
        }
      }

      // Content form spatial navigation
      if (currentGroup === 'CONTENT_FORM') {
        if (e.key === 'ArrowUp' && currentRow === 0) {
          e.preventDefault();
          const tabs = ['CHANNEL_MANAGER', 'DOOR_LOCKS', 'WEBHOOKS', 'POS_HARDWARE'];
          const tabCol = tabs.indexOf(activeTab);
          const tabEl = document.querySelector(`[data-nav-group="HEADER_TABS"][data-col="${tabCol >= 0 ? tabCol : 0}"]`);
          if (tabEl) tabEl.focus();
          return;
        }

        let targetRow = currentRow;
        let targetCol = currentCol;

        if (e.key === 'ArrowDown') targetRow += 1;
        if (e.key === 'ArrowUp') targetRow = Math.max(0, targetRow - 1);
        if (e.key === 'ArrowRight') targetCol += 1;
        if (e.key === 'ArrowLeft') targetCol = Math.max(0, targetCol - 1);

        const exactMatch = document.querySelector(
          `[data-nav-group="CONTENT_FORM"][data-row="${targetRow}"][data-col="${targetCol}"]`
        );
        if (exactMatch) {
          e.preventDefault();
          exactMatch.focus();
          return;
        }

        const sameRowEl = document.querySelector(
          `[data-nav-group="CONTENT_FORM"][data-row="${targetRow}"]`
        );
        if (sameRowEl) {
          e.preventDefault();
          sameRowEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, handleSaveAll, navigate]);

  /* =========================================================================
   * ACTION HANDLERS: Interactive Hardware & Cloud Diagnostics
   * ========================================================================= */
  const handleForceChannelSync = () => {
    setIsSyncing(true);
    showToast('Initiating two-way XML sync with STAAH Max Channel Manager API...');
    setTimeout(() => {
      setIsSyncing(false);
      updateField('lastSyncStatus', 'Just Now (Success 200 OK - 42 Rooms & 4 OTAs Synced)');
      showToast('✓ 2-Way Sync completed successfully! 42 rooms, ARI rates & restrictions updated.');
    }, 1800);
  };

  const handleTestKeycardEncoder = () => {
    showToast(`Pinging ${apiSettings.keycardEncoderProtocol} on ${apiSettings.comPortSetting} (${apiSettings.encoderMachineIP}:${apiSettings.encoderPort})...`);
    setTimeout(() => {
      showToast('✓ Keycard Encoder ONLINE (Firmware v4.2.19, Response: 11ms, Ready to Encode)');
    }, 1200);
  };

  const handleSendMockWebhook = () => {
    showToast('Dispatching test JSON payload `reservation.created` to webhook endpoint...');
    setTimeout(() => {
      const newLog = {
        id: Date.now(),
        event: 'reservation.created',
        target: apiSettings.endpointURL,
        status: '200 OK',
        latency: '78 ms',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        payloadId: 'evt_' + Math.floor(100000 + Math.random() * 900000),
      };
      setWebhookLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      showToast('✓ Mock Webhook payload acknowledged with HTTP 200 OK (Latency: 78ms)');
    }, 1000);
  };

  const handleRegenerateHmac = () => {
    const chars = '0123456789abcdef';
    let newKey = 'whsec_';
    for (let i = 0; i < 28; i++) {
      newKey += chars[Math.floor(Math.random() * chars.length)];
    }
    updateField('hmacSecretKey', newKey);
    showToast('✓ New HMAC Webhook Secret Key generated. Remember to update your downstream API!');
  };

  const handleTestPrintReceipt = () => {
    showToast(`Sending test ESC/POS 80mm invoice payload to ${apiSettings.thermalReceiptPrinterIP}:${apiSettings.thermalPrinterPort}...`);
    setTimeout(() => {
      showToast('✓ Test receipt printed successfully on Front Desk Thermal Printer!');
    }, 1200);
  };

  const handleTestKickCashDrawer = () => {
    showToast(`Transmitting ESC/POS Drawer Kick command via ${apiSettings.cashDrawerProtocol}...`);
    setTimeout(() => {
      showToast('✓ Cash drawer kick pulse executed! Solenoid triggered.');
    }, 800);
  };

  /* =========================================================================
   * SUB-WORKSTATION TAB 1: Channel Manager API
   * ========================================================================= */
  const renderChannelManagerTab = () => (
    <div className="space-y-4">
      {/* Top Banner Status Card */}
      <div className="bg-gradient-to-r from-violet-900 to-indigo-900 text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
            <Globe className="w-6 h-6 text-violet-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight">Channel Manager Two-Way Sync Engine</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                Live Active
              </span>
            </div>
            <p className="text-xs text-violet-200/90 mt-0.5">
              Real-time ARI (Availability, Rates & Inventory) distribution across global OTAs with instant lock-out on sellout.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            disabled={isSyncing}
            onClick={handleForceChannelSync}
            className="h-8 px-4 rounded-xl bg-white text-violet-950 font-bold text-xs flex items-center gap-2 shadow-sm hover:bg-violet-50 cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-white focus:outline-none"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Synchronizing...' : 'Force Full 2-Way Sync Now'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: API Configuration Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Provider Engine & Authentication</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Status: {apiSettings.lastSyncStatus}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Channel Manager Gateway Engine <span className="text-rose-500">*</span>
              </label>
              <MoliaanSelect
                options={CHANNEL_MANAGER_OPTIONS}
                value={apiSettings.channelManagerEngine}
                onChange={(val) => updateField('channelManagerEngine', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={1}
                col={0}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Hotel Property ID / License Key <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={1}
                data-col={1}
                tabIndex={0}
                value={apiSettings.hotelPropertyId}
                onChange={(e) => updateField('hotelPropertyId', e.target.value)}
                placeholder="e.g. STAAH_HOTEL_99412"
                className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-slate-700">
                Channel Manager Secret API Token
              </label>
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="text-[10px] text-violet-600 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
              >
                {showApiKey ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{showApiKey ? 'Hide Token' : 'Reveal Token'}</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                data-nav-group="CONTENT_FORM"
                data-row={2}
                data-col={0}
                tabIndex={0}
                value={apiSettings.apiKeyChannelManager}
                onChange={(e) => updateField('apiKeyChannelManager', e.target.value)}
                placeholder="staah_live_api_token..."
                className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono tracking-wider"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Dynamic OTA Rate Parity Multiplier
              </label>
              <MoliaanSelect
                options={RATE_MULTIPLIER_OPTIONS}
                value={apiSettings.rateMultiplierOta}
                onChange={(val) => updateField('rateMultiplierOta', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={3}
                col={0}
              />
            </div>

            <div className="flex flex-col justify-end">
              <LuxuryToggle
                label="Master 2-Way Channel Sync"
                description="Enable automated bi-directional API polling"
                checked={apiSettings.channelManagerSync}
                onChange={(val) => updateField('channelManagerSync', val)}
                navGroup="CONTENT_FORM"
                row={3}
                col={1}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <LuxuryToggle
              label="Instant Walk-in Inventory Cutoff"
              description="Instantly deduct room availability from OTAs on front desk check-in"
              checked={apiSettings.syncAvailabilityInstantly}
              onChange={(val) => updateField('syncAvailabilityInstantly', val)}
              navGroup="CONTENT_FORM"
              row={4}
              col={0}
            />

            <LuxuryToggle
              label="Auto Stop-Sell on 100% Sold Out"
              description="Automatically send Stop-Sell restriction when hotel hits 0 free rooms"
              checked={apiSettings.autoStopSellOnSoldOut}
              onChange={(val) => updateField('autoStopSellOnSoldOut', val)}
              navGroup="CONTENT_FORM"
              row={4}
              col={1}
            />
          </div>
        </div>

        {/* Right Column: Connected OTAs Status Dashboard */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-violet-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Connected OTA Portals (4 Active)</h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                All Systems Normal
              </span>
            </div>

            <div className="space-y-2.5">
              {DEFAULT_CONNECTED_OTAS.map((ota, idx) => (
                <div
                  key={ota.id}
                  className="p-2.5 bg-slate-50/80 hover:bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{ota.icon}</span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800">{ota.name}</span>
                        <span className="text-[9px] font-mono text-slate-400 bg-slate-200/60 px-1 py-0.2 rounded">
                          {ota.code}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block">Last Synced: {ota.lastSync}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {ota.status}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 block">Ping: {ota.latency}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 p-3 bg-violet-50/60 rounded-xl border border-violet-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-600" />
              <span className="text-[11px] text-violet-900 font-semibold">WebSockets Realtime Webhooks: Active</span>
            </div>
            <span className="text-[10px] font-mono text-violet-700 bg-white px-2 py-0.5 rounded border border-violet-200">
              Avg Latency 112ms
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * SUB-WORKSTATION TAB 2: Door Lock Keycard System
   * ========================================================================= */
  const renderDoorLocksTab = () => (
    <div className="space-y-4">
      {/* Top Banner Status Card */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
            <Key className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight">RFID Keycard Encoder & Door Lock SDK Bridge</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                Hardware Connected
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Direct physical integration with desktop Mifare / RFID card encoders for instant room card writing on check-in.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={handleTestKeycardEncoder}
            className="h-8 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Test Keycard Encoder Connection</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Encoder Hardware Configuration */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-violet-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Hardware Interface & Ports</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Target: {apiSettings.comPortSetting}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Keycard Lock Brand & SDK Protocol <span className="text-rose-500">*</span>
              </label>
              <MoliaanSelect
                options={DOOR_LOCK_PROTOCOLS}
                value={apiSettings.keycardEncoderProtocol}
                onChange={(val) => updateField('keycardEncoderProtocol', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={1}
                col={0}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Serial COM Port / Virtual USB <span className="text-rose-500">*</span>
              </label>
              <MoliaanSelect
                options={COM_PORT_OPTIONS}
                value={apiSettings.comPortSetting}
                onChange={(val) => updateField('comPortSetting', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={1}
                col={1}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Encoder IP (Ethernet Bridge)
              </label>
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={2}
                data-col={0}
                tabIndex={0}
                value={apiSettings.encoderMachineIP}
                onChange={(e) => updateField('encoderMachineIP', e.target.value)}
                placeholder="192.168.1.180"
                className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Port Number
              </label>
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={2}
                data-col={1}
                tabIndex={0}
                value={apiSettings.encoderPort}
                onChange={(e) => updateField('encoderPort', e.target.value)}
                placeholder="8000"
                className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Hotel Building Lock Code
              </label>
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={2}
                data-col={2}
                tabIndex={0}
                value={apiSettings.hotelLockBuildingCode}
                onChange={(e) => updateField('hotelLockBuildingCode', e.target.value)}
                placeholder="ABCG-BLD-01"
                className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="pt-1 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <LuxuryToggle
                label="Auto-Prompt Encode on Check-In"
                description="Pop up keycard encode dialog immediately upon guest check-in"
                checked={apiSettings.autoIssueKeycardsCheckIn}
                onChange={(val) => updateField('autoIssueKeycardsCheckIn', val)}
                navGroup="CONTENT_FORM"
                row={3}
                col={0}
              />

              <LuxuryToggle
                label="Allow Duplicate Keycards"
                description="Allow issuing secondary family keycards without voiding first card"
                checked={apiSettings.allowKeycardDuplicate}
                onChange={(val) => updateField('allowKeycardDuplicate', val)}
                navGroup="CONTENT_FORM"
                row={3}
                col={1}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Checkout Expiration Grace Window
                </label>
                <MoliaanSelect
                  options={KEYCARD_EXPIRATION_GRACE}
                  value={apiSettings.keycardExpirationGraceMinutes}
                  onChange={(val) => updateField('keycardExpirationGraceMinutes', val)}
                  className="w-full text-xs"
                  navGroup="CONTENT_FORM"
                  row={4}
                  col={0}
                />
              </div>

              <div className="flex flex-col justify-end">
                <LuxuryToggle
                  label="Deactivate Keycard on Checkout"
                  description="Automatically wipe access permissions upon folio settlement"
                  checked={apiSettings.autoDeactivateOnCheckout}
                  onChange={(val) => updateField('autoDeactivateOnCheckout', val)}
                  navGroup="CONTENT_FORM"
                  row={4}
                  col={1}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Keycard Simulation & Diagnostic Info */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-violet-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Keycard Diagnostic State</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">SDK v4.2.19</span>
            </div>

            <div className="bg-slate-900 text-slate-200 rounded-xl p-3.5 font-mono text-xs space-y-2 border border-slate-800">
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Physical Reader:</span>
                <span className="text-emerald-400 font-bold">Orbita Mifare 13.56MHz</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Connection Mode:</span>
                <span className="text-slate-200">Direct Serial COM3</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Card Sector Crypt:</span>
                <span className="text-amber-400">Mifare Classic 1K (S50)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Active Issued Cards:</span>
                <span className="text-slate-100 font-bold">38 Rooms Currently Active</span>
              </div>
            </div>

            <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>Hospitality Front Desk Note:</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Ensure the USB desktop encoder is placed flat on the front desk counter away from metal cash drawers to avoid RFID frequency interference.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Supported Lock Brands:</span>
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">Orbita</span>
              <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">VingCard</span>
              <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">Saflok</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * SUB-WORKSTATION TAB 3: Webhooks & Zapier
   * ========================================================================= */
  const renderWebhooksTab = () => (
    <div className="space-y-4">
      {/* Top Banner Status Card */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
            <Share2 className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight">Outgoing Webhooks & Zapier Integration</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-400/20 text-indigo-300 border border-indigo-400/30">
                HTTP REST API
              </span>
            </div>
            <p className="text-xs text-indigo-200 mt-0.5">
              Send instant JSON event streams for reservations, check-ins, payments and room status to Zapier, Make, or custom accounting systems.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={handleSendMockWebhook}
            className="h-8 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Mock Webhook Payload</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Webhook Destination Configuration */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-violet-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Endpoint & Security Headers</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-mono">HMAC SHA-256</span>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Subscriber Webhook Endpoint URL <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={1}
                data-col={0}
                tabIndex={0}
                value={apiSettings.endpointURL}
                onChange={(e) => updateField('endpointURL', e.target.value)}
                placeholder="https://hooks.zapier.com/hooks/catch/..."
                className="flex-1 h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-slate-700">
                HMAC Secret Key (Header: <code className="font-mono text-violet-700 font-bold">X-Moliaan-Signature</code>)
              </label>
              <button
                type="button"
                onClick={handleRegenerateHmac}
                className="text-[10px] text-violet-600 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Regenerate Key</span>
              </button>
            </div>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={apiSettings.hmacSecretKey}
              onChange={(e) => updateField('hmacSecretKey', e.target.value)}
              className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono text-slate-700"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Subscribed Event Triggers (Comma Delimited)
            </label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={0}
              tabIndex={0}
              value={apiSettings.subscribedEvents}
              onChange={(e) => updateField('subscribedEvents', e.target.value)}
              placeholder="Reservation Created, Checked-In, Check-Out, Folio Settled"
              className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Failed Delivery Retry Policy
              </label>
              <MoliaanSelect
                options={WEBHOOK_RETRY_OPTIONS}
                value={apiSettings.retryFailedWebhookCount}
                onChange={(val) => updateField('retryFailedWebhookCount', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={4}
                col={0}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                HTTP Request Timeout Window
              </label>
              <MoliaanSelect
                options={WEBHOOK_TIMEOUT_OPTIONS}
                value={apiSettings.webhookTimeoutSeconds}
                onChange={(val) => updateField('webhookTimeoutSeconds', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={4}
                col={1}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <LuxuryToggle
              label="Master Webhook Dispatcher"
              description="Transmit real-time event JSON packets to subscriber endpoint"
              checked={apiSettings.outgoingWebhooksEnabled}
              onChange={(val) => updateField('outgoingWebhooksEnabled', val)}
              navGroup="CONTENT_FORM"
              row={5}
              col={0}
            />

            <LuxuryToggle
              label="Include HMAC-SHA256 Signature"
              description="Sign outgoing body with secret key for replay prevention"
              checked={apiSettings.sendPayloadSignatureHeader}
              onChange={(val) => updateField('sendPayloadSignatureHeader', val)}
              navGroup="CONTENT_FORM"
              row={5}
              col={1}
            />
          </div>
        </div>

        {/* Right Column: Recent Webhooks Dispatch Log */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-violet-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Live Dispatch Audit Log</h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                100% Delivery Rate
              </span>
            </div>

            <div className="space-y-2.5">
              {webhookLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 bg-slate-50/80 hover:bg-slate-50 rounded-xl border border-slate-200/80 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-bold text-violet-900 bg-violet-100/60 px-1.5 py-0.5 rounded">
                      {log.event}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      {log.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="truncate max-w-[200px]">{log.target}</span>
                    <span>{log.time} • {log.latency}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Webhook Standard: <strong>JSON over HTTPS</strong></span>
            <span className="font-mono font-bold text-slate-700">Events/Day: 1,420</span>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * SUB-WORKSTATION TAB 4: POS Hardware & Printers
   * ========================================================================= */
  const renderPosHardwareTab = () => (
    <div className="space-y-4">
      {/* Top Banner Status Card */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
            <Printer className="w-6 h-6 text-teal-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight">Thermal Receipt Printers & POS Peripheral Hardware</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-400/20 text-teal-300 border border-teal-400/30">
                Network Ready
              </span>
            </div>
            <p className="text-xs text-teal-200 mt-0.5">
              Direct IP network thermal printing for front desk receipts, kitchen KOT routers, and ESC/POS cash drawer triggers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={handleTestPrintReceipt}
            className="h-8 px-3.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-teal-400 focus:outline-none"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Test Print Receipt</span>
          </button>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={handleTestKickCashDrawer}
            className="h-8 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-white focus:outline-none"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Kick Cash Drawer</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Network Printer Configuration */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Printer className="w-4 h-4 text-violet-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Receipt Printer & Kitchen KOT Line</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Raw IP: {apiSettings.thermalReceiptPrinterIP}:9100</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Thermal Receipt Printer IP Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={1}
                data-col={0}
                tabIndex={0}
                value={apiSettings.thermalReceiptPrinterIP}
                onChange={(e) => updateField('thermalReceiptPrinterIP', e.target.value)}
                placeholder="192.168.1.200"
                className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Port Number
              </label>
              <MoliaanSelect
                options={THERMAL_PORT_OPTIONS}
                value={apiSettings.thermalPrinterPort}
                onChange={(val) => updateField('thermalPrinterPort', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={1}
                col={1}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Thermal Paper Roll Width
              </label>
              <MoliaanSelect
                options={RECEIPT_PAPER_WIDTH_OPTIONS}
                value={apiSettings.receiptPaperWidth}
                onChange={(val) => updateField('receiptPaperWidth', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={2}
                col={0}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Default Kitchen KOT Printer Destination
              </label>
              <MoliaanSelect
                options={KOT_PRINTER_OPTIONS}
                value={apiSettings.defaultKOTPrinter}
                onChange={(val) => updateField('defaultKOTPrinter', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={2}
                col={1}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <LuxuryToggle
              label="Auto Paper Cut (ESC/POS)"
              description="Send automatic paper cutter command GS V 66 0 after printout"
              checked={apiSettings.autoCutPaper}
              onChange={(val) => updateField('autoCutPaper', val)}
              navGroup="CONTENT_FORM"
              row={3}
              col={0}
            />

            <LuxuryToggle
              label="Buzzer Chime on Print Complete"
              description="Audible kitchen alert chime when new KOT prints"
              checked={apiSettings.beepOnPrintComplete}
              onChange={(val) => updateField('beepOnPrintComplete', val)}
              navGroup="CONTENT_FORM"
              row={3}
              col={1}
            />
          </div>
        </div>

        {/* Right Column: Peripherals (Drawer, Barcode, Pole Display) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-violet-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">POS Drawer & Peripheral Hardware</h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">RJ-12 Port</span>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Cash Drawer Trigger Command Protocol
            </label>
            <MoliaanSelect
              options={CASH_DRAWER_OPTIONS}
              value={apiSettings.cashDrawerProtocol}
              onChange={(val) => updateField('cashDrawerProtocol', val)}
              className="w-full text-xs"
              navGroup="CONTENT_FORM"
              row={4}
              col={0}
            />
          </div>

          <LuxuryToggle
            label="Auto-Kick Drawer on Cash Settlement"
            description="Trigger RJ-12 pulse automatically when guest settles via Cash"
            checked={apiSettings.autoKickCashDrawer}
            onChange={(val) => updateField('autoKickCashDrawer', val)}
            navGroup="CONTENT_FORM"
            row={5}
            col={0}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Barcode Scanner Mode
              </label>
              <MoliaanSelect
                options={BARCODE_SCANNER_OPTIONS}
                value={apiSettings.barcodeScannerMode}
                onChange={(val) => updateField('barcodeScannerMode', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={6}
                col={0}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Guest Pole Display COM Port
              </label>
              <MoliaanSelect
                options={POLE_DISPLAY_OPTIONS}
                value={apiSettings.poleDisplayComPort}
                onChange={(val) => updateField('poleDisplayComPort', val)}
                className="w-full text-xs"
                navGroup="CONTENT_FORM"
                row={6}
                col={1}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * MAIN LAYOUT: Fixed Viewport Height Container (Zero Viewport Scroll)
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800">
      {/* TOAST POPUP NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900/95 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700 backdrop-blur text-xs animate-in fade-in slide-in-from-top-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER & WORKSPACE TITLE */}
      <div className="h-12 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none"
            title="Return to Settings Grid (Esc)"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white shadow-2xs">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 leading-none">
                  Integration & Hardware API Suite
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 border border-violet-200">
                  Admin Restricted
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                Channel manager, RFID door keycards, webhooks & network thermal printers
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            tabIndex={0}
            onClick={handleResetDefaults}
            className="h-8 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none"
            title="Reset to factory defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <button
            type="button"
            tabIndex={0}
            onClick={handleSaveAll}
            className="h-8 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs hover:shadow-xs transition-all cursor-pointer active:scale-95 focus:ring-2 focus:ring-violet-500 focus:outline-none"
            title="Save changes (F8)"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Settings (F8)</span>
          </button>
        </div>
      </div>

      {/* 2. TAB NAVIGATION RIBBON (4 Sub-Workstations) */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-2 flex items-center justify-between mb-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => setActiveTab('CHANNEL_MANAGER')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none ${
              activeTab === 'CHANNEL_MANAGER'
                ? 'bg-violet-50 text-violet-700 border border-violet-200 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>1. Channel Manager API</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('DOOR_LOCKS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none ${
              activeTab === 'DOOR_LOCKS'
                ? 'bg-violet-50 text-violet-700 border border-violet-200 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>2. Door Lock Keycard System</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('WEBHOOKS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none ${
              activeTab === 'WEBHOOKS'
                ? 'bg-violet-50 text-violet-700 border border-violet-200 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>3. Webhooks & Zapier</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('POS_HARDWARE')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none ${
              activeTab === 'POS_HARDWARE'
                ? 'bg-violet-50 text-violet-700 border border-violet-200 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>4. POS Hardware & Printers</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Engine: <strong className="text-slate-800">Staah Max</strong></span>
          <span>•</span>
          <span>Encoder: <strong className="text-violet-700">{apiSettings.comPortSetting}</strong></span>
          <span>•</span>
          <span>Printer: <strong className="text-emerald-700">{apiSettings.thermalReceiptPrinterIP}</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'CHANNEL_MANAGER' && renderChannelManagerTab()}
        {activeTab === 'DOOR_LOCKS' && renderDoorLocksTab()}
        {activeTab === 'WEBHOOKS' && renderWebhooksTab()}
        {activeTab === 'POS_HARDWARE' && renderPosHardwareTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Channel Sync: <strong className="text-slate-700">{apiSettings.channelManagerSync ? 'Real-Time 2-Way' : 'Manual'}</strong></span>
          <span>•</span>
          <span>Lock SDK: <strong className="text-slate-700">{apiSettings.keycardEncoderProtocol}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-violet-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-violet-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
