import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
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
  RotateCcw,
  PhoneCall,
  CheckCheck,
  RefreshCw,
  PauseCircle,
  HelpCircle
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
 * INITIAL 8 PRODUCTION KOT TICKETS
 * Standardized Outlets: 'Main Kitchen' | 'Banquet Pantry' | 'Beverage Bar'
 * ========================================================================= */
const INITIAL_KOT_TICKETS = [
  // Lane 1: New Orders (2 Incoming)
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
    id: 'KOT-00233',
    orderNo: 'ORD-00123',
    orderType: 'Takeaway',
    table: 'Parcel #03',
    destination: 'Takeaway #03',
    orderTime: '04:18 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 19 * 60 * 1000, // 19 mins (Amber 15-30m)
    status: 'New',
    station: 'Tandoor & Breads',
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
    station: 'Bakery & Pantry',
    outlet: 'Banquet Pantry',
    guestName: 'Karan Johar',
    steward: 'Cashier Manoj',
    onHold: false,
    items: [
      { id: 'item-12', name: 'French Fries', portion: 'Large', qty: 2, isVeg: true, image: DISH_IMAGES.fries, status: 'Preparing', done: false },
      { id: 'item-13', name: 'Masala Dosa', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.dosa, status: 'Preparing', done: false }
    ],
    instructions: 'Extra peri-peri seasoning and ketchup sachets.'
  },

  // Lane 3: Partial Ready (1 In-Progress)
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
    steward: 'Rider Sonu',
    onHold: false,
    items: [
      { id: 'item-14', name: 'Mix Veg', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.mixveg, status: 'Ready', done: true },
      { id: 'item-15', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'Ready', done: true },
      { id: 'item-16', name: 'Butter Naan', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.naan, status: 'Preparing', done: false },
      { id: 'item-17', name: 'French Fries', portion: 'Standard', qty: 1, isVeg: true, image: DISH_IMAGES.fries, status: 'New', done: false }
    ],
    instructions: 'Hot foil packaging. Include mint chutney bottles.'
  },

  // Lane 4: Ready for Pickup (2 Ready)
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
    station: 'Bar & Mocktails',
    outlet: 'Beverage Bar',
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
    station: 'Tandoor & Breads',
    outlet: 'Main Kitchen',
    guestName: 'Ananya Deshmukh',
    steward: 'Rider Deepak',
    onHold: false,
    items: [
      { id: 'item-21', name: 'Kadai Paneer', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.paneer, status: 'Ready', done: true },
      { id: 'item-22', name: 'Tandoori Roti', portion: 'Regular', qty: 6, isVeg: true, image: DISH_IMAGES.roti, status: 'Ready', done: true }
    ],
    instructions: 'Contactless delivery at gate guard.'
  }
];

