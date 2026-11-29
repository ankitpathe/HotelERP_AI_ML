import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotelContext } from '../../Context/HotelContext';
import { useAuthContext } from '../../Context/AuthProvider';
import { STORAGE_WARNING_EVENT } from '../../Utils/safeStorage';
import {
  Menu,
  Search,
  Bell,
  Clock,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CreditCard,
  Building,
  Building2,
  Check,
  X,
  Plus,
  ArrowRight,
  Settings,
  LogOut,
  RefreshCw,
  Utensils,
  Receipt,
  BedDouble,
  Users,
  AlertTriangle,
  Package,
  Wrench,
  DollarSign,
  TrendingUp,
  Wallet,
  Sparkles,
  ExternalLink,
  MapPin,
  Sliders
} from 'lucide-react';

/* =========================================================================
 * ALL REGISTERED PROPERTIES LIST
 * ========================================================================= */
const INITIAL_PROPERTIES = [
  { id: 'prop-1', name: 'ABC Grand Hotel (Dhar, MP)', location: 'VIP Road, Dhar, Madhya Pradesh', rooms: 60, status: 'Active Primary' },
  { id: 'prop-2', name: 'ABC Express Inn (Indore)', location: 'Vijay Nagar, Indore, Madhya Pradesh', rooms: 36, status: 'Active Branch' }
];

/* =========================================================================
 * COMPREHENSIVE OMNI-SEARCH INDEX (Guests, Invoices, Rooms, Food, Nav)
 * ========================================================================= */
const OMNI_SEARCH_INDEX = [
  // Guests
  { type: 'Guest', label: 'Vikramaditya Roy', sub: 'Room 104 • Executive Suite • MakeMyTrip', target: '/bookings', action: 'GUEST_PROFILE' },
  { type: 'Guest', label: 'Dr. Sunita Deshmukh', sub: 'Room 208 • Deluxe King • Due on Desk', target: '/bookings', action: 'GUEST_PROFILE' },
  { type: 'Guest', label: 'Rajesh Agrawal', sub: 'Room 204 • Deluxe King • Due: ₹1,450', target: '/payments', action: 'GUEST_FOLIO' },
  { type: 'Guest', label: 'Col. Sanjeev Bakshi', sub: 'Room 108 • Executive Suite • Cleared', target: '/payments', action: 'GUEST_FOLIO' },
  { type: 'Guest', label: 'Amitabh Sen & Family', sub: 'Room 305 • Family Suite • Booking.com', target: '/bookings', action: 'GUEST_PROFILE' },
  { type: 'Guest', label: 'Pooja Jain', sub: 'Front Desk Staff • Morning Shift', target: '/roles', action: 'STAFF_PROFILE' },

  // Rooms
  { type: 'Room', label: 'Room 101', sub: 'Ground Floor • Standard Twin • Maintenance OOO', target: '/front-desk', action: 'ROOM_VIEW' },
  { type: 'Room', label: 'Room 104', sub: 'Ground Floor • Executive Suite • Reserved (Vikramaditya)', target: '/front-desk', action: 'ROOM_VIEW' },
  { type: 'Room', label: 'Room 204', sub: 'First Floor • Deluxe King • Dirty Turnover Pending', target: '/housekeeping', action: 'ROOM_VIEW' },
  { type: 'Room', label: 'Room 208', sub: 'First Floor • Deluxe King • Expected Arrival', target: '/front-desk', action: 'ROOM_VIEW' },
  { type: 'Room', label: 'Room 305', sub: 'Second Floor • Family Suite • Reserved', target: '/front-desk', action: 'ROOM_VIEW' },

  // Invoices & Billing
  { type: 'Invoice', label: 'INV-2026/101', sub: '₹4,500 • Cash Settlement • Room 102', target: '/payments', action: 'INVOICE_VIEW' },
  { type: 'Invoice', label: 'POS-2026/8821', sub: '₹5,200 • HDFC EDC Card • Table #4', target: '/restaurant-pos', action: 'INVOICE_VIEW' },
  { type: 'Invoice', label: 'REC-2026-8828', sub: '₹4,500 • Front Desk Check-in Advance', target: '/payments', action: 'RECEIPT_VIEW' },

  // Food & POS
  { type: 'Food', label: 'Paneer Butter Masala', sub: 'North Indian Main • Kitchen KDS Station 1', target: '/restaurant-pos', action: 'MENU_ITEM' },
  { type: 'Food', label: 'Dal Makhani Special', sub: 'North Indian Main • Kitchen KDS Station 1', target: '/restaurant-pos', action: 'MENU_ITEM' },
  { type: 'Food', label: 'Tandoori Roti Butter', sub: 'Tandoor Station • Fast Dispatch', target: '/kitchen-kot', action: 'MENU_ITEM' },
  { type: 'Food', label: 'Masala Dosa with Chutney', sub: 'South Indian Breakfast • Station 2', target: '/kitchen-kot', action: 'MENU_ITEM' },
  { type: 'Food', label: 'South Indian Filter Coffee', sub: 'Beverage Bar • Table Orders', target: '/restaurant-pos', action: 'MENU_ITEM' },

  // Navigation
  { type: 'Navigation', label: 'Front Desk & Tape Chart', sub: 'Room rack matrix, check-ins and keycards', target: '/front-desk', action: 'NAV' },
  { type: 'Navigation', label: 'Reservations & Booking Calendar', sub: 'OTA bookings, advance payments and calendar', target: '/bookings', action: 'NAV' },
  { type: 'Navigation', label: 'Restaurant POS & Table Billing', sub: 'Dine-in tables, KOT generation and settle', target: '/restaurant-pos', action: 'NAV' },
  { type: 'Navigation', label: 'Kitchen Display System (KDS)', sub: 'Live kitchen order tickets and preparation', target: '/kitchen-kot', action: 'NAV' },
  { type: 'Navigation', label: 'Stock Items & Inventory', sub: 'Stock-in, stock-out and material audit', target: '/inventory', action: 'NAV' },
  { type: 'Navigation', label: 'Suppliers & Purchase Ledger', sub: 'Vendors, purchase bills and payment ledger', target: '/suppliers', action: 'NAV' },
  { type: 'Navigation', label: 'Room Cleaning & Housekeeping', sub: 'Room turnaround KDS and inspection status', target: '/housekeeping', action: 'NAV' },
  { type: 'Navigation', label: 'Repairs & Asset Maintenance', sub: 'Maintenance tickets, assets and AMC tracker', target: '/maintenance', action: 'NAV' },
  { type: 'Navigation', label: 'Cash Register & Shift Handover', sub: 'Denominations, petty payouts and close slip', target: '/payments', action: 'NAV' },
  { type: 'Navigation', label: 'Daily Expenses & Outflows', sub: 'Petty disbursements and expense daybook', target: '/expenses', action: 'NAV' },
  { type: 'Navigation', label: 'Night Audit & Reports', sub: 'Revenue telemetry, GSTR and audit summaries', target: '/reports', action: 'NAV' },
  { type: 'Navigation', label: 'Staff Directory & RBAC Security', sub: 'Employee profiles, security roles and matrix', target: '/roles', action: 'NAV' },
  { type: 'Navigation', label: 'Hotel Master Settings', sub: 'GSTIN, OTA credentials, printers and rules', target: '/settings', action: 'NAV' }
];

