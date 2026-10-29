import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Package,
  AlertTriangle,
  XCircle,
  IndianRupee,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Search,
  FilterX,
  Plus,
  Minus,
  Check,
  X,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * AUTHENTIC FOOD & INVENTORY ITEM PHOTOS
 * ========================================================================= */
const ITEM_PHOTOS = {
  tomato: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80',
  onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=300&q=80',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80',
  oil: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80',
  rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80',
  jeera: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=300&q=80',
  chicken: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=300&q=80',
  masala: 'https://images.unsplash.com/photo-1596040033282-3d84b2591e3e?auto=format&fit=crop&w=300&q=80',
  milk: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80',
  bread: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80'
};

/* =========================================================================
 * INITIAL 10 DETAILED INVENTORY ITEMS (Master ERP Reference Catalog)
 * ========================================================================= */
const INITIAL_ITEMS = [
  {
    id: 1,
    sku: 'VEG001',
    name: 'Tomato',
    category: 'Vegetables',
    unit: 'Kg',
    currentStock: 12.5,
    minStock: 10.0,
    cost: 24,
    status: 'In Stock',
    lastPurchase: '16 Sep 2026',
    supplier: 'Fresh Mart Supply Co.',
    location: 'Main Store - Shelf A1',
    suggestedReorder: 30,
    image: ITEM_PHOTOS.tomato
  },
  {
    id: 2,
    sku: 'VEG002',
    name: 'Onion',
    category: 'Vegetables',
    unit: 'Kg',
    currentStock: 6.0,
    minStock: 10.0,
    cost: 28,
    status: 'Low Stock',
    lastPurchase: '16 Sep 2026',
    supplier: 'Kisan Mandi Hub',
    location: 'Vegetable Bin B2',
    suggestedReorder: 25,
    image: ITEM_PHOTOS.onion
  },
  {
    id: 3,
    sku: 'DAI001',
    name: 'Paneer',
    category: 'Dairy',
    unit: 'Kg',
    currentStock: 2.0,
    minStock: 5.0,
    cost: 320,
    status: 'Low Stock',
    lastPurchase: '15 Sep 2026',
    supplier: 'Amul Dairy Depot',
    location: 'Cold Storage C1',
    suggestedReorder: 10,
    image: ITEM_PHOTOS.paneer
  },
  {
    id: 4,
    sku: 'OIL001',
    name: 'Cooking Oil',
    category: 'Oil & Ghee',
    unit: 'Ltr',
    currentStock: 18.0,
    minStock: 10.0,
    cost: 145,
    status: 'In Stock',
    lastPurchase: '14 Sep 2026',
    supplier: 'Fortune Distributors',
    location: 'Dry Pantry D4',
    suggestedReorder: 20,
    image: ITEM_PHOTOS.oil
  },
  {
    id: 5,
    sku: 'GRN001',
    name: 'Basmati Rice',
    category: 'Grains',
    unit: 'Kg',
    currentStock: 45.0,
    minStock: 20.0,
    cost: 85,
    status: 'In Stock',
    lastPurchase: '12 Sep 2026',
    supplier: 'Royal Grain Mills',
    location: 'Grain Silo G1',
    suggestedReorder: 50,
    image: ITEM_PHOTOS.rice
  },
  {
    id: 6,
    sku: 'SPI001',
    name: 'Jeera (Cumin)',
    category: 'Spices',
    unit: 'Kg',
    currentStock: 1.0,
    minStock: 5.0,
    cost: 420,
    status: 'Low Stock',
    lastPurchase: '10 Sep 2026',
    supplier: 'MDH Spices Agency',
    location: 'Spice Rack S2',
    suggestedReorder: 8,
    image: ITEM_PHOTOS.jeera
  },
  {
    id: 7,
    sku: 'NON001',
    name: 'Chicken',
    category: 'Non-Veg',
    unit: 'Kg',
    currentStock: 0.0,
    minStock: 5.0,
    cost: 210,
    status: 'Out of Stock',
    lastPurchase: '12 Sep 2026',
    supplier: 'Premium Poultry Farm',
    location: 'Deep Freezer F1',
    suggestedReorder: 15,
    image: ITEM_PHOTOS.chicken
  },
  {
    id: 8,
    sku: 'SPI002',
    name: 'Kadai Paneer Masala',
    category: 'Spices',
    unit: 'Kg',
    currentStock: 8.0,
    minStock: 5.0,
    cost: 380,
    status: 'In Stock',
    lastPurchase: '11 Sep 2026',
    supplier: 'MDH Spices Agency',
    location: 'Spice Rack S3',
    suggestedReorder: 10,
    image: ITEM_PHOTOS.masala
  },
  {
    id: 9,
    sku: 'DAI002',
    name: 'Milk',
    category: 'Dairy',
    unit: 'Ltr',
    currentStock: 24.0,
    minStock: 15.0,
    cost: 60,
    status: 'In Stock',
    lastPurchase: '16 Sep 2026',
    supplier: 'Mother Dairy Local',
    location: 'Dairy Chiller C2',
    suggestedReorder: 30,
    image: ITEM_PHOTOS.milk
  },
  {
    id: 10,
    sku: 'BAK001',
    name: 'Bread',
    category: 'Bakery',
    unit: 'Pcs',
    currentStock: 8.0,
    minStock: 20.0,
    cost: 45,
    status: 'Low Stock',
    lastPurchase: '15 Sep 2026',
    supplier: 'Golden Crust Bakery',
    location: 'Bakery Shelf B1',
    suggestedReorder: 25,
    image: ITEM_PHOTOS.bread
  }
];

