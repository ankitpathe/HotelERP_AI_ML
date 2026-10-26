import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  ClipboardCheck,
  Users,
  Clock,
  Layers,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  X,
  AlertTriangle,
  Bell,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const LINEN_FREQUENCY_OPTIONS = [
  { value: 'Every 2 Days (Daily on Request)', label: 'Every 2 Days (Standard Eco-Friendly / Daily on Request)' },
  { value: 'Daily Linen Change', label: 'Daily Complete Linen Change (5-Star Luxury Hospitality)' },
  { value: 'On Checkout Only', label: 'On Guest Departure Checkout Only (Budget Clean Policy)' },
];

const SHIFT_HOURS_OPTIONS = [
  { value: '07:00 AM - 03:30 PM', label: 'Morning Shift (07:00 AM - 03:30 PM)' },
  { value: '03:00 PM - 11:30 PM', label: 'Evening Shift (03:00 PM - 11:30 PM)' },
  { value: '11:00 PM - 07:30 AM', label: 'Night Shift (11:00 PM - 07:30 AM)' },
];

const ROOMS_PER_ATTENDANT_OPTIONS = [
  { value: 10, label: '10 Rooms / Attendant (Luxury Deep Clean Focus)' },
  { value: 12, label: '12 Rooms / Attendant (High Standard)' },
  { value: 14, label: '14 Rooms / Attendant (Hospitality Industry Standard)' },
  { value: 16, label: '16 Rooms / Attendant (Express Turnaround)' },
];

const CLEAN_TIMER_OPTIONS = [
  { value: '20', label: '20 Mins (Express Standard Clean)' },
  { value: '25', label: '25 Mins (Standard Deluxe Room)' },
  { value: '35', label: '35 Mins (Executive Deluxe Room)' },
  { value: '45', label: '45 Mins (Luxury Suite / Villa)' },
];

const CHECKLIST_TYPE_OPTIONS = [
  { value: 'Departure & Stayover', label: 'Departure & Stayover (Every Clean)' },
  { value: 'Departure Only', label: 'Departure Deep Clean Only' },
  { value: 'Stayover Only', label: 'Stayover Refresh Only' },
];

