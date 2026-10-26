import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Boxes,
  Package,
  Scale,
  AlertTriangle,
  Truck,
  Tag,
  Plus,
  Trash2,
  Edit3,
  Check,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
  ShieldAlert,
  DollarSign,
  CheckCircle2,
  Building2,
  Sparkles,
  X,
  Search,
  FileText,
  Calculator,
  Sliders,
  Layers,
  Store,
  Clock,
  ArrowUpDown,
  Phone,
  FileCheck
} from 'lucide-react';
import MoliaanSelect from '../../../Common/MoliaanSelect';

/* =========================================================================
 * MOLIAANSELECT DROPDOWN OPTIONS DATA (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const BASE_UNIT_TYPE_OPTIONS = [
  { value: 'Weight', label: 'Weight (Kilograms, Grams, MT)' },
  { value: 'Volume', label: 'Volume (Litres, Millilitres)' },
  { value: 'Count', label: 'Count / Pieces (Discrete Items)' },
  { value: 'Packaging', label: 'Packaging (Cartons, Boxes, Crates)' },
  { value: 'Beverage', label: 'Beverage Containers (Bottles, Cans)' },
  { value: 'Length', label: 'Length & Fabric (Meters, Rolls)' },
];

const PRECISION_OPTIONS = [
  { value: 0, label: '0 Decimals (Whole Units e.g. Packets, Pieces)' },
  { value: 1, label: '1 Decimal Place (0.1 e.g. Bulk Crates)' },
  { value: 2, label: '2 Decimal Places (0.01 Standard Kg / Litre)' },
  { value: 3, label: '3 Decimal Places (0.001 High Precision Spices/Grams)' },
];

const UOM_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active & Permitted for Inward / Recipe' },
  { value: 'Inactive', label: 'Inactive / Deprecated' },
];

const PAR_BUFFER_OPTIONS = [
  { value: '10', label: '10% Par Buffer (Lean Inventory)' },
  { value: '15', label: '15% Par Buffer (Moderate Lean)' },
  { value: '20', label: '20% Par Buffer (Standard Hospitality Buffer)' },
  { value: '25', label: '25% Par Buffer (High-Occupancy Season)' },
  { value: '30', label: '30% Par Buffer (Extended Supplier Lead Time)' },
];

const CRITICAL_THRESHOLD_OPTIONS = [
  { value: '5', label: '5% Extreme Low Stock (Critical Hazard)' },
  { value: '10', label: '10% Critical Red Alert Threshold' },
  { value: '15', label: '15% Elevated Pre-Stock Alert' },
  { value: '20', label: '20% Early Warning Level' },
];

const EXPIRY_ALERT_OPTIONS = [
  { value: '7', label: '7 Days Prior (Perishables / Dairy / Produce)' },
  { value: '15', label: '15 Days Prior (Standard Pantry Shelf Life)' },
  { value: '30', label: '30 Days Prior (Canned / Dry Provisions)' },
  { value: '45', label: '45 Days Prior (Long-life Spices & Frozen)' },
];

const WASTAGE_ROLE_OPTIONS = [
  { value: 'Store Manager / GM', label: 'Store Manager / General Manager' },
  { value: 'Executive Chef', label: 'Executive Chef / Master Chef' },
  { value: 'F&B Manager', label: 'F&B Director / Outlet Manager' },
  { value: 'Accounts Head', label: 'Accounts Head / Financial Controller' },
];

const PAYMENT_TERMS_OPTIONS = [
  { value: 'Cash / COD', label: 'Immediate Cash on Delivery (COD)' },
  { value: 'Net 7 Days', label: 'Net 7 Days (Weekly Settlement)' },
  { value: 'Net 15 Days', label: 'Net 15 Days (Bi-Weekly Settlement)' },
  { value: 'Net 30 Days', label: 'Net 30 Days (Standard Corporate Credit)' },
  { value: 'Net 45 Days', label: 'Net 45 Days (Extended Payment Credit)' },
  { value: 'Net 60 Days', label: 'Net 60 Days (Institutional Terms)' },
];

const VENDOR_CATEGORY_OPTIONS = [
  { value: 'Dairy & Poultry', label: 'Dairy, Eggs & Poultry Farm' },
  { value: 'Vegetables & Fruits', label: 'Fresh Farm Produce & Greens' },
  { value: 'Beverages & Soda', label: 'Beverages, Juices & Soft Drinks' },
  { value: 'Housekeeping Consumables', label: 'Housekeeping Chemicals & Amenities' },
  { value: 'Dry Provisions & Spices', label: 'Dry Store Grains, Oils & Spices' },
  { value: 'Engineering & Maintenance', label: 'Electrical, Plumbing & HVAC Spares' },
  { value: 'Linen & Uniforms', label: 'Bed Linen, Towels & Uniforms' },
];

const VENDOR_RATING_OPTIONS = [
  { value: '5 Star', label: '5 Star (Preferred Tier-1 Partner)' },
  { value: '4 Star', label: '4 Star (Reliable High-Quality)' },
  { value: '3 Star', label: '3 Star (Standard Approved Vendor)' },
  { value: '2 Star', label: '2 Star (Conditional / Monitoring)' },
];

const VENDOR_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active & Approved for PO Placement' },
  { value: 'Under Review', label: 'Under Review / Audit Hold' },
  { value: 'Blacklisted', label: 'Blacklisted / Non-Compliant' },
];

const STORE_DEPARTMENT_OPTIONS = [
  { value: 'Central Dry Store', label: 'Central Dry Store (Main Inward)' },
  { value: 'Cold Storage / Walk-In', label: 'Cold Storage / Walk-In Chiller' },
  { value: 'Bar Storage', label: 'Bar & Liquor Cellar' },
  { value: 'Linen Room', label: 'Linen & Laundry Storage' },
  { value: 'General Store', label: 'General Store & Guest Supplies' },
  { value: 'Maintenance Workshop', label: 'Engineering Workshop & Spares' },
  { value: 'Bakery Store', label: 'Bakery & Confectionery Store' },
  { value: 'Chemical Storage', label: 'Sanitation & Chemical Storage' },
];

const VALUATION_METHOD_OPTIONS = [
  { value: 'FIFO', label: 'FIFO (First-In, First-Out - Standard)' },
  { value: 'Weighted Average', label: 'Weighted Average Cost (WAC - AS-2 Compliant)' },
  { value: 'Standard Cost', label: 'Standard Budgeted Cost' },
  { value: 'LIFO', label: 'LIFO (Last-In, First-Out)' },
];

/* =========================================================================
 * INITIAL FACTORY DEFAULT DATA
 * ========================================================================= */
