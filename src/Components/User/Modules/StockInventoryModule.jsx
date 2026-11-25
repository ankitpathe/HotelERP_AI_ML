import MobileHeroSection from '../../Common/MobileHeroSection';
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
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
  ArrowLeft,
  ShieldAlert,
  ClipboardCheck,
  SlidersHorizontal,
  Clock,
  CheckCircle2,
  Wrench,
  CreditCard,
  Percent,
  Truck,
  Edit2,
  Trash2
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';
import { reconcileInventoryCatalog } from '../../../Services/stockTransactionService.js';

/* =========================================================================
 * AUTHENTIC FOOD & INVENTORY ITEM PHOTOS
 * ========================================================================= */
const ITEM_PHOTOS = {
  tomato: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=120&q=80',
  onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=120&q=80',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=120&q=80',
  oil: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=120&q=80',
  rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=120&q=80',
  jeera: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=120&q=80',
  chicken: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=120&q=80',
  masala: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=120&q=80',
  milk: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=120&q=80',
  bread: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=120&q=80',
  towel: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=120&q=80',
  linen: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=120&q=80'
};

/* =========================================================================
 * INITIAL 10 DETAILED INVENTORY ITEMS (Master ERP Reference Catalog)
 * ========================================================================= */
const INITIAL_ITEMS = [
  {
    id: 1,
    sku: 'VEG001',
    name: 'Tomato',
    department: 'Kitchen / F&B',
    category: 'Vegetables',
    unit: 'Kg',
    currentStock: 12.5,
    minStock: 10.0,
    optimalStock: 50.0,
    cost: 24,
    status: 'In Stock',
    lastPurchase: '16 Sep 2026',
    supplier: 'Fresh Mart Supply Co.',
    location: 'Vegetable Bin',
    gstSlab: '0% (Nil / Exempted)',
    hsnCode: '0702',
    image: ITEM_PHOTOS.tomato
  },
  {
    id: 2,
    sku: 'VEG002',
    name: 'Onion',
    department: 'Kitchen / F&B',
    category: 'Vegetables',
    unit: 'Kg',
    currentStock: 6.0,
    minStock: 10.0,
    optimalStock: 40.0,
    cost: 28,
    status: 'Low Stock',
    lastPurchase: '16 Sep 2026',
    supplier: 'Kisan Mandi Hub',
    location: 'Vegetable Bin',
    gstSlab: '0% (Nil / Exempted)',
    hsnCode: '0703',
    image: ITEM_PHOTOS.onion
  },
  {
    id: 3,
    sku: 'DAI001',
    name: 'Paneer',
    department: 'Kitchen / F&B',
    category: 'Dairy',
    unit: 'Kg',
    currentStock: 2.0,
    minStock: 5.0,
    optimalStock: 20.0,
    cost: 320,
    status: 'Low Stock',
    lastPurchase: '15 Sep 2026',
    supplier: 'Amul Dairy Depot',
    location: 'Cold Storage / Deep Freezer',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '0406',
    image: ITEM_PHOTOS.paneer
  },
  {
    id: 4,
    sku: 'OIL001',
    name: 'Cooking Oil',
    department: 'Kitchen / F&B',
    category: 'Oil & Ghee',
    unit: 'Ltr',
    currentStock: 18.0,
    minStock: 10.0,
    optimalStock: 60.0,
    cost: 145,
    status: 'In Stock',
    lastPurchase: '14 Sep 2026',
    supplier: 'Fortune Distributors',
    location: 'Dry Pantry Shelf',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '1507',
    image: ITEM_PHOTOS.oil
  },
  {
    id: 5,
    sku: 'GRN001',
    name: 'Basmati Rice',
    department: 'Kitchen / F&B',
    category: 'Grains',
    unit: 'Kg',
    currentStock: 45.0,
    minStock: 20.0,
    optimalStock: 100.0,
    cost: 85,
    status: 'In Stock',
    lastPurchase: '12 Sep 2026',
    supplier: 'Royal Grain Mills',
    location: 'Dry Pantry Shelf',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '1006',
    image: ITEM_PHOTOS.rice
  },
  {
    id: 6,
    sku: 'SPI001',
    name: 'Jeera (Cumin)',
    department: 'Kitchen / F&B',
    category: 'Spices',
    unit: 'Kg',
    currentStock: 1.0,
    minStock: 5.0,
    optimalStock: 15.0,
    cost: 420,
    status: 'Low Stock',
    lastPurchase: '10 Sep 2026',
    supplier: 'MDH Spices Agency',
    location: 'Dry Pantry Shelf',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '0909',
    image: ITEM_PHOTOS.jeera
  },
  {
    id: 7,
    sku: 'NON001',
    name: 'Chicken',
    department: 'Kitchen / F&B',
    category: 'Non-Veg',
    unit: 'Kg',
    currentStock: 0.0,
    minStock: 5.0,
    optimalStock: 25.0,
    cost: 210,
    status: 'Out of Stock',
    lastPurchase: '12 Sep 2026',
    supplier: 'Premium Poultry Farm',
    location: 'Cold Storage / Deep Freezer',
    gstSlab: '0% (Nil / Exempted)',
    hsnCode: '0207',
    image: ITEM_PHOTOS.chicken
  },
  {
    id: 8,
    sku: 'SPI002',
    name: 'Kadai Paneer Masala',
    department: 'Kitchen / F&B',
    category: 'Spices',
    unit: 'Kg',
    currentStock: 8.0,
    minStock: 5.0,
    optimalStock: 20.0,
    cost: 380,
    status: 'In Stock',
    lastPurchase: '11 Sep 2026',
    supplier: 'MDH Spices Agency',
    location: 'Dry Pantry Shelf',
    gstSlab: '12% (Prepared Food / Dairy / Processed)',
    hsnCode: '2103',
    image: ITEM_PHOTOS.masala
  },
  {
    id: 9,
    sku: 'DAI002',
    name: 'Milk',
    department: 'Kitchen / F&B',
    category: 'Dairy',
    unit: 'Ltr',
    currentStock: 24.0,
    minStock: 15.0,
    optimalStock: 50.0,
    cost: 60,
    status: 'In Stock',
    lastPurchase: '16 Sep 2026',
    supplier: 'Mother Dairy Local',
    location: 'Cold Storage / Deep Freezer',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '0401',
    image: ITEM_PHOTOS.milk
  },
  {
    id: 10,
    sku: 'BAK001',
    name: 'Bread',
    department: 'Kitchen / F&B',
    category: 'Bakery',
    unit: 'Pieces / Nos',
    currentStock: 8.0,
    minStock: 20.0,
    optimalStock: 40.0,
    cost: 45,
    status: 'Low Stock',
    lastPurchase: '15 Sep 2026',
    supplier: 'Golden Crust Bakery',
    location: 'Dry Pantry Shelf',
    gstSlab: '0% (Nil / Exempted)',
    hsnCode: '1905',
    image: ITEM_PHOTOS.bread
  },
  {
    id: 11,
    sku: 'TOI001',
    name: 'Luxury Toiletries Kit (5-in-1)',
    department: 'Housekeeping & Linen',
    category: 'Guest Toiletries',
    unit: 'Boxes',
    currentStock: 14.0,
    minStock: 50.0,
    optimalStock: 100.0,
    cost: 45,
    status: 'Low Stock',
    lastPurchase: '12 Sep 2026',
    supplier: 'Kavita Hospitality Supplies',
    location: 'Housekeeping Linen Closet',
    gstSlab: '18% (Standard / Toiletries / Chemicals)',
    hsnCode: '3307',
    image: ITEM_PHOTOS.towel
  },
  {
    id: 12,
    sku: 'LIN001',
    name: 'King Size Cotton Bedsheets (White)',
    department: 'Housekeeping & Linen',
    category: 'Bed Linen',
    unit: 'Pieces / Nos',
    currentStock: 18.0,
    minStock: 40.0,
    optimalStock: 80.0,
    cost: 420,
    status: 'Low Stock',
    lastPurchase: '10 Sep 2026',
    supplier: 'Bombay Dyeing Hotelier',
    location: 'Housekeeping Linen Closet',
    gstSlab: '12% (Prepared Food / Dairy / Processed)',
    hsnCode: '6302',
    image: ITEM_PHOTOS.linen
  },
  {
    id: 13,
    sku: 'BEV001',
    name: 'Arabica Coffee Pods (Box of 100)',
    department: 'Kitchen / F&B',
    category: 'Beverages & Syrups',
    unit: 'Boxes',
    currentStock: 3.0,
    minStock: 10.0,
    optimalStock: 25.0,
    cost: 750,
    status: 'Low Stock',
    lastPurchase: '14 Sep 2026',
    supplier: 'General Wholesale Store',
    location: 'Dry Pantry Shelf',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '0901',
    image: ITEM_PHOTOS.oil
  },
  {
    id: 14,
    sku: 'STA001',
    name: 'Keycard RFID Envelopes',
    department: 'Front Office / Stationeries',
    category: 'Key Cards & Wallets',
    unit: 'Pieces / Nos',
    currentStock: 65.0,
    minStock: 200.0,
    optimalStock: 500.0,
    cost: 2.5,
    status: 'Low Stock',
    lastPurchase: '08 Sep 2026',
    supplier: 'General Wholesale Store',
    location: 'Front Desk Storage',
    gstSlab: '18% (Standard / Toiletries / Chemicals)',
    hsnCode: '4817',
    image: ITEM_PHOTOS.towel
  }
];

/* =========================================================================
 * INDIAN HOSPITALITY ERP CLASSIFICATIONS & DEPARTMENTS
 * ========================================================================= */
const DEPARTMENT_CATEGORIES = {
  'Kitchen / F&B': [
    'Vegetables',
    'Dairy',
    'Oil & Ghee',
    'Grains',
    'Spices',
    'Non-Veg',
    'Bakery',
    'Sauces & Condiments',
    'Beverages & Syrups',
    'Frozen Foods'
  ],
  'Housekeeping & Linen': [
    'Bed Linen',
    'Bath Towels & Robes',
    'Guest Toiletries',
    'Cleaning Chemicals',
    'Paper & Disposables',
    'Room Amenities',
    'Laundry Supplies'
  ],
  'Bar & Brewery': [
    'Spirits & Liquor',
    'Wines',
    'Beer & Cider',
    'Mixers & Sodas',
    'Syrups & Bitters',
    'Bar Garnishes & Glassware'
  ],
  'Maintenance & Engineering': [
    'Electrical Spares',
    'Plumbing Supplies',
    'HVAC & Air Conditioning',
    'Hardware & Tools',
    'Paints & Adhesives',
    'Safety & Fire Equipment'
  ],
  'Front Desk Stationery': [
    'Key Cards & Wallets',
    'Printed Stationery',
    'Computer Consumables',
    'Office Supplies',
    'Guest Folios & Envelopes'
  ]
};

const DEPARTMENT_SKU_PREFIX = {
  'Kitchen / F&B': 'KTCH',
  'Housekeeping & Linen': 'HSKP',
  'Bar & Brewery': 'BAR',
  'Maintenance & Engineering': 'ENG',
  'Front Desk Stationery': 'FDSK'
};

const GST_SLABS = [
  '0% (Nil / Exempted)',
  '5% (Basic Food / Fresh Produce)',
  '12% (Prepared Food / Dairy / Processed)',
  '18% (Standard / Toiletries / Chemicals)',
  '28% (Luxury / Aerated Drinks)'
];

const MEASUREMENT_UNITS = [
  'Kg',
  'Gram',
  'Litre',
  'Millilitre',
  'Pieces / Nos',
  'Packets / Box',
  'Bundle'
];