const CHECKLIST_PRIORITY_OPTIONS = [
  { value: 'Critical', label: 'Critical (Must Pass to Release Room)' },
  { value: 'High', label: 'High Priority Standard' },
  { value: 'Medium', label: 'Medium Amenity Check' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_HOUSEKEEPING_SETTINGS = {
  // Tab 1: Cleaning Checklist
  departureDeepCleanSteps: 18,
  stayoverExpressCleanSteps: 8,
  autoCleanStatus: true,
  mandatorySupervisorInspection: true,
  requireRoomPhotoUpload: false,
  checklistItems: [
    { id: 1, step: 'Bed Stripping & Fresh Linen Placement', type: 'Departure & Stayover', priority: 'High', status: 'Active' },
    { id: 2, step: 'Bathroom Disinfection & Tile Scrubbing', type: 'Departure & Stayover', priority: 'Critical', status: 'Active' },
    { id: 3, step: 'Dusting All Surfaces, Headboards & Mirrors', type: 'Departure & Stayover', priority: 'Medium', status: 'Active' },
    { id: 4, step: 'Replenish Guest Toiletries & Amenity Kit', type: 'Departure & Stayover', priority: 'High', status: 'Active' },
    { id: 5, step: 'Mini-Bar Audit & Expiry Verification', type: 'Departure Only', priority: 'High', status: 'Active' },
    { id: 6, step: 'AC Filter Check & Digital Thermostat Test', type: 'Departure Only', priority: 'Medium', status: 'Active' },
    { id: 7, step: 'RFID Keycard Door Lock Sensor Test', type: 'Departure Only', priority: 'High', status: 'Active' },
    { id: 8, step: 'Vacuum Carpet / Mop Hardwood Floor', type: 'Departure & Stayover', priority: 'High', status: 'Active' },
    { id: 9, step: 'Final Room Deodorizing & Fragrance Spray', type: 'Departure Only', priority: 'Medium', status: 'Active' }
  ],

  // Tab 2: Shift Allocation
  morningShiftHours: '07:00 AM - 03:30 PM',
  eveningShiftHours: '03:00 PM - 11:30 PM',
  nightShiftHours: '11:00 PM - 07:30 AM',
  maxRoomsPerAttendant: 14,
  autoDistributeDirtyRooms: true,
  attendantStaff: [
    { id: 1, name: 'Sunita Sharma', empId: 'HK-101', assignedFloor: 'Floor 1', shift: 'Morning', status: 'Active' },
    { id: 2, name: 'Ramesh Verma', empId: 'HK-102', assignedFloor: 'Floor 2', shift: 'Morning', status: 'Active' },
    { id: 3, name: 'Pooja Rawat', empId: 'HK-103', assignedFloor: 'Floor 3', shift: 'Evening', status: 'Active' },
    { id: 4, name: 'Kishan Kumar', empId: 'HK-104', assignedFloor: 'Ground Floor & Lobby', shift: 'Night', status: 'Active' }
  ],

  // Tab 3: Turnaround Timers
  standardRoomCleanMins: '25',
  suiteRoomCleanMins: '45',
  supervisorAlertOverdueMins: '35',
  rushCleanTimerMins: '15',
  turnDownServiceReminder: true,
  soundOverdueAlarm: true,

  // Tab 4: Linen & HK Supplies
  linenChangeFrequency: 'Every 2 Days (Daily on Request)',
  bathTowelParPerGuest: 2,
  handTowelParPerGuest: 1,
  floorMatParPerBath: 1,
  autoDeductLinenPar: true,
  linenStockAuditThreshold: '10%'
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 ${
        checked ? 'bg-teal-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: HousekeepingSettingsModule
 * ========================================================================= */
export default function HousekeepingSettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'CLEANING_CHECKLIST';
  });

  const [hkSettings, setHkSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_housekeeping_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_HOUSEKEEPING_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Could not read hkSettings from localStorage', e);
    }
    return DEFAULT_HOUSEKEEPING_SETTINGS;
  });

  const [toastMessage, setToastMessage] = useState('');
  const [isAddStepModalOpen, setIsAddStepModalOpen] = useState(false);
  const [editingStep, setEditingStep] = useState(null);

  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  }, []);

  const updateField = (key, value) => {
    setHkSettings((prev) => ({ ...prev, [key]: value }));
  };

  const persistAll = useCallback((stateToSave) => {
    try {
      localStorage.setItem('moliaan_housekeeping_settings', JSON.stringify(stateToSave));
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.housekeepingSettings) parsed.housekeepingSettings = {};
        parsed.housekeepingSettings.hkSettings = stateToSave;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving housekeeping settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(hkSettings);
    showToast('✓ Housekeeping & Sanitation configurations successfully saved!');
    if (notify) {
      notify('Housekeeping settings updated', 'success');
    }
  }, [hkSettings, persistAll, notify, showToast]);

  const handleResetDefaults = () => {
    setHkSettings(DEFAULT_HOUSEKEEPING_SETTINGS);
    persistAll(DEFAULT_HOUSEKEEPING_SETTINGS);
    showToast('Reverted Housekeeping Settings to factory defaults.');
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
        if (isAddStepModalOpen || isAddStaffModalOpen) {
          setIsAddStepModalOpen(false);
          setEditingStep(null);
          setIsAddStaffModalOpen(false);
          setEditingStaff(null);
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

      const tabs = ['CLEANING_CHECKLIST', 'SHIFT_ALLOCATION', 'TURNAROUND_TIMERS', 'LINEN_SUPPLIES'];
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

      if (isAddStepModalOpen || isAddStaffModalOpen) return;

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
  }, [activeTab, isAddStepModalOpen, isAddStaffModalOpen, handleSaveAll, navigate]);

  // CRUD for Checklist Items
  const handleSaveStep = (e) => {
    e.preventDefault();
    if (!editingStep || !editingStep.step.trim()) return;

    let updated;
    const exists = hkSettings.checklistItems.some((s) => s.id === editingStep.id);
    if (exists) {
      updated = hkSettings.checklistItems.map((s) => (s.id === editingStep.id ? editingStep : s));
    } else {
      updated = [...hkSettings.checklistItems, editingStep];
    }
    setHkSettings((prev) => ({ ...prev, checklistItems: updated }));
    setIsAddStepModalOpen(false);
    setEditingStep(null);
    showToast(`Checklist step "${editingStep.step}" saved!`);
  };

  const handleDeleteStep = (id) => {
    const target = hkSettings.checklistItems.find((s) => s.id === id);
    if (!target) return;
    if (window.confirm(`Delete checklist item "${target.step}"?`)) {
      const updated = hkSettings.checklistItems.filter((s) => s.id !== id);
      setHkSettings((prev) => ({ ...prev, checklistItems: updated }));
      showToast(`Checklist step deleted.`);
    }
  };

  /* =========================================================================
   * TAB 1: Cleaning Checklist
   * ========================================================================= */
  const renderChecklistTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-teal-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">18-Step Room Sanitation Checklist</h3>
              <p className="text-[10px] text-slate-400">Standard operating procedure tasks inspected prior to marking room Clean</p>
            </div>
          </div>

          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={1}
            data-col={0}
            tabIndex={0}
            onClick={() => {
              setEditingStep({
                id: Date.now(),
                step: '',
                type: 'Departure & Stayover',
                priority: 'High',
                status: 'Active'
              });
              setIsAddStepModalOpen(true);
            }}
            className="h-7 px-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-teal-500 focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Checklist Step</span>
          </button>
        </div>

        {/* Checklist Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">#</th>
                <th className="py-2 px-3">Sanitation Inspection Step</th>
                <th className="py-2 px-3">Inspection Type</th>
                <th className="py-2 px-3 text-center">Severity Priority</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hkSettings.checklistItems.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                  <td className="py-2 px-3 font-semibold text-slate-800">{item.step}</td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {item.type}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.priority === 'Critical'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.status}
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
                          setEditingStep({ ...item });
                          setIsAddStepModalOpen(true);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Step"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="CONTENT_FORM"
                        data-row={2 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleDeleteStep(item.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete Step"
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
            label="Mandatory Housekeeping Supervisor Inspection"
            description="Room remains in 'Inspected Pending' state until supervisor signs off on mobile tablet"
            checked={hkSettings.mandatorySupervisorInspection}
            onChange={(val) => updateField('mandatorySupervisorInspection', val)}
            navGroup="CONTENT_FORM"
            row={12}
            col={0}
          />

          <LuxuryToggle
            label="Require Finished Room Photo Verification"
            description="Attendants must upload 2 wide-angle photos of made bed and clean bath before submitting"
            checked={hkSettings.requireRoomPhotoUpload}
            onChange={(val) => updateField('requireRoomPhotoUpload', val)}
            navGroup="CONTENT_FORM"
            row={12}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2: Shift Allocation
   * ========================================================================= */
  const renderShiftAllocationTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Users className="w-4 h-4 text-teal-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Shift Timers & Attendant Workload Allocation</h3>
            <p className="text-[10px] text-slate-400">Configure operational shift schedules and automated dirty room distribution</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Max Daily Rooms per Attendant</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={hkSettings.maxRoomsPerAttendant}
              onChange={(val) => updateField('maxRoomsPerAttendant', Number(val))}
              options={ROOMS_PER_ATTENDANT_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Auto-Distribute Dirty Rooms Across Active Shift Roster"
            description="Balances workload evenly among clocked-in attendants when guest checkouts occur"
            checked={hkSettings.autoDistributeDirtyRooms}
            onChange={(val) => updateField('autoDistributeDirtyRooms', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={1}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Morning Shift Hours</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={hkSettings.morningShiftHours}
              onChange={(e) => updateField('morningShiftHours', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Evening Shift Hours</label>
            <input
              type="text"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={hkSettings.eveningShiftHours}
              onChange={(e) => updateField('eveningShiftHours', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3: Turnaround Timers
   * ========================================================================= */
  const renderTurnaroundTimersTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Clock className="w-4 h-4 text-teal-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Cleaning Timers & Overdue SLA Escalation</h3>
            <p className="text-[10px] text-slate-400">Standard clean countdown durations per category and supervisor alarm alerts</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Standard Deluxe Room Target Time (Mins)</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={hkSettings.standardRoomCleanMins}
              onChange={(val) => updateField('standardRoomCleanMins', val)}
              options={CLEAN_TIMER_OPTIONS}
              size="sm"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Suite / Villa Target Clean Time (Mins)</label>
            <input
              type="number"
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={1}
              tabIndex={0}
              value={hkSettings.suiteRoomCleanMins}
              onChange={(e) => updateField('suiteRoomCleanMins', e.target.value)}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <LuxuryToggle
            label="Audible Supervisor Alert on Overdue Rooms"
            description="Sounds audio chime on supervisor mobile tablet if room clean time exceeds 35 minutes"
            checked={hkSettings.soundOverdueAlarm}
            onChange={(val) => updateField('soundOverdueAlarm', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Evening Turndown Service Auto-Reminders"
            description="Generates automatic turndown prompt at 06:30 PM for all occupied guest rooms"
            checked={hkSettings.turnDownServiceReminder}
            onChange={(val) => updateField('turnDownServiceReminder', val)}
            navGroup="CONTENT_FORM"
            row={2}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 4: Linen & HK Supplies
   * ========================================================================= */
  const renderLinenSuppliesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Layers className="w-4 h-4 text-teal-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Linen Exchange Frequency & Towel Par Allocation</h3>
            <p className="text-[10px] text-slate-400">Configure eco-friendly linen exchange policies and guest bathroom linen par</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Standard Linen Change Frequency</label>
            <MoliaanSelect
              data-nav-group="CONTENT_FORM"
              data-row={1}
              data-col={0}
              tabIndex={0}
              value={hkSettings.linenChangeFrequency}
              onChange={(val) => updateField('linenChangeFrequency', val)}
              options={LINEN_FREQUENCY_OPTIONS}
              size="sm"
            />
          </div>

          <LuxuryToggle
            label="Auto-Deduct Clean Linen Par from Laundry Store"
            description="Automatically posts internal inventory consumption slip when attendant confirms fresh bed setup"
            checked={hkSettings.autoDeductLinenPar}
            onChange={(val) => updateField('autoDeductLinenPar', val)}
            navGroup="CONTENT_FORM"
            row={1}
            col={1}
          />

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Bath Towels Par per Guest</label>
            <input
              type="number"
              min="1"
              max="6"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={0}
              tabIndex={0}
              value={hkSettings.bathTowelParPerGuest}
              onChange={(e) => updateField('bathTowelParPerGuest', Number(e.target.value))}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Hand Towels Par per Guest</label>
            <input
              type="number"
              min="1"
              max="4"
              data-nav-group="CONTENT_FORM"
              data-row={2}
              data-col={1}
              tabIndex={0}
              value={hkSettings.handTowelParPerGuest}
              onChange={(e) => updateField('handTowelParPerGuest', Number(e.target.value))}
              className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 bg-slate-900/90 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700/60 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4 text-teal-400" />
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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-teal-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Housekeeping Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">Sanitation Checklists, Shift Allocations, Turnaround Timers & Linen Par</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-teal-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-teal-500 focus:outline-none"
            title="Save Housekeeping Configuration (F8)"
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
            onClick={() => setActiveTab('CLEANING_CHECKLIST')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-teal-500 focus:outline-none ${
              activeTab === 'CLEANING_CHECKLIST'
                ? 'bg-teal-50 text-teal-800 border border-teal-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>1. Cleaning Checklist</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('SHIFT_ALLOCATION')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-teal-500 focus:outline-none ${
              activeTab === 'SHIFT_ALLOCATION'
                ? 'bg-teal-50 text-teal-800 border border-teal-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>2. Shift Allocation</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('TURNAROUND_TIMERS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-teal-500 focus:outline-none ${
              activeTab === 'TURNAROUND_TIMERS'
                ? 'bg-teal-50 text-teal-800 border border-teal-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>3. Turnaround Timers</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('LINEN_SUPPLIES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-teal-500 focus:outline-none ${
              activeTab === 'LINEN_SUPPLIES'
                ? 'bg-teal-50 text-teal-800 border border-teal-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>4. Linen & HK Supplies</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Checklist: <strong className="text-teal-700">{hkSettings.checklistItems.length} Steps</strong></span>
          <span>•</span>
          <span>Target: <strong className="text-slate-800">{hkSettings.standardRoomCleanMins} Mins</strong></span>
          <span>•</span>
          <span>Linen: <strong className="text-slate-800">{hkSettings.bathTowelParPerGuest} Towels Par</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'CLEANING_CHECKLIST' && renderChecklistTab()}
        {activeTab === 'SHIFT_ALLOCATION' && renderShiftAllocationTab()}
        {activeTab === 'TURNAROUND_TIMERS' && renderTurnaroundTimersTab()}
        {activeTab === 'LINEN_SUPPLIES' && renderLinenSuppliesTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Inspection: <strong className="text-slate-700">{hkSettings.mandatorySupervisorInspection ? 'Supervisor Sign-off Required' : 'Self Check'}</strong></span>
          <span>•</span>
          <span>Max Rooms: <strong className="text-slate-700">{hkSettings.maxRoomsPerAttendant} Rooms/Day</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="CONTENT_FORM"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-teal-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-teal-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
       * MODAL: ADD / EDIT CHECKLIST STEP
       * ===================================================================== */}
      {isAddStepModalOpen && editingStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-teal-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {hkSettings.checklistItems.some((s) => s.id === editingStep.id) ? 'Edit Checklist Step' : 'Add Checklist Step'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddStepModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStep} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Sanitation Task Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inspect Minibar, Sanitize Door Handle"
                  value={editingStep.step}
                  onChange={(e) => setEditingStep({ ...editingStep, step: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Inspection Type</label>
                  <MoliaanSelect
                    value={editingStep.type}
                    onChange={(val) => setEditingStep({ ...editingStep, type: val })}
                    options={CHECKLIST_TYPE_OPTIONS}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Severity Priority</label>
                  <MoliaanSelect
                    value={editingStep.priority}
                    onChange={(val) => setEditingStep({ ...editingStep, priority: val })}
                    options={CHECKLIST_PRIORITY_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddStepModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                >
                  Save Step
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
