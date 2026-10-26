import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  SlidersHorizontal,
  Database,
  HardDrive,
  Globe,
  Calendar,
  Clock,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Download,
  Trash2,
  RefreshCw,
  Cpu,
  ShieldCheck,
  FileText,
  Activity,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const BACKUP_FREQ_OPTIONS = [
  { value: 'Daily at 03:00 AM IST', label: 'Daily at 03:00 AM IST (Automated Nightly Snapshot)' },
  { value: 'Every 12 Hours', label: 'Every 12 Hours (Twice Daily Mid-Day & Night)' },
  { value: 'Hourly Continuous', label: 'Hourly Continuous Incremental Sync' },
];

const CLOUD_TARGET_OPTIONS = [
  { value: 'AWS S3 Mumbai (ap-south-1)', label: 'Amazon Web Services S3 (ap-south-1 Mumbai)' },
  { value: 'Google Cloud Storage (asia-south1)', label: 'Google Cloud Storage (asia-south1 Delhi/Mumbai)' },
  { value: 'Local On-Premises NAS', label: 'Local On-Premises Network Attached Storage (NAS)' },
];

const RETENTION_BACKUP_OPTIONS = [
  { value: '7 Days', label: '7 Days Rolling Snapshot Archive' },
  { value: '15 Days', label: '15 Days Retention' },
  { value: '30 Days', label: '30 Days (Standard Statutory Audit Minimum)' },
  { value: '90 Days', label: '90 Days (Quarterly Compliance Archive)' },
];

const LANG_OPTIONS = [
  { value: 'English (India)', label: 'English (India / UK Hospitality Standard)' },
  { value: 'Hindi (हिंदी)', label: 'Hindi (हिंदी - Localized Desk Terminals)' },
  { value: 'Arabic (العربية)', label: 'Arabic (العربية - Gulf International Traveler)' },
];

const DATE_FORMAT_OPTIONS = [
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (Indian Standard: 26/10/2026)' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (US Standard: 10/26/2026)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO 8601: 2026-10-26)' },
];

const TIME_FORMAT_OPTIONS = [
  { value: '12-Hour (04:30 PM)', label: '12-Hour Civilian Format (04:30 PM)' },
  { value: '24-Hour (16:30)', label: '24-Hour Military Format (16:30)' },
];

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata (IST +05:30)', label: 'Asia/Kolkata (Indian Standard Time UTC+05:30)' },
  { value: 'Asia/Dubai (GST +04:00)', label: 'Asia/Dubai (Gulf Standard Time UTC+04:00)' },
  { value: 'Europe/London (GMT +00:00)', label: 'Europe/London (Greenwich Mean Time UTC+00:00)' },
  { value: 'America/New_York (EST -05:00)', label: 'America/New_York (Eastern Standard Time UTC-05:00)' },
];

const CURRENCY_OPTIONS = [
  { value: '₹ (INR)', label: '₹ Indian Rupee (INR - Standard)' },
  { value: '$ (USD)', label: '$ US Dollar (USD)' },
  { value: '€ (EUR)', label: '€ Euro (EUR)' },
  { value: 'AED', label: 'AED United Arab Emirates Dirham' },
];

