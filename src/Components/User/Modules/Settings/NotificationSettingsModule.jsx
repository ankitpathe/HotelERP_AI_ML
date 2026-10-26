import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  MessageSquare,
  Mail,
  Smartphone,
  Send,
  Volume2,
  VolumeX,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Play,
  CheckCircle2,
  AlertCircle,
  Sliders
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const WHATSAPP_PROVIDER_OPTIONS = [
  { value: 'Gupshup Enterprise API', label: 'Gupshup Enterprise Official WhatsApp Business API' },
  { value: 'Twilio Business API', label: 'Twilio Cloud Messaging & WhatsApp API' },
  { value: 'Wati WhatsApp API', label: 'Wati Automated WhatsApp CRM Gateway' },
];

const SMTP_HOST_OPTIONS = [
  { value: 'smtp.sendgrid.net', label: 'SendGrid Cloud Relay (smtp.sendgrid.net)' },
  { value: 'smtp.gmail.com', label: 'Google Workspace SMTP (smtp.gmail.com)' },
  { value: 'smtp.office365.com', label: 'Microsoft Office 365 (smtp.office365.com)' },
  { value: 'smtp.mailgun.org', label: 'Mailgun Transactional SMTP (smtp.mailgun.org)' },
];

const SMTP_PORT_OPTIONS = [
  { value: '587 (TLS)', label: 'Port 587 (Modern TLS Encryption - Recommended)' },
  { value: '465 (SSL)', label: 'Port 465 (Legacy SMTPS / SSL Encrypted)' },
  { value: '25 (Unencrypted)', label: 'Port 25 (Internal Server Relay Only)' },
];