const DEFAULT_UOM_LIST = [
  { id: 1, name: 'Kilograms', code: 'KG', baseUnit: 'Weight', precision: 2, isDecimalAllowed: true, status: 'Active' },
  { id: 2, name: 'Litres', code: 'LTR', baseUnit: 'Volume', precision: 2, isDecimalAllowed: true, status: 'Active' },
  { id: 3, name: 'Packets', code: 'PKT', baseUnit: 'Count', precision: 0, isDecimalAllowed: false, status: 'Active' },
  { id: 4, name: 'Boxes / Cartons', code: 'BOX', baseUnit: 'Packaging', precision: 0, isDecimalAllowed: false, status: 'Active' },
  { id: 5, name: 'Pieces / Units', code: 'PCS', baseUnit: 'Count', precision: 0, isDecimalAllowed: false, status: 'Active' },
  { id: 6, name: 'Bottles', code: 'BTL', baseUnit: 'Beverage', precision: 0, isDecimalAllowed: false, status: 'Active' }
];

const DEFAULT_PAR_ALERT_SETTINGS = {
  globalParBufferPercent: '20',       // 20% par buffer
  enableAutoLowStockWarning: true,
  enableDailyStockSummaryEmail: true,
  criticalThresholdPercent: '10',     // Red alert at 10%
  autoCreatePurchaseRequisition: false,
  preventIssueOnNegativeStock: true,
  stockExpiryAlertDays: '15',         // Notify 15 days before perishable expiry
  wastageApprovalRole: 'Store Manager / GM'
};

const DEFAULT_VENDOR_CONFIG = {
  defaultPaymentTerms: 'Net 30 Days', // Net 30 days terms
  isGRNMandatory: true,               // GRN mandatory for inward
  requireGSTVerification: true,
  requirePOApprovalForOverAmount: '10000',
  autoEmailPOToVendor: true,
  allowPartialDelivery: true
};

const DEFAULT_VENDOR_REGISTRY = [
  { id: 1, name: 'M/S Fresh Dairy Supplies', category: 'Dairy & Poultry', contact: '+91 9826011223', gstin: '23AABCF1234F1Z1', terms: 'Net 15 Days', rating: '5 Star', status: 'Active' },
  { id: 2, name: 'Chhindwara Agro Farm Direct', category: 'Vegetables & Fruits', contact: '+91 9425099881', gstin: '23BHYPA8872C1Z4', terms: 'Cash / COD', rating: '4 Star', status: 'Active' },
  { id: 3, name: 'Apex Spirits & Beverages Ltd', category: 'Beverages & Soda', contact: '+91 7162 233441', gstin: '23AAACA9921E1Z9', terms: 'Net 30 Days', rating: '5 Star', status: 'Active' },
  { id: 4, name: 'Klinz Hygiene & Chemicals', category: 'Housekeeping Consumables', contact: '+91 9893044112', gstin: '23CCDPK3341P1Z8', terms: 'Net 30 Days', rating: '4 Star', status: 'Active' }
];

