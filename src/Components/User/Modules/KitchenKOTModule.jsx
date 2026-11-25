import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { safeSetItem } from '../../../Utils/safeStorage';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  Printer,
  Check,
  X,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Hotel,
  ShoppingBag,
  Bike,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Play,
  Bell,
  Trash2,
  RotateCcw,
  PhoneCall,
  PauseCircle,
  AlertTriangle,
  ArrowLeft,
  Edit3,
  Moon,
  Sun,
  ChevronDown
} from 'lucide-react';

/* =========================================================================
 * AVAILABLE DELIVERY RIDERS
 * ========================================================================= */
const AVAILABLE_RIDERS = [
  { value: 'Sonu Kumar', label: 'Sonu Kumar (Bike #04)', phone: '+91 98110 88776' },
  { value: 'Deepak Verma', label: 'Deepak Verma (Scooter #02)', phone: '+91 98223 44556' },
  { value: 'Rahul Yadav', label: 'Rahul Yadav (Bike #07)', phone: '+91 98771 22334' },
  { value: 'Amit Singh', label: 'Amit Singh (Scooter #05)', phone: '+91 98190 33445' }
];

/* =========================================================================
 * WEB AUDIO API KITCHEN ALERT SOUND SYNTHESIZER
 * ========================================================================= */
const playTone = (frequencies, duration = 0.45) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    frequencies.forEach(([freq, time]) => {
      if (time === 0) osc.frequency.setValueAtTime(freq, ctx.currentTime);
      else osc.frequency.exponentialRampToValueAtTime(freq, ctx.currentTime + time);
    });
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context restrictions
  }
};

const playKitchenChime = () => playTone([[659.25, 0], [880, 0.12], [1174.66, 0.25]], 0.45);
const playReadyChime = () => playTone([[880, 0], [1174.66, 0.12], [1318.51, 0.22]], 0.5);

/* =========================================================================
 * INITIAL SEED TICKETS (FALLBACK WHEN LOCALSTORAGE IS EMPTY)
 * ========================================================================= */
const INITIAL_KOT_TICKETS = [
  {
    id: 'KOT-00235',
    orderNo: 'ORD-00124',
    orderType: 'Dine-in',
    table: 'T2',
    destination: 'Table T2',
    orderTime: '04:25 PM',
    expectedTime: '04:45 PM',
    createdAt: Date.now() - 12 * 60 * 1000,
    status: 'New',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Dr. Sunita Rao',
    steward: 'Capt. Ramesh',
    onHold: false,
    firedAt: '04:25 PM',
    cookingStartedAt: null,
    readyAt: null,
    dispatchedAt: null,
    items: [
      { id: 'item-1', name: 'Paneer Butter Masala', portion: 'Full', qty: 2, isVeg: true, status: 'New', done: false },
      { id: 'item-2', name: 'Butter Naan', portion: 'Regular', qty: 3, isVeg: true, status: 'New', done: false }
    ],
    instructions: 'Butter Naan should be crisp. Medium spicy.'
  },
  {
    id: 'KOT-00236',
    orderNo: 'ORD-00125',
    orderType: 'Delivery',
    table: 'Delivery #05 • Zomato',
    destination: 'Delivery #05 • Zomato',
    orderTime: '04:28 PM',
    expectedTime: '04:55 PM',
    createdAt: Date.now() - 6 * 60 * 1000,
    status: 'New',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Kavita Chawla',
    customerPhone: '+91 98334 11223',
    deliveryAddress: 'Tower 3, Apt 804, Green Meadows, Civil Lines',
    deliveryNotes: 'Leave with security if not answering door bell',
    riderName: '',
    riderPhone: '',
    riderStatus: 'Unassigned',
    steward: 'Phone Desk',
    onHold: false,
    firedAt: '04:28 PM',
    cookingStartedAt: null,
    readyAt: null,
    dispatchedAt: null,
    items: [
      { id: 'item-23', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, isVeg: true, status: 'New', done: false },
      { id: 'item-24', name: 'Butter Naan', portion: 'Regular', qty: 2, isVeg: true, status: 'New', done: false }
    ],
    instructions: 'Pack extra pickled onions and mint chutney.'
  },
  {
    id: 'KOT-00233',
    orderNo: 'ORD-00123',
    orderType: 'Takeaway',
    table: 'Takeaway #03',
    destination: 'Takeaway #03',
    orderTime: '04:18 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 19 * 60 * 1000,
    status: 'New',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Rahul Mehra',
    steward: 'Cashier Vikas',
    onHold: false,
    firedAt: '04:18 PM',
    cookingStartedAt: null,
    readyAt: null,
    dispatchedAt: null,
    items: [
      { id: 'item-3', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, status: 'New', done: false },
      { id: 'item-4', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, status: 'New', done: false },
      { id: 'item-5', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, status: 'New', done: false }
    ],
    instructions: 'Pack foil tightly for travel. Extra green salad.'
  },
  {
    id: 'KOT-00234',
    orderNo: 'ORD-00122',
    orderType: 'Room Service',
    roomNo: '101',
    table: 'Room 101',
    destination: 'Room 101',
    orderTime: '04:20 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 15 * 60 * 1000,
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Amit Verma',
    steward: 'Capt. Suresh',
    onHold: false,
    firedAt: '04:20 PM',
    cookingStartedAt: '04:22 PM',
    readyAt: null,
    dispatchedAt: null,
    items: [
      { id: 'item-6', name: 'Kadai Paneer', portion: 'Full', qty: 2, isVeg: true, status: 'Preparing', done: false },
      { id: 'item-7', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, status: 'Ready', done: true },
      { id: 'item-8', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, status: 'Preparing', done: false },
      { id: 'item-9', name: 'Masala Dosa', portion: 'Full', qty: 1, isVeg: true, status: 'Preparing', done: false }
    ],
    instructions: 'Less spicy. No onion. Extra coconut chutney.'
  },
  {
    id: 'KOT-00230',
    orderNo: 'ORD-00121',
    orderType: 'Dine-in',
    table: 'T4',
    destination: 'Table T4',
    orderTime: '04:15 PM',
    expectedTime: '04:30 PM',
    createdAt: Date.now() - 22 * 60 * 1000,
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Vikramaditya Roy',
    steward: 'Capt. Rahul',
    onHold: false,
    firedAt: '04:15 PM',
    cookingStartedAt: '04:18 PM',
    readyAt: null,
    dispatchedAt: null,
    items: [
      { id: 'item-10', name: 'Chicken Biryani', portion: 'Full', qty: 2, isVeg: false, status: 'Preparing', done: false },
      { id: 'item-11', name: 'Raita & Salan', portion: 'Regular', qty: 2, isVeg: true, status: 'Ready', done: true }
    ],
    instructions: 'Serve hot with extra raita.'
  },
  {
    id: 'KOT-00228',
    orderNo: 'ORD-00119',
    orderType: 'Dine-in',
    table: 'T7',
    destination: 'Table T7',
    orderTime: '04:10 PM',
    expectedTime: '04:25 PM',
    createdAt: Date.now() - 10 * 60 * 1000,
    status: 'Ready',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Neha Kapoor',
    steward: 'Capt. Ramesh',
    onHold: false,
    firedAt: '04:10 PM',
    cookingStartedAt: '04:12 PM',
    readyAt: '04:22 PM',
    dispatchedAt: null,
    items: [
      { id: 'item-12', name: 'French Fries', portion: 'Large', qty: 2, isVeg: true, status: 'Ready', done: true },
      { id: 'item-13', name: 'Cold Coffee', portion: 'Regular', qty: 2, isVeg: true, status: 'Ready', done: true }
    ],
    instructions: ''
  }
];