export default function TopHeader({
  isSidebarCollapsed,
  toggleSidebar,
  propertyName = "ABC Grand Hotel"
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const isFrontDesk = location.pathname === '/front-desk';
  const isRestaurantPos = location.pathname.includes('restaurant-pos') || location.pathname === '/restaurant' || location.pathname === '/pos';
  const isKitchenKot = location.pathname.includes('kitchen-kot') || location.pathname === '/kot-kitchen' || location.pathname === '/kitchen-orders';
  const isInventory =
    location.pathname === '/inventory' ||
    location.pathname.startsWith('/inventory/') ||
    location.pathname === '/stock' ||
    location.pathname === '/stock-items' ||
    location.pathname === '/stock-in';
  const isRecipes =
    location.pathname === '/recipes' ||
    location.pathname.startsWith('/recipes/') ||
    location.pathname === '/recipe';
  const { notify = () => {}, lowStockAlerts = [], arrivals = [] } = useHotelContext() || {};
  const { user = null, logout = () => {} } = useAuthContext() || {};

  // Current Clock Time
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Storage Quota Warning Banner State
  const [storageWarning, setStorageWarning] = useState(null);

  useEffect(() => {
    const handleStorageWarn = (e) => {
      const msg = e.detail?.message || 'Storage near limit — older archive logs pruned';
      setStorageWarning(msg);
      const timer = setTimeout(() => {
        setStorageWarning(null);
      }, 10000);
      return () => clearTimeout(timer);
    };

    window.addEventListener(STORAGE_WARNING_EVENT, handleStorageWarn);
    return () => window.removeEventListener(STORAGE_WARNING_EVENT, handleStorageWarn);
  }, []);

  // 1. Property Switcher State
  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [isPropertyDropdownOpen, setIsPropertyDropdownOpen] = useState(false);
  const [isAddPropertyModalOpen, setIsAddPropertyModalOpen] = useState(false);
  const [newPropertyForm, setNewPropertyForm] = useState({ name: '', location: '', rooms: 40 });

  const [selectedProperty, setSelectedProperty] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_active_property');
      if (saved) return saved;
    } catch (e) {
      console.warn(e);
    }
    return 'ABC Grand Hotel (Dhar, MP)';
  });

  const handleSelectProperty = (propName) => {
    setSelectedProperty(propName);
    try {
      localStorage.setItem('moliaan_active_property', propName);
    } catch (e) {
      console.warn(e);
    }
    setIsPropertyDropdownOpen(false);
    if (notify) notify('Switched active property context to ' + propName, 'success');
  };

  const handleCreateProperty = (e) => {
    e.preventDefault();
    if (!newPropertyForm.name.trim()) return;
    const newProp = {
      id: 'prop-' + Date.now(),
      name: newPropertyForm.name.trim(),
      location: newPropertyForm.location.trim() || 'Madhya Pradesh, India',
      rooms: Number(newPropertyForm.rooms) || 30,
      status: 'Active Branch'
    };
    setProperties(prev => [...prev, newProp]);
    handleSelectProperty(newProp.name);
    setIsAddPropertyModalOpen(false);
    setNewPropertyForm({ name: '', location: '', rooms: 40 });
  };

  // 2. Omni-Search Command Palette State (Press '/' or 'Ctrl+K' or 'F5')
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [omniSearchQuery, setOmniSearchQuery] = useState('');
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const paletteInputRef = useRef(null);

  // Contextual Front Desk Search State (/front-desk route)
  const [frontDeskSearchQuery, setFrontDeskSearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_frontdesk_search') || '';
    } catch (e) {
      return '';
    }
  });
  const frontDeskInputRef = useRef(null);

  useEffect(() => {
    if (!isFrontDesk && frontDeskSearchQuery) {
      setFrontDeskSearchQuery('');
      try {
        sessionStorage.removeItem('moliaan_frontdesk_search');
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('moliaan:frontdesk-search', { detail: '' }));
    }
  }, [isFrontDesk]);

  // Contextual Restaurant POS Search State (/restaurant-pos route)
  const [posSearchQuery, setPosSearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_pos_search') || '';
    } catch (e) {
      return '';
    }
  });
  const posInputRef = useRef(null);

  useEffect(() => {
    if (!isRestaurantPos && posSearchQuery) {
      setPosSearchQuery('');
      try {
        sessionStorage.removeItem('moliaan_pos_search');
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('moliaan:pos-search', { detail: '' }));
    }
  }, [isRestaurantPos]);

  // Contextual Kitchen KOT Search State (/kitchen-kot route)
  const [kotSearchQuery, setKotSearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_kot_search') || '';
    } catch (e) {
      return '';
    }
  });
  const kotInputRef = useRef(null);

  useEffect(() => {
    if (!isKitchenKot && kotSearchQuery) {
      setKotSearchQuery('');
      try {
        sessionStorage.removeItem('moliaan_kot_search');
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('moliaan:kot-search', { detail: '' }));
    }
  }, [isKitchenKot]);

  // Contextual Stock & Inventory Search State (/inventory route)
  const [inventorySearchQuery, setInventorySearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_inventory_search') || '';
    } catch (e) {
      return '';
    }
  });
  const inventoryInputRef = useRef(null);

  useEffect(() => {
    const syncInventorySearch = (e) => {
      if (typeof e.detail === 'string' && e.detail !== inventorySearchQuery) {
        setInventorySearchQuery(e.detail);
      }
    };
    window.addEventListener('moliaan:inventory-search', syncInventorySearch);
    return () => window.removeEventListener('moliaan:inventory-search', syncInventorySearch);
  }, [inventorySearchQuery]);

  useEffect(() => {
    if (!isInventory && inventorySearchQuery) {
      setInventorySearchQuery('');
      try {
        sessionStorage.removeItem('moliaan_inventory_search');
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('moliaan:inventory-search', { detail: '' }));
    }
    if (isInventory && isCommandPaletteOpen) {
      setIsCommandPaletteOpen(false);
    }
  }, [isInventory, inventorySearchQuery, isCommandPaletteOpen]);

  // Contextual Recipe Management Search State (/recipes route)
  const [recipesSearchQuery, setRecipesSearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_recipes_search') || '';
    } catch (e) {
      return '';
    }
  });
  const recipesInputRef = useRef(null);

  useEffect(() => {
    const syncRecipesSearch = (e) => {
      if (typeof e.detail === 'string' && e.detail !== recipesSearchQuery) {
        setRecipesSearchQuery(e.detail);
      }
    };
    window.addEventListener('moliaan:recipes-search', syncRecipesSearch);
    return () => window.removeEventListener('moliaan:recipes-search', syncRecipesSearch);
  }, [recipesSearchQuery]);

  useEffect(() => {
    if (!isRecipes && recipesSearchQuery) {
      setRecipesSearchQuery('');
      try {
        sessionStorage.removeItem('moliaan_recipes_search');
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('moliaan:recipes-search', { detail: '' }));
    }
    if (isRecipes && isCommandPaletteOpen) {
      setIsCommandPaletteOpen(false);
    }
  }, [isRecipes, recipesSearchQuery, isCommandPaletteOpen]);

  // 3. Quick Cash Drawer Slide-Over State & Live Shift Cash Sync
  const [isCashDrawerOpen, setIsCashDrawerOpen] = useState(false);
  const computeShiftCash = useCallback(() => {
    try {
      const savedTx = localStorage.getItem('moliaan_cash_register_transactions_v2');
      const savedPayouts = localStorage.getItem('moliaan_cash_register_payouts');
      if (savedTx) {
        const txs = JSON.parse(savedTx);
        const pys = savedPayouts ? JSON.parse(savedPayouts) : [];
        const openingFloat = txs.filter(t => t.type === 'FLOAT' && t.mode === 'CASH').reduce((sum, t) => sum + (Number(t.amount) || 0), 0) || 5000;
        const cashInward = txs.filter(t => t.mode === 'CASH' && t.type === 'IN').reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const cashOutward = txs.filter(t => t.mode === 'CASH' && t.type === 'OUT').reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const petty = pys.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
        const net = openingFloat + cashInward - cashOutward - petty;
        if (!isNaN(net) && net > 0) return net.toLocaleString('en-IN');
      }
    } catch (e) {
      console.warn(e);
    }
    return '24,000';
  }, []);

  const [shiftCash, setShiftCash] = useState(computeShiftCash);

  useEffect(() => {
    const handleCashUpdate = () => {
      setShiftCash(computeShiftCash());
    };
    window.addEventListener('storage', handleCashUpdate);
    window.addEventListener('moliaan_cash_updated', handleCashUpdate);
    return () => {
      window.removeEventListener('storage', handleCashUpdate);
      window.removeEventListener('moliaan_cash_updated', handleCashUpdate);
    };
  }, [computeShiftCash]);

  // 4. Notification Center State (Pre-memoized & 0ms latency)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationCategory, setNotificationCategory] = useState('All'); // 'All' | 'Urgent' | 'Stock' | 'Maintenance'
  const notificationContainerRef = useRef(null);
  const notificationPopoverRef = useRef(null);
  const [inventoryTick, setInventoryTick] = useState(0);

  useEffect(() => {
    const handleInventoryChange = () => {
      setInventoryTick((v) => v + 1);
    };
    window.addEventListener('storage', handleInventoryChange);
    window.addEventListener('moliaan_inventory_updated', handleInventoryChange);
    return () => {
      window.removeEventListener('storage', handleInventoryChange);
      window.removeEventListener('moliaan_inventory_updated', handleInventoryChange);
    };
  }, []);

  const [clearedNotificationIds, setClearedNotificationIds] = useState(() => {
    try {
      const saved = sessionStorage.getItem('moliaan_cleared_notifications');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Pre-memoize raw alert items from ERP sources (zero synchronous storage loops on click)
  const rawAlerts = useMemo(() => {
    const items = [];

    // A. Maintenance Alerts from moliaan_erp_maintenance_requests in localStorage
    try {
      const savedMaint = localStorage.getItem('moliaan_erp_maintenance_requests');
      if (savedMaint) {
        const reqs = JSON.parse(savedMaint);
        if (Array.isArray(reqs)) {
          const pending = reqs.filter(r => r.status === 'Pending' || r.status === 'In Progress');
          pending.slice(0, 3).forEach(r => {
            items.push({
              id: `maint-${r.id || r.code}`,
              title: `${r.room ? `Room ${r.room}: ` : ''}${r.requestType || 'Maintenance'} defect pending`,
              desc: r.notes || r.progressNotes || `Ticket ${r.code || `#${r.id}`} assigned to ${r.assignedTo || 'Sunil Tech'}`,
              time: r.time || '10m ago',
              category: 'Maintenance',
              urgent: r.priority === 'High' || r.priority === 'Critical',
              target: '/maintenance',
              actionLabel: 'View Ticket →'
            });
          });
        }
      }
    } catch (e) {
      console.warn('Failed to parse maintenance alerts in TopHeader', e);
    }

    // Fallback standard maintenance item if none in storage
    if (!items.some(i => i.category === 'Maintenance')) {
      items.push({
        id: 'maint-default-1',
        title: 'Room 101 AC repair pending',
        desc: 'Engineering ticket #102 assigned to Sunil Tech',
        time: '10m ago',
        category: 'Maintenance',
        urgent: true,
        target: '/maintenance',
        actionLabel: 'View Ticket →'
      });
    }

    // B. Low Stock Alerts dynamically generated from live inventory or context
    try {
      let liveItems = null;
      const savedItems = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_inventory_stock');
      if (savedItems) {
        try {
          const parsed = JSON.parse(savedItems);
          if (Array.isArray(parsed) && parsed.length > 0) {
            liveItems = parsed;
          }
        } catch (e) {}
      }

      // If live inventory exists, STRICTLY derive low stock alerts from it
      if (liveItems && liveItems.length > 0) {
        const lowItems = liveItems.filter(it => it.currentStock <= it.minStock);
        lowItems.slice(0, 4).forEach(it => {
          const needed = Math.max(1, (it.optimalStock || (it.minStock * 2)) - it.currentStock);
          items.push({
            id: `stock-${it.sku || it.id}`,
            itemSku: it.sku,
            itemName: it.name,
            neededQty: needed,
            title: `Low Stock: ${it.name}`,
            desc: `Current stock ${it.currentStock} ${it.unit} is below ${it.minStock} ${it.unit} min limit. Need to refill +${needed} ${it.unit}.`,
            time: 'Live',
            category: 'Stock',
            urgent: it.currentStock === 0,
            target: `/inventory?highlight=${encodeURIComponent(it.sku)}&action=stock-in`,
            actionLabel: `Refill +${needed} ${it.unit} (F2) →`
          });
        });
      } else if (lowStockAlerts && lowStockAlerts.length > 0) {
        // Fallback only when inventory has not yet been initialized
        lowStockAlerts.slice(0, 3).forEach(stk => {
          const needed = Math.max(1, (stk.reorderLevel || 50) - (stk.currentStock || 0));
          const skuCode = stk.id === 'STK-01' ? 'TOI001' : stk.id === 'STK-02' ? 'LIN001' : stk.id === 'STK-03' ? 'BEV001' : stk.id === 'STK-04' ? 'STA001' : stk.id;
          items.push({
            id: `stock-${stk.id}`,
            itemSku: skuCode,
            itemName: stk.item || stk.name,
            neededQty: needed,
            title: `Low Stock: ${stk.item || stk.name}`,
            desc: `Current stock ${stk.currentStock || 14} ${stk.unit || 'units'} is below ${stk.reorderLevel || 50} par. Need +${needed} ${stk.unit || 'units'}.`,
            time: '25m ago',
            category: 'Stock',
            urgent: stk.severity === 'Critical' || stk.currentStock === 0,
            target: `/inventory?highlight=${encodeURIComponent(skuCode)}&action=stock-in`,
            actionLabel: `Refill +${needed} ${stk.unit || 'units'} →`
          });
        });
      }
    } catch (e) {
      console.warn('Failed to parse low stock alerts in TopHeader', e);
    }

    // C. VIP Front Desk Arrival
    if (arrivals && arrivals.length > 0) {
      const nextArr = arrivals[0];
      items.push({
        id: `arrival-${nextArr.id}`,
        title: `VIP Arrival Due: ${nextArr.guestName}`,
        desc: `${nextArr.roomType || 'Deluxe King'} (${nextArr.roomNumber ? `Room ${nextArr.roomNumber}` : 'Room Pending'}) • MakeMyTrip VIP arrival`,
        time: '40m ago',
        category: 'Arrival',
        urgent: false,
        target: '/front-desk',
        actionLabel: 'Check-In →'
      });
    } else {
      items.push({
        id: 'arrival-default-1',
        title: 'VIP Arrival Due: Vikramaditya Roy',
        desc: 'MakeMyTrip VIP arrival expected at 12:30 PM (Room 104)',
        time: '40m ago',
        category: 'Arrival',
        urgent: false,
        target: '/front-desk',
        actionLabel: 'Check-In →'
      });
    }

    return items;
  }, [lowStockAlerts, arrivals, inventoryTick]);

  // Active un-cleared alerts
  const activeAlerts = useMemo(() => {
    return rawAlerts.filter(item => !clearedNotificationIds.has(item.id));
  }, [rawAlerts, clearedNotificationIds]);

  // Filtered by active tab
  const filteredAlerts = useMemo(() => {
    if (notificationCategory === 'Urgent') return activeAlerts.filter(a => a.urgent);
    if (notificationCategory === 'Stock') return activeAlerts.filter(a => a.category === 'Stock');
    if (notificationCategory === 'Maintenance') return activeAlerts.filter(a => a.category === 'Maintenance');
    return activeAlerts;
  }, [activeAlerts, notificationCategory]);

  const handleClearAllNotifications = useCallback((e) => {
    if (e) e.stopPropagation();
    const allIds = new Set(rawAlerts.map(a => a.id));
    setClearedNotificationIds(allIds);
    try {
      sessionStorage.setItem('moliaan_cleared_notifications', JSON.stringify(Array.from(allIds)));
    } catch (err) {
      console.warn(err);
    }
    if (notify) notify('All live alerts marked as read', 'info');
  }, [rawAlerts, notify]);

  // Click outside listener for instant dismiss
  useEffect(() => {
    if (!isNotificationOpen) return;

    const handleClickOutside = (e) => {
      if (
        notificationContainerRef.current &&
        !notificationContainerRef.current.contains(e.target)
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
    };
  }, [isNotificationOpen]);

  // 5. Manager Profile Dropdown State
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  // Filtered Omni-Search Results
  const filteredOmniResults = useMemo(() => {
    const q = omniSearchQuery.toLowerCase().trim();
    if (!q) {
      return OMNI_SEARCH_INDEX.slice(0, 8);
    }
    return OMNI_SEARCH_INDEX.filter(item =>
      item.label.toLowerCase().includes(q) ||
      item.sub.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [omniSearchQuery]);

  // Reset selected index on query change
  useEffect(() => {
    setSelectedResultIndex(0);
  }, [omniSearchQuery]);

  // Focus palette input when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => {
        if (paletteInputRef.current) paletteInputRef.current.focus();
      }, 50);
    }
  }, [isCommandPaletteOpen]);

  // Global Keyboard Listener & Custom Event for Header Hotkeys (/ or Ctrl+K or F5)
  useEffect(() => {
    const handleOpenOmni = () => {
      if (isFrontDesk) {
        frontDeskInputRef.current?.focus();
      } else if (isRestaurantPos) {
        posInputRef.current?.focus();
      } else if (isKitchenKot) {
        kotInputRef.current?.focus();
      } else if (isInventory) {
        inventoryInputRef.current?.focus();
      } else if (isRecipes) {
        recipesInputRef.current?.focus();
      } else {
        setIsCommandPaletteOpen(true);
      }
    };
    window.addEventListener('moliaan_open_omni_search', handleOpenOmni);

    const handleKeyDown = (e) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      // F2: Focus Restaurant POS menu search
      if (e.key === 'F2' && isRestaurantPos) {
        e.preventDefault();
        posInputRef.current?.focus();
        posInputRef.current?.select?.();
        return;
      }

      // Press '/' to focus contextual search or open command palette
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        if (isFrontDesk) {
          frontDeskInputRef.current?.focus();
          frontDeskInputRef.current?.select?.();
        } else if (isRestaurantPos) {
          posInputRef.current?.focus();
          posInputRef.current?.select?.();
        } else if (isKitchenKot) {
          kotInputRef.current?.focus();
          kotInputRef.current?.select?.();
        } else if (isInventory) {
          inventoryInputRef.current?.focus();
          inventoryInputRef.current?.select?.();
        } else if (isRecipes) {
          recipesInputRef.current?.focus();
          recipesInputRef.current?.select?.();
        } else if (!isCommandPaletteOpen) {
          setIsCommandPaletteOpen(true);
        }
        return;
      }

      // Ctrl+K / Cmd+K
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (isFrontDesk) {
          frontDeskInputRef.current?.focus();
          frontDeskInputRef.current?.select?.();
        } else if (isRestaurantPos) {
          posInputRef.current?.focus();
          posInputRef.current?.select?.();
        } else if (isKitchenKot) {
          kotInputRef.current?.focus();
          kotInputRef.current?.select?.();
        } else if (isInventory) {
          inventoryInputRef.current?.focus();
          inventoryInputRef.current?.select?.();
        } else if (isRecipes) {
          recipesInputRef.current?.focus();
          recipesInputRef.current?.select?.();
        } else {
          setIsCommandPaletteOpen(prev => !prev);
        }
        return;
      }

      // Escape: Close all dropdowns & modals or clear search
      if (e.key === 'Escape') {
        if (isFrontDesk && frontDeskSearchQuery) {
          setFrontDeskSearchQuery('');
          try {
            sessionStorage.removeItem('moliaan_frontdesk_search');
          } catch (err) {}
          window.dispatchEvent(new CustomEvent('moliaan:frontdesk-search', { detail: '' }));
          return;
        }
        if (isRestaurantPos && posSearchQuery) {
          setPosSearchQuery('');
          try {
            sessionStorage.removeItem('moliaan_pos_search');
          } catch (err) {}
          window.dispatchEvent(new CustomEvent('moliaan:pos-search', { detail: '' }));
          return;
        }
        if (isKitchenKot && kotSearchQuery) {
          setKotSearchQuery('');
          try {
            sessionStorage.removeItem('moliaan_kot_search');
          } catch (err) {}
          window.dispatchEvent(new CustomEvent('moliaan:kot-search', { detail: '' }));
          return;
        }
        if (isInventory && inventorySearchQuery) {
          setInventorySearchQuery('');
          try {
            sessionStorage.removeItem('moliaan_inventory_search');
          } catch (err) {}
          window.dispatchEvent(new CustomEvent('moliaan:inventory-search', { detail: '' }));
          return;
        }
        if (isRecipes && recipesSearchQuery) {
          setRecipesSearchQuery('');
          try {
            sessionStorage.removeItem('moliaan_recipes_search');
          } catch (err) {}
          window.dispatchEvent(new CustomEvent('moliaan:recipes-search', { detail: '' }));
          return;
        }
        if (isCommandPaletteOpen) { setIsCommandPaletteOpen(false); return; }
        if (isPropertyDropdownOpen) { setIsPropertyDropdownOpen(false); return; }
        if (isCashDrawerOpen) { setIsCashDrawerOpen(false); return; }
        if (isNotificationOpen) { setIsNotificationOpen(false); return; }
        if (isProfileDropdownOpen) { setIsProfileDropdownOpen(false); return; }
        if (isAddPropertyModalOpen) { setIsAddPropertyModalOpen(false); return; }
      }

      // Navigation inside Command Palette
      if (isCommandPaletteOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedResultIndex(prev => Math.min(filteredOmniResults.length - 1, prev + 1));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedResultIndex(prev => Math.max(0, prev - 1));
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const target = filteredOmniResults[selectedResultIndex];
          if (target) {
            setIsCommandPaletteOpen(false);
            setOmniSearchQuery('');
            navigate(target.target);
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('moliaan_open_omni_search', handleOpenOmni);
    };
  }, [
    isCommandPaletteOpen,
    isPropertyDropdownOpen,
    isCashDrawerOpen,
    isNotificationOpen,
    isProfileDropdownOpen,
    isAddPropertyModalOpen,
    filteredOmniResults,
    selectedResultIndex,
    isFrontDesk,
    frontDeskSearchQuery,
    isRestaurantPos,
    posSearchQuery,
    isKitchenKot,
    kotSearchQuery,
    isInventory,
    inventorySearchQuery,
    isRecipes,
    recipesSearchQuery,
    navigate
  ]);

  return (
    <>
      {storageWarning && (
        <div className="bg-amber-500 text-white text-[11px] font-bold px-4 py-1.5 flex items-center justify-between shadow-xs z-50 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{storageWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => setStorageWarning(null)}
            className="text-amber-100 hover:text-white font-black text-xs px-1.5 py-0.5 rounded hover:bg-amber-600 cursor-pointer"
          >
            ✕ Dismiss
          </button>
        </div>
      )}
      <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between select-none shrink-0 z-40 relative shadow-xs">
        {/* Left: Sidebar Collapse Toggle + Property Switcher */}
        <div className="flex items-center gap-2 shrink-0 relative">
          <button
            type="button"
            onClick={toggleSidebar}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-2xs"
            title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <Menu className="w-4.5 h-4.5" />
          </button>

          {/* Property Context Button */}
          <div
            onClick={() => setIsPropertyDropdownOpen(prev => !prev)}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200/90 rounded-xl cursor-pointer hover:bg-slate-100 transition-all shadow-2xs"
            title="Switch Hotel Property"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
            <span className="text-xs font-semibold text-slate-700 max-w-[140px] truncate">{selectedProperty}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          {/* Property Switcher Modal Dropdown */}
          {isPropertyDropdownOpen && (
            <div className="absolute left-10 top-11 w-76 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
                <span>Select Hotel Property</span>
                <span className="text-indigo-600 font-bold">{properties.length} Active</span>
              </div>
              <div className="space-y-1">
                {properties.map(prop => {
                  const isActive = selectedProperty === prop.name;
                  return (
                    <div
                      key={prop.id}
                      onClick={() => handleSelectProperty(prop.name)}
                      className={'p-2 rounded-xl flex items-center justify-between cursor-pointer transition-colors ' + (
                        isActive
                          ? 'bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold'
                          : 'hover:bg-slate-50 text-slate-700'
                      )}
                    >
                      <div className="min-w-0 pr-2">
                        <span className="text-xs font-bold block truncate">{prop.name}</span>
                        <span className="text-[10px] text-slate-500 block truncate">{prop.location} • {prop.rooms} Rooms</span>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsPropertyDropdownOpen(false);
                    setIsAddPropertyModalOpen(true);
                  }}
                  className="w-full py-2 px-2.5 rounded-xl hover:bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New Property</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Center: Page-Aware Unified Central Search Bar */}
        <div className="flex-1 max-w-xl mx-4">
          {isFrontDesk ? (
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={frontDeskInputRef}
                type="text"
                id="top-omni-search-input"
                data-testid="top-omni-search-input"
                value={frontDeskSearchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setFrontDeskSearchQuery(val);
                  try {
                    sessionStorage.setItem('moliaan_frontdesk_search', val);
                  } catch (err) {}
                  window.dispatchEvent(new CustomEvent('moliaan:frontdesk-search', { detail: val }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    e.nativeEvent?.stopPropagation?.();
                    frontDeskInputRef.current?.blur();
                    window.dispatchEvent(new CustomEvent('moliaan:frontdesk-focus-room'));
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    e.nativeEvent?.stopPropagation?.();
                    if (frontDeskSearchQuery) {
                      setFrontDeskSearchQuery('');
                      try {
                        sessionStorage.setItem('moliaan_frontdesk_search', '');
                      } catch (err) {}
                      window.dispatchEvent(new CustomEvent('moliaan:frontdesk-search', { detail: '' }));
                    } else {
                      frontDeskInputRef.current?.blur();
                      window.dispatchEvent(new CustomEvent('moliaan:frontdesk-focus-room'));
                    }
                  }
                }}
                placeholder="Search rooms, guests on Front Desk... (Press /)"
                className="w-full h-9 pl-10 pr-12 bg-white hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-xs font-medium"
              />
              {frontDeskSearchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setFrontDeskSearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_frontdesk_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:frontdesk-search', { detail: '' }));
                    frontDeskInputRef.current?.focus();
                  }}
                  className="absolute right-8 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer transition-colors"
                  title="Clear search (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                <span className="text-slate-400 text-[10px] font-mono">
                  /
                </span>
              </div>
            </div>
          ) : isRestaurantPos ? (
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={posInputRef}
                type="text"
                id="top-pos-search-input"
                data-testid="top-pos-search-input"
                value={posSearchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setPosSearchQuery(val);
                  try {
                    sessionStorage.setItem('moliaan_pos_search', val);
                  } catch (err) {}
                  window.dispatchEvent(new CustomEvent('moliaan:pos-search', { detail: val }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setPosSearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_pos_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:pos-search', { detail: '' }));
                    posInputRef.current?.blur();
                  }
                }}
                placeholder="Search menu items, dishes... (Press / or F2)"
                className="w-full h-9 pl-10 pr-16 bg-white hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-xs font-medium"
              />
              {posSearchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setPosSearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_pos_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:pos-search', { detail: '' }));
                    posInputRef.current?.focus();
                  }}
                  className="absolute right-12 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer transition-colors"
                  title="Clear search (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                <span className="text-slate-400 text-[10px] font-mono">
                  / or F2
                </span>
              </div>
            </div>
          ) : isKitchenKot ? (
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={kotInputRef}
                type="text"
                id="top-kot-search-input"
                data-testid="top-kot-search-input"
                value={kotSearchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setKotSearchQuery(val);
                  try {
                    sessionStorage.setItem('moliaan_kot_search', val);
                  } catch (err) {}
                  window.dispatchEvent(new CustomEvent('moliaan:kot-search', { detail: val }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setKotSearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_kot_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:kot-search', { detail: '' }));
                    kotInputRef.current?.blur();
                  }
                }}
                placeholder="Search KOT #, table, room, dish on Kitchen Display... (Press /)"
                className="w-full h-9 pl-10 pr-12 bg-white hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-xs font-medium"
              />
              {kotSearchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setKotSearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_kot_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:kot-search', { detail: '' }));
                    kotInputRef.current?.focus();
                  }}
                  className="absolute right-8 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer transition-colors"
                  title="Clear search (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                <span className="text-slate-400 text-[10px] font-mono">
                  /
                </span>
              </div>
            </div>
          ) : isInventory ? (
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inventoryInputRef}
                type="text"
                id="top-inventory-search-input"
                data-testid="top-inventory-search-input"
                value={inventorySearchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setInventorySearchQuery(val);
                  try {
                    sessionStorage.setItem('moliaan_inventory_search', val);
                  } catch (err) {}
                  window.dispatchEvent(new CustomEvent('moliaan:inventory-search', { detail: val }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    inventoryInputRef.current?.blur();
                    window.dispatchEvent(new CustomEvent('moliaan:inventory-focus-table'));
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (inventorySearchQuery) {
                      setInventorySearchQuery('');
                      try {
                        sessionStorage.removeItem('moliaan_inventory_search');
                      } catch (err) {}
                      window.dispatchEvent(new CustomEvent('moliaan:inventory-search', { detail: '' }));
                    } else {
                      inventoryInputRef.current?.blur();
                    }
                  }
                }}
                placeholder="Search Stock & Inventory: item, SKU, category, supplier... (Press /)"
                className="w-full h-9 pl-10 pr-12 bg-white hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-xs font-medium"
              />
              {inventorySearchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setInventorySearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_inventory_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:inventory-search', { detail: '' }));
                    inventoryInputRef.current?.focus();
                  }}
                  className="absolute right-8 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer transition-colors"
                  title="Clear search (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                <span className="text-slate-400 text-[10px] font-mono">
                  /
                </span>
              </div>
            </div>
          ) : isRecipes ? (
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={recipesInputRef}
                type="text"
                id="top-recipes-search-input"
                data-testid="top-recipes-search-input"
                value={recipesSearchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setRecipesSearchQuery(val);
                  try {
                    sessionStorage.setItem('moliaan_recipes_search', val);
                  } catch (err) {}
                  window.dispatchEvent(new CustomEvent('moliaan:recipes-search', { detail: val }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    recipesInputRef.current?.blur();
                    window.dispatchEvent(new CustomEvent('moliaan:recipes-focus-table'));
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (recipesSearchQuery) {
                      setRecipesSearchQuery('');
                      try {
                        sessionStorage.removeItem('moliaan_recipes_search');
                      } catch (err) {}
                      window.dispatchEvent(new CustomEvent('moliaan:recipes-search', { detail: '' }));
                    } else {
                      recipesInputRef.current?.blur();
                    }
                  }
                }}
                placeholder="Search Recipes: dish name, menu code, category... (Press /)"
                className="w-full h-9 pl-10 pr-12 bg-white hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-xs font-medium"
              />
              {recipesSearchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setRecipesSearchQuery('');
                    try {
                      sessionStorage.removeItem('moliaan_recipes_search');
                    } catch (err) {}
                    window.dispatchEvent(new CustomEvent('moliaan:recipes-search', { detail: '' }));
                    recipesInputRef.current?.focus();
                  }}
                  className="absolute right-8 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer transition-colors"
                  title="Clear search (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                <span className="text-slate-400 text-[10px] font-mono">
                  /
                </span>
              </div>
            </div>
          ) : (
            <div
              onClick={() => setIsCommandPaletteOpen(true)}
              className="relative w-full cursor-pointer group"
            >
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-blue-600 transition-colors"/>
              <div className="w-full h-9 pl-10 pr-12 bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-400 rounded-xl text-xs text-slate-500 flex items-center shadow-xs transition-all font-medium">
                <span>Search: guest, invoice, room, food, routes...</span>
              </div>
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <span className="text-slate-400 text-[10px] font-mono">
                  /
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Operational Telemetry & Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Live Date Pill */}
          <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200/90 px-3 py-1.5 rounded-xl font-medium shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span>{currentTime.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>

          {/* Live Time Pill */}
          <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-800 bg-slate-50 border border-slate-200/90 px-3 py-1.5 rounded-xl font-bold shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-mono">{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
          </div>

          {/* Live Shift Cash Pill */}
          <div
            onClick={() => setIsCashDrawerOpen(true)}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-2 shadow-2xs active:scale-95"
            title="Click to view Cash Register details"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Shift Cash: ₹ {shiftCash}</span>
          </div>

          {/* Notification Center (Bell Icon) */}
          <div className="relative" ref={notificationContainerRef}>
            <button
              type="button"
              id="btn-bell-notifications"
              onClick={(e) => {
                e.stopPropagation();
                setIsNotificationOpen(prev => !prev);
              }}
              className="relative p-2 text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer shadow-2xs active:scale-95"
              title="Notifications & Alerts"
            >
              <Bell className="w-4 h-4"/>
              {activeAlerts.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 ring-2 ring-white animate-pulse"/>
              )}
            </button>

            {/* Notification Drawer Popover */}
            {isNotificationOpen && (
              <div
                ref={notificationPopoverRef}
                id="popover-notifications"
                className="absolute right-0 top-full mt-2 w-[360px] sm:w-[380px] bg-white rounded-2xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
              >
                {/* Popover Header */}
                <div className="p-3 bg-white border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Bell className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-900">Live Alerts & Tasks</span>
                    <span
                      id="badge-notification-count"
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-mono"
                    >
                      {activeAlerts.length} New
                    </span>
                  </div>
                  <button
                    type="button"
                    id="btn-clear-notifications"
                    onClick={handleClearAllNotifications}
                    className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                {/* Quick Category Filter Tabs */}
                <div className="px-3 py-2 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1 overflow-x-auto scrollbar-none">
                  {['All', 'Urgent', 'Stock', 'Maintenance'].map((cat) => {
                    const isActive = notificationCategory === cat;
                    const count = cat === 'All'
                      ? activeAlerts.length
                      : cat === 'Urgent'
                      ? activeAlerts.filter(a => a.urgent).length
                      : cat === 'Stock'
                      ? activeAlerts.filter(a => a.category === 'Stock').length
                      : activeAlerts.filter(a => a.category === 'Maintenance').length;

                    return (
                      <button
                        key={cat}
                        type="button"
                        id={`tab-notif-${cat.toLowerCase()}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setNotificationCategory(cat);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'text-slate-600 hover:bg-slate-200/60'
                        }`}
                      >
                        <span>{cat}</span>
                        <span className={`text-[9px] px-1 py-0.2 rounded-full font-mono ${
                          isActive ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Notification Rows List */}
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100" id="notification-list">
                  {filteredAlerts.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      <Check className="w-7 h-7 text-emerald-500 mx-auto mb-1.5" />
                      <p className="font-bold text-slate-700">All alerts cleared</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">No pending tasks in this category</p>
                    </div>
                  ) : (
                    filteredAlerts.map((n) => {
                      const isMaintenance = n.category === 'Maintenance';
                      const isStock = n.category === 'Stock';
                      const CategoryIcon = isMaintenance ? Wrench : isStock ? Package : BedDouble;

                      return (
                        <div
                          key={n.id}
                          onClick={() => {
                            setIsNotificationOpen(false);
                            if (n.target) {
                              navigate(n.target, {
                                state: {
                                  highlightSku: n.itemSku || n.id,
                                  autoStockIn: n.category === 'Stock',
                                  suggestedQty: n.neededQty,
                                  itemName: n.itemName
                                }
                              });
                            }
                          }}
                          className="p-3 bg-white hover:bg-slate-50/80 transition-colors cursor-pointer flex items-start gap-3 group"
                        >
                          {/* Semantic Icon with Soft Tint */}
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                              isMaintenance
                                ? 'bg-amber-50 text-amber-600 border-amber-200/70'
                                : isStock
                                ? 'bg-rose-50 text-rose-600 border-rose-200/70'
                                : 'bg-blue-50 text-blue-600 border-blue-200/70'
                            }`}
                          >
                            <CategoryIcon className="w-4 h-4" />
                          </div>

                          {/* Content Body */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-1">
                              <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                                {n.title}
                              </h4>
                              <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                                {n.time}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug mt-0.5 line-clamp-2">
                              {n.desc}
                            </p>

                            {/* Footer Strip with Action Button */}
                            <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-slate-100/60">
                              {n.urgent ? (
                                <span className="text-[9px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded font-mono">
                                  Urgent
                                </span>
                              ) : (
                                <span className="text-[9px] font-medium text-slate-400 capitalize">
                                  {n.category}
                                </span>
                              )}
                              <span className="text-[10px] font-bold text-indigo-600 group-hover:text-indigo-700 flex items-center gap-0.5 group-hover:underline">
                                <span>{n.actionLabel || 'View Details →'}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Manager Profile Dropdown */}
          <div className="relative pl-1 border-l border-slate-200">
            <div
              onClick={() => setIsProfileDropdownOpen(prev => !prev)}
              className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded-xl transition-all active:scale-95"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                RS
              </div>
              <div className="hidden md:block leading-tight text-left">
                <span className="text-xs font-bold text-slate-900 block">Rahul Sharma</span>
                <span className="text-[10px] text-slate-500 font-medium">General Manager</span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 hidden md:block"/>
            </div>

            {/* Profile Dropdown Menu */}
            {isProfileDropdownOpen && (
              <div className="absolute right-0 top-11 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
                <div className="p-2 border-b border-slate-100 mb-1">
                  <div className="font-bold text-slate-900">Rahul Sharma</div>
                  <div className="text-[10px] text-slate-400">gm@abcgrandhotel.com</div>
                  <span className="inline-block mt-1 text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Administrator (Full Access)
                  </span>
                </div>

                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full p-2 rounded-lg hover:bg-slate-50 text-left font-semibold text-slate-700 flex items-center gap-2 transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-400" />
                    <span>Hotel Settings (Alt+S)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      navigate('/payments');
                    }}
                    className="w-full p-2 rounded-lg hover:bg-slate-50 text-left font-semibold text-slate-700 flex items-center gap-2 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                    <span>Switch Shift (F12)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full p-2 rounded-lg hover:bg-rose-50 text-left font-bold text-rose-600 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================================
       * MODAL: ADD NEW PROPERTY MODAL
       * ========================================================================= */}
      {isAddPropertyModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            onClick={() => setIsAddPropertyModalOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
          />
          <form
            onSubmit={handleCreateProperty}
            className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden z-50 animate-in zoom-in-95 duration-150"
          >
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Add New Hotel Property</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddPropertyModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Property Name *</label>
                <input
                  type="text"
                  required
                  value={newPropertyForm.name}
                  onChange={(e) => setNewPropertyForm({ ...newPropertyForm, name: e.target.value })}
                  placeholder="e.g. ABC Resort & Spa (Ujjain)"
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Location / Address</label>
                <input
                  type="text"
                  value={newPropertyForm.location}
                  onChange={(e) => setNewPropertyForm({ ...newPropertyForm, location: e.target.value })}
                  placeholder="e.g. Mahakal Marg, Ujjain, MP"
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Total Rooms Count</label>
                <input
                  type="number"
                  value={newPropertyForm.rooms}
                  onChange={(e) => setNewPropertyForm({ ...newPropertyForm, rooms: e.target.value })}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddPropertyModalOpen(false)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Register Property</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =========================================================================
       * MODAL: OMNI-SEARCH COMMAND PALETTE (Press '/' or Ctrl+K or F5)
       * ========================================================================= */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            onClick={() => setIsCommandPaletteOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-150"
          />

          {/* Centered Modal */}
          <div className="fixed top-20 left-1/2 -translate-x-1/2 w-[550px] max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 flex flex-col gap-2.5 animate-in fade-in zoom-in-95 duration-150">
            {/* Search Input Bar */}
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                ref={paletteInputRef}
                type="text"
                value={omniSearchQuery}
                onChange={(e) => setOmniSearchQuery(e.target.value)}
                placeholder="Search Guests, Invoices, Rooms, Menu Items, Routes..."
                className="w-full h-10 pl-9 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900 font-semibold placeholder-slate-400"
              />
              {omniSearchQuery && (
                <button
                  type="button"
                  onClick={() => setOmniSearchQuery('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Results List */}
            <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
              {filteredOmniResults.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  No matching records found for "{omniSearchQuery}"
                </div>
              ) : (
                filteredOmniResults.map((item, idx) => {
                  const isSelected = selectedResultIndex === idx;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setIsCommandPaletteOpen(false);
                        setOmniSearchQuery('');
                        navigate(item.target);
                      }}
                      className={'p-2 rounded-xl flex items-center justify-between cursor-pointer transition-colors ' + (
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'hover:bg-slate-50 text-slate-700'
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={'text-[10px] font-bold px-1.5 py-0.5 rounded font-mono uppercase ' + (
                          isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-600'
                        )}>
                          {item.type}
                        </span>
                        <div className="min-w-0">
                          <span className={'text-xs font-bold block truncate ' + (isSelected ? 'text-white' : 'text-slate-900')}>
                            {item.label}
                          </span>
                          <span className={'text-[10px] block truncate ' + (isSelected ? 'text-indigo-200' : 'text-slate-400')}>
                            {item.sub}
                          </span>
                        </div>
                      </div>

                      <ChevronRight className={'w-3.5 h-3.5 shrink-0 ' + (isSelected ? 'text-white' : 'text-slate-400')} />
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Telemetry */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>↑/↓ Navigate • Enter to Open • Esc to Close</span>
              <span>HotelERP Universal Search</span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * SLIDE-OVER: QUICK CASH DRAWER SUMMARY (From Cash Pill Click)
       * ========================================================================= */}
      {isCashDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            onClick={() => setIsCashDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-150"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 z-50">
            <div className="w-84 max-w-full bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between h-full p-4 animate-in slide-in-from-right duration-150 text-xs">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Shift Cash Drawer</h3>
                      <span className="text-[10px] text-emerald-700 font-semibold">● Active Morning Shift</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => setIsCashDrawerOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Telemetry Summary */}
                <div className="space-y-2.5 pt-4">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between">
                    <span className="text-slate-500">Opening Till Float:</span>
                    <strong className="font-mono text-slate-900">₹ 5,000</strong>
                  </div>

                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 flex justify-between text-emerald-950">
                    <span>Cash Inward (+):</span>
                    <strong className="font-mono font-bold">+ ₹ 19,000</strong>
                  </div>

                  <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex justify-between text-amber-950">
                    <span>Petty Payouts (-):</span>
                    <strong className="font-mono font-bold">- ₹ 0</strong>
                  </div>

                  <div className="p-3 bg-indigo-50 border-2 border-indigo-500 rounded-xl flex justify-between text-indigo-950 items-center">
                    <div>
                      <span className="text-[10px] font-bold uppercase block text-indigo-800">Physical Net Cash:</span>
                      <span className="text-base font-black font-mono">₹ {shiftCash}</span>
                    </div>
                    <span className="text-[9px] font-bold bg-indigo-200 text-indigo-900 px-1.5 py-0.5 rounded">
                      Balanced
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-900 text-white rounded-xl flex justify-between">
                    <span className="text-slate-400">Total Shift Turnover:</span>
                    <strong className="font-mono font-bold">₹ 47,320</strong>
                  </div>
                </div>
              </div>

              {/* Bottom CTA */}
              <div className="pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsCashDrawerOpen(false);
                    navigate('/payments');
                  }}
                  className="w-full h-8 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Open Full Cash Register</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
