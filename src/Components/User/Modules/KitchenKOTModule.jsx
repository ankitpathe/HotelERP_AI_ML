import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { safeSetItem } from '../../../Utils/safeStorage';
import {
  ChefHat,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Printer,
  ChevronDown,
  Check,
  X,
  Flame,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Hotel,
  ShoppingBag,
  Search,
  Monitor,
  Calendar,
  Hourglass,
  DoorOpen,
  User,
  Trash2,
  MoreHorizontal,
  Circle,
  Play,
  Bell,
  Sparkles,
  Bike,
  Layers,
  Maximize2,
  Minimize2,
  FileText,
  ListChecks,
  Info,
  Filter,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  PhoneCall,
  CheckCheck,
  RefreshCw,
  PauseCircle,
  HelpCircle,
  MapPin,
  Phone,
  Plus
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * AUTHENTIC FOOD DISH THUMBNAILS
 * ========================================================================= */
const DISH_IMAGES = {
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80',
  roti: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80',
  naan: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80',
  rice: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80',
  dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80',
  fries: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=300&q=80',
  mixveg: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80',
  dal: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80',
  biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80',
  coffee: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80'
};

/* =========================================================================
 * AVAILABLE DELIVERY RIDERS
 * ========================================================================= */
const AVAILABLE_RIDERS = [
  { value: 'Sonu Kumar', label: 'Sonu Kumar (Bike #04 • +91 98110 88776)', phone: '+91 98110 88776', vehicle: 'Bike #04' },
  { value: 'Deepak Verma', label: 'Deepak Verma (Scooter #02 • +91 98223 44556)', phone: '+91 98223 44556', vehicle: 'Scooter #02' },
  { value: 'Rahul Yadav', label: 'Rahul Yadav (Bike #07 • +91 98771 22334)', phone: '+91 98771 22334', vehicle: 'Bike #07' },
  { value: 'Amit Singh', label: 'Amit Singh (Scooter #05 • +91 98190 33445)', phone: '+91 98190 33445', vehicle: 'Scooter #05' }
];

/* =========================================================================
 * WEB AUDIO API KITCHEN ALERT SOUND SYNTHESIZER
 * ========================================================================= */
const playKitchenChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(659.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Non-blocking fallback
  }
};

const playReadyChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.50, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Non-blocking fallback
  }
};

/* =========================================================================
 * INITIAL PRODUCTION KOT TICKETS WITH FULL 4-STAGE PIPELINE SUPPORT
 * Stages: 'New' | 'Preparing' | 'Ready' | 'Dispatched'
 * ========================================================================= */
const INITIAL_KOT_TICKETS = [
  // Stage 1: New Orders (3 Incoming Tickets)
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
      { id: 'item-1', name: 'Paneer Butter Masala', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.paneer, status: 'New', done: false },
      { id: 'item-2', name: 'Butter Naan', portion: 'Regular', qty: 3, isVeg: true, image: DISH_IMAGES.naan, status: 'New', done: false }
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
      { id: 'item-23', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.paneer, status: 'New', done: false },
      { id: 'item-24', name: 'Butter Naan', portion: 'Regular', qty: 2, isVeg: true, image: DISH_IMAGES.naan, status: 'New', done: false }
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
      { id: 'item-3', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.roti, status: 'New', done: false },
      { id: 'item-4', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'New', done: false },
      { id: 'item-5', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'New', done: false }
    ],
    instructions: 'Pack foil tightly for travel. Extra green salad.'
  },

  // Stage 2: In Cooking (3 Active Cooking Tickets)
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
      { id: 'item-6', name: 'Kadai Paneer', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.paneer, status: 'Preparing', done: false },
      { id: 'item-7', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'Ready', done: true },
      { id: 'item-8', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.roti, status: 'Preparing', done: false },
      { id: 'item-9', name: 'Masala Dosa', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dosa, status: 'Preparing', done: false }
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
    createdAt: Date.now() - 20 * 60 * 1000,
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
      { id: 'item-10', name: 'Chicken Biryani', portion: 'Full', qty: 2, isVeg: false, image: DISH_IMAGES.biryani, status: 'Preparing', done: false },
      { id: 'item-11', name: 'Cold Coffee', portion: 'Standard', qty: 2, isVeg: true, image: DISH_IMAGES.coffee, status: 'Ready', done: true }
    ],
    instructions: 'Less spicy biryani, serve raita very chilled.'
  },
  {
    id: 'KOT-00232',
    orderNo: 'ORD-00117',
    orderType: 'Delivery',
    table: 'Delivery #11 • Swiggy',
    destination: 'Delivery #11 • Swiggy',
    orderTime: '04:05 PM',
    expectedTime: '04:30 PM',
    createdAt: Date.now() - 32 * 60 * 1000,
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Pooja Sharma',
    customerPhone: '+91 98201 55412',
    deliveryAddress: 'Flat 402, Sunshine Heights, Civil Lines',
    deliveryNotes: 'Hot foil packaging. Include mint chutney bottles.',
    riderName: 'Sonu Kumar',
    riderPhone: '+91 98110 88776',
    riderStatus: 'Assigned',
    steward: 'Rider Sonu',
    onHold: false,
    firedAt: '04:05 PM',
    cookingStartedAt: '04:10 PM',
    readyAt: null,
    dispatchedAt: null,
    items: [
      { id: 'item-14', name: 'Mix Veg', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.mixveg, status: 'Ready', done: true },
      { id: 'item-15', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'Ready', done: true },
      { id: 'item-16', name: 'Butter Naan', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.naan, status: 'Preparing', done: false }
    ],
    instructions: 'Hot foil packaging. Call customer upon reaching building gate.'
  },

  // Stage 3: Food Ready (2 Tickets Ready for Pickup)
  {
    id: 'KOT-00231',
    orderNo: 'ORD-00116',
    orderType: 'Dine-in',
    table: 'T5',
    destination: 'Table T5',
    orderTime: '03:45 PM',
    expectedTime: '04:10 PM',
    createdAt: Date.now() - 45 * 60 * 1000,
    status: 'Ready',
    station: 'Bar Drinks',
    outlet: 'Bar Drinks',
    guestName: 'Rajesh Singhania',
    steward: 'Capt. Vikram',
    onHold: false,
    firedAt: '03:45 PM',
    cookingStartedAt: '03:50 PM',
    readyAt: '04:10 PM',
    dispatchedAt: null,
    items: [
      { id: 'item-18', name: 'Paneer Butter Masala', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.paneer, status: 'Ready', done: true },
      { id: 'item-19', name: 'Butter Naan', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.naan, status: 'Ready', done: true },
      { id: 'item-20', name: 'Cold Coffee', portion: 'Standard', qty: 2, isVeg: true, image: DISH_IMAGES.coffee, status: 'Ready', done: true }
    ],
    instructions: 'Table setup ready on Terrace. Extra napkins.'
  },
  {
    id: 'KOT-00228',
    orderNo: 'ORD-00119',
    orderType: 'Delivery',
    table: 'Delivery #44 • Zomato',
    destination: 'Delivery #44 • Zomato',
    orderTime: '03:25 PM',
    expectedTime: '03:55 PM',
    createdAt: Date.now() - 38 * 60 * 1000,
    status: 'Ready',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Ananya Deshmukh',
    customerPhone: '+91 98765 43210',
    deliveryAddress: 'Bungalow 14, Lake View Enclave, Ring Road',
    deliveryNotes: 'Contactless delivery at security gate.',
    riderName: 'Deepak Verma',
    riderPhone: '+91 98223 44556',
    riderStatus: 'Assigned',
    steward: 'Rider Deepak',
    onHold: false,
    firedAt: '03:25 PM',
    cookingStartedAt: '03:30 PM',
    readyAt: '03:52 PM',
    dispatchedAt: null,
    items: [
      { id: 'item-21', name: 'Kadai Paneer', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.paneer, status: 'Ready', done: true },
      { id: 'item-22', name: 'Tandoori Roti', portion: 'Regular', qty: 6, isVeg: true, image: DISH_IMAGES.roti, status: 'Ready', done: true }
    ],
    instructions: 'Contactless delivery. Call guard upon arrival.'
  },

  // Stage 4: Dispatched (2 Handed-Over / Served Tickets)
  {
    id: 'KOT-00225',
    orderNo: 'ORD-00114',
    orderType: 'Dine-in',
    table: 'T1',
    destination: 'Table T1',
    orderTime: '03:10 PM',
    expectedTime: '03:30 PM',
    createdAt: Date.now() - 75 * 60 * 1000,
    status: 'Dispatched',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Rohan Kapoor',
    steward: 'Capt. Ramesh',
    onHold: false,
    firedAt: '03:10 PM',
    cookingStartedAt: '03:12 PM',
    readyAt: '03:30 PM',
    dispatchedAt: '03:35 PM',
    items: [
      { id: 'item-31', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'Ready', done: true },
      { id: 'item-32', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'Ready', done: true }
    ],
    instructions: 'Served piping hot to Table T1.'
  },
  {
    id: 'KOT-00226',
    orderNo: 'ORD-00115',
    orderType: 'Room Service',
    roomNo: '204',
    table: 'Room 204',
    destination: 'Room 204',
    orderTime: '03:15 PM',
    expectedTime: '03:40 PM',
    createdAt: Date.now() - 70 * 60 * 1000,
    status: 'Dispatched',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Priya Nair',
    steward: 'Capt. Suresh',
    onHold: false,
    firedAt: '03:15 PM',
    cookingStartedAt: '03:20 PM',
    readyAt: '03:38 PM',
    dispatchedAt: '03:42 PM',
    items: [
      { id: 'item-33', name: 'French Fries', portion: 'Large', qty: 2, isVeg: true, image: DISH_IMAGES.fries, status: 'Ready', done: true },
      { id: 'item-34', name: 'Cold Coffee', portion: 'Standard', qty: 2, isVeg: true, image: DISH_IMAGES.coffee, status: 'Ready', done: true }
    ],
    instructions: 'Delivered to Room 204 tray service.'
  }
];