const STORAGE_AREAS = [
  'Cold Storage / Deep Freezer',
  'Dry Pantry Shelf',
  'Vegetable Bin',
  'Linen Room Rack',
  'Chemical Cabinet',
  'Bar Backstock Shelf',
  'Engineering Workshop',
  'Front Office Store'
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
  'Bombay Dyeing Hotelier',
  'Kavita Hospitality Supplies',
  'Metro Cash & Carry',
  'General Wholesale Store'
];

const DEPARTMENTS_LIST = [
  'Main Kitchen',
  'Bar',
  'Room Service',
  'Bakery',
  'Housekeeping / Cleaning',
  'Damaged / Expired Wastage'
];

const CATEGORIES_FILTER_LIST = [
  'All Categories',
  'Vegetables',
  'Dairy',
  'Oil & Ghee',
  'Grains',
  'Spices',
  'Non-Veg',
  'Bakery',
  'Bed Linen',
  'Bath Towels & Robes',
  'Guest Toiletries',
  'Cleaning Chemicals',
  'Spirits & Liquor',
  'Electrical Spares',
  'Key Cards & Wallets'
];

const PAYMENT_MODES = [
  'Cash',
  'Bank Transfer / UPI',
  'Vendor Credit (AP)',
  'Cheque / DD'
];

