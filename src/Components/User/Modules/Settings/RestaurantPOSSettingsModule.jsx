import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Utensils,
  UtensilsCrossed,
  LayoutGrid,
  ChefHat,
  Monitor,
  BookOpen,
  Layers,
  Percent,
  Calculator,
  Plus,
  Trash2,
  Edit3,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  Armchair,
  QrCode,
  Volume2,
  VolumeX,
  Printer,
  Clock,
  ArrowUpDown,
  AlertCircle,
  X,
  Search,
  Coffee,
  Sparkles,
  Receipt,
  BadgePercent,
  Camera,
  ExternalLink,
  Copy,
  BedDouble
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';
import SmartMenuOCRModal from '../../../Common/SmartMenuOCRModal';
import RoomServiceQRPanel from './RoomServiceQRPanel';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const SECTION_FLOOR_OPTIONS = [
  { value: 'Ground Floor', label: 'Ground Floor (Level 0)' },
  { value: '1st Floor', label: '1st Floor (Level 1)' },
  { value: '2nd Floor', label: '2nd Floor (Level 2)' },
  { value: 'Roof Top', label: 'Roof Top / Sky Lounge' },
  { value: 'Poolside Patio', label: 'Poolside Patio' },
  { value: 'Garden Courtyard', label: 'Garden Courtyard' },
  { value: 'Basement', label: 'Lower Ground / Cellar' },
];

const SECTION_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active & Open for Dining' },
  { value: 'Inactive', label: 'Inactive / Private Booking Only' },
];

const TABLE_SEAT_OPTIONS = [
  { value: 2, label: '2 Seats (Intimate / Couple)' },
  { value: 4, label: '4 Seats (Standard Family)' },
  { value: 6, label: '6 Seats (Medium Group)' },
  { value: 8, label: '8 Seats (Large Group)' },
  { value: 10, label: '10 Seats (Banquet Table)' },
  { value: 12, label: '12+ Seats (VIP Boardroom Table)' },
];

const TABLE_STATUS_OPTIONS = [
  { value: 'Available', label: 'Available (Vacant & Clean)' },
  { value: 'Occupied', label: 'Occupied (Dining in progress)' },
  { value: 'Reserved', label: 'Reserved (Guaranteed Booking)' },
  { value: 'Maintenance', label: 'Maintenance / Out of Order' },
];

const KDS_PREP_TIME_OPTIONS = [
  { value: '5 Mins', label: '5 Mins (Fast Beverage / Cold Items)' },
  { value: '8 Mins', label: '8 Mins (Express Starters & Bakery)' },
  { value: '12 Mins', label: '12 Mins (Tandoor & Fresh Breads)' },
  { value: '15 Mins', label: '15 Mins (Standard Kitchen Orders)' },
  { value: '18 Mins', label: '18 Mins (Main Course & Gourmet Curries)' },
  { value: '25 Mins', label: '25 Mins (Slow-Cooked Specials & Roasts)' },
  { value: '30 Mins', label: '30 Mins (Banquet Platter Order)' },
];

const KDS_STATUS_OPTIONS = [
  { value: 'Online', label: 'Online & Actively Receiving KOTs' },
  { value: 'Offline', label: 'Offline / Standby Display' },
  { value: 'Maintenance', label: 'Station Maintenance / Cleaning' },
];

const FOOD_GST_OPTIONS = [
  { value: '0', label: '0% GST (Tax Exempt / Non-AC Small Outlet)' },
  { value: '5', label: '5% F&B GST (Standard Restaurant - No ITC)' },
  { value: '12', label: '12% F&B GST (Composite Accommodation Dining)' },
  { value: '18', label: '18% GST (Air Conditioned Banquet & Event Catering)' },
];

const LIQUOR_TAX_OPTIONS = [
  { value: '0', label: '0% (Exempt / Dry Hotel Property)' },
  { value: '18', label: '18% VAT / State Excise on Alcoholic Beverages' },
  { value: '20', label: '20% State Excise Luxury Tariff' },
  { value: '22', label: '22% Peak Hospitality Liquor Surcharge' },
];

const SERVICE_CHARGE_OPTIONS = [
  { value: '0', label: '0% (Disabled / No Service Charge)' },
  { value: '5', label: '5% Standard Discretionary Service Charge' },
  { value: '7', label: '7% Hospitality Operational Charge' },
  { value: '10', label: '10% Luxury Dining Service Charge' },
];

const DELAY_ALERT_OPTIONS = [
  { value: '10 Mins', label: '10 Mins (Fast Express Kitchen Threshold)' },
  { value: '15 Mins', label: '15 Mins (Standard Kitchen Threshold)' },
  { value: '20 Mins', label: '20 Mins (Relaxed Fine Dining Threshold)' },
  { value: '25 Mins', label: '25 Mins (Heavy Banquet Order Threshold)' },
];

