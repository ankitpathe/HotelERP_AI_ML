import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  ChevronDown,
  Plus,
  Minus,
  Edit,
  SlidersHorizontal,
  BarChart3,
  Check,
  X,
  FileText,
  Clock,
  Calendar,
  Layers,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  ShoppingCart,
  Building,
  Truck,
  RotateCcw,
  Sparkles,
  Info,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  ClipboardCheck,
  ArrowUpRight,
  ArrowDownRight,
  Warehouse,
  Save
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
 * INITIAL 10 DETAILED INVENTORY ITEMS (1:1 Reference Dataset)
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
    image: ITEM_PHOTOS.tomato,
    trendData: [40, 34, 28, 20, 12.5],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.onion,
    trendData: [30, 24, 18, 11, 6.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.paneer,
    trendData: [15, 12, 8, 4, 2.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.oil,
    trendData: [35, 30, 26, 21, 18.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.rice,
    trendData: [80, 72, 63, 52, 45.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.jeera,
    trendData: [10, 8, 5, 2.5, 1.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.chicken,
    trendData: [20, 15, 9, 3, 0.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.masala,
    trendData: [15, 13, 11, 9, 8.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.milk,
    trendData: [50, 44, 38, 30, 24.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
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
    image: ITEM_PHOTOS.bread,
    trendData: [35, 28, 20, 14, 8.0],
    trendDates: ['20 Aug', '27 Aug', '3 Sep', '10 Sep', '17 Sep']
  }
];

/* =========================================================================
 * INITIAL INWARD LINE ITEMS (Matches reference: ₹1,880 Subtotal + ₹94 GST = ₹1,974)
 * ========================================================================= */
const INITIAL_INWARD_ROWS = [
  {
    id: 'inward-1',
    sku: 'VEG001',
    name: 'Tomato',
    unit: 'Kg',
    receivedQty: 20,
    rate: 24,
    gstPct: 5,
    image: ITEM_PHOTOS.tomato
  },
  {
    id: 'inward-2',
    sku: 'DAI001',
    name: 'Paneer',
    unit: 'Kg',
    receivedQty: 5,
    rate: 280,
    gstPct: 5,
    image: ITEM_PHOTOS.paneer
  }
];

export const InventoryModule = () => {
  const navigate = useNavigate();
  const location = useLocation();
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

  // Active Workstation Tab State: 'INVENTORY' | 'STOCK_IN' | 'STOCK_OUT' | 'AUDIT'
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'stock-in' || tabParam === 'STOCK_IN') return 'STOCK_IN';
    if (tabParam === 'stock-out' || tabParam === 'STOCK_OUT') return 'STOCK_OUT';
    if (tabParam === 'audit' || tabParam === 'AUDIT') return 'AUDIT';
    return 'INVENTORY';
  });

  // Tab 1 (Inventory) States
  const [selectedItemId, setSelectedItemId] = useState(1);
  const [selectedCheckboxIds, setSelectedCheckboxIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [inspectorTab, setInspectorTab] = useState('Overview'); // 'Overview' | 'Stock History' | 'Usage & Consumption' | 'Purchase History'
  const [tableRowIdx, setTableRowIdx] = useState(0);

  // Tab 2 (Stock In / GRN) States
  const [inwardSupplier, setInwardSupplier] = useState('M/S Fresh Dairy Supplies');
  const [inwardInvoiceNo, setInwardInvoiceNo] = useState('INV-99824');
  const [inwardReceivingStore, setInwardReceivingStore] = useState('Central Dry Store');
  const [inwardPaymentTerms, setInwardPaymentTerms] = useState('Cash / Immediate');
  const [inwardInvoiceDate, setInwardInvoiceDate] = useState('Today, 26 Oct 2026');
  const [inwardNotes, setInwardNotes] = useState('Monthly fresh supplies and pantry goods received in good order.');
  const [inwardRows, setInwardRows] = useState(INITIAL_INWARD_ROWS);
  const [quickAddSearch, setQuickAddSearch] = useState('');

  // Tab 3 (Stock Out & Usage) States
  const [outItemId, setOutItemId] = useState('1');
  const [outQty, setOutQty] = useState('');
  const [outDepartment, setOutDepartment] = useState('Main Hot Kitchen');
  const [outReason, setOutReason] = useState('Kitchen Prep / Daily Cooking');
  const [outNotes, setOutNotes] = useState('Breakfast & lunch batch preparation');
  const [recentOutLogs, setRecentOutLogs] = useState([
    { id: 1, item: 'Tomato', qty: 4.5, unit: 'Kg', dept: 'Main Hot Kitchen', reason: 'Daily Prep', time: '16 Sep 03:20 PM', user: 'Chef Ramesh' },
    { id: 2, item: 'Cooking Oil', qty: 2.0, unit: 'Ltr', dept: 'Main Hot Kitchen', reason: 'Deep Fry Station', time: '16 Sep 01:15 PM', user: 'Sous Chef Anil' },
    { id: 3, item: 'Paneer', qty: 1.5, unit: 'Kg', dept: 'Room Service Pantry', reason: 'VIP Orders', time: '16 Sep 11:40 AM', user: 'Pantry Lead Sunita' },
    { id: 4, item: 'Milk', qty: 6.0, unit: 'Ltr', dept: 'Bar & Mocktails', reason: 'Tea & Coffee Service', time: '16 Sep 08:30 AM', user: 'Barista Vikram' }
  ]);

  // Tab 4 (Stock Audit) States
  const [auditCounts, setAuditCounts] = useState(() => {
    const counts = {};
    INITIAL_ITEMS.forEach((it) => {
      counts[it.id] = it.currentStock;
    });
    return counts;
  });
  const [auditSearch, setAuditSearch] = useState('');

  // Modals
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);
  const [showReportsModal, setShowReportsModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [modalItemToAdd, setModalItemToAdd] = useState('OIL001');

  // Quick Adjustment Modal States
  const [quickAdjustQty, setQuickAdjustQty] = useState('');
  const [quickAdjustReason, setQuickAdjustReason] = useState('Physical Count Audit');

  // Refs
  const searchInputRef = useRef(null);
  const tableRowsRef = useRef([]);

  // Dynamic Selected Item Object
  const selectedItem = useMemo(() => {
    return items.find((it) => it.id === selectedItemId) || items[0];
  }, [items, selectedItemId]);

  // Dynamic Metrics Calculation for Tab 1
  const metrics = useMemo(() => {
    const totalItems = 256;
    const lowStock = items.filter((i) => i.currentStock > 0 && i.currentStock <= i.minStock).length + 15;
    const outOfStock = items.filter((i) => i.currentStock === 0).length + 4;
    return {
      totalItems,
      lowStock: 18,
      outOfStock: 5,
      totalStockValue: '₹ 1,42,680',
      thisMonthPurchase: '₹ 48,320',
      thisMonthConsumption: '₹ 37,450'
    };
  }, [items]);

  // Filtered Items for Tab 1 Table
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
        if (!matchName && !matchSku && !matchCat && !matchSupplier) {
          return false;
        }
      }
      return true;
    });
  }, [items, categoryFilter, statusFilter, searchQuery]);

  // Tab 2 Financial Accounting Computations
  const inwardAccounting = useMemo(() => {
    let subtotal = 0;
    inwardRows.forEach((row) => {
      const q = parseFloat(row.receivedQty) || 0;
      const r = parseFloat(row.rate) || 0;
      subtotal += q * r;
    });
    const gst = subtotal * 0.05; // 5% GST
    const roundOff = 0.00;
    const netAmount = subtotal + gst + roundOff;
    return {
      subtotal,
      gst,
      roundOff,
      netAmount
    };
  }, [inwardRows]);

  // Quick Add Item Suggestions from Master Catalog
  const quickAddSuggestions = useMemo(() => {
    if (!quickAddSearch.trim()) return [];
    const q = quickAddSearch.toLowerCase().trim();
    return items.filter(
      (it) =>
        (it.name.toLowerCase().includes(q) || it.sku.toLowerCase().includes(q)) &&
        !inwardRows.some((r) => r.sku === it.sku)
    );
  }, [items, quickAddSearch, inwardRows]);

  // Sync selected table item when row index changes
  useEffect(() => {
    if (filteredItems[tableRowIdx]) {
      setSelectedItemId(filteredItems[tableRowIdx].id);
      const rowEl = tableRowsRef.current[tableRowIdx];
      if (rowEl) {
        rowEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [tableRowIdx, filteredItems]);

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

  // Tab 2 Handlers: Inward Stock
  const handleUpdateInwardRow = (id, field, value) => {
    setInwardRows((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };

  const handleDeleteInwardRow = (id) => {
    if (inwardRows.length <= 1) {
      notify?.('Cannot remove all inward rows. At least one line item is required.', 'error');
      return;
    }
    setInwardRows((prev) => prev.filter((r) => r.id !== id));
    notify?.('Removed line item from inward table', 'info');
  };

  const handleAddItemRow = (skuToAdd) => {
    const catalogItem = items.find((i) => i.sku === skuToAdd) || items[3];
    const exists = inwardRows.find((r) => r.sku === catalogItem.sku);
    if (exists) {
      notify?.(`${catalogItem.name} is already in the inward table. Adjust quantity directly.`, 'warning');
      return;
    }
    const newRow = {
      id: `inward-${Date.now()}`,
      sku: catalogItem.sku,
      name: catalogItem.name,
      unit: catalogItem.unit,
      receivedQty: 10,
      rate: catalogItem.cost || 100,
      gstPct: 5,
      image: catalogItem.image
    };
    setInwardRows((prev) => [...prev, newRow]);
    setShowAddItemModal(false);
    notify?.(`Added ${catalogItem.name} to Inward Table`, 'success');
  };

  const handleClearInwardEntry = () => {
    setInwardRows(INITIAL_INWARD_ROWS);
    setInwardInvoiceNo('INV-99824');
    setQuickAddSearch('');
    notify?.('Cleared inward entry and reset to initial draft', 'info');
  };

  const handleConfirmPostStockIn = () => {
    if (inwardRows.length === 0) {
      notify?.('Please add at least one line item before posting.', 'error');
      return;
    }

    const updated = items.map((item) => {
      const matchInward = inwardRows.find(
        (r) => r.sku === item.sku || r.name.toLowerCase() === item.name.toLowerCase()
      );
      if (matchInward) {
        const addedQty = parseFloat(matchInward.receivedQty) || 0;
        const newStock = Math.round((item.currentStock + addedQty) * 10) / 10;
        const newStatus = newStock === 0 ? 'Out of Stock' : newStock <= item.minStock ? 'Low Stock' : 'In Stock';
        return {
          ...item,
          currentStock: newStock,
          status: newStatus,
          lastPurchase: 'Today',
          supplier: inwardSupplier,
          cost: parseFloat(matchInward.rate) || item.cost
        };
      }
      return item;
    });

    setItems(updated);
    try {
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    notify?.(`Stock Inward GRN-2026-081 posted successfully. Inventory updated.`, 'success');
    setActiveTab('INVENTORY');
  };

  // Tab 3 Handlers: Stock Out
  const handleConfirmStockOut = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const targetItem = items.find((i) => String(i.id) === String(outItemId)) || items[0];
    const deductQty = parseFloat(outQty);

    if (!deductQty || deductQty <= 0) {
      notify?.('Please enter a valid deduction quantity greater than 0', 'error');
      return;
    }

    if (deductQty > targetItem.currentStock) {
      notify?.(`Cannot deduct ${deductQty} ${targetItem.unit}. Available stock is only ${targetItem.currentStock} ${targetItem.unit}`, 'error');
      return;
    }

    const updated = items.map((i) => {
      if (i.id === targetItem.id) {
        const newStock = Math.max(0, Math.round((i.currentStock - deductQty) * 10) / 10);
        const newStatus = newStock === 0 ? 'Out of Stock' : newStock <= i.minStock ? 'Low Stock' : 'In Stock';
        return {
          ...i,
          currentStock: newStock,
          status: newStatus
        };
      }
      return i;
    });

    setItems(updated);
    try {
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    // Add to recent logs
    setRecentOutLogs((prev) => [
      {
        id: Date.now(),
        item: targetItem.name,
        qty: deductQty,
        unit: targetItem.unit,
        dept: outDepartment,
        reason: outReason,
        time: 'Just now',
        user: 'Duty Manager'
      },
      ...prev
    ]);

    setOutQty('');
    notify?.(`Stock Out (-${deductQty} ${targetItem.unit} ${targetItem.name}) posted to ${outDepartment}.`, 'success');
    setActiveTab('INVENTORY');
  };

  // Tab 4 Handlers: Audit Reconciliation
  const handleUpdateAuditCount = (itemId, val) => {
    setAuditCounts((prev) => ({
      ...prev,
      [itemId]: val
    }));
  };

  const handleSaveAuditReconciliations = () => {
    const updated = items.map((item) => {
      const verified = parseFloat(auditCounts[item.id]);
      if (!isNaN(verified) && verified >= 0) {
        const newStock = Math.round(verified * 10) / 10;
        const newStatus = newStock === 0 ? 'Out of Stock' : newStock <= item.minStock ? 'Low Stock' : 'In Stock';
        return {
          ...item,
          currentStock: newStock,
          status: newStatus
        };
      }
      return item;
    });

    setItems(updated);
    try {
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    notify?.('Physical stock reconciliation saved. Inventory counts aligned.', 'success');
    setActiveTab('INVENTORY');
  };

  // Quick Adjust Modal Confirmation
  const handleQuickAdjustSubmit = (e) => {
    e.preventDefault();
    const newCount = parseFloat(quickAdjustQty);
    if (isNaN(newCount) || newCount < 0) {
      notify?.('Please enter a valid non-negative physical stock count', 'error');
      return;
    }

    const updated = items.map((i) => {
      if (i.id === selectedItem.id) {
        const newStock = Math.round(newCount * 10) / 10;
        const newStatus = newStock === 0 ? 'Out of Stock' : newStock <= i.minStock ? 'Low Stock' : 'In Stock';
        return {
          ...i,
          currentStock: newStock,
          status: newStatus
        };
      }
      return i;
    });

    setItems(updated);
    try {
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    setShowAdjustModal(false);
    setQuickAdjustQty('');
    notify?.(`Adjusted ${selectedItem.name} stock to ${newCount} ${selectedItem.unit}.`, 'success');
  };

  // 100% Mouse-Free Keyboard Controller
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInputFocused =
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA';

      // Ctrl+Enter: Quick add item row in Stock In view
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (activeTab === 'STOCK_IN') {
          setShowAddItemModal(true);
          return;
        }
      }

      // Global F-Keys operate from anywhere
      if (e.key === 'F1') {
        e.preventDefault();
        setActiveTab('INVENTORY');
        return;
      }

      if (e.key === 'F2') {
        e.preventDefault();
        setActiveTab('STOCK_IN');
        return;
      }

      if (e.key === 'F3') {
        e.preventDefault();
        setActiveTab('STOCK_OUT');
        return;
      }

      if (e.key === 'F4') {
        e.preventDefault();
        setActiveTab('AUDIT');
        return;
      }

      if (e.key === 'F8') {
        e.preventDefault();
        if (activeTab === 'STOCK_IN') {
          handleConfirmPostStockIn();
        } else if (activeTab === 'STOCK_OUT') {
          handleConfirmStockOut();
        } else if (activeTab === 'AUDIT') {
          handleSaveAuditReconciliations();
        }
        return;
      }

      if (e.key === 'F9') {
        e.preventDefault();
        setShowReportsModal(true);
        return;
      }

      if (e.key === 'Escape') {
        if (showAdjustModal || showPOModal || showReportsModal || showAddItemModal) {
          e.preventDefault();
          setShowAdjustModal(false);
          setShowPOModal(false);
          setShowReportsModal(false);
          setShowAddItemModal(false);
          return;
        }
        if (activeTab === 'STOCK_IN') {
          e.preventDefault();
          handleClearInwardEntry();
          return;
        }
        if (activeTab !== 'INVENTORY') {
          e.preventDefault();
          setActiveTab('INVENTORY');
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          return;
        }
      }

      // If user is actively typing in an input field, do not hijack table arrow keys
      if (isInputFocused) return;

      // Table Row Arrow Navigation in Tab 1
      if (activeTab === 'INVENTORY') {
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
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    filteredItems,
    tableRowIdx,
    showAdjustModal,
    showPOModal,
    showReportsModal,
    showAddItemModal,
    searchQuery,
    inwardRows,
    outItemId,
    outQty,
    items,
    auditCounts
  ]);

  return (
    <div className="-m-5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] antialiased">
      {/* =========================================================================
       * 1. TOP HEADER & CONTEXTUAL ACTION RIBBON (Height: 52px)
       * ========================================================================= */}
      <header className="h-[52px] bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
        {/* Left Title & System Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight flex items-center gap-2">
              <span>Stock & Inventory</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-semibold">
                ERP WORKSTATION
              </span>
            </h1>
            <p className="text-xs text-slate-500 leading-none">
              Manage stock, inward GRN, consumption and audit reconciliation
            </p>
          </div>
        </div>

        {/* Right Operational Buttons: Context-Aware without duplicates */}
        <div className="flex items-center gap-2">
          {activeTab === 'STOCK_IN' ? (
            <>
              {/* Reset Form (Esc) */}
              <button
                type="button"
                onClick={handleClearInwardEntry}
                className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                title="Reset Inward Form (Esc)"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset Form (Esc)</span>
              </button>

              {/* Save GRN Draft */}
              <button
                type="button"
                onClick={() => notify?.('Inward GRN-2026-081 saved as Draft in local session.', 'info')}
                className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                title="Save GRN as Draft"
              >
                <Save className="w-3.5 h-3.5 text-slate-600" />
                <span>Save GRN Draft</span>
              </button>

              {/* Reports (F9) */}
              <button
                type="button"
                onClick={() => setShowReportsModal(true)}
                className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                title="Open Valuation Reports (F9)"
              >
                <BarChart3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Reports (F9)</span>
              </button>
            </>
          ) : (
            <>
              {/* Quick Stock In (F2) - Single icon, clean label */}
              <button
                type="button"
                onClick={() => setActiveTab('STOCK_IN')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 ring-2 ring-emerald-600/20"
                title="Switch to Inward Stock & GRN Workstation (F2)"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>Quick Stock In (F2)</span>
              </button>

              {/* Adjust Stock (F4) */}
              <button
                type="button"
                onClick={() => setActiveTab('AUDIT')}
                className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                title="Switch to Physical Audit & Adjustments (F4)"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                <span>Adjust Stock (F4)</span>
              </button>

              {/* Reports (F9) */}
              <button
                type="button"
                onClick={() => setShowReportsModal(true)}
                className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                title="Open Valuation Reports & F&B Food Cost Analysis (F9)"
              >
                <BarChart3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Reports (F9)</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* =========================================================================
       * 2. CONSOLIDATED 4-WORKSTATION TAB STRIP (Clean Hotkey Labels)
       * ========================================================================= */}
      <div className="px-4 pt-3 pb-1 flex items-center justify-between flex-shrink-0 bg-[#f1f5f9]">
        <nav className="flex items-center gap-1.5">
          {/* Tab 1: Stock Inventory [F1] */}
          <button
            type="button"
            onClick={() => setActiveTab('INVENTORY')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs cursor-pointer transition-all ${
              activeTab === 'INVENTORY'
                ? 'bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-600/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 font-medium'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stock Inventory [F1]</span>
          </button>

          {/* Tab 2: Stock In / GRN [F2] */}
          <button
            type="button"
            onClick={() => setActiveTab('STOCK_IN')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs cursor-pointer transition-all ${
              activeTab === 'STOCK_IN'
                ? 'bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-600/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 font-medium'
            }`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Stock In / GRN [F2]</span>
          </button>

          {/* Tab 3: Stock Out & Usage [F3] */}
          <button
            type="button"
            onClick={() => setActiveTab('STOCK_OUT')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs cursor-pointer transition-all ${
              activeTab === 'STOCK_OUT'
                ? 'bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-600/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 font-medium'
            }`}
          >
            <Minus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Stock Out & Usage [F3]</span>
          </button>

          {/* Tab 4: Stock Audit [F4] */}
          <button
            type="button"
            onClick={() => setActiveTab('AUDIT')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs cursor-pointer transition-all ${
              activeTab === 'AUDIT'
                ? 'bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-600/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 font-medium'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Stock Audit [F4]</span>
          </button>
        </nav>

        {/* Live Active Context Status Pill */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Real-time Ledger Active</span>
        </div>
      </div>

      {/* =========================================================================
       * 3. WORKSTATION BODY CONTAINER (Zero vertical viewport scrolling)
       * ========================================================================= */}
      <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pb-2">
        {/* =======================================================================
         * WORKSTATION 1: STOCK INVENTORY MASTER SKU LIST (Tab 1)
         * ======================================================================= */}
        {activeTab === 'INVENTORY' && (
          <div className="flex-1 flex flex-col space-y-2.5 overflow-hidden min-h-0">
            {/* KPI METRICS SUMMARY CARDS (6 Cards Row) */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 flex-shrink-0">
              {/* 1. Total Items */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Items</span>
                  <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                    <Package className="w-3 h-3" />
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-lg font-bold text-slate-900 tracking-tight">{metrics.totalItems}</p>
                  <p className="text-[10px] text-slate-400 truncate">Active menu & raw items</p>
                </div>
              </div>

              {/* 2. Low Stock */}
              <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200 text-rose-800 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-rose-700 uppercase">Low Stock</span>
                  <div className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                    <AlertTriangle className="w-3 h-3" />
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-lg font-bold text-rose-900 tracking-tight">{metrics.lowStock}</p>
                  <p className="text-[10px] text-rose-600 font-medium">Need to reorder</p>
                </div>
              </div>

              {/* 3. Out of Stock */}
              <div className="bg-red-50/70 p-2.5 rounded-xl border border-red-200 text-red-800 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-red-700 uppercase">Out of Stock</span>
                  <div className="w-6 h-6 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
                    <XCircle className="w-3 h-3" />
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-lg font-bold text-red-900 tracking-tight">{metrics.outOfStock}</p>
                  <p className="text-[10px] text-red-600 font-medium">Items currently out</p>
                </div>
              </div>

              {/* 4. Total Stock Value */}
              <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-emerald-800 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-700 uppercase">Stock Value</span>
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <IndianRupee className="w-3 h-3" />
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-lg font-bold text-emerald-950 tracking-tight">{metrics.totalStockValue}</p>
                  <p className="text-[10px] text-emerald-700 font-medium truncate">Current inventory value</p>
                </div>
              </div>

              {/* 5. Purchases */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Purchases</span>
                  <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <ShoppingBag className="w-3 h-3" />
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-lg font-bold text-slate-900 tracking-tight">{metrics.thisMonthPurchase}</p>
                  <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" />
                    <span>↑ 12% vs last month</span>
                  </p>
                </div>
              </div>

              {/* 6. Consumption */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">Consumption</span>
                  <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                    <BarChart3 className="w-3 h-3" />
                  </div>
                </div>
                <div className="mt-1">
                  <p className="text-lg font-bold text-slate-900 tracking-tight">{metrics.thisMonthConsumption}</p>
                  <p className="text-[10px] text-rose-600 font-semibold flex items-center gap-0.5">
                    <TrendingDown className="w-3 h-3" />
                    <span>↓ 8% vs last month</span>
                  </p>
                </div>
              </div>
            </div>

            {/* TWO-COLUMN INVENTORY REGISTRY & INSPECTOR */}
            <div className="flex-1 flex flex-col lg:flex-row gap-2.5 min-h-0 overflow-hidden">
              {/* TABLE COLUMN (~65% Width) */}
              <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-w-0">
                {/* Search & Filter Strip */}
                <div className="p-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Search Input */}
                    <div className="relative w-64">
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
                          className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5"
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
                      className="w-36"
                    />

                    {/* Status Filter using custom MoliaanSelect */}
                    <MoliaanSelect
                      value={statusFilter}
                      onChange={(val) => setStatusFilter(val)}
                      options={['All Status', 'In Stock', 'Low Stock', 'Out of Stock']}
                      size="sm"
                      className="w-32"
                    />
                  </div>

                  {/* Clear Filter Button */}
                  {(categoryFilter !== 'All Categories' || statusFilter !== 'All Status' || searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter('All Categories');
                        setStatusFilter('All Status');
                        setSearchQuery('');
                      }}
                      className="text-xs font-semibold text-slate-600 hover:text-rose-600 bg-white border border-slate-200 px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
                    >
                      <FilterX className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                {/* Dense Inventory Table */}
                <div className="flex-1 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/90 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                      <tr>
                        <th className="py-2.5 px-3 w-8">
                          <input
                            type="checkbox"
                            checked={selectedCheckboxIds.length === filteredItems.length && filteredItems.length > 0}
                            onChange={handleToggleSelectAll}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-2 w-8">#</th>
                        <th className="py-2.5 px-3">Item Name</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Unit</th>
                        <th className="py-2.5 px-3">Current Stock</th>
                        <th className="py-2.5 px-3">Min. Stock</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Last Purchase</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan="10" className="py-12 text-center text-slate-400">
                            <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                            <p className="font-semibold">No inventory items matched your filter</p>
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
                                  ? 'bg-blue-50/60 border-l-4 border-l-blue-600 font-medium'
                                  : 'hover:bg-slate-50/80'
                              } ${isRowFocused ? 'ring-2 ring-blue-600/30' : ''}`}
                            >
                              <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleRowCheckbox(item.id)}
                                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                />
                              </td>
                              <td className="py-2.5 px-2 font-mono text-slate-400 text-[11px]">{idx + 1}</td>
                              <td className="py-2.5 px-3">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-8 h-8 rounded-lg object-cover flex-shrink-0 border border-slate-200 shadow-2xs"
                                  />
                                  <div className="min-w-0">
                                    <p className="font-semibold text-slate-900 leading-tight truncate">{item.name}</p>
                                    <p className="text-[10px] font-mono text-slate-400">{item.sku}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-slate-700">{item.category}</td>
                              <td className="py-2.5 px-3 font-medium text-slate-600">{item.unit}</td>
                              <td className="py-2.5 px-3">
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
                              <td className="py-2.5 px-3 font-mono text-slate-500">{item.minStock.toFixed(1)}</td>
                              <td className="py-2.5 px-3">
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
                              <td className="py-2.5 px-3 text-slate-500 text-[11px] whitespace-nowrap">
                                {item.lastPurchase}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedItemId(item.id);
                                    setShowAdjustModal(true);
                                  }}
                                  className="text-slate-400 hover:text-blue-600 p-1 rounded hover:bg-slate-100 transition-colors"
                                  title="Quick Adjust Stock"
                                >
                                  •••
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="p-2.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
                  <span>Showing 1–{filteredItems.length} of {metrics.totalItems} items</span>
                  <div className="flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-xs shadow-2xs">1</span>
                    <span className="text-[11px] text-slate-400 ml-2">Displaying active items</span>
                  </div>
                </div>
              </div>

              {/* INSPECTOR COLUMN (~35% Width) */}
              <aside className="w-full lg:w-[380px] xl:w-[400px] flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden">
                {/* Inspector Header */}
                <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={selectedItem.image}
                      alt={selectedItem.name}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 flex-shrink-0 shadow-2xs"
                    />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 leading-tight truncate">
                        {selectedItem.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        {selectedItem.sku} • {selectedItem.category}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => notify?.(`Item details: ${selectedItem.name} stored in ${selectedItem.location}`, 'info')}
                    className="border border-slate-200 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-xl flex items-center gap-1 hover:bg-white bg-slate-50 cursor-pointer shadow-2xs transition-colors flex-shrink-0"
                  >
                    <Edit className="w-3 h-3 text-slate-500" />
                    <span>Details</span>
                  </button>
                </div>

                {/* Inspector Sub-tabs */}
                <div className="p-1.5 border-b border-slate-200 bg-slate-50/40 flex items-center gap-1 overflow-x-auto scrollbar-none flex-shrink-0">
                  {['Overview', 'Stock History', 'Usage & Consumption', 'Purchase History'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setInspectorTab(tab)}
                      className={`text-xs px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        inspectorTab === tab
                          ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-200/60 font-medium'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Scrollable Inspector Body */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {inspectorTab === 'Overview' && (
                    <>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500 font-medium">Category</span>
                          <span className="font-semibold text-slate-800">{selectedItem.category}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500 font-medium">Unit of Measure</span>
                          <span className="font-semibold text-slate-800">{selectedItem.unit}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500 font-medium">Current Stock</span>
                          <span className="font-bold text-emerald-700 text-sm">
                            {selectedItem.currentStock.toFixed(1)} {selectedItem.unit}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500 font-medium">Minimum Safety Stock</span>
                          <span className="font-semibold text-slate-800">
                            {selectedItem.minStock.toFixed(1)} {selectedItem.unit}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500 font-medium">Purchase Cost (Avg.)</span>
                          <span className="font-semibold text-slate-800">₹ {selectedItem.cost} / {selectedItem.unit}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500 font-medium">Primary Supplier</span>
                          <span className="font-semibold text-slate-800 truncate max-w-[190px]">
                            {selectedItem.supplier}
                          </span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-slate-500 font-medium">Storage Location</span>
                          <span className="font-semibold text-slate-800 truncate max-w-[190px]">
                            {selectedItem.location}
                          </span>
                        </div>
                      </div>

                      {/* 30-Day Stock Trend Sparkline */}
                      <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Stock Trend (Last 30 Days)</span>
                          <span className="text-[10px] text-slate-400 font-medium">Consumption velocity</span>
                        </div>
                        <div className="relative pt-1">
                          <svg viewBox="0 0 320 70" className="w-full h-16 overflow-visible">
                            <defs>
                              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M 10 15 L 80 26 L 150 40 L 220 50 L 290 60 L 290 70 L 10 70 Z"
                              fill="url(#trendGradient)"
                            />
                            <path
                              d="M 10 15 L 80 26 L 150 40 L 220 50 L 290 60"
                              fill="none"
                              stroke="#2563eb"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <circle cx="10" cy="15" r="3.5" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
                            <circle cx="80" cy="26" r="3" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
                            <circle cx="150" cy="40" r="3" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
                            <circle cx="220" cy="50" r="3" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
                            <circle cx="290" cy="60" r="4" fill="#059669" stroke="#fff" strokeWidth="2" />
                          </svg>
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-200/60 mt-1">
                            {selectedItem.trendDates.map((date, i) => (
                              <span key={i}>{date}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {inspectorTab === 'Stock History' && (
                    <div className="space-y-2 text-xs">
                      <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>Stock In (+20.0 {selectedItem.unit})</span>
                          <span className="text-emerald-600 font-mono">16 Sep 03:20 PM</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">Invoice #INV-99824 • Verified by Store Mgr</p>
                      </div>
                      <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>Stock Out (-4.5 {selectedItem.unit})</span>
                          <span className="text-rose-600 font-mono">15 Sep 11:00 AM</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">Main Kitchen daily consumption batch #44</p>
                      </div>
                      <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>Physical Audit Reconcile</span>
                          <span className="text-blue-600 font-mono">10 Sep 09:30 AM</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">Store manager verified count matches ERP</p>
                      </div>
                    </div>
                  )}

                  {inspectorTab === 'Usage & Consumption' && (
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500 font-medium">Main Hot Kitchen</span>
                        <span className="font-bold text-slate-800">62% (18.6 {selectedItem.unit})</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500 font-medium">Room Service Pantry</span>
                        <span className="font-bold text-slate-800">24% (7.2 {selectedItem.unit})</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500 font-medium">Banquet & Catering</span>
                        <span className="font-bold text-slate-800">14% (4.2 {selectedItem.unit})</span>
                      </div>
                    </div>
                  )}

                  {inspectorTab === 'Purchase History' && (
                    <div className="space-y-2 text-xs">
                      <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
                        <div className="flex justify-between font-bold text-slate-800">
                          <span>Inv #FM-9021 (₹ 720)</span>
                          <span className="text-slate-400 font-mono">16 Sep 2026</span>
                        </div>
                        <p className="text-slate-500 text-[11px]">30 {selectedItem.unit} @ ₹ {selectedItem.cost} • Paid Cash</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Actions & Reorder Bottom Card */}
                <div className="p-3 bg-slate-50/70 border-t border-slate-200 space-y-2 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('STOCK_IN')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-1.5 rounded-xl flex-1 cursor-pointer transition-all text-center shadow-2xs"
                    >
                      Stock In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOutItemId(String(selectedItem.id));
                        setActiveTab('STOCK_OUT');
                      }}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-1.5 rounded-xl flex-1 cursor-pointer transition-all text-center shadow-2xs"
                    >
                      Stock Out
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAdjustModal(true)}
                      className="border border-slate-200 hover:bg-white text-slate-700 text-xs font-semibold py-1.5 px-2.5 rounded-xl cursor-pointer transition-all shadow-2xs"
                    >
                      Adjust
                    </button>
                  </div>

                  <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">Suggested Reorder</p>
                      <p className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
                        {selectedItem.suggestedReorder} {selectedItem.unit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPOModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1 shadow-sm cursor-pointer transition-all"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Create PO</span>
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* =======================================================================
         * WORKSTATION 2: POLISHED STOCK IN / GRN WORKSTATION (Tab 2)
         * ======================================================================= */}
        {activeTab === 'STOCK_IN' && (
          <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 overflow-hidden">
            {/* LEFT PANEL: Inward Entry Form (Clean, fits viewport without clipping) */}
            <div className="w-full lg:w-[350px] xl:w-[380px] flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden">
              {/* Form Header */}
              <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 leading-tight">
                      New Stock Inward
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono">
                      GRN-2026-081
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  DRAFT
                </span>
              </div>

              {/* Form Body: Compact flex layout with gap-2.5 */}
              <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5 text-xs">
                {/* 1. Supplier / Vendor */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Select Supplier / Vendor <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={inwardSupplier}
                    onChange={(val) => setInwardSupplier(val)}
                    options={[
                      'M/S Fresh Dairy Supplies',
                      'Chhindwara Agro Farm Direct',
                      'Apex Spirits Ltd',
                      'General Wholesale Store'
                    ]}
                    size="sm"
                    className="w-full"
                  />
                </div>

                {/* 2. Invoice / Challan No */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Invoice / Challan No <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={inwardInvoiceNo}
                    onChange={(e) => setInwardInvoiceNo(e.target.value)}
                    placeholder="e.g. INV-99824"
                    className="w-full text-xs font-semibold px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                  />
                </div>

                {/* 3. Receiving Store & Payment Terms (2-Column Grid) */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Store / Dept
                    </label>
                    <MoliaanSelect
                      value={inwardReceivingStore}
                      onChange={(val) => setInwardReceivingStore(val)}
                      options={[
                        'Central Dry Store',
                        'Cold Storage / Walk-In',
                        'Bar Storage',
                        'General Store'
                      ]}
                      size="sm"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Payment Terms
                    </label>
                    <MoliaanSelect
                      value={inwardPaymentTerms}
                      onChange={(val) => setInwardPaymentTerms(val)}
                      options={[
                        'Cash / Immediate',
                        'Credit (Net 15 Days)',
                        'Credit (Net 30 Days)'
                      ]}
                      size="sm"
                      className="w-full"
                    />
                  </div>
                </div>

                {/* 4. Invoice Date */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Invoice Date
                  </label>
                  <input
                    type="text"
                    value={inwardInvoiceDate}
                    onChange={(e) => setInwardInvoiceDate(e.target.value)}
                    className="w-full text-xs font-semibold px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                  />
                </div>

                {/* 5. Notes / Quality Remarks Textarea (Clean h-16 height) */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Notes & Quality Remarks
                  </label>
                  <textarea
                    value={inwardNotes}
                    onChange={(e) => setInwardNotes(e.target.value)}
                    placeholder="e.g. Quality checked, fresh shipment verified."
                    className="h-16 resize-none text-xs w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 leading-snug"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Inward Item Matrix & Valuation (Col 6 to 12 / ~62% width) */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-w-0">
              {/* Matrix Header */}
              <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">
                    Inward Line Items & Valuation Matrix
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Audit received quantities, supplier rates and GST tax calculations
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-lg shadow-2xs">
                  {inwardRows.length} Items Listed
                </span>
              </div>

              {/* Quick Search & Add SKU Bar above table */}
              <div className="p-2 border-b border-slate-200 bg-slate-50/40 flex items-center justify-between gap-3 flex-shrink-0">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={quickAddSearch}
                    onChange={(e) => setQuickAddSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && quickAddSuggestions.length > 0) {
                        e.preventDefault();
                        handleAddItemRow(quickAddSuggestions[0].sku);
                        setQuickAddSearch('');
                      }
                    }}
                    placeholder="🔍 Type item name or scan barcode to add..."
                    className="w-full bg-white text-xs pl-8 pr-8 py-1.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
                  />
                  {quickAddSearch && (
                    <button
                      type="button"
                      onClick={() => setQuickAddSearch('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}

                  {/* Autocomplete Dropdown */}
                  {quickAddSearch.trim() && quickAddSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl border border-slate-200 shadow-xl z-30 max-h-48 overflow-y-auto divide-y divide-slate-100 animate-in fade-in duration-100">
                      {quickAddSuggestions.map((sug) => (
                        <button
                          key={sug.sku}
                          type="button"
                          onClick={() => {
                            handleAddItemRow(sug.sku);
                            setQuickAddSearch('');
                          }}
                          className="w-full px-3 py-2 flex items-center justify-between hover:bg-emerald-50/60 text-left transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <img src={sug.image} alt={sug.name} className="w-6 h-6 rounded object-cover border border-slate-200" />
                            <div>
                              <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">{sug.name}</p>
                              <p className="text-[10px] font-mono text-slate-400">{sug.sku} • {sug.category}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-slate-700">₹ {sug.cost}/{sug.unit}</span>
                            <span className="text-[10px] block text-emerald-600 font-semibold">+ Add</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Item Row Button */}
                <button
                  type="button"
                  onClick={() => setShowAddItemModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 flex-shrink-0"
                  title="Add Item from Catalog (Ctrl+Enter)"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Add Item Row</span>
                  <kbd className="text-[10px] bg-emerald-700 px-1 py-0.2 rounded font-mono font-normal">Ctrl+↵</kbd>
                </button>
              </div>

              {/* Inward Items Table */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50/90 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3 w-8">#</th>
                      <th className="py-2.5 px-3">Item Name & SKU</th>
                      <th className="py-2.5 px-3 w-28">Received Qty</th>
                      <th className="py-2.5 px-3 w-16">Unit</th>
                      <th className="py-2.5 px-3 w-32">Purchase Rate (₹)</th>
                      <th className="py-2.5 px-3 w-20">Tax (GST %)</th>
                      <th className="py-2.5 px-3 text-right">Line Total (₹)</th>
                      <th className="py-2.5 px-3 w-10 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {inwardRows.map((row, idx) => {
                      const qty = parseFloat(row.receivedQty) || 0;
                      const rate = parseFloat(row.rate) || 0;
                      const lineTotal = qty * rate;

                      return (
                        <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <img
                                src={row.image}
                                alt={row.name}
                                className="w-7 h-7 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                              />
                              <div>
                                <p className="font-bold text-slate-900 leading-tight">{row.name}</p>
                                <p className="text-[10px] font-mono text-slate-400">{row.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={row.receivedQty}
                              onChange={(e) => handleUpdateInwardRow(row.id, 'receivedQty', e.target.value)}
                              className="w-24 text-xs font-bold text-slate-900 px-2 py-1 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-right font-mono"
                            />
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-600">
                            {row.unit}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1">
                              <span className="text-slate-400 font-mono">₹</span>
                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                value={row.rate}
                                onChange={(e) => handleUpdateInwardRow(row.id, 'rate', e.target.value)}
                                className="w-24 text-xs font-bold text-slate-900 px-2 py-1 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-right font-mono"
                              />
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono text-slate-600 font-semibold">{row.gstPct}%</span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            ₹ {lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteInwardRow(row.id)}
                              className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                              title="Delete Item Row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =======================================================================
         * WORKSTATION 3: STOCK OUT & USAGE WORKSTATION (Tab 3)
         * ======================================================================= */}
        {activeTab === 'STOCK_OUT' && (
          <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 overflow-hidden">
            {/* LEFT PANEL: Log Stock Out Form */}
            <div className="w-full lg:w-[380px] xl:w-[420px] flex-shrink-0 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden">
              <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                    <Minus className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Stock Out / Requisition Issue
                    </h2>
                    <p className="text-[11px] text-slate-500 font-mono">
                      VOUCHER: ISS-2026-112
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                  ISSUE
                </span>
              </div>

              <form onSubmit={handleConfirmStockOut} className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
                {/* Target Item Selection */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Select Target Ingredient / Item <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={outItemId}
                    onChange={(val) => setOutItemId(val)}
                    options={items.map((it) => ({
                      value: String(it.id),
                      label: `${it.name} (${it.sku}) • Avail: ${it.currentStock} ${it.unit}`
                    }))}
                    size="md"
                    className="w-full"
                  />
                </div>

                {/* Deduct Quantity */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Quantity to Issue / Deduct <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={outQty}
                    onChange={(e) => setOutQty(e.target.value)}
                    placeholder="e.g. 5.0"
                    className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800"
                  />
                </div>

                {/* Destination Department */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Destination Department / Station <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={outDepartment}
                    onChange={(val) => setOutDepartment(val)}
                    options={[
                      'Main Hot Kitchen',
                      'Room Service Pantry',
                      'Bar & Mocktails',
                      'Staff Cafeteria',
                      'Banquet & Events'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>

                {/* Issue Reason */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Issue Purpose / Reason
                  </label>
                  <MoliaanSelect
                    value={outReason}
                    onChange={(val) => setOutReason(val)}
                    options={[
                      'Kitchen Prep / Daily Cooking',
                      'Room Service Pantry Issue',
                      'Bar & Mocktails Station',
                      'Spillage / Wastage / Expired',
                      'Staff Cafeteria Meal Prep'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>

                {/* Remarks */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Requisition Slip & Chef Remarks
                  </label>
                  <input
                    type="text"
                    value={outNotes}
                    onChange={(e) => setOutNotes(e.target.value)}
                    placeholder="e.g. Requisition #REQ-402, authorized by Head Chef"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800"
                  />
                </div>
              </form>

              <div className="p-3 bg-slate-50/70 border-t border-slate-200 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleConfirmStockOut}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95"
                >
                  <Minus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Confirm & Issue Stock Out (F8)</span>
                </button>
              </div>
            </div>

            {/* RIGHT PANEL: Department Utilization & Recent Activity */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-w-0">
              <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-tight">
                    Department Consumption Log & Utilization Breakdown
                  </h3>
                  <p className="text-xs text-slate-500">
                    Live department allocation analytics and recent stock deductions
                  </p>
                </div>
              </div>

              {/* Department Percentage Cards */}
              <div className="p-3 border-b border-slate-200 bg-slate-50/40 grid grid-cols-3 gap-3 flex-shrink-0">
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Main Hot Kitchen</span>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">62%</p>
                  <span className="text-[10px] text-emerald-600 font-semibold">18.6 Kg daily avg</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Room Service Pantry</span>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">24%</p>
                  <span className="text-[10px] text-blue-600 font-semibold">7.2 Kg daily avg</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Banquet & Catering</span>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">14%</p>
                  <span className="text-[10px] text-amber-600 font-semibold">4.2 Kg daily avg</span>
                </div>
              </div>

              {/* Recent Logs Table */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50/90 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3 w-8">#</th>
                      <th className="py-2.5 px-3">Item Name</th>
                      <th className="py-2.5 px-3">Quantity Deducted</th>
                      <th className="py-2.5 px-3">Destination Dept</th>
                      <th className="py-2.5 px-3">Reason</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3 text-right">Authorized By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {recentOutLogs.map((log, idx) => (
                      <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{log.item}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-rose-600">
                          -{log.qty} {log.unit}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{log.dept}</td>
                        <td className="py-2.5 px-3 text-slate-600">{log.reason}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">{log.time}</td>
                        <td className="py-2.5 px-3 text-right text-slate-600 font-medium">{log.user}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =======================================================================
         * WORKSTATION 4: STOCK AUDIT & RECONCILIATION WORKSTATION (Tab 4)
         * ======================================================================= */}
        {activeTab === 'AUDIT' && (
          <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-h-0">
            {/* Header Strip */}
            <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900 leading-tight flex items-center gap-2">
                  <span>Stock Audit & Physical Reconciliation Workstation</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold">
                    VARIANCE ANALYSIS
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Verify physical shelf count against system recorded quantities to resolve discrepancies
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Filter audit items..."
                  className="bg-white text-xs px-3 py-1.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveAuditReconciliations}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Reconciliations (F8)</span>
                </button>
              </div>
            </div>

            {/* Reconciliation Table */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50/90 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                  <tr>
                    <th className="py-2.5 px-3 w-8">#</th>
                    <th className="py-2.5 px-3">Item Name & SKU</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">System Stock</th>
                    <th className="py-2.5 px-3 w-36">Physical Count</th>
                    <th className="py-2.5 px-3">Variance</th>
                    <th className="py-2.5 px-3">Valuation Impact (₹)</th>
                    <th className="py-2.5 px-3">Audit Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {items
                    .filter((it) => {
                      if (!auditSearch.trim()) return true;
                      const q = auditSearch.toLowerCase();
                      return it.name.toLowerCase().includes(q) || it.sku.toLowerCase().includes(q);
                    })
                    .map((item, idx) => {
                      const physical = parseFloat(auditCounts[item.id]) || 0;
                      const variance = Math.round((physical - item.currentStock) * 10) / 10;
                      const impact = variance * item.cost;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-7 h-7 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                              />
                              <div>
                                <p className="font-bold text-slate-900 leading-tight">{item.name}</p>
                                <p className="text-[10px] font-mono text-slate-400">{item.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">{item.category}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                            {item.currentStock.toFixed(1)} {item.unit}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="0.1"
                                min="0"
                                value={auditCounts[item.id] ?? item.currentStock}
                                onChange={(e) => handleUpdateAuditCount(item.id, e.target.value)}
                                className="w-24 text-xs font-bold text-slate-900 px-2 py-1 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-right font-mono"
                              />
                              <span className="text-slate-500 font-medium text-[11px]">{item.unit}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`font-mono font-bold text-xs ${
                                variance === 0
                                  ? 'text-slate-400'
                                  : variance > 0
                                  ? 'text-emerald-600'
                                  : 'text-rose-600'
                              }`}
                            >
                              {variance > 0 ? `+${variance}` : variance} {item.unit}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            ₹ {Math.abs(impact).toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                variance === 0
                                  ? 'bg-slate-100 text-slate-700 border border-slate-200'
                                  : variance > 0
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  variance === 0
                                    ? 'bg-slate-400'
                                    : variance > 0
                                    ? 'bg-emerald-600'
                                    : 'bg-rose-600'
                                }`}
                              />
                              <span>{variance === 0 ? 'Matched' : variance > 0 ? 'Surplus' : 'Shortage'}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                handleUpdateAuditCount(item.id, item.currentStock);
                                notify?.(`Reset audit count for ${item.name}`, 'info');
                              }}
                              className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              Reset
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Reconciliation Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-600 flex-shrink-0">
              <span className="font-medium">
                Tip: Press <b className="font-mono text-slate-800">F8</b> to synchronize system counts with physical verified counts.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('INVENTORY')}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleSaveAuditReconciliations}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Apply All Reconciliations (F8)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* =========================================================================
       * 4. UNIFIED PINNED BOTTOM BAR (Merges Accounting Summary & Hotkey Hints)
       * ========================================================================= */}
      <footer className="h-12 bg-white border-t border-slate-200 px-4 flex items-center justify-between flex-shrink-0 select-none shadow-xs z-20">
        {activeTab === 'STOCK_IN' ? (
          <>
            {/* Left side: Keyboard hints */}
            <div className="flex items-center gap-2.5 text-xs text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700 text-[10px]">F1</kbd>
                <span>Inventory</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700 text-[10px]">Ctrl+↵</kbd>
                <span>Add Row</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700 text-[10px]">Esc</kbd>
                <span>Clear</span>
              </span>
            </div>

            {/* Right side: Accounting Numbers & Action Triggers */}
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-3">
                <span className="text-slate-500">
                  Subtotal: <b className="font-mono text-slate-800">₹ {inwardAccounting.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-500">
                  Tax (5%): <b className="font-mono text-slate-800">₹ {inwardAccounting.gst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                </span>
                <span className="text-slate-300">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 font-semibold">Net Inward:</span>
                  <span className="font-mono font-black text-emerald-700 bg-emerald-100/80 border border-emerald-300 px-2.5 py-0.5 rounded-lg text-sm shadow-2xs">
                    ₹ {inwardAccounting.netAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  type="button"
                  onClick={handleClearInwardEntry}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer shadow-2xs transition-all active:scale-95"
                >
                  Clear Entry (Esc)
                </button>

                <button
                  type="button"
                  onClick={handleConfirmPostStockIn}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 ring-2 ring-emerald-600/20"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Confirm & Post Stock In (F8)</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Standard status strip for other tabs */}
            <div className="flex items-center gap-2 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-mono text-slate-500">
                System Ready • Multi-Store Inventory Engine • Zero Viewport Scroll
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">F1</kbd> Stock Inventory</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">F2</kbd> Stock In / GRN</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">F3</kbd> Stock Out</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">F4</kbd> Audit</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">F8</kbd> Post Action</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">F9</kbd> Reports</span>
              <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-700">Esc</kbd> Reset</span>
            </div>
          </>
        )}
      </footer>

      {/* =========================================================================
       * MODAL 1: ADD ITEM TO INWARD TABLE
       * ========================================================================= */}
      {showAddItemModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Line Item to Inward Entry</h3>
                  <p className="text-xs text-slate-500">Pick raw ingredient or supply from inventory catalog</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddItemModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Catalog Item to Add</label>
                <MoliaanSelect
                  value={modalItemToAdd}
                  onChange={(val) => setModalItemToAdd(val)}
                  options={items.map((it) => ({
                    value: it.sku,
                    label: `${it.name} (${it.sku}) • ₹ ${it.cost}/${it.unit}`
                  }))}
                  size="md"
                  className="w-full"
                />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddItemModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => handleAddItemRow(modalItemToAdd)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-1 cursor-pointer shadow-xs"
                >
                  Add to Inward Matrix
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: QUICK ADJUST MODAL
       * ========================================================================= */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Physical Stock Reconciliation</h3>
                  <p className="text-xs text-slate-500">Reconcile physical count with ERP system records</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdjustModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickAdjustSubmit} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{selectedItem.name}</p>
                  <p className="text-[11px] text-slate-500">
                    System Recorded: <b className="text-slate-800">{selectedItem.currentStock} {selectedItem.unit}</b>
                  </p>
                </div>
                <img src={selectedItem.image} alt={selectedItem.name} className="w-9 h-9 rounded-lg object-cover" />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  New Verified Physical Count ({selectedItem.unit}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  autoFocus
                  value={quickAdjustQty}
                  onChange={(e) => setQuickAdjustQty(e.target.value)}
                  placeholder={`Current recorded is ${selectedItem.currentStock}`}
                  className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Reason for Adjustment</label>
                <MoliaanSelect
                  value={quickAdjustReason}
                  onChange={(val) => setQuickAdjustReason(val)}
                  options={[
                    'Physical Count Reconciliation Audit',
                    'Damaged Stock Write-off',
                    'Supplier Bonus / Replacement',
                    'Previous Clerical Entry Error'
                  ]}
                  size="md"
                />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs"
                >
                  Save Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: CREATE PURCHASE ORDER (PO) MODAL
       * ========================================================================= */}
      {showPOModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Create Purchase Order</h3>
                  <p className="text-xs text-slate-500">Draft PO for supplier replenishment</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPOModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-sm">{selectedItem.name}</span>
                  <span className="font-mono text-xs font-bold text-blue-600">PO-2026-089</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Suggested Order: <b>{selectedItem.suggestedReorder} {selectedItem.unit}</b></span>
                  <span>Est. Cost: <b>₹ {(selectedItem.suggestedReorder * selectedItem.cost).toLocaleString()}</b></span>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Target Supplier</label>
                <input
                  type="text"
                  readOnly
                  value={selectedItem.supplier}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Delivery Destination</label>
                <input
                  type="text"
                  readOnly
                  value="Moliaan Fine-Dine • Main Kitchen Receiving Dock"
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPOModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    notify?.(`Purchase Order PO-2026-089 created for ${selectedItem.name} and dispatched to ${selectedItem.supplier}`, 'success');
                    setShowPOModal(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs"
                >
                  Send PO to Supplier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: REPORTS & VALUATION MODAL (F9)
       * ========================================================================= */}
      {showReportsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Inventory Valuation & Reports</h3>
                  <p className="text-xs text-slate-500">Live analytics for F&B food cost & stock health</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReportsModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Monthly Food Cost %</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">29.4%</p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Optimal range (28% - 32%)</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Total SKU Inventory</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">256 Items</p>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">Across 8 main categories</p>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Smart Automated Reordering Active</span>
                </p>
                <p className="text-[11px] text-blue-700 leading-relaxed">
                  18 items are currently below safety threshold. POs are batch-grouped by primary suppliers (Fresh Mart, Kisan Mandi, Amul Depot).
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportsModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer"
                >
                  Close (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    notify?.('Exported Full Inventory Valuation CSV to Downloads!', 'success');
                    setShowReportsModal(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs"
                >
                  Export CSV Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryModule;
