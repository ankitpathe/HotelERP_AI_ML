import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  Key,
  Lock,
  Unlock,
  Clock,
  UserCheck,
  FileText,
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
  Sliders
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const BACKDATED_OPTIONS = [
  { value: '0', label: '0 Hours (Strict Real-time Entries Only)' },
  { value: '2', label: '2 Hours (Current Shift Grace Window)' },
  { value: '4', label: '4 Hours (Shift Handoff Grace Window)' },
  { value: '24', label: '24 Hours (Manager Discretionary Audit Grace)' },
];

const AUTO_LOGOUT_OPTIONS = [
  { value: '5', label: '5 Minutes (High Security Bank Standard)' },
  { value: '10', label: '10 Minutes (Front Desk Standard)' },
  { value: '15', label: '15 Minutes (Hospitality Industry Standard)' },
  { value: '30', label: '30 Minutes (Back-Office Admin Standard)' },
  { value: '60', label: '60 Minutes (General Manager Extended)' },
];

const FAILED_ATTEMPTS_OPTIONS = [
  { value: '3', label: '3 Failed Attempts (Strict Lockout)' },
  { value: '5', label: '5 Failed Attempts (Standard Enterprise)' },
  { value: '10', label: '10 Failed Attempts (Relaxed Front Desk)' },
];

const LOCKOUT_DURATION_OPTIONS = [
  { value: '15', label: '15 Minutes Temporary Account Lockout' },
  { value: '30', label: '30 Minutes Lockout' },
  { value: '60', label: '60 Minutes Lockout (Requires GM Reset)' },
];

const TWO_FACTOR_METHODS = [
  { value: 'SMS & WhatsApp OTP', label: 'SMS & WhatsApp Instant OTP Token' },
  { value: 'Google Authenticator / Authy', label: 'Google Authenticator / Authy TOTP App' },
  { value: 'Email OTP', label: 'Registered Corporate Email OTP' },
];

const TRUSTED_BROWSER_OPTIONS = [
  { value: '7', label: '7 Days (Standard Session Trust)' },
  { value: '14', label: '14 Days (Bi-Weekly Renewal)' },
  { value: '30', label: '30 Days (Monthly Trust Window)' },
];

const AUDIT_RETENTION_OPTIONS = [
  { value: '90', label: '90 Days Active Log Retention' },
  { value: '180', label: '180 Days (Half-Yearly Statutory Compliance)' },
  { value: '365', label: '365 Days (Full Fiscal Year Audit Compliance)' },
];