const SIMULATOR_ORDER_TYPES = [
  { value: 'Dine-In', label: 'Dine-In Restaurant (Service Charge Applies)' },
  { value: 'Takeaway', label: 'Takeaway / Parcel (Packaging Charge Applies)' },
  { value: 'Room Service', label: 'Room Service / IRD (Delivery Charge Applies)' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_SECTIONS = [
  { id: 1, name: 'Main Dining Hall', code: 'MAIN', capacityTables: 14, floor: 'Ground Floor', status: 'Active' },
  { id: 2, name: 'Open Terrace Garden', code: 'TERR', capacityTables: 8, floor: 'Roof Top', status: 'Active' },
  { id: 3, name: 'Executive AC Lounge', code: 'AC-VIP', capacityTables: 6, floor: '1st Floor', status: 'Active' },
  { id: 4, name: 'Poolside Cabana', code: 'POOL', capacityTables: 4, floor: 'Ground Floor', status: 'Active' }
];

const DEFAULT_TABLES = [
  { id: 101, tableNumber: 'T-01', section: 'Main Dining Hall', seats: 4, qrEnabled: true, status: 'Occupied' },
  { id: 102, tableNumber: 'T-02', section: 'Main Dining Hall', seats: 2, qrEnabled: true, status: 'Available' },
  { id: 103, tableNumber: 'T-03', section: 'Main Dining Hall', seats: 6, qrEnabled: true, status: 'Available' },
  { id: 201, tableNumber: 'TR-01', section: 'Open Terrace Garden', seats: 4, qrEnabled: true, status: 'Available' },
  { id: 301, tableNumber: 'VIP-01', section: 'Executive AC Lounge', seats: 8, qrEnabled: false, status: 'Reserved' }
];

const DEFAULT_KDS_STATIONS = [
  { id: 1, name: 'Main Hot Kitchen', code: 'KDS-01', targetPrepTime: '18 Mins', printerIP: '192.168.1.180', assignedCategories: 'Main Course, Tandoor, Curries', soundAlert: true, status: 'Online' },
  { id: 2, name: 'Tandoor & Starters Station', code: 'KDS-02', targetPrepTime: '12 Mins', printerIP: '192.168.1.181', assignedCategories: 'Appetizers, Breads, Kebabs', soundAlert: true, status: 'Online' },
  { id: 3, name: 'Bakery & Mocktail Bar', code: 'KDS-03', targetPrepTime: '8 Mins', printerIP: '192.168.1.182', assignedCategories: 'Beverages, Desserts, Shakes', soundAlert: false, status: 'Online' }
];

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Soups & Salads', code: 'CAT-SOUPS', itemCount: 12, station: 'Main Hot Kitchen', displayOrder: 1, isAvailable: true },
  { id: 2, name: 'Starters & Tandoor', code: 'CAT-START', itemCount: 24, station: 'Tandoor & Starters Station', displayOrder: 2, isAvailable: true },
  { id: 3, name: 'Main Course (Indian)', code: 'CAT-MAIN', itemCount: 38, station: 'Main Hot Kitchen', displayOrder: 3, isAvailable: true },
  { id: 4, name: 'Breads & Rotis', code: 'CAT-BREAD', itemCount: 14, station: 'Tandoor & Starters Station', displayOrder: 4, isAvailable: true },
  { id: 5, name: 'Chinese & Continental', code: 'CAT-CONT', itemCount: 18, station: 'Main Hot Kitchen', displayOrder: 5, isAvailable: true },
  { id: 6, name: 'Beverages & Mocktails', code: 'CAT-BEV', itemCount: 22, station: 'Bakery & Mocktail Bar', displayOrder: 6, isAvailable: true },
  { id: 7, name: 'Desserts & Sweets', code: 'CAT-DESS', itemCount: 16, station: 'Bakery & Mocktail Bar', displayOrder: 7, isAvailable: true },
  { id: 8, name: 'Breakfast Specials', code: 'CAT-BF', itemCount: 15, station: 'Main Hot Kitchen', displayOrder: 8, isAvailable: true }
];

const DEFAULT_TAX_CHARGES = {
  foodGSTRate: '5',          // 5% F&B GST (Standard non-ITC)
  liquorTaxRate: '18',       // 18% VAT/GST on Liquor if applicable
  serviceChargePercent: '5', // 5% Service Charge
  enableServiceCharge: true,
  isServiceChargeTaxable: true,
  deliveryChargeAmount: '40',
  packagingChargeAmount: '20',
  autoApplyDiscountThreshold: '2000',
  autoDiscountPercent: '10',
  enableAutoDiscount: false
};

const DEFAULT_KITCHEN_SETTINGS = {
  autoRouteKOT: true,
  delayedKOTAlertTime: '15 Mins',
  swipeToComplete: true,
  consolidateSimilarItems: true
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
        checked ? 'bg-blue-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: RestaurantPOSSettingsModule
 * ========================================================================= */
export default function RestaurantPOSSettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Tab state (TABLE_SECTIONS | KDS_STATIONS | MENU_CATEGORIES | TAX_CHARGES | ROOM_QR | AGGREGATORS)
  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'TABLE_SECTIONS';
  });

  const [aggregatorSettings, setAggregatorSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('moliaan_pos_aggregator_settings') || 'null');
      if (saved && typeof saved === 'object') return saved;
    } catch (e) {}
    return {
      fssaiNumber: '',
      zomato: { enabled: true, restaurantId: '', commissionPercent: '22', autoAcceptKot: false },
      swiggy: { enabled: true, restaurantId: '', commissionPercent: '22', autoAcceptKot: false }
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_pos_aggregator_settings', JSON.stringify(aggregatorSettings));
    } catch (e) {}
  }, [aggregatorSettings]);

  // Master State Load with localStorage fallback
  const [sections, setSections] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.sections && Array.isArray(parsed.sections)) return parsed.sections;
      }
    } catch (e) {
      console.warn('Could not read sections', e);
    }
    return DEFAULT_SECTIONS;
  });

  const [tablesList, setTablesList] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.tablesList && Array.isArray(parsed.tablesList)) return parsed.tablesList;
      }
    } catch (e) {
      console.warn('Could not read tablesList', e);
    }
    return DEFAULT_TABLES;
  });

  const [kdsStations, setKdsStations] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.kdsStations && Array.isArray(parsed.kdsStations)) return parsed.kdsStations;
      }
    } catch (e) {
      console.warn('Could not read kdsStations', e);
    }
    return DEFAULT_KDS_STATIONS;
  });

  const [categoriesList, setCategoriesList] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.categoriesList && Array.isArray(parsed.categoriesList)) return parsed.categoriesList;
      }
    } catch (e) {
      console.warn('Could not read categoriesList', e);
    }
    return DEFAULT_CATEGORIES;
  });

  const [taxCharges, setTaxCharges] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.taxCharges) return { ...DEFAULT_TAX_CHARGES, ...parsed.taxCharges };
      }
    } catch (e) {
      console.warn('Could not read taxCharges', e);
    }
    return DEFAULT_TAX_CHARGES;
  });

  const [kitchenSettings, setKitchenSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.kitchenSettings) return { ...DEFAULT_KITCHEN_SETTINGS, ...parsed.kitchenSettings };
      }
    } catch (e) {
      console.warn('Could not read kitchenSettings', e);
    }
    return DEFAULT_KITCHEN_SETTINGS;
  });

  // Table filter & search state
  const [tableFilterSection, setTableFilterSection] = useState('ALL');
  const [tableSearchQuery, setTableSearchQuery] = useState('');

  // Bill Simulator state in Tab 4
  const [simFoodAmount, setSimFoodAmount] = useState('1200');
  const [simLiquorAmount, setSimLiquorAmount] = useState('800');
  const [simOrderType, setSimOrderType] = useState('Dine-In');

  // Modals state
  const [isAddSectionModalOpen, setIsAddSectionModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);

  const [isAddTableModalOpen, setIsAddTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);

  const [isAddStationModalOpen, setIsAddStationModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState(null);

  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const handleCommitOcrItems = (importedItems) => {
    setCategoriesList((prevCats) => {
      let updatedCats = [...prevCats];
      importedItems.forEach((item) => {
        const existingIdx = updatedCats.findIndex(
          (c) => c.name.toLowerCase() === item.category.toLowerCase()
        );
        if (existingIdx !== -1) {
          updatedCats[existingIdx] = {
            ...updatedCats[existingIdx],
            itemCount: updatedCats[existingIdx].itemCount + 1,
            isAvailable: true
          };
        } else {
          const newCat = {
            id: Date.now() + Math.random(),
            name: item.category,
            code: `CAT-${item.category.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, '')}`,
            itemCount: 1,
            station: item.station || 'Main Hot Kitchen',
            displayOrder: updatedCats.length + 1,
            isAvailable: true
          };
          updatedCats.push(newCat);
        }
      });
      persistAll(sections, tablesList, kdsStations, updatedCats, taxCharges, kitchenSettings);
      return updatedCats;
    });

    try {
      const existing = JSON.parse(localStorage.getItem('moliaan_pos_menu_items') || '[]');
      localStorage.setItem('moliaan_pos_menu_items', JSON.stringify([...existing, ...importedItems]));
    } catch (e) {
      console.error(e);
    }

    showToast(`✓ Successfully imported ${importedItems.length} menu items from scanned menu via AI OCR!`);
  };

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3200);
  }, []);

  // Synchronize master bundle to localStorage
  const persistAll = useCallback((sec, tbl, kds, cat, tax, kset) => {
    try {
      const bundle = {
        sections: sec,
        tablesList: tbl,
        kdsStations: kds,
        categoriesList: cat,
        taxCharges: tax,
        kitchenSettings: kset,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('moliaan_pos_settings', JSON.stringify(bundle));

      // Also sync to master settings data
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.restaurantPOS) parsed.restaurantPOS = {};
        parsed.restaurantPOS.sections = sec;
        parsed.restaurantPOS.tablesList = tbl;
        parsed.restaurantPOS.kdsStations = kds;
        parsed.restaurantPOS.categoriesList = cat;
        parsed.restaurantPOS.taxCharges = tax;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving POS settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(sections, tablesList, kdsStations, categoriesList, taxCharges, kitchenSettings);
    showToast('✓ Restaurant & POS Suite configurations successfully saved & synced!');
    if (notify) {
      notify('Restaurant & POS settings synchronized', 'success');
    }
  }, [sections, tablesList, kdsStations, categoriesList, taxCharges, kitchenSettings, persistAll, notify, showToast]);

  // Reset to Factory Defaults
  const handleResetDefaults = () => {
    setSections(DEFAULT_SECTIONS);
    setTablesList(DEFAULT_TABLES);
    setKdsStations(DEFAULT_KDS_STATIONS);
    setCategoriesList(DEFAULT_CATEGORIES);
    setTaxCharges(DEFAULT_TAX_CHARGES);
    setKitchenSettings(DEFAULT_KITCHEN_SETTINGS);
    persistAll(DEFAULT_SECTIONS, DEFAULT_TABLES, DEFAULT_KDS_STATIONS, DEFAULT_CATEGORIES, DEFAULT_TAX_CHARGES, DEFAULT_KITCHEN_SETTINGS);
    showToast('Reverted Restaurant & POS Settings to factory defaults.');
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
      // 1. Esc: Navigate back to /settings if no modal is open
      if (e.key === 'Escape') {
        if (isAddSectionModalOpen || isAddTableModalOpen || isAddStationModalOpen || isAddCategoryModalOpen) {
          setIsAddSectionModalOpen(false);
          setEditingSection(null);
          setIsAddTableModalOpen(false);
          setEditingTable(null);
          setIsAddStationModalOpen(false);
          setEditingStation(null);
          setIsAddCategoryModalOpen(false);
          setEditingCategory(null);
          return;
        }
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

      const tabs = ['TABLE_SECTIONS', 'KDS_STATIONS', 'MENU_CATEGORIES', 'TAX_CHARGES', 'ROOM_QR'];

      // 4. Alt + 1/2/3/4/5: Jump to tab
      if (e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) {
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

      // Do not intercept arrow navigation if modal is open
      if (isAddSectionModalOpen || isAddTableModalOpen || isAddStationModalOpen || isAddCategoryModalOpen) {
        return;
      }

      const active = document.activeElement;
      const isInputText = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') && active.type !== 'checkbox';

      // 6. Space: Toggle custom switch if focused on button with role="switch"
      if (e.key === ' ' && active?.getAttribute('role') === 'switch') {
        e.preventDefault();
        active.click();
        return;
      }

      // 7. Arrow Key Navigation in 2D Spatial Grid
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        // Allow text cursor navigation inside inputs on pure ArrowLeft / ArrowRight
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

          // Attempt exact match
          let nextEl = document.querySelector(`[data-nav-group="${navGroup}"][data-row="${targetRow}"][data-col="${targetCol}"]`);

          // Fallback nearest col in the target row
          if (!nextEl && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            const sameRowEls = document.querySelectorAll(`[data-nav-group="${navGroup}"][data-row="${targetRow}"]`);
            if (sameRowEls.length > 0) {
              nextEl = sameRowEls[0];
            }
          }

          if (nextEl) {
            nextEl.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    isAddSectionModalOpen,
    isAddTableModalOpen,
    isAddStationModalOpen,
    isAddCategoryModalOpen,
    handleSaveAll,
    navigate
  ]);

  /* =========================================================================
   * CRUD HANDLERS: Sections
   * ========================================================================= */
  const handleOpenAddSection = () => {
    setEditingSection({
      id: Date.now(),
      name: '',
      code: '',
      capacityTables: 6,
      floor: 'Ground Floor',
      status: 'Active'
    });
    setIsAddSectionModalOpen(true);
  };

  const handleEditSection = (section) => {
    setEditingSection({ ...section });
    setIsAddSectionModalOpen(true);
  };

  const handleSaveSection = (e) => {
    e.preventDefault();
    if (!editingSection || !editingSection.name.trim()) return;

    let updated;
    const exists = sections.some((s) => s.id === editingSection.id);
    if (exists) {
      updated = sections.map((s) => (s.id === editingSection.id ? editingSection : s));
    } else {
      updated = [...sections, editingSection];
    }
    setSections(updated);
    setIsAddSectionModalOpen(false);
    setEditingSection(null);
    showToast(`Dining section "${editingSection.name}" saved!`);
  };

  const handleDeleteSection = (id) => {
    const target = sections.find((s) => s.id === id);
    if (!target) return;
    if (window.confirm(`Delete dining section "${target.name}"? Tables assigned to it will remain.`)) {
      const updated = sections.filter((s) => s.id !== id);
      setSections(updated);
      showToast(`Section "${target.name}" deleted.`);
    }
  };

  /* =========================================================================
   * CRUD HANDLERS: Tables
   * ========================================================================= */
  const handleOpenAddTable = () => {
    const defaultSec = sections.length > 0 ? sections[0].name : 'Main Dining Hall';
    setEditingTable({
      id: Date.now(),
      tableNumber: `T-${tablesList.length + 1 < 10 ? '0' : ''}${tablesList.length + 1}`,
      section: defaultSec,
      seats: 4,
      qrEnabled: true,
      status: 'Available'
    });
    setIsAddTableModalOpen(true);
  };

  const handleEditTable = (table) => {
    setEditingTable({ ...table });
    setIsAddTableModalOpen(true);
  };

  const handleSaveTable = (e) => {
    e.preventDefault();
    if (!editingTable || !editingTable.tableNumber.trim()) return;

    let updated;
    const exists = tablesList.some((t) => t.id === editingTable.id);
    if (exists) {
      updated = tablesList.map((t) => (t.id === editingTable.id ? editingTable : t));
    } else {
      updated = [...tablesList, editingTable];
    }
    setTablesList(updated);
    setIsAddTableModalOpen(false);
    setEditingTable(null);
    showToast(`Table "${editingTable.tableNumber}" saved!`);
  };

  const handleDeleteTable = (id) => {
    const target = tablesList.find((t) => t.id === id);
    if (!target) return;
    if (window.confirm(`Delete table "${target.tableNumber}"?`)) {
      const updated = tablesList.filter((t) => t.id !== id);
      setTablesList(updated);
      showToast(`Table "${target.tableNumber}" deleted.`);
    }
  };

  const handleToggleQR = (id) => {
    const updated = tablesList.map((t) => (t.id === id ? { ...t, qrEnabled: !t.qrEnabled } : t));
    setTablesList(updated);
    const tbl = tablesList.find((t) => t.id === id);
    showToast(`QR Digital Menu ${tbl?.qrEnabled ? 'Disabled' : 'Enabled'} for ${tbl?.tableNumber}`);
  };

  /* =========================================================================
   * CRUD HANDLERS: KDS Stations
   * ========================================================================= */
  const handleOpenAddStation = () => {
    setEditingStation({
      id: Date.now(),
      name: '',
      code: `KDS-0${kdsStations.length + 1}`,
      targetPrepTime: '15 Mins',
      printerIP: '192.168.1.185',
      assignedCategories: 'Main Course, Starters',
      soundAlert: true,
      status: 'Online'
    });
    setIsAddStationModalOpen(true);
  };

  const handleEditStation = (stn) => {
    setEditingStation({ ...stn });
    setIsAddStationModalOpen(true);
  };

  const handleSaveStation = (e) => {
    e.preventDefault();
    if (!editingStation || !editingStation.name.trim()) return;

    let updated;
    const exists = kdsStations.some((k) => k.id === editingStation.id);
    if (exists) {
      updated = kdsStations.map((k) => (k.id === editingStation.id ? editingStation : k));
    } else {
      updated = [...kdsStations, editingStation];
    }
    setKdsStations(updated);
    setIsAddStationModalOpen(false);
    setEditingStation(null);
    showToast(`KDS Station "${editingStation.name}" saved!`);
  };

  const handleDeleteStation = (id) => {
    const target = kdsStations.find((k) => k.id === id);
    if (!target) return;
    if (window.confirm(`Delete KDS Kitchen Station "${target.name}"?`)) {
      const updated = kdsStations.filter((k) => k.id !== id);
      setKdsStations(updated);
      showToast(`KDS Station "${target.name}" deleted.`);
    }
  };

  const handleToggleStationSound = (id) => {
    const updated = kdsStations.map((k) => (k.id === id ? { ...k, soundAlert: !k.soundAlert } : k));
    setKdsStations(updated);
    const target = kdsStations.find((k) => k.id === id);
    showToast(`Sound Alert ${target?.soundAlert ? 'Muted' : 'Activated'} for ${target?.name}`);
  };

  const handleTestChime = (stationName) => {
    showToast(`🔔 Audio Chime & Printer Test Signal sent to "${stationName}"!`);
  };

  /* =========================================================================
   * CRUD HANDLERS: Menu Categories
   * ========================================================================= */
  const handleOpenAddCategory = () => {
    const defaultStation = kdsStations.length > 0 ? kdsStations[0].name : 'Main Hot Kitchen';
    setEditingCategory({
      id: Date.now(),
      name: '',
      code: `CAT-${categoriesList.length + 1}`,
      itemCount: 0,
      station: defaultStation,
      displayOrder: categoriesList.length + 1,
      isAvailable: true
    });
    setIsAddCategoryModalOpen(true);
  };

  const handleEditCategory = (cat) => {
    setEditingCategory({ ...cat });
    setIsAddCategoryModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;

    let updated;
    const exists = categoriesList.some((c) => c.id === editingCategory.id);
    if (exists) {
      updated = categoriesList.map((c) => (c.id === editingCategory.id ? editingCategory : c));
    } else {
      updated = [...categoriesList, editingCategory];
    }
    setCategoriesList(updated);
    setIsAddCategoryModalOpen(false);
    setEditingCategory(null);
    showToast(`Menu Category "${editingCategory.name}" saved!`);
  };

  const handleDeleteCategory = (id) => {
    const target = categoriesList.find((c) => c.id === id);
    if (!target) return;
    if (window.confirm(`Delete category "${target.name}"?`)) {
      const updated = categoriesList.filter((c) => c.id !== id);
      setCategoriesList(updated);
      showToast(`Category "${target.name}" deleted.`);
    }
  };

  const handleToggleCategoryAvailability = (id) => {
    const updated = categoriesList.map((c) => (c.id === id ? { ...c, isAvailable: !c.isAvailable } : c));
    setCategoriesList(updated);
    const target = categoriesList.find((c) => c.id === id);
    showToast(`Category "${target?.name}" marked as ${target?.isAvailable ? "86'd / Unavailable" : 'Available'}`);
  };

  const handleMoveCategory = (index, direction) => {
    if ((direction === -1 && index === 0) || (direction === 1 && index === categoriesList.length - 1)) {
      return;
    }
    const targetIdx = index + direction;
    const copy = [...categoriesList];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;
    // re-assign display orders
    const reordered = copy.map((item, idx) => ({ ...item, displayOrder: idx + 1 }));
    setCategoriesList(reordered);
    showToast('Display order updated.');
  };

  const handleEnableAllCategories = () => {
    const updated = categoriesList.map((c) => ({ ...c, isAvailable: true }));
    setCategoriesList(updated);
    showToast('All 8 Menu Categories are now Active & In-Stock!');
  };

  /* =========================================================================
   * CALCULATIONS: Live Dining Bill & Tax Simulator in Tab 4
   * ========================================================================= */
  const billCalculation = useMemo(() => {
    const foodVal = Math.max(0, parseFloat(simFoodAmount) || 0);
    const liquorVal = Math.max(0, parseFloat(simLiquorAmount) || 0);

    // 1. Service charge (Only applies to Dine-In if enabled)
    const scRate = taxCharges.enableServiceCharge ? (parseFloat(taxCharges.serviceChargePercent) || 0) : 0;
    const isDineIn = simOrderType === 'Dine-In';
    const serviceCharge = isDineIn ? (foodVal * scRate) / 100 : 0;

    // 2. Packaging / Delivery charges
    const packagingCharge = simOrderType === 'Takeaway' ? (parseFloat(taxCharges.packagingChargeAmount) || 0) : 0;
    const deliveryCharge = simOrderType === 'Room Service' ? (parseFloat(taxCharges.deliveryChargeAmount) || 0) : 0;

    // 3. Food GST Calculation
    // If CBIC taxable service charge rule applies, GST is calculated on food + service charge
    const taxableFoodBase = foodVal + (taxCharges.isServiceChargeTaxable ? serviceCharge : 0);
    const foodGSTRate = parseFloat(taxCharges.foodGSTRate) || 0;
    const foodGST = (taxableFoodBase * foodGSTRate) / 100;

    // 4. Liquor Tax Calculation
    const liquorTaxRate = parseFloat(taxCharges.liquorTaxRate) || 0;
    const liquorTax = (liquorVal * liquorTaxRate) / 100;

    // 5. Auto Discount Calculation
    const subtotalBeforeTax = foodVal + liquorVal + serviceCharge + packagingCharge + deliveryCharge;
    const threshold = parseFloat(taxCharges.autoApplyDiscountThreshold) || 2000;
    let autoDiscount = 0;
    if (taxCharges.enableAutoDiscount && subtotalBeforeTax >= threshold) {
      const discountPct = parseFloat(taxCharges.autoDiscountPercent) || 10;
      autoDiscount = (foodVal * discountPct) / 100;
    }

    // 6. Net Grand Total
    const netGrandTotal = subtotalBeforeTax + foodGST + liquorTax - autoDiscount;

    return {
      foodVal,
      liquorVal,
      serviceCharge,
      packagingCharge,
      deliveryCharge,
      taxableFoodBase,
      foodGST,
      liquorTax,
      autoDiscount,
      netGrandTotal
    };
  }, [simFoodAmount, simLiquorAmount, simOrderType, taxCharges]);

  // Section options for MoliaanSelect in Tab 1
  const sectionFilterOptions = useMemo(() => {
    return [
      { value: 'ALL', label: 'All Dining Sections' },
      ...sections.map((s) => ({ value: s.name, label: s.name }))
    ];
  }, [sections]);

  const filteredTables = useMemo(() => {
    return tablesList.filter((t) => {
      const matchSection = tableFilterSection === 'ALL' || t.section === tableFilterSection;
      const matchSearch = t.tableNumber.toLowerCase().includes(tableSearchQuery.toLowerCase()) ||
                          t.section.toLowerCase().includes(tableSearchQuery.toLowerCase());
      return matchSection && matchSearch;
    });
  }, [tablesList, tableFilterSection, tableSearchQuery]);

  // Stations for category dropdown
  const kdsStationSelectOptions = useMemo(() => {
    return kdsStations.map((k) => ({ value: k.name, label: `${k.name} (${k.code})` }));
  }, [kdsStations]);

  /* =========================================================================
   * TAB 1 RENDER: Table & Section Layout
   * ========================================================================= */
  const renderTableSectionsTab = () => (
    <div className="space-y-3 p-1">
      {/* Upper Grid: Dining Sections Overview */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-amber-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Dining Sections & Spatial Layout</h3>
              <p className="text-[10px] text-slate-400">Configure restaurant dining zones, capacity and floor plans</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              {sections.length} Active Sections
            </span>
            <button
              type="button"
              data-nav-group="TABLE_SECTIONS"
              data-row={1}
              data-col={0}
              tabIndex={0}
              onClick={handleOpenAddSection}
              className="h-7 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Dining Section</span>
            </button>
          </div>
        </div>

        {/* Sections Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {sections.map((section, idx) => (
            <div
              key={section.id}
              className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 flex flex-col justify-between transition-all"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700">
                    {section.code}
                  </span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                      section.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {section.status}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 leading-tight">{section.name}</h4>
                <div className="text-[10px] text-slate-500 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span>Floor Level:</span>
                    <strong className="text-slate-700">{section.floor}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Table Capacity:</span>
                    <strong className="text-slate-700 font-mono">{section.capacityTables} Tables</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 mt-2 border-t border-slate-200/60">
                <button
                  type="button"
                  data-nav-group="TABLE_SECTIONS"
                  data-row={2 + idx}
                  data-col={0}
                  tabIndex={0}
                  onClick={() => handleEditSection(section)}
                  className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  title="Edit Section"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  data-nav-group="TABLE_SECTIONS"
                  data-row={2 + idx}
                  data-col={1}
                  tabIndex={0}
                  onClick={() => handleDeleteSection(section.id)}
                  className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                  title="Delete Section"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lower Grid: Dining Tables Table & Live Layout */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-2 mb-2 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-2">
            <Armchair className="w-4 h-4 text-blue-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Assigned Dining Tables</h3>
              <p className="text-[10px] text-slate-400">Manage individual guest tables, seating, QR ordering & live status</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative w-36">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input
                type="text"
                data-nav-group="TABLE_SECTIONS"
                data-row={6}
                data-col={0}
                tabIndex={0}
                placeholder="Search table..."
                value={tableSearchQuery}
                onChange={(e) => setTableSearchQuery(e.target.value)}
                className="w-full h-7 pl-6 pr-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Filter by Section (MoliaanSelect) */}
            <div className="w-44">
              <MoliaanSelect
                data-nav-group="TABLE_SECTIONS"
                data-row={6}
                data-col={1}
                tabIndex={0}
                value={tableFilterSection}
                onChange={(val) => setTableFilterSection(val)}
                options={sectionFilterOptions}
                size="sm"
              />
            </div>

            <button
              type="button"
              data-nav-group="TABLE_SECTIONS"
              data-row={6}
              data-col={2}
              tabIndex={0}
              onClick={handleOpenAddTable}
              className="h-7 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Table</span>
            </button>
          </div>
        </div>

        {/* Tables Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Table No.</th>
                <th className="py-2 px-3">Dining Section</th>
                <th className="py-2 px-3 text-center">Seating</th>
                <th className="py-2 px-3 text-center">QR Ordering</th>
                <th className="py-2 px-3 text-center">Live Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTables.map((tbl, idx) => (
                <tr key={tbl.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-mono font-bold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      <span>{tbl.tableNumber}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-700">{tbl.section}</span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                      {tbl.seats} Seats
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <button
                      type="button"
                      data-nav-group="TABLE_SECTIONS"
                      data-row={7 + idx}
                      data-col={0}
                      tabIndex={0}
                      onClick={() => handleToggleQR(tbl.id)}
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                        tbl.qrEnabled
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-400 border-slate-200'
                      }`}
                      title="Click to toggle QR ordering"
                    >
                      <QrCode className="w-3 h-3" />
                      <span>{tbl.qrEnabled ? 'QR Active' : 'Disabled'}</span>
                    </button>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                        tbl.status === 'Available'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : tbl.status === 'Occupied'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : tbl.status === 'Reserved'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {tbl.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="TABLE_SECTIONS"
                        data-row={7 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleEditTable(tbl)}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Table"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="TABLE_SECTIONS"
                        data-row={7 + idx}
                        data-col={2}
                        tabIndex={0}
                        onClick={() => handleDeleteTable(tbl.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete Table"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTables.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400 text-xs">
                    No dining tables match the current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2 RENDER: Kitchen Stations & KDS
   * ========================================================================= */
  const renderKdsStationsTab = () => (
    <div className="space-y-3 p-1">
      {/* Upper: KDS Stations List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Kitchen Display Stations (KDS) & Printers</h3>
              <p className="text-[10px] text-slate-400">Configure station displays, prep thresholds and thermal network printers</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {kdsStations.filter((k) => k.status === 'Online').length} Online / {kdsStations.length} Total
            </span>
            <button
              type="button"
              data-nav-group="KDS_STATIONS"
              data-row={1}
              data-col={0}
              tabIndex={0}
              onClick={handleOpenAddStation}
              className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add KDS Station</span>
            </button>
          </div>
        </div>

        {/* Stations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {kdsStations.map((station, idx) => (
            <div
              key={station.id}
              className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex flex-col justify-between transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Monitor className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-800">{station.name}</span>
                  </div>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                      station.status === 'Online'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {station.status}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                  <span className="bg-slate-200/70 px-1.5 py-0.5 rounded text-slate-700 font-bold">{station.code}</span>
                  <span>•</span>
                  <span>Target: <strong className="text-slate-700">{station.targetPrepTime}</strong></span>
                </div>

                <div className="p-2 bg-white rounded-lg border border-slate-200/60 text-[10px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Assigned Categories:</span>
                    <strong className="text-slate-700 truncate max-w-[140px]">{station.assignedCategories}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Thermal Printer IP:</span>
                    <strong className="text-slate-700 font-mono">{station.printerIP}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-200/60">
                <button
                  type="button"
                  data-nav-group="KDS_STATIONS"
                  data-row={2 + idx}
                  data-col={0}
                  tabIndex={0}
                  onClick={() => handleToggleStationSound(station.id)}
                  className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-md border transition-all ${
                    station.soundAlert
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-400 border-slate-200'
                  }`}
                  title="Toggle new KOT sound alert"
                >
                  {station.soundAlert ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  <span>{station.soundAlert ? 'Sound On' : 'Muted'}</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-nav-group="KDS_STATIONS"
                    data-row={2 + idx}
                    data-col={1}
                    tabIndex={0}
                    onClick={() => handleTestChime(station.name)}
                    className="p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    title="Test Station Audio & Printer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    data-nav-group="KDS_STATIONS"
                    data-row={2 + idx}
                    data-col={2}
                    tabIndex={0}
                    onClick={() => handleEditStation(station)}
                    className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    title="Edit Station"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    data-nav-group="KDS_STATIONS"
                    data-row={2 + idx}
                    data-col={3}
                    tabIndex={0}
                    onClick={() => handleDeleteStation(station.id)}
                    className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                    title="Delete Station"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lower: Advanced Kitchen Workflow Settings */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Clock className="w-4 h-4 text-blue-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Kitchen Operations & KOT Routing Policy</h3>
            <p className="text-[10px] text-slate-400">Automate dish splitting across displays and ticket completion alerts</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <LuxuryToggle
            label="Automated Dish Category Routing"
            description="Splits single dining order into multiple KDS screens based on item categories"
            checked={kitchenSettings.autoRouteKOT}
            onChange={(val) => setKitchenSettings({ ...kitchenSettings, autoRouteKOT: val })}
            navGroup="KDS_STATIONS"
            row={6}
            col={0}
          />
          <LuxuryToggle
            label="Touchscreen Swipe-to-Complete"
            description="Allows line chefs to swipe tickets on tablet screens to mark them ready for service"
            checked={kitchenSettings.swipeToComplete}
            onChange={(val) => setKitchenSettings({ ...kitchenSettings, swipeToComplete: val })}
            navGroup="KDS_STATIONS"
            row={6}
            col={1}
          />

          <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <div className="pr-3">
              <span className="text-xs font-bold text-slate-800 block">Delayed KOT Warning Alert</span>
              <span className="text-[10px] text-slate-400 block">Flashes red alert on chef screen when order crosses threshold</span>
            </div>
            <div className="w-48">
              <MoliaanSelect
                data-nav-group="KDS_STATIONS"
                data-row={7}
                data-col={0}
                tabIndex={0}
                value={kitchenSettings.delayedKOTAlertTime}
                onChange={(val) => setKitchenSettings({ ...kitchenSettings, delayedKOTAlertTime: val })}
                options={DELAY_ALERT_OPTIONS}
                size="sm"
              />
            </div>
          </div>

          <LuxuryToggle
            label="Consolidate Duplicate Items on Ticket"
            description="Sums multiple items (e.g. 2+2 Butter Naan = 4 Naan) on the kitchen printout"
            checked={kitchenSettings.consolidateSimilarItems}
            onChange={(val) => setKitchenSettings({ ...kitchenSettings, consolidateSimilarItems: val })}
            navGroup="KDS_STATIONS"
            row={7}
            col={1}
          />
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3 RENDER: Menu Categories
   * ========================================================================= */
  const renderMenuCategoriesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">8 Active Dining Menu Categories</h3>
              <p className="text-[10px] text-slate-400">Manage category ordering, KDS routing and 86'd stock availability</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
              title="Upload Menu Card Photo to Auto-Generate Digital Menu"
            >
              <Camera className="w-3.5 h-3.5"/>
              <span>Scan & Upload Menu Card</span>
              <span className="bg-purple-800 text-[10px] font-bold px-1.5 py-0.2 rounded">
                AI OCR
              </span>
            </button>
            <button
              type="button"
              data-nav-group="MENU_CATEGORIES"
              data-row={1}
              data-col={0}
              tabIndex={0}
              onClick={handleEnableAllCategories}
              className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Enable All (Stock In)</span>
            </button>
            <button
              type="button"
              data-nav-group="MENU_CATEGORIES"
              data-row={1}
              data-col={1}
              tabIndex={0}
              onClick={handleOpenAddCategory}
              className="h-7 px-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {/* Categories Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3 text-center">Order</th>
                <th className="py-2 px-3">Category Name</th>
                <th className="py-2 px-3">Code</th>
                <th className="py-2 px-3">Assigned Kitchen Station</th>
                <th className="py-2 px-3 text-center">Menu Items</th>
                <th className="py-2 px-3 text-center">Stock Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categoriesList.map((cat, idx) => (
                <tr key={cat.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 text-center font-mono">
                    <div className="flex items-center justify-center gap-1">
                      <span className="font-bold text-slate-700 w-4">{cat.displayOrder}</span>
                      <div className="flex flex-col">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveCategory(idx, -1)}
                          className={`text-[8px] leading-none ${idx === 0 ? 'text-slate-300' : 'text-slate-500 hover:text-blue-600 cursor-pointer'}`}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          disabled={idx === categoriesList.length - 1}
                          onClick={() => handleMoveCategory(idx, 1)}
                          className={`text-[8px] leading-none ${idx === categoriesList.length - 1 ? 'text-slate-300' : 'text-slate-500 hover:text-blue-600 cursor-pointer'}`}
                        >
                          ▼
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-3 font-bold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-purple-600" />
                      <span>{cat.name}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 font-mono text-slate-500 text-[11px]">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">{cat.code}</span>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/80">
                      {cat.station}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                      {cat.itemCount} Items
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <button
                      type="button"
                      data-nav-group="MENU_CATEGORIES"
                      data-row={2 + idx}
                      data-col={0}
                      tabIndex={0}
                      onClick={() => handleToggleCategoryAvailability(cat.id)}
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                        cat.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                      title="Toggle availability (86 item)"
                    >
                      {cat.isAvailable ? '✓ Available' : "86'd / Sold Out"}
                    </button>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="MENU_CATEGORIES"
                        data-row={2 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleEditCategory(cat)}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Category"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="MENU_CATEGORIES"
                        data-row={2 + idx}
                        data-col={2}
                        tabIndex={0}
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete Category"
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
   * TAB 4 RENDER: Taxes & Service Charges
   * ========================================================================= */
  const renderTaxesChargesTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-1">
      {/* Left Column: Tax & Surcharge Policy Form */}
      <div className="lg:col-span-7 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
            <Percent className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Statutory F&B Taxes & Service Charges</h3>
              <p className="text-[10px] text-slate-400">Configure Indian F&B GST slabs, excise VAT and service charges</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Food GST */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Food & Soft Beverage GST Slab</span>
                <span className="text-[10px] text-slate-400 block">Standard 5% non-ITC restaurant tax slab (Section 9(1) CGST)</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="TAX_CHARGES"
                  data-row={1}
                  data-col={0}
                  tabIndex={0}
                  value={taxCharges.foodGSTRate}
                  onChange={(val) => setTaxCharges({ ...taxCharges, foodGSTRate: val })}
                  options={FOOD_GST_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Liquor Tax Rate */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Alcoholic Beverage VAT / State Excise</span>
                <span className="text-[10px] text-slate-400 block">State-mandated liquor tax rate (exempt from regular GST)</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="TAX_CHARGES"
                  data-row={2}
                  data-col={0}
                  tabIndex={0}
                  value={taxCharges.liquorTaxRate}
                  onChange={(val) => setTaxCharges({ ...taxCharges, liquorTaxRate: val })}
                  options={LIQUOR_TAX_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Service Charge Percent */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Hospitality Service Charge Percentage</span>
                <span className="text-[10px] text-slate-400 block">Discretionary gratuity distributed among floor stewards and kitchen</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="TAX_CHARGES"
                  data-row={3}
                  data-col={0}
                  tabIndex={0}
                  value={taxCharges.serviceChargePercent}
                  onChange={(val) => setTaxCharges({ ...taxCharges, serviceChargePercent: val })}
                  options={SERVICE_CHARGE_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Toggles */}
            <LuxuryToggle
              label="Enable Discretionary Service Charge by Default"
              description="Automatically populates service charge on Dine-In checks (guest can request waiver)"
              checked={taxCharges.enableServiceCharge}
              onChange={(val) => setTaxCharges({ ...taxCharges, enableServiceCharge: val })}
              navGroup="TAX_CHARGES"
              row={4}
              col={0}
            />

            <LuxuryToggle
              label="Apply 5% GST on Service Charge Amount"
              description="As per CBIC circular, service charge is treated as part of taxable supply"
              checked={taxCharges.isServiceChargeTaxable}
              onChange={(val) => setTaxCharges({ ...taxCharges, isServiceChargeTaxable: val })}
              navGroup="TAX_CHARGES"
              row={5}
              col={0}
            />
          </div>
        </div>

        {/* Operational Packaging & Delivery Charges */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <h4 className="text-xs font-bold text-slate-800 mb-2">Ancillary Packaging & Delivery Rates</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Takeaway Packaging Fee (₹)</label>
              <input
                type="number"
                data-nav-group="TAX_CHARGES"
                data-row={6}
                data-col={0}
                tabIndex={0}
                value={taxCharges.packagingChargeAmount}
                onChange={(e) => setTaxCharges({ ...taxCharges, packagingChargeAmount: e.target.value })}
                className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Room Service Tray Charge (₹)</label>
              <input
                type="number"
                data-nav-group="TAX_CHARGES"
                data-row={6}
                data-col={1}
                tabIndex={0}
                value={taxCharges.deliveryChargeAmount}
                onChange={(e) => setTaxCharges({ ...taxCharges, deliveryChargeAmount: e.target.value })}
                className="w-full h-8 px-2 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Automated Bill Discounts */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3 space-y-2">
          <LuxuryToggle
            label="Automated Dining High-Value Discount"
            description="Automatically grants celebratory discount when bill total crosses qualifying threshold"
            checked={taxCharges.enableAutoDiscount}
            onChange={(val) => setTaxCharges({ ...taxCharges, enableAutoDiscount: val })}
            navGroup="TAX_CHARGES"
            row={7}
            col={0}
          />
          {taxCharges.enableAutoDiscount && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="text-[10px] text-slate-500 block">Min Threshold (₹):</span>
                <input
                  type="number"
                  data-nav-group="TAX_CHARGES"
                  data-row={8}
                  data-col={0}
                  tabIndex={0}
                  value={taxCharges.autoApplyDiscountThreshold}
                  onChange={(e) => setTaxCharges({ ...taxCharges, autoApplyDiscountThreshold: e.target.value })}
                  className="w-full h-7 px-2 font-mono text-xs rounded border border-slate-200 mt-1"
                />
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-200/60">
                <span className="text-[10px] text-slate-500 block">Discount Rate (%):</span>
                <input
                  type="number"
                  data-nav-group="TAX_CHARGES"
                  data-row={8}
                  data-col={1}
                  tabIndex={0}
                  value={taxCharges.autoDiscountPercent}
                  onChange={(e) => setTaxCharges({ ...taxCharges, autoDiscountPercent: e.target.value })}
                  className="w-full h-7 px-2 font-mono text-xs rounded border border-slate-200 mt-1"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Live Dining Bill & Tax Simulator */}
      <div className="lg:col-span-5 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
            <Calculator className="w-4 h-4 text-blue-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Live Dining Bill & Tax Simulator</h3>
              <p className="text-[10px] text-slate-400">Test actual guest check calculation in real time</p>
            </div>
          </div>

          {/* Simulator Inputs */}
          <div className="space-y-2 mb-3">
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Order Dining Type</label>
              <MoliaanSelect
                data-nav-group="TAX_CHARGES"
                data-row={9}
                data-col={0}
                tabIndex={0}
                value={simOrderType}
                onChange={(val) => setSimOrderType(val)}
                options={SIMULATOR_ORDER_TYPES}
                size="sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Food Amount (₹)</label>
                <input
                  type="number"
                  data-nav-group="TAX_CHARGES"
                  data-row={10}
                  data-col={0}
                  tabIndex={0}
                  value={simFoodAmount}
                  onChange={(e) => setSimFoodAmount(e.target.value)}
                  className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Liquor Amount (₹)</label>
                <input
                  type="number"
                  data-nav-group="TAX_CHARGES"
                  data-row={10}
                  data-col={1}
                  tabIndex={0}
                  value={simLiquorAmount}
                  onChange={(e) => setSimLiquorAmount(e.target.value)}
                  className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Receipt Preview Card */}
          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3 space-y-2 font-mono text-xs">
            <div className="text-center pb-2 border-b border-dashed border-slate-300">
              <span className="font-bold text-slate-800 uppercase block">Grand Moliaan Hotel & Resort</span>
              <span className="text-[10px] text-slate-400">F&B POS Guest Check Estimate</span>
            </div>

            <div className="space-y-1 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Food & Soft Beverages:</span>
                <span className="font-bold text-slate-800">₹{billCalculation.foodVal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Liquor & Cocktails:</span>
                <span className="font-bold text-slate-800">₹{billCalculation.liquorVal.toFixed(2)}</span>
              </div>

              {billCalculation.serviceCharge > 0 && (
                <div className="flex justify-between text-blue-700">
                  <span>Service Charge ({taxCharges.serviceChargePercent}%):</span>
                  <span className="font-bold">₹{billCalculation.serviceCharge.toFixed(2)}</span>
                </div>
              )}

              {billCalculation.packagingCharge > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Takeaway Packaging:</span>
                  <span className="font-bold">₹{billCalculation.packagingCharge.toFixed(2)}</span>
                </div>
              )}

              {billCalculation.deliveryCharge > 0 && (
                <div className="flex justify-between text-purple-700">
                  <span>Room Service Tray:</span>
                  <span className="font-bold">₹{billCalculation.deliveryCharge.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between pt-1 border-t border-slate-200">
                <span>Food GST ({taxCharges.foodGSTRate}%):</span>
                <span className="font-bold text-slate-800">₹{billCalculation.foodGST.toFixed(2)}</span>
              </div>

              {billCalculation.liquorVal > 0 && (
                <div className="flex justify-between">
                  <span>Liquor VAT ({taxCharges.liquorTaxRate}%):</span>
                  <span className="font-bold text-slate-800">₹{billCalculation.liquorTax.toFixed(2)}</span>
                </div>
              )}

              {billCalculation.autoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Auto High-Value Discount:</span>
                  <span>-₹{billCalculation.autoDiscount.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Total Highlight */}
            <div className="pt-2 border-t-2 border-slate-300 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Total Net Payable:</span>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                ₹{billCalculation.netGrandTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 5: ROOM SERVICE QR CODE GENERATOR
   * ========================================================================= */
  const renderRoomQrTab = () => <RoomServiceQRPanel notify={showToast} />;

  /* =========================================================================
   * MAIN LAYOUT RETURN (LOCKED VIEWPORT: Zero Vertical Page Scrolling)
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 text-slate-800">
      {/* Toast Notification Banner */}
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
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Restaurant & POS Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">Dining Hall Tables, Kitchen KDS Stations, Menu Hierarchy & F&B Taxes</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Keyboard Hotkeys Hint Pill */}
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
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={handleResetDefaults}
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
            title="Reset to Factory Defaults (Alt + R)"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <button
            type="button"
            data-nav-group="HEADER_ACTIONS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={handleSaveAll}
            className="h-8 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
            title="Save POS Configuration (F8)"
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
            data-nav-group="TABS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => setActiveTab('TABLE_SECTIONS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
              activeTab === 'TABLE_SECTIONS'
                ? 'bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>1. Table & Section Layout</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('KDS_STATIONS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
              activeTab === 'KDS_STATIONS'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>2. Kitchen Stations & KDS</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('MENU_CATEGORIES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
              activeTab === 'MENU_CATEGORIES'
                ? 'bg-purple-50 text-purple-700 border border-purple-200/80 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>3. Menu Categories</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('TAX_CHARGES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
              activeTab === 'TAX_CHARGES'
                ? 'bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>4. Taxes & Service Charges</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={4}
            tabIndex={0}
            onClick={() => setActiveTab('ROOM_QR')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
              activeTab === 'ROOM_QR'
                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>5. Room Service QR</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={5}
            tabIndex={0}
            onClick={() => setActiveTab('AGGREGATORS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
              activeTab === 'AGGREGATORS'
                ? 'bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>6. Zomato & Swiggy</span>
          </button>
        </div>

        {/* Status Pill */}
        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>Sections: <strong className="text-slate-800">{sections.length}</strong></span>
          <span>•</span>
          <span>Tables: <strong className="text-slate-800">{tablesList.length}</strong></span>
          <span>•</span>
          <span>KDS: <strong className="text-emerald-700">{kdsStations.length} Online</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'TABLE_SECTIONS' && renderTableSectionsTab()}
        {activeTab === 'KDS_STATIONS' && renderKdsStationsTab()}
        {activeTab === 'MENU_CATEGORIES' && renderMenuCategoriesTab()}
        {activeTab === 'TAX_CHARGES' && renderTaxesChargesTab()}
        {activeTab === 'ROOM_QR' && renderRoomQrTab()}
        {activeTab === 'AGGREGATORS' && (
          <div className="space-y-4 pb-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Online Delivery Aggregators (Zomato & Swiggy)</h3>
                  <p className="text-xs text-slate-500">Store your Partner Restaurant IDs, FSSAI license, and commission settings for POS tracking.</p>
                </div>
                <div className="w-64">
                  <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">FSSAI License Number</label>
                  <input
                    type="text"
                    value={aggregatorSettings.fssaiNumber || ''}
                    onChange={(e) => setAggregatorSettings(prev => ({ ...prev, fssaiNumber: e.target.value }))}
                    placeholder="14-digit FSSAI No."
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'zomato', name: 'Zomato Partner', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200', portal: 'https://www.zomato.com/partner-with-us' },
                { key: 'swiggy', name: 'Swiggy Partner', badgeClass: 'bg-orange-50 text-orange-700 border-orange-200', portal: 'https://partner.swiggy.com/' }
              ].map(agg => {
                const cfg = aggregatorSettings[agg.key] || {};
                return (
                  <div key={agg.key} className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${agg.badgeClass}`}>{agg.name}</span>
                      <a href={agg.portal} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-blue-600 hover:underline">
                        Open Partner Portal →
                      </a>
                    </div>
                    <LuxuryToggle
                      label={`Enable ${agg.name}`}
                      description="Show in Restaurant POS Home Delivery channels"
                      checked={!!cfg.enabled}
                      onChange={(val) => setAggregatorSettings(prev => ({ ...prev, [agg.key]: { ...prev[agg.key], enabled: val } }))}
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Restaurant ID</label>
                        <input
                          type="text"
                          value={cfg.restaurantId || ''}
                          onChange={(e) => setAggregatorSettings(prev => ({ ...prev, [agg.key]: { ...prev[agg.key], restaurantId: e.target.value } }))}
                          placeholder={`e.g. ${agg.key === 'zomato' ? 'ZOM-19482' : 'SWG-84920'}`}
                          className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Commission (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={cfg.commissionPercent || ''}
                          onChange={(e) => setAggregatorSettings(prev => ({ ...prev, [agg.key]: { ...prev[agg.key], commissionPercent: e.target.value } }))}
                          className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                      </div>
                    </div>
                    <LuxuryToggle
                      label="Auto-Accept Incoming KOT"
                      description="Automatically send incoming webhook orders to kitchen"
                      checked={!!cfg.autoAcceptKot}
                      onChange={(val) => setAggregatorSettings(prev => ({ ...prev, [agg.key]: { ...prev[agg.key], autoAcceptKot: val } }))}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>F&B GST: <strong className="text-slate-700">{taxCharges.foodGSTRate}% Standard</strong></span>
          <span>•</span>
          <span>Service Charge: <strong className="text-slate-700">{taxCharges.enableServiceCharge ? `${taxCharges.serviceChargePercent}%` : 'Disabled'}</strong></span>
          <span>•</span>
          <span>Categories: <strong className="text-slate-700">{categoriesList.length} Active</strong></span>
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

      {/* =====================================================================
       * MODAL 1: ADD / EDIT DINING SECTION
       * ===================================================================== */}
      {isAddSectionModalOpen && editingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-amber-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {sections.some((s) => s.id === editingSection.id) ? 'Edit Dining Section' : 'Add New Dining Section'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSectionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Section Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Dining Hall, Terrace Garden"
                  value={editingSection.name}
                  onChange={(e) => setEditingSection({ ...editingSection, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Section Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MAIN, TERR"
                    value={editingSection.code}
                    onChange={(e) => setEditingSection({ ...editingSection, code: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Table Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={editingSection.capacityTables}
                    onChange={(e) => setEditingSection({ ...editingSection, capacityTables: Number(e.target.value) })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Floor Level</label>
                <MoliaanSelect
                  value={editingSection.floor}
                  onChange={(val) => setEditingSection({ ...editingSection, floor: val })}
                  options={SECTION_FLOOR_OPTIONS}
                  size="sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Status</label>
                <MoliaanSelect
                  value={editingSection.status}
                  onChange={(val) => setEditingSection({ ...editingSection, status: val })}
                  options={SECTION_STATUS_OPTIONS}
                  size="sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddSectionModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                >
                  Save Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 2: ADD / EDIT DINING TABLE
       * ===================================================================== */}
      {isAddTableModalOpen && editingTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Armchair className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {tablesList.some((t) => t.id === editingTable.id) ? 'Edit Table Configuration' : 'Add New Dining Table'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTableModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTable} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Table Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. T-04, VIP-02"
                    value={editingTable.tableNumber}
                    onChange={(e) => setEditingTable({ ...editingTable, tableNumber: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Seating Capacity</label>
                  <MoliaanSelect
                    value={editingTable.seats}
                    onChange={(val) => setEditingTable({ ...editingTable, seats: Number(val) })}
                    options={TABLE_SEAT_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Assigned Dining Section</label>
                <MoliaanSelect
                  value={editingTable.section}
                  onChange={(val) => setEditingTable({ ...editingTable, section: val })}
                  options={sections.map((s) => ({ value: s.name, label: s.name }))}
                  size="sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Initial Status</label>
                <MoliaanSelect
                  value={editingTable.status}
                  onChange={(val) => setEditingTable({ ...editingTable, status: val })}
                  options={TABLE_STATUS_OPTIONS}
                  size="sm"
                />
              </div>

              <div className="pt-1">
                <LuxuryToggle
                  label="Enable QR Digital Ordering"
                  description="Allows guests to view digital menu and punch order from smartphone"
                  checked={editingTable.qrEnabled}
                  onChange={(val) => setEditingTable({ ...editingTable, qrEnabled: val })}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddTableModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  Save Table
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 3: ADD / EDIT KDS KITCHEN STATION
       * ===================================================================== */}
      {isAddStationModalOpen && editingStation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {kdsStations.some((k) => k.id === editingStation.id) ? 'Edit KDS Station' : 'Add Kitchen KDS Station'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddStationModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStation} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Station Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Hot Kitchen, Tandoor & Starters"
                  value={editingStation.name}
                  onChange={(e) => setEditingStation({ ...editingStation, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Station Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KDS-04"
                    value={editingStation.code}
                    onChange={(e) => setEditingStation({ ...editingStation, code: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Target Prep Time</label>
                  <MoliaanSelect
                    value={editingStation.targetPrepTime}
                    onChange={(val) => setEditingStation({ ...editingStation, targetPrepTime: val })}
                    options={KDS_PREP_TIME_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Thermal Printer IP Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 192.168.1.185"
                  value={editingStation.printerIP}
                  onChange={(e) => setEditingStation({ ...editingStation, printerIP: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Assigned Categories</label>
                <input
                  type="text"
                  placeholder="e.g. Main Course, Tandoor, Curries"
                  value={editingStation.assignedCategories}
                  onChange={(e) => setEditingStation({ ...editingStation, assignedCategories: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Station Status</label>
                <MoliaanSelect
                  value={editingStation.status}
                  onChange={(val) => setEditingStation({ ...editingStation, status: val })}
                  options={KDS_STATUS_OPTIONS}
                  size="sm"
                />
              </div>

              <div className="pt-1">
                <LuxuryToggle
                  label="Audible Beep Chime on New KOT"
                  description="Triggers audio sound when order ticket arrives from waiter POS"
                  checked={editingStation.soundAlert}
                  onChange={(val) => setEditingStation({ ...editingStation, soundAlert: val })}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddStationModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Save Station
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 4: ADD / EDIT MENU CATEGORY
       * ===================================================================== */}
      {isAddCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {categoriesList.some((c) => c.id === editingCategory.id) ? 'Edit Menu Category' : 'Add Menu Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCategoryModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Starters & Tandoor, Chinese Specials"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Category Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CAT-START"
                    value={editingCategory.code}
                    onChange={(e) => setEditingCategory({ ...editingCategory, code: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Item Count</label>
                  <input
                    type="number"
                    min="0"
                    value={editingCategory.itemCount}
                    onChange={(e) => setEditingCategory({ ...editingCategory, itemCount: Number(e.target.value) })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Assigned Kitchen Station</label>
                <MoliaanSelect
                  value={editingCategory.station}
                  onChange={(val) => setEditingCategory({ ...editingCategory, station: val })}
                  options={kdsStationSelectOptions}
                  size="sm"
                />
              </div>

              <div className="pt-1">
                <LuxuryToggle
                  label="Category Available (In-Stock)"
                  description="When turned off, marks all items under this category as 86'd / Sold out"
                  checked={editingCategory.isAvailable}
                  onChange={(val) => setEditingCategory({ ...editingCategory, isAvailable: val })}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddCategoryModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Smart Menu OCR / Photo Upload to Digital Menu Slide-over Modal */}
      <SmartMenuOCRModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onCommit={handleCommitOcrItems}
        availableCategories={categoriesList.map((c) => c.name)}
        availableStations={kdsStations.map((s) => s.name)}
      />
    </div>
  );
}