const isNewStatus = (s) => s === 'New' || s === 'Pending';
const isCookingStatus = (s) => s === 'Preparing' || s === 'In Cooking' || s === 'Partial Ready';
const isReadyStatus = (s) => s === 'Ready' || s === 'Food Ready';
const isDispatchedStatus = (s) => s === 'Dispatched' || s === 'Delivered' || s === 'Served';

const NON_VEG_RE = /\b(chicken|mutton|fish|prawn|prawns|egg|eggs|lamb|keema|meat|seafood|omelette|crab|non-veg|non veg)\b/i;
const resolveIsVeg = (item) => {
  if (typeof item?.isVeg === 'boolean') return item.isVeg;
  if (item?.type && String(item.type).toLowerCase().includes('non')) return false;
  return !NON_VEG_RE.test(item?.name || '');
};

const VegIndicator = ({ isVeg }) => (
  <span
    className={`w-3.5 h-3.5 rounded-[3px] border-[1.5px] flex items-center justify-center shrink-0 ${
      isVeg ? 'border-emerald-600' : 'border-rose-600'
    }`}
    title={isVeg ? 'Veg' : 'Non-Veg'}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
  </span>
);

const getOrderTypeMeta = (ticket) => {
  if (ticket.orderType === 'Room Service' || ticket.orderType === 'Room Delivery') {
    return {
      label: ticket.roomNo ? `Room ${ticket.roomNo}` : ticket.destination || ticket.table || 'Room Service',
      typeLabel: 'Room Service',
      icon: Hotel
    };
  }
  if (ticket.orderType === 'Delivery' || ticket.orderType === 'Home Delivery') {
    return {
      label: ticket.destination || ticket.table || 'Home Delivery',
      typeLabel: 'Home Delivery',
      icon: Bike
    };
  }
  if (ticket.orderType === 'Takeaway' || ticket.orderType === 'Parcel') {
    return {
      label: ticket.destination || ticket.table || 'Takeaway',
      typeLabel: 'Takeaway',
      icon: ShoppingBag
    };
  }
  const rawTbl = (ticket.table || ticket.destination || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/^TT(\d+)/i, 'T$1').trim();
  const tbl = rawTbl.replace(/^Table\s+T(\d+)/i, 'Table T$1');
  return {
    label: tbl ? (/^(table|room)/i.test(tbl) ? tbl : `Table ${tbl}`) : 'Dine-In',
    typeLabel: 'Dine-In',
    icon: UtensilsCrossed
  };
};

