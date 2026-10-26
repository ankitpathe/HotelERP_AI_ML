import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Wrench,
  ShieldAlert,
  Building,
  Calendar,
  Users,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  X,
  Phone,
  Clock,
  AlertTriangle,
  FileCheck,
  CheckCircle2
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const PRIORITY_OPTIONS = [
  { value: 'Critical', label: 'Critical (Immediate 1-Hour SLA)' },
  { value: 'High', label: 'High Priority (2-Hour SLA)' },
  { value: 'Medium', label: 'Medium Priority (4-Hour SLA)' },
  { value: 'Low', label: 'Low Priority (12-Hour SLA)' },
];

const AMC_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active & Certified under AMC' },
  { value: 'Due Soon', label: 'Inspection / Renewal Due Soon' },
  { value: 'Expired', label: 'Expired / Requires Immediate Renewal' },
];

const AC_FILTER_OPTIONS = [
  { value: 'Every 15 Days', label: 'Every 15 Days (Peak Summer Operation)' },
  { value: 'Every 30 Days', label: 'Every 30 Days (Standard Periodic Wash)' },
  { value: 'Every 60 Days', label: 'Every 60 Days (Low Season Schedule)' },
];

const TANK_CLEAN_OPTIONS = [
  { value: 'Every 60 Days', label: 'Every 60 Days (Bi-Monthly Clean)' },
  { value: 'Every 90 Days', label: 'Every 90 Days (Quarterly Disinfection)' },
  { value: 'Every 180 Days', label: 'Every 180 Days (Half-Yearly Maintenance)' },
];

const DG_TEST_OPTIONS = [
  { value: 'Weekly on Monday', label: 'Weekly on Monday Morning 10:00 AM' },
  { value: 'Bi-Weekly', label: 'Bi-Weekly Automated Generator Test' },
  { value: 'Monthly', label: 'Monthly Comprehensive Load Test' },
];

const PEST_CONTROL_OPTIONS = [
  { value: 'Weekly', label: 'Weekly Kitchen & Dining Fumigation' },
  { value: 'Fortnightly', label: 'Fortnightly Property-wide Pest Treatment' },
  { value: 'Monthly', label: 'Monthly Preventive Spray Schedule' },
];

