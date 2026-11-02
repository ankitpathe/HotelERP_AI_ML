import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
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
    osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.25); // D6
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
    osc.frequency.setValueAtTime(1046.50, ctx.currentTime); // C6
    osc.frequency.exponentialRampToValueAtTime(1318.51, ctx.currentTime + 0.15); // E6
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
 * INITIAL PRODUCTION KOT TICKETS WITH FULL HOME DELIVERY SUPPORT
 * Outlets: 'Main Kitchen' | 'Bakery & Dessert' | 'Bar Drinks'
 * ========================================================================= */
const INITIAL_KOT_TICKETS = [
  // Lane 1: New Orders (3 Incoming, including Home Delivery)
  {
    id: 'KOT-00235',
    orderNo: 'ORD-00124',
    orderType: 'Dine-in',
    table: 'T2',
    destination: 'Dine-in T2',
    orderTime: '04:25 PM',
    expectedTime: '04:45 PM',
    createdAt: Date.now() - 12 * 60 * 1000, // 12 mins (Green <15m)
    status: 'New',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Dr. Sunita Rao',
    steward: 'Capt. Ramesh',
    onHold: false,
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
    table: 'Delivery #05',
    destination: 'Delivery #05',
    orderTime: '04:28 PM',
    expectedTime: '04:55 PM',
    createdAt: Date.now() - 6 * 60 * 1000, // 6 mins (Green <15m)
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
    table: 'Parcel #03',
    destination: 'Takeaway #03',
    orderTime: '04:18 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 19 * 60 * 1000, // 19 mins (Amber 15-30m)
    status: 'New',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Rahul Mehra',
    steward: 'Cashier Vikas',
    onHold: false,
    items: [
      { id: 'item-3', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.roti, status: 'New', done: false },
      { id: 'item-4', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'New', done: false },
      { id: 'item-5', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'New', done: false }
    ],
    instructions: 'Pack foil tightly for travel. Extra green salad.'
  },

  // Lane 2: Preparing (3 Active)
  {
    id: 'KOT-00234',
    orderNo: 'ORD-00122',
    orderType: 'Room Service',
    roomNo: '101',
    table: 'Room 101',
    destination: 'Room 101',
    orderTime: '04:20 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 15 * 60 * 1000, // 15 mins (Amber 15-30m)
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Amit Verma',
    steward: 'Capt. Suresh',
    onHold: false,
    items: [
      { id: 'item-6', name: 'Kadai Paneer', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.paneer, status: 'Preparing', done: false },
      { id: 'item-7', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'Ready', done: true },
      { id: 'item-8', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.roti, status: 'New', done: false },
      { id: 'item-9', name: 'Masala Dosa', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dosa, status: 'Preparing', done: false }
    ],
    instructions: 'Less spicy. No onion. Extra chutney.'
  },
  {
    id: 'KOT-00230',
    orderNo: 'ORD-00121',
    orderType: 'Dine-in',
    table: 'T4',
    destination: 'Dine-in T4',
    orderTime: '04:15 PM',
    expectedTime: '04:30 PM',
    createdAt: Date.now() - 20 * 60 * 1000, // 20 mins (Amber 15-30m)
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'Main Kitchen',
    guestName: 'Vikramaditya Roy',
    steward: 'Capt. Rahul',
    onHold: false,
    items: [
      { id: 'item-10', name: 'Chicken Biryani', portion: 'Full', qty: 2, isVeg: false, image: DISH_IMAGES.biryani, status: 'Preparing', done: false },
      { id: 'item-11', name: 'Cold Coffee', portion: 'Standard', qty: 2, isVeg: true, image: DISH_IMAGES.coffee, status: 'Ready', done: true }
    ],
    instructions: 'Less spicy biryani, serve raita very chilled.'
  },
  {
    id: 'KOT-00229',
    orderNo: 'ORD-00120',
    orderType: 'Takeaway',
    table: 'Parcel #88',
    destination: 'Takeaway #88',
    orderTime: '04:12 PM',
    expectedTime: '04:28 PM',
    createdAt: Date.now() - 23 * 60 * 1000, // 23 mins (Amber 15-30m)
    status: 'Preparing',
    station: 'Bakery & Dessert',
    outlet: 'Bakery & Dessert',
    guestName: 'Karan Johar',
    steward: 'Cashier Manoj',
    onHold: false,
    items: [
      { id: 'item-12', name: 'French Fries', portion: 'Large', qty: 2, isVeg: true, image: DISH_IMAGES.fries, status: 'Preparing', done: false },
      { id: 'item-13', name: 'Masala Dosa', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.dosa, status: 'Preparing', done: false }
    ],
    instructions: 'Extra peri-peri seasoning and ketchup sachets.'
  },

  // Lane 3: Partial Ready (1 Active Home Delivery)
  {
    id: 'KOT-00232',
    orderNo: 'ORD-00117',
    orderType: 'Delivery',
    table: 'Delivery #11',
    destination: 'Delivery #11',
    orderTime: '04:05 PM',
    expectedTime: '04:30 PM',
    createdAt: Date.now() - 32 * 60 * 1000, // 32 mins (Red >30m)
    status: 'Partial Ready',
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
    items: [
      { id: 'item-14', name: 'Mix Veg', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.mixveg, status: 'Ready', done: true },
      { id: 'item-15', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'Ready', done: true },
      { id: 'item-16', name: 'Butter Naan', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.naan, status: 'Preparing', done: false },
      { id: 'item-17', name: 'French Fries', portion: 'Standard', qty: 1, isVeg: true, image: DISH_IMAGES.fries, status: 'New', done: false }
    ],
    instructions: 'Hot foil packaging. Call customer upon reaching building gate.'
  },

  // Lane 4: Ready for Pickup / Dispatch (2 Ready, including Home Delivery)
  {
    id: 'KOT-00231',
    orderNo: 'ORD-00116',
    orderType: 'Dine-in',
    table: 'T5',
    destination: 'Dine-in T5',
    orderTime: '03:45 PM',
    expectedTime: '04:10 PM',
    createdAt: Date.now() - 45 * 60 * 1000, // 45 mins (Red >30m)
    status: 'Ready',
    station: 'Bar Drinks',
    outlet: 'Bar Drinks',
    guestName: 'Rajesh Singhania',
    steward: 'Capt. Vikram',
    onHold: false,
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
    table: 'Delivery #44',
    destination: 'Delivery #44',
    orderTime: '03:25 PM',
    expectedTime: '03:55 PM',
    createdAt: Date.now() - 70 * 60 * 1000, // 70 mins (Red >30m)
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
    items: [
      { id: 'item-21', name: 'Kadai Paneer', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.paneer, status: 'Ready', done: true },
      { id: 'item-22', name: 'Tandoori Roti', portion: 'Regular', qty: 6, isVeg: true, image: DISH_IMAGES.roti, status: 'Ready', done: true }
    ],
    instructions: 'Contactless delivery. Call guard upon arrival.'
  }
];