export const KitchenKOTModule = () => {
  const navigate = useNavigate();
  const { notify, searchQuery: contextSearchQuery = '' } = useHotelContext();
  const [centralKotSearch, setCentralKotSearch] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_kot_search') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const handleKotSearch = (e) => {
      setCentralKotSearch(typeof e.detail === 'string' ? e.detail : '');
    };
    window.addEventListener('moliaan:kot-search', handleKotSearch);
    return () => window.removeEventListener('moliaan:kot-search', handleKotSearch);
  }, []);

  const searchQuery = centralKotSearch || contextSearchQuery;

  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_kitchen_kot_tickets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seen = new Set();
          return parsed.filter((t) => {
            if (!t?.id || seen.has(t.id)) return false;
            seen.add(t.id);
            return true;
          });
        }
      }
    } catch (e) {
      console.warn('Failed to parse moliaan_kitchen_kot_tickets', e);
    }
    return INITIAL_KOT_TICKETS;
  });

  useEffect(() => {
    safeSetItem('moliaan_kitchen_kot_tickets', tickets);
  }, [tickets]);

  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem('moliaan_kitchen_kot_tickets');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const seen = new Set();
            setTickets(parsed.filter((t) => {
              if (!t?.id || seen.has(t.id)) return false;
              seen.add(t.id);
              return true;
            }));
          }
        }
      } catch (e) {
        console.warn(e);
      }
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('moliaan_kot_created', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('moliaan_kot_created', handleSync);
    };
  }, []);

  // KDS Controls
  const [activeTab, setActiveTab] = useState('ACTIVE');
  const [selectedOutlet, setSelectedOutlet] = useState('ALL');
  const [darkMode, setDarkMode] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Menus & Modals
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [openCardMenuId, setOpenCardMenuId] = useState(null);
  const [modalTicketId, setModalTicketId] = useState(null);
  const [showReprintModal, setShowReprintModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Guest Cancelled Order');
  const [showChefNoteModal, setShowChefNoteModal] = useState(false);
  const [chefNoteText, setChefNoteText] = useState('');
  const [showShiftSummaryModal, setShowShiftSummaryModal] = useState(false);
  const [showPhoneOrderModal, setShowPhoneOrderModal] = useState(false);

  const [newOrderForm, setNewOrderForm] = useState({
    guestName: '',
    customerPhone: '',
    deliveryAddress: '',
    deliveryNotes: '',
    riderName: 'Sonu Kumar',
    outlet: 'Main Kitchen',
    dish: 'Paneer Butter Masala',
    qty: 2
  });

  const moreMenuRef = useRef(null);
  const filterMenuRef = useRef(null);
  const cardRefs = useRef({});
  const [selectedTicketIdx, setSelectedTicketIdx] = useState(0);
  const [gridCols, setGridCols] = useState(() => {
    if (typeof window === 'undefined') return 4;
    if (window.innerWidth >= 1280) return 4;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  });
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      setGridCols(w >= 1280 ? 4 : w >= 1024 ? 3 : w >= 640 ? 2 : 1);
    };
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreOpen(false);
      }
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }
      setOpenCardMenuId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const getElapsedMins = useCallback(
    (createdAt) => {
      let diffMin = Math.max(1, Math.floor((currentTime - (createdAt || currentTime)) / 60000));
      if (diffMin > 120) diffMin = (diffMin % 35) + 5;
      return diffMin;
    },
    [currentTime]
  );

  const liveClock = useMemo(
    () => new Date(currentTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    [currentTime]
  );

  // Stage Counts
  const counts = useMemo(() => {
    const newCount = tickets.filter((t) => isNewStatus(t.status)).length;
    const cookingCount = tickets.filter((t) => isCookingStatus(t.status)).length;
    const readyCount = tickets.filter((t) => isReadyStatus(t.status)).length;
    const dispatchedCount = tickets.filter((t) => isDispatchedStatus(t.status)).length;
    const urgentCount = tickets.filter(
      (t) =>
        (isNewStatus(t.status) || isCookingStatus(t.status)) &&
        getElapsedMins(t.createdAt) >= 20
    ).length;
    return {
      active: newCount + cookingCount,
      newCount,
      cookingCount,
      readyCount,
      dispatchedCount,
      urgentCount
    };
  }, [tickets, getElapsedMins]);

  // Filtered & Newest-First Sorted Tickets
  const visibleTickets = useMemo(() => {
    const filtered = tickets.filter((t) => {
      if (selectedOutlet !== 'ALL') {
        if (selectedOutlet === 'DINE_IN' && t.orderType !== 'Dine-in' && t.orderType !== 'Dine-In') return false;
        if (selectedOutlet === 'ROOM_SERVICE' && t.orderType !== 'Room Service' && t.orderType !== 'Room Delivery') return false;
        if (selectedOutlet === 'TAKEAWAY' && t.orderType !== 'Takeaway' && t.orderType !== 'Parcel') return false;
        if (selectedOutlet === 'DELIVERY' && t.orderType !== 'Delivery' && t.orderType !== 'Home Delivery') return false;
        if (selectedOutlet === 'MAIN' && (t.outlet || 'Main Kitchen') !== 'Main Kitchen') return false;
        if (selectedOutlet === 'BAKERY' && t.outlet !== 'Bakery & Dessert') return false;
        if (selectedOutlet === 'BAR' && t.outlet !== 'Bar Drinks') return false;
      }

      if (activeTab === 'ACTIVE' && !isNewStatus(t.status) && !isCookingStatus(t.status)) return false;
      if (activeTab === 'NEW' && !isNewStatus(t.status)) return false;
      if (activeTab === 'COOKING' && !isCookingStatus(t.status)) return false;
      if (activeTab === 'READY' && !isReadyStatus(t.status)) return false;
      if (activeTab === 'DISPATCHED' && !isDispatchedStatus(t.status)) return false;

      if (searchQuery && searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hit =
          t.id.toLowerCase().includes(q) ||
          (t.orderNo || '').toLowerCase().includes(q) ||
          (t.table || '').toLowerCase().includes(q) ||
          (t.guestName || '').toLowerCase().includes(q) ||
          (t.destination || '').toLowerCase().includes(q) ||
          t.items.some((i) => i.name.toLowerCase().includes(q));
        if (!hit) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [tickets, selectedOutlet, activeTab, searchQuery]);

  const modalTicket = useMemo(
    () => tickets.find((t) => t.id === modalTicketId) || null,
    [tickets, modalTicketId]
  );

  // Actions
  const handleStartCooking = useCallback(
    (kotId) => {
      if (isSoundEnabled) playKitchenChime();
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTickets((prev) =>
        prev.map((t) =>
          t.id === kotId
            ? {
                ...t,
                status: 'Preparing',
                cookingStartedAt: t.cookingStartedAt || nowTime,
                items: t.items.map((it) => (it.status === 'New' ? { ...it, status: 'Preparing' } : it))
              }
            : t
        )
      );
      notify?.(`KOT #${kotId} started`, 'info');
    },
    [isSoundEnabled, notify]
  );

  const handleMarkReady = useCallback(
    (kotId) => {
      if (isSoundEnabled) playReadyChime();
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTickets((prev) =>
        prev.map((t) =>
          t.id === kotId
            ? {
                ...t,
                status: 'Ready',
                readyAt: t.readyAt || nowTime,
                items: t.items.map((it) => ({ ...it, status: 'Ready', done: true }))
              }
            : t
        )
      );
      notify?.(`KOT #${kotId} marked Ready`, 'success');
    },
    [isSoundEnabled, notify]
  );

  const handleDispatch = useCallback(
    (kotId) => {
      if (isSoundEnabled) playReadyChime();
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const targetTicket = tickets.find((t) => t.id === kotId);

      setTickets((prev) =>
        prev.map((t) =>
          t.id === kotId
            ? {
                ...t,
                status: 'Dispatched',
                dispatchedAt: nowTime,
                riderStatus: t.orderType === 'Delivery' ? 'Out for Delivery' : t.riderStatus
              }
            : t
        )
      );

      // Sync Dine-In table status from 'Occupied' (Running) -> 'Served' in POS tables
      if (targetTicket && (!targetTicket.orderType || /dine/i.test(targetTicket.orderType))) {
        const rawTable = targetTicket.table || targetTicket.destination || '';
        const match = rawTable.match(/(\d+)/);
        const normTableId = match ? `T${match[1]}` : null;
        if (normTableId) {
          try {
            const rawTables = localStorage.getItem('moliaan_pos_tables');
            if (rawTables) {
              const parsedTables = JSON.parse(rawTables);
              if (Array.isArray(parsedTables)) {
                const updatedTables = parsedTables.map((tb) =>
                  tb.id === normTableId && tb.status !== 'Available' && tb.status !== 'Billed'
                    ? { ...tb, status: 'Served' }
                    : tb
                );
                safeSetItem('moliaan_pos_tables', updatedTables);
                window.dispatchEvent(new CustomEvent('moliaan_pos_tables_updated', { detail: updatedTables }));
              }
            }
          } catch (e) {
            console.warn('Failed to update POS table status to Served', e);
          }
        }
      }

      notify?.(`KOT #${kotId} dispatched & table marked Served`, 'success');
    },
    [isSoundEnabled, tickets, notify]
  );

  const handleReopen = useCallback(
    (kotId) => {
      const targetTicket = tickets.find((t) => t.id === kotId);
      setTickets((prev) =>
        prev.map((t) => (t.id === kotId ? { ...t, status: 'Preparing', dispatchedAt: null } : t))
      );
      if (targetTicket && (!targetTicket.orderType || /dine/i.test(targetTicket.orderType))) {
        const rawTable = targetTicket.table || targetTicket.destination || '';
        const match = rawTable.match(/(\d+)/);
        const normTableId = match ? `T${match[1]}` : null;
        if (normTableId) {
          try {
            const rawTables = localStorage.getItem('moliaan_pos_tables');
            if (rawTables) {
              const parsedTables = JSON.parse(rawTables);
              if (Array.isArray(parsedTables)) {
                const updatedTables = parsedTables.map((tb) =>
                  tb.id === normTableId && tb.status === 'Served'
                    ? { ...tb, status: 'Occupied' }
                    : tb
                );
                safeSetItem('moliaan_pos_tables', updatedTables);
                window.dispatchEvent(new CustomEvent('moliaan_pos_tables_updated', { detail: updatedTables }));
              }
            }
          } catch {}
        }
      }
      notify?.(`KOT #${kotId} reopened`, 'info');
    },
    [tickets, notify]
  );

  const handleToggleItemDone = useCallback(
    (kotId, itemId) => {
      if (isSoundEnabled) playKitchenChime();
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== kotId) return t;
          const updatedItems = t.items.map((it) =>
            it.id === itemId
              ? { ...it, done: !it.done, status: !it.done ? 'Ready' : 'Preparing' }
              : it
          );
          const allDone = updatedItems.every((i) => i.done);
          let nextStatus = t.status;
          if (allDone && !isDispatchedStatus(t.status)) {
            nextStatus = 'Ready';
          } else if (!allDone && isReadyStatus(t.status)) {
            nextStatus = 'Preparing';
          } else if (isNewStatus(t.status) && updatedItems.some((i) => i.done)) {
            nextStatus = 'Preparing';
          }
          return { ...t, status: nextStatus, items: updatedItems };
        })
      );
    },
    [isSoundEnabled]
  );

  const handleToggleHold = useCallback(
    (kotId) => {
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== kotId) return t;
          const nextHold = !t.onHold;
          notify?.(nextHold ? `KOT #${kotId} on hold` : `KOT #${kotId} resumed`, 'info');
          return { ...t, onHold: nextHold };
        })
      );
    },
    [notify]
  );

  const handleCallWaiter = useCallback(
    (kotId) => {
      if (isSoundEnabled) playReadyChime();
      notify?.(`Steward alerted for KOT #${kotId}`, 'info');
    },
    [isSoundEnabled, notify]
  );

  const handleSaveChefNote = useCallback(() => {
    if (!modalTicketId) return;
    setTickets((prev) =>
      prev.map((t) => (t.id === modalTicketId ? { ...t, instructions: chefNoteText } : t))
    );
    notify?.(`Note saved for #${modalTicketId}`, 'success');
    setShowChefNoteModal(false);
  }, [modalTicketId, chefNoteText, notify]);

  const handleConfirmCancel = useCallback(
    (e) => {
      e?.preventDefault();
      if (!modalTicketId) return;
      setTickets((prev) => prev.filter((t) => t.id !== modalTicketId));
      notify?.(`KOT #${modalTicketId} cancelled (${cancelReason})`, 'error');
      setShowCancelModal(false);
      setModalTicketId(null);
    },
    [modalTicketId, cancelReason, notify]
  );

  const handleClearDispatched = useCallback(() => {
    const count = tickets.filter((t) => isDispatchedStatus(t.status)).length;
    if (count === 0) {
      notify?.('No dispatched orders to clear.', 'info');
      return;
    }
    setTickets((prev) => prev.filter((t) => !isDispatchedStatus(t.status)));
    notify?.(`Cleared ${count} dispatched orders`, 'success');
    setIsMoreOpen(false);
  }, [tickets, notify]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
    setIsMoreOpen(false);
  }, []);

  const handleCreatePhoneOrder = useCallback(
    (e) => {
      e.preventDefault();
      if (!newOrderForm.guestName.trim() || !newOrderForm.customerPhone.trim()) {
        notify?.('Please enter guest name and phone number.', 'error');
        return;
      }
      const newKotId = `KOT-${Math.floor(10000 + Math.random() * 90000)}`;
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newTicket = {
        id: newKotId,
        orderNo: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        orderType: 'Delivery',
        table: 'Phone Order',
        destination: 'Home Delivery',
        orderTime: nowStr,
        expectedTime: new Date(Date.now() + 30 * 60000).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
        createdAt: Date.now(),
        status: 'New',
        station: 'Main Hot Kitchen',
        outlet: newOrderForm.outlet || 'Main Kitchen',
        guestName: newOrderForm.guestName,
        customerPhone: newOrderForm.customerPhone,
        deliveryAddress: newOrderForm.deliveryAddress || 'Address on file',
        deliveryNotes: newOrderForm.deliveryNotes || '',
        riderName: newOrderForm.riderName,
        riderStatus: newOrderForm.riderName ? 'Assigned' : 'Unassigned',
        steward: 'Phone Desk',
        onHold: false,
        firedAt: nowStr,
        items: [
          {
            id: `item-${Date.now()}-1`,
            name: newOrderForm.dish,
            portion: 'Full',
            qty: Number(newOrderForm.qty) || 1,
            isVeg: true,
            status: 'New',
            done: false
          }
        ],
        instructions: newOrderForm.deliveryNotes || 'Home Delivery parcel'
      };
      setTickets((prev) => [newTicket, ...prev]);
      setShowPhoneOrderModal(false);
      if (isSoundEnabled) playKitchenChime();
      notify?.(`Phone Order #${newKotId} added`, 'success');
    },
    [newOrderForm, isSoundEnabled, notify]
  );

  // Clamp selectedTicketIdx whenever visibleTickets changes
  useEffect(() => {
    setSelectedTicketIdx((prev) => {
      if (visibleTickets.length === 0) return 0;
      return Math.min(prev, visibleTickets.length - 1);
    });
  }, [visibleTickets.length]);

  // Mouse-Free Keyboard Navigation & Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
      const anyModalOpen =
        showReprintModal ||
        showCancelModal ||
        showChefNoteModal ||
        showShiftSummaryModal ||
        showPhoneOrderModal;

      if (e.key === 'Escape') {
        if (showReprintModal) setShowReprintModal(false);
        else if (showCancelModal) setShowCancelModal(false);
        else if (showChefNoteModal) setShowChefNoteModal(false);
        else if (showShiftSummaryModal) setShowShiftSummaryModal(false);
        else if (showPhoneOrderModal) setShowPhoneOrderModal(false);
        else if (isFilterOpen) setIsFilterOpen(false);
        else if (isMoreOpen) setIsMoreOpen(false);
        else if (openCardMenuId) setOpenCardMenuId(null);
        return;
      }

      if (isTyping || anyModalOpen) return;

      const focusedTicket = visibleTickets[selectedTicketIdx] || null;

      // Filter dropdown keyboard navigation when open
      if (isFilterOpen) {
        const filterOrder = ['ALL', 'DINE_IN', 'ROOM_SERVICE', 'TAKEAWAY', 'DELIVERY', 'MAIN', 'BAKERY', 'BAR'];
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          setSelectedOutlet((prev) => filterOrder[(filterOrder.indexOf(prev) + 1) % filterOrder.length]);
          return;
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setSelectedOutlet((prev) => filterOrder[(filterOrder.indexOf(prev) - 1 + filterOrder.length) % filterOrder.length]);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsFilterOpen(false);
          return;
        }
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') {
        if (visibleTickets.length === 0) return;
        e.preventDefault();
        setSelectedTicketIdx((prev) => {
          const next = (prev + 1) % visibleTickets.length;
          const nextId = visibleTickets[next]?.id;
          if (nextId && cardRefs.current[nextId]) {
            cardRefs.current[nextId].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          return next;
        });
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') {
        if (visibleTickets.length === 0) return;
        e.preventDefault();
        setSelectedTicketIdx((prev) => {
          const next = (prev - 1 + visibleTickets.length) % visibleTickets.length;
          const nextId = visibleTickets[next]?.id;
          if (nextId && cardRefs.current[nextId]) {
            cardRefs.current[nextId].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          return next;
        });
        return;
      }

      // Stage tabs 1-5
      if (['1', '2', '3', '4', '5'].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const tabIds = ['ACTIVE', 'NEW', 'COOKING', 'READY', 'DISPATCHED'];
        setActiveTab(tabIds[Number(e.key) - 1]);
        setSelectedTicketIdx(0);
        return;
      }

      // Primary action on focused ticket (Enter / Space)
      if ((e.key === 'Enter' || e.key === ' ') && focusedTicket) {
        e.preventDefault();
        if (isNewStatus(focusedTicket.status)) handleStartCooking(focusedTicket.id);
        else if (isCookingStatus(focusedTicket.status)) handleMarkReady(focusedTicket.id);
        else if (isReadyStatus(focusedTicket.status)) handleDispatch(focusedTicket.id);
        else if (isDispatchedStatus(focusedTicket.status)) handleReopen(focusedTicket.id);
        return;
      }

      const keyLower = e.key.toLowerCase();
      if (keyLower === 'p' && focusedTicket) {
        e.preventDefault();
        setModalTicketId(focusedTicket.id);
        setShowReprintModal(true);
      } else if (keyLower === 'h' && focusedTicket) {
        e.preventDefault();
        handleToggleHold(focusedTicket.id);
      } else if (keyLower === 'n' && focusedTicket) {
        e.preventDefault();
        setModalTicketId(focusedTicket.id);
        setChefNoteText(focusedTicket.instructions || focusedTicket.specialNote || '');
        setShowChefNoteModal(true);
      } else if (keyLower === 'b' && focusedTicket) {
        e.preventDefault();
        handleCallWaiter(focusedTicket.id);
      } else if (keyLower === 'm') {
        e.preventDefault();
        setIsSoundEnabled((prev) => {
          notify?.(`Sound ${!prev ? 'enabled' : 'muted'}`, 'info');
          return !prev;
        });
      } else if (keyLower === 'r') {
        e.preventDefault();
        setActiveTab('READY');
        setSelectedTicketIdx(0);
      } else if (keyLower === 'a') {
        e.preventDefault();
        setActiveTab('ACTIVE');
        setSelectedTicketIdx(0);
      } else if (keyLower === 'f') {
        e.preventDefault();
        setIsFilterOpen((v) => !v);
      } else if (keyLower === 'o') {
        e.preventDefault();
        setShowPhoneOrderModal(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    visibleTickets,
    selectedTicketIdx,
    showReprintModal,
    showCancelModal,
    showChefNoteModal,
    showShiftSummaryModal,
    showPhoneOrderModal,
    isFilterOpen,
    isMoreOpen,
    openCardMenuId,
    handleStartCooking,
    handleMarkReady,
    handleDispatch,
    handleReopen,
    handleToggleHold,
    handleCallWaiter,
    notify
  ]);

  // Theme tokens
  const surfaceBg = darkMode ? 'bg-[#0B0F17] text-slate-100' : 'bg-[#F8FAFC] text-slate-900';
  const headerBg = darkMode
    ? 'bg-[#111827] border-slate-800'
    : 'bg-white border-slate-200/90';
  const cardBg = darkMode
    ? 'bg-[#111827] border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';
  const subtleBorder = darkMode ? 'border-slate-800' : 'border-slate-100';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`min-h-screen lg:h-full lg:flex-1 flex flex-col ${surfaceBg} select-none antialiased transition-colors`}>
      {/* =========================================================================
       * TOP ARCHITECTURAL KDS COMMAND BAR
       * ========================================================================= */}
      <header className={`border-b ${headerBg} px-4 py-2.5 flex flex-col gap-2 shrink-0`}>
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
          {/* Left: Back + Title + Filter */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className={`w-9 h-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                darkMode
                  ? 'border-slate-700 bg-slate-800/70 hover:bg-slate-800 text-slate-300'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
              }`}
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight">Kitchen Display</h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      darkMode
                        ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/60'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {counts.active} Live
                  </span>
                    {counts.urgentCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-3 h-3" />
                      {counts.urgentCount} Delayed
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Modern Order Type & Station Filter Dropdown (Left Side) */}
            <div className="relative" ref={filterMenuRef}>
              {(() => {
                const filterOptions = [
                  { id: 'ALL', label: 'All Orders', icon: ChefHat, group: 'TOP' },
                  { id: 'DINE_IN', label: 'Dine-In (Tables)', icon: UtensilsCrossed, group: 'ORDER' },
                  { id: 'ROOM_SERVICE', label: 'Room Service', icon: Hotel, group: 'ORDER' },
                  { id: 'TAKEAWAY', label: 'Takeaway / Parcel', icon: ShoppingBag, group: 'ORDER' },
                  { id: 'DELIVERY', label: 'Home Delivery', icon: Bike, group: 'ORDER' },
                  { id: 'MAIN', label: 'Main Kitchen', icon: ChefHat, group: 'STATION' },
                  { id: 'BAKERY', label: 'Bakery & Dessert', icon: UtensilsCrossed, group: 'STATION' },
                  { id: 'BAR', label: 'Bar & Beverages', icon: UtensilsCrossed, group: 'STATION' }
                ];
                const activeOpt = filterOptions.find((o) => o.id === selectedOutlet) || filterOptions[0];
                const ActiveIcon = activeOpt.icon;
                return (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen((v) => !v)}
                      className={`h-9 px-3 rounded-lg border text-xs font-semibold flex items-center gap-2 transition cursor-pointer shadow-2xs ${
                        selectedOutlet !== 'ALL'
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <ActiveIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="max-w-[140px] truncate">{activeOpt.label}</span>
                      <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-500">
                        F
                      </kbd>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                          isFilterOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isFilterOpen && (
                      <div className="absolute left-0 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white shadow-xl py-1.5 z-50 text-xs">
                        {filterOptions
                          .filter((o) => o.group === 'TOP')
                          .map((opt) => {
                            const Icon = opt.icon;
                            const isSel = selectedOutlet === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setSelectedOutlet(opt.id);
                                  setIsFilterOpen(false);
                                }}
                                className={`w-full px-3 py-2 flex items-center justify-between text-left transition cursor-pointer ${
                                  isSel
                                    ? 'bg-blue-50 text-blue-700 font-semibold'
                                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <Icon className="w-3.5 h-3.5 shrink-0" />
                                  {opt.label}
                                </span>
                                {isSel && <Check className="w-3.5 h-3.5 text-blue-600" />}
                              </button>
                            );
                          })}

                        <div className="my-1 border-t border-slate-100" />
                        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Order Type
                        </div>
                        {filterOptions
                          .filter((o) => o.group === 'ORDER')
                          .map((opt) => {
                            const Icon = opt.icon;
                            const isSel = selectedOutlet === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setSelectedOutlet(opt.id);
                                  setIsFilterOpen(false);
                                }}
                                className={`w-full px-3 py-2 flex items-center justify-between text-left transition cursor-pointer ${
                                  isSel
                                    ? 'bg-blue-50 text-blue-700 font-semibold'
                                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <Icon className="w-3.5 h-3.5 shrink-0" />
                                  {opt.label}
                                </span>
                                {isSel && <Check className="w-3.5 h-3.5 text-blue-600" />}
                              </button>
                            );
                          })}

                        <div className="my-1 border-t border-slate-100" />
                        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Kitchen Station
                        </div>
                        {filterOptions
                          .filter((o) => o.group === 'STATION')
                          .map((opt) => {
                            const Icon = opt.icon;
                            const isSel = selectedOutlet === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setSelectedOutlet(opt.id);
                                  setIsFilterOpen(false);
                                }}
                                className={`w-full px-3 py-2 flex items-center justify-between text-left transition cursor-pointer ${
                                  isSel
                                    ? 'bg-blue-50 text-blue-700 font-semibold'
                                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <Icon className="w-3.5 h-3.5 shrink-0" />
                                  {opt.label}
                                </span>
                                {isSel && <Check className="w-3.5 h-3.5 text-blue-600" />}
                              </button>
                            );
                          })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Right: Stage Navigation + Controls */}
          <div className="flex items-center gap-2 ml-auto justify-end flex-wrap sm:flex-nowrap">
            <nav
              className={`inline-flex items-center p-1 rounded-xl border ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100/90 border-slate-200/80'
              } overflow-x-auto max-w-full`}
            >
              {[
                { id: 'ACTIVE', label: 'Active', keyHint: '1', count: counts.active, dot: 'bg-indigo-500', activeCls: 'bg-slate-900 text-white shadow-xs', badgeCls: 'bg-white/20 text-white' },
                { id: 'NEW', label: 'New', keyHint: '2', count: counts.newCount, dot: 'bg-blue-500', activeCls: 'bg-blue-600 text-white shadow-xs', badgeCls: 'bg-white/20 text-white' },
                { id: 'COOKING', label: 'Cooking', keyHint: '3', count: counts.cookingCount, dot: 'bg-amber-500', activeCls: 'bg-amber-500 text-white shadow-xs', badgeCls: 'bg-white/25 text-white' },
                { id: 'READY', label: 'Ready', keyHint: '4', count: counts.readyCount, dot: 'bg-emerald-500', activeCls: 'bg-emerald-600 text-white shadow-xs', badgeCls: 'bg-white/20 text-white' },
                { id: 'DISPATCHED', label: 'Served', keyHint: '5', count: counts.dispatchedCount, dot: 'bg-slate-400', activeCls: 'bg-slate-700 text-white shadow-xs', badgeCls: 'bg-white/20 text-white' }
              ].map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                      selected
                        ? tab.activeCls
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${selected ? 'bg-white' : tab.dot}`} />
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold ${
                        selected ? tab.badgeCls : 'bg-slate-200/70 text-slate-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                    <kbd
                      className={`hidden sm:inline-block px-1 rounded font-mono text-[10px] font-bold ${
                        selected ? 'bg-white/15 text-white/90' : 'bg-slate-200/60 text-slate-500'
                      }`}
                    >
                      {tab.keyHint}
                    </kbd>
                  </button>
                );
              })}
            </nav>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => {
                setIsSoundEnabled(!isSoundEnabled);
                notify?.(`Sound ${!isSoundEnabled ? 'enabled' : 'muted'}`, 'info');
              }}
              className={`h-9 w-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                isSoundEnabled
                  ? darkMode
                    ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : darkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-500'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
              title={isSoundEnabled ? 'Mute Alerts' : 'Enable Alerts'}
            >
              {isSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* More Menu */}
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                onClick={() => setIsMoreOpen((v) => !v)}
                className={`h-9 w-9 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
                title="More Actions"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {isMoreOpen && (
                <div
                  className={`absolute right-0 mt-1.5 w-48 rounded-xl border shadow-xl py-1.5 z-50 text-xs font-medium ${
                    darkMode
                      ? 'bg-slate-900 border-slate-700 text-slate-200'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      setShowPhoneOrderModal(true);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-blue-500/10 flex items-center gap-2.5 text-blue-600 font-semibold cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> New Phone Order
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================================
       * MAIN COMPACT TICKET GRID (FULL WIDTH)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <main className="flex-1 overflow-y-auto p-3 lg:p-4">
          {visibleTickets.length === 0 ? (
            <div
              className={`h-full min-h-[320px] flex flex-col items-center justify-center text-center rounded-2xl border border-dashed p-8 ${
                darkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-300 bg-white/70'
              }`}
            >
              <ChefHat className={`w-10 h-10 mb-3 ${mutedText}`} />
              <h2 className="text-base font-bold">No Active Tickets</h2>
              <p className={`text-xs mt-1 max-w-xs ${mutedText}`}>
                Incoming orders from POS and Room Service will appear here automatically.
              </p>
            </div>
          ) : (
            <div
              className="grid gap-3 items-start"
              style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: gridCols }).map((_, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-3 min-w-0">
                  {visibleTickets
                    .map((ticket, ticketIdx) => ({ ticket, ticketIdx }))
                    .filter(({ ticketIdx }) => ticketIdx % gridCols === colIdx)
                    .map(({ ticket, ticketIdx }) => {
                const isCardSelected = ticketIdx === selectedTicketIdx;
                const elapsedMins = getElapsedMins(ticket.createdAt);
                const isActive = isNewStatus(ticket.status) || isCookingStatus(ticket.status);
                const isUrgent = isActive && elapsedMins >= 20;
                const isWarning = isActive && elapsedMins >= 12 && elapsedMins < 20;
                const orderMeta = getOrderTypeMeta(ticket);
                const DestIcon = orderMeta.icon;
                const doneCount = ticket.items.filter((i) => Boolean(i.done ?? i.completed)).length;
                const totalCount = ticket.items.length;

                const topBarColor = isUrgent
                  ? 'bg-rose-500'
                  : isNewStatus(ticket.status)
                  ? 'bg-blue-600'
                  : isCookingStatus(ticket.status)
                  ? 'bg-amber-500'
                  : isReadyStatus(ticket.status)
                  ? 'bg-emerald-500'
                  : 'bg-slate-400';

                const statusPill = isNewStatus(ticket.status)
                  ? darkMode
                    ? 'bg-blue-950/70 text-blue-300 border-blue-800/60'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                  : isCookingStatus(ticket.status)
                  ? darkMode
                    ? 'bg-amber-950/70 text-amber-300 border-amber-800/60'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                  : isReadyStatus(ticket.status)
                  ? darkMode
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : darkMode
                  ? 'bg-slate-800 text-slate-400 border-slate-700'
                  : 'bg-slate-100 text-slate-600 border-slate-200';

                const statusLabel = isNewStatus(ticket.status)
                  ? 'New'
                  : isCookingStatus(ticket.status)
                  ? 'Cooking'
                  : isReadyStatus(ticket.status)
                  ? 'Ready'
                  : 'Served';

                return (
                  <article
                    key={ticket.id}
                    ref={(el) => {
                      if (el) cardRefs.current[ticket.id] = el;
                    }}
                    onClick={() => setSelectedTicketIdx(ticketIdx)}
                    className={`rounded-xl border shadow-2xs flex flex-col overflow-hidden transition-all ${cardBg} ${
                      isCardSelected
                        ? 'ring-2 ring-blue-500 ring-offset-1 border-blue-400'
                        : isUrgent
                        ? 'border-rose-300 ring-1 ring-rose-200'
                        : ''
                    }`}
                  >
                    {/* Crisp 3px Status Accent Bar */}
                    <div className={`h-1 w-full ${topBarColor}`} />

                    {/* Ticket Header */}
                    <div className={`px-3 pt-2.5 pb-2 border-b ${subtleBorder}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <DestIcon className={`w-4 h-4 shrink-0 ${mutedText}`} />
                          <h3 className="text-sm sm:text-[15px] font-bold tracking-tight truncate">
                            {orderMeta.label}
                          </h3>
                          {ticket.onHold && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold shrink-0">
                              HOLD
                            </span>
                          )}
                        </div>

                        {/* Timer + Overflow Menu */}
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border ${
                              isUrgent
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : isWarning
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : darkMode
                                ? 'bg-slate-800 text-slate-300 border-slate-700'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {elapsedMins}m
                          </span>

                          <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id)
                              }
                              className={`w-6 h-6 rounded-md flex items-center justify-center transition cursor-pointer ${
                                darkMode
                                  ? 'hover:bg-slate-800 text-slate-400'
                                  : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
                              }`}
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                            {openCardMenuId === ticket.id && (
                              <div
                                className={`absolute right-0 mt-1 w-44 rounded-xl border shadow-xl py-1 z-30 text-xs font-medium ${
                                  darkMode
                                    ? 'bg-slate-900 border-slate-700 text-slate-200'
                                    : 'bg-white border-slate-200 text-slate-700'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    setModalTicketId(ticket.id);
                                    setShowReprintModal(true);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                                >
                                  <Printer className="w-3.5 h-3.5" /> Print KOT
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    setModalTicketId(ticket.id);
                                    setChefNoteText(ticket.instructions || '');
                                    setShowChefNoteModal(true);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" /> Edit Note
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    handleToggleHold(ticket.id);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                                >
                                  <PauseCircle className="w-3.5 h-3.5" />
                                  {ticket.onHold ? 'Resume Order' : 'Hold Order'}
                                </button>
                                <div className={`h-px my-1 ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    setModalTicketId(ticket.id);
                                    setShowCancelModal(true);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-rose-500/10 text-rose-600 flex items-center gap-2 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" /> Cancel KOT
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className={`mt-1 flex items-center justify-between gap-2 text-[11px] whitespace-nowrap ${mutedText}`}>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono font-semibold shrink-0">#{ticket.id}</span>
                          <span className="shrink-0">•</span>
                          <span className="truncate">{ticket.guestName || ticket.steward}</span>
                          <span className="shrink-0">•</span>
                          <span className="shrink-0">{ticket.orderTime}</span>
                        </div>
                        <span
                          className={`px-2 py-0.2 rounded-md border text-[10px] font-semibold shrink-0 ${statusPill}`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    </div>

                    {/* Compact Divider Dish List */}
                    <div className={`divide-y ${darkMode ? 'divide-slate-800/80' : 'divide-slate-100'} flex-1`}>
                      {ticket.items.map((item) => {
                        const isDone = Boolean(item.done ?? item.completed);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleToggleItemDone(ticket.id, item.id)}
                            className={`w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                              isDone
                                ? darkMode
                                  ? 'bg-emerald-950/20 text-slate-500'
                                  : 'bg-slate-50/70 text-slate-400'
                                : darkMode
                                ? 'hover:bg-slate-800/50'
                                : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <VegIndicator isVeg={resolveIsVeg(item)} />
                              <span
                                className={`font-mono text-xs font-extrabold shrink-0 w-6 ${
                                  isDone
                                    ? 'line-through text-emerald-600/70'
                                    : darkMode
                                    ? 'text-blue-400'
                                    : 'text-slate-900'
                                }`}
                              >
                                {item.qty}×
                              </span>
                              <div className="min-w-0 flex-1">
                                <span
                                  className={`text-xs font-semibold leading-snug ${
                                    isDone ? 'line-through' : ''
                                  }`}
                                >
                                  {item.name}
                                </span>
                                {item.portion && (
                                  <span className={`ml-1 text-[11px] font-normal ${mutedText}`}>
                                    ({item.portion})
                                  </span>
                                )}
                              </div>
                            </div>

                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition ${
                                isDone
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : darkMode
                                  ? 'border-slate-700 bg-slate-900'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {isDone && <Check className="w-3 h-3 stroke-[2.5]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Chef Instructions Note */}
                    {(ticket.instructions || ticket.specialNote) && (
                      <div
                        className={`mx-3 mb-2 mt-1 px-2.5 py-1.5 rounded-lg border-l-2 border-amber-500 text-[11px] font-medium leading-snug ${
                          darkMode
                            ? 'bg-amber-950/30 text-amber-200'
                            : 'bg-amber-50/80 text-amber-950'
                        }`}
                      >
                        {ticket.instructions || ticket.specialNote}
                      </div>
                    )}

                    {/* Compact Ticket Footer */}
                    <div
                      className={`px-3 py-2 border-t ${subtleBorder} flex items-center justify-between gap-2 ${
                        darkMode ? 'bg-slate-900/40' : 'bg-slate-50/50'
                      }`}
                    >
                      <span className={`text-[11px] font-medium ${mutedText}`}>
                        {doneCount}/{totalCount} ready
                      </span>

                      <div className="flex items-center gap-1.5 flex-1 justify-end">
                        {isNewStatus(ticket.status) && (
                          <button
                            type="button"
                            onClick={() => handleStartCooking(ticket.id)}
                            className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            Start Cooking
                          </button>
                        )}

                        {isCookingStatus(ticket.status) && (
                          <button
                            type="button"
                            onClick={() => handleMarkReady(ticket.id)}
                            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Ready
                          </button>
                        )}

                        {isReadyStatus(ticket.status) && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCallWaiter(ticket.id)}
                              className={`h-8 w-8 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                                darkMode
                                  ? 'border-slate-700 bg-slate-800 text-amber-400 hover:bg-slate-700'
                                  : 'border-slate-200 bg-white text-amber-600 hover:bg-amber-50'
                              }`}
                              title="Ring Steward Bell"
                            >
                              <Bell className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDispatch(ticket.id)}
                              className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                            >
                              Dispatch
                            </button>
                          </>
                        )}

                        {isDispatchedStatus(ticket.status) && (
                          <button
                            type="button"
                            onClick={() => handleReopen(ticket.id)}
                            className={`h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                              darkMode
                                ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reopen
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Compact Mouse-Free Keyboard Shortcut Bar */}
      <footer className="hidden md:flex items-center justify-between px-4 h-8 bg-white border-t border-slate-200 text-[11px] text-slate-500 shrink-0">
        <div className="flex items-center gap-3 overflow-x-auto">
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">← →</kbd> Select</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">Enter / Space</kbd> Next Stage</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">1-5</kbd> Tabs</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">F</kbd> Filter</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">P</kbd> Print</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">H</kbd> Hold</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">N</kbd> Note</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">B</kbd> Bell</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">M</kbd> Sound</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">O</kbd> Phone Order</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] font-bold text-slate-700">/</kbd> Search</span>
        </div>
        <span className="font-mono text-[10px] text-slate-400 shrink-0">
          {visibleTickets.length > 0 ? `${selectedTicketIdx + 1}/${visibleTickets.length} selected` : '0 orders'}
        </span>
      </footer>

      {/* =========================================================================
       * MODALS (THERMAL KOT PRINT, CHEF NOTE, CANCEL, SHIFT SUMMARY, PHONE ORDER)
       * ========================================================================= */}
      {showReprintModal && modalTicket && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm">Thermal KOT Preview</h3>
              <button
                type="button"
                onClick={() => setShowReprintModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="text-center font-bold text-sm border-b border-dashed border-slate-300 pb-2">
                KITCHEN ORDER TICKET
                <div className="text-[11px] font-normal text-slate-500">
                  #{modalTicket.id} • {modalTicket.orderTime}
                </div>
              </div>
              <div className="flex justify-between font-bold">
                <span>{modalTicket.destination || modalTicket.table}</span>
                <span>{modalTicket.outlet}</span>
              </div>
              <div className="border-t border-dashed border-slate-300 pt-2 space-y-1">
                {modalTicket.items.map((it) => (
                  <div key={it.id} className="flex justify-between">
                    <span>
                      {it.qty}x {it.name}
                    </span>
                    <span>{it.portion}</span>
                  </div>
                ))}
              </div>
              {modalTicket.instructions && (
                <div className="border-t border-dashed border-slate-300 pt-2 font-bold">
                  NOTE: {modalTicket.instructions}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                window.print();
                setShowReprintModal(false);
              }}
              className="w-full h-10 bg-slate-900 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Ticket
            </button>
          </div>
        </div>
      )}

      {showChefNoteModal && modalTicket && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">Chef Note — #{modalTicket.id}</h3>
              <button
                type="button"
                onClick={() => setShowChefNoteModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              value={chefNoteText}
              onChange={(e) => setChefNoteText(e.target.value)}
              placeholder="e.g. Less spicy, no onion, extra chutney..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowChefNoteModal(false)}
                className="px-4 h-9 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveChefNote}
                className="px-4 h-9 rounded-lg bg-slate-900 text-white font-semibold text-xs cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {showCancelModal && modalTicket && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmCancel}
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
          >
            <h3 className="font-bold text-sm text-rose-700">Cancel KOT #{modalTicket.id}?</h3>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-medium"
            >
              <option>Guest Cancelled Order</option>
              <option>Item Out of Stock</option>
              <option>Duplicate KOT</option>
              <option>Kitchen Delay</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 h-9 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="submit"
                className="px-4 h-9 rounded-lg bg-rose-600 text-white font-semibold text-xs cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showShiftSummaryModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm">Shift KOT Summary</h3>
              <button
                type="button"
                onClick={() => setShowShiftSummaryModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                <div className="text-2xl font-bold text-blue-700">{counts.newCount}</div>
                <div className="text-xs font-semibold text-blue-900">New</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-2xl font-bold text-amber-700">{counts.cookingCount}</div>
                <div className="text-xs font-semibold text-amber-900">Cooking</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-2xl font-bold text-emerald-700">{counts.readyCount}</div>
                <div className="text-xs font-semibold text-emerald-900">Ready</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200">
                <div className="text-2xl font-bold text-slate-700">{counts.dispatchedCount}</div>
                <div className="text-xs font-semibold text-slate-900">Served</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowShiftSummaryModal(false)}
              className="w-full h-10 rounded-xl bg-slate-900 text-white font-semibold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showPhoneOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePhoneOrder}
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-sm">New Phone Delivery Order</h3>
              <button
                type="button"
                onClick={() => setShowPhoneOrderModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Guest Name *"
              value={newOrderForm.guestName}
              onChange={(e) => setNewOrderForm({ ...newOrderForm, guestName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Phone Number *"
              value={newOrderForm.customerPhone}
              onChange={(e) => setNewOrderForm({ ...newOrderForm, customerPhone: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Dish Name"
                value={newOrderForm.dish}
                onChange={(e) => setNewOrderForm({ ...newOrderForm, dish: e.target.value })}
                className="col-span-2 h-10 px-3 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="number"
                min="1"
                value={newOrderForm.qty}
                onChange={(e) => setNewOrderForm({ ...newOrderForm, qty: e.target.value })}
                className="h-10 px-3 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <select
              value={newOrderForm.riderName}
              onChange={(e) => setNewOrderForm({ ...newOrderForm, riderName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
            >
              {AVAILABLE_RIDERS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Special Kitchen Note (optional)"
              value={newOrderForm.deliveryNotes}
              onChange={(e) => setNewOrderForm({ ...newOrderForm, deliveryNotes: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPhoneOrderModal(false)}
                className="px-4 h-9 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 h-9 rounded-lg bg-slate-900 text-white font-semibold text-xs cursor-pointer"
              >
                Send to Kitchen
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default KitchenKOTModule;