const SUPPLIERS_LIST = [
  'Fresh Mart Supply Co.',
  'Kisan Mandi Hub',
  'Amul Dairy Depot',
  'Fortune Distributors',
  'Royal Grain Mills',
  'MDH Spices Agency',
  'Premium Poultry Farm',
  'Mother Dairy Local',
  'Golden Crust Bakery',
  'General Wholesale Store'
];

const DEPARTMENTS_LIST = [
  'Kitchen / Main Chef',
  'Restaurant / Bar',
  'Housekeeping / Cleaning',
  'Damaged / Expired Wastage'
];

export const StockInventoryModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext();

  // Registry Master Items State with localStorage sync
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_stock');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ITEMS;
  });

  // Table selection & search states
  const [selectedItemId, setSelectedItemId] = useState(1);
  const [selectedCheckboxIds, setSelectedCheckboxIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [tableRowIdx, setTableRowIdx] = useState(0);

  // Modals state
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [showStockOutModal, setShowStockOutModal] = useState(false);

  // Brand-New Stock In Modal Form States
  const [stockInSku, setStockInSku] = useState('');
  const [stockInQty, setStockInQty] = useState('');
  const [stockInRate, setStockInRate] = useState('');
  const [stockInSupplier, setStockInSupplier] = useState('');
  const [stockInInvoiceNo, setStockInInvoiceNo] = useState('');

  // Brand-New Stock Out Modal Form States
  const [stockOutSku, setStockOutSku] = useState('');
  const [stockOutQty, setStockOutQty] = useState('');
  const [stockOutDepartment, setStockOutDepartment] = useState('Kitchen / Main Chef');
  const [stockOutStaffName, setStockOutStaffName] = useState('');

  // Refs for keyboard management
  const searchInputRef = useRef(null);
  const tableRowsRef = useRef([]);

  // Selected item object reference
  const selectedItem = useMemo(() => {
    return items.find((it) => it.id === selectedItemId) || items[0];
  }, [items, selectedItemId]);

  // Current selected item for Stock In modal
  const currentStockInItem = useMemo(() => {
    if (!stockInSku) return null;
    return items.find((it) => it.sku === stockInSku) || null;
  }, [items, stockInSku]);

  // Current selected item for Stock Out modal
  const currentStockOutItem = useMemo(() => {
    if (!stockOutSku) return null;
    return items.find((it) => it.sku === stockOutSku) || null;
  }, [items, stockOutSku]);

  // Dynamic KPI Metrics Calculation
  const metrics = useMemo(() => {
    const totalItems = items.length;
    const lowStock = items.filter((i) => i.currentStock > 0 && i.currentStock <= i.minStock).length;
    const outOfStock = items.filter((i) => i.currentStock === 0).length;
    const totalValuation = items.reduce((acc, it) => acc + (it.currentStock * it.cost), 0);
    return {
      totalItems,
      lowStock,
      outOfStock,
      totalStockValue: `₹ ${Math.round(totalValuation).toLocaleString('en-IN')}`,
      thisMonthPurchase: '₹ 48,320',
      thisMonthConsumption: '₹ 37,450'
    };
  }, [items]);

  // Filtered Items for Master Table
  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      if (categoryFilter !== 'All Categories' && it.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'All Status' && it.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = it.name.toLowerCase().includes(q);
        const matchSku = it.sku.toLowerCase().includes(q);
        const matchCat = it.category.toLowerCase().includes(q);
        const matchSupplier = it.supplier.toLowerCase().includes(q);
        const matchLocation = it.location.toLowerCase().includes(q);
        if (!matchName && !matchSku && !matchCat && !matchSupplier && !matchLocation) {
          return false;
        }
      }
      return true;
    });
  }, [items, categoryFilter, statusFilter, searchQuery]);

  // Synchronize selected item when table row index changes
  useEffect(() => {
    if (filteredItems[tableRowIdx]) {
      setSelectedItemId(filteredItems[tableRowIdx].id);
      const rowEl = tableRowsRef.current[tableRowIdx];
      if (rowEl) {
        rowEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [tableRowIdx, filteredItems]);

  // Sync rate and supplier when Stock In SKU changes
  const handleSelectStockInItem = (sku) => {
    setStockInSku(sku);
    const target = items.find((i) => i.sku === sku);
    if (target) {
      setStockInRate(String(target.cost || ''));
      setStockInSupplier(target.supplier || SUPPLIERS_LIST[0]);
    }
  };

  // Sync when Stock Out SKU changes
  const handleSelectStockOutItem = (sku) => {
    setStockOutSku(sku);
    setStockOutQty('');
  };

  // Selection Checkbox Handlers
  const handleToggleSelectAll = () => {
    if (selectedCheckboxIds.length === filteredItems.length) {
      setSelectedCheckboxIds([]);
    } else {
      setSelectedCheckboxIds(filteredItems.map((it) => it.id));
    }
  };

  const handleToggleRowCheckbox = (id) => {
    setSelectedCheckboxIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Helper to persist updated items
  const persistItems = (newItems) => {
    setItems(newItems);
    try {
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(newItems));
    } catch (e) {
      console.error('Error saving inventory to localStorage:', e);
    }
  };

  // Open Stock In Modal (F2)
  const handleOpenStockInModal = (targetItem = null) => {
    const itemToUse = targetItem || (selectedItem ? selectedItem : null);
    if (itemToUse) {
      setStockInSku(itemToUse.sku);
      setStockInRate(String(itemToUse.cost || ''));
      setStockInSupplier(itemToUse.supplier || SUPPLIERS_LIST[0]);
    } else {
      setStockInSku('');
      setStockInRate('');
      setStockInSupplier('');
    }
    setStockInQty('');
    setStockInInvoiceNo(`INV-${Math.floor(1000 + Math.random() * 9000)}`);
    setShowStockInModal(true);
  };

  // Open Stock Out Modal (F3)
  const handleOpenStockOutModal = (targetItem = null) => {
    const itemToUse = targetItem || (selectedItem ? selectedItem : null);
    if (itemToUse) {
      setStockOutSku(itemToUse.sku);
    } else {
      setStockOutSku('');
    }
    setStockOutQty('');
    setStockOutDepartment(DEPARTMENTS_LIST[0]);
    setStockOutStaffName('Chef Suresh');
    setShowStockOutModal(true);
  };

  // Confirm Stock In Action
  const handleConfirmStockIn = (e) => {
    if (e) e.preventDefault();
    if (!currentStockInItem) {
      notify?.('Please select an inventory item to stock in.', 'warning');
      return;
    }
    const qty = parseFloat(stockInQty);
    if (!qty || qty <= 0) {
      notify?.('Please enter a valid stock in quantity.', 'warning');
      return;
    }
    const rate = parseFloat(stockInRate) || currentStockInItem.cost;

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const newStock = Math.round((currentStockInItem.currentStock + qty) * 10) / 10;
    const newStatus = newStock > currentStockInItem.minStock ? 'In Stock' : newStock > 0 ? 'Low Stock' : 'Out of Stock';

    const updated = items.map((it) => {
      if (it.sku === stockInSku) {
        return {
          ...it,
          currentStock: newStock,
          cost: rate,
          status: newStatus,
          lastPurchase: todayStr,
          supplier: stockInSupplier || it.supplier
        };
      }
      return it;
    });

    persistItems(updated);
    notify?.(`Stock In Saved: +${qty} ${currentStockInItem.unit} added to ${currentStockInItem.name} (New Stock: ${newStock} ${currentStockInItem.unit}).`, 'success');
    setShowStockInModal(false);
  };

  // Confirm Stock Out Action
  const handleConfirmStockOut = (e) => {
    if (e) e.preventDefault();
    if (!currentStockOutItem) {
      notify?.('Please select an inventory item to issue.', 'warning');
      return;
    }
    const qty = parseFloat(stockOutQty);
    if (!qty || qty <= 0) {
      notify?.('Please enter a valid deduction quantity.', 'warning');
      return;
    }
    if (qty > currentStockOutItem.currentStock) {
      notify?.(`Cannot issue ${qty} ${currentStockOutItem.unit}. Available stock is only ${currentStockOutItem.currentStock} ${currentStockOutItem.unit}.`, 'error');
      return;
    }

    const newStock = Math.max(0, Math.round((currentStockOutItem.currentStock - qty) * 10) / 10);
    const newStatus = newStock === 0 ? 'Out of Stock' : newStock <= currentStockOutItem.minStock ? 'Low Stock' : 'In Stock';

    const updated = items.map((it) => {
      if (it.sku === stockOutSku) {
        return {
          ...it,
          currentStock: newStock,
          status: newStatus
        };
      }
      return it;
    });

    persistItems(updated);
    notify?.(`Stock Out Recorded: -${qty} ${currentStockOutItem.unit} of ${currentStockOutItem.name} issued to ${stockOutDepartment}.`, 'success');
    setShowStockOutModal(false);
  };

  // Global Keyboard Shortcuts (F2, F3, Arrow keys, Space, Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);

      // F2: Open Stock In Modal
      if (e.key === 'F2') {
        e.preventDefault();
        handleOpenStockInModal();
        return;
      }

      // F3: Open Stock Out Modal
      if (e.key === 'F3') {
        e.preventDefault();
        handleOpenStockOutModal();
        return;
      }

      // Esc: Close any open modal or clear search
      if (e.key === 'Escape') {
        if (showStockInModal) {
          setShowStockInModal(false);
          return;
        }
        if (showStockOutModal) {
          setShowStockOutModal(false);
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          return;
        }
      }

      // If user is actively typing in an input, do not capture arrow keys
      if (isInput) return;

      // Table Row Arrow Navigation
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setTableRowIdx((prev) => Math.min(filteredItems.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setTableRowIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (filteredItems[tableRowIdx]) {
          handleToggleRowCheckbox(filteredItems[tableRowIdx].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showStockInModal,
    showStockOutModal,
    filteredItems,
    tableRowIdx,
    searchQuery,
    selectedItem,
    items
  ]);

  return (
    <div className="-m-5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f8fafc] antialiased select-none">
      {/* =========================================================================
       * 1. TOP HEADER (Strictly 2 Primary Actions: Stock In [F2] & Stock Out [F3])
       * ========================================================================= */}
      <header className="h-[52px] bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
        {/* Left Title & System Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight flex items-center gap-2">
              <span>Stock &amp; Inventory</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-semibold">
                ERP WORKSTATION
              </span>
            </h1>
            <p className="text-xs text-slate-500 leading-none">
              Manage real-time inventory, stock in (purchases) and kitchen consumption
            </p>
          </div>
        </div>

        {/* Right Operational Buttons: Strictly TWO high-visibility action buttons */}
        <div className="flex items-center gap-2.5 select-none">
          {/* Button 1: Stock In */}
          <button
            type="button"
            onClick={() => handleOpenStockInModal()}
            className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Stock In</span>
            <kbd className="bg-emerald-700/80 border border-emerald-400/50 text-[10px] font-mono text-white px-1.5 py-0.2 rounded shadow-2xs">
              F2
            </kbd>
          </button>

          {/* Button 2: Stock Out */}
          <button
            type="button"
            onClick={() => handleOpenStockOutModal()}
            className="h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <Minus className="w-4 h-4" />
            <span>Stock Out</span>
            <kbd className="bg-rose-700/80 border border-rose-400/50 text-[10px] font-mono text-white px-1.5 py-0.2 rounded shadow-2xs">
              F3
            </kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * 2. MAIN WORKSTATION BODY (Zero Horizontal Scroll, Zero Window Vertical Scroll)
       * ========================================================================= */}
      <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-3 pb-2 gap-2.5">
        {/* KPI METRICS SUMMARY CARDS (6 Compact Cards Row) */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 flex-shrink-0">
          {/* 1. Total Items */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Items</span>
              <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <Package className="w-3 h-3" />
              </div>
            </div>
            <div className="mt-1">
              <p className="text-lg font-bold text-slate-900 tracking-tight">{metrics.totalItems}</p>
              <p className="text-[10px] text-slate-400 truncate">Master catalog SKUs</p>
            </div>
          </div>

          {/* 2. Low Stock */}
          <div className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200 text-amber-800 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Low Stock</span>
              <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="w-3 h-3" />
              </div>
            </div>
            <div className="mt-1">
              <p className="text-lg font-bold text-amber-900 tracking-tight">{metrics.lowStock}</p>
              <p className="text-[10px] text-amber-600 font-medium">Below safety threshold</p>
            </div>
          </div>

          {/* 3. Out of Stock */}
          <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200 text-rose-800 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Out of Stock</span>
              <div className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                <XCircle className="w-3 h-3" />
              </div>
            </div>
            <div className="mt-1">
              <p className="text-lg font-bold text-rose-900 tracking-tight">{metrics.outOfStock}</p>
              <p className="text-[10px] text-rose-600 font-medium">Immediate reorder required</p>
            </div>
          </div>

          {/* 4. Total Stock Value */}
          <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-emerald-800 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Stock Value</span>
              <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <IndianRupee className="w-3 h-3" />
              </div>
            </div>
            <div className="mt-1">
              <p className="text-lg font-bold text-emerald-950 tracking-tight">{metrics.totalStockValue}</p>
              <p className="text-[10px] text-emerald-700 font-medium truncate">Current asset valuation</p>
            </div>
          </div>

          {/* 5. Purchases */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Purchases</span>
              <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShoppingBag className="w-3 h-3" />
              </div>
            </div>
            <div className="mt-1">
              <p className="text-lg font-bold text-slate-900 tracking-tight">{metrics.thisMonthPurchase}</p>
              <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                <span>↑ 12% this month</span>
              </p>
            </div>
          </div>

          {/* 6. Consumption */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Consumption</span>
              <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <TrendingDown className="w-3 h-3" />
              </div>
            </div>
            <div className="mt-1">
              <p className="text-lg font-bold text-slate-900 tracking-tight">{metrics.thisMonthConsumption}</p>
              <p className="text-[10px] text-slate-500 font-medium truncate">Kitchen &amp; department issues</p>
            </div>
          </div>
        </div>

        {/* 100% FULL-WIDTH STOCK TABLE CONTAINER (table-fixed, overflow-x-hidden) */}
        <div className="w-full flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-w-0 min-h-0">
          {/* Search, Filter & Quick-Stats Ribbon */}
          <div className="p-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2.5 flex-shrink-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Search Input */}
              <div className="relative w-64 md:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search item, SKU, category..."
                  className="w-full bg-white text-xs pl-8 pr-7 py-1.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Category Filter using custom MoliaanSelect */}
              <MoliaanSelect
                value={categoryFilter}
                onChange={(val) => setCategoryFilter(val)}
                options={[
                  'All Categories',
                  'Vegetables',
                  'Dairy',
                  'Oil & Ghee',
                  'Grains',
                  'Spices',
                  'Non-Veg',
                  'Bakery'
                ]}
                size="sm"
                className="w-40"
              />

              {/* Status Filter using custom MoliaanSelect */}
              <MoliaanSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={['All Status', 'In Stock', 'Low Stock', 'Out of Stock']}
                size="sm"
                className="w-36"
              />

              {/* Clear Filter Button */}
              {(categoryFilter !== 'All Categories' || statusFilter !== 'All Status' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('All Categories');
                    setStatusFilter('All Status');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-rose-600 bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
                >
                  <FilterX className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>

            {/* Right Status Badge */}
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-700">{filteredItems.length} SKUs Listed</span>
              {selectedCheckboxIds.length > 0 && (
                <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-lg border border-blue-200">
                  {selectedCheckboxIds.length} Selected
                </span>
              )}
            </div>
          </div>

          {/* Compact Table (table-fixed, overflow-x-hidden, ZERO column cutting) */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <table className="table-fixed w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50/95 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedCheckboxIds.length === filteredItems.length && filteredItems.length > 0}
                      onChange={handleToggleSelectAll}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-2 w-8 text-center">#</th>
                  <th className="py-2.5 px-3 w-48">Item &amp; SKU</th>
                  <th className="py-2.5 px-3 w-28">Category</th>
                  <th className="py-2.5 px-3 w-16 text-center">Unit</th>
                  <th className="py-2.5 px-3 w-28 text-right">Current Stock</th>
                  <th className="py-2.5 px-3 w-24 text-right">Min. Safety</th>
                  <th className="py-2.5 px-3 w-28 text-center">Status</th>
                  <th className="py-2.5 px-3 w-24 text-right">Unit Cost</th>
                  <th className="py-2.5 px-3 w-28">Last Purchase</th>
                  <th className="py-2.5 px-3 w-28 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="py-14 text-center text-slate-400">
                      <Package className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                      <p className="font-bold text-slate-600 text-sm">No inventory items matched your filter</p>
                      <p className="text-xs text-slate-400 mt-0.5">Try searching with a different SKU, name, or clear active filters.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryFilter('All Categories');
                          setStatusFilter('All Status');
                          setSearchQuery('');
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                      >
                        <FilterX className="w-3.5 h-3.5" />
                        <span>Reset Filters</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item, idx) => {
                    const isSelected = item.id === selectedItemId;
                    const isChecked = selectedCheckboxIds.includes(item.id);
                    const isRowFocused = tableRowIdx === idx;

                    return (
                      <tr
                        key={item.id}
                        ref={(el) => (tableRowsRef.current[idx] = el)}
                        onClick={() => {
                          setSelectedItemId(item.id);
                          setTableRowIdx(idx);
                        }}
                        className={`cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-blue-50/60 font-medium'
                            : 'hover:bg-slate-50/80'
                        } ${isRowFocused ? 'ring-2 ring-blue-600/30 ring-inset' : ''}`}
                      >
                        {/* Col 1: Checkbox (w-10) */}
                        <td className="py-2.5 px-3 w-10 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleRowCheckbox(item.id)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>

                        {/* Col 2: Row Index (w-8) */}
                        <td className="py-2.5 px-2 w-8 font-mono text-slate-400 text-[11px] text-center">
                          {idx + 1}
                        </td>

                        {/* Col 3: Item Name & SKU (w-48) */}
                        <td className="py-2.5 px-3 w-48">
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-7 h-7 rounded-lg object-cover flex-shrink-0 border border-slate-200 shadow-2xs"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 leading-tight truncate">{item.name}</p>
                              <p className="text-[10px] font-mono text-slate-400 truncate">{item.sku} • {item.location}</p>
                            </div>
                          </div>
                        </td>

                        {/* Col 4: Category (w-28) */}
                        <td className="py-2.5 px-3 w-28 text-slate-700 font-medium truncate">
                          {item.category}
                        </td>

                        {/* Col 5: Unit (w-16) */}
                        <td className="py-2.5 px-3 w-16 font-medium text-slate-600 text-center">
                          {item.unit}
                        </td>

                        {/* Col 6: Current Stock (w-28) */}
                        <td className="py-2.5 px-3 w-28 text-right">
                          <span
                            className={`font-mono font-bold text-xs ${
                              item.currentStock === 0
                                ? 'text-red-600'
                                : item.currentStock <= item.minStock
                                ? 'text-amber-700'
                                : 'text-slate-900'
                            }`}
                          >
                            {item.currentStock.toFixed(1)}
                          </span>
                        </td>

                        {/* Col 7: Min. Safety (w-24) */}
                        <td className="py-2.5 px-3 w-24 text-right font-mono text-slate-500">
                          {item.minStock.toFixed(1)}
                        </td>

                        {/* Col 8: Status Badge (w-28) */}
                        <td className="py-2.5 px-3 w-28 text-center whitespace-nowrap">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                              item.status === 'In Stock'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : item.status === 'Low Stock'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.status === 'In Stock'
                                  ? 'bg-emerald-600'
                                  : item.status === 'Low Stock'
                                  ? 'bg-amber-600'
                                  : 'bg-red-600'
                              }`}
                            />
                            <span>{item.status}</span>
                          </span>
                        </td>

                        {/* Col 9: Unit Cost (w-24) */}
                        <td className="py-2.5 px-3 w-24 text-right font-mono text-slate-700">
                          ₹ {item.cost.toLocaleString('en-IN')}
                        </td>

                        {/* Col 10: Last Purchase (w-28) */}
                        <td className="py-2.5 px-3 w-28 text-slate-500 text-[11px] truncate">
                          {item.lastPurchase}
                        </td>

                        {/* Col 11: Actions (w-28, unclipped, right-aligned) */}
                        <td className="py-2.5 px-3 w-28 text-right pr-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                            {/* Fast Stock In Pill */}
                            <button
                              type="button"
                              onClick={() => handleOpenStockInModal(item)}
                              className="h-7 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-2xs active:scale-95"
                              title={`Stock In ${item.name} (F2)`}
                            >
                              <Plus className="w-3 h-3 stroke-[3]" />
                              <span>In</span>
                            </button>

                            {/* Fast Stock Out Pill */}
                            <button
                              type="button"
                              onClick={() => handleOpenStockOutModal(item)}
                              disabled={item.currentStock === 0}
                              className={`h-7 px-2.5 font-bold rounded-lg text-[11px] flex items-center gap-1 transition-colors shadow-2xs active:scale-95 ${
                                item.currentStock === 0
                                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-40'
                                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer'
                              }`}
                              title={`Stock Out ${item.name} (F3)`}
                            >
                              <Minus className="w-3 h-3 stroke-[3]" />
                              <span>Out</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Summary & Hotkey Hints */}
          <div className="p-2.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
            <span>
              Showing <b className="text-slate-800">{filteredItems.length}</b> of <b className="text-slate-800">{items.length}</b> inventory items
            </span>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">↑/↓</kbd>
                <span>Navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Space</kbd>
                <span>Select</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-300 font-bold text-emerald-800">F2</kbd>
                <span className="text-emerald-800 font-bold">Stock In</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-300 font-bold text-rose-800">F3</kbd>
                <span className="text-rose-800 font-bold">Stock Out</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Esc</kbd>
                <span>Reset</span>
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* =========================================================================
       * 3. BOTTOM PINNED STATUS FOOTER BAR (Moliaan ERP Standard)
       * ========================================================================= */}
      <footer className="h-10 bg-white border-t border-slate-200 px-4 flex items-center justify-between flex-shrink-0 select-none shadow-xs z-20">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-mono text-slate-600 font-medium">
            Multi-Store Inventory Engine Active • Zero Horizontal Scroll
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-slate-500">
            Total Valuation: <b className="text-emerald-700 font-bold">{metrics.totalStockValue}</b>
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">
            Low Stock: <b className="text-amber-700 font-bold">{metrics.lowStock} Items</b>
          </span>
        </div>
      </footer>

      {/* =========================================================================
       * MODAL 1: BRAND-NEW PROFESSIONAL "STOCK IN" ENTRY VOUCHER (F2)
       * ========================================================================= */}
      {showStockInModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowStockInModal(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh]">
            {/* Header: Title + Subtitle + F2 Hotkey Badge */}
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                      Stock In (Purchase) — Add Incoming Inventory
                    </h3>
                    <kbd className="px-1.5 py-0.5 rounded bg-emerald-900/80 border border-emerald-500/50 text-[10px] font-mono font-bold text-emerald-300">
                      F2
                    </kbd>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Add incoming inventory items and update current balance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStockInModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleConfirmStockIn} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Field 1: Select Inventory Item * using custom MoliaanSelect */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Inventory Item <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={stockInSku}
                  onChange={(val) => handleSelectStockInItem(val)}
                  placeholder="-- Choose Item to Stock In --"
                  options={items.map((it) => ({
                    value: it.sku,
                    label: `${it.name} (${it.sku}) • ₹${it.cost}/${it.unit} (Current: ${it.currentStock} ${it.unit})`
                  }))}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Field 2 & 3: Inward Quantity * and Purchase Rate per Unit (₹) * */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Stock In Quantity {currentStockInItem ? `(${currentStockInItem.unit})` : ''} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      autoFocus
                      value={stockInQty}
                      onChange={(e) => setStockInQty(e.target.value)}
                      placeholder="e.g. 10.0"
                      className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 pr-12"
                    />
                    <span className="absolute right-3 top-2 text-[11px] font-bold text-slate-400 pointer-events-none">
                      {currentStockInItem?.unit || 'Unit'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Purchase Rate per Unit (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-bold text-slate-400 pointer-events-none">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      required
                      value={stockInRate}
                      onChange={(e) => setStockInRate(e.target.value)}
                      placeholder="e.g. 24"
                      className="w-full text-xs font-bold font-mono pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Field 4 & 5: Supplier / Vendor Name and Invoice / Bill Number */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Supplier / Vendor Name
                  </label>
                  <MoliaanSelect
                    value={stockInSupplier}
                    onChange={(val) => setStockInSupplier(val)}
                    placeholder="-- Select Vendor --"
                    options={SUPPLIERS_LIST}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Invoice / Bill Number
                  </label>
                  <input
                    type="text"
                    value={stockInInvoiceNo}
                    onChange={(e) => setStockInInvoiceNo(e.target.value)}
                    placeholder="e.g. INV-8891"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-mono"
                  />
                </div>
              </div>

              {/* Live Summary Box */}
              {currentStockInItem && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Stock Projection:</span>
                    <div className="flex items-center gap-1.5 font-mono text-xs">
                      <span className="text-slate-700 font-semibold">
                        {currentStockInItem.currentStock} {currentStockInItem.unit}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        {parseFloat(stockInQty) > 0
                          ? `${(currentStockInItem.currentStock + parseFloat(stockInQty)).toFixed(1)} ${currentStockInItem.unit}`
                          : `${currentStockInItem.currentStock} ${currentStockInItem.unit}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                    <span className="text-xs font-bold text-slate-800">Total Purchase Value:</span>
                    <span className="font-mono font-black text-sm text-emerald-800">
                      ₹ {((parseFloat(stockInQty) || 0) * (parseFloat(stockInRate) || 0)).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </span>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowStockInModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  disabled={!currentStockInItem || !parseFloat(stockInQty) || parseFloat(stockInQty) <= 0}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Save Stock In (Enter)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: BRAND-NEW PROFESSIONAL "STOCK OUT" USAGE VOUCHER (F3)
       * ========================================================================= */}
      {showStockOutModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowStockOutModal(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh]">
            {/* Header: Title + Subtitle + F3 Hotkey Badge */}
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Minus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                      Stock Out (Kitchen Use) — Department Consumption Voucher
                    </h3>
                    <kbd className="px-1.5 py-0.5 rounded bg-rose-900/80 border border-rose-500/50 text-[10px] font-mono font-bold text-rose-300">
                      F3
                    </kbd>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Record raw material issued to Kitchen, Bar, or Housekeeping
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStockOutModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleConfirmStockOut} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Field 1: Select Inventory Item * using custom MoliaanSelect */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Inventory Item <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={stockOutSku}
                  onChange={(val) => handleSelectStockOutItem(val)}
                  placeholder="-- Choose Item to Issue --"
                  options={items.map((it) => ({
                    value: it.sku,
                    label: `${it.name} (${it.sku}) • Available: ${it.currentStock} ${it.unit}`
                  }))}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Field 2: Issue Quantity * */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-800">
                    Issue Quantity {currentStockOutItem ? `(${currentStockOutItem.unit})` : ''} <span className="text-rose-500">*</span>
                  </label>
                  {currentStockOutItem && (
                    <span className="text-slate-500 font-mono text-[11px]">
                      Max Available: <b className="text-slate-900">{currentStockOutItem.currentStock} {currentStockOutItem.unit}</b>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max={currentStockOutItem ? currentStockOutItem.currentStock : undefined}
                    required
                    autoFocus
                    value={stockOutQty}
                    onChange={(e) => setStockOutQty(e.target.value)}
                    placeholder={currentStockOutItem ? `e.g. 2.5 (Max ${currentStockOutItem.currentStock})` : 'Enter quantity'}
                    className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-900 pr-12"
                  />
                  <span className="absolute right-3 top-2 text-[11px] font-bold text-slate-400 pointer-events-none">
                    {currentStockOutItem?.unit || 'Unit'}
                  </span>
                </div>

                {/* Over-issuance alert */}
                {currentStockOutItem && parseFloat(stockOutQty) > currentStockOutItem.currentStock && (
                  <div className="mt-1.5 p-2 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-1.5 text-rose-700 font-bold text-[11px]">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                    <span>Issue quantity cannot exceed available stock ({currentStockOutItem.currentStock} {currentStockOutItem.unit})!</span>
                  </div>
                )}
              </div>

              {/* Field 3 & 4: Issuing Department * and Issued To / Staff Name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Issuing Department <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={stockOutDepartment}
                    onChange={(val) => setStockOutDepartment(val)}
                    placeholder="-- Select Department --"
                    options={DEPARTMENTS_LIST}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Issued To / Staff Name
                  </label>
                  <input
                    type="text"
                    value={stockOutStaffName}
                    onChange={(e) => setStockOutStaffName(e.target.value)}
                    placeholder="e.g. Chef Suresh"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800 font-semibold"
                  />
                </div>
              </div>

              {/* Live Summary Box */}
              {currentStockOutItem && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Available Before Issue:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {currentStockOutItem.currentStock} {currentStockOutItem.unit}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                    <span className="text-xs font-bold text-slate-800">Remaining Balance:</span>
                    <span
                      className={`font-mono font-black text-sm ${
                        parseFloat(stockOutQty) > currentStockOutItem.currentStock
                          ? 'text-rose-600'
                          : 'text-slate-900'
                      }`}
                    >
                      {parseFloat(stockOutQty) > 0 && parseFloat(stockOutQty) <= currentStockOutItem.currentStock
                        ? `${(currentStockOutItem.currentStock - parseFloat(stockOutQty)).toFixed(1)} ${currentStockOutItem.unit}`
                        : `${currentStockOutItem.currentStock} ${currentStockOutItem.unit}`}
                    </span>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowStockOutModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  disabled={
                    !currentStockOutItem ||
                    !parseFloat(stockOutQty) ||
                    parseFloat(stockOutQty) <= 0 ||
                    parseFloat(stockOutQty) > currentStockOutItem.currentStock
                  }
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Minus className="w-4 h-4 stroke-[3]" />
                  <span>Confirm Stock Out (Enter)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockInventoryModule;