export const KitchenKOTModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext();

  // Core State
  const [tickets, setTickets] = useState(INITIAL_KOT_TICKETS);
  const [selectedKotId, setSelectedKotId] = useState('KOT-00234');
  const [selectedOutlet, setSelectedOutlet] = useState('ALL');
  const [kotSearch, setKotSearch] = useState('');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [metricFilter, setMetricFilter] = useState('All'); // 'All' | 'New' | 'In Kitchen' | 'Ready'
  const [inspectorTab, setInspectorTab] = useState('details'); // 'details' | 'items' | 'notes'
  const [isKitchenDisplayMode, setIsKitchenDisplayMode] = useState(false);

  // Mobile KDS View State (< 1024px)
  const [mobileKdsTab, setMobileKdsTab] = useState('NEW'); // 'NEW' | 'COOKING' | 'READY' | 'ALL'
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

  // Keyboard 2D Navigation Engine (0: New, 1: Prep, 2: Partial, 3: Ready, 4: Drawer)
  const [activeLaneIdx, setActiveLaneIdx] = useState(1);
  const searchInputRef = useRef(null);
  const headerMoreRef = useRef(null);
  const drawerMoreRef = useRef(null);
  const cardMenuRef = useRef(null);

  // Live Elapsed Timer Tick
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

  // Compute live elapsed minute string & exact color threshold
  // Green (< 15m), Amber (15-30m), Red (> 30m)
  const getElapsedDisplay = useCallback((createdAt, fallbackMinutes = 15) => {
    const diffMin = Math.max(0, Math.floor((currentTime - (createdAt || currentTime)) / 60000));
    const mins = diffMin > 0 ? diffMin : fallbackMinutes;
    let badgeClass = 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold';
    if (mins >= 30) {
      badgeClass = 'bg-rose-50 text-rose-700 border border-rose-200 font-bold';
    } else if (mins >= 15) {
      badgeClass = 'bg-amber-50 text-amber-700 border border-amber-200 font-semibold';
    }

    return {
      text: `${mins} min`,
      mins,
      badgeClass
    };
  }, [currentTime]);

  // Derived Metrics & Active Pipeline Count
  const activeOrdersCount = useMemo(() => {
    return tickets.filter(t => t.status !== 'Delivered').length;
  }, [tickets]);

  const metrics = useMemo(() => {
    const all = tickets.length;
    const newCount = tickets.filter(t => t.status === 'New').length;
    const preparingCount = tickets.filter(t => t.status === 'Preparing').length;
    const partialCount = tickets.filter(t => t.status === 'Partial Ready').length;
    const readyCount = tickets.filter(t => t.status === 'Ready').length;
    return { all, newCount, preparingCount, partialCount, readyCount };
  }, [tickets]);

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      // Outlet Filter
      if (selectedOutlet !== 'ALL') {
        if (selectedOutlet === 'MAIN' && ticket.outlet !== 'Main Kitchen') return false;
        if (selectedOutlet === 'BAKERY' && ticket.outlet !== 'Bakery & Dessert') return false;
        if (selectedOutlet === 'BAR' && ticket.outlet !== 'Bar Drinks') return false;
      }
      // Status Filter
      if (metricFilter === 'New' && ticket.status !== 'New') return false;
      if (metricFilter === 'In Kitchen' && ticket.status !== 'Preparing') return false;
      if (metricFilter === 'Ready' && ticket.status !== 'Ready' && ticket.status !== 'Partial Ready') return false;

      // Live Live Search Query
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
  }, [tickets, selectedOutlet, metricFilter, kotSearch]);

  // Group tickets into 4 Kanban swimlanes
  const laneTickets = useMemo(() => {
    return {
      newOrders: filteredTickets.filter(t => t.status === 'New'),
      preparing: filteredTickets.filter(t => t.status === 'Preparing'),
      partialReady: filteredTickets.filter(t => t.status === 'Partial Ready'),
      ready: filteredTickets.filter(t => t.status === 'Ready')
    };
  }, [filteredTickets]);

  // Mobile Pipeline display list (< 1024px)
  const mobileDisplayTickets = useMemo(() => {
    if (mobileKdsTab === 'NEW') return laneTickets.newOrders;
    if (mobileKdsTab === 'COOKING') return [...laneTickets.preparing, ...laneTickets.partialReady];
    if (mobileKdsTab === 'READY') return laneTickets.ready;
    return filteredTickets;
  }, [mobileKdsTab, laneTickets, filteredTickets]);

  // Currently focused Inspector ticket
  const inspectorTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedKotId) || tickets[0] || null;
  }, [tickets, selectedKotId]);

  // Handlers for Stage Progressions
  const handleStartPreparing = useCallback((kotId) => {
    if (isSoundEnabled) playKitchenChime();
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return {
            ...t,
            status: 'Preparing',
            items: t.items.map(it => (it.status === 'New' ? { ...it, status: 'Preparing' } : it))
          };
        }
        return t;
      })
    );
    notify?.(`KOT #${kotId} started cooking in kitchen 🍳`, 'info');
  }, [isSoundEnabled, notify]);

  const handleMarkPartialReady = useCallback((kotId) => {
    if (isSoundEnabled) playKitchenChime();
    setTickets(prev =>
      prev.map(t => (t.id === kotId ? { ...t, status: 'Partial Ready' } : t))
    );
    notify?.(`KOT #${kotId} marked as Partial Ready`, 'info');
  }, [isSoundEnabled, notify]);

  const handleMarkReady = useCallback((kotId) => {
    if (isSoundEnabled) playReadyChime();
    setTickets(prev =>
      prev.map(t => {
        if (t.id === kotId) {
          return {
            ...t,
            status: 'Ready',
            items: t.items.map(it => ({ ...it, status: 'Ready', done: true }))
          };
        }
        return t;
      })
    );
    notify?.(`KOT #${kotId} marked as All Ready! 🔔`, 'success');
  }, [isSoundEnabled, notify]);

  const handleSendToService = useCallback((kotId, isDelivery) => {
    if (isSoundEnabled) playReadyChime();
    const target = tickets.find(t => t.id === kotId);
    setTickets(prev => prev.filter(t => t.id !== kotId));
    notify?.(
      isDelivery
        ? `Order #${target?.orderNo || kotId} dispatched for Home Delivery! 🛵`
        : `KOT #${kotId} dispatched & served to table! Notified steward. 🛎️`,
      'success'
    );
    if (selectedKotId === kotId) {
      const remaining = tickets.filter(t => t.id !== kotId);
      if (remaining.length > 0) {
        setSelectedKotId(remaining[0].id);
      }
    }
  }, [isSoundEnabled, tickets, selectedKotId, notify]);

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
    notify?.(`Order #${kotId} status updated: ${status} 🛵`, 'info');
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

    const newTicket = {
      id: newKotId,
      orderNo: newOrderNo,
      orderType: 'Delivery',
      table: 'Phone Order',
      destination: 'Home Delivery',
      orderTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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

          if (doneCount === totalCount) {
            nextKotStatus = 'Ready';
          } else if (doneCount > 0 && doneCount < totalCount) {
            nextKotStatus = 'Partial Ready';
          } else if (doneCount === 0 && t.status === 'Partial Ready') {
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

  const handleConfirmCancel = useCallback(() => {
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

  const handleClearCompletedTickets = useCallback(() => {
    const readyTickets = tickets.filter(t => t.status === 'Ready');
    if (readyTickets.length === 0) {
      notify?.('No delivered or completed tickets to clear.', 'info');
      return;
    }
    setTickets(prev => prev.filter(t => t.status !== 'Ready'));
    notify?.(`Cleared ${readyTickets.length} delivered/completed tickets from bay 🧹`, 'success');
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

  /* =========================================================================
   * 100% MOUSE-FREE KEYBOARD NAVIGATION ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape: Close active overlays / modals / menus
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

      // Ignore arrow & Enter traversal if user is actively typing in text inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
        return;
      }

      // ArrowLeft / ArrowRight across 4 lanes & Inspector (Col 0..4)
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveLaneIdx(prev => {
          const next = Math.min(4, prev + 1);
          const lanes = [
            laneTickets.newOrders,
            laneTickets.preparing,
            laneTickets.partialReady,
            laneTickets.ready
          ];
          if (next < 4 && lanes[next] && lanes[next].length > 0) {
            setSelectedKotId(lanes[next][0].id);
          }
          return next;
        });
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveLaneIdx(prev => {
          const next = Math.max(0, prev - 1);
          const lanes = [
            laneTickets.newOrders,
            laneTickets.preparing,
            laneTickets.partialReady,
            laneTickets.ready
          ];
          if (next < 4 && lanes[next] && lanes[next].length > 0) {
            setSelectedKotId(lanes[next][0].id);
          }
          return next;
        });
        return;
      }

      // ArrowUp / ArrowDown inside currently focused lane
      const laneKeys = ['newOrders', 'preparing', 'partialReady', 'ready'];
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

      // Enter / Space: Execute single progression CTA on focused ticket
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (inspectorTicket) {
          if (inspectorTicket.status === 'New') {
            handleStartPreparing(inspectorTicket.id);
          } else if (inspectorTicket.status === 'Preparing') {
            handleMarkReady(inspectorTicket.id);
          } else if (inspectorTicket.status === 'Partial Ready') {
            handleMarkReady(inspectorTicket.id);
          } else if (inspectorTicket.status === 'Ready') {
            handleSendToService(inspectorTicket.id, inspectorTicket.orderType === 'Delivery');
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
    handleSendToService,
    handleToggleFullscreen,
    notify
  ]);

  return (
    <div
      className={`w-full max-w-full overflow-x-hidden min-h-screen pb-12 lg:pb-0 lg:h-[calc(100vh-4rem)] lg:overflow-hidden lg:-m-5 flex flex-col bg-[#f8fafc] text-slate-800 select-none antialiased p-0 lg:p-3 gap-0 lg:gap-3 ${
        isKitchenDisplayMode ? 'ring-8 ring-slate-900' : ''
      }`}
    >
      {/* =========================================================================
       * MOBILE HERO HEADER & PIPELINE SWITCHER (< 1024px) - Zero Gap
       * ========================================================================= */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-3.5 py-2.5 flex flex-col gap-2.5 shrink-0 select-none">
        {/* Row 1: Universal Back Button + Module Title, Active Counter, Sound Toggle, Options */}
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
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm font-bold text-slate-900 leading-tight">Kitchen KOT</h2>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {activeOrdersCount} ACTIVE
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Audio Chime Alert Toggle */}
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

            {/* Display Options Dropdown */}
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
                        handleClearCompletedTickets();
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Clear Delivered KOTs
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Kitchen Outlet Select & + Phone Order CTA */}
        <div className="grid grid-cols-2 gap-2 w-full">
          <div>
            <MoliaanSelect
              value={selectedOutlet}
              onChange={setSelectedOutlet}
              options={[
                { value: 'ALL', label: 'All Kitchens' },
                { value: 'MAIN', label: 'Main Kitchen' },
                { value: 'BAKERY', label: 'Bakery & Dessert' },
                { value: 'BAR', label: 'Bar Drinks' }
              ]}
              size="sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowPhoneOrderModal(true)}
            className="h-8.5 px-2 bg-blue-50 border border-blue-200 text-blue-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Phone Order</span>
          </button>
        </div>

        {/* Row 3: Instant Search Input */}
        <div className="relative flex items-center w-full h-8.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 focus-within:bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
          <input
            type="text"
            value={kotSearch}
            onChange={(e) => setKotSearch(e.target.value)}
            placeholder="Search KOT #, Table, Guest, Dish..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none font-medium"
          />
          {kotSearch && (
            <button
              type="button"
              onClick={() => setKotSearch('')}
              className="text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Row 4: Mobile Segmented Pipeline Switcher (4 Contained Tabs, 0 X-overflow) */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold text-center">
          <button
            type="button"
            onClick={() => setMobileKdsTab('NEW')}
            className={`py-1.5 px-1 rounded-lg transition-all cursor-pointer flex flex-col items-center justify-center ${
              mobileKdsTab === 'NEW'
                ? 'bg-white text-rose-700 shadow-xs border border-rose-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-[11px] leading-tight">Incoming</span>
            <span className="text-[10px] font-mono font-bold opacity-80">({laneTickets.newOrders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileKdsTab('COOKING')}
            className={`py-1.5 px-1 rounded-lg transition-all cursor-pointer flex flex-col items-center justify-center ${
              mobileKdsTab === 'COOKING'
                ? 'bg-white text-amber-700 shadow-xs border border-amber-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-[11px] leading-tight">Cooking</span>
            <span className="text-[10px] font-mono font-bold opacity-80">
              ({laneTickets.preparing.length + laneTickets.partialReady.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileKdsTab('READY')}
            className={`py-1.5 px-1 rounded-lg transition-all cursor-pointer flex flex-col items-center justify-center ${
              mobileKdsTab === 'READY'
                ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-[11px] leading-tight">Ready</span>
            <span className="text-[10px] font-mono font-bold opacity-80">({laneTickets.ready.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileKdsTab('ALL')}
            className={`py-1.5 px-1 rounded-lg transition-all cursor-pointer flex flex-col items-center justify-center ${
              mobileKdsTab === 'ALL'
                ? 'bg-white text-blue-700 shadow-xs border border-blue-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-[11px] leading-tight">All Orders</span>
            <span className="text-[10px] font-mono font-bold opacity-80">({filteredTickets.length})</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
       * DESKTOP HERO SECTION HEADER (>= 1024px)
       * ========================================================================= */}
      <div className="hidden lg:flex bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs items-center justify-between gap-3 shrink-0 select-none">
        {/* Left: Module Title & Live Pipeline Status */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5"/>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">Kitchen Orders (KOT)</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                {activeOrdersCount} ACTIVE KITCHEN PIPELINE
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Live kitchen dispatch, prep timers, and delivery tracking
            </p>
          </div>
        </div>

        {/* Center: Outlet Filter (MoliaanSelect) */}
        <div className="w-40 shrink-0">
          <MoliaanSelect
            value={selectedOutlet}
            onChange={setSelectedOutlet}
            options={[
              { value: 'ALL', label: 'All Kitchens' },
              { value: 'MAIN', label: 'Main Kitchen' },
              { value: 'BAKERY', label: 'Bakery & Dessert' },
              { value: 'BAR', label: 'Bar Drinks' }
            ]}
            size="sm"
          />
        </div>

        {/* Right: Search and Action Buttons Strip */}
        <div className="flex items-center gap-2 select-none shrink-0">
          {/* Unified Search Input */}
          <div className="relative flex items-center w-64 h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:bg-white focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
            <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2"/>
            <input
              ref={searchInputRef}
              type="text"
              value={kotSearch}
              onChange={(e) => setKotSearch(e.target.value)}
              placeholder="Search KOT, Table, Item..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none font-medium"
            />
            {kotSearch ? (
              <button
                type="button"
                onClick={() => {
                  setKotSearch('');
                  searchInputRef.current?.focus();
                }}
                className="shrink-0 ml-1 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5"/>
              </button>
            ) : (
              <kbd className="shrink-0 ml-1.5 px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white text-slate-500 border border-slate-200 rounded shadow-2xs">
                F3
              </kbd>
            )}
          </div>

          {/* Alerts Button */}
          <button
            type="button"
            onClick={() => {
              setIsSoundEnabled(!isSoundEnabled);
              notify?.(`Sound alerts ${!isSoundEnabled ? 'enabled 🔔' : 'muted 🔕'}`, 'info');
            }}
            className={`h-9 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              isSoundEnabled
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-2xs hover:bg-emerald-100'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'
            }`}
          >
            {isSoundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600"/> : <VolumeX className="w-4 h-4 text-slate-400"/>}
            <span>{isSoundEnabled ? 'Alerts ON' : 'Muted'}</span>
          </button>

          {/* Display Options Dropdown */}
          <div className="relative" ref={headerMoreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className="h-9 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Display Options</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400"/>
            </button>

            {isMoreOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsMoreOpen(false)}/>
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 text-xs animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      setShowPhoneOrderModal(true);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-blue-700 cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-blue-600"/> Take Phone Order (Delivery)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      setShowShiftSummaryModal(true);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-slate-700 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-600"/> Shift KOT Summary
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
                    <Maximize2 className="w-3.5 h-3.5 text-purple-600"/> Kitchen Fullscreen Mode (F11)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreOpen(false);
                      handleClearCompletedTickets();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2 font-medium text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500"/> Clear Delivered KOTs
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
       * DESKTOP WORKSTATION (>= 1024px): 4 KANBAN LANES + INSPECTION DRAWER
       * ========================================================================= */}
      <div className="hidden lg:flex flex-1 overflow-hidden gap-3 min-h-0">
        {/* Kanban Main Columns Container */}
        <main className="flex-1 h-full min-h-0 overflow-hidden flex flex-col min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 h-full min-h-0 overflow-hidden">
            {/* -------------------------------------------------------------------
             * COLUMN 1: NEW ORDERS
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-2.5 border flex flex-col h-full min-h-0 overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 0 ? 'ring-2 ring-rose-500/60 border-rose-300 bg-rose-50/15' : 'bg-slate-100/70 border-slate-200/80'
              }`}
            >
              {/* Executive Column Header Card */}
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs flex items-center justify-between mb-2 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-xs flex-shrink-0" />
                  <span className="font-bold text-xs text-slate-900 tracking-tight">New Orders</span>
                </div>
                <span className="bg-rose-50 text-rose-700 font-bold border border-rose-200/80 text-[11px] px-2 py-0.5 rounded-full">
                  {laneTickets.newOrders.length} Incoming
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                {laneTickets.newOrders.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No orders in this queue
                  </div>
                ) : (
                  laneTickets.newOrders.map((ticket, cardIdx) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);

                    return (
                      <div
                        key={ticket.id}
                        data-nav-group="kot-card"
                        data-col={0}
                        data-row={cardIdx}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(0);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-sm bg-blue-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu (Non-overlapping) */}
                        <div className="flex items-start justify-between gap-1.5 pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                            <span className="font-mono font-bold text-sm text-rose-600 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 shrink-0 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                                On Hold
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              title={ticket.destination || ticket.orderType}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 max-w-[105px] truncate shrink-0 ${
                                ticket.orderType === 'Room Service'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : ticket.orderType === 'Takeaway'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {ticket.orderType === 'Delivery' && <Bike className="w-2.5 h-2.5 shrink-0 text-amber-600" />}
                              <span className="truncate">{ticket.destination || ticket.orderType}</span>
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition-colors"
                                title="Contextual Options"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {openCardMenuId === ticket.id && (
                                <div
                                  ref={cardMenuRef}
                                  className="absolute right-0 top-7 z-30 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 animate-in fade-in zoom-in-95 text-xs text-slate-700"
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowReprintModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Reprint Ticket</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleToggleHold(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                                    <span>{ticket.onHold ? 'Resume Order' : 'Hold Order'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleAddChefNote(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                                    <span>Add Chef Note</span>
                                  </button>
                                  <div className="h-px bg-slate-100 my-1" />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowCancelModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel KOT</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Linked Order No + Steward/Table */}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span className="font-mono font-semibold text-slate-700">{ticket.orderNo}</span>
                          <span className="truncate">{ticket.steward}</span>
                        </div>

                        {/* Home Delivery Rider & Address Strip */}
                        {ticket.orderType === 'Delivery' && (
                          <div className="mt-1.5 p-1.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between text-amber-900 font-bold">
                              <span className="flex items-center gap-1 truncate">
                                <Bike className="w-3 h-3 text-amber-600 shrink-0" />
                                <span className="truncate">{ticket.riderName ? `Rider: ${ticket.riderName}` : 'Rider: Unassigned'}</span>
                              </span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                                ticket.riderStatus === 'Out for Delivery'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                  : ticket.riderName
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}>
                                {ticket.riderStatus || (ticket.riderName ? 'Assigned' : 'Need Rider')}
                              </span>
                            </div>
                            {ticket.deliveryAddress && (
                              <p className="text-[10px] text-slate-600 truncate flex items-center gap-1 font-medium">
                                <span className="text-amber-600 shrink-0">📍</span>
                                <span className="truncate">{ticket.deliveryAddress}</span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* Dish List with Bold Quantities & Food Type Badges */}
                        <div className="space-y-1.5 my-2">
                          {ticket.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="flex items-center justify-between gap-1.5 py-0.5"
                              title={`${item.name} (${item.qty}x ${item.portion})`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <span
                                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                    item.isVeg ? 'bg-emerald-500 ring-2 ring-emerald-100' : 'bg-rose-500 ring-2 ring-rose-100'
                                  }`}
                                />
                                <span className="font-mono font-bold text-xs bg-slate-100 text-slate-900 px-1 py-0.5 rounded flex-shrink-0 leading-none">
                                  {item.qty}x
                                </span>
                                <span className="text-xs font-semibold text-slate-800 truncate">
                                  {item.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-medium text-slate-500 bg-slate-100/90 px-1.5 py-0.5 rounded flex-shrink-0">
                                {item.portion}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Professional Progression Action Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartPreparing(ticket.id);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                              <Play className="w-3 h-3 fill-white text-white" />
                            </div>
                            <span className="tracking-tight font-medium">Start Cooking</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-700/80 text-indigo-100 font-bold border border-indigo-400/30">
                            Enter
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * COLUMN 2: IN PREPARATION
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-2.5 border flex flex-col h-full min-h-0 overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 1 ? 'ring-2 ring-amber-500/60 border-amber-300 bg-amber-50/15' : 'bg-slate-100/70 border-slate-200/80'
              }`}
            >
              {/* Executive Column Header Card */}
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs flex items-center justify-between mb-2 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-xs flex-shrink-0" />
                  <span className="font-bold text-xs text-slate-900 tracking-tight">Preparing</span>
                </div>
                <span className="bg-amber-50 text-amber-700 font-bold border border-amber-200/80 text-[11px] px-2 py-0.5 rounded-full">
                  {laneTickets.preparing.length} Active
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                {laneTickets.preparing.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No orders in this queue
                  </div>
                ) : (
                  laneTickets.preparing.map((ticket, cardIdx) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);

                    return (
                      <div
                        key={ticket.id}
                        data-nav-group="kot-card"
                        data-col={1}
                        data-row={cardIdx}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(1);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-sm bg-blue-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu (Non-overlapping) */}
                        <div className="flex items-start justify-between gap-1.5 pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                            <span className="font-mono font-bold text-sm text-amber-600 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 shrink-0 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                                On Hold
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              title={ticket.destination || ticket.orderType}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 max-w-[105px] truncate shrink-0 ${
                                ticket.orderType === 'Room Service'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : ticket.orderType === 'Takeaway'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {ticket.orderType === 'Delivery' && <Bike className="w-2.5 h-2.5 shrink-0 text-amber-600" />}
                              <span className="truncate">{ticket.destination || ticket.orderType}</span>
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition-colors"
                                title="Contextual Options"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {openCardMenuId === ticket.id && (
                                <div
                                  ref={cardMenuRef}
                                  className="absolute right-0 top-7 z-30 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 animate-in fade-in zoom-in-95 text-xs text-slate-700"
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowReprintModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Reprint Ticket</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleMarkPartialReady(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer text-blue-600 font-medium"
                                  >
                                    <UtensilsCrossed className="w-3.5 h-3.5" />
                                    <span>Partial Ready</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleToggleHold(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                                    <span>{ticket.onHold ? 'Resume Order' : 'Hold Order'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleAddChefNote(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                                    <span>Add Chef Note</span>
                                  </button>
                                  <div className="h-px bg-slate-100 my-1" />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowCancelModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel KOT</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Linked Order No + Steward/Table */}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span className="font-mono font-semibold text-slate-700">{ticket.orderNo}</span>
                          <span className="truncate">{ticket.steward}</span>
                        </div>

                        {/* Home Delivery Rider & Address Strip */}
                        {ticket.orderType === 'Delivery' && (
                          <div className="mt-1.5 p-1.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between text-amber-900 font-bold">
                              <span className="flex items-center gap-1 truncate">
                                <Bike className="w-3 h-3 text-amber-600 shrink-0" />
                                <span className="truncate">{ticket.riderName ? `Rider: ${ticket.riderName}` : 'Rider: Unassigned'}</span>
                              </span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                                ticket.riderStatus === 'Out for Delivery'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                  : ticket.riderName
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}>
                                {ticket.riderStatus || (ticket.riderName ? 'Assigned' : 'Need Rider')}
                              </span>
                            </div>
                            {ticket.deliveryAddress && (
                              <p className="text-[10px] text-slate-600 truncate flex items-center gap-1 font-medium">
                                <span className="text-amber-600 shrink-0">📍</span>
                                <span className="truncate">{ticket.deliveryAddress}</span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* Dish List with Bold Quantities & Food Type Badges */}
                        <div className="space-y-1.5 my-2">
                          {ticket.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="flex items-center justify-between gap-1.5 py-0.5"
                              title={`${item.name} (${item.qty}x ${item.portion})`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <span
                                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                    item.isVeg ? 'bg-emerald-500 ring-2 ring-emerald-100' : 'bg-rose-500 ring-2 ring-rose-100'
                                  }`}
                                />
                                <span className="font-mono font-bold text-xs bg-slate-100 text-slate-900 px-1 py-0.5 rounded flex-shrink-0 leading-none">
                                  {item.qty}x
                                </span>
                                <span className="text-xs font-semibold text-slate-800 truncate">
                                  {item.name}
                                </span>
                              </div>
                              <span className="text-[10px] font-medium text-slate-500 bg-slate-100/90 px-1.5 py-0.5 rounded flex-shrink-0">
                                {item.portion}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Professional Progression Action Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkReady(ticket.id);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </div>
                            <span className="tracking-tight font-medium">Mark Ready</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-700/80 text-emerald-100 font-bold border border-emerald-400/30">
                            Enter
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * COLUMN 3: PARTIAL / ASSEMBLY
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-2.5 border flex flex-col h-full min-h-0 overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 2 ? 'ring-2 ring-sky-500/60 border-sky-300 bg-sky-50/15' : 'bg-slate-100/70 border-slate-200/80'
              }`}
            >
              {/* Executive Column Header Card */}
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs flex items-center justify-between mb-2 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shadow-xs flex-shrink-0" />
                  <span className="font-bold text-xs text-slate-900 tracking-tight">Partial Ready</span>
                </div>
                <span className="bg-sky-50 text-sky-700 font-bold border border-sky-200/80 text-[11px] px-2 py-0.5 rounded-full">
                  {laneTickets.partialReady.length} In-Progress
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                {laneTickets.partialReady.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No orders in this queue
                  </div>
                ) : (
                  laneTickets.partialReady.map((ticket, cardIdx) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);

                    return (
                      <div
                        key={ticket.id}
                        data-nav-group="kot-card"
                        data-col={2}
                        data-row={cardIdx}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(2);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-sm bg-blue-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu (Non-overlapping) */}
                        <div className="flex items-start justify-between gap-1.5 pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                            <span className="font-mono font-bold text-sm text-blue-600 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 shrink-0 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                                On Hold
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              title={ticket.destination || ticket.orderType}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 max-w-[105px] truncate shrink-0 ${
                                ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {ticket.orderType === 'Delivery' && <Bike className="w-2.5 h-2.5 shrink-0 text-amber-600" />}
                              <span className="truncate">{ticket.destination || ticket.orderType}</span>
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition-colors"
                                title="Contextual Options"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {openCardMenuId === ticket.id && (
                                <div
                                  ref={cardMenuRef}
                                  className="absolute right-0 top-7 z-30 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 animate-in fade-in zoom-in-95 text-xs text-slate-700"
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowReprintModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Reprint Ticket</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleToggleHold(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                                    <span>{ticket.onHold ? 'Resume Order' : 'Hold Order'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleAddChefNote(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                                    <span>Add Chef Note</span>
                                  </button>
                                  <div className="h-px bg-slate-100 my-1" />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowCancelModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel KOT</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Linked Order No + Steward/Table */}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span className="font-mono font-semibold text-slate-700">{ticket.orderNo}</span>
                          <span className="truncate">{ticket.steward}</span>
                        </div>

                        {/* Home Delivery Rider & Address Strip */}
                        {ticket.orderType === 'Delivery' && (
                          <div className="mt-1.5 p-1.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between text-amber-900 font-bold">
                              <span className="flex items-center gap-1 truncate">
                                <Bike className="w-3 h-3 text-amber-600 shrink-0" />
                                <span className="truncate">{ticket.riderName ? `Rider: ${ticket.riderName}` : 'Rider: Unassigned'}</span>
                              </span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                                ticket.riderStatus === 'Out for Delivery'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                  : ticket.riderName
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}>
                                {ticket.riderStatus || (ticket.riderName ? 'Assigned' : 'Need Rider')}
                              </span>
                            </div>
                            {ticket.deliveryAddress && (
                              <p className="text-[10px] text-slate-600 truncate flex items-center gap-1 font-medium">
                                <span className="text-amber-600 shrink-0">📍</span>
                                <span className="truncate">{ticket.deliveryAddress}</span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* Interactive Item Checklist */}
                        <div className="space-y-1.5 my-2">
                          {ticket.items.map((item) => (
                            <div
                              key={item.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleItemDone(ticket.id, item.id);
                              }}
                              className={`p-1.5 rounded-lg border flex items-center justify-between gap-1.5 cursor-pointer transition-all ${
                                item.done
                                  ? 'bg-emerald-50/50 border-emerald-200/80 text-emerald-900'
                                  : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                {item.done ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                ) : (
                                  <Circle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                )}
                                <span
                                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                    item.isVeg ? 'bg-emerald-500 ring-2 ring-emerald-100' : 'bg-rose-500 ring-2 ring-rose-100'
                                  }`}
                                />
                                <span
                                  className={`text-xs font-semibold leading-tight truncate ${
                                    item.done ? 'line-through text-slate-400 font-normal' : ''
                                  }`}
                                >
                                  {item.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] font-bold text-slate-700 bg-slate-100 px-1 py-0.5 rounded flex-shrink-0">
                                {item.qty}x
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Professional Progression Action Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkReady(ticket.id);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </div>
                            <span className="tracking-tight font-medium">Complete KOT</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-700/80 text-emerald-100 font-bold border border-emerald-400/30">
                            Enter
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * COLUMN 4: READY FOR SERVICE / DISPATCH
             * ------------------------------------------------------------------- */}
            <div
              className={`rounded-2xl p-2.5 border flex flex-col h-full min-h-0 overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 3 ? 'ring-2 ring-emerald-500/60 border-emerald-300 bg-emerald-50/15' : 'bg-slate-100/70 border-slate-200/80'
              }`}
            >
              {/* Executive Column Header Card */}
              <div className="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs flex items-center justify-between mb-2 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs flex-shrink-0" />
                  <span className="font-bold text-xs text-slate-900 tracking-tight">Ready for Pickup</span>
                </div>
                <span className="bg-emerald-50 text-emerald-700 font-bold border border-emerald-200/80 text-[11px] px-2 py-0.5 rounded-full">
                  {laneTickets.ready.length} Ready
                </span>
              </div>

              {/* Scrollable Column Cards Container */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                {laneTickets.ready.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-xl border border-dashed border-slate-200 my-4 font-medium">
                    No orders in this queue
                  </div>
                ) : (
                  laneTickets.ready.map((ticket, cardIdx) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt);
                    const isDelivery = ticket.orderType === 'Delivery';

                    return (
                      <div
                        key={ticket.id}
                        data-nav-group="kot-card"
                        data-col={3}
                        data-row={cardIdx}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(3);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-sm bg-blue-50/10'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu (Non-overlapping) */}
                        <div className="flex items-start justify-between gap-1.5 pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                            <span className="font-mono font-bold text-sm text-emerald-700 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 shrink-0 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                            {ticket.onHold && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                                On Hold
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              title={ticket.destination || ticket.orderType}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 max-w-[105px] truncate shrink-0 ${
                                ticket.orderType === 'Room Service'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {ticket.orderType === 'Delivery' && <Bike className="w-2.5 h-2.5 shrink-0 text-amber-600" />}
                              <span className="truncate">{ticket.destination || ticket.orderType}</span>
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 transition-colors"
                                title="Contextual Options"
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>

                              {openCardMenuId === ticket.id && (
                                <div
                                  ref={cardMenuRef}
                                  className="absolute right-0 top-7 z-30 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 animate-in fade-in zoom-in-95 text-xs text-slate-700"
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowReprintModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Reprint Ticket</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleToggleHold(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                                    <span>{ticket.onHold ? 'Resume Order' : 'Hold Order'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleAddChefNote(ticket.id);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                                    <span>Add Chef Note</span>
                                  </button>
                                  <div className="h-px bg-slate-100 my-1" />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      setSelectedKotId(ticket.id);
                                      setShowCancelModal(true);
                                    }}
                                    className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Cancel KOT</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Linked Order No + Steward/Table */}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span className="font-mono font-semibold text-slate-700">{ticket.orderNo}</span>
                          <span className="truncate">{ticket.steward}</span>
                        </div>

                        {/* Home Delivery Rider & Address Strip */}
                        {ticket.orderType === 'Delivery' && (
                          <div className="mt-1.5 p-1.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between text-amber-900 font-bold">
                              <span className="flex items-center gap-1 truncate">
                                <Bike className="w-3 h-3 text-amber-600 shrink-0" />
                                <span className="truncate">{ticket.riderName ? `Rider: ${ticket.riderName}` : 'Rider: Unassigned'}</span>
                              </span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                                ticket.riderStatus === 'Out for Delivery'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                  : ticket.riderName
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}>
                                {ticket.riderStatus || (ticket.riderName ? 'Assigned' : 'Need Rider')}
                              </span>
                            </div>
                            {ticket.deliveryAddress && (
                              <p className="text-[10px] text-slate-600 truncate flex items-center gap-1 font-medium">
                                <span className="text-amber-600 shrink-0">📍</span>
                                <span className="truncate">{ticket.deliveryAddress}</span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* All items completed list */}
                        <div className="space-y-1.5 my-2">
                          {ticket.items.map((item) => (
                            <div
                              key={item.id}
                              className="bg-emerald-50/40 border border-emerald-100 p-1.5 rounded-lg flex items-center justify-between gap-1.5"
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                <span
                                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                    item.isVeg ? 'bg-emerald-500 ring-2 ring-emerald-100' : 'bg-rose-500 ring-2 ring-rose-100'
                                  }`}
                                />
                                <span className="text-xs font-semibold text-slate-800 leading-tight truncate">
                                  {item.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] font-bold text-slate-700 bg-slate-100 px-1 py-0.5 rounded flex-shrink-0">
                                {item.qty}x
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Professional Progression Action Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSendToService(ticket.id, isDelivery);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                              {isDelivery ? (
                                <Bike className="w-3.5 h-3.5 text-white" />
                              ) : (
                                <Bell className="w-3.5 h-3.5 text-white" />
                              )}
                            </div>
                            <span className="tracking-tight font-medium">
                              {isDelivery ? 'Dispatch Rider' : 'Dispatch & Serve'}
                            </span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-700/80 text-blue-100 font-bold border border-blue-400/30">
                            Enter
                          </kbd>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </main>

        {/* =======================================================================
         * TASK 3: STREAMLINED RIGHT-SIDE INSPECTION DRAWER (~25% Width)
         * Full support for Home Delivery orders, customer phone, rider dispatch
         * ======================================================================= */}
        <aside
          className={`w-80 xl:w-96 flex-shrink-0 bg-white rounded-xl border flex flex-col h-full min-h-0 overflow-hidden shadow-xs transition-all ${
            activeLaneIdx === 4 ? 'ring-2 ring-blue-600 border-blue-600' : 'border-slate-200'
          }`}
        >
          {inspectorTicket ? (
            <>
              {/* Header Strip: KOT No + Timer + Status Badge */}
              <div className="p-3.5 border-b border-slate-100 bg-slate-50/70 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-lg text-slate-900 tracking-tight">
                      {inspectorTicket.id}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-md font-mono font-semibold flex items-center gap-1 ${getElapsedDisplay(inspectorTicket.createdAt).badgeClass}`}>
                      <Clock className="w-3 h-3" />
                      {getElapsedDisplay(inspectorTicket.createdAt).text}
                    </span>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      inspectorTicket.status === 'New'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : inspectorTicket.status === 'Preparing'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : inspectorTicket.status === 'Partial Ready'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {inspectorTicket.status}
                  </span>
                </div>

                {/* Sub-tabs: Order Details | Item Status | Notes */}
                <div className="flex items-center gap-1 mt-3 bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setInspectorTab('details')}
                    className={`flex-1 text-xs py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      inspectorTab === 'details'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    Order Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('items')}
                    className={`flex-1 text-xs py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      inspectorTab === 'items'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    Item Checklist
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('notes')}
                    className={`flex-1 text-xs py-1 rounded-md font-semibold transition-all cursor-pointer ${
                      inspectorTab === 'notes'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    Notes
                  </button>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5">
                {/* 6-Box Metadata Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Order No</p>
                      <p className="text-xs font-mono font-bold text-slate-800 truncate">
                        {inspectorTicket.orderNo}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                      <DoorOpen className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Room / Table</p>
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {inspectorTicket.roomNo || inspectorTicket.table || 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                      {inspectorTicket.orderType === 'Room Service' ? (
                        <Hotel className="w-3.5 h-3.5" />
                      ) : inspectorTicket.orderType === 'Delivery' ? (
                        <Bike className="w-3.5 h-3.5" />
                      ) : (
                        <UtensilsCrossed className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Order Type</p>
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {inspectorTicket.orderType}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Guest Name</p>
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {inspectorTicket.guestName}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Fired At</p>
                      <p className="text-xs font-medium text-slate-800 truncate">
                        {inspectorTicket.orderTime}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
                      <Hourglass className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Expected</p>
                      <p className="text-xs font-medium text-slate-800 truncate">
                        {inspectorTicket.expectedTime}
                      </p>
                    </div>
                  </div>
                </div>

                {/* SPECIAL: HOME DELIVERY & RIDER DISPATCH SECTION */}
                {inspectorTicket.orderType === 'Delivery' && (
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                        <Bike className="w-4 h-4 text-amber-600" />
                        <span>Home Delivery Dispatch</span>
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        inspectorTicket.riderStatus === 'Out for Delivery'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : inspectorTicket.riderName
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {inspectorTicket.riderStatus || (inspectorTicket.riderName ? 'Assigned' : 'Unassigned Rider')}
                      </span>
                    </div>

                    {/* Customer Phone & Address Card */}
                    <div className="bg-white rounded-lg p-2.5 border border-amber-200/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {inspectorTicket.guestName}
                        </span>
                        {inspectorTicket.customerPhone && (
                          <a
                            href={`tel:${inspectorTicket.customerPhone}`}
                            className="text-blue-600 hover:text-blue-800 font-mono font-bold text-[11px] flex items-center gap-1"
                            title="Call Customer"
                          >
                            <PhoneCall className="w-3 h-3" />
                            {inspectorTicket.customerPhone}
                          </a>
                        )}
                      </div>
                      {inspectorTicket.deliveryAddress && (
                        <p className="text-[11px] text-slate-600 flex items-start gap-1.5 leading-snug">
                          <span className="text-amber-600 mt-0.5">📍</span>
                          <span>{inspectorTicket.deliveryAddress}</span>
                        </p>
                      )}
                      {inspectorTicket.deliveryNotes && (
                        <p className="text-[10px] text-amber-800 italic bg-amber-50/60 p-1 rounded border border-amber-100">
                          Note: {inspectorTicket.deliveryNotes}
                        </p>
                      )}
                    </div>

                    {/* Assign Delivery Rider (MoliaanSelect) */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700 block">
                        Assign Delivery Rider
                      </label>
                      <MoliaanSelect
                        value={inspectorTicket.riderName || ''}
                        onChange={(val) => {
                          const selected = AVAILABLE_RIDERS.find(r => r.value === val);
                          handleAssignRider(inspectorTicket.id, val, selected?.phone);
                        }}
                        options={[
                          { value: '', label: 'Unassigned (Select Rider)' },
                          ...AVAILABLE_RIDERS
                        ]}
                        size="sm"
                      />
                    </div>

                    {/* Rider Quick Status Actions */}
                    {inspectorTicket.riderName && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleUpdateRiderStatus(inspectorTicket.id, 'Out for Delivery')}
                          className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                            inspectorTicket.riderStatus === 'Out for Delivery'
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Bike className="w-3 h-3" />
                          <span>Out for Delivery</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateRiderStatus(inspectorTicket.id, 'Delivered')}
                          className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                            inspectorTicket.riderStatus === 'Delivered'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Delivered</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Items Checklist with Individual Click-to-Check */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-800">
                      Dish Items ({inspectorTicket.items.length})
                    </span>
                    <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 pr-1">
                      <span>Portion</span>
                      <span>Qty</span>
                      <span>Status</span>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {inspectorTicket.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleToggleItemDone(inspectorTicket.id, item.id)}
                        className="py-2 flex items-center justify-between gap-2 hover:bg-slate-50 rounded-lg px-1.5 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {item.done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 flex-shrink-0" />
                          )}
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-7 h-7 rounded object-cover flex-shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0">
                            <p
                              className={`text-xs font-semibold text-slate-900 leading-tight truncate ${
                                item.done ? 'line-through text-slate-400 font-normal' : ''
                              }`}
                            >
                              {item.name}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                              <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              <span>{item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span className="text-xs text-slate-600 font-medium">
                            {item.portion}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
                            {item.qty}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.status === 'Ready' || item.done
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : item.status === 'Preparing'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {item.done ? 'Ready' : item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Special Instructions Box */}
                <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-slate-700 text-xs italic">
                  <div className="font-bold not-italic text-slate-800 flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-amber-600" />
                      <span>Special Instructions (For Kitchen):</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddChefNote(inspectorTicket.id)}
                      className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 not-italic cursor-pointer"
                    >
                      Edit Note
                    </button>
                  </div>
                  <p>{inspectorTicket.instructions || 'No special modifications specified.'}</p>
                </div>
              </div>

              {/* Pinned Bottom Inspector Action Area */}
              <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 flex-shrink-0">
                {/* Primary Action Button (Progression based on stage) */}
                {inspectorTicket.status === 'New' && (
                  <button
                    type="button"
                    onClick={() => handleStartPreparing(inspectorTicket.id)}
                    className="group w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold flex items-center justify-between shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Play className="w-3.5 h-3.5 fill-white text-white" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold tracking-tight">Start Cooking Order</span>
                    </div>
                    <kbd className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-700/80 text-white font-bold border border-indigo-400/30">
                      Enter
                    </kbd>
                  </button>
                )}

                {(inspectorTicket.status === 'Preparing' || inspectorTicket.status === 'Partial Ready') && (
                  <button
                    type="button"
                    onClick={() => handleMarkReady(inspectorTicket.id)}
                    className="group w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold flex items-center justify-between shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold tracking-tight">Mark All Items Ready</span>
                    </div>
                    <kbd className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-700/80 text-white font-bold border border-emerald-400/30">
                      Enter
                    </kbd>
                  </button>
                )}

                {inspectorTicket.status === 'Ready' && (
                  <button
                    type="button"
                    onClick={() => handleSendToService(inspectorTicket.id, inspectorTicket.orderType === 'Delivery')}
                    className="group w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold flex items-center justify-between shadow-xs transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {inspectorTicket.orderType === 'Delivery' ? (
                          <Bike className="w-4 h-4 text-white" />
                        ) : (
                          <Bell className="w-3.5 h-3.5 text-white" />
                        )}
                      </div>
                      <span className="text-xs sm:text-sm font-bold tracking-tight">
                        {inspectorTicket.orderType === 'Delivery' ? 'Dispatch Rider 🛵' : 'Dispatch & Serve'}
                      </span>
                    </div>
                    <kbd className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-700/80 text-white font-bold border border-blue-400/30">
                      Enter
                    </kbd>
                  </button>
                )}

                {/* Secondary Actions: Print Ticket (F5) + Contextual More Actions Dropdown */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReprintModal(true)}
                    className="flex-1 border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-between gap-1.5 cursor-pointer transition-colors shadow-2xs"
                  >
                    <span className="flex items-center gap-1.5">
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      <span>Print Ticket</span>
                    </span>
                    <kbd className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200 font-bold">
                      F5
                    </kbd>
                  </button>

                  <div className="relative flex-1" ref={drawerMoreRef}>
                    <button
                      type="button"
                      onClick={() => setIsDrawerMoreOpen(prev => !prev)}
                      className="w-full border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-between gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      <span>More Actions</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    {isDrawerMoreOpen && (
                      <div className="absolute right-0 bottom-10 z-30 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 animate-in fade-in zoom-in-95 text-xs text-slate-700">
                        {inspectorTicket.status === 'Preparing' && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsDrawerMoreOpen(false);
                              handleMarkPartialReady(inspectorTicket.id);
                            }}
                            className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer text-blue-600 font-semibold"
                          >
                            <UtensilsCrossed className="w-3.5 h-3.5" />
                            <span>Partial Ready</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setIsDrawerMoreOpen(false);
                            notify?.(`Thermal KOT #${inspectorTicket.id} reprinted to Station Printer!`, 'success');
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-slate-500" />
                          <span>Reprint KOT</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCallWaiter(inspectorTicket.id)}
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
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
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5 text-purple-500" />
                          <span>{inspectorTicket.onHold ? 'Resume Order' : 'Hold Order'}</span>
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
                          <span>Cancel KOT (Destructive)</span>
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
       * Stacks vertically with zero horizontal scroll & direct action buttons
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col space-y-3 w-full max-w-full overflow-x-hidden p-3">
        {mobileDisplayTickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
            <ChefHat className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-semibold">No orders in this queue</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Switch pipeline tabs or clear filters</p>
          </div>
        ) : (
          mobileDisplayTickets.map((ticket) => {
            const isSelected = ticket.id === selectedKotId;
            const elapsed = getElapsedDisplay(ticket.createdAt);
            const isDelivery = ticket.orderType === 'Delivery';

            return (
              <div
                key={ticket.id}
                onClick={() => {
                  setSelectedKotId(ticket.id);
                  setShowMobileDrawer(true);
                }}
                className={`bg-white rounded-2xl border p-3.5 shadow-2xs space-y-2.5 transition-all cursor-pointer ${
                  isSelected ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Header Row: ID, Elapsed Time, Type badge, Context menu */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span className="font-mono font-bold text-sm text-slate-900">
                      {ticket.id}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 ${elapsed.badgeClass}`}>
                      <Clock className="w-2.5 h-2.5" />
                      {elapsed.text}
                    </span>
                    {ticket.onHold && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Hold
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        ticket.orderType === 'Room Service'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : ticket.orderType === 'Takeaway'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : ticket.orderType === 'Delivery'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {ticket.orderType === 'Delivery' && <Bike className="w-2.5 h-2.5 shrink-0 text-amber-600" />}
                      <span>{ticket.destination || ticket.orderType}</span>
                    </span>

                    {/* Context menu button */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                        }}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {openCardMenuId === ticket.id && (
                        <div
                          ref={cardMenuRef}
                          className="absolute right-0 top-7 z-30 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 text-xs text-slate-700 animate-in fade-in zoom-in-95"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              setSelectedKotId(ticket.id);
                              setShowReprintModal(true);
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5 text-slate-500" />
                            <span>Reprint Ticket</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              handleToggleHold(ticket.id);
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                            <span>{ticket.onHold ? 'Resume Order' : 'Hold Order'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              handleAddChefNote(ticket.id);
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-500" />
                            <span>Add Chef Note</span>
                          </button>
                          <div className="h-px bg-slate-100 my-1" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              setSelectedKotId(ticket.id);
                              setShowCancelModal(true);
                            }}
                            className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            <span>Cancel KOT</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sub-meta: Linked Order, Table, Guest, Steward */}
                <div className="grid grid-cols-2 gap-1 text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <span className="text-slate-400 font-medium">Order:</span>
                    <span className="font-mono font-bold">{ticket.orderNo}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700 truncate">
                    <span className="text-slate-400 font-medium">Guest:</span>
                    <span className="font-semibold truncate">{ticket.guestName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <span className="text-slate-400 font-medium">Dest:</span>
                    <span className="font-semibold">{ticket.destination || ticket.table}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700 truncate">
                    <span className="text-slate-400 font-medium">By:</span>
                    <span className="truncate">{ticket.steward}</span>
                  </div>
                </div>

                {/* Home Delivery Strip (if delivery) */}
                {isDelivery && (
                  <div className="p-2 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-amber-900 text-[11px]">
                        <Bike className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Rider: {ticket.riderName || 'Unassigned'}</span>
                      </div>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                        ticket.riderStatus === 'Out for Delivery'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : ticket.riderName
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {ticket.riderStatus || (ticket.riderName ? 'Assigned' : 'Need Rider')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-0.5 text-[11px]">
                      {ticket.deliveryAddress && (
                        <p className="text-slate-600 truncate flex items-center gap-1 max-w-[70%]">
                          <span className="text-amber-600 shrink-0">📍</span>
                          <span className="truncate">{ticket.deliveryAddress}</span>
                        </p>
                      )}
                      {ticket.customerPhone && (
                        <a
                          href={`tel:${ticket.customerPhone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-blue-600 hover:text-blue-800 font-mono font-bold flex items-center gap-1 shrink-0 ml-1"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>Call</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Dish Items Checklist */}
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
                          : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100/50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        <span
                          className={`text-xs font-semibold leading-tight truncate ${
                            item.done ? 'line-through text-slate-400 font-normal' : ''
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-slate-500 font-medium">{item.portion}</span>
                        <span className="font-mono text-xs font-bold text-slate-800 bg-white border border-slate-200 px-1.5 py-0.2 rounded">
                          {item.qty}x
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Buttons Row */}
                <div className="pt-1 flex items-center gap-2">
                  {ticket.status === 'New' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartPreparing(ticket.id);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white text-white" />
                      <span>Start Cooking</span>
                    </button>
                  )}

                  {(ticket.status === 'Preparing' || ticket.status === 'Partial Ready') && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkReady(ticket.id);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Mark Ready</span>
                    </button>
                  )}

                  {ticket.status === 'Ready' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSendToService(ticket.id, isDelivery);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      {isDelivery ? <Bike className="w-4 h-4" /> : <Bell className="w-3.5 h-3.5" />}
                      <span>{isDelivery ? 'Dispatch Rider' : 'Dispatch & Serve'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedKotId(ticket.id);
                      setShowMobileDrawer(true);
                    }}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* =========================================================================
       * MOBILE SLIDE-UP 92VH INSPECTOR BOTTOM SHEET (< 1024px)
       * ========================================================================= */}
      {showMobileDrawer && inspectorTicket && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-150">
          <div
            className="fixed inset-0"
            onClick={() => setShowMobileDrawer(false)}
          />
          <div className="relative z-10 w-full max-h-[92vh] flex flex-col bg-white rounded-t-3xl shadow-2xl border-t border-slate-200 overflow-hidden animate-in slide-in-from-bottom duration-200">
            {/* Top Drag Handle Indicator */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header: KOT ID, Status, Timer, Close */}
            <div className="px-4 pb-3 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-lg text-slate-900">
                  {inspectorTicket.id}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-md font-mono font-semibold flex items-center gap-1 ${getElapsedDisplay(inspectorTicket.createdAt).badgeClass}`}>
                  <Clock className="w-3 h-3" />
                  {getElapsedDisplay(inspectorTicket.createdAt).text}
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    inspectorTicket.status === 'New'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : inspectorTicket.status === 'Preparing'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : inspectorTicket.status === 'Partial Ready'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {inspectorTicket.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileDrawer(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-tabs: Details | Checklist | Notes */}
            <div className="px-4 py-2 border-b border-slate-100 shrink-0">
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setInspectorTab('details')}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    inspectorTab === 'details' ? 'bg-blue-600 text-white shadow-2xs font-bold' : 'text-slate-600'
                  }`}
                >
                  Order Details
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('items')}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    inspectorTab === 'items' ? 'bg-blue-600 text-white shadow-2xs font-bold' : 'text-slate-600'
                  }`}
                >
                  Checklist ({inspectorTicket.items.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('notes')}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    inspectorTab === 'notes' ? 'bg-blue-600 text-white shadow-2xs font-bold' : 'text-slate-600'
                  }`}
                >
                  Notes
                </button>
              </div>
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {inspectorTab === 'details' && (
                <>
                  {/* 6-box metadata grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                        <UtensilsCrossed className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Order No</p>
                        <p className="text-xs font-mono font-bold text-slate-800 truncate">{inspectorTicket.orderNo}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                        <DoorOpen className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Table / Dest</p>
                        <p className="text-xs font-bold text-slate-800 truncate">{inspectorTicket.roomNo || inspectorTicket.table || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        {inspectorTicket.orderType === 'Delivery' ? <Bike className="w-3.5 h-3.5" /> : <Hotel className="w-3.5 h-3.5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Type</p>
                        <p className="text-xs font-bold text-slate-800 truncate">{inspectorTicket.orderType}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Guest</p>
                        <p className="text-xs font-bold text-slate-800 truncate">{inspectorTicket.guestName}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                        <Calendar className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Fired</p>
                        <p className="text-xs font-medium text-slate-800 truncate">{inspectorTicket.orderTime}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                        <Hourglass className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Expected</p>
                        <p className="text-xs font-medium text-slate-800 truncate">{inspectorTicket.expectedTime}</p>
                      </div>
                    </div>
                  </div>

                  {/* Delivery section if Home Delivery */}
                  {inspectorTicket.orderType === 'Delivery' && (
                    <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                          <Bike className="w-4 h-4 text-amber-600" />
                          <span>Delivery Dispatch</span>
                        </span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          inspectorTicket.riderStatus === 'Out for Delivery'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : inspectorTicket.riderName
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-rose-100 text-rose-800 border border-rose-200'
                        }`}>
                          {inspectorTicket.riderStatus || (inspectorTicket.riderName ? 'Assigned' : 'Need Rider')}
                        </span>
                      </div>

                      <div className="bg-white rounded-xl p-2.5 border border-amber-200/80 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">{inspectorTicket.guestName}</span>
                          {inspectorTicket.customerPhone && (
                            <a
                              href={`tel:${inspectorTicket.customerPhone}`}
                              className="text-blue-600 hover:text-blue-800 font-mono font-bold text-xs flex items-center gap-1"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{inspectorTicket.customerPhone}</span>
                            </a>
                          )}
                        </div>
                        {inspectorTicket.deliveryAddress && (
                          <p className="text-[11px] text-slate-600 flex items-start gap-1">
                            <span className="text-amber-600 shrink-0">📍</span>
                            <span>{inspectorTicket.deliveryAddress}</span>
                          </p>
                        )}
                        {inspectorTicket.deliveryNotes && (
                          <p className="text-[10px] text-amber-800 italic bg-amber-50/60 p-1.5 rounded border border-amber-100">
                            Note: {inspectorTicket.deliveryNotes}
                          </p>
                        )}
                      </div>

                      {/* Rider Select */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 block">Assign Rider</label>
                        <MoliaanSelect
                          value={inspectorTicket.riderName || ''}
                          onChange={(val) => {
                            const selected = AVAILABLE_RIDERS.find(r => r.value === val);
                            handleAssignRider(inspectorTicket.id, val, selected?.phone);
                          }}
                          options={[
                            { value: '', label: 'Unassigned (Select Rider)' },
                            ...AVAILABLE_RIDERS
                          ]}
                          size="sm"
                        />
                      </div>

                      {/* Rider Status actions */}
                      {inspectorTicket.riderName && (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateRiderStatus(inspectorTicket.id, 'Out for Delivery')}
                            className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                              inspectorTicket.riderStatus === 'Out for Delivery'
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <Bike className="w-3.5 h-3.5" />
                            <span>Out for Delivery</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateRiderStatus(inspectorTicket.id, 'Delivered')}
                            className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                              inspectorTicket.riderStatus === 'Delivered'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Delivered</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {inspectorTab === 'items' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200 text-xs font-bold text-slate-700">
                    <span>Dishes ({inspectorTicket.items.length})</span>
                    <span>Tap to Toggle Done</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {inspectorTicket.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleToggleItemDone(inspectorTicket.id, item.id)}
                        className="py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 rounded-xl px-2 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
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
                          <div className="min-w-0">
                            <p className={`text-xs font-bold text-slate-900 leading-tight truncate ${item.done ? 'line-through text-slate-400 font-normal' : ''}`}>
                              {item.name}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                              <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              <span>{item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-slate-600 font-medium">{item.portion}</span>
                          <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                            {item.qty}x
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inspectorTab === 'notes' && (
                <div className="space-y-3">
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-slate-700 text-xs">
                    <div className="font-bold text-slate-800 flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-amber-600" />
                        <span>Special Instructions</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddChefNote(inspectorTicket.id)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        Edit Note
                      </button>
                    </div>
                    <p className="italic text-slate-600">{inspectorTicket.instructions || 'No special instructions provided.'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Pinned Bottom Action Sheet Actions */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 shrink-0 pb-6">
              {/* Primary Progression CTA */}
              {inspectorTicket.status === 'New' && (
                <button
                  type="button"
                  onClick={() => {
                    handleStartPreparing(inspectorTicket.id);
                    setShowMobileDrawer(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white text-white" />
                  <span>Start Cooking Order</span>
                </button>
              )}

              {(inspectorTicket.status === 'Preparing' || inspectorTicket.status === 'Partial Ready') && (
                <button
                  type="button"
                  onClick={() => {
                    handleMarkReady(inspectorTicket.id);
                    setShowMobileDrawer(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Mark All Items Ready</span>
                </button>
              )}

              {inspectorTicket.status === 'Ready' && (
                <button
                  type="button"
                  onClick={() => {
                    handleSendToService(inspectorTicket.id, inspectorTicket.orderType === 'Delivery');
                    setShowMobileDrawer(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  {inspectorTicket.orderType === 'Delivery' ? <Bike className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                  <span>{inspectorTicket.orderType === 'Delivery' ? 'Dispatch Rider 🛵' : 'Dispatch & Serve'}</span>
                </button>
              )}

              {/* Secondary Actions 2x2 Grid */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowReprintModal(true)}
                  className="py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Ticket</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCallWaiter(inspectorTicket.id)}
                  className="py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Bell className="w-3.5 h-3.5 text-amber-500" />
                  <span>Call Waiter</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleHold(inspectorTicket.id)}
                  className="py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <PauseCircle className="w-3.5 h-3.5 text-purple-500" />
                  <span>{inspectorTicket.onHold ? 'Resume' : 'Hold'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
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
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Thermal Docket Print</h3>
                  <p className="text-xs text-slate-500">Physical KOT kitchen slip</p>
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

            {/* Thermal Docket Receipt Preview */}
            <div className="bg-[#fffef0] border border-dashed border-slate-300 p-4 font-mono text-xs text-slate-800 space-y-2 rounded shadow-inner">
              <div className="text-center pb-2 border-b border-dashed border-slate-300">
                <p className="font-bold text-sm tracking-wider">MOLIAAN FINE-DINE</p>
                <p className="text-[10px] text-slate-500">KITCHEN ORDER TICKET (KOT)</p>
              </div>

              <div className="flex justify-between text-[11px]">
                <span>TICKET: <b className="text-slate-900">{inspectorTicket.id}</b></span>
                <span>{inspectorTicket.orderTime}</span>
              </div>

              <div className="flex justify-between text-[11px] pb-1 border-b border-dashed border-slate-300">
                <span>ORDER: <b>{inspectorTicket.orderNo}</b></span>
                <span>DEST: <b>{inspectorTicket.destination}</b></span>
              </div>

              {inspectorTicket.orderType === 'Delivery' && (
                <div className="text-[11px] py-1 border-b border-dashed border-slate-300">
                  <p>GUEST: <b>{inspectorTicket.guestName}</b> ({inspectorTicket.customerPhone})</p>
                  <p className="truncate">ADDR: {inspectorTicket.deliveryAddress}</p>
                  <p>RIDER: <b>{inspectorTicket.riderName || 'Unassigned'}</b></p>
                </div>
              )}

              <div className="space-y-1.5 py-1">
                {inspectorTicket.items.map((it, i) => (
                  <div key={i} className="text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold">{it.qty}x {it.name}</span>
                      <span className="text-[10px] text-slate-600">[{it.portion}]</span>
                    </div>
                  </div>
                ))}
              </div>

              {inspectorTicket.instructions && (
                <div className="pt-2 border-t border-dashed border-slate-300 text-[11px] text-slate-600 italic">
                  * {inspectorTicket.instructions}
                </div>
              )}

              <div className="pt-2 border-t border-dashed border-slate-300 text-center text-[10px] text-slate-500">
                OUTLET: {inspectorTicket.outlet} • STATION: {inspectorTicket.station}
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
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Docket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: CANCEL KOT CONFIRMATION (Delete / Backspace)
       * ========================================================================= */}
      {showCancelModal && inspectorTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Cancel Kitchen Ticket</h3>
                <p className="text-xs text-slate-500">
                  Are you sure you want to cancel {inspectorTicket.id}?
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
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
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
                className="w-full h-24 p-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-slate-800"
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
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex-1 cursor-pointer shadow-xs"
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
                <b className="text-blue-700">{metrics.all} Tickets</b>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>NEW ORDERS:</span>
                <b className="text-rose-600">{metrics.newCount}</b>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>PREPARING:</span>
                <b className="text-amber-600">{metrics.preparingCount}</b>
              </div>
              <div className="flex justify-between text-[11px] pb-2 border-b border-dashed border-slate-300">
                <span>READY FOR PICKUP:</span>
                <b className="text-emerald-600">{metrics.readyCount + metrics.partialCount}</b>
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
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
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
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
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
                    className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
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
                    className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-slate-800"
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
                  className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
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
                    className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-slate-800"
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
                  className="w-full h-8.5 px-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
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
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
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