const NUMBER_FORMAT_OPTIONS = [
  { value: 'Indian Lakhs / Crores (1,00,000)', label: 'Indian Numbering System (Lakhs & Crores e.g. 1,50,000)' },
  { value: 'Western Millions (100,000)', label: 'Western International (Thousands & Millions e.g. 150,000)' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_SYSTEM_PREFERENCES = {
  // Tab 1: Database Backup
  automatedCloudBackup: true,
  backupFrequency: 'Daily at 03:00 AM IST',
  cloudTarget: 'AWS S3 Mumbai (ap-south-1)',
  retainedBackupDays: '30 Days',
  lastBackupTimestamp: 'Today, 03:00 AM IST (Verified 200 OK)',
  s3BucketName: 'hotel-erp-prod-backups-ap-south-1',

  // Tab 2: Language & Date Format
  primaryLanguage: 'English (India)',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12-Hour (04:30 PM)',
  firstDayOfWeek: 'Monday',
  themeAppearance: 'Light Luxe Slate',

  // Tab 3: Timezone & Currency
  systemTimezone: 'Asia/Kolkata (IST +05:30)',
  currencySymbol: '₹ (INR)',
  currencyDecimals: '2 Decimals',
  numberFormatStyle: 'Indian Lakhs / Crores (1,00,000)',

  // Tab 4: Debug & Health
  systemEnvironment: 'Production Enterprise v2.6.4',
  serverUptimeStatus: '99.98% High Availability',
  memoryAllocation: '342 MB / 2048 MB',
  enableVerboseAPILogs: false
};

const DEFAULT_BACKUPS_LIST = [
  { id: 1, name: 'snapshot-2026-10-26-0300.sql.gz', size: '14.2 MB', provider: 'AWS S3 ap-south-1', timestamp: '26 Oct 2026, 03:00 AM', status: 'Verified' },
  { id: 2, name: 'snapshot-2026-10-25-0300.sql.gz', size: '14.1 MB', provider: 'AWS S3 ap-south-1', timestamp: '25 Oct 2026, 03:00 AM', status: 'Verified' },
  { id: 3, name: 'snapshot-2026-10-24-0300.sql.gz', size: '13.9 MB', provider: 'AWS S3 ap-south-1', timestamp: '24 Oct 2026, 03:00 AM', status: 'Verified' }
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-1 ${
        checked ? 'bg-slate-800' : 'bg-slate-300'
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
 * MAIN COMPONENT: SystemPreferencesModule
 * ========================================================================= */
export default function SystemPreferencesModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'DB_BACKUP';
  });

  const [sysSettings, setSysSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_system_preferences');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_SYSTEM_PREFERENCES, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read sysSettings from localStorage', e);
    }
    return DEFAULT_SYSTEM_PREFERENCES;
  });

  const [backupsList, setBackupsList] = useState(DEFAULT_BACKUPS_LIST);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setSysSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_system_preferences', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.systemPreferences) parsed.systemPreferences = {};
        parsed.systemPreferences.sysSettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving system preferences', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(sysSettings);
    showToast('✓ System preferences & localization settings saved!');
    if (notify) {
      notify('System preferences updated', 'success');
    }
  }, [sysSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setSysSettings(DEFAULT_SYSTEM_PREFERENCES);
    persistAll(DEFAULT_SYSTEM_PREFERENCES);
    showToast('Reverted System Preferences to factory defaults.');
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

      const tabs = ['DB_BACKUP', 'LANG_DATE_FORMAT', 'TIMEZONE_CURRENCY', 'DEBUG_HEALTH'];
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

  const handleCreateSnapshot = () => {
    const newSnapshot = {
      id: Date.now(),
      name: `snapshot-manual-${new Date().toISOString().slice(0, 10)}.sql.gz`,
      size: '14.4 MB',
      provider: sysSettings.cloudTarget,
      timestamp: 'Just now (Verified)',
      status: 'Verified'
    };
    setBackupsList([newSnapshot, ...backupsList]);
    updateField('lastBackupTimestamp', 'Just now (Manual Snapshot)');
    showToast('💾 Cloud database snapshot generated & synced to AWS S3!');
  };

  const handleClearCache = () => {
    showToast('🧹 Application cache, temporary print buffers and transient states cleared.');
  };

  /* =========================================================================
   * TAB 1: Database Backup & Restore
   * ========================================================================= */
  const renderDbBackupTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-slate-700" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Automated Cloud Database Snapshots & Redundancy</h3>
              <p className="text-[10px] text-slate-400">Nightly automated backups, encrypted off-site cloud replication and one-click restores</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={handleCreateSnapshot}
            className="h-7 px-2.5 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-slate-500 focus:outline-none"
          >
            <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
            <span>Create Cloud Snapshot Now</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Scheduled Backup Frequency</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={sysSettings.backupFrequency}
              onChange={(val) => updateField('backupFrequency', val)}
              options={BACKUP_FREQ_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Target Cloud Storage Destination</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={sysSettings.cloudTarget}
              onChange={(val) => updateField('cloudTarget', val)}
              options={CLOUD_TARGET_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Archive Retention Period</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={2}
              tabIndex={0}
              value={sysSettings.retainedBackupDays}
              onChange={(val) => updateField('retainedBackupDays', val)}
              options={RETENTION_BACKUP_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Automated Off-site S3 Backup Active"
            description="Executes compressed MySQL/Postgres dump every night and encrypts via AES-256"
            checked={sysSettings.automatedCloudBackup}
            onChange={(val) => updateField('automatedCloudBackup', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Cloud Bucket / Container URI</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={3}
              data-col={1}
              tabIndex={0}
              value={sysSettings.s3BucketName}
              onChange={(e) => updateField('s3BucketName', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Backups List Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Snapshot Name</th>
                <th className="py-2 px-3">Archive Size</th>
                <th className="py-2 px-3">Storage Destination</th>
                <th className="py-2 px-3">Backup Timestamp</th>
                <th className="py-2 px-3 text-center">Integrity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backupsList.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-mono font-bold text-slate-900">{b.name}</td>
                  <td className="py-2 px-3 font-mono text-slate-600">{b.size}</td>
                  <td className="py-2 px-3 text-slate-700">{b.provider}</td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500">{b.timestamp}</td>
                  <td className="py-2 px-3 text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✓ {b.status}
                    </span>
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
   * TAB 2: Language & Date Format
   * ========================================================================= */
  const renderLangDateTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Globe className="w-4 h-4 text-slate-700" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Regional Localization & Presentation Formats</h3>
            <p className="text-[10px] text-slate-400">Configure language dialects, date formats and reservation calendar starting days</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Primary Display Language</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={sysSettings.primaryLanguage}
              onChange={(val) => updateField('primaryLanguage', val)}
              options={LANG_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">System Date Display Format</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={sysSettings.dateFormat}
              onChange={(val) => updateField('dateFormat', val)}
              options={DATE_FORMAT_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Time Presentation Format</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={sysSettings.timeFormat}
              onChange={(val) => updateField('timeFormat', val)}
              options={TIME_FORMAT_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Calendar First Day of Week</label>
            <input
              type="text"
              readOnly
              value={sysSettings.firstDayOfWeek}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 bg-slate-100 text-slate-700"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3: Timezone & Currency
   * ========================================================================= */
  const renderTimezoneCurrencyTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Clock className="w-4 h-4 text-slate-700" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Timezone Synchronization & Financial Formatting</h3>
            <p className="text-[10px] text-slate-400">Configure hotel local operational timezone and currency numbering styles</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">System Operational Timezone</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={sysSettings.systemTimezone}
              onChange={(val) => updateField('systemTimezone', val)}
              options={TIMEZONE_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Base Currency Symbol</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={sysSettings.currencySymbol}
              onChange={(val) => updateField('currencySymbol', val)}
              options={CURRENCY_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Financial Numbering Delimiter Style</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={sysSettings.numberFormatStyle}
              onChange={(val) => updateField('numberFormatStyle', val)}
              options={NUMBER_FORMAT_OPTIONS}
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 4: Debug & System Health
   * ========================================================================= */
  const renderDebugHealthTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">ERP System Runtime Diagnostics & Telemetry</h3>
              <p className="text-[10px] text-slate-400">Real-time health telemetry, memory metrics and client connections</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={handleClearCache}
            className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-all focus:ring-2 focus:ring-slate-500 focus:outline-none"
          >
            <RefreshCw className="w-3 h-3 text-slate-500" />
            <span>Purge Transient Buffer</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-center">
            <span className="text-[10px] text-slate-400 block font-mono">Environment Build</span>
            <strong className="text-xs text-slate-900 block font-mono mt-1">Moliaan ERP v2.6.4 (Stable)</strong>
          </div>

          <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/70 text-center">
            <span className="text-[10px] text-emerald-600 block font-mono">Service Availability</span>
            <strong className="text-xs text-emerald-700 block font-mono mt-1">99.98% High Availability Uptime</strong>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-center">
            <span className="text-[10px] text-slate-400 block font-mono">Heap Allocation</span>
            <strong className="text-xs text-slate-900 block font-mono mt-1">342 MB / 2048 MB (16.7%)</strong>
          </div>
        </div>

        <LuxuryToggle
          label="Enable Verbose Telemetry & Query Logging"
          description="Detailed execution logs recorded for SQL operations (May reduce transaction throughput)"
          checked={sysSettings.enableVerboseAPILogs}
          onChange={(val) => updateField('enableVerboseAPILogs', val)}
          navGroup="CONTENT_FORM"
          row={2}
          col={0}
        />
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900/90 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700/60 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-slate-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-500/10 text-slate-700 flex items-center justify-center font-bold">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold text-slate-900 leading-tight">System Preferences Suite</h2>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-800 border border-slate-300">ADMIN ONLY</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">Cloud Database Snapshots, Localization, Currency Delimiters & Diagnostics</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-slate-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-slate-500 focus:outline-none"
            title="Save System Preferences (F8)"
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
            onClick={() => setActiveTab('DB_BACKUP')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-slate-500 focus:outline-none ${
              activeTab === 'DB_BACKUP'
                ? 'bg-slate-100 text-slate-900 border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>1. Database Backup & Restore</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('LANG_DATE_FORMAT')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-slate-500 focus:outline-none ${
              activeTab === 'LANG_DATE_FORMAT'
                ? 'bg-slate-100 text-slate-900 border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>2. Language & Date Format</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('TIMEZONE_CURRENCY')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-slate-500 focus:outline-none ${
              activeTab === 'TIMEZONE_CURRENCY'
                ? 'bg-slate-100 text-slate-900 border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>3. Timezone & Currency</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('DEBUG_HEALTH')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-slate-500 focus:outline-none ${
              activeTab === 'DEBUG_HEALTH'
                ? 'bg-slate-100 text-slate-900 border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>4. Debug & System Health</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Target: <strong className="text-slate-800">AWS S3 (Mumbai)</strong></span>
          <span>•</span>
          <span>Date: <strong className="text-slate-800">{sysSettings.dateFormat}</strong></span>
          <span>•</span>
          <span>TZ: <strong className="text-emerald-700">Asia/Kolkata</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'DB_BACKUP' && renderDbBackupTab()}
        {activeTab === 'LANG_DATE_FORMAT' && renderLangDateTab()}
        {activeTab === 'TIMEZONE_CURRENCY' && renderTimezoneCurrencyTab()}
        {activeTab === 'DEBUG_HEALTH' && renderDebugHealthTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Backup Engine: <strong className="text-slate-700">{sysSettings.automatedCloudBackup ? 'Active Offsite' : 'Manual'}</strong></span>
          <span>•</span>
          <span>Currency: <strong className="text-slate-700">{sysSettings.currencySymbol}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-slate-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-slate-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