const TECH_SHIFT_OPTIONS = [
  { value: 'Morning', label: 'Morning Shift (08:00 AM - 04:30 PM)' },
  { value: 'Evening', label: 'Evening Shift (04:00 PM - 12:30 AM)' },
  { value: 'Night', label: 'Night Standby Emergency' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_MAINTENANCE_SETTINGS = {
  // Tab 1: Defect Categories
  defaultPriorityLevel: 'Medium',
  autoAssignDepartment: true,
  allowGuestReportViaQR: true,
  defectCategoriesList: [
    { id: 1, name: 'Plumbing & Drainage', code: 'DEF-PLUMB', priority: 'High', slaHours: 2, team: 'Plumbing Specialists', status: 'Active' },
    { id: 2, name: 'Electrical & Lighting', code: 'DEF-ELEC', priority: 'Critical', slaHours: 1, team: 'Electrical Engineering', status: 'Active' },
    { id: 3, name: 'HVAC Air Conditioning', code: 'DEF-HVAC', priority: 'High', slaHours: 3, team: 'HVAC Specialists', status: 'Active' },
    { id: 4, name: 'Carpentry & Furniture', code: 'DEF-CARP', priority: 'Medium', slaHours: 6, team: 'Carpentry & Woodwork', status: 'Active' },
    { id: 5, name: 'Masonry & Civil Repairs', code: 'DEF-CIVIL', priority: 'Low', slaHours: 12, team: 'Civil & Masonry', status: 'Active' },
    { id: 6, name: 'Smart Locks & Room TV', code: 'DEF-ITLOCK', priority: 'High', slaHours: 2, team: 'IT & Electronic Locks', status: 'Active' }
  ],

  // Tab 2: Asset AMC Registry
  assetAMCRegistry: [
    { id: 1, assetName: 'Otis Passenger Elevators (2 Units)', vendor: 'Otis Elevators India Ltd.', contractRef: 'AMC-OTIS-2026', nextDue: '15 Nov 2026', status: 'Active' },
    { id: 2, assetName: 'Cummins Silent DG 125 kVA', vendor: 'Cummins India Power Solutions', contractRef: 'AMC-DG-8812', nextDue: '01 Dec 2026', status: 'Active' },
    { id: 3, assetName: 'Commercial RO Plant (500 LPH)', vendor: 'Kent RO Water Systems', contractRef: 'AMC-RO-4421', nextDue: '10 Nov 2026', status: 'Active' },
    { id: 4, assetName: 'Daikin VRV Central HVAC System', vendor: 'Daikin VRV Technical Services', contractRef: 'AMC-DAIKIN-9901', nextDue: '20 Dec 2026', status: 'Active' },
    { id: 5, assetName: 'Ceasefire Fire Hydrant & Alarms', vendor: 'Ceasefire Industries Ltd.', contractRef: 'AMC-FIRE-1102', nextDue: '28 Feb 2027', status: 'Active' }
  ],

  // Tab 3: Preventive Schedules
  acFilterWashFrequency: 'Every 30 Days',
  overheadTankCleanFrequency: 'Every 90 Days',
  generatorLoadTestFrequency: 'Weekly on Monday',
  pestControlFrequency: 'Fortnightly',
  preventiveMaintenanceSchedule: true,
  autoLockRoomDuringPreventive: true,

  // Tab 4: Technician Teams
  internalTechniciansCount: 4,
  maxSLAResolutionHours: 4,
  allowFrontDeskDirectTickets: true,
  autoSMSTechnicianHighPriority: true,
  autoDispatchCriticalTickets: true,
  techniciansList: [
    { id: 1, name: 'Mukesh Sharma', trade: 'Lead Electrician & DG', phone: '+91 9826112244', shift: 'Morning', status: 'On-Duty' },
    { id: 2, name: 'Anil Rathore', trade: 'HVAC & Refrigeration', phone: '+91 9425088711', shift: 'Morning', status: 'On-Duty' },
    { id: 3, name: 'Sunil Pal', trade: 'Master Plumber', phone: '+91 9893044551', shift: 'Evening', status: 'On-Duty' },
    { id: 4, name: 'Devendra Joshi', trade: 'Carpentry & Lock Hardware', phone: '+91 9111022334', shift: 'Evening', status: 'Standby' }
  ]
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1 ${
        checked ? 'bg-orange-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: MaintenanceSettingsModule
 * ========================================================================= */
export default function MaintenanceSettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'DEFECT_CATEGORIES';
  });

  const [maintSettings, setMaintSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_maintenance_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_MAINTENANCE_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read maintSettings from localStorage', e);
    }
    return DEFAULT_MAINTENANCE_SETTINGS;
  });

  const [toastMessage, setToastMessage] = useState('');
  const [isAddDefectModalOpen, setIsAddDefectModalOpen] = useState(false);
  const [editingDefect, setEditingDefect] = useState(null);

  const [isAddAmcModalOpen, setIsAddAmcModalOpen] = useState(false);
  const [editingAmc, setEditingAmc] = useState(null);

  const [isAddTechModalOpen, setIsAddTechModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setMaintSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_maintenance_settings', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.maintenanceSettings) parsed.maintenanceSettings = {};
        parsed.maintenanceSettings.maintSettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving maintenance settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(maintSettings);
    showToast('✓ Maintenance & Facility Engineering configurations saved!');
    if (notify) {
      notify('Maintenance settings updated', 'success');
    }
  }, [maintSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setMaintSettings(DEFAULT_MAINTENANCE_SETTINGS);
    persistAll(DEFAULT_MAINTENANCE_SETTINGS);
    showToast('Reverted Maintenance Settings to factory defaults.');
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
        if (isAddDefectModalOpen || isAddAmcModalOpen || isAddTechModalOpen) {
          setIsAddDefectModalOpen(false);
          setEditingDefect(null);
          setIsAddAmcModalOpen(false);
          setEditingAmc(null);
          setIsAddTechModalOpen(false);
          setEditingTech(null);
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

      const tabs = ['DEFECT_CATEGORIES', 'ASSET_AMC', 'PREVENTIVE_SCHEDULES', 'TECHNICIAN_TEAMS'];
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

      if (isAddDefectModalOpen || isAddAmcModalOpen || isAddTechModalOpen) return;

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
  }, [activeTab, isAddDefectModalOpen, isAddAmcModalOpen, isAddTechModalOpen, handleSaveAll, navigate]);

  // CRUD for Defect Categories
  const handleSaveDefect = (e) => {
    e.preventDefault();
    if (!editingDefect || !editingDefect.name.trim()) return;

    let updated;
    const exists = maintSettings.defectCategoriesList.some((d) => d.id === editingDefect.id);
    if (exists) {
      updated = maintSettings.defectCategoriesList.map((d) => (d.id === editingDefect.id ? editingDefect : d));
    } else {
      updated = [...maintSettings.defectCategoriesList, editingDefect];
    }
    setMaintSettings((prev) => ({ ...prev, defectCategoriesList: updated }));
    setIsAddDefectModalOpen(false);
    setEditingDefect(null);
    showToast(`Defect category "${editingDefect.name}" saved!`);
  };

  const handleDeleteDefect = (id) => {
    const target = maintSettings.defectCategoriesList.find((d) => d.id === id);
    if (!target) return;
    if (window.confirm(`Delete defect classification "${target.name}"?`)) {
      const updated = maintSettings.defectCategoriesList.filter((d) => d.id !== id);
      setMaintSettings((prev) => ({ ...prev, defectCategoriesList: updated }));
      showToast(`Category deleted.`);
    }
  };

  // CRUD for AMC Assets
  const handleSaveAmc = (e) => {
    e.preventDefault();
    if (!editingAmc || !editingAmc.assetName.trim()) return;

    let updated;
    const exists = maintSettings.assetAMCRegistry.some((a) => a.id === editingAmc.id);
    if (exists) {
      updated = maintSettings.assetAMCRegistry.map((a) => (a.id === editingAmc.id ? editingAmc : a));
    } else {
      updated = [...maintSettings.assetAMCRegistry, editingAmc];
    }
    setMaintSettings((prev) => ({ ...prev, assetAMCRegistry: updated }));
    setIsAddAmcModalOpen(false);
    setEditingAmc(null);
    showToast(`Asset AMC "${editingAmc.assetName}" saved!`);
  };

  const handleDeleteAmc = (id) => {
    const target = maintSettings.assetAMCRegistry.find((a) => a.id === id);
    if (!target) return;
    if (window.confirm(`Delete AMC record "${target.assetName}"?`)) {
      const updated = maintSettings.assetAMCRegistry.filter((a) => a.id !== id);
      setMaintSettings((prev) => ({ ...prev, assetAMCRegistry: updated }));
      showToast(`AMC asset record deleted.`);
    }
  };

  /* =========================================================================
   * TAB 1: Defect Categories
   * ========================================================================= */
  const renderDefectCategoriesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-orange-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Maintenance Defect Classifications & SLAs</h3>
              <p className="text-[10px] text-slate-400">Classify hotel repair tickets, target SLA resolution hours and auto-assign trade teams</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={() => {
              setEditingDefect({
                id: Date.now(),
                name: '',
                code: `DEF-${maintSettings.defectCategoriesList.length + 1}`,
                priority: 'Medium',
                slaHours: 4,
                team: 'General Maintenance',
                status: 'Active'
              });
              setIsAddDefectModalOpen(true);
            }}
            className="h-7 px-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-orange-500 focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Defect Category</span>
          </button>
        </div>

        {/* Defect Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Classification</th>
                <th className="py-2 px-3">Category Code</th>
                <th className="py-2 px-3 text-center">Default Severity</th>
                <th className="py-2 px-3 text-center">Resolution SLA</th>
                <th className="py-2 px-3">Assigned Engineering Trade</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {maintSettings.defectCategoriesList.map((defect, idx) => (
                <tr key={defect.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">{defect.name}</td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold">
                      {defect.code}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        defect.priority === 'Critical'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : defect.priority === 'High'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {defect.priority}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center font-mono font-bold text-slate-800">
                    {defect.slaHours} Hours
                  </td>
                  <td className="py-2 px-3 text-slate-700 font-semibold">{defect.team}</td>
                  <td className="py-2 px-3 text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {defect.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={0}
                        tabIndex={0}
                        onClick={() => {
                          setEditingDefect({ ...defect });
                          setIsAddDefectModalOpen(true);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Defect"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleDeleteDefect(defect.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete Defect"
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

        {/* Global Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          <LuxuryToggle
            label="Auto-Assign Engineering Trade on Ticket Creation"
            description="Automatically dispatches work orders to relevant trade specialists based on defect classification"
            checked={maintSettings.autoAssignDepartment}
            onChange={(val) => updateField('autoAssignDepartment', val)}
            navGroup="CONTENT_FORM"
            row={10}
            col={0}
          />

          <LuxuryToggle
            label="Allow Guest In-Room Defect Reporting via QR"
            description="Enables guests to scan in-room bedside QR to report AC, plumbing or TV issues directly"
            checked={maintSettings.allowGuestReportViaQR}
            onChange={(val) => updateField('allowGuestReportViaQR', val)}
            navGroup="CONTENT_FORM"
            row={10}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2: Asset AMC Registry
   * ========================================================================= */
  const renderAssetAmcTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-orange-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Critical Hotel Machinery & Annual Maintenance Contracts (AMC)</h3>
              <p className="text-[10px] text-slate-400">Track third-party OEM contracts, audit expiry dates and statutory safety compliance</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={() => {
              setEditingAmc({
                id: Date.now(),
                assetName: '',
                vendor: '',
                contractRef: 'AMC-',
                nextDue: '01 Jan 2027',
                status: 'Active'
              });
              setIsAddAmcModalOpen(true);
            }}
            className="h-7 px-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-orange-500 focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Asset AMC</span>
          </button>
        </div>

        {/* AMC Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Equipment / Machinery</th>
                <th className="py-2 px-3">OEM / Servicing Vendor</th>
                <th className="py-2 px-3">Contract Ref.</th>
                <th className="py-2 px-3">Next Service Due</th>
                <th className="py-2 px-3 text-center">Compliance Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {maintSettings.assetAMCRegistry.map((amc, idx) => (
                <tr key={amc.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">{amc.assetName}</td>
                  <td className="py-2 px-3 font-semibold text-slate-700">{amc.vendor}</td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold">
                      {amc.contractRef}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono text-slate-800 font-semibold">{amc.nextDue}</td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        amc.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {amc.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={0}
                        tabIndex={0}
                        onClick={() => {
                          setEditingAmc({ ...amc });
                          setIsAddAmcModalOpen(true);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit AMC"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleDeleteAmc(amc.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete AMC"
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
   * TAB 3: Preventive Schedules
   * ========================================================================= */
  const renderPreventiveSchedulesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Calendar className="w-4 h-4 text-orange-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Preventive Maintenance Schedules & Asset Longevity</h3>
            <p className="text-[10px] text-slate-400">Automated recurring cleaning and inspection routines across rooms and central plant</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Room AC Filter Chemical Wash Frequency</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={maintSettings.acFilterWashFrequency}
              onChange={(val) => updateField('acFilterWashFrequency', val)}
              options={AC_FILTER_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Overhead Water Tank Disinfection Frequency</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={maintSettings.overheadTankCleanFrequency}
              onChange={(val) => updateField('overheadTankCleanFrequency', val)}
              options={TANK_CLEAN_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Diesel Generator Scheduled Load Test</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={maintSettings.generatorLoadTestFrequency}
              onChange={(val) => updateField('generatorLoadTestFrequency', val)}
              options={DG_TEST_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Property Pest Control & Fumigation</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={maintSettings.pestControlFrequency}
              onChange={(val) => updateField('pestControlFrequency', val)}
              options={PEST_CONTROL_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Enable Automated Preventive Work Orders"
            description="Automatically spawns work orders on the technician mobile console upon schedule maturity"
            checked={maintSettings.preventiveMaintenanceSchedule}
            onChange={(val) => updateField('preventiveMaintenanceSchedule', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={0}
          />

          <LuxuryToggle
            label="Auto-Lock Room Out of Order During Deep Servicing"
            description="Temporarily marks room 'Maintenance Hold' in Room Rack to prevent front desk reservations"
            checked={maintSettings.autoLockRoomDuringPreventive}
            onChange={(val) => updateField('autoLockRoomDuringPreventive', val)}
            navGroup="CONTENT_FORM"
            row={3}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 4: Technician Teams
   * ========================================================================= */
  const renderTechnicianTeamsTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Users className="w-4 h-4 text-orange-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Internal Engineering Technicians & Notification Rules</h3>
            <p className="text-[10px] text-slate-400">Manage shift personnel, SMS ticket notifications and front desk direct ticket permissions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <LuxuryToggle
            label="Allow Front Desk Direct Work Order Tickets"
            description="Enables receptionists to punch maintenance tickets directly from guest complaint screen"
            checked={maintSettings.allowFrontDeskDirectTickets}
            onChange={(val) => updateField('allowFrontDeskDirectTickets', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={0}
          />

          <LuxuryToggle
            label="Auto SMS / Push Notification on Critical Priority"
            description="Dispatches instant high-priority alert to duty engineer when AC breakdown or leak is logged"
            checked={maintSettings.autoSMSTechnicianHighPriority}
            onChange={(val) => updateField('autoSMSTechnicianHighPriority', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={1}
          />
        </div>

        {/* Technician Roster Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Technician Name</th>
                <th className="py-2 px-3">Engineering Trade</th>
                <th className="py-2 px-3 font-mono">Mobile Contact</th>
                <th className="py-2 px-3">Duty Shift</th>
                <th className="py-2 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {maintSettings.techniciansList.map((tech) => (
                <tr key={tech.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">{tech.name}</td>
                  <td className="py-2 px-3 font-semibold text-slate-700">{tech.trade}</td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                    <div className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{tech.phone}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {tech.shift}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {tech.status}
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

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900/90 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700/60 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4 text-orange-400" />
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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-orange-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center font-bold">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Maintenance Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">Defect Categories, Asset AMC Registry, Preventive Schedules & Technicians</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-orange-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-orange-500 focus:outline-none"
            title="Save Maintenance Configuration (F8)"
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
            onClick={() => setActiveTab('DEFECT_CATEGORIES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-orange-500 focus:outline-none ${
              activeTab === 'DEFECT_CATEGORIES'
                ? 'bg-orange-50 text-orange-800 border border-orange-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>1. Defect Categories</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('ASSET_AMC')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-orange-500 focus:outline-none ${
              activeTab === 'ASSET_AMC'
                ? 'bg-orange-50 text-orange-800 border border-orange-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>2. Asset AMC Registry</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('PREVENTIVE_SCHEDULES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-orange-500 focus:outline-none ${
              activeTab === 'PREVENTIVE_SCHEDULES'
                ? 'bg-orange-50 text-orange-800 border border-orange-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>3. Preventive Schedules</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('TECHNICIAN_TEAMS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-orange-500 focus:outline-none ${
              activeTab === 'TECHNICIAN_TEAMS'
                ? 'bg-orange-50 text-orange-800 border border-orange-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>4. Technician Teams</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Categories: <strong className="text-orange-700">{maintSettings.defectCategoriesList.length}</strong></span>
          <span>•</span>
          <span>AMCs: <strong className="text-slate-800">{maintSettings.assetAMCRegistry.length} Registered</strong></span>
          <span>•</span>
          <span>Technicians: <strong className="text-slate-800">{maintSettings.techniciansList.length} Active</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'DEFECT_CATEGORIES' && renderDefectCategoriesTab()}
        {activeTab === 'ASSET_AMC' && renderAssetAmcTab()}
        {activeTab === 'PREVENTIVE_SCHEDULES' && renderPreventiveSchedulesTab()}
        {activeTab === 'TECHNICIAN_TEAMS' && renderTechnicianTeamsTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Auto Assign: <strong className="text-slate-700">{maintSettings.autoAssignDepartment ? 'Active' : 'Manual'}</strong></span>
          <span>•</span>
          <span>Guest QR: <strong className="text-slate-700">{maintSettings.allowGuestReportViaQR ? 'Enabled' : 'Disabled'}</strong></span>
          <span>•</span>
          <span>Preventive: <strong className="text-slate-700">{maintSettings.preventiveMaintenanceSchedule ? 'Active' : 'Off'}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-orange-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-orange-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
       * MODAL 1: ADD / EDIT DEFECT
       * ===================================================================== */}
      {isAddDefectModalOpen && editingDefect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-orange-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {maintSettings.defectCategoriesList.some((d) => d.id === editingDefect.id) ? 'Edit Defect Category' : 'Add Defect Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDefectModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDefect} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Classification Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Geyser Breakdown, Door Hinges"
                  value={editingDefect.name}
                  onChange={(e) => setEditingDefect({ ...editingDefect, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DEF-GEYSER"
                    value={editingDefect.code}
                    onChange={(e) => setEditingDefect({ ...editingDefect, code: e.target.value.toUpperCase() })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Severity Priority</label>
                  <MoliaanSelect
                    value={editingDefect.priority}
                    onChange={(val) => setEditingDefect({ ...editingDefect, priority: val })}
                    options={PRIORITY_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">SLA Target (Hours)</label>
                  <input
                    type="number"
                    min="1"
                    value={editingDefect.slaHours}
                    onChange={(e) => setEditingDefect({ ...editingDefect, slaHours: Number(e.target.value) })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Assigned Trade Team</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Electrical Team"
                    value={editingDefect.team}
                    onChange={(e) => setEditingDefect({ ...editingDefect, team: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddDefectModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                >
                  Save Defect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 2: ADD / EDIT AMC
       * ===================================================================== */}
      {isAddAmcModalOpen && editingAmc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-orange-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {maintSettings.assetAMCRegistry.some((a) => a.id === editingAmc.id) ? 'Edit Asset AMC' : 'Add Asset AMC'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddAmcModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAmc} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Equipment / Machinery Asset</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Swimming Pool Filtration Plant"
                  value={editingAmc.assetName}
                  onChange={(e) => setEditingAmc({ ...editingAmc, assetName: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">OEM / Vendor Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Astral Aquatics Ltd."
                    value={editingAmc.vendor}
                    onChange={(e) => setEditingAmc({ ...editingAmc, vendor: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Contract Reference</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AMC-POOL-2026"
                    value={editingAmc.contractRef}
                    onChange={(e) => setEditingAmc({ ...editingAmc, contractRef: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Next Service Due</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 15 Jan 2027"
                    value={editingAmc.nextDue}
                    onChange={(e) => setEditingAmc({ ...editingAmc, nextDue: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Compliance Status</label>
                  <MoliaanSelect
                    value={editingAmc.status}
                    onChange={(val) => setEditingAmc({ ...editingAmc, status: val })}
                    options={AMC_STATUS_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddAmcModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                >
                  Save AMC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