const OCCUPANCY_THRESHOLD_OPTIONS = [
  { value: '80%', label: '80% Occupancy (High Demand Advisory)' },
  { value: '85%', label: '85% Occupancy (Peak Operational Alert)' },
  { value: '90%', label: '90% Occupancy (Near Capacity Warning)' },
  { value: '95%', label: '95% Occupancy (Critical Yield Ceiling)' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_NOTIFICATION_SETTINGS = {
  // Tab 1: SMS & WhatsApp Gateway
  whatsAppProvider: 'Gupshup Enterprise API',
  whatsAppApiKey: 'gupshup_live_sec_991823001',
  smsAlerts: true,
  whatsappInvoices: true,
  sendWhatsAppBookingConfirm: true,
  sendCheckInDigitalWelcome: true,
  sendDigitalBillPDFOnCheckout: true,

  // Tab 2: Email SMTP Alerts
  smtpHost: 'smtp.sendgrid.net',
  smtpPort: '587 (TLS)',
  senderEmail: 'noreply@moliaanhotel.com',
  smtpPassword: '••••••••••••••••••••',
  emailAlerts: true,
  sendDailyNightAuditReport: true,
  dailySalesReportRecipients: 'gm@abcgrand.com, accounts@abcgrand.com',

  // Tab 3: Push Notifications
  enableBrowserPushNotifications: true,
  soundChimeNewOnlineBooking: true,
  soundBuzzerHighPriorityMaintenance: true,
  highOccupancyAlertThreshold: '85%',

  // Tab 4: Staff Alert Triggers
  alertGuestWaitingOver10Mins: true,
  alertHKSupervisorRoomDirtyOver90Mins: true,
  alertGMDailySalesAbove1Lakh: true,
  vipArrivalPagingAlert: true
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1 ${
        checked ? 'bg-sky-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: NotificationSettingsModule
 * ========================================================================= */
export default function NotificationSettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'SMS_WHATSAPP';
  });

  const [notifSettings, setNotifSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_notification_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_NOTIFICATION_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read notifSettings from localStorage', e);
    }
    return DEFAULT_NOTIFICATION_SETTINGS;
  });

  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setNotifSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_notification_settings', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.notificationSettings) parsed.notificationSettings = {};
        parsed.notificationSettings.notifSettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving notification settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(notifSettings);
    showToast('✓ Notification channels & automated alerts successfully saved!');
    if (notify) {
      notify('Notification settings synchronized', 'success');
    }
  }, [notifSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setNotifSettings(DEFAULT_NOTIFICATION_SETTINGS);
    persistAll(DEFAULT_NOTIFICATION_SETTINGS);
    showToast('Reverted Notification Settings to factory defaults.');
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

      const tabs = ['SMS_WHATSAPP', 'EMAIL_SMTP', 'PUSH_ALERTS', 'STAFF_TRIGGERS'];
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

  const handleTestWhatsApp = () => {
    showToast('📱 WhatsApp test message with digital invoice dispatch delivered successfully!');
  };

  const handleTestEmail = () => {
    showToast(`✉️ Test Night Audit report sent to: ${notifSettings.dailySalesReportRecipients}`);
  };

  const handleTestChime = () => {
    showToast('🔔 Audio chime test sounded successfully (Simulated 85dB Audio)');
  };

  /* =========================================================================
   * TAB 1: SMS & WhatsApp Gateway
   * ========================================================================= */
  const renderSmsWhatsAppTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">WhatsApp Business API & SMS Gateway</h3>
              <p className="text-[10px] text-slate-400">Automate digital PDF bill delivery, reservation vouchers and welcome messages</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={handleTestWhatsApp}
            className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-all focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <Send className="w-3 h-3 text-sky-600" />
            <span>Send Test WhatsApp</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">WhatsApp Cloud Gateway Partner</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={notifSettings.whatsAppProvider}
              onChange={(val) => updateField('whatsAppProvider', val)}
              options={WHATSAPP_PROVIDER_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">API Key / Access Token</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={notifSettings.whatsAppApiKey}
              onChange={(e) => updateField('whatsAppApiKey', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <LuxuryToggle
            label="Send Instant WhatsApp Booking Confirmation Voucher"
            description="Delivers booking confirmation PDF with check-in QR code directly to guest smartphone"
            checked={notifSettings.sendWhatsAppBookingConfirm}
            onChange={(val) => updateField('sendWhatsAppBookingConfirm', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <LuxuryToggle
            label="Send Automated Digital Welcome on Check-In"
            description="Transmits Wi-Fi password, restaurant menu link & hotel key contacts upon guest check-in"
            checked={notifSettings.sendCheckInDigitalWelcome}
            onChange={(val) => updateField('sendCheckInDigitalWelcome', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={1}
          />

          <LuxuryToggle
            label="Transmit Official Tax Invoice PDF on Checkout Settlement"
            description="Dispatches signed GST invoice and payment receipt link automatically on folio closure"
            checked={notifSettings.sendDigitalBillPDFOnCheckout}
            onChange={(val) => updateField('sendDigitalBillPDFOnCheckout', val)}
            navGroup="CONTENT_FORM"
            row={4}
            col={0}
          />

          <LuxuryToggle
            label="Fallback to SMS if WhatsApp Delivery Undelivered"
            description="Sends fallback SMS text alert if guest phone lacks active WhatsApp data connection"
            checked={notifSettings.smsAlerts}
            onChange={(val) => updateField('smsAlerts', val)}
            navGroup="CONTENT_FORM"
            row={4}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2: Email SMTP Alerts
   * ========================================================================= */
  const renderEmailSmtpTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-sky-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Corporate SMTP Email Server Configuration</h3>
              <p className="text-[10px] text-slate-400">Configure outbound email relay for daily night audits and management reports</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={handleTestEmail}
            className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-all focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <Send className="w-3 h-3 text-sky-600" />
            <span>Send Test Email</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">SMTP Outbound Host</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={notifSettings.smtpHost}
              onChange={(val) => updateField('smtpHost', val)}
              options={SMTP_HOST_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">SMTP Port / Encryption</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={notifSettings.smtpPort}
              onChange={(val) => updateField('smtpPort', val)}
              options={SMTP_PORT_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Sender 'From' Email Address</label>
            <input
              type="email"
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={0}
              tabIndex={0}
              value={notifSettings.senderEmail}
              onChange={(e) => updateField('senderEmail', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">SMTP Auth Password / API Key</label>
            <input
              type="password"
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={notifSettings.smtpPassword}
              onChange={(e) => updateField('smtpPassword', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Daily Night Audit Report Email Recipients (Comma-separated)</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={4}
              data-col={0}
              tabIndex={0}
              value={notifSettings.dailySalesReportRecipients}
              onChange={(e) => updateField('dailySalesReportRecipients', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <LuxuryToggle
            label="Automated Daily Night Audit Dispatch (11:59 PM)"
            description="Compiles total occupancy, RevPAR, ADR, food sales and cash reconciliation into PDF"
            checked={notifSettings.sendDailyNightAuditReport}
            onChange={(val) => updateField('sendDailyNightAuditReport', val)}
            navGroup="CONTENT_FORM"
            row={5}
            col={0}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3: Push Notifications
   * ========================================================================= */
  const renderPushAlertsTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-sky-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Browser Audio Chimes & Desktop Push Alarms</h3>
              <p className="text-[10px] text-slate-400">Audible notification alerts for real-time online reservations and emergency tickets</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={handleTestChime}
            className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-all focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <Volume2 className="w-3 h-3 text-sky-600" />
            <span>Test Sound Alarm</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <LuxuryToggle
            label="Enable Desktop Browser Push Notifications"
            description="Displays floating OS notification banners even when browser window is minimized"
            checked={notifSettings.enableBrowserPushNotifications}
            onChange={(val) => updateField('enableBrowserPushNotifications', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Sound Chime on New Online OTA / Web Booking"
            description="Plays pleasant audio chime on reception terminal whenever a new booking arrives"
            checked={notifSettings.soundChimeNewOnlineBooking}
            onChange={(val) => updateField('soundChimeNewOnlineBooking', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={1}
          />

          <LuxuryToggle
            label="Sound Urgent Buzzer on Critical Maintenance Breakdowns"
            description="Triggers siren sound alert for emergency lift failure, major water leak or power trip"
            checked={notifSettings.soundBuzzerHighPriorityMaintenance}
            onChange={(val) => updateField('soundBuzzerHighPriorityMaintenance', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">High Occupancy Surge Alert Threshold</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={notifSettings.highOccupancyAlertThreshold}
              onChange={(val) => updateField('highOccupancyAlertThreshold', val)}
              options={OCCUPANCY_THRESHOLD_OPTIONS}
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 4: Staff Alert Triggers
   * ========================================================================= */
  const renderStaffTriggersTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Bell className="w-4 h-4 text-sky-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Operational SLA & Guest Service Trigger Alerts</h3>
            <p className="text-[10px] text-slate-400">Automated manager escalations for lobby delays, uncleaned rooms and milestone sales</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <LuxuryToggle
            label="Alert Front Desk when Guest Waiting in Lobby > 10 Mins"
            description="Flashes amber reminder on receptionist top header if check-in queue experiences delay"
            checked={notifSettings.alertGuestWaitingOver10Mins}
            onChange={(val) => updateField('alertGuestWaitingOver10Mins', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={0}
          />

          <LuxuryToggle
            label="Alert Housekeeping Supervisor when Room Dirty > 90 Mins"
            description="Escalates departure turnover delay to executive housekeeper to prevent arrival check-in wait"
            checked={notifSettings.alertHKSupervisorRoomDirtyOver90Mins}
            onChange={(val) => updateField('alertHKSupervisorRoomDirtyOver90Mins', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={1}
          />

          <LuxuryToggle
            label="Notify General Manager when Daily Sales Exceed ₹1,00,000"
            description="Sends celebratory milestone notification to hotel owner & GM smartphone"
            checked={notifSettings.alertGMDailySalesAbove1Lakh}
            onChange={(val) => updateField('alertGMDailySalesAbove1Lakh', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="VIP & Moliaan Club Member Arrival Paging Alert"
            description="Sends instant alert to Duty Manager when VIP guest reservation is checked in"
            checked={notifSettings.vipArrivalPagingAlert}
            onChange={(val) => updateField('vipArrivalPagingAlert', val)}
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
          <Check className="w-4 h-4 text-sky-400" />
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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-sky-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center font-bold">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Notification Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">WhatsApp Gateway, SMTP Relay, Browser Audio Chimes & SLA Escalation Triggers</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-sky-500 focus:outline-none"
            title="Save Notification Configuration (F8)"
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
            onClick={() => setActiveTab('SMS_WHATSAPP')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-sky-500 focus:outline-none ${
              activeTab === 'SMS_WHATSAPP'
                ? 'bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>1. SMS & WhatsApp Gateway</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('EMAIL_SMTP')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-sky-500 focus:outline-none ${
              activeTab === 'EMAIL_SMTP'
                ? 'bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>2. Email SMTP Alerts</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('PUSH_ALERTS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-sky-500 focus:outline-none ${
              activeTab === 'PUSH_ALERTS'
                ? 'bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>3. Push Notifications</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('STAFF_TRIGGERS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-sky-500 focus:outline-none ${
              activeTab === 'STAFF_TRIGGERS'
                ? 'bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>4. Staff Alert Triggers</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Provider: <strong className="text-sky-700">{notifSettings.whatsAppProvider}</strong></span>
          <span>•</span>
          <span>SMTP: <strong className="text-slate-800">{notifSettings.smtpHost}</strong></span>
          <span>•</span>
          <span>Push: <strong className="text-emerald-700">{notifSettings.enableBrowserPushNotifications ? 'Enabled' : 'Off'}</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'SMS_WHATSAPP' && renderSmsWhatsAppTab()}
        {activeTab === 'EMAIL_SMTP' && renderEmailSmtpTab()}
        {activeTab === 'PUSH_ALERTS' && renderPushAlertsTab()}
        {activeTab === 'STAFF_TRIGGERS' && renderStaffTriggersTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>WhatsApp Bills: <strong className="text-slate-700">{notifSettings.sendDigitalBillPDFOnCheckout ? 'Auto Dispatch' : 'Manual'}</strong></span>
          <span>•</span>
          <span>Audit Report: <strong className="text-slate-700">{notifSettings.sendDailyNightAuditReport ? '11:59 PM Scheduled' : 'Disabled'}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