const DEFAULT_STOCK_CATEGORIES = [
  { id: 1, name: 'Kitchen Raw Provisions', code: 'CAT-KIT-RAW', storeDepartment: 'Central Dry Store', totalSkus: 84, valuationMethod: 'FIFO', status: 'Active' },
  { id: 2, name: 'Perishables (Dairy & Veg)', code: 'CAT-KIT-PERISH', storeDepartment: 'Cold Storage / Walk-In', totalSkus: 32, valuationMethod: 'FIFO', status: 'Active' },
  { id: 3, name: 'Beverages & Soft Drinks', code: 'CAT-BEV-STORE', storeDepartment: 'Bar Storage', totalSkus: 46, valuationMethod: 'Weighted Average', status: 'Active' },
  { id: 4, name: 'Housekeeping Linens & Laundry', code: 'CAT-HK-LINEN', storeDepartment: 'Linen Room', totalSkus: 28, valuationMethod: 'Standard Cost', status: 'Active' },
  { id: 5, name: 'Guest Room Amenities', code: 'CAT-GUEST-KIT', storeDepartment: 'General Store', totalSkus: 19, valuationMethod: 'Standard Cost', status: 'Active' },
  { id: 6, name: 'Maintenance Engineering Spares', code: 'CAT-MAINT-SPARE', storeDepartment: 'Maintenance Workshop', totalSkus: 52, valuationMethod: 'FIFO', status: 'Active' }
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 ${
        checked ? 'bg-emerald-600' : 'bg-slate-300'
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
 * MAIN COMPONENT: InventorySettingsModule
 * ========================================================================= */
export default function InventorySettingsModule({ notify }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Tab state (UNIT_MEASURES | PAR_ALERTS | VENDORS | STOCK_CATEGORIES)
  const [activeTab, setActiveTab] = useState(() => {
    return location.state?.tab || 'UNIT_MEASURES';
  });

  // Master State Load with localStorage fallback
  const [uomList, setUomList] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.uomList && Array.isArray(parsed.uomList)) return parsed.uomList;
      }
    } catch (e) {
      console.warn('Could not read uomList', e);
    }
    return DEFAULT_UOM_LIST;
  });

  const [parAlertSettings, setParAlertSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.parAlertSettings) return { ...DEFAULT_PAR_ALERT_SETTINGS, ...parsed.parAlertSettings };
      }
    } catch (e) {
      console.warn('Could not read parAlertSettings', e);
    }
    return DEFAULT_PAR_ALERT_SETTINGS;
  });

  const [vendorConfig, setVendorConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.vendorConfig) return { ...DEFAULT_VENDOR_CONFIG, ...parsed.vendorConfig };
      }
    } catch (e) {
      console.warn('Could not read vendorConfig', e);
    }
    return DEFAULT_VENDOR_CONFIG;
  });

  const [vendorRegistry, setVendorRegistry] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.vendorRegistry && Array.isArray(parsed.vendorRegistry)) return parsed.vendorRegistry;
      }
    } catch (e) {
      console.warn('Could not read vendorRegistry', e);
    }
    return DEFAULT_VENDOR_REGISTRY;
  });

  const [stockCategories, setStockCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.stockCategories && Array.isArray(parsed.stockCategories)) return parsed.stockCategories;
      }
    } catch (e) {
      console.warn('Could not read stockCategories', e);
    }
    return DEFAULT_STOCK_CATEGORIES;
  });

  // Search & filter states
  const [vendorSearchQuery, setVendorSearchQuery] = useState('');
  const [vendorFilterCategory, setVendorFilterCategory] = useState('ALL');

  // Interactive Par Calculator Simulator State in Tab 2
  const [simCurrentStock, setSimCurrentStock] = useState('18');
  const [simBasePar, setSimBasePar] = useState('50');

  // Modals state
  const [isAddUomModalOpen, setIsAddUomModalOpen] = useState(false);
  const [editingUom, setEditingUom] = useState(null);

  const [isAddVendorModalOpen, setIsAddVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);

  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3200);
  }, []);

  // Synchronize master bundle to localStorage
  const persistAll = useCallback((uom, par, vConf, vReg, sCat) => {
    try {
      const bundle = {
        uomList: uom,
        parAlertSettings: par,
        vendorConfig: vConf,
        vendorRegistry: vReg,
        stockCategories: sCat,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem('moliaan_inventory_settings', JSON.stringify(bundle));

      // Also sync to master settings data
      const masterSettings = localStorage.getItem('moliaan_settings_data');
      if (masterSettings) {
        const parsed = JSON.parse(masterSettings);
        if (!parsed.inventorySettings) parsed.inventorySettings = {};
        parsed.inventorySettings.uomList = uom;
        parsed.inventorySettings.parAlertSettings = par;
        parsed.inventorySettings.vendorConfig = vConf;
        parsed.inventorySettings.vendorRegistry = vReg;
        parsed.inventorySettings.stockCategories = sCat;
        localStorage.setItem('moliaan_settings_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Error saving inventory settings', e);
    }
  }, []);

  const handleSaveAll = useCallback(() => {
    persistAll(uomList, parAlertSettings, vendorConfig, vendorRegistry, stockCategories);
    showToast('✓ Inventory Suite configurations successfully saved & synchronized!');
    if (notify) {
      notify('Inventory & Store settings updated', 'success');
    }
  }, [uomList, parAlertSettings, vendorConfig, vendorRegistry, stockCategories, persistAll, notify, showToast]);

  // Reset to Factory Defaults
  const handleResetDefaults = () => {
    setUomList(DEFAULT_UOM_LIST);
    setParAlertSettings(DEFAULT_PAR_ALERT_SETTINGS);
    setVendorConfig(DEFAULT_VENDOR_CONFIG);
    setVendorRegistry(DEFAULT_VENDOR_REGISTRY);
    setStockCategories(DEFAULT_STOCK_CATEGORIES);
    persistAll(DEFAULT_UOM_LIST, DEFAULT_PAR_ALERT_SETTINGS, DEFAULT_VENDOR_CONFIG, DEFAULT_VENDOR_REGISTRY, DEFAULT_STOCK_CATEGORIES);
    showToast('Reverted Inventory Settings to factory defaults.');
  };

  /* =========================================================================
   * 2D SPATIAL KEYBOARD ENGINE: Arrow navigation, F8 save, Esc back
   * ========================================================================= */
  useEffect(() => {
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
        if (isAddUomModalOpen || isAddVendorModalOpen || isAddCategoryModalOpen) {
          setIsAddUomModalOpen(false);
          setEditingUom(null);
          setIsAddVendorModalOpen(false);
          setEditingVendor(null);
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

      const tabs = ['UNIT_MEASURES', 'PAR_ALERTS', 'VENDORS', 'STOCK_CATEGORIES'];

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

      // Do not intercept arrow navigation if modal is open
      if (isAddUomModalOpen || isAddVendorModalOpen || isAddCategoryModalOpen) {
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
    isAddUomModalOpen,
    isAddVendorModalOpen,
    isAddCategoryModalOpen,
    handleSaveAll,
    navigate
  ]);

  /* =========================================================================
   * CRUD HANDLERS: UOM
   * ========================================================================= */
  const handleOpenAddUom = () => {
    setEditingUom({
      id: Date.now(),
      name: '',
      code: '',
      baseUnit: 'Weight',
      precision: 2,
      isDecimalAllowed: true,
      status: 'Active'
    });
    setIsAddUomModalOpen(true);
  };

  const handleEditUom = (uom) => {
    setEditingUom({ ...uom });
    setIsAddUomModalOpen(true);
  };

  const handleSaveUom = (e) => {
    e.preventDefault();
    if (!editingUom || !editingUom.name.trim() || !editingUom.code.trim()) return;

    let updated;
    const exists = uomList.some((u) => u.id === editingUom.id);
    if (exists) {
      updated = uomList.map((u) => (u.id === editingUom.id ? editingUom : u));
    } else {
      updated = [...uomList, editingUom];
    }
    setUomList(updated);
    setIsAddUomModalOpen(false);
    setEditingUom(null);
    showToast(`Unit of measure "${editingUom.name}" (${editingUom.code}) saved!`);
  };

  const handleDeleteUom = (id) => {
    const target = uomList.find((u) => u.id === id);
    if (!target) return;
    if (window.confirm(`Delete unit of measure "${target.name}"?`)) {
      const updated = uomList.filter((u) => u.id !== id);
      setUomList(updated);
      showToast(`UOM "${target.name}" removed.`);
    }
  };

  const handleToggleUomStatus = (id) => {
    const updated = uomList.map((u) => (u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u));
    setUomList(updated);
    const target = uomList.find((u) => u.id === id);
    showToast(`UOM "${target?.name}" status updated.`);
  };

  /* =========================================================================
   * CRUD HANDLERS: Vendors
   * ========================================================================= */
  const handleOpenAddVendor = () => {
    setEditingVendor({
      id: Date.now(),
      name: '',
      category: 'Dairy & Poultry',
      contact: '+91 ',
      gstin: '23',
      terms: 'Net 30 Days',
      rating: '5 Star',
      status: 'Active'
    });
    setIsAddVendorModalOpen(true);
  };

  const handleEditVendor = (vendor) => {
    setEditingVendor({ ...vendor });
    setIsAddVendorModalOpen(true);
  };

  const handleSaveVendor = (e) => {
    e.preventDefault();
    if (!editingVendor || !editingVendor.name.trim()) return;

    let updated;
    const exists = vendorRegistry.some((v) => v.id === editingVendor.id);
    if (exists) {
      updated = vendorRegistry.map((v) => (v.id === editingVendor.id ? editingVendor : v));
    } else {
      updated = [...vendorRegistry, editingVendor];
    }
    setVendorRegistry(updated);
    setIsAddVendorModalOpen(false);
    setEditingVendor(null);
    showToast(`Supplier "${editingVendor.name}" saved!`);
  };

  const handleDeleteVendor = (id) => {
    const target = vendorRegistry.find((v) => v.id === id);
    if (!target) return;
    if (window.confirm(`Delete vendor "${target.name}"?`)) {
      const updated = vendorRegistry.filter((v) => v.id !== id);
      setVendorRegistry(updated);
      showToast(`Supplier "${target.name}" deleted.`);
    }
  };

  /* =========================================================================
   * CRUD HANDLERS: Stock Categories
   * ========================================================================= */
  const handleOpenAddCategory = () => {
    setEditingCategory({
      id: Date.now(),
      name: '',
      code: `CAT-${stockCategories.length + 1}`,
      storeDepartment: 'Central Dry Store',
      totalSkus: 0,
      valuationMethod: 'FIFO',
      status: 'Active'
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
    const exists = stockCategories.some((c) => c.id === editingCategory.id);
    if (exists) {
      updated = stockCategories.map((c) => (c.id === editingCategory.id ? editingCategory : c));
    } else {
      updated = [...stockCategories, editingCategory];
    }
    setStockCategories(updated);
    setIsAddCategoryModalOpen(false);
    setEditingCategory(null);
    showToast(`Stock Category "${editingCategory.name}" saved!`);
  };

  const handleDeleteCategory = (id) => {
    const target = stockCategories.find((c) => c.id === id);
    if (!target) return;
    if (window.confirm(`Delete store category "${target.name}"?`)) {
      const updated = stockCategories.filter((c) => c.id !== id);
      setStockCategories(updated);
      showToast(`Stock category "${target.name}" deleted.`);
    }
  };

  /* =========================================================================
   * SIMULATOR CALCULATIONS: Tab 2 Par Reorder Calculator
   * ========================================================================= */
  const simCalculation = useMemo(() => {
    const curStock = Math.max(0, parseFloat(simCurrentStock) || 0);
    const basePar = Math.max(1, parseFloat(simBasePar) || 1);
    const bufferPercent = parseFloat(parAlertSettings.globalParBufferPercent) || 20;
    const criticalThreshold = parseFloat(parAlertSettings.criticalThresholdPercent) || 10;

    // Safety Target Par = Base Par + (Base Par * Buffer / 100)
    const targetSafetyStock = basePar * (1 + bufferPercent / 100);

    // Reorder Deficit
    const deficitQty = Math.max(0, targetSafetyStock - curStock);

    // Stock Level Percentage against target
    const stockPercent = (curStock / targetSafetyStock) * 100;

    // Status classification
    let healthStatus = 'Optimal Stock';
    let statusColor = 'emerald';
    if (stockPercent <= criticalThreshold) {
      healthStatus = 'CRITICAL RED ALERT';
      statusColor = 'rose';
    } else if (stockPercent <= 35) {
      healthStatus = 'LOW STOCK WARNING';
      statusColor = 'amber';
    }

    return {
      curStock,
      basePar,
      bufferPercent,
      targetSafetyStock,
      deficitQty,
      stockPercent,
      healthStatus,
      statusColor
    };
  }, [simCurrentStock, simBasePar, parAlertSettings]);

  // Filtered vendors in Tab 3
  const filteredVendors = useMemo(() => {
    return vendorRegistry.filter((v) => {
      const matchCat = vendorFilterCategory === 'ALL' || v.category === vendorFilterCategory;
      const matchSearch = v.name.toLowerCase().includes(vendorSearchQuery.toLowerCase()) ||
                          v.gstin.toLowerCase().includes(vendorSearchQuery.toLowerCase()) ||
                          v.contact.includes(vendorSearchQuery);
      return matchCat && matchSearch;
    });
  }, [vendorRegistry, vendorFilterCategory, vendorSearchQuery]);

  const vendorCategoryFilterOptions = useMemo(() => {
    return [
      { value: 'ALL', label: 'All Vendor Categories' },
      ...VENDOR_CATEGORY_OPTIONS
    ];
  }, []);

  /* =========================================================================
   * TAB 1 RENDER: Unit Measures (UOM)
   * ========================================================================= */
  const renderUnitMeasuresTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Standard Inventory Units of Measure (UOM)</h3>
              <p className="text-[10px] text-slate-400">Configure measurement dimensions, recipe fractional precision & packaging codes</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {uomList.length} Active UOM Codes
            </span>
            <button
              type="button"
              data-nav-group="UNIT_MEASURES"
              data-row={1}
              data-col={0}
              tabIndex={0}
              onClick={handleOpenAddUom}
              className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Unit of Measure</span>
            </button>
          </div>
        </div>

        {/* UOM Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">UOM Code</th>
                <th className="py-2 px-3">Unit Name</th>
                <th className="py-2 px-3">Base Dimension</th>
                <th className="py-2 px-3 text-center">Decimal Precision</th>
                <th className="py-2 px-3 text-center">Decimals Allowed</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {uomList.map((uom, idx) => (
                <tr key={uom.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-mono font-bold text-slate-900">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                      {uom.code}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-semibold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-slate-400" />
                      <span>{uom.name}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                      {uom.baseUnit}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-slate-700">
                    {uom.precision} Decimals
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        uom.isDecimalAllowed
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {uom.isDecimalAllowed ? 'Fractional (0.00)' : 'Integer Only'}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <button
                      type="button"
                      data-nav-group="UNIT_MEASURES"
                      data-row={2 + idx}
                      data-col={0}
                      tabIndex={0}
                      onClick={() => handleToggleUomStatus(uom.id)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                        uom.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                      title="Toggle active status"
                    >
                      {uom.status}
                    </button>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="UNIT_MEASURES"
                        data-row={2 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleEditUom(uom)}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit UOM"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="UNIT_MEASURES"
                        data-row={2 + idx}
                        data-col={2}
                        tabIndex={0}
                        onClick={() => handleDeleteUom(uom.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete UOM"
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

        {/* Informational Guidance */}
        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 leading-relaxed">
            <strong>ERP Recipe Batching Note:</strong> Items set to <span className="font-mono font-bold text-slate-700">Fractional</span> (e.g. Kilograms or Litres) support sub-unit consumption (e.g. 0.250 Kg basmati rice per biryani portion). Items flagged as <span className="font-mono font-bold text-slate-700">Integer Only</span> (Packets, Boxes, Bottles) cannot be split into fractional quantities during store requisition issue.
          </p>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 2 RENDER: Par Levels & Stock Alerts
   * ========================================================================= */
  const renderParAlertsTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-1">
      {/* Left Column: Form Policies */}
      <div className="lg:col-span-7 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Par Level Thresholds & Safety Buffer Rules</h3>
              <p className="text-[10px] text-slate-400">Configure minimum holding buffers, critical reorder points and perishable expiry alerts</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Global Par Buffer */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Global Par Safety Stock Buffer (%)</span>
                <span className="text-[10px] text-slate-400 block">Standard safety stock multiplier maintained above baseline daily consumption</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="PAR_ALERTS"
                  data-row={1}
                  data-col={0}
                  tabIndex={0}
                  value={parAlertSettings.globalParBufferPercent}
                  onChange={(val) => setParAlertSettings({ ...parAlertSettings, globalParBufferPercent: val })}
                  options={PAR_BUFFER_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Critical Red Alert Threshold */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Critical Red Alert Stock Threshold (%)</span>
                <span className="text-[10px] text-slate-400 block">Triggers emergency purchase requisition and sounds alert on store dashboard</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="PAR_ALERTS"
                  data-row={2}
                  data-col={0}
                  tabIndex={0}
                  value={parAlertSettings.criticalThresholdPercent}
                  onChange={(val) => setParAlertSettings({ ...parAlertSettings, criticalThresholdPercent: val })}
                  options={CRITICAL_THRESHOLD_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Perishable Expiry Alert Days */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Stock Expiry Notification Window</span>
                <span className="text-[10px] text-slate-400 block">Flags batches nearing expiry in dairy, produce, poultry and walk-in chiller</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="PAR_ALERTS"
                  data-row={3}
                  data-col={0}
                  tabIndex={0}
                  value={parAlertSettings.stockExpiryAlertDays}
                  onChange={(val) => setParAlertSettings({ ...parAlertSettings, stockExpiryAlertDays: val })}
                  options={EXPIRY_ALERT_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Wastage Approval Role */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
              <div className="pr-3">
                <span className="text-xs font-bold text-slate-800 block">Wastage & Spoilage Write-Off Authority</span>
                <span className="text-[10px] text-slate-400 block">Minimum managerial role required to approve inventory shrinkage adjustments</span>
              </div>
              <div className="w-56">
                <MoliaanSelect
                  data-nav-group="PAR_ALERTS"
                  data-row={4}
                  data-col={0}
                  tabIndex={0}
                  value={parAlertSettings.wastageApprovalRole}
                  onChange={(val) => setParAlertSettings({ ...parAlertSettings, wastageApprovalRole: val })}
                  options={WASTAGE_ROLE_OPTIONS}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Operational Guardrails (LuxuryToggles) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3 space-y-2">
          <h4 className="text-xs font-bold text-slate-800 mb-1">Operational Guardrails & Stock Automation</h4>
          <LuxuryToggle
            label="Automated Low-Stock POS & Store Alerts"
            description="Flashes real-time badge on chef KDS & storekeeper console when stock breaches par level"
            checked={parAlertSettings.enableAutoLowStockWarning}
            onChange={(val) => setParAlertSettings({ ...parAlertSettings, enableAutoLowStockWarning: val })}
            navGroup="PAR_ALERTS"
            row={5}
            col={0}
          />
          <LuxuryToggle
            label="Strict Negative Stock Issue Block"
            description="Prevents storekeeper from posting material issue slips if computerized inventory balance is zero"
            checked={parAlertSettings.preventIssueOnNegativeStock}
            onChange={(val) => setParAlertSettings({ ...parAlertSettings, preventIssueOnNegativeStock: val })}
            navGroup="PAR_ALERTS"
            row={6}
            col={0}
          />
          <LuxuryToggle
            label="Daily Night-Audit Stock Consumption Summary"
            description="Dispatches automated store consumption variance report to General Manager every night at 11:30 PM"
            checked={parAlertSettings.enableDailyStockSummaryEmail}
            onChange={(val) => setParAlertSettings({ ...parAlertSettings, enableDailyStockSummaryEmail: val })}
            navGroup="PAR_ALERTS"
            row={7}
            col={0}
          />
          <LuxuryToggle
            label="Auto-Create Purchase Requisitions for Critical SKUs"
            description="Automatically drafts unapproved purchase order requisition whenever critical red alert is reached"
            checked={parAlertSettings.autoCreatePurchaseRequisition}
            onChange={(val) => setParAlertSettings({ ...parAlertSettings, autoCreatePurchaseRequisition: val })}
            navGroup="PAR_ALERTS"
            row={8}
            col={0}
          />
        </div>
      </div>

      {/* Right Column: Live Par Safety Buffer Simulator */}
      <div className="lg:col-span-5 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
            <Calculator className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Par Safety Buffer & Reorder Simulator</h3>
              <p className="text-[10px] text-slate-400">Test safety stock algorithms & auto-reorder thresholds</p>
            </div>
          </div>

          <div className="space-y-2 mb-3">
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Base Par Level (Minimum Operational Requirement)</label>
              <input
                type="number"
                data-nav-group="PAR_ALERTS"
                data-row={9}
                data-col={0}
                tabIndex={0}
                value={simBasePar}
                onChange={(e) => setSimBasePar(e.target.value)}
                className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Simulated Current Physical Stock On Hand</label>
              <input
                type="number"
                data-nav-group="PAR_ALERTS"
                data-row={9}
                data-col={1}
                tabIndex={0}
                value={simCurrentStock}
                onChange={(e) => setSimCurrentStock(e.target.value)}
                className="w-full h-8 px-2 font-mono text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Health Gauge & Metrics */}
          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3 space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-slate-500">Par Health Assessment:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                  simCalculation.statusColor === 'rose'
                    ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                    : simCalculation.statusColor === 'amber'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}
              >
                {simCalculation.healthStatus}
              </span>
            </div>

            <div className="space-y-1 text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Base Required Par:</span>
                <span className="font-bold text-slate-800">{simCalculation.basePar} Units</span>
              </div>
              <div className="flex justify-between">
                <span>Configured Safety Buffer ({simCalculation.bufferPercent}%):</span>
                <span className="font-bold text-slate-800">+{(simCalculation.basePar * (simCalculation.bufferPercent / 100)).toFixed(1)} Units</span>
              </div>
              <div className="flex justify-between text-blue-700 font-bold">
                <span>Target Safety Par (Buffer Included):</span>
                <span>{simCalculation.targetSafetyStock.toFixed(1)} Units</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200">
                <span>Physical Stock In Store:</span>
                <span className="font-bold text-slate-900">{simCalculation.curStock} Units</span>
              </div>
              <div className="flex justify-between">
                <span>Stock Fulfillment Ratio:</span>
                <span className="font-bold">{simCalculation.stockPercent.toFixed(1)}%</span>
              </div>
            </div>

            {/* Suggested Reorder CTA */}
            <div className="pt-2 border-t border-slate-300 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">Suggested Purchase Inward:</span>
                <strong className="text-xs text-slate-900">{simCalculation.deficitQty > 0 ? `${simCalculation.deficitQty.toFixed(1)} Units to Order` : 'No Order Needed'}</strong>
              </div>
              <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-200/70 text-slate-700">
                {simCalculation.deficitQty > 0 ? 'PO Required' : 'Stocked'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* =========================================================================
   * TAB 3 RENDER: Suppliers & Vendors
   * ========================================================================= */
  const renderSuppliersVendorsTab = () => (
    <div className="space-y-3 p-1">
      {/* Upper Grid: Procurement Policies */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100">
          <Truck className="w-4 h-4 text-blue-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Procurement & Vendor Payment Policies</h3>
            <p className="text-[10px] text-slate-400">Configure GRN mandatory matching, credit payment terms and purchase authorization rules</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <div className="pr-3">
              <span className="text-xs font-bold text-slate-800 block">Default Vendor Payment Credit Terms</span>
              <span className="text-[10px] text-slate-400 block">Standard contractual payment window for registered suppliers</span>
            </div>
            <div className="w-48">
              <MoliaanSelect
                data-nav-group="VENDORS"
                data-row={1}
                data-col={0}
                tabIndex={0}
                value={vendorConfig.defaultPaymentTerms}
                onChange={(val) => setVendorConfig({ ...vendorConfig, defaultPaymentTerms: val })}
                options={PAYMENT_TERMS_OPTIONS}
                size="sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <div className="pr-3">
              <span className="text-xs font-bold text-slate-800 block">Mandatory Dual PO Approval Over (₹)</span>
              <span className="text-[10px] text-slate-400 block">Requires GM countersignature if PO amount exceeds threshold</span>
            </div>
            <div className="w-32">
              <input
                type="number"
                data-nav-group="VENDORS"
                data-row={1}
                data-col={1}
                tabIndex={0}
                value={vendorConfig.requirePOApprovalForOverAmount}
                onChange={(e) => setVendorConfig({ ...vendorConfig, requirePOApprovalForOverAmount: e.target.value })}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <LuxuryToggle
            label="Mandatory Goods Received Note (GRN) for All Inward"
            description="Strict 3-way matching: Vendor Invoice cannot be posted to Accounts without physical store GRN"
            checked={vendorConfig.isGRNMandatory}
            onChange={(val) => setVendorConfig({ ...vendorConfig, isGRNMandatory: val })}
            navGroup="VENDORS"
            row={2}
            col={0}
          />

          <LuxuryToggle
            label="Mandatory Active GSTIN & Tax Verification"
            description="Enforces strict 15-digit GSTIN verification before releasing approved purchase orders"
            checked={vendorConfig.requireGSTVerification}
            onChange={(val) => setVendorConfig({ ...vendorConfig, requireGSTVerification: val })}
            navGroup="VENDORS"
            row={2}
            col={1}
          />

          <LuxuryToggle
            label="Auto-Email Approved Purchase Orders to Vendor"
            description="Automatically emails official signed PDF purchase order to vendor contact on GM authorization"
            checked={vendorConfig.autoEmailPOToVendor}
            onChange={(val) => setVendorConfig({ ...vendorConfig, autoEmailPOToVendor: val })}
            navGroup="VENDORS"
            row={3}
            col={0}
          />

          <LuxuryToggle
            label="Permit Partial Consignment Inward Delivery"
            description="Allows storekeeper to accept partial shipments with automated back-order tracking"
            checked={vendorConfig.allowPartialDelivery}
            onChange={(val) => setVendorConfig({ ...vendorConfig, allowPartialDelivery: val })}
            navGroup="VENDORS"
            row={3}
            col={1}
          />
        </div>
      </div>

      {/* Lower Grid: Vendor Registry Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-2 mb-2 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">Approved Hotel Supplier & Vendor Registry</h3>
              <p className="text-[10px] text-slate-400">Direct directory of contracted suppliers, credit terms & GSTIN records</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-40">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input
                type="text"
                data-nav-group="VENDORS"
                data-row={4}
                data-col={0}
                tabIndex={0}
                placeholder="Search vendor / GSTIN..."
                value={vendorSearchQuery}
                onChange={(e) => setVendorSearchQuery(e.target.value)}
                className="w-full h-7 pl-6 pr-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="w-48">
              <MoliaanSelect
                data-nav-group="VENDORS"
                data-row={4}
                data-col={1}
                tabIndex={0}
                value={vendorFilterCategory}
                onChange={(val) => setVendorFilterCategory(val)}
                options={vendorCategoryFilterOptions}
                size="sm"
              />
            </div>

            <button
              type="button"
              data-nav-group="VENDORS"
              data-row={4}
              data-col={2}
              tabIndex={0}
              onClick={handleOpenAddVendor}
              className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Supplier</span>
            </button>
          </div>
        </div>

        {/* Vendors Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Supplier Name</th>
                <th className="py-2 px-3">Supply Category</th>
                <th className="py-2 px-3">Contact & Phone</th>
                <th className="py-2 px-3">GSTIN Registration</th>
                <th className="py-2 px-3">Payment Terms</th>
                <th className="py-2 px-3 text-center">Rating</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVendors.map((vendor, idx) => (
                <tr key={vendor.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-slate-400" />
                      <span>{vendor.name}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {vendor.category}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono text-slate-600 text-[11px]">
                    <div className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{vendor.contact}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px]">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-bold">
                      {vendor.gstin}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-slate-700">
                      {vendor.terms}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      ★ {vendor.rating}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        vendor.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {vendor.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="VENDORS"
                        data-row={5 + idx}
                        data-col={0}
                        tabIndex={0}
                        onClick={() => handleEditVendor(vendor)}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Supplier"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="VENDORS"
                        data-row={5 + idx}
                        data-col={1}
                        tabIndex={0}
                        onClick={() => handleDeleteVendor(vendor.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        title="Delete Supplier"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredVendors.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-400 text-xs">
                    No suppliers match the current search filter.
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
   * TAB 4 RENDER: Stock Categories
   * ========================================================================= */
  const renderStockCategoriesTab = () => (
    <div className="space-y-3 p-1">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-purple-600" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">6 Store Departments & Stock Categories</h3>
              <p className="text-[10px] text-slate-400">Map internal store locations, SKU counts & AS-2 inventory valuation methods</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              {stockCategories.reduce((acc, c) => acc + (c.totalSkus || 0), 0)} Total Tracked SKUs
            </span>
            <button
              type="button"
              data-nav-group="STOCK_CATEGORIES"
              data-row={1}
              data-col={0}
              tabIndex={0}
              onClick={handleOpenAddCategory}
              className="h-7 px-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Stock Category</span>
            </button>
          </div>
        </div>

        {/* Stock Categories Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200/80">
              <tr>
                <th className="py-2 px-3">Category Name</th>
                <th className="py-2 px-3">Department Code</th>
                <th className="py-2 px-3">Physical Store Department</th>
                <th className="py-2 px-3 text-center">Tracked SKUs</th>
                <th className="py-2 px-3">Cost Valuation Method</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockCategories.map((cat, idx) => (
                <tr key={cat.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2 px-3 font-bold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-purple-600" />
                      <span>{cat.name}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 font-mono text-slate-600 text-[11px]">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold border border-slate-200">
                      {cat.code}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-semibold text-slate-700">
                    <span className="bg-amber-50 px-2 py-0.5 rounded border border-amber-200/70 text-amber-900 text-[11px]">
                      {cat.storeDepartment}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center font-mono">
                    <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                      {cat.totalSkus} SKUs
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {cat.valuationMethod}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        cat.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {cat.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        data-nav-group="STOCK_CATEGORIES"
                        data-row={2 + idx}
                        data-col={0}
                        tabIndex={0}
                        onClick={() => handleEditCategory(cat)}
                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        title="Edit Category"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-nav-group="STOCK_CATEGORIES"
                        data-row={2 + idx}
                        data-col={1}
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

        {/* Audit Compliance Notice */}
        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2">
          <FileCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 leading-relaxed">
            <strong>Ind AS 2 Valuation Compliance:</strong> Perishable foodstuffs (Dairy, Veg, Poultry) are strictly maintained under <span className="font-mono font-bold text-slate-700">FIFO</span> to prevent stale stock carrying costs. Dry provisions and beverage cellar spirits follow <span className="font-mono font-bold text-slate-700">Weighted Average Cost (WAC)</span> for balanced month-end hotel food cost accounting.
          </p>
        </div>
      </div>
    </div>
  );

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
            className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            title="Return to Master Settings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
              <Boxes className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-slate-900 leading-tight">Inventory Settings Suite</h2>
              <p className="text-[10px] text-slate-400 leading-tight">Units of Measure, Par Alerts, Supplier Procurement & Stock Departments</p>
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
            className="h-8 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
            className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            title="Save Inventory Configuration (F8)"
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
            onClick={() => setActiveTab('UNIT_MEASURES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
              activeTab === 'UNIT_MEASURES'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>1. Unit Measures</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={1}
            tabIndex={0}
            onClick={() => setActiveTab('PAR_ALERTS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
              activeTab === 'PAR_ALERTS'
                ? 'bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>2. Par Levels & Stock Alerts</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={2}
            tabIndex={0}
            onClick={() => setActiveTab('VENDORS')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
              activeTab === 'VENDORS'
                ? 'bg-blue-50 text-blue-800 border border-blue-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>3. Suppliers & Vendors</span>
          </button>

          <button
            type="button"
            data-nav-group="TABS"
            data-row={0}
            data-col={3}
            tabIndex={0}
            onClick={() => setActiveTab('STOCK_CATEGORIES')}
            className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
              activeTab === 'STOCK_CATEGORIES'
                ? 'bg-purple-50 text-purple-800 border border-purple-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>4. Stock Categories</span>
          </button>
        </div>

        {/* Status Pill */}
        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-500 pr-2">
          <span>UOMs: <strong className="text-slate-800">{uomList.length}</strong></span>
          <span>•</span>
          <span>Buffer: <strong className="text-emerald-700">{parAlertSettings.globalParBufferPercent}%</strong></span>
          <span>•</span>
          <span>Suppliers: <strong className="text-slate-800">{vendorRegistry.length} Active</strong></span>
        </div>
      </div>

      {/* 3. SCROLLABLE TAB WORKSPACE (Zero Viewport Vertical Page Scroll) */}
      <div className="flex-1 min-h-0 bg-transparent overflow-y-auto pr-0.5">
        {activeTab === 'UNIT_MEASURES' && renderUnitMeasuresTab()}
        {activeTab === 'PAR_ALERTS' && renderParAlertsTab()}
        {activeTab === 'VENDORS' && renderSuppliersVendorsTab()}
        {activeTab === 'STOCK_CATEGORIES' && renderStockCategoriesTab()}
      </div>

      {/* 4. PINNED FOOTER ACTION STRIP */}
      <div className="h-11 shrink-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-4 flex items-center justify-between mt-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
          <span>Par Buffer: <strong className="text-slate-700">{parAlertSettings.globalParBufferPercent}% Safety Buffer</strong></span>
          <span>•</span>
          <span>GRN Policy: <strong className="text-slate-700">{vendorConfig.isGRNMandatory ? 'Mandatory GRN' : 'Optional'}</strong></span>
          <span>•</span>
          <span>Departments: <strong className="text-slate-700">{stockCategories.length} Mapped</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-group="FOOTER_ACTIONS"
            data-row={0}
            data-col={0}
            tabIndex={0}
            onClick={() => navigate('/settings')}
            className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold text-xs cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
            className="h-7 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
       * MODAL 1: ADD / EDIT UOM
       * ===================================================================== */}
      {isAddUomModalOpen && editingUom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {uomList.some((u) => u.id === editingUom.id) ? 'Edit Unit of Measure' : 'Add Unit of Measure'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUomModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUom} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Unit Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kilograms, Litres, Pieces"
                  value={editingUom.name}
                  onChange={(e) => setEditingUom({ ...editingUom, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">UOM Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KG, LTR, PCS"
                    value={editingUom.code}
                    onChange={(e) => setEditingUom({ ...editingUom, code: e.target.value.toUpperCase() })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Base Dimension</label>
                  <MoliaanSelect
                    value={editingUom.baseUnit}
                    onChange={(val) => setEditingUom({ ...editingUom, baseUnit: val })}
                    options={BASE_UNIT_TYPE_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Decimal Precision</label>
                  <MoliaanSelect
                    value={editingUom.precision}
                    onChange={(val) => setEditingUom({ ...editingUom, precision: Number(val) })}
                    options={PRECISION_OPTIONS}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Status</label>
                  <MoliaanSelect
                    value={editingUom.status}
                    onChange={(val) => setEditingUom({ ...editingUom, status: val })}
                    options={UOM_STATUS_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div className="pt-1">
                <LuxuryToggle
                  label="Permit Fractional Quantities"
                  description="Allows chefs and storekeepers to issue fractional amounts (e.g. 0.50 Kg)"
                  checked={editingUom.isDecimalAllowed}
                  onChange={(val) => setEditingUom({ ...editingUom, isDecimalAllowed: val })}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddUomModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Save UOM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 2: ADD / EDIT VENDOR
       * ===================================================================== */}
      {isAddVendorModalOpen && editingVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {vendorRegistry.some((v) => v.id === editingVendor.id) ? 'Edit Supplier Details' : 'Add New Hotel Supplier'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddVendorModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVendor} className="space-y-2.5">
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Company / Supplier Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. M/S Fresh Dairy Supplies"
                  value={editingVendor.name}
                  onChange={(e) => setEditingVendor({ ...editingVendor, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Category</label>
                  <MoliaanSelect
                    value={editingVendor.category}
                    onChange={(val) => setEditingVendor({ ...editingVendor, category: val })}
                    options={VENDOR_CATEGORY_OPTIONS}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 9826011223"
                    value={editingVendor.contact}
                    onChange={(e) => setEditingVendor({ ...editingVendor, contact: e.target.value })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">GSTIN (15 Digits)</label>
                <input
                  type="text"
                  required
                  placeholder="23AABCF1234F1Z1"
                  value={editingVendor.gstin}
                  onChange={(e) => setEditingVendor({ ...editingVendor, gstin: e.target.value.toUpperCase() })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Payment Credit Terms</label>
                  <MoliaanSelect
                    value={editingVendor.terms}
                    onChange={(val) => setEditingVendor({ ...editingVendor, terms: val })}
                    options={PAYMENT_TERMS_OPTIONS}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Quality Rating</label>
                  <MoliaanSelect
                    value={editingVendor.rating}
                    onChange={(val) => setEditingVendor({ ...editingVendor, rating: val })}
                    options={VENDOR_RATING_OPTIONS}
                    size="sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Vendor Status</label>
                <MoliaanSelect
                  value={editingVendor.status}
                  onChange={(val) => setEditingVendor({ ...editingVendor, status: val })}
                  options={VENDOR_STATUS_OPTIONS}
                  size="sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddVendorModalOpen(false)}
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 3: ADD / EDIT STOCK CATEGORY
       * ===================================================================== */}
      {isAddCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {stockCategories.some((c) => c.id === editingCategory.id) ? 'Edit Store Category' : 'Add Store Category'}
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
                  placeholder="e.g. Kitchen Raw Provisions, Linens"
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Department Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CAT-KIT-RAW"
                    value={editingCategory.code}
                    onChange={(e) => setEditingCategory({ ...editingCategory, code: e.target.value.toUpperCase() })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Initial SKUs Count</label>
                  <input
                    type="number"
                    min="0"
                    value={editingCategory.totalSkus}
                    onChange={(e) => setEditingCategory({ ...editingCategory, totalSkus: Number(e.target.value) })}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Physical Store Department</label>
                <MoliaanSelect
                  value={editingCategory.storeDepartment}
                  onChange={(val) => setEditingCategory({ ...editingCategory, storeDepartment: val })}
                  options={STORE_DEPARTMENT_OPTIONS}
                  size="sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Cost Valuation Method (Ind AS 2)</label>
                <MoliaanSelect
                  value={editingCategory.valuationMethod}
                  onChange={(val) => setEditingCategory({ ...editingCategory, valuationMethod: val })}
                  options={VALUATION_METHOD_OPTIONS}
                  size="sm"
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
    </div>
  );
}