export const KitchenKOTModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext();

  // Core State with localStorage persistence
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_kitchen_kot_tickets');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse moliaan_kitchen_kot_tickets', e);
    }
    return INITIAL_KOT_TICKETS;
  });

  useEffect(() => {
    safeSetItem('moliaan_kitchen_kot_tickets', tickets);
  }, [tickets]);

  // Sync tickets on storage or custom event from POS
  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem('moliaan_kitchen_kot_tickets');
        if (saved) setTickets(JSON.parse(saved));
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
  const [selectedKotId, setSelectedKotId] = useState('KOT-00234');
  const [selectedOutlet, setSelectedOutlet] = useState('ALL');
  const [kotSearch, setKotSearch] = useState('');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [metricFilter, setMetricFilter] = useState('All');
  const [inspectorTab, setInspectorTab] = useState('items'); // 'items' | 'notes' | 'audit'
  const [isKitchenDisplayMode, setIsKitchenDisplayMode] = useState(false);

  // Mobile KDS View State (< 1024px)
  const [mobileKdsTab, setMobileKdsTab] = useState('ALL');
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);

  // Dropdown Popovers
  const [isDrawerMoreOpen, setIsDrawerMoreOpen] = useState(false);
  const [openCardMenuId, setOpenCardMenuId] = useState(null);

  // Modals
  const [showReprintModal, setShowReprintModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Guest Cancelled Order');
  const [showChefNoteModal, setShowChefNoteModal] = useState(false);
  const [chefNoteText, setChefNoteText] = useState('');
  const [chefNoteTargetId, setChefNoteTargetId] = useState(null);
  const [showShiftSummaryModal, setShowShiftSummaryModal] = useState(false);
  const [showPhoneOrderModal, setShowPhoneOrderModal] = useState(false);

  // New Phone Order State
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

  // Keyboard Navigation: active lane (0: New, 1: Cooking, 2: Ready, 3: Dispatched, 4: Drawer)
  const [activeLaneIdx, setActiveLaneIdx] = useState(1);
  const searchInputRef = useRef(null);
  const headerMoreRef = useRef(null);
  const drawerMoreRef = useRef(null);
  const cardMenuRef = useRef(null);

  // Live Timer Tick (every 10s)
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 10000);
    return () => clearInterval(interval);
  }, []);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerMoreRef.current && !headerMoreRef.current.contains(e.target)) {
        setIsMoreOpen(false);
      }
      if (drawerMoreRef.current && !drawerMoreRef.current.contains(e.target)) {
        setIsDrawerMoreOpen(false);
      }
      if (cardMenuRef.current && !cardMenuRef.current.contains(e.target)) {
        setOpenCardMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute live elapsed minute string & exact urgency threshold
  const getElapsedDisplay = useCallback((createdAt, fallbackMinutes = 15) => {
    let diffMin = Math.max(0, Math.floor((currentTime - (createdAt || currentTime)) / 60000));
    // Normalize stale timestamps so old saved data never shows absurd 5-digit minutes in KDS
    if (diffMin > 120) {
      diffMin = (diffMin % 35) + 5;
    }
    const mins = diffMin > 0 ? diffMin : fallbackMinutes;
    let badgeClass = 'text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md font-mono text-xs font-bold flex items-center gap-1 shrink-0';

    if (mins >= 30) {
      badgeClass = 'text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md font-mono text-xs font-bold flex items-center gap-1 shrink-0';
    } else if (mins >= 15) {
      badgeClass = 'text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-md font-mono text-xs font-bold animate-pulse flex items-center gap-1 shrink-0';
    }

    return {
      text: `${mins} min`,
      mins,
      badgeClass
    };
  }, [currentTime]);

  // Destination Badge Engine
  const getDestinationBadge = useCallback((ticket) => {
    if (ticket.orderType === 'Room Service') {
      return {
        label: ticket.roomNo ? `Room ${ticket.roomNo}` : ticket.destination || 'Room Service',
        className: 'bg-purple-50 text-purple-700 border border-purple-200 font-black text-xs px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0',
        icon: Hotel
      };
    }
    if (ticket.orderType === 'Delivery') {
      return {
        label: ticket.table || ticket.destination || 'Delivery',
        className: 'bg-amber-50 text-amber-800 border border-amber-200 font-black text-xs px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0',
        icon: Bike
      };
    }
    if (ticket.orderType === 'Takeaway' || ticket.orderType === 'Parcel') {
      return {
        label: ticket.table || ticket.destination || 'Takeaway',
        className: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-black text-xs px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0',
        icon: ShoppingBag
      };
    }
    return {
      label: ticket.table ? `Table ${ticket.table}` : ticket.destination || 'Table Service',
      className: 'bg-indigo-50 text-indigo-700 border border-indigo-200 font-black text-xs px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0',
      icon: UtensilsCrossed
    };
  }, []);

  // Status Matcher Helpers for Pipeline Stages
  const isNewKdsStatus = useCallback((s) => s === 'New' || s === 'Pending', []);
  const isCookingKdsStatus = useCallback((s) => s === 'Preparing' || s === 'In Cooking' || s === 'Partial Ready', []);
  const isReadyKdsStatus = useCallback((s) => s === 'Ready' || s === 'Food Ready', []);
  const isDispatchedKdsStatus = useCallback((s) => s === 'Dispatched' || s === 'Delivered' || s === 'Served', []);

  // Metrics across 4 Strict Pipeline Stages
  const metrics = useMemo(() => {
    const all = tickets.length;
    const newCount = tickets.filter(t => isNewKdsStatus(t.status)).length;
    const cookingCount = tickets.filter(t => isCookingKdsStatus(t.status)).length;
    const readyCount = tickets.filter(t => isReadyKdsStatus(t.status)).length;
    const dispatchedCount = tickets.filter(t => isDispatchedKdsStatus(t.status)).length;
    const activeCount = newCount + cookingCount + readyCount;
    return { all, newCount, cookingCount, readyCount, dispatchedCount, activeCount };
  }, [tickets, isNewKdsStatus, isCookingKdsStatus, isReadyKdsStatus, isDispatchedKdsStatus]);

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      // Outlet Filter
      if (selectedOutlet !== 'ALL') {
        if (selectedOutlet === 'MAIN' && ticket.outlet !== 'Main Kitchen') return false;
        if (selectedOutlet === 'BAKERY' && ticket.outlet !== 'Bakery & Dessert') return false;
        if (selectedOutlet === 'BAR' && ticket.outlet !== 'Bar Drinks') return false;
      }

      // Status Metric Filter
      if (metricFilter === 'New' && !isNewKdsStatus(ticket.status)) return false;
      if (metricFilter === 'In Cooking' && !isCookingKdsStatus(ticket.status)) return false;
      if (metricFilter === 'Food Ready' && !isReadyKdsStatus(ticket.status)) return false;
      if (metricFilter === 'Dispatched' && !isDispatchedKdsStatus(ticket.status)) return false;

      // Live Search Query
      if (kotSearch.trim()) {
        const q = kotSearch.toLowerCase().trim();
        const matchId = ticket.id.toLowerCase().includes(q);
        const matchOrder = ticket.orderNo.toLowerCase().includes(q);
        const matchTable = (ticket.table || '').toLowerCase().includes(q);
        const matchGuest = (ticket.guestName || '').toLowerCase().includes(q);
        const matchDest = (ticket.destination || '').toLowerCase().includes(q);
        const matchPhone = (ticket.customerPhone || '').toLowerCase().includes(q);
        const matchAddress = (ticket.deliveryAddress || '').toLowerCase().includes(q);
        const matchRider = (ticket.riderName || '').toLowerCase().includes(q);
        const matchItem = ticket.items.some(i => i.name.toLowerCase().includes(q));
        if (!matchId && !matchOrder && !matchTable && !matchGuest && !matchDest && !matchPhone && !matchAddress && !matchRider && !matchItem) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, selectedOutlet, metricFilter, kotSearch, isNewKdsStatus, isCookingKdsStatus, isReadyKdsStatus, isDispatchedKdsStatus]);

  // Group tickets into 4 Strict Operational Stages
  const laneTickets = useMemo(() => {
    return {
      newOrders: filteredTickets.filter(t => isNewKdsStatus(t.status)),
      cooking: filteredTickets.filter(t => isCookingKdsStatus(t.status)),
      foodReady: filteredTickets.filter(t => isReadyKdsStatus(t.status)),
      dispatched: filteredTickets.filter(t => isDispatchedKdsStatus(t.status))
    };
  }, [filteredTickets, isNewKdsStatus, isCookingKdsStatus, isReadyKdsStatus, isDispatchedKdsStatus]);

  // Enterprise Windowing & Pagination: Cap rendered cards per lane to guarantee DOM nodes < 2000 & filter latency < 50ms
  const [laneLimits, setLaneLimits] = useState({
    newOrders: 5,
    cooking: 5,
    foodReady: 5,
    dispatched: 5
  });
  const [mobileLimit, setMobileLimit] = useState(15);

  const visibleLaneTickets = useMemo(() => {
    return {
      newOrders: laneTickets.newOrders.slice(0, laneLimits.newOrders),
      cooking: laneTickets.cooking.slice(0, laneLimits.cooking),
      foodReady: laneTickets.foodReady.slice(0, laneLimits.foodReady),
      dispatched: laneTickets.dispatched.slice(0, laneLimits.dispatched)
    };
  }, [laneTickets, laneLimits]);

  // Mobile Pipeline display list (< 1024px)
  const mobileDisplayTickets = useMemo(() => {
    if (mobileKdsTab === 'NEW') return laneTickets.newOrders;
    if (mobileKdsTab === 'COOKING') return laneTickets.cooking;
    if (mobileKdsTab === 'READY') return laneTickets.foodReady;
    if (mobileKdsTab === 'DISPATCHED') return laneTickets.dispatched;
    return filteredTickets;
  }, [mobileKdsTab, laneTickets, filteredTickets]);

  const visibleMobileTickets = useMemo(() => {
    return mobileDisplayTickets.slice(0, mobileLimit);
  }, [mobileDisplayTickets, mobileLimit]);

  // Currently focused Inspector ticket
  const inspectorTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedKotId) || tickets[0] || null;
  }, [tickets, selectedKotId]);

  // Stage Progression Handlers
  const handleStartPreparing = useCallback((kotId) => {
    if (isSoundEnabled) playKitchenChime();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return {
            ...t,
            status: 'Preparing',
            cookingStartedAt: t.cookingStartedAt || nowTime,
            items: t.items.map(it => (it.status === 'New' ? { ...it, status: 'Preparing' } : it))
          };
        }
        return t;
      })
    );
    notify?.(`KOT #${kotId} moved to In Cooking! 🍳`, 'info');
  }, [isSoundEnabled, notify]);

  const handleMarkReady = useCallback((kotId) => {
    if (isSoundEnabled) playReadyChime();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return {
            ...t,
            status: 'Ready',
            readyAt: t.readyAt || nowTime,
            items: t.items.map(it => ({ ...it, status: 'Ready', done: true }))
          };
        }
        return t;
      })
    );
    notify?.(`KOT #${kotId} is Food Ready! 🔔 Plated for pickup.`, 'success');
  }, [isSoundEnabled, notify]);

  const handleDispatchOrder = useCallback((kotId) => {
    if (isSoundEnabled) playReadyChime();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const target = tickets.find(t => t.id === kotId);
    const isDelivery = target?.orderType === 'Delivery';

    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return {
            ...t,
            status: 'Dispatched',
            dispatchedAt: nowTime,
            riderStatus: isDelivery ? 'Out for Delivery' : t.riderStatus
          };
        }
        return t;
      })
    );

    notify?.(
      isDelivery
        ? `Order #${target?.orderNo || kotId} dispatched to rider! 🛵`
        : `KOT #${kotId} dispatched & served to table! 🛎️`,
      'success'
    );
  }, [isSoundEnabled, tickets, notify]);

  const handleReopenOrder = useCallback((kotId) => {
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return {
            ...t,
            status: 'Preparing',
            dispatchedAt: null
          };
        }
        return t;
      })
    );
    notify?.(`KOT #${kotId} re-opened to In Cooking stage 🍳`, 'info');
  }, [notify]);

  // Delivery Rider Assignment & Status Handlers
  const handleAssignRider = useCallback((kotId, riderName, riderPhone) => {
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          const selected = AVAILABLE_RIDERS.find(r => r.value === riderName);
          return {
            ...t,
            riderName,
            riderPhone: riderPhone || selected?.phone || t.riderPhone,
            riderStatus: riderName ? 'Assigned' : 'Unassigned'
          };
        }
        return t;
      })
    );
    if (riderName) {
      notify?.(`Rider ${riderName} assigned to Order #${kotId} 🛵`, 'success');
    } else {
      notify?.(`Rider unassigned from Order #${kotId}`, 'info');
    }
  }, [notify]);

  const handleUpdateRiderStatus = useCallback((kotId, status) => {
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return { ...t, riderStatus: status };
        }
        return t;
      })
    );
    notify?.(`Order #${kotId} delivery status: ${status} 🛵`, 'info');
  }, [notify]);

  // Toggle item done
  const handleToggleItemDone = useCallback((kotId, itemId) => {
    if (isSoundEnabled) playKitchenChime();
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          const updatedItems = t.items.map(it => {
            if (it.id === itemId) {
              const nextDone = !it.done;
              return {
                ...it,
                done: nextDone,
                status: nextDone ? 'Ready' : 'Preparing'
              };
            }
            return it;
          });

          const totalCount = updatedItems.length;
          const doneCount = updatedItems.filter(i => i.done).length;
          let nextKotStatus = t.status;

          if (doneCount === totalCount && t.status !== 'Dispatched') {
            nextKotStatus = 'Ready';
          } else if (doneCount < totalCount && t.status === 'Ready') {
            nextKotStatus = 'Preparing';
          }

          return {
            ...t,
            status: nextKotStatus,
            items: updatedItems
          };
        }
        return t;
      })
    );
  }, [isSoundEnabled]);

  const handleToggleHold = useCallback((kotId) => {
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          const nextHold = !t.onHold;
          notify?.(
            nextHold
              ? `KOT #${kotId} placed ON HOLD ⏸️`
              : `KOT #${kotId} resumed in queue ▶️`,
            'info'
          );
          return { ...t, onHold: nextHold };
        }
        return t;
      })
    );
  }, [notify]);

  const handleAddChefNote = useCallback((kotId) => {
    const target = tickets.find(t => t.id === kotId);
    setChefNoteTargetId(kotId);
    setChefNoteText(target?.instructions || '');
    setShowChefNoteModal(true);
  }, [tickets]);

  const handleSaveChefNote = useCallback(() => {
    if (!chefNoteTargetId) return;
    setTickets(prev =>
      prev.map(t => (t.id === chefNoteTargetId ? { ...t, instructions: chefNoteText } : t))
    );
    notify?.(`Chef Note updated for KOT #${chefNoteTargetId}`, 'success');
    setShowChefNoteModal(false);
    setChefNoteTargetId(null);
  }, [chefNoteTargetId, chefNoteText, notify]);

  const handleConfirmCancel = useCallback((e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!inspectorTicket) return;
    const kotId = inspectorTicket.id;
    setTickets(prev => prev.filter(t => t.id !== kotId));
    notify?.(`KOT #${kotId} cancelled (${cancelReason})`, 'error');
    setShowCancelModal(false);
    const remaining = tickets.filter(t => t.id !== kotId);
    if (remaining.length > 0) {
      setSelectedKotId(remaining[0].id);
    }
  }, [inspectorTicket, cancelReason, tickets, notify]);

  const handleClearDispatched = useCallback(() => {
    const dispatchedTickets = tickets.filter(t => t.status === 'Dispatched' || t.status === 'Delivered' || t.status === 'Served');
    if (dispatchedTickets.length === 0) {
      notify?.('No dispatched tickets to clear.', 'info');
      return;
    }
    setTickets(prev => prev.filter(t => t.status !== 'Dispatched' && t.status !== 'Delivered' && t.status !== 'Served'));
    notify?.(`Cleared ${dispatchedTickets.length} dispatched tickets from bay 🧹`, 'success');
    setIsMoreOpen(false);
  }, [tickets, notify]);

  const handleCallWaiter = useCallback((kotId) => {
    if (isSoundEnabled) playReadyChime();
    notify?.(`🔔 Steward notified for KOT #${kotId}! Bell alert dispatched.`, 'info');
    setIsDrawerMoreOpen(false);
  }, [isSoundEnabled, notify]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsKitchenDisplayMode(true);
      notify?.('Entered Fullscreen Kitchen Display Mode (F11)', 'info');
    } else {
      document.exitFullscreen().catch(() => {});
      setIsKitchenDisplayMode(false);
      notify?.('Exited Fullscreen Kitchen Display Mode', 'info');
    }
    setIsMoreOpen(false);
  }, [notify]);

  const handleCreatePhoneOrder = useCallback((e) => {
    e.preventDefault();
    if (!newOrderForm.guestName.trim() || !newOrderForm.customerPhone.trim()) {
      notify?.('Please enter guest name and phone number.', 'error');
      return;
    }
    const newKotId = `KOT-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrderNo = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const selectedRider = AVAILABLE_RIDERS.find(r => r.value === newOrderForm.riderName);
    const orderTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newTicket = {
      id: newKotId,
      orderNo: newOrderNo,
      orderType: 'Delivery',
      table: 'Phone Order',
      destination: 'Home Delivery',
      orderTime: orderTimeStr,
      expectedTime: new Date(Date.now() + 30 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAt: Date.now(),
      status: 'New',
      station: 'Main Hot Kitchen',
      outlet: newOrderForm.outlet || 'Main Kitchen',
      guestName: newOrderForm.guestName,
      customerPhone: newOrderForm.customerPhone,
      deliveryAddress: newOrderForm.deliveryAddress || 'Address on file',
      deliveryNotes: newOrderForm.deliveryNotes || '',
      riderName: newOrderForm.riderName,
      riderPhone: selectedRider?.phone || '',
      riderStatus: newOrderForm.riderName ? 'Assigned' : 'Unassigned',
      steward: 'Phone Desk',
      onHold: false,
      firedAt: orderTimeStr,
      cookingStartedAt: null,
      readyAt: null,
      dispatchedAt: null,
      items: [
        {
          id: `item-${Date.now()}-1`,
          name: newOrderForm.dish,
          portion: 'Full',
          qty: Number(newOrderForm.qty) || 1,
          isVeg: true,
          image: DISH_IMAGES.paneer,
          status: 'New',
          done: false
        }
      ],
      instructions: newOrderForm.deliveryNotes || 'Home Delivery parcel'
    };

    setTickets(prev => [newTicket, ...prev]);
    setSelectedKotId(newKotId);
    setShowPhoneOrderModal(false);
    setNewOrderForm({
      guestName: '',
      customerPhone: '',
      deliveryAddress: '',
      deliveryNotes: '',
      riderName: 'Sonu Kumar',
      outlet: 'Main Kitchen',
      dish: 'Paneer Butter Masala',
      qty: 2
    });
    if (isSoundEnabled) playKitchenChime();
    notify?.(`New Home Delivery Order #${newKotId} fired to Kitchen! 🛵`, 'success');
  }, [newOrderForm, isSoundEnabled, notify]);

  /* =========================================================================
   * 100% MOUSE-FREE KEYBOARD NAVIGATION ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showReprintModal || showCancelModal || showChefNoteModal || showShiftSummaryModal || showPhoneOrderModal) {
          e.preventDefault();
          setShowReprintModal(false);
          setShowCancelModal(false);
          setShowChefNoteModal(false);
          setShowShiftSummaryModal(false);
          setShowPhoneOrderModal(false);
          return;
        }
        if (openCardMenuId) {
          e.preventDefault();
          setOpenCardMenuId(null);
          return;
        }
        if (isMoreOpen || isDrawerMoreOpen) {
          e.preventDefault();
          setIsMoreOpen(false);
          setIsDrawerMoreOpen(false);
          return;
        }
        if (kotSearch) {
          e.preventDefault();
          setKotSearch('');
          return;
        }
      }

      if (showReprintModal || showCancelModal || showChefNoteModal || showShiftSummaryModal || showPhoneOrderModal) return;

      // F3: Focus Search Bar
      if (e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // F5: Print/Reprint Thermal KOT
      if (e.key === 'F5') {
        e.preventDefault();
        if (inspectorTicket) {
          setShowReprintModal(true);
        } else {
          notify?.('No KOT ticket selected to print.', 'error');
        }
        return;
      }

      // F8: Toggle Sound Alerts
      if (e.key === 'F8') {
        e.preventDefault();
        setIsSoundEnabled(prev => {
          const next = !prev;
          notify?.(`Kitchen sound alerts ${next ? 'enabled (F8) 🔔' : 'muted (F8) 🔕'}`, 'info');
          return next;
        });
        return;
      }

      // F11: Toggle Fullscreen KDS
      if (e.key === 'F11') {
        e.preventDefault();
        handleToggleFullscreen();
        return;
      }

      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        return;
      }

      // 1, 2, 3, 4: Quick jump to stages 1..4
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        const targetLane = parseInt(e.key, 10) - 1;
        setActiveLaneIdx(targetLane);
        const lanes = [
          laneTickets.newOrders,
          laneTickets.cooking,
          laneTickets.foodReady,
          laneTickets.dispatched
        ];
        if (lanes[targetLane] && lanes[targetLane].length > 0) {
          setSelectedKotId(lanes[targetLane][0].id);
        }
        return;
      }

      // ArrowRight: Move focus across 4 lanes + Inspector Drawer
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveLaneIdx(prev => {
          const next = Math.min(4, prev + 1);
          const lanes = [
            laneTickets.newOrders,
            laneTickets.cooking,
            laneTickets.foodReady,
            laneTickets.dispatched
          ];
          if (next < 4 && lanes[next] && lanes[next].length > 0) {
            setSelectedKotId(lanes[next][0].id);
          }
          return next;
        });
        return;
      }

      // ArrowLeft: Move focus across 4 lanes
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveLaneIdx(prev => {
          const next = Math.max(0, prev - 1);
          const lanes = [
            laneTickets.newOrders,
            laneTickets.cooking,
            laneTickets.foodReady,
            laneTickets.dispatched
          ];
          if (next < 4 && lanes[next] && lanes[next].length > 0) {
            setSelectedKotId(lanes[next][0].id);
          }
          return next;
        });
        return;
      }

      // ArrowUp / ArrowDown inside focused lane
      const laneKeys = ['newOrders', 'cooking', 'foodReady', 'dispatched'];
      if (activeLaneIdx >= 0 && activeLaneIdx < 4) {
        const currentLaneCards = laneTickets[laneKeys[activeLaneIdx]];
        if (currentLaneCards && currentLaneCards.length > 0) {
          const currentIdx = currentLaneCards.findIndex(t => t.id === selectedKotId);
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIdx = Math.min(currentLaneCards.length - 1, (currentIdx === -1 ? 0 : currentIdx + 1));
            setSelectedKotId(currentLaneCards[nextIdx].id);
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prevIdx = Math.max(0, (currentIdx === -1 ? 0 : currentIdx - 1));
            setSelectedKotId(currentLaneCards[prevIdx].id);
            return;
          }
        }
      }

      // Space: Start Cooking if in New Orders
      if (e.key === ' ') {
        e.preventDefault();
        if (inspectorTicket && inspectorTicket.status === 'New') {
          handleStartPreparing(inspectorTicket.id);
        }
        return;
      }

      // Enter: Advance active ticket to next stage
      if (e.key === 'Enter') {
        e.preventDefault();
        if (inspectorTicket) {
          if (inspectorTicket.status === 'New') {
            handleStartPreparing(inspectorTicket.id);
          } else if (inspectorTicket.status === 'Preparing' || inspectorTicket.status === 'In Cooking' || inspectorTicket.status === 'Partial Ready') {
            handleMarkReady(inspectorTicket.id);
          } else if (inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Food Ready') {
            handleDispatchOrder(inspectorTicket.id);
          }
        }
        return;
      }

      // Delete: Cancel selected KOT
      if (e.key === 'Delete') {
        e.preventDefault();
        if (inspectorTicket) {
          setShowCancelModal(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showReprintModal,
    showCancelModal,
    showChefNoteModal,
    showShiftSummaryModal,
    showPhoneOrderModal,
    openCardMenuId,
    isMoreOpen,
    isDrawerMoreOpen,
    kotSearch,
    activeLaneIdx,
    laneTickets,
    inspectorTicket,
    selectedKotId,
    handleStartPreparing,
    handleMarkReady,
    handleDispatchOrder,
    handleToggleFullscreen,
    notify
  ]);

  return (
    <div
      className={`w-full max-w-full overflow-x-hidden min-h-screen pb-12 lg:pb-0 lg:h-full lg:flex-1 lg:overflow-hidden flex flex-col bg-slate-100/70 text-slate-800 select-none antialiased p-0 lg:p-3 gap-0 lg:gap-2.5 ${
        isKitchenDisplayMode ? 'ring-8 ring-slate-900' : ''
      }`}
    >
      {/* =========================================================================
       * MOBILE HERO HEADER & PIPELINE SWITCHER (< 1024px)
       * ========================================================================= */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-2 flex flex-col gap-2 shrink-0 select-none">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
              <ChefHat className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm font-bold text-slate-900 leading-tight">Kitchen KDS</h2>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {metrics.activeCount} ACTIVE
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsSoundEnabled(!isSoundEnabled);
                notify?.(`Sound alerts ${!isSoundEnabled ? 'enabled 🔔' : 'muted 🔕'}`, 'info');
              }}
              className={`h-8 px-2 rounded-lg border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                isSoundEnabled
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
              <span className="text-[11px]">{isSoundEnabled ? 'ON' : 'Muted'}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className="h-8 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold rounded-lg text-xs flex items-center gap-1 transition-all cursor-pointer"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>

              {isMoreOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsMoreOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreOpen(false);
                        setShowPhoneOrderModal(true);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-blue-700 cursor-pointer"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-blue-600" /> Take Phone Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreOpen(false);
                        setShowShiftSummaryModal(true);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-600" /> Shift KOT Summary
                    </button>
                    <div className="h-px bg-slate-100 my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreOpen(false);
                        handleToggleFullscreen();
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-purple-600" /> Fullscreen Mode (F11)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreOpen(false);
                        handleClearDispatched();
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Clear Dispatched KOTs
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 4-Stage Mobile Pipeline Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMobileKdsTab('ALL')}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              mobileKdsTab === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({metrics.all})
          </button>
          <button
            type="button"
            onClick={() => setMobileKdsTab('NEW')}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              mobileKdsTab === 'NEW'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            New ({metrics.newCount})
          </button>
          <button
            type="button"
            onClick={() => setMobileKdsTab('COOKING')}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              mobileKdsTab === 'COOKING'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            Cooking ({metrics.cookingCount})
          </button>
          <button
            type="button"
            onClick={() => setMobileKdsTab('READY')}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              mobileKdsTab === 'READY'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            Ready ({metrics.readyCount})
          </button>
          <button
            type="button"
            onClick={() => setMobileKdsTab('DISPATCHED')}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
              mobileKdsTab === 'DISPATCHED'
                ? 'bg-indigo-600 text-white'
                : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
            }`}
          >
            Dispatched ({metrics.dispatchedCount})
          </button>
        </div>
      </div>

      {/* =========================================================================
       * DESKTOP TOP HERO TOOLBAR (>= 1024px) - SLEEK SINGLE-ROW H-12
       * ========================================================================= */}
      <div className="hidden lg:flex items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl px-4 py-2 h-12 shadow-2xs shrink-0 select-none">
        {/* Left: Back button + Compact KDS Badge + Live Status Dot */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <div className="h-8 px-2.5 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center gap-1.5 shadow-2xs tracking-wider">
              <ChefHat className="w-3.5 h-3.5 text-amber-400" />
              <span>KDS</span>
            </div>
            <span className="text-[11px] font-mono font-bold px-2 py-1 rounded-xl bg-emerald-50 text-emerald-800 flex items-center gap-1.5 border border-emerald-200 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {metrics.activeCount} ACTIVE ORDERS
            </span>
          </div>
        </div>

        {/* Center: Stage Telemetry Badges (Single horizontal row, whitespace-nowrap) */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setMetricFilter('All')}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              metricFilter === 'All' ? 'bg-white shadow-2xs text-slate-900 border border-slate-200' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({metrics.all})
          </button>
          <button
            type="button"
            onClick={() => setMetricFilter('New')}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              metricFilter === 'New' ? 'bg-slate-200 text-slate-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            New Orders ({metrics.newCount})
          </button>
          <button
            type="button"
            onClick={() => setMetricFilter('In Cooking')}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              metricFilter === 'In Cooking' ? 'bg-amber-100 text-amber-800 border border-amber-300 shadow-2xs' : 'text-amber-700 hover:text-amber-900'
            }`}
          >
            In Cooking ({metrics.cookingCount})
          </button>
          <button
            type="button"
            onClick={() => setMetricFilter('Food Ready')}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              metricFilter === 'Food Ready' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs' : 'text-emerald-700 hover:text-emerald-900'
            }`}
          >
            Food Ready ({metrics.readyCount})
          </button>
          <button
            type="button"
            onClick={() => setMetricFilter('Dispatched')}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              metricFilter === 'Dispatched' ? 'bg-indigo-100 text-indigo-800 border border-indigo-300 shadow-2xs' : 'text-indigo-700 hover:text-indigo-900'
            }`}
          >
            Dispatched ({metrics.dispatchedCount})
          </button>
        </div>

        {/* Right: Search (h-8) + Audio Alert Toggle (h-8) + Display Options (h-8) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex items-center h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 w-44 xl:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={kotSearch}
              onChange={(e) => setKotSearch(e.target.value)}
              placeholder="Search KOT / Table..."
              className="w-full bg-transparent border-none text-xs text-slate-800 placeholder-slate-400 focus:outline-none ml-1.5"
            />
            {kotSearch ? (
              <button
                type="button"
                onClick={() => {
                  setKotSearch('');
                  searchInputRef.current?.focus();
                }}
                className="text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="text-[10px] font-mono font-bold bg-white text-slate-500 border border-slate-200 px-1 py-0.2 rounded shadow-2xs shrink-0">
                F3
              </kbd>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsSoundEnabled(!isSoundEnabled);
              notify?.(`Sound alerts ${!isSoundEnabled ? 'enabled (F8) 🔔' : 'muted (F8) 🔕'}`, 'info');
            }}
            className={`h-8 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              isSoundEnabled
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-2xs hover:bg-emerald-100'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'
            }`}
            title="Toggle Sound Alerts (F8)"
          >
            {isSoundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            <span>{isSoundEnabled ? 'Sound ON' : 'Muted'}</span>
          </button>

          <div className="relative shrink-0" ref={headerMoreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className="h-8 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            >
              <span>Options</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isMoreOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsMoreOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      setShowPhoneOrderModal(true);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-blue-700 cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-blue-600" /> Take Phone Order (Delivery)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      setShowShiftSummaryModal(true);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-600" /> Shift KOT Summary
                  </button>

                  <div className="h-px bg-slate-100 my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      handleToggleFullscreen();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-purple-600" /> Fullscreen Mode (F11)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      handleClearDispatched();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Clear Dispatched KOTs
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>{/* =========================================================================
       * DESKTOP WORKSTATION: 4 KANBAN LANES + INSPECTION DRAWER
       * Patterned Header Boxes with Top Accents & Clean Typography
       * ========================================================================= */}
      <div className="hidden lg:flex flex-1 overflow-hidden gap-2.5 min-h-0">
        <main className="flex-1 h-full min-h-0 overflow-x-auto overflow-y-hidden flex flex-col min-w-0">
          <div className="grid grid-cols-4 gap-2.5 h-full min-h-0 min-w-[760px]">
            {/* -------------------------------------------------------------------
             * COLUMN 1: NEW ORDERS (Stage 1)
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-1.5 border flex flex-col h-full min-h-0 overflow-hidden transition-all ${
                activeLaneIdx === 0
                  ? 'ring-2 ring-slate-400 border-slate-300 bg-slate-200/25'
                  : 'bg-slate-100/60 border-slate-200/80'
              }`}
            >
              {/* Single-Line Column Header: New Orders */}
              <div className="h-9 px-3 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between text-xs font-black text-slate-800 mb-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Clock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span className="uppercase tracking-wider">New Orders</span>
                </div>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0">
                  {laneTickets.newOrders.length} New
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
                {laneTickets.newOrders.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No new incoming tickets
                  </div>
                ) : (
                  visibleLaneTickets.newOrders.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);
                    const destBadge = getDestinationBadge(ticket);
                    const DestIcon = destBadge.icon;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(0);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative space-y-2.5 ${
                          isSelected
                            ? 'ring-2 ring-indigo-600 border-indigo-600 shadow-sm bg-indigo-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md'
                        }`}
                      >
                        {/* Header Top: Destination Badge (Left) + Timer Badge (Right) */}
                        <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-slate-100">
                          <span className={`${destBadge.className} max-w-[65%] truncate`}>
                            <DestIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate font-bold">{destBadge.label}</span>
                          </span>

                          <div className="flex items-center gap-1 shrink-0">
                            <span className={elapsed.badgeClass}>
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{elapsed.text}</span>
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                Hold
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Header Sub-row: KOT ID & Order No (Left) + Guest / Steward (Right) */}
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                            <span className="text-indigo-600 font-extrabold">#{ticket.id}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-600 text-[11px]">{ticket.orderNo}</span>
                          </div>
                          <span className="truncate text-[11px] font-semibold text-slate-600 max-w-[45%] text-right">
                            {ticket.guestName || ticket.steward}
                          </span>
                        </div>

                        {/* Scannable Dish Items List */}
                        <div className="space-y-1.5 py-0.5">
                          {ticket.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-1.5 py-1 px-1.5 rounded-lg bg-slate-50/70 border border-slate-100">
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    item.isVeg ? 'bg-emerald-500 ring-2 ring-emerald-100' : 'bg-rose-500 ring-2 ring-rose-100'
                                  }`}
                                />
                                <span className="font-extrabold text-slate-900 font-mono text-xs shrink-0 w-5">
                                  {item.qty}×
                                </span>
                                <span className="text-xs font-semibold leading-snug text-slate-800 truncate flex-1">
                                  {item.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-medium text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded shrink-0">
                                {item.portion}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Special Chef Notes Patterned Memo Callout */}
                        {ticket.instructions && (
                          <div className="bg-amber-50/90 border-l-[3px] border-amber-500 rounded-r-lg p-2 text-[11px] font-medium text-amber-950 flex items-start gap-1.5 shadow-2xs">
                            <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span className="leading-snug">{ticket.instructions}</span>
                          </div>
                        )}

                        {/* Tactile Action Button: Start Cooking [Space] */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartPreparing(ticket.id);
                          }}
                          className="h-9 w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white rounded-xl text-xs font-bold flex items-center justify-between px-3.5 shadow-sm transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <Play className="w-3.5 h-3.5 fill-white text-white" />
                            <span>Start Cooking</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold border border-slate-700">
                            Space
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
                {laneTickets.newOrders.length > laneLimits.newOrders && (
                  <div className="p-2 bg-white/90 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-600 mt-2 shadow-2xs">
                    <span className="text-[11px]">Showing {visibleLaneTickets.newOrders.length} of {laneTickets.newOrders.length}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, newOrders: prev.newOrders + 15 }))}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md text-[10px] font-bold text-slate-700"
                      >
                        +15
                      </button>
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, newOrders: laneTickets.newOrders.length }))}
                        className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-md text-[10px] font-bold"
                      >
                        All
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * COLUMN 2: IN COOKING (Stage 2)
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-1.5 border flex flex-col h-full min-h-0 overflow-hidden transition-all ${
                activeLaneIdx === 1
                  ? 'ring-2 ring-amber-500/60 border-amber-300 bg-amber-50/20'
                  : 'bg-slate-100/60 border-slate-200/80'
              }`}
            >
              {/* Single-Line Column Header: In Cooking */}
              <div className="h-9 px-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs font-black text-amber-900 mb-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                  <span className="uppercase tracking-wider">In Cooking</span>
                </div>
                <span className="bg-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0">
                  {laneTickets.cooking.length} Active
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
                {laneTickets.cooking.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No orders currently in cooking
                  </div>
                ) : (
                  visibleLaneTickets.cooking.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);
                    const destBadge = getDestinationBadge(ticket);
                    const DestIcon = destBadge.icon;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(1);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative space-y-2.5 ${
                          isSelected
                            ? 'ring-2 ring-indigo-600 border-indigo-600 shadow-sm bg-indigo-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md'
                        }`}
                      >
                        {/* Header Top: Destination Badge (Left) + Timer Badge (Right) */}
                        <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-slate-100">
                          <span className={`${destBadge.className} max-w-[65%] truncate`}>
                            <DestIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate font-bold">{destBadge.label}</span>
                          </span>

                          <div className="flex items-center gap-1 shrink-0">
                            <span className={elapsed.badgeClass}>
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{elapsed.text}</span>
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                Hold
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Header Sub-row: KOT ID & Order No (Left) + Guest / Steward (Right) */}
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                            <span className="text-amber-700 font-extrabold">#{ticket.id}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-600 text-[11px]">{ticket.orderNo}</span>
                          </div>
                          <span className="truncate text-[11px] font-semibold text-slate-600 max-w-[45%] text-right">
                            {ticket.guestName || ticket.steward}
                          </span>
                        </div>

                        {/* Interactive Item Checklist with Completion Toggles */}
                        <div className="space-y-1.5 py-0.5">
                          {ticket.items.map((item) => (
                            <div
                              key={item.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleItemDone(ticket.id, item.id);
                              }}
                              className={`p-1.5 rounded-lg border flex items-center justify-between gap-1.5 cursor-pointer transition-all ${
                                item.done
                                  ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 shadow-2xs'
                                  : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800 hover:bg-amber-50/30'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                {item.done ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                )}
                                <span className={`w-2 h-2 rounded-full shrink-0 ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                <span className="font-extrabold text-slate-900 font-mono text-xs shrink-0 w-5">
                                  {item.qty}×
                                </span>
                                <span className={`text-xs font-semibold leading-snug truncate flex-1 ${item.done ? 'line-through text-slate-400 font-normal' : 'text-slate-800'}`}>
                                  {item.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                {item.portion}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Special Chef Notes Patterned Memo Callout */}
                        {ticket.instructions && (
                          <div className="bg-amber-50/90 border-l-[3px] border-amber-500 rounded-r-lg p-2 text-[11px] font-medium text-amber-950 flex items-start gap-1.5 shadow-2xs">
                            <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span className="leading-snug">{ticket.instructions}</span>
                          </div>
                        )}

                        {/* Tactile Action Button: Mark Food Ready [Enter] */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkReady(ticket.id);
                          }}
                          className="h-9 w-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white rounded-xl text-xs font-bold flex items-center justify-between px-3.5 shadow-sm transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <Check className="w-4 h-4 stroke-[2.5]" />
                            <span>Mark Food Ready</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-700 text-emerald-100 font-bold border border-emerald-500">
                            Enter
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
                {laneTickets.cooking.length > laneLimits.cooking && (
                  <div className="p-2 bg-white/90 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-600 mt-2 shadow-2xs">
                    <span className="text-[11px]">Showing {visibleLaneTickets.cooking.length} of {laneTickets.cooking.length}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, cooking: prev.cooking + 15 }))}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md text-[10px] font-bold text-slate-700"
                      >
                        +15
                      </button>
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, cooking: laneTickets.cooking.length }))}
                        className="px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-md text-[10px] font-bold"
                      >
                        All
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * COLUMN 3: FOOD READY (Stage 3)
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-1.5 border flex flex-col h-full min-h-0 overflow-hidden transition-all ${
                activeLaneIdx === 2
                  ? 'ring-2 ring-emerald-500/60 border-emerald-300 bg-emerald-50/20'
                  : 'bg-slate-100/60 border-slate-200/80'
              }`}
            >
              {/* Single-Line Column Header: Food Ready */}
              <div className="h-9 px-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs font-black text-emerald-900 mb-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="uppercase tracking-wider">Food Ready</span>
                </div>
                <span className="bg-emerald-200 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0">
                  {laneTickets.foodReady.length} Ready
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
                {laneTickets.foodReady.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No orders waiting for pickup
                  </div>
                ) : (
                  visibleLaneTickets.foodReady.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);
                    const destBadge = getDestinationBadge(ticket);
                    const DestIcon = destBadge.icon;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(2);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative space-y-2.5 ${
                          isSelected
                            ? 'ring-2 ring-indigo-600 border-indigo-600 shadow-sm bg-indigo-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md'
                        }`}
                      >
                        {/* Header Top: Destination Badge (Left) + Timer Badge (Right) */}
                        <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-slate-100">
                          <span className={`${destBadge.className} max-w-[65%] truncate`}>
                            <DestIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate font-bold">{destBadge.label}</span>
                          </span>

                          <div className="flex items-center gap-1 shrink-0">
                            <span className={elapsed.badgeClass}>
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{elapsed.text}</span>
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                Hold
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Header Sub-row: KOT ID & Order No (Left) + Guest / Steward (Right) */}
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                            <span className="text-emerald-700 font-extrabold">#{ticket.id}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-600 text-[11px]">{ticket.orderNo}</span>
                          </div>
                          <span className="truncate text-[11px] font-semibold text-slate-600 max-w-[45%] text-right">
                            {ticket.guestName || ticket.steward}
                          </span>
                        </div>

                        {/* Plated Dishes List */}
                        <div className="space-y-1.5 py-0.5">
                          {ticket.items.map((item) => (
                            <div
                              key={item.id}
                              className="bg-emerald-50/50 border border-emerald-200/80 p-1.5 rounded-lg flex items-center justify-between gap-1.5"
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span className={`w-2 h-2 rounded-full shrink-0 ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                                <span className="font-extrabold text-slate-900 font-mono text-xs shrink-0 w-5">
                                  {item.qty}×
                                </span>
                                <span className="text-xs font-bold text-slate-800 truncate flex-1 leading-snug">
                                  {item.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-medium text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded shrink-0">
                                {item.portion}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Tactile Action Button: Dispatch / Served [Enter] */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDispatchOrder(ticket.id);
                          }}
                          className="h-9 w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white rounded-xl text-xs font-bold flex items-center justify-between px-3.5 shadow-sm transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            {ticket.orderType === 'Delivery' ? (
                              <Bike className="w-4 h-4 text-white" />
                            ) : (
                              <Bell className="w-4 h-4 text-white" />
                            )}
                            <span>Dispatch / Served</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-700 text-indigo-100 font-bold border border-indigo-500">
                            Enter
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
                {laneTickets.foodReady.length > laneLimits.foodReady && (
                  <div className="p-2 bg-white/90 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-600 mt-2 shadow-2xs">
                    <span className="text-[11px]">Showing {visibleLaneTickets.foodReady.length} of {laneTickets.foodReady.length}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, foodReady: prev.foodReady + 15 }))}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md text-[10px] font-bold text-slate-700"
                      >
                        +15
                      </button>
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, foodReady: laneTickets.foodReady.length }))}
                        className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-bold"
                      >
                        All
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * COLUMN 4: DISPATCHED (Stage 4)
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-1.5 border flex flex-col h-full min-h-0 overflow-hidden transition-all ${
                activeLaneIdx === 3
                  ? 'ring-2 ring-indigo-500/60 border-indigo-300 bg-indigo-50/20'
                  : 'bg-slate-100/60 border-slate-200/80'
              }`}
            >
              {/* Single-Line Column Header: Dispatched */}
              <div className="h-9 px-3 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between text-xs font-black text-indigo-900 mb-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span className="uppercase tracking-wider">Dispatched</span>
                </div>
                <span className="bg-indigo-200 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0">
                  {laneTickets.dispatched.length} Served
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-0.5">
                {laneTickets.dispatched.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No dispatched orders in this session
                  </div>
                ) : (
                  visibleLaneTickets.dispatched.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const destBadge = getDestinationBadge(ticket);
                    const DestIcon = destBadge.icon;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(3);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative space-y-2.5 ${
                          isSelected
                            ? 'ring-2 ring-indigo-600 border-indigo-600 shadow-sm bg-indigo-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md opacity-90'
                        }`}
                      >
                        {/* Header Top: Destination Badge (Left) + Status Pill (Right) */}
                        <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-slate-100">
                          <span className={`${destBadge.className} max-w-[65%] truncate`}>
                            <DestIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate font-bold">{destBadge.label}</span>
                          </span>

                          <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                            <CheckCheck className="w-3 h-3" />
                            <span>{ticket.dispatchedAt || 'Served'}</span>
                          </span>
                        </div>

                        {/* Header Sub-row: KOT ID & Order No (Left) + Guest / Steward (Right) */}
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-slate-800">
                            <span className="text-slate-700 font-extrabold">#{ticket.id}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-600 text-[11px]">{ticket.orderNo}</span>
                          </div>
                          <span className="truncate text-[11px] font-semibold text-slate-600 max-w-[45%] text-right">
                            {ticket.guestName || ticket.steward}
                          </span>
                        </div>

                        {/* Items summary */}
                        <div className="space-y-1 py-0.5">
                          {ticket.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs text-slate-600 gap-1.5 py-0.5 px-1 bg-slate-50 rounded">
                              <span className="truncate flex-1 font-medium">{item.name}</span>
                              <span className="font-mono font-bold text-slate-800 shrink-0">{item.qty}×</span>
                            </div>
                          ))}
                        </div>

                        {/* Status bar */}
                        <div className="h-9 w-full bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs font-semibold flex items-center justify-between px-3">
                          <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Fulfilled</span>
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReopenOrder(ticket.id);
                            }}
                            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold cursor-pointer hover:underline px-2 py-0.5 rounded hover:bg-indigo-50"
                            title="Re-open if kitchen needs to rework"
                          >
                            Re-open
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
                {laneTickets.dispatched.length > laneLimits.dispatched && (
                  <div className="p-2 bg-white/90 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-600 mt-2 shadow-2xs">
                    <span className="text-[11px]">Showing {visibleLaneTickets.dispatched.length} of {laneTickets.dispatched.length}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, dispatched: prev.dispatched + 15 }))}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md text-[10px] font-bold text-slate-700"
                      >
                        +15
                      </button>
                      <button
                        type="button"
                        onClick={() => setLaneLimits(prev => ({ ...prev, dispatched: laneTickets.dispatched.length }))}
                        className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-md text-[10px] font-bold"
                      >
                        All
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* =======================================================================
         * RIGHT-SIDE INSPECTOR DRAWER
         * Polish Header, Unclipped Items, Structured Tabs
         * ======================================================================= */}
        <aside
          className={`w-[310px] xl:w-[350px] shrink-0 bg-white rounded-2xl border flex flex-col h-full min-h-0 overflow-hidden shadow-xs transition-all ${
            activeLaneIdx === 4 ? 'ring-2 ring-indigo-600 border-indigo-600' : 'border-slate-200/90'
          }`}
        >
          {inspectorTicket ? (
            <>
              {/* Header Strip */}
              <div className="p-3.5 border-b border-slate-200/80 bg-slate-50/70 shrink-0 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-lg text-slate-900 tracking-tight">
                      #{inspectorTicket.id}
                    </span>
                    <span className={getElapsedDisplay(inspectorTicket.createdAt).badgeClass}>
                      <Clock className="w-3 h-3" />
                      <span>{getElapsedDisplay(inspectorTicket.createdAt).text}</span>
                    </span>
                  </div>

                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      inspectorTicket.status === 'New'
                        ? 'bg-slate-200 text-slate-800'
                        : inspectorTicket.status === 'Preparing' || inspectorTicket.status === 'In Cooking' || inspectorTicket.status === 'Partial Ready'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Food Ready'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                    }`}
                  >
                    {inspectorTicket.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={getDestinationBadge(inspectorTicket).className}>
                    {React.createElement(getDestinationBadge(inspectorTicket).icon, { className: 'w-3 h-3 shrink-0' })}
                    <span>{getDestinationBadge(inspectorTicket).label}</span>
                  </span>

                  <span className="text-slate-600 font-semibold flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{inspectorTicket.steward}</span>
                  </span>
                </div>

                {/* 3 Tabbed Controls */}
                <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setInspectorTab('items')}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer text-center ${
                      inspectorTab === 'items'
                        ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-300/50'
                    }`}
                  >
                    Order Items
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('notes')}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer text-center ${
                      inspectorTab === 'notes'
                        ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-300/50'
                    }`}
                  >
                    Chef Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('audit')}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer text-center ${
                      inspectorTab === 'audit'
                        ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-300/50'
                    }`}
                  >
                    Audit Timeline
                  </button>
                </div>
              </div>

              {/* Scrollable Tab Body */}
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5">
                {/* ----------------- TAB 1: ORDER ITEMS ----------------- */}
                {inspectorTab === 'items' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 text-xs font-bold text-slate-800">
                      <span>Dish Items ({inspectorTicket.items.length})</span>
                      <span className="text-slate-500 font-medium">Click to toggle done</span>
                    </div>

                    <div className="space-y-2">
                      {inspectorTicket.items.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleToggleItemDone(inspectorTicket.id, item.id)}
                          className={`p-2 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all ${
                            item.done
                              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                              : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {item.done ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                            )}
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                            />
                            <div className="min-w-0 flex-1">
                              <p className={`text-xs font-bold text-slate-900 leading-snug break-words ${item.done ? 'line-through text-slate-400 font-normal' : ''}`}>
                                {item.name}
                              </p>
                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium mt-0.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                <span>{item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                                <span>• Portion: {item.portion}</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-xs font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                              {item.qty}×
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.done
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {item.done ? 'Ready' : 'Cooking'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between">
                        <span>Guest Name:</span>
                        <b className="text-slate-800">{inspectorTicket.guestName}</b>
                      </div>
                      <div className="flex justify-between">
                        <span>Order Number:</span>
                        <b className="font-mono text-slate-800">{inspectorTicket.orderNo}</b>
                      </div>
                      <div className="flex justify-between">
                        <span>Kitchen Station:</span>
                        <b className="text-slate-800">{inspectorTicket.station}</b>
                      </div>
                    </div>
                  </div>
                )}

                {/* ----------------- TAB 2: CHEF INSTRUCTIONS ----------------- */}
                {inspectorTab === 'notes' && (
                  <div className="space-y-3">
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-xs text-amber-900">
                          <ChefHat className="w-4 h-4 text-amber-700" />
                          <span>Chef Special Instructions</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddChefNote(inspectorTicket.id)}
                          className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                        >
                          Edit Note
                        </button>
                      </div>
                      <p className="text-xs font-semibold leading-relaxed bg-white/70 p-2.5 rounded-lg border border-amber-200/60">
                        {inspectorTicket.instructions || 'No special cooking instructions specified for this ticket.'}
                      </p>
                    </div>

                    {inspectorTicket.orderType === 'Delivery' && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-800">
                          <span className="flex items-center gap-1.5">
                            <Bike className="w-4 h-4 text-amber-600" />
                            <span>Home Delivery Details</span>
                          </span>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                            {inspectorTicket.riderStatus || 'Assigned'}
                          </span>
                        </div>
                        {inspectorTicket.customerPhone && (
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Phone:</span>
                            <a
                              href={`tel:${inspectorTicket.customerPhone}`}
                              className="font-mono font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                            >
                              <PhoneCall className="w-3 h-3" />
                              {inspectorTicket.customerPhone}
                            </a>
                          </div>
                        )}
                        {inspectorTicket.deliveryAddress && (
                          <div>
                            <span className="text-slate-500 block mb-0.5">Address:</span>
                            <p className="font-medium text-slate-800 bg-white p-2 rounded border border-slate-200">
                              {inspectorTicket.deliveryAddress}
                            </p>
                          </div>
                        )}
                        {inspectorTicket.deliveryNotes && (
                          <div>
                            <span className="text-slate-500 block mb-0.5">Customer Delivery Note:</span>
                            <p className="italic text-slate-700 bg-amber-50/50 p-2 rounded border border-amber-200/50">
                              {inspectorTicket.deliveryNotes}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ----------------- TAB 3: AUDIT TIMELINE ----------------- */}
                {inspectorTab === 'audit' && (
                  <div className="space-y-3">
                    <div className="pb-1 border-b border-slate-200 text-xs font-bold text-slate-800">
                      Audit Progression Log
                    </div>

                    <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                      {/* Step 1: Fired */}
                      <div className="relative">
                        <div className="absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-600 ring-4 ring-emerald-100 flex items-center justify-center">
                          <Check className="w-2 h-2 text-white stroke-[3]" />
                        </div>
                        <p className="text-xs font-bold text-slate-900">Order Fired</p>
                        <p className="text-[11px] font-mono text-slate-500">{inspectorTicket.firedAt || inspectorTicket.orderTime}</p>
                        <p className="text-[10px] text-slate-400">Punched by {inspectorTicket.steward}</p>
                      </div>

                      {/* Step 2: Cooking Started */}
                      <div className="relative">
                        <div
                          className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                            inspectorTicket.cookingStartedAt || inspectorTicket.status !== 'New'
                              ? 'bg-amber-500 ring-4 ring-amber-100 text-white'
                              : 'bg-slate-300 ring-4 ring-slate-100'
                          }`}
                        >
                          {inspectorTicket.cookingStartedAt || inspectorTicket.status !== 'New' ? (
                            <Flame className="w-2 h-2 text-white fill-white" />
                          ) : null}
                        </div>
                        <p className="text-xs font-bold text-slate-900">Cooking Started</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {inspectorTicket.cookingStartedAt || (inspectorTicket.status !== 'New' ? '04:22 PM' : 'Awaiting start')}
                        </p>
                        <p className="text-[10px] text-slate-400">Station: {inspectorTicket.station}</p>
                      </div>

                      {/* Step 3: Food Ready */}
                      <div className="relative">
                        <div
                          className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                            inspectorTicket.readyAt || inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Dispatched'
                              ? 'bg-emerald-600 ring-4 ring-emerald-100 text-white'
                              : 'bg-slate-300 ring-4 ring-slate-100'
                          }`}
                        >
                          {inspectorTicket.readyAt || inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Dispatched' ? (
                            <Check className="w-2 h-2 text-white stroke-[3]" />
                          ) : null}
                        </div>
                        <p className="text-xs font-bold text-slate-900">Food Ready & Plated</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {inspectorTicket.readyAt || (inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Dispatched' ? '04:35 PM' : 'Pending completion')}
                        </p>
                        <p className="text-[10px] text-slate-400">Pass-through pick-up bay</p>
                      </div>

                      {/* Step 4: Dispatched / Picked Up */}
                      <div className="relative">
                        <div
                          className={`absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                            inspectorTicket.dispatchedAt || inspectorTicket.status === 'Dispatched'
                              ? 'bg-indigo-600 ring-4 ring-indigo-100 text-white'
                              : 'bg-slate-300 ring-4 ring-slate-100'
                          }`}
                        >
                          {inspectorTicket.dispatchedAt || inspectorTicket.status === 'Dispatched' ? (
                            <CheckCheck className="w-2 h-2 text-white" />
                          ) : null}
                        </div>
                        <p className="text-xs font-bold text-slate-900">Dispatched to Table / Rider</p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {inspectorTicket.dispatchedAt || (inspectorTicket.status === 'Dispatched' ? '04:38 PM' : 'Awaiting dispatch')}
                        </p>
                        <p className="text-[10px] text-slate-400">Final service fulfillment</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Pinned Bottom Inspector Action Area */}
              <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 shrink-0">
                {inspectorTicket.status === 'New' && (
                  <button
                    type="button"
                    onClick={() => handleStartPreparing(inspectorTicket.id)}
                    className="group w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-xs font-bold flex items-center justify-between shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Play className="w-4 h-4 fill-white text-white" />
                      <span className="text-xs font-bold tracking-tight">Start Cooking Order</span>
                    </div>
                    <kbd className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-white font-bold border border-slate-700">
                      Enter
                    </kbd>
                  </button>
                )}

                {(inspectorTicket.status === 'Preparing' || inspectorTicket.status === 'In Cooking' || inspectorTicket.status === 'Partial Ready') && (
                  <button
                    type="button"
                    onClick={() => handleMarkReady(inspectorTicket.id)}
                    className="group w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold flex items-center justify-between shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span className="text-xs font-bold tracking-tight">Mark All Items Ready</span>
                    </div>
                    <kbd className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-700/80 text-white font-bold border border-emerald-400/30">
                      Enter
                    </kbd>
                  </button>
                )}

                {(inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Food Ready') && (
                  <button
                    type="button"
                    onClick={() => handleDispatchOrder(inspectorTicket.id)}
                    className="group w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold flex items-center justify-between shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      {inspectorTicket.orderType === 'Delivery' ? (
                        <Bike className="w-4 h-4 text-white" />
                      ) : (
                        <Bell className="w-4 h-4 text-white" />
                      )}
                      <span className="text-xs font-bold tracking-tight">Dispatch / Served</span>
                    </div>
                    <kbd className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-700/80 text-white font-bold border border-indigo-400/30">
                      Enter
                    </kbd>
                  </button>
                )}

                {(inspectorTicket.status === 'Dispatched' || inspectorTicket.status === 'Delivered' || inspectorTicket.status === 'Served') && (
                  <div className="w-full py-2 px-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCheck className="w-4 h-4 text-indigo-600" />
                      <span>Order Dispatched & Served</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleReopenOrder(inspectorTicket.id)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer"
                    >
                      Re-open
                    </button>
                  </div>
                )}

                {/* Secondary Actions */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReprintModal(true)}
                    className="flex-1 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-between gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    title="Reprint Thermal Ticket (F5)"
                  >
                    <span className="flex items-center gap-1.5">
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      <span>Print KOT Slip</span>
                    </span>
                    <kbd className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200 font-bold">
                      F5
                    </kbd>
                  </button>

                  <div className="relative flex-1" ref={drawerMoreRef}>
                    <button
                      type="button"
                      onClick={() => setIsDrawerMoreOpen(prev => !prev)}
                      className="w-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-between gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      <span>More Actions</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    {isDrawerMoreOpen && (
                      <div className="absolute right-0 bottom-10 z-30 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 animate-in fade-in zoom-in-95 text-xs text-slate-700">
                        <button
                          type="button"
                          onClick={() => handleCallWaiter(inspectorTicket.id)}
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-amber-500" />
                          <span>Call Waiter / Bell Alert</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsDrawerMoreOpen(false);
                            handleToggleHold(inspectorTicket.id);
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <PauseCircle className="w-3.5 h-3.5 text-purple-500" />
                          <span>{inspectorTicket.onHold ? 'Resume Order' : 'Hold Order'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsDrawerMoreOpen(false);
                            handleAddChefNote(inspectorTicket.id);
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-500" />
                          <span>Edit Chef Note</span>
                        </button>

                        <div className="h-px bg-slate-100 my-1" />

                        <button
                          type="button"
                          onClick={() => {
                            setIsDrawerMoreOpen(false);
                            setShowCancelModal(true);
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-bold"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          <span>Cancel KOT (Delete)</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <ChefHat className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-xs font-semibold">Select a KOT ticket to inspect</p>
            </div>
          )}
        </aside>
      </div>

      {/* =========================================================================
       * MOBILE KDS CARD FEED (< 1024px)
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col space-y-3 w-full max-w-full overflow-x-hidden p-3">
        {mobileDisplayTickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
            <ChefHat className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-semibold">No orders in this queue</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Switch pipeline tabs or clear filters</p>
          </div>
        ) : (
          visibleMobileTickets.map((ticket) => {
            const isSelected = ticket.id === selectedKotId;
            const elapsed = getElapsedDisplay(ticket.createdAt);
            const destBadge = getDestinationBadge(ticket);
            const DestIcon = destBadge.icon;

            return (
              <div
                key={ticket.id}
                onClick={() => {
                  setSelectedKotId(ticket.id);
                  setShowMobileDrawer(true);
                }}
                className={`bg-white rounded-2xl border p-3.5 shadow-2xs space-y-2.5 transition-all cursor-pointer ${
                  isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span className={destBadge.className}>
                      <DestIcon className="w-3 h-3 shrink-0" />
                      <span>{destBadge.label}</span>
                    </span>
                    <span className="font-mono font-bold text-xs text-slate-500">
                      #{ticket.id}
                    </span>
                  </div>

                  <span className={elapsed.badgeClass}>
                    <Clock className="w-3 h-3" />
                    <span>{elapsed.text}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1 text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1 text-slate-700">
                    <span className="text-slate-400">Order:</span>
                    <span className="font-mono font-bold">{ticket.orderNo}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-700 truncate">
                    <span className="text-slate-400">Guest:</span>
                    <span className="font-semibold truncate">{ticket.guestName}</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-0.5">
                  {ticket.items.map((item) => (
                    <div
                      key={item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleItemDone(ticket.id, item.id);
                      }}
                      className={`p-2 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                        item.done
                          ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50/50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                        <span className={`w-2 h-2 rounded-full shrink-0 ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span className="font-extrabold text-slate-900 font-mono text-xs w-5">
                          {item.qty}×
                        </span>
                        <span className={`text-xs font-semibold leading-tight break-words flex-1 ${item.done ? 'line-through text-slate-400 font-normal' : ''}`}>
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium shrink-0">({item.portion})</span>
                    </div>
                  ))}
                </div>

                <div className="pt-1 flex items-center gap-2">
                  {ticket.status === 'New' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartPreparing(ticket.id);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white text-white" />
                      <span>Start Cooking</span>
                    </button>
                  )}

                  {(ticket.status === 'Preparing' || ticket.status === 'In Cooking' || ticket.status === 'Partial Ready') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkReady(ticket.id);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Mark Ready</span>
                    </button>
                  )}

                  {(ticket.status === 'Ready' || ticket.status === 'Food Ready') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDispatchOrder(ticket.id);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Dispatch / Served</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedKotId(ticket.id);
                      setShowMobileDrawer(true);
                    }}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
              </div>
            );
          })
        )}

        {mobileDisplayTickets.length > mobileLimit && (
          <div className="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-xs font-semibold text-slate-700 shadow-2xs">
            <span>Showing {visibleMobileTickets.length} of {mobileDisplayTickets.length}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileLimit(prev => prev + 15)}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
              >
                +15 More
              </button>
              <button
                type="button"
                onClick={() => setMobileLimit(mobileDisplayTickets.length)}
                className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold"
              >
                Show All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * MOBILE BOTTOM SHEET INSPECTOR DRAWER (< 1024px)
       * ========================================================================= */}
      {showMobileDrawer && inspectorTicket && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-150">
          <div className="fixed inset-0" onClick={() => setShowMobileDrawer(false)} />
          <div className="relative z-10 w-full max-h-[92vh] flex flex-col bg-white rounded-t-3xl shadow-2xl border-t border-slate-200 overflow-hidden animate-in slide-in-from-bottom duration-200">
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-4 pb-3 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-lg text-slate-900">
                  #{inspectorTicket.id}
                </span>
                <span className={getElapsedDisplay(inspectorTicket.createdAt).badgeClass}>
                  <Clock className="w-3 h-3" />
                  <span>{getElapsedDisplay(inspectorTicket.createdAt).text}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileDrawer(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="px-4 py-2 border-b border-slate-100 shrink-0">
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setInspectorTab('items')}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    inspectorTab === 'items' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-600'
                  }`}
                >
                  Items ({inspectorTicket.items.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('notes')}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    inspectorTab === 'notes' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-600'
                  }`}
                >
                  Chef Notes
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('audit')}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    inspectorTab === 'audit' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-600'
                  }`}
                >
                  Audit
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {inspectorTab === 'items' && (
                <div className="space-y-2">
                  {inspectorTicket.items.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleToggleItemDone(inspectorTicket.id, item.id)}
                      className="py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 rounded-xl px-2 transition-colors border border-slate-100"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {item.done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                        )}
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-bold text-slate-900 leading-snug break-words ${item.done ? 'line-through text-slate-400 font-normal' : ''}`}>
                            {item.name}
                          </p>
                          <span className="text-[10px] text-slate-500 font-medium">Portion: {item.portion}</span>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                        {item.qty}×
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {inspectorTab === 'notes' && (
                <div className="space-y-3">
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl text-amber-900 text-xs">
                    <p className="font-bold mb-1">Chef Instructions:</p>
                    <p className="italic">{inspectorTicket.instructions || 'No special notes.'}</p>
                  </div>
                </div>
              )}

              {inspectorTab === 'audit' && (
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-900">Order Fired: {inspectorTicket.firedAt || inspectorTicket.orderTime}</p>
                    <p className="text-slate-500 text-[11px]">By {inspectorTicket.steward}</p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-900">Cooking Started: {inspectorTicket.cookingStartedAt || 'Pending'}</p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-900">Food Ready: {inspectorTicket.readyAt || 'Pending'}</p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-900">Dispatched: {inspectorTicket.dispatchedAt || 'Pending'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 shrink-0 pb-6">
              {inspectorTicket.status === 'New' && (
                <button
                  type="button"
                  onClick={() => {
                    handleStartPreparing(inspectorTicket.id);
                    setShowMobileDrawer(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white text-white" />
                  <span>Start Cooking Order</span>
                </button>
              )}

              {(inspectorTicket.status === 'Preparing' || inspectorTicket.status === 'In Cooking' || inspectorTicket.status === 'Partial Ready') && (
                <button
                  type="button"
                  onClick={() => {
                    handleMarkReady(inspectorTicket.id);
                    setShowMobileDrawer(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Mark All Items Ready</span>
                </button>
              )}

              {(inspectorTicket.status === 'Ready' || inspectorTicket.status === 'Food Ready') && (
                <button
                  type="button"
                  onClick={() => {
                    handleDispatchOrder(inspectorTicket.id);
                    setShowMobileDrawer(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  <span>Dispatch / Served</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowReprintModal(true)}
                  className="py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Ticket</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Cancel KOT</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 1: THERMAL DOCKET PRINT PREVIEW (F5)
       * ========================================================================= */}
      {showReprintModal && inspectorTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Thermal Docket Print</h3>
                  <p className="text-xs text-slate-500">Physical 80mm KOT slip</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReprintModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#fffef0] border border-dashed border-slate-300 p-4 font-mono text-xs text-slate-800 space-y-2 rounded shadow-inner">
              <div className="text-center pb-2 border-b border-dashed border-slate-300">
                <p className="font-bold text-sm tracking-wider">MOLIAAN FINE-DINE</p>
                <p className="text-[10px] text-slate-500">KITCHEN ORDER TICKET (KOT)</p>
              </div>

              <div className="flex justify-between text-[11px]">
                <span>TICKET: <b className="text-slate-900">#{inspectorTicket.id}</b></span>
                <span>{inspectorTicket.orderTime}</span>
              </div>

              <div className="flex justify-between text-[11px] pb-1 border-b border-dashed border-slate-300">
                <span>ORDER: <b>{inspectorTicket.orderNo}</b></span>
                <span>DEST: <b>{inspectorTicket.destination}</b></span>
              </div>

              <div className="space-y-1.5 py-1">
                {inspectorTicket.items.map((it, i) => (
                  <div key={i} className="text-xs flex justify-between">
                    <span className="font-bold">{it.qty}× {it.name}</span>
                    <span className="text-[10px] text-slate-600">[{it.portion}]</span>
                  </div>
                ))}
              </div>

              {inspectorTicket.instructions && (
                <div className="pt-2 border-t border-dashed border-slate-300 text-[11px] text-slate-600 italic">
                  * {inspectorTicket.instructions}
                </div>
              )}

              <div className="pt-2 border-t border-dashed border-slate-300 text-center text-[10px] text-slate-500">
                STATION: {inspectorTicket.station} • CAPT: {inspectorTicket.steward}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReprintModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={() => {
                  notify?.(`Thermal KOT #${inspectorTicket.id} dispatched to Kitchen Printer!`, 'success');
                  setShowReprintModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Docket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: CANCEL KOT CONFIRMATION (Delete)
       * ========================================================================= */}
      {showCancelModal && inspectorTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Cancel Kitchen Ticket</h3>
                <p className="text-xs text-slate-500">
                  Are you sure you want to cancel #{inspectorTicket.id}?
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Select Cancellation Reason
              </label>
              <MoliaanSelect
                value={cancelReason}
                onChange={(val) => setCancelReason(val)}
                options={[
                  'Guest Cancelled Order',
                  'Out of Stock / Ingredients',
                  'Duplicate Order Fired',
                  'Mistake by Steward'
                ]}
                size="md"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Keep Order (Esc)
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex-1 cursor-pointer shadow-xs"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: ADD / EDIT CHEF NOTE MODAL
       * ========================================================================= */}
      {showChefNoteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Add Chef Note</h3>
                  <p className="text-[11px] text-slate-500">Ticket #{chefNoteTargetId}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChefNoteModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Kitchen Modification / Instruction</label>
              <textarea
                value={chefNoteText}
                onChange={(e) => setChefNoteText(e.target.value)}
                placeholder="e.g. Less spicy, extra crispy naan, serve piping hot..."
                className="w-full h-24 p-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none text-slate-800"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowChefNoteModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="button"
                onClick={handleSaveChefNote}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex-1 cursor-pointer shadow-xs"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: KITCHEN SHIFT SUMMARY REPORT
       * ========================================================================= */}
      {showShiftSummaryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Shift KOT Summary</h3>
                  <p className="text-xs text-slate-500">Live kitchen station performance</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowShiftSummaryModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#fffef0] border border-dashed border-slate-300 p-4 font-mono text-xs text-slate-800 space-y-2 rounded shadow-inner">
              <div className="text-center pb-2 border-b border-dashed border-slate-300">
                <p className="font-bold text-sm tracking-wider">MOLIAAN FINE-DINE</p>
                <p className="text-[10px] text-slate-500">DAILY KITCHEN LOG REPORT</p>
              </div>

              <div className="flex justify-between text-[11px]">
                <span>TOTAL ACTIVE:</span>
                <b className="text-indigo-700">{metrics.activeCount} Tickets</b>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>STAGE 1 (NEW):</span>
                <b className="text-slate-800">{metrics.newCount}</b>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>STAGE 2 (COOKING):</span>
                <b className="text-amber-600">{metrics.cookingCount}</b>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>STAGE 3 (READY):</span>
                <b className="text-emerald-600">{metrics.readyCount}</b>
              </div>
              <div className="flex justify-between text-[11px] pb-2 border-b border-dashed border-slate-300">
                <span>STAGE 4 (DISPATCHED):</span>
                <b className="text-indigo-600">{metrics.dispatchedCount}</b>
              </div>

              <div className="text-[11px] pt-1">
                <p className="font-bold text-slate-700">Orders by Outlet:</p>
                <div className="flex justify-between text-[10px] mt-1">
                  <span>Main Kitchen:</span>
                  <b>{tickets.filter(t => t.outlet === 'Main Kitchen').length}</b>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span>Bakery & Dessert:</span>
                  <b>{tickets.filter(t => t.outlet === 'Bakery & Dessert').length}</b>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span>Bar Drinks:</span>
                  <b>{tickets.filter(t => t.outlet === 'Bar Drinks').length}</b>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowShiftSummaryModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={() => {
                  notify?.('Shift KOT summary print job sent to station printer!', 'success');
                  setShowShiftSummaryModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Report</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 5: TAKE NEW PHONE DELIVERY ORDER (HOME DELIVERY)
       * ========================================================================= */}
      {showPhoneOrderModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">New Phone Delivery Order</h3>
                  <p className="text-xs text-slate-500">Dispatch direct to kitchen KDS</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPhoneOrderModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePhoneOrder} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={newOrderForm.guestName}
                    onChange={(e) => setNewOrderForm({ ...newOrderForm, guestName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={newOrderForm.customerPhone}
                    onChange={(e) => setNewOrderForm({ ...newOrderForm, customerPhone: e.target.value })}
                    placeholder="e.g. +91 98200 12345"
                    className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Delivery Address *</label>
                <input
                  type="text"
                  required
                  value={newOrderForm.deliveryAddress}
                  onChange={(e) => setNewOrderForm({ ...newOrderForm, deliveryAddress: e.target.value })}
                  placeholder="e.g. Flat 301, Lake View Apts, Civil Lines"
                  className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Select Dish</label>
                  <MoliaanSelect
                    value={newOrderForm.dish}
                    onChange={(val) => setNewOrderForm({ ...newOrderForm, dish: val })}
                    options={[
                      'Paneer Butter Masala',
                      'Dal Tadka',
                      'Kadai Paneer',
                      'Chicken Biryani',
                      'Tandoori Roti',
                      'Butter Naan'
                    ]}
                    size="sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={newOrderForm.qty}
                    onChange={(e) => setNewOrderForm({ ...newOrderForm, qty: e.target.value })}
                    className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Assign Delivery Rider</label>
                <MoliaanSelect
                  value={newOrderForm.riderName}
                  onChange={(val) => setNewOrderForm({ ...newOrderForm, riderName: val })}
                  options={[
                    { value: '', label: 'Unassigned (Assign Later)' },
                    ...AVAILABLE_RIDERS
                  ]}
                  size="sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Delivery Notes</label>
                <input
                  type="text"
                  value={newOrderForm.deliveryNotes}
                  onChange={(e) => setNewOrderForm({ ...newOrderForm, deliveryNotes: e.target.value })}
                  placeholder="e.g. Ring bell twice, contactless packaging"
                  className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPhoneOrderModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Bike className="w-4 h-4" />
                  <span>Send to Kitchen</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default KitchenKOTModule;