export const KitchenKOTModule = () => {
  const { notify } = useHotelContext();

  // Core State
  const [tickets, setTickets] = useState(INITIAL_KOT_TICKETS);
  const [selectedKotId, setSelectedKotId] = useState('KOT-00234');
  const [outletFilter, setOutletFilter] = useState('All Outlets');
  const [metricFilter, setMetricFilter] = useState('All'); // 'All' | 'New' | 'In Kitchen' | 'Ready'
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [inspectorTab, setInspectorTab] = useState('details'); // 'details' | 'items' | 'notes'
  const [isKitchenDisplayMode, setIsKitchenDisplayMode] = useState(false);

  // Dropdown Popovers
  const [isHeaderMoreOpen, setIsHeaderMoreOpen] = useState(false);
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
        setIsHeaderMoreOpen(false);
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

  // Derived Metrics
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
      if (outletFilter !== 'All Outlets' && ticket.outlet !== outletFilter) {
        return false;
      }
      // Status Filter
      if (metricFilter === 'New' && ticket.status !== 'New') return false;
      if (metricFilter === 'In Kitchen' && ticket.status !== 'Preparing') return false;
      if (metricFilter === 'Ready' && ticket.status !== 'Ready' && ticket.status !== 'Partial Ready') return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = ticket.id.toLowerCase().includes(q);
        const matchOrder = ticket.orderNo.toLowerCase().includes(q);
        const matchTable = (ticket.table || '').toLowerCase().includes(q);
        const matchGuest = (ticket.guestName || '').toLowerCase().includes(q);
        const matchDest = (ticket.destination || '').toLowerCase().includes(q);
        const matchItem = ticket.items.some(i => i.name.toLowerCase().includes(q));
        if (!matchId && !matchOrder && !matchTable && !matchGuest && !matchDest && !matchItem) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, outletFilter, metricFilter, searchQuery]);

  // Group tickets into 4 Kanban swimlanes
  const laneTickets = useMemo(() => {
    return {
      newOrders: filteredTickets.filter(t => t.status === 'New'),
      preparing: filteredTickets.filter(t => t.status === 'Preparing'),
      partialReady: filteredTickets.filter(t => t.status === 'Partial Ready'),
      ready: filteredTickets.filter(t => t.status === 'Ready')
    };
  }, [filteredTickets]);

  // Currently focused Inspector ticket
  const inspectorTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedKotId) || tickets[0] || null;
  }, [tickets, selectedKotId]);

  // Handlers for Stage Progressions
  const handleStartPreparing = useCallback((kotId) => {
    if (soundEnabled) playKitchenChime();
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
  }, [soundEnabled, notify]);

  const handleMarkPartialReady = useCallback((kotId) => {
    if (soundEnabled) playKitchenChime();
    setTickets(prev =>
      prev.map(t => (t.id === kotId ? { ...t, status: 'Partial Ready' } : t))
    );
    notify?.(`KOT #${kotId} marked as Partial Ready`, 'info');
  }, [soundEnabled, notify]);

  const handleMarkReady = useCallback((kotId) => {
    if (soundEnabled) playReadyChime();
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
  }, [soundEnabled, notify]);

  const handleSendToService = useCallback((kotId, isDelivery) => {
    if (soundEnabled) playReadyChime();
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
  }, [soundEnabled, tickets, selectedKotId, notify]);

  const handleToggleItemDone = useCallback((kotId, itemId) => {
    if (soundEnabled) playKitchenChime();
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
  }, [soundEnabled]);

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
      notify?.('No completed ready tickets to clear.', 'info');
      return;
    }
    setTickets(prev => prev.filter(t => t.status !== 'Ready'));
    notify?.(`Cleared ${readyTickets.length} completed tickets from bay 🧹`, 'success');
    setIsHeaderMoreOpen(false);
  }, [tickets, notify]);

  const handleCallWaiter = useCallback((kotId) => {
    if (soundEnabled) playReadyChime();
    notify?.(`🔔 Table Steward notified for KOT #${kotId}! Bell alert dispatched.`, 'info');
    setIsDrawerMoreOpen(false);
  }, [soundEnabled, notify]);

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
    setIsHeaderMoreOpen(false);
  }, [notify]);

  /* =========================================================================
   * 100% MOUSE-FREE KEYBOARD NAVIGATION ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape: Close active overlays / menus
      if (e.key === 'Escape') {
        if (showReprintModal || showCancelModal || showChefNoteModal || showShiftSummaryModal) {
          e.preventDefault();
          setShowReprintModal(false);
          setShowCancelModal(false);
          setShowChefNoteModal(false);
          setShowShiftSummaryModal(false);
          return;
        }
        if (openCardMenuId) {
          e.preventDefault();
          setOpenCardMenuId(null);
          return;
        }
        if (isHeaderMoreOpen || isDrawerMoreOpen) {
          e.preventDefault();
          setIsHeaderMoreOpen(false);
          setIsDrawerMoreOpen(false);
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          return;
        }
      }

      if (showReprintModal || showCancelModal || showChefNoteModal || showShiftSummaryModal) return;

      // Hotkey Alt+A: All Orders
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setMetricFilter('All');
        notify?.('Filter: All Orders [Alt+A]', 'info');
        return;
      }

      // Hotkey Alt+N: New Orders
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        setMetricFilter('New');
        setActiveLaneIdx(0);
        if (laneTickets.newOrders.length > 0) {
          setSelectedKotId(laneTickets.newOrders[0].id);
        }
        notify?.('Filter: New Orders [Alt+N]', 'info');
        return;
      }

      // Hotkey Alt+P: In Kitchen
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        setMetricFilter('In Kitchen');
        setActiveLaneIdx(1);
        if (laneTickets.preparing.length > 0) {
          setSelectedKotId(laneTickets.preparing[0].id);
        }
        notify?.('Filter: In Kitchen [Alt+P]', 'info');
        return;
      }

      // Hotkey Alt+R: Ready for Pickup
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        setMetricFilter('Ready');
        setActiveLaneIdx(3);
        if (laneTickets.ready.length > 0) {
          setSelectedKotId(laneTickets.ready[0].id);
        }
        notify?.('Filter: Ready for Pickup [Alt+R]', 'info');
        return;
      }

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
        setSoundEnabled(prev => {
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

      // Ignore arrow & Enter traversal if user is actively in text inputs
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
    openCardMenuId,
    isHeaderMoreOpen,
    isDrawerMoreOpen,
    searchQuery,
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
      className={`-m-5 h-[calc(100vh-4rem)] flex flex-col overflow-hidden bg-[#f8fafc] text-slate-800 select-none antialiased ${
        isKitchenDisplayMode ? 'ring-8 ring-slate-900' : ''
      }`}
    >
      {/* =========================================================================
       * TASK 1: CLEAN HERO SECTION & TOP ACTION STRIP (Height: 52px)
       * ========================================================================= */}
      <header className="h-[52px] bg-white border-b border-slate-200/90 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
        {/* Left Zone: Module Icon + Title + Subtitle + Outlet Selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
              <ChefHat className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base text-slate-900 tracking-tight leading-none">
                  Kitchen Orders (KOT)
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>{metrics.all} Active</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-none truncate hidden sm:block">
                Live kitchen pipeline and order status
              </p>
            </div>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden md:block" />

          {/* Outlet Selector Dropdown (STRICT MoliaanSelect) */}
          <div className="hidden md:block">
            <MoliaanSelect
              value={outletFilter}
              onChange={(val) => setOutletFilter(val)}
              options={[
                'All Outlets',
                'Main Kitchen',
                'Banquet Pantry',
                'Beverage Bar'
              ]}
              size="sm"
              className="w-38 font-medium"
            />
          </div>
        </div>

        {/* Center Zone: Unified Segmented Control Bar */}
        <div className="hidden lg:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 shadow-inner flex-shrink-0 gap-1">
          <button
            type="button"
            onClick={() => setMetricFilter('All')}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              metricFilter === 'All'
                ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-medium'
            }`}
          >
            <span>All Orders ({metrics.all})</span>
            <kbd className="text-[9px] bg-slate-200/70 px-1 py-0.2 rounded font-mono text-slate-500">Alt+A</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setMetricFilter('New');
              setActiveLaneIdx(0);
              if (laneTickets.newOrders.length > 0) setSelectedKotId(laneTickets.newOrders[0].id);
            }}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              metricFilter === 'New'
                ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-medium'
            }`}
          >
            <span>New Orders ({metrics.newCount})</span>
            <kbd className="text-[9px] bg-slate-200/70 px-1 py-0.2 rounded font-mono text-slate-500">Alt+N</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setMetricFilter('In Kitchen');
              setActiveLaneIdx(1);
              if (laneTickets.preparing.length > 0) setSelectedKotId(laneTickets.preparing[0].id);
            }}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              metricFilter === 'In Kitchen'
                ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-medium'
            }`}
          >
            <span>In Kitchen ({metrics.preparingCount})</span>
            <kbd className="text-[9px] bg-slate-200/70 px-1 py-0.2 rounded font-mono text-slate-500">Alt+P</kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setMetricFilter('Ready');
              setActiveLaneIdx(3);
              if (laneTickets.ready.length > 0) setSelectedKotId(laneTickets.ready[0].id);
            }}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              metricFilter === 'Ready'
                ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 font-medium'
            }`}
          >
            <span>Ready for Pickup ({metrics.readyCount + metrics.partialCount})</span>
            <kbd className="text-[9px] bg-slate-200/70 px-1 py-0.2 rounded font-mono text-slate-500">Alt+R</kbd>
          </button>
        </div>

        {/* Right Zone: Search Bar + Audio Alert Toggle + Single More Actions Dropdown */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Search Box */}
          <div className="relative w-40 sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search KOT, Table, Item... F3"
              className="w-full bg-slate-50 hover:bg-white text-xs pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                title="Clear Search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Soft Audio Alert Toggle Button */}
          <button
            type="button"
            onClick={() => {
              setSoundEnabled(prev => !prev);
              notify?.(`Sound alerts ${!soundEnabled ? 'enabled 🔔' : 'muted 🔕'}`, 'info');
            }}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs ${
              soundEnabled
                ? 'bg-blue-50/80 border-blue-200 text-blue-700 hover:bg-blue-100/60'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
            title="Toggle Sound Alerts (F8)"
          >
            {soundEnabled ? (
              <>
                <Bell className="w-3.5 h-3.5 text-blue-600" />
                <span>Sound Alerts: ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Sound Alerts: OFF</span>
              </>
            )}
          </button>

          {/* Single More Actions ⌵ Dropdown */}
          <div className="relative" ref={headerMoreRef}>
            <button
              type="button"
              onClick={() => setIsHeaderMoreOpen(prev => !prev)}
              className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
            >
              <span>More Actions</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {isHeaderMoreOpen && (
              <div className="absolute right-0 top-9 z-30 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 animate-in fade-in zoom-in-95 text-xs text-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setIsHeaderMoreOpen(false);
                    setShowShiftSummaryModal(true);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-blue-600" />
                  <span>🖨️ Summary KOT Print</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearCompletedTickets}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>🧹 Clear Finished Orders</span>
                </button>

                <div className="h-px bg-slate-100 my-1" />

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer font-medium"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-purple-600" />
                  <span>⚡ Fullscreen Kitchen View (F11)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================================
       * TASK 2 & 3: 4 KANBAN COLUMNS WITH 1:1 HEIGHT ALIGNMENT + RIGHT DRAWER
       * ========================================================================= */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3 min-h-0">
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
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono font-bold text-sm text-rose-600 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 ${
                                ticket.orderType === 'Room Service'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : ticket.orderType === 'Takeaway'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {ticket.destination}
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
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
                          <span>{ticket.steward}</span>
                        </div>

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
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono font-bold text-sm text-amber-600 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 ${
                                ticket.orderType === 'Room Service'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : ticket.orderType === 'Takeaway'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {ticket.destination}
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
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
                          <span>{ticket.steward}</span>
                        </div>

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
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono font-bold text-sm text-blue-600 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 ${
                                ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {ticket.destination}
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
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
             * COLUMN 4: READY FOR SERVICE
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
                        {/* Row 1: KOT Number + Timer Badge + Order Type Tag + Contextual Menu */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono font-bold text-sm text-emerald-700 tracking-tight">
                              {ticket.id}
                            </span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold flex items-center gap-1 ${elapsed.badgeClass}`}>
                              <Clock className="w-2.5 h-2.5" />
                              {elapsed.text}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 ${
                                ticket.orderType === 'Room Service'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : ticket.orderType === 'Delivery'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {ticket.destination}
                            </span>

                            {/* Contextual More Options Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenCardMenuId(openCardMenuId === ticket.id ? null : ticket.id);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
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
                              <Bell className="w-3.5 h-3.5 text-white" />
                            </div>
                            <span className="tracking-tight font-medium">Dispatch & Serve</span>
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
                        <Bell className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold tracking-tight">Dispatch & Serve</span>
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
                className="text-slate-400 hover:text-slate-600 p-1"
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
                className="text-slate-400 hover:text-slate-600 p-1"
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
                className="text-slate-400 hover:text-slate-600 p-1"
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
                  <span>Banquet Pantry:</span>
                  <b>{tickets.filter(t => t.outlet === 'Banquet Pantry').length}</b>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span>Beverage Bar:</span>
                  <b>{tickets.filter(t => t.outlet === 'Beverage Bar').length}</b>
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
    </div>
  );
};

export default KitchenKOTModule;