const OWNER_DISCOUNT_OPTIONS = [
  { value: '10', label: 'Above 10% Discount Requires Master PIN' },
  { value: '15', label: 'Above 15% Discount Requires Master PIN' },
  { value: '20', label: 'Above 20% Discount Requires Master PIN' },
  { value: '25', label: 'Above 25% Discount Requires Master PIN' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_SECURITY_SETTINGS = {
  // Tab 1: Role Access Matrix
  requireDualApprovalForVoids: true,
  requireOwnerPinForDiscountAbovePercent: '15',
  isolateDepartmentViews: true,
  preventStaffLoginOutsideShift: true,
  allowBackdatedEntriesHours: '0',

  // Tab 2: Session Timeout & PIN
  autoLogoutMinutes: '15',
  enableQuick4DigitPinLock: true,
  managerOverridePin: '2026',
  ownerMasterPin: '8899',
  maxFailedAttemptsBeforeLock: '3',
  lockoutDurationMinutes: '15',

  // Tab 3: Two-Factor Authentication
  enforce2FAForAdmin: true,
  twoFactorDeliveryMethod: 'SMS & WhatsApp OTP',
  rememberBrowserDays: '7',
  exemptLocalSubnetIPs: '192.168.1.0/24',

  // Tab 4: Audit Logs & Activity
  retentionPeriodDays: '365',
  logRateOverrides: true,
  logBillReprintCount: true,
  logKOTDeletions: true,
  logDoorKeycardGenerations: true
};

const DEFAULT_AUDIT_LOGS = [
  { id: 101, timestamp: '2026-10-24 04:12 PM', user: 'Sunil Verma (Front Desk)', action: 'ROOM_RATE_OVERRIDE', target: 'Room 204 (₹2400 ➔ ₹2000)', ip: '192.168.1.42', status: 'Approved by GM' },
  { id: 102, timestamp: '2026-10-24 03:45 PM', user: 'Deepak Chef (Kitchen)', action: 'KOT_ITEM_VOID', target: 'KOT #4489 (Paneer Tikka)', ip: '192.168.1.18', status: 'Flagged' },
  { id: 103, timestamp: '2026-10-24 01:20 PM', user: 'Rahul Sharma (Manager)', action: 'SETTINGS_UPDATE', target: 'Payment Gateway API Keys', ip: '192.168.1.10', status: 'Success' },
  { id: 104, timestamp: '2026-10-24 11:15 AM', user: 'Aman Cashier (POS)', action: 'CASH_DRAWER_OPEN', target: 'No-Sale Trigger', ip: '192.168.1.55', status: 'Verified' }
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 ${
        checked ? 'bg-rose-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: StaffSecuritySettingsModule
 * ========================================================================= */
export default function StaffSecuritySettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'ROLE_MATRIX';
  });

  const [securitySettings, setSecuritySettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_security_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_SECURITY_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read securitySettings from localStorage', e);
    }
    return DEFAULT_SECURITY_SETTINGS;
  });

  const [auditLogsList, setAuditLogsList] = useState(DEFAULT_AUDIT_LOGS);
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setSecuritySettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_security_settings', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.staffSecurity) parsed.staffSecurity = {};
        parsed.staffSecurity.securitySettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving security settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(securitySettings);
    showToast('✓ Staff Security & Access Matrix configurations saved!');
    if (notify) {
      notify('Staff Security settings updated', 'success');
    }
  }, [securitySettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setSecuritySettings(DEFAULT_SECURITY_SETTINGS);
    persistAll(DEFAULT_SECURITY_SETTINGS);
    showToast('Reverted Security Settings to factory defaults.');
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

      const tabs = ['ROLE_MATRIX', 'SESSION_TIMEOUT', 'TWO_FACTOR_AUTH', 'AUDIT_LOGS'];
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

  const filteredLogs = useMemo(() => {
    return auditLogsList.filter((log) => {
      const q = auditSearchQuery.toLowerCase();
      return (
        log.user.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.ip.includes(q)
      );
    });
  }, [auditLogsList, auditSearchQuery]);

  /* =========================================================================
   * TAB 1: Role Access Matrix
   * ========================================================================= */
  const renderRoleMatrixTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <UserCheck className="w-4 h-4 text-rose-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Role Permissions & Department Isolation Guardrails</h3>
            <p className="text-[10px] text-slate-400">Enforce dual manager approvals, cash billing voids and shift access boundaries</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <LuxuryToggle
            label="Require Dual Manager Approval for Billing Voids"
            description="Front desk & cashiers cannot void settled folios or KOTs without manager PIN sign-off"
            checked={securitySettings.requireDualApprovalForVoids}
            onChange={(val) => updateField('requireDualApprovalForVoids', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={0}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Owner Master PIN Required for Discounts Over</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={securitySettings.requireOwnerPinForDiscountAbovePercent}
              onChange={(val) => updateField('requireOwnerPinForDiscountAbovePercent', val)}
              options={OWNER_DISCOUNT_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Strict Department Workspace Isolation"
            description="Prevents restaurant waitstaff and attendants from accessing front desk reservations and guest folios"
            checked={securitySettings.isolateDepartmentViews}
            onChange={(val) => updateField('isolateDepartmentViews', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Prevent Staff Login Outside Scheduled Shift Hours"
            description="Restricts employee ERP login if staff member is not currently clocked into active roster shift"
            checked={securitySettings.preventStaffLoginOutsideShift}
            onChange={(val) => updateField('preventStaffLoginOutsideShift', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={1}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Permitted Backdated Entry Window (Audit Policy)</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={0}
              tabIndex={0}
              value={securitySettings.allowBackdatedEntriesHours}
              onChange={(val) => updateField('allowBackdatedEntriesHours', val)}
              options={BACKDATED_OPTIONS}
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2: Session Timeout & PIN
   * ========================================================================= */
  const renderSessionTimeoutTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Clock className="w-4 h-4 text-rose-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Auto Inactivity Logout & Emergency Security PINs</h3>
            <p className="text-[10px] text-slate-400">Configure idle session timers, 4-digit quick unlock and manager elevation passcodes</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Auto Inactivity Screen Lockout Duration</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={securitySettings.autoLogoutMinutes}
              onChange={(val) => updateField('autoLogoutMinutes', val)}
              options={AUTO_LOGOUT_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Enable 4-Digit Quick PIN Lock on Terminals"
            description="Allows fast unlock at front desk & restaurant POS without re-entering long password"
            checked={securitySettings.enableQuick4DigitPinLock}
            onChange={(val) => updateField('enableQuick4DigitPinLock', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={1}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Manager Role Elevation PIN (Default: 2026)</label>
            <input
              type="password"
              maxLength={6}
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={securitySettings.managerOverridePin}
              onChange={(e) => updateField('managerOverridePin', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Owner Master Override Passcode (Default: 8899)</label>
            <input
              type="password"
              maxLength={6}
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={securitySettings.ownerMasterPin}
              onChange={(e) => updateField('ownerMasterPin', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Max Failed PIN Attempts Before Terminal Lock</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={0}
              tabIndex={0}
              value={securitySettings.maxFailedAttemptsBeforeLock}
              onChange={(val) => updateField('maxFailedAttemptsBeforeLock', val)}
              options={FAILED_ATTEMPTS_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Temporary Security Lockout Period</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={securitySettings.lockoutDurationMinutes}
              onChange={(val) => updateField('lockoutDurationMinutes', val)}
              options={LOCKOUT_DURATION_OPTIONS}
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3: Two-Factor Authentication
   * ========================================================================= */
  const renderTwoFactorTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Key className="w-4 h-4 text-rose-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Two-Factor Authentication (2FA) & IP Whitelisting</h3>
            <p className="text-[10px] text-slate-400">Enforce multi-factor verification for sensitive financial & administrative operations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <LuxuryToggle
            label="Mandatory 2FA for Owner & Super Admin Roles"
            description="Requires secondary OTP authentication upon logging into management workstation"
            checked={securitySettings.enforce2FAForAdmin}
            onChange={(val) => updateField('enforce2FAForAdmin', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={0}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Primary 2FA Delivery Channel</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={securitySettings.twoFactorDeliveryMethod}
              onChange={(val) => updateField('twoFactorDeliveryMethod', val)}
              options={TWO_FACTOR_METHODS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Remember Trusted Hardware Browser</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={securitySettings.rememberBrowserDays}
              onChange={(val) => updateField('rememberBrowserDays', val)}
              options={TRUSTED_BROWSER_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Exempt Hotel Local Subnet IP Range (CIDR)</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={securitySettings.exemptLocalSubnetIPs}
              onChange={(e) => updateField('exemptLocalSubnetIPs', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 4: Audit Logs & Activity
   * ========================================================================= */
  const renderAuditLogsTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-2 mb-2 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-rose-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Tamper-Proof Audit Trail & Activity Monitoring</h3>
              <p className="text-[10px] text-slate-400">Cryptographically tracked modifications, rate overrides & cash drawer events</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-44">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input
                type="text"
                data-nav-group="CONTENT_FORM"
                data-row={1}
                data-col={0}
                tabIndex={0}
                placeholder="Search audit trail..."
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                className="w-full h-7 pl-6 pr-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="w-48">
              <MoliaanSelect
                data-nav-group="CONTENT_FORM"
                data-row={1}
                data-col={1}
                tabIndex={0}
                value={securitySettings.retentionPeriodDays}
                onChange={(val) => updateField('retentionPeriodDays', val)}
                options={AUDIT_RETENTION_OPTIONS}
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Timestamp</th>
                <th className="py-2 px-3">Authorized User</th>
                <th className="py-2 px-3">Security Action</th>
                <th className="py-2 px-3">Target Entity / Detail</th>
                <th className="py-2 px-3 font-mono">Terminal IP</th>
                <th className="py-2 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-2 px-3 font-semibold text-slate-800">{log.user}</td>
                  <td className="py-2 px-3 font-mono text-[11px] font-bold text-rose-700">
                    <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200/60">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-slate-700">{log.target}</td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500">{log.ip}</td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        log.status === 'Approved by GM' || log.status === 'Success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : log.status === 'Flagged'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          <LuxuryToggle
            label="Audit Log All Room Rate Overrides"
            description="Logs whenever a receptionist adjusts daily tariff below published rack rate"
            checked={securitySettings.logRateOverrides}
            onChange={(val) => updateField('logRateOverrides', val)}
            navGroup="CONTENT_FORM"
            row={5}
            col={0}
          />

          <LuxuryToggle
            label="Track Guest Bill Reprint Frequency"
            description="Flags multiple folio reprints to deter unauthorized cash counter manipulation"
            checked={securitySettings.logBillReprintCount}
            onChange={(val) => updateField('logBillReprintCount', val)}
            navGroup="CONTENT_FORM"
            row={5}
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
          <Check className="w-4 h-4 text-rose-400" />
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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold text-slate-900 leading-tight">Staff & Security Settings Suite</h2>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-300">ADMIN ONLY</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">Role Permissions, Session Timeouts, 2FA Verification & Tamper-Proof Audit Trail</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-rose-500 focus:outline-none"
            title="Save Security Configuration (F8)"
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
            onClick={() => setActiveTab('ROLE_MATRIX')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-rose-500 focus:outline-none ${
              activeTab === 'ROLE_MATRIX'
                ? 'bg-rose-50 text-rose-800 border border-rose-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>1. Role Access Matrix</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('SESSION_TIMEOUT')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-rose-500 focus:outline-none ${
              activeTab === 'SESSION_TIMEOUT'
                ? 'bg-rose-50 text-rose-800 border border-rose-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>2. Session Timeout & PIN</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('TWO_FACTOR_AUTH')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-rose-500 focus:outline-none ${
              activeTab === 'TWO_FACTOR_AUTH'
                ? 'bg-rose-50 text-rose-800 border border-rose-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>3. Two-Factor Authentication</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('AUDIT_LOGS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-rose-500 focus:outline-none ${
              activeTab === 'AUDIT_LOGS'
                ? 'bg-rose-50 text-rose-800 border border-rose-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>4. Audit Logs & Activity</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Timeout: <strong className="text-rose-700">{securitySettings.autoLogoutMinutes}m</strong></span>
          <span>•</span>
          <span>Manager PIN: <strong className="text-slate-800 font-mono">****</strong></span>
          <span>•</span>
          <span>2FA: <strong className="text-emerald-700">{securitySettings.enforce2FAForAdmin ? 'Active' : 'Off'}</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'ROLE_MATRIX' && renderRoleMatrixTab()}
        {activeTab === 'SESSION_TIMEOUT' && renderSessionTimeoutTab()}
        {activeTab === 'TWO_FACTOR_AUTH' && renderTwoFactorTab()}
        {activeTab === 'AUDIT_LOGS' && renderAuditLogsTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Dual Approval: <strong className="text-slate-700">{securitySettings.requireDualApprovalForVoids ? 'Required' : 'Disabled'}</strong></span>
          <span>•</span>
          <span>Audit Retention: <strong className="text-slate-700">{securitySettings.retentionPeriodDays} Days</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-rose-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-rose-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