export const StockInventoryModule = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useHotelContext();

  // Registry Master Items State with localStorage sync (moliaan_inventory_items)
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_inventory_stock');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingSkus = new Set(parsed.map((i) => (i.sku || '').toLowerCase()));
          const missingInitial = INITIAL_ITEMS.filter((it) => !existingSkus.has(it.sku.toLowerCase()));
          const combined = missingInitial.length > 0 ? [...parsed, ...missingInitial] : parsed;
          const { items: reconciled, mutated } = reconcileInventoryCatalog(combined);
          if (mutated || missingInitial.length > 0) {
            localStorage.setItem('moliaan_inventory_items', JSON.stringify(reconciled));
            localStorage.setItem('moliaan_inventory_stock', JSON.stringify(reconciled));
          }
          return reconciled;
        }
      }
    } catch (e) {
      console.error(e);
    }
    const { items: seeded } = reconcileInventoryCatalog(INITIAL_ITEMS);
    try {
      localStorage.setItem('moliaan_inventory_items', JSON.stringify(seeded));
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(seeded));
    } catch (e) {}
    return seeded;
  });

  // Dynamic Categories from Settings
  const [settingsCategories, setSettingsCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.stockCategories && Array.isArray(parsed.stockCategories)) {
          return parsed.stockCategories.map((c) => c.name).filter(Boolean);
        }
      }
    } catch (e) {}
    return [];
  });

  // Real-time synchronization across browser tabs and other ERP modules
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_inventory_stock');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setItems(parsed);
        }
        const sSettings = localStorage.getItem('moliaan_inventory_settings');
        if (sSettings) {
          const parsed = JSON.parse(sSettings);
          if (parsed.stockCategories && Array.isArray(parsed.stockCategories)) {
            setSettingsCategories(parsed.stockCategories.map((c) => c.name).filter(Boolean));
          }
        }
      } catch (e) {}
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('moliaan_inventory_update', handleStorageChange);
    window.addEventListener('moliaan_inventory_updated', handleStorageChange);
    window.addEventListener('moliaan:recipe-deducted', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('moliaan_inventory_update', handleStorageChange);
      window.removeEventListener('moliaan_inventory_updated', handleStorageChange);
      window.removeEventListener('moliaan:recipe-deducted', handleStorageChange);
    };
  }, []);

  // Compute all available categories dynamically
  const allCategories = useMemo(() => {
    const set = new Set();
    [
      'Vegetables',
      'Dairy',
      'Oil & Ghee',
      'Grains',
      'Spices',
      'Non-Veg',
      'Bakery',
      'Bed Linen',
      'Bath Towels & Robes',
      'Guest Toiletries',
      'Cleaning Chemicals',
      'Spirits & Liquor',
      'Electrical Spares',
      'Key Cards & Wallets'
    ].forEach((c) => set.add(c));

    settingsCategories.forEach((c) => set.add(c));
    items.forEach((it) => {
      if (it.category) set.add(it.category);
    });
    return Array.from(set);
  }, [items, settingsCategories]);

  const categoriesFilterList = useMemo(() => {
    return ['All Categories', ...allCategories];
  }, [allCategories]);

  // Compute all available suppliers dynamically
  const allSuppliers = useMemo(() => {
    const set = new Set(SUPPLIERS_LIST);
    try {
      const saved = localStorage.getItem('moliaan_erp_suppliers');
      if (saved) {
        const list = JSON.parse(saved);
        if (Array.isArray(list)) {
          list.forEach((s) => {
            if (s.name) set.add(s.name);
          });
        }
      }
    } catch (e) {}
    return Array.from(set);
  }, []);

  // Track Purchases MTD & Kitchen Consumption with localStorage persistence
  const [purchasesMTD, setPurchasesMTD] = useState(() => {
    try {
      const val = localStorage.getItem('moliaan_inventory_purchases_mtd');
      if (val) return parseFloat(val);
    } catch (e) {
      console.error(e);
    }
    return 48320;
  });

  const [kitchenConsumption, setKitchenConsumption] = useState(() => {
    try {
      const val = localStorage.getItem('moliaan_inventory_kitchen_consumption');
      if (val) return parseFloat(val);
    } catch (e) {
      console.error(e);
    }
    return 37450;
  });

  // Table selection & search states
  const [selectedItemId, setSelectedItemId] = useState(1);
  const [selectedCheckboxIds, setSelectedCheckboxIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [tableRowIdx, setTableRowIdx] = useState(0);

  // Modals & Bottom Sheets State
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [showStockOutModal, setShowStockOutModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editModalTab, setEditModalTab] = useState('details'); // 'details' | 'audit'
  const [showAddItemModal, setShowAddItemModal] = useState(false);

  // Stock In Form State (F2)
  const [stockInItemId, setStockInItemId] = useState(null);
  const [stockInSku, setStockInSku] = useState('');
  const [stockInQty, setStockInQty] = useState('');
  const [stockInRate, setStockInRate] = useState('');
  const [stockInSupplier, setStockInSupplier] = useState('');
  const [stockInInvoiceNo, setStockInInvoiceNo] = useState('');
  const [stockInPaymentMode, setStockInPaymentMode] = useState('Vendor Credit (AP)');
  const [stockInTotalCost, setStockInTotalCost] = useState('');
  const [stockInBatchNo, setStockInBatchNo] = useState('');
  const [stockInExpiryDate, setStockInExpiryDate] = useState('');

  // Stock Out Form State (F3)
  const [stockOutItemId, setStockOutItemId] = useState(null);
  const [stockOutSku, setStockOutSku] = useState('');
  const [stockOutQty, setStockOutQty] = useState('');
  const [stockOutDepartment, setStockOutDepartment] = useState('Main Kitchen');
  const [stockOutStaffName, setStockOutStaffName] = useState('Chef Suresh');

  // Edit / Audit Form State (F4 & Row Edit)
  const [editForm, setEditForm] = useState({
    id: null,
    sku: '',
    name: '',
    brand: '',
    department: 'Kitchen / F&B',
    category: 'Vegetables',
    customCategory: '',
    isCustomCategory: false,
    unit: 'Kg',
    cost: '0',
    sellingPrice: '0',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '',
    currentStock: '0',
    minStock: '5',
    optimalStock: '20',
    suggestedReorder: '10',
    location: STORAGE_AREAS[0],
    supplier: SUPPLIERS_LIST[0],
    barcode: '',
    isPerishable: false,
    shelfLifeDays: '7',
    expiryBufferDays: '3'
  });
  const [auditSku, setAuditSku] = useState('');
  const [auditPhysicalCount, setAuditPhysicalCount] = useState('');
  const [auditReason, setAuditReason] = useState('Physical Count Discrepancy');
  const [auditNotes, setAuditNotes] = useState('');

  // Enterprise Add New Item Form State
  const [newItemForm, setNewItemForm] = useState({
    name: '',
    department: 'Kitchen / F&B',
    category: 'Vegetables',
    customCategory: '',
    isCustomCategory: false,
    sku: 'SKU-KTCH-1802',
    unit: 'Kg',
    cost: '50',
    gstSlab: '5% (Basic Food / Fresh Produce)',
    hsnCode: '',
    currentStock: '0.0',
    minStock: '5.0',
    optimalStock: '50.0',
    location: STORAGE_AREAS[0],
    isPerishable: false,
    shelfLifeDays: '7',
    expiryBufferDays: '3',
    supplier: SUPPLIERS_LIST[0]
  });

  // Refs for keyboard management & focus control
  const searchInputRef = useRef(null);
  const itemNameInputRef = useRef(null);
  const tableRowsRef = useRef([]);

  // Auto-focus Item Name when Add Item Modal opens
  useEffect(() => {
    if (showAddItemModal) {
      const timer = setTimeout(() => {
        itemNameInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [showAddItemModal]);

  // Support ?tab=stock-in or ?action=stock-in URL parameter
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'stock-in' || params.get('action') === 'stock-in') {
        const itemToUse = items[0];
        if (itemToUse) {
          setStockInItemId(itemToUse.id);
          setStockInSku(itemToUse.sku);
          setStockInRate(String(itemToUse.cost || ''));
          setStockInSupplier(itemToUse.supplier || SUPPLIERS_LIST[0]);
        }
        setShowStockInModal(true);
      }
    } catch (e) {}
  }, [items]);

  // Selected item object reference
  const selectedItem = useMemo(() => {
    return items.find((it) => it.id === selectedItemId) || items[0];
  }, [items, selectedItemId]);

  // Current selected item for Stock In modal
  const currentStockInItem = useMemo(() => {
    if (stockInItemId) {
      return items.find((it) => it.id === stockInItemId) || null;
    }
    if (stockInSku) {
      return items.find((it) => it.sku === stockInSku) || null;
    }
    return items[0] || null;
  }, [items, stockInItemId, stockInSku]);

  // Ref & 2D Grid Keyboard Navigation for Stock In Modal
  const stockInFormRef = useRef(null);

  const handleCloseStockInModal = useCallback(() => {
    setShowStockInModal(false);
    try {
      if (searchParams.get('action') || searchParams.get('tab') || searchParams.get('highlight')) {
        setSearchParams({}, { replace: true });
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) {}
  }, [searchParams, setSearchParams]);

  // Auto-focus first field or quantity in Stock In Modal when opened
  useEffect(() => {
    if (showStockInModal) {
      const timer = setTimeout(() => {
        if (!stockInFormRef.current) return;
        const target = currentStockInItem
          ? stockInFormRef.current.querySelector('[data-row="1"][data-col="0"]')
          : stockInFormRef.current.querySelector('[data-row="0"][data-col="0"]');
        if (target) {
          target.focus();
          if (target.tagName === 'INPUT' && typeof target.select === 'function') {
            target.select();
          }
        }
      }, 70);
      return () => clearTimeout(timer);
    }
  }, [showStockInModal, currentStockInItem]);

  // 2D Arrow Keys & Enter Key Grid Navigation for Stock In Modal
  const handleStockInFormKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      handleCloseStockInModal();
      return;
    }

    const target = e.target;
    // Don't intercept dropdown when open
    if (target.getAttribute('aria-expanded') === 'true') return;

    const activeEl = target.closest('[data-row]');
    if (!activeEl) return;

    const row = parseInt(activeEl.getAttribute('data-row'), 10);
    const col = parseInt(activeEl.getAttribute('data-col'), 10);

    const rowConfigs = [
      1, // row 0: item (1 col)
      2, // row 1: qty, rate (2 cols)
      2, // row 2: supplier, invoice (2 cols)
      2, // row 3: payment, cost (2 cols)
      2, // row 4: batch, expiry (2 cols)
      2  // row 5: cancel, submit (2 cols)
    ];

    const focusNavTarget = (targetRow, targetCol) => {
      if (!stockInFormRef.current) return;
      const el = stockInFormRef.current.querySelector(`[data-row="${targetRow}"][data-col="${targetCol}"]`);
      if (el) {
        el.focus();
        if (el.tagName === 'INPUT' && el.type !== 'date' && typeof el.select === 'function') {
          el.select();
        }
      }
    };

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextRow = Math.min(rowConfigs.length - 1, row + 1);
      const nextCol = Math.min(rowConfigs[nextRow] - 1, col);
      focusNavTarget(nextRow, nextCol);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevRow = Math.max(0, row - 1);
      const prevCol = Math.min(rowConfigs[prevRow] - 1, col);
      focusNavTarget(prevRow, prevCol);
    } else if (e.key === 'ArrowRight') {
      if (
        target.tagName === 'INPUT' &&
        target.type === 'text' &&
        target.selectionStart !== null &&
        target.selectionStart !== target.value.length
      ) {
        return;
      }
      if (col < rowConfigs[row] - 1) {
        e.preventDefault();
        focusNavTarget(row, col + 1);
      } else if (row < rowConfigs.length - 1) {
        e.preventDefault();
        focusNavTarget(row + 1, 0);
      }
    } else if (e.key === 'ArrowLeft') {
      if (
        target.tagName === 'INPUT' &&
        target.type === 'text' &&
        target.selectionStart !== null &&
        target.selectionStart !== 0
      ) {
        return;
      }
      if (col > 0) {
        e.preventDefault();
        focusNavTarget(row, col - 1);
      } else if (row > 0) {
        e.preventDefault();
        focusNavTarget(row - 1, rowConfigs[row - 1] - 1);
      }
    } else if (e.key === 'Enter') {
      if (target.tagName === 'BUTTON' || (row === 5 && col === 1)) {
        return;
      }
      e.preventDefault();
      if (col < rowConfigs[row] - 1) {
        focusNavTarget(row, col + 1);
      } else if (row < rowConfigs.length - 1) {
        focusNavTarget(row + 1, 0);
      }
    }
  };

  // Current selected item for Stock Out modal
  const currentStockOutItem = useMemo(() => {
    if (stockOutItemId) {
      return items.find((it) => it.id === stockOutItemId) || null;
    }
    if (stockOutSku) {
      return items.find((it) => it.sku === stockOutSku) || null;
    }
    return items[0] || null;
  }, [items, stockOutItemId, stockOutSku]);

  // Current selected item for Audit / Edit modal
  const currentAuditItem = useMemo(() => {
    if (editForm.id) {
      return items.find((it) => it.id === editForm.id) || null;
    }
    if (auditSku) {
      return items.find((it) => it.sku === auditSku) || null;
    }
    return items[0] || null;
  }, [items, editForm.id, auditSku]);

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
      totalStockValue: `₹${Math.round(totalValuation).toLocaleString('en-IN')}`
    };
  }, [items]);

  // Filtered Items for Master Table & Mobile Feed
  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      // Category Filter
      if (categoryFilter !== 'All Categories' && it.category !== categoryFilter) {
        return false;
      }
      // Status Filter
      if (statusFilter !== 'All Status') {
        if (statusFilter === 'In Stock' && it.status !== 'In Stock') return false;
        if (statusFilter === 'Low Stock' && it.status !== 'Low Stock') return false;
        if (statusFilter === 'Out of Stock' && it.status !== 'Out of Stock') return false;
      }
      // Search Query: Real-time search by Item Name, SKU, Category, or Location
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = it.name.toLowerCase().includes(q);
        const matchSku = it.sku.toLowerCase().includes(q);
        const matchCat = it.category.toLowerCase().includes(q);
        const matchSupplier = it.supplier?.toLowerCase().includes(q);
        const matchLocation = it.location?.toLowerCase().includes(q);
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

  // Helper to persist updated items
  const persistItems = (newItems) => {
    setItems(newItems);
    try {
      localStorage.setItem('moliaan_inventory_items', JSON.stringify(newItems));
      localStorage.setItem('moliaan_inventory_stock', JSON.stringify(newItems));
      try {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('moliaan_inventory_update', { detail: newItems }));
        window.dispatchEvent(new CustomEvent('moliaan_inventory_updated', { detail: newItems }));
      } catch (err) {}
    } catch (e) {
      console.error('Error saving inventory to localStorage:', e);
    }
  };

  // Helper to persist purchases MTD
  const persistPurchases = (val) => {
    setPurchasesMTD(val);
    try {
      localStorage.setItem('moliaan_inventory_purchases_mtd', String(val));
    } catch (e) {
      console.error(e);
    }
  };

  // Helper to persist kitchen consumption
  const persistConsumption = (val) => {
    setKitchenConsumption(val);
    try {
      localStorage.setItem('moliaan_inventory_kitchen_consumption', String(val));
    } catch (e) {
      console.error(e);
    }
  };

  // Sync rate and supplier when Stock In Item changes
  const handleSelectStockInItem = (skuOrId) => {
    const target = items.find((i) => String(i.id) === String(skuOrId) || i.sku === skuOrId);
    if (target) {
      setStockInItemId(target.id);
      setStockInSku(target.sku);
      setStockInRate(String(target.cost || ''));
      setStockInSupplier(target.supplier || SUPPLIERS_LIST[0]);
      if (stockInQty && parseFloat(stockInQty) > 0) {
        setStockInTotalCost(String(Math.round(parseFloat(stockInQty) * (target.cost || 0))));
      }
    }
  };

  // When stockInQty or stockInRate changes, recalculate total cost
  const handleStockInQtyChange = (val) => {
    setStockInQty(val);
    const q = parseFloat(val) || 0;
    const r = parseFloat(stockInRate) || (currentStockInItem?.cost || 0);
    setStockInTotalCost(String(Math.round(q * r)));
  };

  const handleStockInRateChange = (val) => {
    setStockInRate(val);
    const q = parseFloat(stockInQty) || 0;
    const r = parseFloat(val) || 0;
    setStockInTotalCost(String(Math.round(q * r)));
  };

  // Sync when Stock Out Item changes
  const handleSelectStockOutItem = (skuOrId) => {
    const target = items.find((i) => String(i.id) === String(skuOrId) || i.sku === skuOrId);
    if (target) {
      setStockOutItemId(target.id);
      setStockOutSku(target.sku);
    }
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

  // Open Stock In Modal / Sheet (F2)
  const handleOpenStockInModal = (targetItem = null, customQty = '') => {
    const itemToUse = targetItem || (filteredItems[tableRowIdx] ? filteredItems[tableRowIdx] : selectedItem) || items[0];
    if (itemToUse) {
      setStockInItemId(itemToUse.id);
      setStockInSku(itemToUse.sku);
      setStockInRate(String(itemToUse.cost || ''));
      setStockInSupplier(itemToUse.supplier || SUPPLIERS_LIST[0]);
      if (customQty) {
        setStockInQty(String(customQty));
        setStockInTotalCost(String(Math.round(Number(customQty) * (itemToUse.cost || 0))));
      } else {
        setStockInQty('');
        setStockInTotalCost('');
      }
    } else {
      setStockInItemId(null);
      setStockInSku('');
      setStockInRate('');
      setStockInSupplier('');
      setStockInQty('');
      setStockInTotalCost('');
    }
    setStockInInvoiceNo(`INV-${Math.floor(1000 + Math.random() * 9000)}`);
    setStockInPaymentMode('Vendor Credit (AP)');
    setStockInBatchNo(`BAT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`);
    setStockInExpiryDate('');
    setShowStockInModal(true);
  };

  // Handle deep-link highlighting and auto-refill from Notifications or external modules
  const processedDeepLinkRef = useRef('');

  useEffect(() => {
    const highlightSku = searchParams.get('highlight') || location.state?.highlightSku;
    const action = searchParams.get('action') || (location.state?.autoStockIn ? 'stock-in' : null);
    const suggestedQty = location.state?.suggestedQty;

    if (!highlightSku || items.length === 0) return;

    const query = String(highlightSku).toLowerCase().trim();
    const deepLinkKey = `${query}_${action}`;
    if (processedDeepLinkRef.current === deepLinkKey) return;

    const found = items.find(
      (it) =>
        it.sku.toLowerCase() === query ||
        String(it.id) === query ||
        it.name.toLowerCase().includes(query) ||
        query.includes(it.name.toLowerCase())
    );

    if (found) {
      processedDeepLinkRef.current = deepLinkKey;
      setSelectedItemId(found.id);
      setCategoryFilter('All Categories');
      setStatusFilter('All Status');
      setSearchQuery(found.name);

      const targetIdx = items.findIndex((it) => it.id === found.id);
      if (targetIdx >= 0) setTableRowIdx(targetIdx);

      // ONLY open stock-in modal if the item is ACTUALLY below minimum threshold!
      if (action === 'stock-in' && found.currentStock <= found.minStock) {
        const needed = suggestedQty || Math.max(1, (found.optimalStock || (found.minStock * 2)) - found.currentStock);
        handleOpenStockInModal(found, needed);
        notify?.(
          `📦 Low Stock: ${found.name} (${found.currentStock} ${found.unit} remaining vs ${found.minStock} ${found.unit} min limit). Refill quantity pre-filled to +${needed} ${found.unit}.`,
          'warning'
        );
      }

      // Cleanly clear search params and history state so it never re-triggers on subsequent updates
      setSearchParams({}, { replace: true });
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (e) {}
    }
  }, [searchParams, location.state, items, setSearchParams]);

  // Open Stock Out Modal / Sheet (F3)
  const handleOpenStockOutModal = (targetItem = null) => {
    const itemToUse = targetItem || (filteredItems[tableRowIdx] ? filteredItems[tableRowIdx] : selectedItem) || items[0];
    if (itemToUse) {
      setStockOutItemId(itemToUse.id);
      setStockOutSku(itemToUse.sku);
    } else {
      setStockOutItemId(null);
      setStockOutSku('');
    }
    setStockOutQty('');
    setStockOutDepartment('Main Kitchen');
    setStockOutStaffName('Chef Suresh');
    setShowStockOutModal(true);
  };

  // Open Edit & Physical Audit Modal (F4 or Row Wrench / Edit button)
  const handleOpenEditItemModal = (targetItem = null, defaultTab = 'details') => {
    const itemToUse = targetItem || (filteredItems[tableRowIdx] ? filteredItems[tableRowIdx] : selectedItem) || items[0];
    if (!itemToUse) return;
    setEditForm({
      id: itemToUse.id,
      sku: itemToUse.sku || '',
      name: itemToUse.name || '',
      brand: itemToUse.brand || '',
      department: itemToUse.department || 'Kitchen / F&B',
      category: itemToUse.category || 'Vegetables',
      customCategory: '',
      isCustomCategory: false,
      unit: itemToUse.unit || 'Kg',
      cost: String(itemToUse.cost ?? '0'),
      sellingPrice: String(itemToUse.sellingPrice ?? Math.round((itemToUse.cost || 0) * 1.5)),
      gstSlab: itemToUse.gstSlab || '5% (Basic Food / Fresh Produce)',
      hsnCode: itemToUse.hsnCode || '',
      currentStock: String(itemToUse.currentStock ?? '0'),
      minStock: String(itemToUse.minStock ?? '5'),
      optimalStock: String(itemToUse.optimalStock ?? '20'),
      suggestedReorder: String(itemToUse.suggestedReorder ?? ((itemToUse.minStock || 5) * 2)),
      location: itemToUse.location || STORAGE_AREAS[0],
      supplier: itemToUse.supplier || SUPPLIERS_LIST[0],
      barcode: itemToUse.barcode || itemToUse.sku || '',
      isPerishable: Boolean(itemToUse.isPerishable),
      shelfLifeDays: String(itemToUse.shelfLifeDays ?? '7'),
      expiryBufferDays: String(itemToUse.expiryBufferDays ?? '3')
    });
    setAuditSku(itemToUse.sku);
    setAuditPhysicalCount(String(itemToUse.currentStock ?? ''));
    setAuditReason('Physical Count Discrepancy');
    setAuditNotes('');
    setEditModalTab(defaultTab);
    setShowEditModal(true);
  };

  // Dynamic Department change handler updating categories & SKU prefix
  const handleDepartmentChange = (dept) => {
    const cats = DEPARTMENT_CATEGORIES[dept] || DEPARTMENT_CATEGORIES['Kitchen / F&B'];
    const prefix = DEPARTMENT_SKU_PREFIX[dept] || 'GEN';
    const newSku = `SKU-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    setNewItemForm((prev) => ({
      ...prev,
      department: dept,
      category: cats[0],
      sku: newSku
    }));
  };

  // Open Add New Item Modal
  const handleOpenAddItemModal = () => {
    const defaultDept = 'Kitchen / F&B';
    const cats = DEPARTMENT_CATEGORIES[defaultDept] || ['Vegetables'];
    const generatedSku = `SKU-KTCH-${Math.floor(1000 + Math.random() * 9000)}`;
    setNewItemForm({
      name: '',
      department: defaultDept,
      category: allCategories[0] || cats[0],
      customCategory: '',
      isCustomCategory: false,
      sku: generatedSku,
      unit: 'Kg',
      cost: '50',
      gstSlab: '5% (Basic Food / Fresh Produce)',
      hsnCode: '',
      currentStock: '0.0',
      minStock: '5.0',
      optimalStock: '50.0',
      location: STORAGE_AREAS[0],
      isPerishable: false,
      shelfLifeDays: '7',
      expiryBufferDays: '3',
      supplier: SUPPLIERS_LIST[0]
    });
    setShowAddItemModal(true);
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
    const totalCost = parseFloat(stockInTotalCost) || Math.round(qty * rate);

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const newStock = Math.round((currentStockInItem.currentStock + qty) * 10) / 10;
    const newStatus = newStock > currentStockInItem.minStock ? 'In Stock' : newStock > 0 ? 'Low Stock' : 'Out of Stock';

    const updated = items.map((it) => {
      if (it.id === currentStockInItem.id || it.sku === currentStockInItem.sku) {
        return {
          ...it,
          currentStock: newStock,
          cost: rate,
          status: newStatus,
          lastPurchase: todayStr,
          supplier: stockInSupplier || it.supplier,
          batchNo: stockInBatchNo || it.batchNo,
          expiryDate: stockInExpiryDate || it.expiryDate
        };
      }
      return it;
    });

    // Record in ledger
    try {
      const ledgerKey = 'moliaan_inventory_ledger';
      const existingLedger = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
      const ledgerEntry = {
        id: `TXN-${Date.now()}`,
        timestamp: new Date().toISOString(),
        dateStr: todayStr,
        type: 'Stock In (Purchase)',
        sku: currentStockInItem.sku,
        name: currentStockInItem.name,
        qty: qty,
        unit: currentStockInItem.unit,
        rate: rate,
        totalAmount: totalCost,
        invoiceNo: stockInInvoiceNo || `INV-${Date.now().toString().slice(-4)}`,
        supplier: stockInSupplier || currentStockInItem.supplier,
        paymentMode: stockInPaymentMode,
        batchNo: stockInBatchNo || 'N/A',
        expiryDate: stockInExpiryDate || null,
        previousStock: currentStockInItem.currentStock,
        newStock: newStock,
        performedBy: 'Store Manager'
      };
      localStorage.setItem(ledgerKey, JSON.stringify([ledgerEntry, ...existingLedger]));
    } catch (err) {
      console.error('Ledger write error:', err);
    }

    persistItems(updated);
    persistPurchases(purchasesMTD + totalCost);
    setSelectedItemId(currentStockInItem.id);

    const targetIdx = filteredItems.findIndex((it) => it.id === currentStockInItem.id);
    if (targetIdx >= 0) setTableRowIdx(targetIdx);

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

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const newStock = Math.max(0, Math.round((currentStockOutItem.currentStock - qty) * 10) / 10);
    const newStatus = newStock === 0 ? 'Out of Stock' : newStock <= currentStockOutItem.minStock ? 'Low Stock' : 'In Stock';
    const consumedValue = Math.round(qty * currentStockOutItem.cost);

    const updated = items.map((it) => {
      if (it.id === currentStockOutItem.id || it.sku === currentStockOutItem.sku) {
        return {
          ...it,
          currentStock: newStock,
          status: newStatus
        };
      }
      return it;
    });

    // Record in ledger
    try {
      const ledgerKey = 'moliaan_inventory_ledger';
      const existingLedger = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
      const ledgerEntry = {
        id: `TXN-${Date.now()}`,
        timestamp: new Date().toISOString(),
        dateStr: todayStr,
        type: 'Stock Out (Issued)',
        sku: currentStockOutItem.sku,
        name: currentStockOutItem.name,
        qty: qty,
        unit: currentStockOutItem.unit,
        rate: currentStockOutItem.cost,
        totalAmount: consumedValue,
        department: stockOutDepartment,
        staffName: stockOutStaffName,
        previousStock: currentStockOutItem.currentStock,
        newStock: newStock,
        performedBy: stockOutStaffName || 'Kitchen Steward'
      };
      localStorage.setItem(ledgerKey, JSON.stringify([ledgerEntry, ...existingLedger]));
    } catch (err) {
      console.error('Ledger write error:', err);
    }

    persistItems(updated);
    persistConsumption(kitchenConsumption + consumedValue);
    setSelectedItemId(currentStockOutItem.id);

    const targetIdx = filteredItems.findIndex((it) => it.id === currentStockOutItem.id);
    if (targetIdx >= 0) setTableRowIdx(targetIdx);

    if (newStatus === 'Out of Stock') {
      notify?.(`🚨 OUT OF STOCK ALERT: ${currentStockOutItem.name} reached 0 ${currentStockOutItem.unit}! Reorder immediately for kitchen.`, 'error');
    } else if (newStatus === 'Low Stock') {
      notify?.(`⚠️ LOW STOCK WARNING: ${currentStockOutItem.name} dropped to ${newStock} ${currentStockOutItem.unit} (Below min alert threshold of ${currentStockOutItem.minStock} ${currentStockOutItem.unit})!`, 'warning');
    } else {
      notify?.(`Stock Out Recorded: -${qty} ${currentStockOutItem.unit} of ${currentStockOutItem.name} issued to ${stockOutDepartment}.`, 'success');
    }
    setShowStockOutModal(false);
  };

  // Confirm Save Item Edit (Enterprise 4-Section Schema)
  const handleSaveItemEdit = (e) => {
    if (e) e.preventDefault();
    if (!editForm.name.trim()) {
      notify?.('Please enter an item name.', 'warning');
      return;
    }
    const cost = parseFloat(editForm.cost) || 0;
    const sellingPrice = parseFloat(editForm.sellingPrice) || 0;
    const minStock = parseFloat(editForm.minStock) || 1;
    const optimalStock = parseFloat(editForm.optimalStock) || (minStock * 4);
    const suggestedReorder = parseFloat(editForm.suggestedReorder) || (minStock * 2);
    const currentStock = parseFloat(editForm.currentStock) || 0;
    const chosenCategory = (editForm.isCustomCategory && editForm.customCategory.trim())
      ? editForm.customCategory.trim()
      : (editForm.customCategory.trim() || editForm.category);

    const newStatus = currentStock === 0 ? 'Out of Stock' : currentStock <= minStock ? 'Low Stock' : 'In Stock';

    const updated = items.map((it) => {
      if (it.id === editForm.id) {
        return {
          ...it,
          sku: editForm.sku.trim() || it.sku,
          name: editForm.name.trim(),
          brand: editForm.brand.trim(),
          category: chosenCategory,
          unit: editForm.unit,
          cost: cost,
          sellingPrice: sellingPrice,
          gstSlab: editForm.gstSlab,
          hsnCode: editForm.hsnCode.trim(),
          currentStock: currentStock,
          minStock: minStock,
          optimalStock: optimalStock,
          suggestedReorder: suggestedReorder,
          location: editForm.location,
          supplier: editForm.supplier,
          department: editForm.department,
          barcode: editForm.barcode.trim(),
          isPerishable: editForm.isPerishable,
          shelfLifeDays: editForm.shelfLifeDays,
          expiryBufferDays: editForm.expiryBufferDays,
          status: newStatus
        };
      }
      return it;
    });

    persistItems(updated);

    if (newStatus === 'Out of Stock') {
      notify?.(`Item "${editForm.name}" updated! 🚨 Alert: Current stock is 0 (OUT OF STOCK)! Please reorder immediately.`, 'error');
    } else if (newStatus === 'Low Stock') {
      notify?.(`Item "${editForm.name}" updated! ⚠️ Warning: Current stock (${currentStock} ${editForm.unit}) is below minimum alert threshold (${minStock} ${editForm.unit})!`, 'warning');
    } else {
      notify?.(`Item "${editForm.name}" specifications updated successfully!`, 'success');
    }
    setShowEditModal(false);
  };

  // Delete SKU action
  const handleDeleteItem = (itemId) => {
    const target = items.find((it) => it.id === itemId);
    if (!target) return;
    if (window.confirm(`Are you sure you want to delete SKU "${target.name}" (${target.sku})? This cannot be undone.`)) {
      const updated = items.filter((it) => it.id !== itemId);
      persistItems(updated);
      notify?.(`Item "${target.name}" deleted from inventory.`, 'info');
      setShowEditModal(false);
      if (selectedItemId === itemId && updated.length > 0) {
        setSelectedItemId(updated[0].id);
        setTableRowIdx(0);
      }
    }
  };

  // Confirm Audit Adjustment Action
  const handleConfirmAuditAdjustment = (e) => {
    if (e) e.preventDefault();
    if (!currentAuditItem) {
      notify?.('Please select an item to adjust.', 'warning');
      return;
    }
    const physical = parseFloat(auditPhysicalCount);
    if (isNaN(physical) || physical < 0) {
      notify?.('Please enter a valid physical count.', 'warning');
      return;
    }
    const diff = Math.round((physical - currentAuditItem.currentStock) * 10) / 10;
    const newStatus = physical === 0 ? 'Out of Stock' : physical <= currentAuditItem.minStock ? 'Low Stock' : 'In Stock';

    const updated = items.map((it) => {
      if (it.id === currentAuditItem.id || it.sku === auditSku) {
        return {
          ...it,
          currentStock: physical,
          status: newStatus
        };
      }
      return it;
    });

    // Record in ledger
    try {
      const ledgerKey = 'moliaan_inventory_ledger';
      const existingLedger = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
      const entry = {
        id: `AUDIT-${Date.now()}`,
        timestamp: new Date().toISOString(),
        dateStr: new Date().toLocaleDateString('en-GB'),
        type: 'Audit Reconciliation',
        sku: currentAuditItem.sku,
        name: currentAuditItem.name,
        previousStock: currentAuditItem.currentStock,
        physicalCount: physical,
        varianceQty: diff,
        unit: currentAuditItem.unit,
        reason: auditReason,
        notes: auditNotes || 'Physical count adjustment',
        performedBy: 'Store Auditor'
      };
      localStorage.setItem(ledgerKey, JSON.stringify([entry, ...existingLedger]));
    } catch (err) {}

    persistItems(updated);
    if (newStatus === 'Out of Stock') {
      notify?.(`🚨 AUDIT ALERT: ${currentAuditItem.name} physical count is 0 ${currentAuditItem.unit} (OUT OF STOCK)!`, 'error');
    } else if (newStatus === 'Low Stock') {
      notify?.(`⚠️ LOW STOCK WARNING: ${currentAuditItem.name} physical count is ${physical} ${currentAuditItem.unit} (Below minimum alert threshold of ${currentAuditItem.minStock} ${currentAuditItem.unit})!`, 'warning');
    } else {
      notify?.(`Stock Audit Saved: ${currentAuditItem.name} adjusted to ${physical} ${currentAuditItem.unit} (${diff >= 0 ? '+' : ''}${diff} ${currentAuditItem.unit} variance).`, 'info');
    }
    setShowEditModal(false);
  };

  // Confirm Add New Item Action (Enterprise 4-Section Schema)
  const handleAddNewItem = (e) => {
    if (e) e.preventDefault();
    if (!newItemForm.name.trim()) {
      notify?.('Please enter an item name.', 'warning');
      return;
    }

    const chosenCat = (newItemForm.isCustomCategory && newItemForm.customCategory.trim())
      ? newItemForm.customCategory.trim()
      : newItemForm.category;

    const skuCode = newItemForm.sku.trim() || `SKU-KTCH-${Math.floor(1000 + Math.random() * 9000)}`;
    const cost = parseFloat(newItemForm.cost) || 50;
    const minStock = parseFloat(newItemForm.minStock) || 5;
    const currentStock = parseFloat(newItemForm.currentStock) || 0;
    const optimalStock = parseFloat(newItemForm.optimalStock) || (minStock * 4);
    const newStatus = currentStock === 0 ? 'Out of Stock' : currentStock <= minStock ? 'Low Stock' : 'In Stock';

    // Auto-select relevant photo or placeholder
    let itemImg = ITEM_PHOTOS.tomato;
    const lower = newItemForm.name.toLowerCase();
    if (lower.includes('paneer') || lower.includes('cheese') || lower.includes('butter')) itemImg = ITEM_PHOTOS.paneer;
    else if (lower.includes('milk') || lower.includes('curd') || lower.includes('yogurt')) itemImg = ITEM_PHOTOS.milk;
    else if (lower.includes('onion')) itemImg = ITEM_PHOTOS.onion;
    else if (lower.includes('oil') || lower.includes('ghee')) itemImg = ITEM_PHOTOS.oil;
    else if (lower.includes('rice') || lower.includes('grain')) itemImg = ITEM_PHOTOS.rice;
    else if (lower.includes('jeera') || lower.includes('masala') || lower.includes('spice')) itemImg = ITEM_PHOTOS.masala;
    else if (lower.includes('chicken') || lower.includes('meat') || lower.includes('egg')) itemImg = ITEM_PHOTOS.chicken;
    else if (lower.includes('bread') || lower.includes('bun') || lower.includes('toast')) itemImg = ITEM_PHOTOS.bread;
    else if (lower.includes('towel') || lower.includes('napkin')) itemImg = ITEM_PHOTOS.towel;
    else if (lower.includes('linen') || lower.includes('sheet') || lower.includes('pillow')) itemImg = ITEM_PHOTOS.linen;

    const newItem = {
      id: Date.now(),
      sku: skuCode,
      name: newItemForm.name.trim(),
      department: newItemForm.department,
      category: chosenCat,
      unit: newItemForm.unit || 'Kg',
      currentStock,
      minStock,
      optimalStock,
      cost,
      gstSlab: newItemForm.gstSlab,
      hsnCode: newItemForm.hsnCode,
      status: newStatus,
      lastPurchase: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      supplier: newItemForm.supplier || SUPPLIERS_LIST[0],
      location: newItemForm.location || STORAGE_AREAS[0],
      isPerishable: newItemForm.isPerishable,
      shelfLifeDays: newItemForm.shelfLifeDays,
      expiryBufferDays: newItemForm.expiryBufferDays,
      suggestedReorder: minStock * 2,
      image: itemImg
    };

    // If opening stock > 0, record initial inward transaction in ledger
    if (currentStock > 0) {
      try {
        const ledgerKey = 'moliaan_inventory_ledger';
        const existingLedger = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
        const entry = {
          id: `LEDG-${Date.now()}`,
          timestamp: new Date().toISOString(),
          dateStr: new Date().toLocaleDateString('en-GB'),
          type: 'Opening Stock Inward',
          sku: newItem.sku,
          name: newItem.name,
          qty: currentStock,
          unit: newItem.unit,
          rate: cost,
          totalAmount: currentStock * cost,
          performedBy: 'System Admin'
        };
        localStorage.setItem(ledgerKey, JSON.stringify([entry, ...existingLedger]));
      } catch (err) {
        console.error('Ledger write error:', err);
      }
    }

    const updated = [newItem, ...items];
    persistItems(updated);
    setSelectedItemId(newItem.id);
    setTableRowIdx(0);
    notify?.(`Item ${newItem.name} registered successfully under ${newItem.department}`, 'success');
    setShowAddItemModal(false);
  };

  // Global Keyboard Shortcuts (F1, F2, F3, F4, Arrow keys, Space, +, -, /, Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);

      // F1 / Alt+N: Open Add New Item Modal
      if (e.key === 'F1' || (e.altKey && (e.key === 'n' || e.key === 'N'))) {
        e.preventDefault();
        handleOpenAddItemModal();
        return;
      }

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

      // F4: Open Audit Modal
      if (e.key === 'F4') {
        e.preventDefault();
        handleOpenEditItemModal(filteredItems[tableRowIdx] || selectedItem, 'audit');
        return;
      }

      // Esc: Close any open modal or clear search
      if (e.key === 'Escape') {
        if (showStockInModal) {
          handleCloseStockInModal();
          return;
        }
        if (showStockOutModal) {
          setShowStockOutModal(false);
          return;
        }
        if (showEditModal) {
          setShowEditModal(false);
          return;
        }
        if (showAddItemModal) {
          setShowAddItemModal(false);
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          searchInputRef.current?.blur();
          return;
        }
      }

      // Slash (/): Focus search input (when not already typing)
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // If user is actively typing in an input, do not capture arrow keys or + / -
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
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        if (filteredItems[tableRowIdx]) {
          handleOpenStockInModal(filteredItems[tableRowIdx]);
        }
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        if (filteredItems[tableRowIdx] && filteredItems[tableRowIdx].currentStock > 0) {
          handleOpenStockOutModal(filteredItems[tableRowIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showStockInModal,
    showStockOutModal,
    showEditModal,
    showAddItemModal,
    filteredItems,
    tableRowIdx,
    searchQuery,
    selectedItem,
    items
  ]);

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* =========================================================================
       * 1. DESKTOP TABULAR WORKSTATION (>= 1024px)
       * Complete wide zero-scroll workstation with compact metrics & sleek styling
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-full flex-1 overflow-hidden bg-[#f8fafc] select-none antialiased gap-2.5">
        {/* Top Header Bar - Single Clean Icons (Zero Double-Plus Typos) */}
        <header className="h-12 bg-white border border-slate-200/90 rounded-2xl px-4 py-2 flex items-center justify-between shrink-0 z-20 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-2xs flex-shrink-0">
              <Package className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 leading-tight tracking-tight flex items-center gap-2">
                <span>Stock &amp; Inventory</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-bold">
                  ERP WORKSTATION
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 select-none">
            {/* Clean Single Plus Icon + Label + Hotkey Badge: New Item (F1) */}
            <button
              type="button"
              onClick={handleOpenAddItemModal}
              className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              title="Add New Inventory Item (Press F1 or Alt+N)"
            >
              <Plus className="w-3.5 h-3.5 text-slate-600" />
              <span>New Item</span>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                F1
              </span>
            </button>

            {/* Clean Single Plus Icon + Label: Stock In (F2) */}
            <button
              type="button"
              onClick={() => handleOpenStockInModal()}
              className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Stock In (F2)</span>
            </button>

            {/* Clean Single Minus Icon + Label: Stock Out (F3) */}
            <button
              type="button"
              onClick={() => handleOpenStockOutModal()}
              className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Stock Out (F3)</span>
            </button>

            {/* Clean Sparkles Icon + Label: Physical Audit (F4) */}
            <button
              type="button"
              onClick={() => handleOpenEditItemModal(filteredItems[tableRowIdx] || selectedItem, 'audit')}
              className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Physical Audit (F4)</span>
            </button>
          </div>
        </header>

        {/* Main Workstation Body */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-1 pb-2 gap-2.5">
          {/* COMPACT SINGLE-ROW METRICS TELEMETRY BAR (h-16, 40% reduction in vertical bloat) */}
          <div className="grid grid-cols-6 gap-2.5 my-2.5 h-16 flex-shrink-0">
            {/* Card 1: Total Items */}
            <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs h-16">
              <div>
                <p className="text-base font-extrabold text-slate-900 leading-tight font-mono">{metrics.totalItems}</p>
                <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Active SKUs</p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Package className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 2: Low Stock Alert */}
            <div className="bg-amber-50/70 border border-amber-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs h-16">
              <div>
                <p className="text-base font-extrabold text-amber-800 leading-tight font-mono">{metrics.lowStock}</p>
                <p className="text-[10px] text-amber-700 font-semibold mt-0.5">Below threshold</p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 3: Out of Stock */}
            <div className="bg-rose-50/70 border border-rose-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs h-16">
              <div>
                <p className="text-base font-extrabold text-rose-700 leading-tight font-mono">{metrics.outOfStock}</p>
                <p className="text-[10px] text-rose-600 font-semibold mt-0.5">Needs Reorder</p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <XCircle className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 4: Stock Valuation */}
            <div className="bg-emerald-50/60 border border-emerald-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs h-16">
              <div>
                <p className="text-base font-extrabold text-emerald-950 leading-tight font-mono">{metrics.totalStockValue}</p>
                <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">Live Assets</p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <IndianRupee className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 5: Purchases MTD */}
            <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs h-16">
              <div>
                <p className="text-base font-extrabold text-slate-900 leading-tight font-mono">₹{purchasesMTD.toLocaleString('en-IN')}</p>
                <p className="text-[10px] text-slate-500 font-semibold mt-0.5">This Month</p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 6: Kitchen Consumption */}
            <div className="bg-white border border-slate-200 p-2.5 rounded-xl flex items-center justify-between shadow-2xs h-16">
              <div>
                <p className="text-base font-extrabold text-slate-900 leading-tight font-mono">₹{kitchenConsumption.toLocaleString('en-IN')}</p>
                <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Issued to Kitchen</p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <TrendingDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* 100% FULL-WIDTH STOCK TABLE CONTAINER */}
          <div className="w-full flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-w-0 min-h-0">
            {/* Filter Ribbon: h-11 flex items-center justify-between gap-3 bg-white p-2 border-b border-slate-200 */}
            <div className="h-11 px-3 py-2 border-b border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 flex-1">
                {/* Search Input: w-80 */}
                <div className="relative w-80">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search item, SKU, category... (Press /)"
                    className="w-full bg-slate-50 text-xs pl-8 pr-7 py-1.5 rounded-xl border border-slate-300 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <MoliaanSelect
                  value={categoryFilter}
                  onChange={(val) => setCategoryFilter(val)}
                  options={categoriesFilterList}
                  size="sm"
                  className="w-44"
                />

                <MoliaanSelect
                  value={statusFilter}
                  onChange={(val) => setStatusFilter(val)}
                  options={['All Status', 'In Stock', 'Low Stock', 'Out of Stock']}
                  size="sm"
                  className="w-36"
                />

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
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {/* Fast Pill Counters */}
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-700">{filteredItems.length} SKUs Listed</span>
                {selectedCheckboxIds.length > 0 && (
                  <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-lg border border-blue-200">
                    {selectedCheckboxIds.length} Selected
                  </span>
                )}
              </div>
            </div>

            {/* Table Container */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
              <table className="table-fixed w-full text-left border-collapse text-xs">
                {/* Sticky Header: uppercase text-[10px] tracking-wider */}
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                  <tr>
                    <th className="py-2 px-3 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={selectedCheckboxIds.length === filteredItems.length && filteredItems.length > 0}
                        onChange={handleToggleSelectAll}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </th>
                    <th className="py-2 px-2 w-8 text-center">#</th>
                    <th className="py-2 px-3 w-56">ITEM NAME</th>
                    <th className="py-2 px-3 w-28">CATEGORY</th>
                    <th className="py-2 px-3 w-16 text-center">UNIT</th>
                    <th className="py-2 px-3 w-24 text-right">IN STOCK</th>
                    <th className="py-2 px-3 w-24 text-right">MIN ALERT</th>
                    <th className="py-2 px-3 w-24 text-right">BUY PRICE</th>
                    <th className="py-2 px-3 w-28 text-center">STATUS</th>
                    <th className="py-2 px-3 w-36 text-right pr-4">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="py-14 text-center text-slate-400">
                        <Package className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                        <p className="font-bold text-slate-600 text-sm">No inventory items matched your filter</p>
                        <p className="text-xs text-slate-400 mt-0.5">Try searching with a different SKU, name, or clear active filters.</p>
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
                          className={`h-12 border-b border-slate-100 hover:bg-blue-50/40 transition-colors cursor-pointer ${
                            isRowFocused
                              ? 'ring-1 ring-blue-500 bg-blue-50/50'
                              : isSelected
                              ? 'bg-blue-50/30'
                              : ''
                          }`}
                        >
                          <td className="py-2 px-3 w-10 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleRowCheckbox(item.id)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                          </td>
                          <td className="py-2 px-2 w-8 font-mono text-slate-400 text-[11px] text-center">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-3 w-56">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-200 shadow-2xs"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 leading-tight truncate">{item.name}</p>
                                <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">{item.sku} • {item.location}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-3 w-28 text-slate-700 font-medium truncate">
                            {item.category}
                          </td>
                          <td className="py-2 px-3 w-16 font-medium text-slate-600 text-center">
                            {item.unit}
                          </td>
                          <td className="py-2 px-3 w-24 text-right">
                            <span
                              className={`font-mono font-bold text-sm ${
                                item.status === 'Out of Stock'
                                  ? 'text-rose-600'
                                  : item.status === 'Low Stock'
                                  ? 'text-amber-700'
                                  : 'text-slate-900'
                              }`}
                            >
                              {item.currentStock.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-2 px-3 w-24 text-right font-mono text-slate-500">
                            {item.minStock.toFixed(1)}
                          </td>
                          <td className="py-2 px-3 w-24 text-right font-mono text-slate-700">
                            ₹{item.cost.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 px-3 w-28 text-center whitespace-nowrap">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                item.status === 'In Stock'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : item.status === 'Low Stock'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.status === 'In Stock'
                                    ? 'bg-emerald-600'
                                    : item.status === 'Low Stock'
                                    ? 'bg-amber-600'
                                    : 'bg-rose-600'
                                }`}
                              />
                              <span>{item.status}</span>
                            </span>
                          </td>
                          <td className="py-2 px-3 w-36 text-right pr-4" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleOpenStockInModal(item)}
                                className="h-7 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-2xs active:scale-95"
                                title={`Stock In ${item.name} (F2)`}
                              >
                                <Plus className="w-3 h-3 stroke-[3]" />
                                <span>In</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenStockOutModal(item)}
                                disabled={item.currentStock === 0}
                                className={`h-7 px-2.5 font-bold rounded-lg text-[11px] flex items-center gap-1 transition-colors shadow-2xs active:scale-95 ${
                                  item.currentStock === 0
                                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-40'
                                    : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900 cursor-pointer'
                                }`}
                                title={`Stock Out ${item.name} (F3)`}
                              >
                                <Minus className="w-3 h-3 stroke-[3]" />
                                <span>Out</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEditItemModal(item, 'details')}
                                className="h-7 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow-2xs active:scale-95"
                                title={`Edit / Audit ${item.name} (F4)`}
                              >
                                <Wrench className="w-3 h-3" />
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

            {/* Footer */}
            <div className="p-2 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
              <span>
                Showing <b className="text-slate-800">{filteredItems.length}</b> of <b className="text-slate-800">{items.length}</b> inventory items
              </span>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-300 font-bold text-blue-800">F1</kbd>
                  <span className="text-blue-800 font-bold">New Item</span>
                </span>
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
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-bold text-slate-800">F3</kbd>
                  <span className="text-slate-800 font-bold">Stock Out</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-300 font-bold text-indigo-800">F4</kbd>
                  <span className="text-indigo-800 font-bold">Audit</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">/</kbd>
                  <span>Search</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Esc</kbd>
                  <span>Reset</span>
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* Desktop Bottom Status Bar */}
        <footer className="h-9 bg-white border-t border-slate-200 px-4 flex items-center justify-between flex-shrink-0 select-none shadow-xs z-20">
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
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP INVENTORY VIEW (< 1024px)
       * Stacks vertically with zero horizontal scroll & direct action buttons
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8fafc] text-slate-900 select-none pb-20">
        <MobileHeroSection
          title="Stock & Items"
          subtitle={`${filteredItems.length} SKUs Listed • Total Items: ${metrics.totalItems}`}
          badgeText={`${filteredItems.length} SKUs`}
          badgeColor="bg-emerald-100 text-emerald-800"
          icon={Package}
          onBack={() => navigate('/dashboard')}
          actions={
            <div className="grid grid-cols-2 gap-1.5 w-full">
              {/* Clean Single Plus Icon + Label + Hotkey Badge: New Item (F1) */}
              <button
                type="button"
                onClick={handleOpenAddItemModal}
                className="h-8 rounded-xl bg-white border border-slate-200 active:scale-95 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                title="Add New Inventory Item (Press F1 or Alt+N)"
              >
                <Plus className="w-3.5 h-3.5 text-slate-600" />
                <span>New Item</span>
                <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                  F1
                </span>
              </button>
              {/* Clean Single Plus Icon + Label: Stock In (F2) */}
              <button
                type="button"
                onClick={() => handleOpenStockInModal()}
                className="h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98 transition-all"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Stock In (F2)</span>
              </button>
            </div>
          }
        />

        {/* Content Body */}
        <div className="p-3 space-y-3">
          {/* KPI Metrics 4-Box Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Items</span>
              <p className="text-base font-bold text-slate-900 font-mono mt-0.5">{metrics.totalItems} SKUs</p>
            </div>

            <div className="bg-amber-50/70 p-2 rounded-xl border border-amber-200">
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Low Stock</span>
              <p className="text-base font-bold text-amber-900 font-mono mt-0.5">{metrics.lowStock} Below Reorder</p>
            </div>

            <div className="bg-rose-50/70 p-2 rounded-xl border border-rose-200">
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Out of Stock</span>
              <p className="text-base font-bold text-rose-900 font-mono mt-0.5">{metrics.outOfStock} SKUs</p>
            </div>

            <div className="bg-emerald-50/70 p-2 rounded-xl border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Stock Valuation</span>
              <p className="text-base font-bold text-emerald-950 font-mono mt-0.5">{metrics.totalStockValue}</p>
            </div>
          </div>

          {/* Instant Search Input */}
          <div className="relative flex items-center w-full h-8.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by SKU, item name, location..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Horizontal Switcher */}
          <div className="overflow-x-auto no-scrollbar flex items-center gap-1.5 py-1">
            {categoriesFilterList.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Mobile Card Feed */}
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-200 shadow-2xs"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-xs truncate">{item.name}</p>
                      <p className="text-[10px] font-mono text-slate-400 truncate">{item.sku} • {item.location}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                      item.status === 'In Stock'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : item.status === 'Low Stock'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                  <span className="text-slate-500">In Stock:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {item.currentStock} {item.unit}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenStockInModal(item)}
                    className="py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3 stroke-[3]" />
                    <span>In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenStockOutModal(item)}
                    disabled={item.currentStock === 0}
                    className={`py-1.5 font-bold rounded-lg text-xs flex items-center justify-center gap-1 ${
                      item.currentStock === 0
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-40'
                        : 'bg-slate-900 text-white cursor-pointer'
                    }`}
                  >
                    <Minus className="w-3 h-3 stroke-[3]" />
                    <span>Out</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEditItemModal(item, 'details')}
                    className="py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Edit / Audit</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================================
       * MODAL 1: ENTERPRISE HOTEL-GRADE SKU PROVISIONING MODAL (MAX-W-2XL, 4 SECTIONS)
       * ========================================================================= */}
      {showAddItemModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowAddItemModal(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full flex flex-col overflow-hidden max-h-[92vh] animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold shrink-0">
                  <Package className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                      Register Inventory Item (Master SKU)
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 font-bold">
                      HOSPITALITY ERP
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Create ingredient, housekeeping, or beverage asset with Indian GST &amp; storage rules
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400">
                  Esc to close
                </kbd>
                <button
                  type="button"
                  onClick={() => setShowAddItemModal(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Form Body - 4 Structured Sections */}
            <form onSubmit={handleAddNewItem} className="p-4 sm:p-5 space-y-3.5 text-xs overflow-y-auto flex-1 min-h-0">
              {/* SECTION 1: Basic Identity & Department Allocation */}
              <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    1. Basic Identity &amp; Department Allocation
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                    {newItemForm.sku}
                  </span>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Item Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    ref={itemNameInputRef}
                    type="text"
                    required
                    autoFocus
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                    placeholder="e.g. Amul Butter 500g, White Bath Towel, Tomato Puree"
                    className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 shadow-2xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Department <span className="text-rose-500">*</span>
                    </label>
                    <MoliaanSelect
                      value={newItemForm.department}
                      onChange={handleDepartmentChange}
                      options={Object.keys(DEPARTMENT_CATEGORIES)}
                      size="md"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-800">
                        Category <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setNewItemForm((prev) => ({ ...prev, isCustomCategory: !prev.isCustomCategory }))}
                        className="text-[10px] text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
                      >
                        {newItemForm.isCustomCategory ? 'Choose Existing' : '+ New Category'}
                      </button>
                    </div>
                    {newItemForm.isCustomCategory ? (
                      <input
                        type="text"
                        placeholder="Type new category..."
                        value={newItemForm.customCategory}
                        onChange={(e) => setNewItemForm({ ...newItemForm, customCategory: e.target.value })}
                        className="w-full text-xs font-semibold px-3 py-2 bg-white border border-blue-400 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 shadow-2xs"
                        autoFocus
                      />
                    ) : (
                      <MoliaanSelect
                        value={newItemForm.category}
                        onChange={(val) => setNewItemForm({ ...newItemForm, category: val })}
                        options={allCategories}
                        size="md"
                        className="w-full"
                      />
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      SKU Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newItemForm.sku}
                      onChange={(e) => setNewItemForm({ ...newItemForm, sku: e.target.value })}
                      placeholder="e.g. SKU-KTCH-1802"
                      className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: Measurement & Pricing Compliance (India Specific) */}
              <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                <div className="pb-1.5 border-b border-slate-200">
                  <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    2. Measurement &amp; Pricing Compliance (GST &amp; HSN)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Measurement Unit <span className="text-rose-500">*</span>
                    </label>
                    <MoliaanSelect
                      value={newItemForm.unit}
                      onChange={(val) => setNewItemForm({ ...newItemForm, unit: val })}
                      options={MEASUREMENT_UNITS}
                      size="md"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Unit Cost / Buy Price (₹) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        required
                        value={newItemForm.cost}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setNewItemForm({ ...newItemForm, cost: e.target.value })}
                        placeholder="e.g. 320"
                        className="w-full text-xs font-bold font-mono pl-6 pr-2.5 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      GST Tax Slab <span className="text-rose-500">*</span>
                    </label>
                    <MoliaanSelect
                      value={newItemForm.gstSlab}
                      onChange={(val) => setNewItemForm({ ...newItemForm, gstSlab: val })}
                      options={GST_SLABS}
                      size="md"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      HSN Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={newItemForm.hsnCode}
                      onChange={(e) => setNewItemForm({ ...newItemForm, hsnCode: e.target.value })}
                      placeholder="e.g. 0402, 0702, 6302"
                      className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Stock Control & Safety Thresholds */}
              <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                <div className="pb-1.5 border-b border-slate-200">
                  <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    3. Stock Control &amp; Safety Thresholds
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-bold text-slate-800">
                        Opening Stock Quantity
                      </label>
                      <span className="text-[10px] font-mono text-slate-500 font-semibold">
                        {newItemForm.unit}
                      </span>
                    </div>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={newItemForm.currentStock}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => setNewItemForm({ ...newItemForm, currentStock: e.target.value })}
                      placeholder="0.0"
                      className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-bold text-slate-800">
                        Min Reorder Level (Threshold) <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-[10px] font-mono text-amber-700 font-bold">
                        Low Alert
                      </span>
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      required
                      value={newItemForm.minStock}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => setNewItemForm({ ...newItemForm, minStock: e.target.value })}
                      placeholder="5.0"
                      className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-bold text-slate-800">
                        Optimal Stock Capacity
                      </label>
                      <span className="text-[10px] font-mono text-slate-500 font-semibold">
                        Max Storage
                      </span>
                    </div>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      value={newItemForm.optimalStock}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => setNewItemForm({ ...newItemForm, optimalStock: e.target.value })}
                      placeholder="50.0"
                      className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: Storage, Perishability & Expiry Alerts */}
              <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                <div className="pb-1.5 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-600" />
                    4. Storage, Perishability &amp; Expiry Alerts
                  </span>
                  <label className="flex items-center gap-2 cursor-pointer bg-white px-2 py-0.5 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-[11px] font-bold text-slate-700">Perishable Item?</span>
                    <input
                      type="checkbox"
                      checked={newItemForm.isPerishable}
                      onChange={(e) => setNewItemForm({ ...newItemForm, isPerishable: e.target.checked })}
                      className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Storage Area <span className="text-rose-500">*</span>
                    </label>
                    <MoliaanSelect
                      value={newItemForm.location}
                      onChange={(val) => setNewItemForm({ ...newItemForm, location: val })}
                      options={STORAGE_AREAS}
                      size="md"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Primary Preferred Vendor
                    </label>
                    <MoliaanSelect
                      value={newItemForm.supplier}
                      onChange={(val) => setNewItemForm({ ...newItemForm, supplier: val })}
                      options={allSuppliers}
                      size="md"
                      className="w-full"
                    />
                  </div>
                </div>

                {newItemForm.isPerishable && (
                  <div className="grid grid-cols-2 gap-3 p-2.5 bg-purple-50/70 border border-purple-200 rounded-xl animate-in fade-in">
                    <div>
                      <label className="font-bold text-purple-900 block mb-1">
                        Shelf Life (Days)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={newItemForm.shelfLifeDays}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setNewItemForm({ ...newItemForm, shelfLifeDays: e.target.value })}
                        placeholder="e.g. 7"
                        className="w-full text-xs font-bold font-mono px-3 py-1.5 bg-white border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-purple-900 block mb-1">
                        Expiry Alert Buffer (Days)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={newItemForm.expiryBufferDays}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setNewItemForm({ ...newItemForm, expiryBufferDays: e.target.value })}
                        placeholder="e.g. 3"
                        className="w-full text-xs font-bold font-mono px-3 py-1.5 bg-white border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Live Status & Valuation Calculation Preview */}
              <div className="bg-slate-900 text-white p-3 rounded-xl flex items-center justify-between text-xs font-medium shadow-sm">
                <div className="flex items-center gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-mono">Opening Stock Valuation</span>
                    <span className="text-sm font-extrabold font-mono text-emerald-400">
                      ₹{((parseFloat(newItemForm.currentStock) || 0) * (parseFloat(newItemForm.cost) || 0)).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="h-6 w-px bg-slate-700" />
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-mono">Calculated Status</span>
                    <span
                      className={`font-bold font-mono text-xs ${
                        (parseFloat(newItemForm.currentStock) || 0) === 0
                          ? 'text-rose-400'
                          : (parseFloat(newItemForm.currentStock) || 0) <= (parseFloat(newItemForm.minStock) || 0)
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {(parseFloat(newItemForm.currentStock) || 0) === 0
                        ? 'Out of Stock'
                        : (parseFloat(newItemForm.currentStock) || 0) <= (parseFloat(newItemForm.minStock) || 0)
                        ? 'Low Stock (Alert)'
                        : 'In Stock (Healthy)'}
                    </span>
                  </div>
                </div>

                <span className="text-[10px] text-slate-400 hidden sm:inline-block">
                  Press <b>Enter</b> to register SKU
                </span>
              </div>

              {/* Modal Footer Controls */}
              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddItemModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  disabled={!newItemForm.name.trim()}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Register SKU (Enter)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: 92VH SLIDE-UP BOTTOM SHEET / DIALOG: STOCK IN (BUY ITEMS) (F2)
       * ========================================================================= */}
      {showStockInModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseStockInModal();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') handleCloseStockInModal();
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Top Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                      Stock In (Buy Items)
                    </h3>
                    <kbd className="px-1.5 py-0.5 rounded bg-emerald-900/80 border border-emerald-500/50 text-[10px] font-mono font-bold text-emerald-300">
                      F2
                    </kbd>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Record vendor inward delivery &amp; update inventory valuation
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseStockInModal}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form
              ref={stockInFormRef}
              onKeyDown={handleStockInFormKeyDown}
              onSubmit={handleConfirmStockIn}
              className="p-5 space-y-3.5 text-xs overflow-y-auto flex-1"
            >
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Item <span className="text-rose-500">*</span>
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
                  data-row="0"
                  data-col="0"
                  tabIndex={1}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Inward Quantity {currentStockInItem ? `(${currentStockInItem.unit})` : ''} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={stockInQty}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => handleStockInQtyChange(e.target.value)}
                      placeholder="e.g. 10.0"
                      className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 pr-12 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      data-row="1"
                      data-col="0"
                      tabIndex={2}
                    />
                    <span className="absolute right-3 top-2 text-[11px] font-bold text-slate-400 pointer-events-none">
                      {currentStockInItem?.unit || 'Unit'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Rate per Unit (₹) <span className="text-rose-500">*</span>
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
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => handleStockInRateChange(e.target.value)}
                      placeholder="e.g. 24"
                      className="w-full text-xs font-bold font-mono pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      data-row="1"
                      data-col="1"
                      tabIndex={3}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Supplier / Vendor
                  </label>
                  <MoliaanSelect
                    value={stockInSupplier}
                    onChange={(val) => setStockInSupplier(val)}
                    placeholder="-- Select Vendor --"
                    options={allSuppliers}
                    size="md"
                    className="w-full"
                    data-row="2"
                    data-col="0"
                    tabIndex={4}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Purchase Invoice No
                  </label>
                  <input
                    type="text"
                    value={stockInInvoiceNo}
                    onChange={(e) => setStockInInvoiceNo(e.target.value)}
                    placeholder="e.g. INV-8891"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-mono"
                    data-row="2"
                    data-col="1"
                    tabIndex={5}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Payment Mode
                  </label>
                  <MoliaanSelect
                    value={stockInPaymentMode}
                    onChange={(val) => setStockInPaymentMode(val)}
                    options={PAYMENT_MODES}
                    size="md"
                    className="w-full"
                    data-row="3"
                    data-col="0"
                    tabIndex={6}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Total Purchase Cost (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-bold text-slate-400 pointer-events-none">
                      ₹
                    </span>
                    <input
                      type="number"
                      value={stockInTotalCost}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => setStockInTotalCost(e.target.value)}
                      placeholder="Calculated automatically"
                      className="w-full text-xs font-bold font-mono pl-7 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      data-row="3"
                      data-col="1"
                      tabIndex={7}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Batch / Lot No.
                  </label>
                  <input
                    type="text"
                    value={stockInBatchNo}
                    onChange={(e) => setStockInBatchNo(e.target.value)}
                    placeholder="e.g. BAT-20261114"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-mono"
                    data-row="4"
                    data-col="0"
                    tabIndex={8}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={stockInExpiryDate}
                    onChange={(e) => setStockInExpiryDate(e.target.value)}
                    className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                    data-row="4"
                    data-col="1"
                    tabIndex={9}
                  />
                </div>
              </div>

              {currentStockInItem && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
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

                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
                    <span className="text-xs font-bold text-slate-800">Total Purchase Value:</span>
                    <span className="font-mono font-black text-sm text-emerald-800">
                      ₹{(parseFloat(stockInTotalCost) || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleCloseStockInModal}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                  data-row="5"
                  data-col="0"
                  tabIndex={10}
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  disabled={!currentStockInItem || !parseFloat(stockInQty) || parseFloat(stockInQty) <= 0}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                  data-row="5"
                  data-col="1"
                  tabIndex={11}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Save Stock In (Enter)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: 92VH SLIDE-UP BOTTOM SHEET / DIALOG: STOCK OUT (KITCHEN USE) (F3)
       * ========================================================================= */}
      {showStockOutModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowStockOutModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Top Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Minus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                      Stock Out (Kitchen Use)
                    </h3>
                    <kbd className="px-1.5 py-0.5 rounded bg-indigo-900/80 border border-indigo-500/50 text-[10px] font-mono font-bold text-indigo-300">
                      F3
                    </kbd>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Issue inventory raw materials to Kitchen, Bar, or Room Service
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

            <form onSubmit={handleConfirmStockOut} className="p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Item <span className="text-rose-500">*</span>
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

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-800">
                    Issue Quantity {currentStockOutItem ? `(${currentStockOutItem.unit})` : ''} <span className="text-rose-500">*</span>
                  </label>
                  {currentStockOutItem && (
                    <span className="text-slate-500 font-mono text-[11px]">
                      Available: <b className="text-slate-900">{currentStockOutItem.currentStock} {currentStockOutItem.unit}</b>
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
                    value={stockOutQty}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => setStockOutQty(e.target.value)}
                    placeholder={currentStockOutItem ? `e.g. 2.5 (Max ${currentStockOutItem.currentStock})` : 'Enter quantity'}
                    className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 pr-12 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="absolute right-3 top-2 text-[11px] font-bold text-slate-400 pointer-events-none">
                    {currentStockOutItem?.unit || 'Unit'}
                  </span>
                </div>

                {currentStockOutItem && parseFloat(stockOutQty) > currentStockOutItem.currentStock && (
                  <div className="mt-1.5 p-2 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-1.5 text-rose-700 font-bold text-[11px]">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                    <span>Issue quantity cannot exceed available stock ({currentStockOutItem.currentStock} {currentStockOutItem.unit})!</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Department <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={stockOutDepartment}
                    onChange={(val) => setStockOutDepartment(val)}
                    options={DEPARTMENTS_LIST}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Issued To (Chef / Staff Name)
                  </label>
                  <input
                    type="text"
                    value={stockOutStaffName}
                    onChange={(e) => setStockOutStaffName(e.target.value)}
                    placeholder="e.g. Chef Suresh"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 font-semibold"
                  />
                </div>
              </div>

              {currentStockOutItem && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Available Before Issue:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {currentStockOutItem.currentStock} {currentStockOutItem.unit}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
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
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Minus className="w-4 h-4 stroke-[2.5]" />
                  <span>Confirm Stock Out (Enter)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: EDIT SKU SPECIFICATIONS & PHYSICAL AUDIT DIALOG (F4 / WRENCH)
       * ========================================================================= */}
      {showEditModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowEditModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Top Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Wrench className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                      {editModalTab === 'details' ? 'Edit SKU Specifications' : 'Physical Stock Audit'}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 font-bold">
                      {currentAuditItem?.sku || editForm.sku || 'SKU'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {editModalTab === 'details'
                      ? 'Update item name, brand, GST tax slab, pricing & safety thresholds'
                      : 'Compare warehouse physical count vs recorded balance & post variance'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2 Crisp Tabs Navigation */}
            <div className="flex items-center border-b border-slate-200 bg-slate-50 px-5 pt-2 shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setEditModalTab('details')}
                className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  editModalTab === 'details'
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>1. Edit Item Details</span>
              </button>

              <button
                type="button"
                onClick={() => setEditModalTab('audit')}
                className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  editModalTab === 'audit'
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>2. Physical Stock Count (F4)</span>
              </button>
            </div>

            {/* Tab 1: Edit Item Details */}
            {editModalTab === 'details' && (
              <form onSubmit={handleSaveItemEdit} className="p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                {/* SECTION 1: Item Identification & Classification */}
                <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                  <div className="pb-1.5 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                      1. Item Identification &amp; Classification
                    </span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {editForm.sku || 'SKU'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Item Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="e.g. Tomato, Paneer, Basmati Rice"
                        className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Brand / Make / Variety
                      </label>
                      <input
                        type="text"
                        value={editForm.brand}
                        onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
                        placeholder="e.g. Amul, Fortune, India Gate, Local Mandi"
                        className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Department
                      </label>
                      <MoliaanSelect
                        value={editForm.department}
                        onChange={(val) => setEditForm({ ...editForm, department: val })}
                        options={Object.keys(DEPARTMENT_CATEGORIES)}
                        size="md"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-800">
                          Category
                        </label>
                        <button
                          type="button"
                          onClick={() => setEditForm({ ...editForm, isCustomCategory: !editForm.isCustomCategory })}
                          className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                        >
                          {editForm.isCustomCategory ? 'Choose Existing' : '+ Custom'}
                        </button>
                      </div>
                      {editForm.isCustomCategory ? (
                        <input
                          type="text"
                          placeholder="Type custom category..."
                          value={editForm.customCategory}
                          onChange={(e) => setEditForm({ ...editForm, customCategory: e.target.value })}
                          className="w-full text-xs font-semibold px-3 py-2 bg-white border border-indigo-400 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 shadow-2xs"
                        />
                      ) : (
                        <MoliaanSelect
                          value={editForm.category}
                          onChange={(val) => setEditForm({ ...editForm, category: val })}
                          options={allCategories}
                          size="md"
                          className="w-full"
                        />
                      )}
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Barcode / EAN-13 (Optional)
                      </label>
                      <input
                        type="text"
                        value={editForm.barcode}
                        onChange={(e) => setEditForm({ ...editForm, barcode: e.target.value })}
                        placeholder="Scan or type barcode..."
                        className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Measurement & Pricing Compliance (GST & HSN) */}
                <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                  <div className="pb-1.5 border-b border-slate-200">
                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      2. Measurement &amp; Pricing Compliance (GST &amp; HSN)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Unit <span className="text-rose-500">*</span>
                      </label>
                      <MoliaanSelect
                        value={editForm.unit}
                        onChange={(val) => setEditForm({ ...editForm, unit: val })}
                        options={MEASUREMENT_UNITS}
                        size="md"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Buy Price (₹) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={editForm.cost}
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => setEditForm({ ...editForm, cost: e.target.value })}
                          className="w-full text-xs font-bold font-mono pl-6 pr-2.5 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Selling MRP (₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={editForm.sellingPrice}
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => setEditForm({ ...editForm, sellingPrice: e.target.value })}
                          placeholder="Optional"
                          className="w-full text-xs font-bold font-mono pl-6 pr-2.5 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        GST Slab
                      </label>
                      <MoliaanSelect
                        value={editForm.gstSlab}
                        onChange={(val) => setEditForm({ ...editForm, gstSlab: val })}
                        options={GST_SLABS}
                        size="md"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        HSN / SAC Code
                      </label>
                      <input
                        type="text"
                        value={editForm.hsnCode}
                        onChange={(e) => setEditForm({ ...editForm, hsnCode: e.target.value })}
                        placeholder="e.g. 0702"
                        className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 3: Stock Control & Safety Thresholds */}
                <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                  <div className="pb-1.5 border-b border-slate-200">
                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-600" />
                      3. Stock Control &amp; Safety Thresholds
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-bold text-slate-800">
                          Current Stock
                        </label>
                        <span className="text-[10px] font-mono text-slate-500 font-semibold">
                          {editForm.unit}
                        </span>
                      </div>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={editForm.currentStock}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setEditForm({ ...editForm, currentStock: e.target.value })}
                        className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-bold text-slate-800">
                          Min Alert Threshold <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] font-mono text-amber-700 font-bold">
                          Low Alert
                        </span>
                      </div>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        value={editForm.minStock}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setEditForm({ ...editForm, minStock: e.target.value })}
                        className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-bold text-slate-800">
                          Optimal Capacity
                        </label>
                        <span className="text-[10px] font-mono text-slate-500 font-semibold">
                          Max
                        </span>
                      </div>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        value={editForm.optimalStock}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setEditForm({ ...editForm, optimalStock: e.target.value })}
                        className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-bold text-slate-800">
                          Suggested Reorder
                        </label>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold">
                          PO Qty
                        </span>
                      </div>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        value={editForm.suggestedReorder}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => setEditForm({ ...editForm, suggestedReorder: e.target.value })}
                        className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 4: Storage, Supply Chain & Perishability */}
                <div className="space-y-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-200">
                  <div className="pb-1.5 border-b border-slate-200 flex items-center justify-between">
                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-purple-600" />
                      4. Storage, Supply Chain &amp; Perishability
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer bg-white px-2 py-0.5 rounded-lg border border-slate-200 shadow-2xs">
                      <span className="text-[11px] font-bold text-slate-700">Perishable Item?</span>
                      <input
                        type="checkbox"
                        checked={editForm.isPerishable}
                        onChange={(e) => setEditForm({ ...editForm, isPerishable: e.target.checked })}
                        className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Storage Area
                      </label>
                      <MoliaanSelect
                        value={editForm.location}
                        onChange={(val) => setEditForm({ ...editForm, location: val })}
                        options={STORAGE_AREAS}
                        size="md"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 block mb-1">
                        Preferred Supplier
                      </label>
                      <MoliaanSelect
                        value={editForm.supplier}
                        onChange={(val) => setEditForm({ ...editForm, supplier: val })}
                        options={allSuppliers}
                        size="md"
                        className="w-full"
                      />
                    </div>
                  </div>

                  {editForm.isPerishable && (
                    <div className="grid grid-cols-2 gap-3 p-2.5 bg-purple-50/70 border border-purple-200 rounded-xl animate-in fade-in">
                      <div>
                        <label className="font-bold text-purple-900 block mb-1">
                          Shelf Life (Days)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={editForm.shelfLifeDays}
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => setEditForm({ ...editForm, shelfLifeDays: e.target.value })}
                          className="w-full text-xs font-bold font-mono px-3 py-1.5 bg-white border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-purple-900 block mb-1">
                          Expiry Alert Buffer (Days)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={editForm.expiryBufferDays}
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => setEditForm({ ...editForm, expiryBufferDays: e.target.value })}
                          className="w-full text-xs font-bold font-mono px-3 py-1.5 bg-white border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-slate-900 shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 flex-shrink-0 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(editForm.id)}
                    className="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 font-bold transition-all text-xs flex items-center gap-1.5 cursor-pointer"
                    title="Delete this SKU from inventory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete SKU</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEditModal(false)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer transition-all text-xs"
                    >
                      Cancel (Esc)
                    </button>
                    <button
                      type="submit"
                      disabled={!editForm.name.trim()}
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Tab 2: Physical Stock Audit */}
            {editModalTab === 'audit' && (
              <form onSubmit={handleConfirmAuditAdjustment} className="p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Select Item to Audit <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={auditSku}
                    onChange={(val) => {
                      setAuditSku(val);
                      const it = items.find((i) => i.sku === val);
                      if (it) {
                        setEditForm((prev) => ({ ...prev, id: it.id }));
                        setAuditPhysicalCount(String(it.currentStock));
                      }
                    }}
                    placeholder="-- Choose Item to Audit --"
                    options={items.map((it) => ({
                      value: it.sku,
                      label: `${it.name} (${it.sku}) • System Count: ${it.currentStock} ${it.unit}`
                    }))}
                    size="md"
                    className="w-full"
                  />
                </div>

                {currentAuditItem && (
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">System Recorded Stock</span>
                      <p className="text-sm font-bold font-mono text-slate-800 mt-0.5">
                        {currentAuditItem.currentStock} {currentAuditItem.unit}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Storage Location</span>
                      <p className="text-xs font-bold text-slate-700 mt-0.5 truncate">
                        {currentAuditItem.location}
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Actual Physical Count {currentAuditItem ? `(${currentAuditItem.unit})` : ''} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    onWheel={(e) => e.currentTarget.blur()}
                    value={auditPhysicalCount}
                    onChange={(e) => setAuditPhysicalCount(e.target.value)}
                    placeholder="Enter physical counted quantity"
                    className="w-full text-xs font-bold font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                {currentAuditItem && !isNaN(parseFloat(auditPhysicalCount)) && (
                  <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center justify-between text-xs">
                    <span className="font-semibold text-indigo-900">Count Variance / Discrepancy:</span>
                    <span
                      className={`font-mono font-bold px-2.5 py-0.5 rounded-lg ${
                        parseFloat(auditPhysicalCount) - currentAuditItem.currentStock === 0
                          ? 'bg-slate-100 text-slate-700'
                          : parseFloat(auditPhysicalCount) - currentAuditItem.currentStock > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {parseFloat(auditPhysicalCount) - currentAuditItem.currentStock >= 0 ? '+' : ''}
                      {(parseFloat(auditPhysicalCount) - currentAuditItem.currentStock).toFixed(1)} {currentAuditItem.unit}
                    </span>
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Adjustment Reason <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={auditReason}
                    onChange={(val) => setAuditReason(val)}
                    options={[
                      'Physical Count Discrepancy',
                      'Damaged / Spoilage Wastage',
                      'Found Unrecorded Stock',
                      'Measurement Unit Correction'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Audit Notes / Remarks
                  </label>
                  <input
                    type="text"
                    value={auditNotes}
                    onChange={(e) => setAuditNotes(e.target.value)}
                    placeholder="e.g. Verified by Store Manager & Head Chef"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800"
                  />
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="submit"
                    disabled={!currentAuditItem || auditPhysicalCount === ''}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Post Adjustment</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StockInventoryModule;
