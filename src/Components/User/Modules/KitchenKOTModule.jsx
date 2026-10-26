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
  Info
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

const playEnterpriseAlert = () => {
  playKitchenChime();
};

/* =========================================================================
 * INITIAL 8 PRODUCTION KOT TICKETS (1:1 Layout Reference Design)
 * ========================================================================= */
const INITIAL_KOT_TICKETS = [
  // Lane 1: New Orders (2)
  {
    id: 'KOT-00235',
    orderNo: 'ORD-00124',
    orderType: 'Dine-in',
    table: 'T2',
    destination: 'Dine-in | T2',
    orderTime: '04:25 PM',
    expectedTime: '04:45 PM',
    createdAt: Date.now() - 12 * 60 * 1000,
    elapsedMinutes: 12,
    status: 'New',
    station: 'Main Hot Kitchen',
    outlet: 'Main Restaurant',
    guestName: 'Dr. Sunita Rao',
    steward: 'Capt. Ramesh',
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
    destination: 'Takeaway',
    orderTime: '04:18 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 19 * 60 * 1000,
    elapsedMinutes: 19,
    status: 'New',
    station: 'Tandoor & Breads',
    outlet: 'Main Restaurant',
    guestName: 'Rahul Mehra',
    steward: 'Cashier Vikas',
    items: [
      { id: 'item-3', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.roti, status: 'New', done: false },
      { id: 'item-4', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'New', done: false },
      { id: 'item-5', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'New', done: false }
    ],
    instructions: 'Pack foil tightly for travel. Extra green salad.'
  },

  // Lane 2: Preparing (3) - Contains default inspector target KOT-00234
  {
    id: 'KOT-00234',
    orderNo: 'ORD-00122',
    orderType: 'Room Service',
    roomNo: '101',
    table: 'Room 101',
    destination: 'Room Service | Room 101',
    orderTime: '18 Sep 2026 04:20 PM',
    expectedTime: '04:35 PM',
    createdAt: Date.now() - 15 * 60 * 1000,
    elapsedMinutes: 15,
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'In-Room Dining',
    guestName: 'Amit Verma',
    steward: 'Capt. Suresh',
    items: [
      { id: 'item-6', name: 'Kadai Paneer', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.paneer, status: 'Preparing', done: false },
      { id: 'item-7', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'Ready', done: true },
      { id: 'item-8', name: 'Tandoori Roti', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.roti, status: 'New', done: false },
      { id: 'item-9', name: 'Masala Dosa', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dosa, status: 'Preparing', done: false }
    ],
    instructions: 'Special Instructions (For Kitchen): Less spicy. No onion. Extra chutney.'
  },
  {
    id: 'KOT-00230',
    orderNo: 'ORD-00121',
    orderType: 'Dine-in',
    table: 'T4',
    destination: 'Dine-in | T4',
    orderTime: '04:15 PM',
    expectedTime: '04:30 PM',
    createdAt: Date.now() - 20 * 60 * 1000,
    elapsedMinutes: 20,
    status: 'Preparing',
    station: 'Main Hot Kitchen',
    outlet: 'Main Restaurant',
    guestName: 'Vikramaditya Roy',
    steward: 'Capt. Rahul Sharma',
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
    table: 'Parcel #8821',
    destination: 'Takeaway #8821',
    orderTime: '04:12 PM',
    expectedTime: '04:28 PM',
    createdAt: Date.now() - 23 * 60 * 1000,
    elapsedMinutes: 23,
    status: 'Preparing',
    station: 'Bakery & Pantry',
    outlet: 'Express Bakery',
    guestName: 'Karan Johar',
    steward: 'Cashier Manoj',
    items: [
      { id: 'item-12', name: 'French Fries', portion: 'Large', qty: 2, isVeg: true, image: DISH_IMAGES.fries, status: 'Preparing', done: false },
      { id: 'item-13', name: 'Masala Dosa', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.dosa, status: 'Preparing', done: false }
    ],
    instructions: 'Extra peri-peri seasoning and ketchup sachets.'
  },

  // Lane 3: Partial Ready (1)
  {
    id: 'KOT-00232',
    orderNo: 'ORD-00117',
    orderType: 'Delivery',
    table: 'Delivery',
    destination: 'Delivery (Civil Lines)',
    orderTime: '04:05 PM',
    expectedTime: '04:30 PM',
    createdAt: Date.now() - 30 * 60 * 1000,
    elapsedMinutes: 30,
    status: 'Partial Ready',
    station: 'Main Hot Kitchen',
    outlet: 'Cloud Kitchen',
    guestName: 'Pooja Sharma',
    steward: 'Rider Sonu',
    items: [
      { id: 'item-14', name: 'Mix Veg', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.mixveg, status: 'Ready', done: true },
      { id: 'item-15', name: 'Dal Tadka', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.dal, status: 'Ready', done: true },
      { id: 'item-16', name: 'Butter Naan', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.naan, status: 'Preparing', done: false },
      { id: 'item-17', name: 'French Fries', portion: 'Standard', qty: 1, isVeg: true, image: DISH_IMAGES.fries, status: 'New', done: false }
    ],
    instructions: 'Hot foil packaging. Include mint chutney bottles.'
  },

  // Lane 4: Ready (2)
  {
    id: 'KOT-00231',
    orderNo: 'ORD-00116',
    orderType: 'Dine-in',
    table: 'T5',
    destination: 'Dine-in | T5',
    orderTime: '03:45 PM',
    expectedTime: '04:10 PM',
    createdAt: Date.now() - 45 * 60 * 1000,
    elapsedMinutes: 45,
    status: 'Ready',
    station: 'Main Hot Kitchen',
    outlet: 'Rooftop Lounge',
    guestName: 'Rajesh Singhania',
    steward: 'Capt. Vikram Singh',
    items: [
      { id: 'item-18', name: 'Paneer Butter Masala', portion: 'Full', qty: 2, isVeg: true, image: DISH_IMAGES.paneer, status: 'Ready', done: true },
      { id: 'item-19', name: 'Butter Naan', portion: 'Regular', qty: 4, isVeg: true, image: DISH_IMAGES.naan, status: 'Ready', done: true },
      { id: 'item-20', name: 'Jeera Rice', portion: 'Half', qty: 1, isVeg: true, image: DISH_IMAGES.rice, status: 'Ready', done: true }
    ],
    instructions: 'Table setup ready on Terrace. Extra napkins.'
  },
  {
    id: 'KOT-00228',
    orderNo: 'ORD-00119',
    orderType: 'Delivery',
    table: 'Delivery',
    destination: 'Delivery (Mall Road #44)',
    orderTime: '03:25 PM',
    expectedTime: '03:55 PM',
    createdAt: Date.now() - 70 * 60 * 1000,
    elapsedMinutes: 70,
    status: 'Ready',
    station: 'Tandoor & Breads',
    outlet: 'Cloud Kitchen',
    guestName: 'Ananya Deshmukh',
    steward: 'Rider Deepak',
    items: [
      { id: 'item-21', name: 'Kadai Paneer', portion: 'Full', qty: 1, isVeg: true, image: DISH_IMAGES.paneer, status: 'Ready', done: true },
      { id: 'item-22', name: 'Tandoori Roti', portion: 'Regular', qty: 6, isVeg: true, image: DISH_IMAGES.roti, status: 'Ready', done: true }
    ],
    instructions: 'Contactless delivery at gate guard.'
  }
];

export const KitchenKOTModule = () => {
  const { notify } = useHotelContext();

  // Primary State
  const [tickets, setTickets] = useState(INITIAL_KOT_TICKETS);
  const [selectedKotId, setSelectedKotId] = useState('KOT-00234');
  const [outletFilter, setOutletFilter] = useState('All Outlets');
  const [metricFilter, setMetricFilter] = useState('All'); // 'All' | 'New' | 'Preparing' | 'Partial Ready' | 'Ready'
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [inspectorTab, setInspectorTab] = useState('details'); // 'details' | 'items' | 'notes'
  const [isKitchenDisplayMode, setIsKitchenDisplayMode] = useState(false);

  // Modals & Popovers
  const [showReprintModal, setShowReprintModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Guest Cancelled Order');
  const [openCardMenuId, setOpenCardMenuId] = useState(null);

  // Keyboard Navigation Index
  const [activeLaneIdx, setActiveLaneIdx] = useState(1); // 0: New, 1: Prep, 2: Partial, 3: Ready, 4: Inspector
  const searchInputRef = useRef(null);
  const cardElementRefs = useRef({});

  // Live Timer Tick for elapsed times
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 10000);
    return () => clearInterval(interval);
  }, []);

  // Compute live elapsed minute string
  const getElapsedDisplay = useCallback((createdAt, fallbackMinutes = 15) => {
    const diffMin = Math.max(0, Math.floor((currentTime - (createdAt || currentTime)) / 60000));
    const mins = diffMin > 0 ? diffMin : fallbackMinutes;
    const isDelayed = mins >= 35;
    return {
      text: `${mins} min`,
      mins,
      isDelayed,
      badgeClass: isDelayed
        ? 'bg-rose-50 text-rose-700 border border-rose-200 font-bold'
        : mins >= 20
        ? 'bg-amber-50 text-amber-700 border border-amber-200 font-semibold'
        : 'bg-slate-100 text-slate-700 font-semibold'
    };
  }, [currentTime]);

  // Derived Metrics (Counts)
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
      // Metric Filter
      if (metricFilter !== 'All' && ticket.status !== metricFilter) {
        return false;
      }
      // Search Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = ticket.id.toLowerCase().includes(q);
        const matchOrder = ticket.orderNo.toLowerCase().includes(q);
        const matchTable = (ticket.table || '').toLowerCase().includes(q);
        const matchGuest = (ticket.guestName || '').toLowerCase().includes(q);
        const matchItem = ticket.items.some(i => i.name.toLowerCase().includes(q));
        if (!matchId && !matchOrder && !matchTable && !matchGuest && !matchItem) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, outletFilter, metricFilter, searchQuery]);

  // Separate tickets into Kanban swimlanes
  const laneTickets = useMemo(() => {
    return {
      newOrders: filteredTickets.filter(t => t.status === 'New'),
      preparing: filteredTickets.filter(t => t.status === 'Preparing'),
      partialReady: filteredTickets.filter(t => t.status === 'Partial Ready'),
      ready: filteredTickets.filter(t => t.status === 'Ready')
    };
  }, [filteredTickets]);

  // Active Inspector Ticket
  const inspectorTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedKotId) || tickets[0] || null;
  }, [tickets, selectedKotId]);

  // Handlers for Ticket Stage Progression
  const handleStartPreparing = useCallback((kotId) => {
    if (soundEnabled) playEnterpriseAlert();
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
    notify?.(`KOT #${kotId} started cooking in kitchen`, 'info');
  }, [soundEnabled, notify]);

  const handleMarkPartialReady = useCallback((kotId) => {
    if (soundEnabled) playEnterpriseAlert();
    setTickets(prev =>
      prev.map(t => (t.id === kotId ? { ...t, status: 'Partial Ready' } : t))
    );
    notify?.(`KOT #${kotId} marked as Partial Ready`, 'info');
  }, [soundEnabled, notify]);

  const handleMarkReady = useCallback((kotId) => {
    if (soundEnabled) playEnterpriseAlert();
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

  const handleMarkPreparing = useCallback((kotId) => {
    if (soundEnabled) playEnterpriseAlert();
    setTickets(prev =>
      prev.map(t => (t.id === kotId ? { ...t, status: 'Preparing' } : t))
    );
    notify?.(`KOT #${kotId} moved back to Preparing`, 'info');
  }, [soundEnabled, notify]);

  const handleSendToService = useCallback((kotId, isDelivery) => {
    if (soundEnabled) playEnterpriseAlert();
    const target = tickets.find(t => t.id === kotId);
    setTickets(prev => prev.filter(t => t.id !== kotId));
    notify?.(
      isDelivery
        ? `Order #${target?.orderNo || kotId} dispatched for Home Delivery! 🛵`
        : `KOT #${kotId} served to table! Notified steward. 🔔`,
      'success'
    );
    // Auto-select another ticket if current was selected
    if (selectedKotId === kotId) {
      const remaining = tickets.filter(t => t.id !== kotId);
      if (remaining.length > 0) {
        setSelectedKotId(remaining[0].id);
      }
    }
  }, [soundEnabled, tickets, selectedKotId, notify]);

  const handleToggleItemDone = useCallback((kotId, itemId) => {
    if (soundEnabled) playEnterpriseAlert();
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

          // Check overall items status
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

  /* =========================================================================
   * 100% MOUSE-FREE KEYBOARD TRAVERSAL ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Modals capture Escape
      if (e.key === 'Escape') {
        if (showReprintModal || showCancelModal) {
          e.preventDefault();
          setShowReprintModal(false);
          setShowCancelModal(false);
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          return;
        }
        if (activeLaneIdx !== 0) {
          setActiveLaneIdx(0);
          return;
        }
      }

      if (showReprintModal || showCancelModal) return;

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
          notify?.('No KOT selected to print.', 'error');
        }
        return;
      }

      // F8: Toggle Sound
      if (e.key === 'F8') {
        e.preventDefault();
        setSoundEnabled(prev => {
          const next = !prev;
          notify?.(`Kitchen chime sounds ${next ? 'enabled (F8)' : 'muted (F8)'}`, 'info');
          return next;
        });
        return;
      }

      // If user is typing in search input, do not capture arrow navigation
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
        return;
      }

      // ArrowLeft / ArrowRight across 4 lanes & Inspector
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveLaneIdx(prev => {
          const next = Math.min(4, prev + 1);
          // Auto select first card in target lane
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

      // ArrowUp / ArrowDown inside current lane
      const laneKeys = ['newOrders', 'preparing', 'partialReady', 'ready'];
      if (activeLaneIdx >= 0 && activeLaneIdx < 4) {
        const currentLaneCards = laneTickets[laneKeys[activeLaneIdx]];
        if (currentLaneCards && currentLaneCards.length > 0) {
          const currentIdx = currentLaneCards.findIndex(t => t.id === selectedKotId);
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIdx = Math.min(currentLaneCards.length - 1, currentIdx + 1);
            setSelectedKotId(currentLaneCards[nextIdx].id);
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prevIdx = Math.max(0, currentIdx - 1);
            setSelectedKotId(currentLaneCards[prevIdx].id);
            return;
          }
        }
      }

      // Enter: Execute Primary CTA of focused card
      if (e.key === 'Enter') {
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

      // Space: Toggle item ready in currently selected card
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (inspectorTicket && inspectorTicket.items && inspectorTicket.items.length > 0) {
          // Find first undone item
          const undone = inspectorTicket.items.find(i => !i.done);
          const targetItem = undone || inspectorTicket.items[0];
          handleToggleItemDone(inspectorTicket.id, targetItem.id);
        }
        return;
      }

      // Delete: Cancel selected KOT
      if (e.key === 'Delete' || e.key === 'Backspace') {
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
    searchQuery,
    activeLaneIdx,
    laneTickets,
    inspectorTicket,
    selectedKotId,
    handleStartPreparing,
    handleMarkReady,
    handleSendToService,
    handleToggleItemDone,
    notify
  ]);

  return (
    <div
      className={`-m-5 h-[calc(100vh-4rem)] flex flex-col overflow-hidden bg-[#f1f5f9] select-none antialiased ${
        isKitchenDisplayMode ? 'ring-8 ring-slate-900' : ''
      }`}
    >
      {/* =========================================================================
       * 1. TOP RIBBON & LIVE METRICS HEADER (Height: 52px)
       * ========================================================================= */}
      <header className="h-[52px] bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
        {/* Left: Title + Subtitle + Outlet Dropdown */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
              <ChefHat className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base text-slate-900 tracking-tight leading-none">
                KOT / Kitchen
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-none truncate max-w-xs sm:max-w-md">
                Live kitchen orders - Prepare, update and manage food items
              </p>
            </div>
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Outlet Selector Dropdown */}
          <div className="hidden md:block">
            <MoliaanSelect
              value={outletFilter}
              onChange={(val) => setOutletFilter(val)}
              options={[
                'All Outlets',
                'Main Restaurant',
                'In-Room Dining',
                'Cloud Kitchen',
                'Rooftop Lounge',
                'Express Bakery',
              ]}
              size="sm"
              className="w-36"
            />
          </div>
        </div>

        {/* Center: Live Metric Pills */}
        <div className="hidden xl:flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setMetricFilter('All')}
            className={`text-xs px-3 py-1 rounded-full font-semibold transition-all cursor-pointer shadow-2xs ${
              metricFilter === 'All'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All ({metrics.all})
          </button>

          <button
            type="button"
            onClick={() => setMetricFilter('New')}
            className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
              metricFilter === 'New'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            New ({metrics.newCount})
          </button>

          <button
            type="button"
            onClick={() => setMetricFilter('Preparing')}
            className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
              metricFilter === 'Preparing'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            Preparing ({metrics.preparingCount})
          </button>

          <button
            type="button"
            onClick={() => setMetricFilter('Partial Ready')}
            className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
              metricFilter === 'Partial Ready'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
            }`}
          >
            Partial Ready ({metrics.partialCount})
          </button>

          <button
            type="button"
            onClick={() => setMetricFilter('Ready')}
            className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
              metricFilter === 'Ready'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            Ready ({metrics.readyCount})
          </button>
        </div>

        {/* Right Utility: Search Bar + Display Switch */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Search Box */}
          <div className="relative w-44 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search KOT, table, item... (F3)"
              className="w-full bg-slate-50 hover:bg-white text-xs pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all"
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

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled(prev => !prev)}
            className={`p-1.5 rounded-lg border cursor-pointer transition-colors hidden sm:flex items-center justify-center ${
              soundEnabled
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'
            }`}
            title="Toggle Kitchen Sound Alerts (F8)"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Kitchen Display Switch Button */}
          <button
            type="button"
            onClick={() => {
              setIsKitchenDisplayMode(prev => !prev);
              notify?.(
                !isKitchenDisplayMode
                  ? 'Switched to Large Kitchen Display Mode'
                  : 'Switched to Standard POS Mode',
                'info'
              );
            }}
            className={`border text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs ${
              isKitchenDisplayMode
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isKitchenDisplayMode ? 'Standard POS' : 'Kitchen Display'}
            </span>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * 2. MAIN WORKSPACE: 4-COLUMN KANBAN SWIMLANES (~75%) + RIGHT INSPECTOR (~25%)
       * ========================================================================= */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3">
        {/* =======================================================================
         * 4-COLUMN KANBAN SWIMLANES CONTAINER (~75% Width)
         * ======================================================================= */}
        <main className="flex-1 h-full overflow-hidden flex flex-col min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 h-full overflow-hidden">
            {/* -------------------------------------------------------------------
             * LANE 1: NEW ORDERS (Red Header Accent)
             * ------------------------------------------------------------------- */}
            <div
              className={`bg-white rounded-xl border flex flex-col h-full overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 0 ? 'ring-2 ring-rose-500 border-rose-500' : 'border-slate-200'
              }`}
            >
              {/* Lane Header */}
              <div className="bg-rose-50/80 text-rose-800 border-b-2 border-rose-500 p-2.5 rounded-t-xl text-xs font-bold flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-rose-600" />
                  <span>New Orders ({laneTickets.newOrders.length})</span>
                </div>
                <span className="text-[10px] font-medium text-rose-600 bg-rose-100/60 px-1.5 py-0.5 rounded">
                  Auto sort by time
                </span>
              </div>

              {/* Lane Cards Scrollable Column */}
              <div className="flex-1 overflow-y-auto p-2 bg-slate-100/50 space-y-2.5">
                {laneTickets.newOrders.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-lg border border-dashed border-slate-200 my-4">
                    No new orders pending
                  </div>
                ) : (
                  laneTickets.newOrders.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt, ticket.elapsedMinutes);

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(0);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-md transform scale-[1.01]'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number (Red Bold Mono) + More Actions */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-rose-600 tracking-tight">
                            {ticket.id}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedKotId(ticket.id);
                              setShowReprintModal(true);
                            }}
                            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
                            title="More options / Print"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Row 2: Linked Order No + Mode Badge */}
                        <div className="flex items-center justify-between gap-1 mt-1">
                          <span className="font-mono text-xs font-semibold text-slate-700">
                            {ticket.orderNo}
                          </span>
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
                            {ticket.orderType === 'Room Service' ? (
                              <Hotel className="w-3 h-3" />
                            ) : ticket.orderType === 'Takeaway' ? (
                              <ShoppingBag className="w-3 h-3" />
                            ) : ticket.orderType === 'Delivery' ? (
                              <Bike className="w-3 h-3" />
                            ) : (
                              <UtensilsCrossed className="w-3 h-3" />
                            )}
                            <span>{ticket.destination}</span>
                          </span>
                        </div>

                        {/* Row 3: Order Time + Elapsed Timer Badge */}
                        <div className="flex items-center justify-between gap-1 mt-1.5 text-xs">
                          <span className="text-slate-400 text-[11px] font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {ticket.orderTime}
                          </span>
                          <span className={`text-[11px] px-1.5 py-0.5 rounded ${elapsed.badgeClass}`}>
                            {elapsed.text}
                          </span>
                        </div>

                        {/* Row 4: Items summary count */}
                        <div className="text-[11px] font-semibold text-slate-600 mt-2 pb-1 border-b border-slate-100 flex items-center justify-between">
                          <span>{ticket.items.length} items</span>
                          <span className="text-[10px] text-slate-400">{ticket.steward}</span>
                        </div>

                        {/* Dish List with Thumbnails */}
                        <div className="space-y-1.5 my-2">
                          {ticket.items.map((item, itemIdx) => (
                            <div key={itemIdx} className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-7 h-7 rounded object-cover flex-shrink-0 border border-slate-200"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-800 leading-tight truncate">
                                    {item.name}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <span className="font-mono font-bold text-xs bg-slate-100 text-slate-900 px-1.5 py-0.5 rounded">
                                  {item.qty}x
                                </span>
                                <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1 py-0.5 rounded">
                                  {item.portion}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Bottom CTA: Full-width ▶ Start Preparing */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartPreparing(ticket.id);
                          }}
                          className="bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-bold py-1.5 rounded-lg text-xs flex items-center justify-center gap-1.5 w-full cursor-pointer transition-colors mt-1 shadow-2xs"
                        >
                          <Play className="w-3 h-3 fill-amber-700 text-amber-700" />
                          <span>Start Preparing</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * LANE 2: PREPARING (Amber Header Accent)
             * ------------------------------------------------------------------- */}
            <div
              className={`bg-white rounded-xl border flex flex-col h-full overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 1 ? 'ring-2 ring-amber-500 border-amber-500' : 'border-slate-200'
              }`}
            >
              {/* Lane Header */}
              <div className="bg-amber-50/80 text-amber-800 border-b-2 border-amber-500 p-2.5 rounded-t-xl text-xs font-bold flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  <span>Preparing ({laneTickets.preparing.length})</span>
                </div>
                <span className="text-[10px] font-medium text-amber-700 bg-amber-100/60 px-1.5 py-0.5 rounded">
                  In progress items
                </span>
              </div>

              {/* Lane Cards Scrollable Column */}
              <div className="flex-1 overflow-y-auto p-2 bg-slate-100/50 space-y-2.5">
                {laneTickets.preparing.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-lg border border-dashed border-slate-200 my-4">
                    No orders currently in prep
                  </div>
                ) : (
                  laneTickets.preparing.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt, ticket.elapsedMinutes);

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(1);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-md transform scale-[1.01]'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number (Amber Bold Mono) + More Actions */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-amber-600 tracking-tight">
                            {ticket.id}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedKotId(ticket.id);
                              setShowReprintModal(true);
                            }}
                            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
                            title="More options / Print"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Row 2: Destination Badge + Timer */}
                        <div className="flex items-center justify-between gap-1 mt-1">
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
                            {ticket.orderType === 'Room Service' ? (
                              <Hotel className="w-3 h-3" />
                            ) : ticket.orderType === 'Takeaway' ? (
                              <ShoppingBag className="w-3 h-3" />
                            ) : ticket.orderType === 'Delivery' ? (
                              <Bike className="w-3 h-3" />
                            ) : (
                              <UtensilsCrossed className="w-3 h-3" />
                            )}
                            <span>{ticket.destination}</span>
                          </span>

                          <span className={`text-[11px] px-1.5 py-0.5 rounded flex items-center gap-1 ${elapsed.badgeClass}`}>
                            <Clock className="w-3 h-3" />
                            {elapsed.text}
                          </span>
                        </div>

                        {/* Dish List with Portions */}
                        <div className="space-y-1.5 my-2.5">
                          {ticket.items.map((item, itemIdx) => (
                            <div key={itemIdx} className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-7 h-7 rounded object-cover flex-shrink-0 border border-slate-200"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-800 leading-tight truncate">
                                    {item.name}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <span className="font-mono font-bold text-xs bg-slate-100 text-slate-900 px-1.5 py-0.5 rounded">
                                  {item.qty}x
                                </span>
                                <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1 py-0.5 rounded">
                                  {item.portion}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Bottom Dual CTAs: Mark Partial Ready + Mark Ready */}
                        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkPartialReady(ticket.id);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 px-2 rounded-lg text-[11px] flex-1 cursor-pointer transition-colors text-center shadow-2xs"
                          >
                            Mark Partial Ready
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkReady(ticket.id);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1.5 px-2 rounded-lg text-[11px] flex-1 cursor-pointer transition-colors text-center shadow-2xs"
                          >
                            Mark Ready
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * LANE 3: PARTIAL READY (Blue Header Accent)
             * ------------------------------------------------------------------- */}
            <div
              className={`bg-white rounded-xl border flex flex-col h-full overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 2 ? 'ring-2 ring-blue-500 border-blue-500' : 'border-slate-200'
              }`}
            >
              {/* Lane Header */}
              <div className="bg-blue-50/80 text-blue-800 border-b-2 border-blue-500 p-2.5 rounded-t-xl text-xs font-bold flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-blue-600" />
                  <span>Partial Ready ({laneTickets.partialReady.length})</span>
                </div>
                <span className="text-[10px] font-medium text-blue-700 bg-blue-100/60 px-1.5 py-0.5 rounded">
                  Some items ready
                </span>
              </div>

              {/* Lane Cards Scrollable Column */}
              <div className="flex-1 overflow-y-auto p-2 bg-slate-100/50 space-y-2.5">
                {laneTickets.partialReady.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-lg border border-dashed border-slate-200 my-4">
                    No partial orders pending
                  </div>
                ) : (
                  laneTickets.partialReady.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt, ticket.elapsedMinutes);

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(2);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-md transform scale-[1.01]'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number (Blue Bold Mono) + More Actions */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-blue-600 tracking-tight">
                            {ticket.id}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedKotId(ticket.id);
                              setShowReprintModal(true);
                            }}
                            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
                            title="More options / Print"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Row 2: Destination Badge + Timer */}
                        <div className="flex items-center justify-between gap-1 mt-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                              ticket.orderType === 'Delivery'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {ticket.orderType === 'Delivery' ? (
                              <Bike className="w-3 h-3" />
                            ) : (
                              <UtensilsCrossed className="w-3 h-3" />
                            )}
                            <span>{ticket.destination}</span>
                          </span>

                          <span className={`text-[11px] px-1.5 py-0.5 rounded flex items-center gap-1 ${elapsed.badgeClass}`}>
                            <Clock className="w-3 h-3" />
                            {elapsed.text}
                          </span>
                        </div>

                        {/* Checkable Item List (Green check for ready, open circle for pending) */}
                        <div className="space-y-1.5 my-2.5">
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
                              <div className="flex items-center gap-2 min-w-0">
                                {item.done ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                )}
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-6 h-6 rounded object-cover flex-shrink-0 border border-slate-200"
                                />
                                <span
                                  className={`text-xs font-semibold leading-tight truncate ${
                                    item.done ? 'line-through text-slate-400 font-normal' : ''
                                  }`}
                                >
                                  {item.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] font-bold text-slate-600">
                                {item.qty}x
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Bottom Actions: Mark All Ready + Mark Preparing */}
                        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkReady(ticket.id);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1.5 px-2 rounded-lg text-xs flex-1 cursor-pointer transition-colors text-center shadow-2xs"
                          >
                            Mark All Ready
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkPreparing(ticket.id);
                            }}
                            className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold py-1.5 px-2 rounded-lg text-xs cursor-pointer transition-colors text-center"
                          >
                            Mark Preparing
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------------
             * LANE 4: READY (Green Header Accent)
             * ------------------------------------------------------------------- */}
            <div
              className={`bg-white rounded-xl border flex flex-col h-full overflow-hidden shadow-2xs transition-all ${
                activeLaneIdx === 3 ? 'ring-2 ring-emerald-500 border-emerald-500' : 'border-slate-200'
              }`}
            >
              {/* Lane Header */}
              <div className="bg-emerald-50/80 text-emerald-800 border-b-2 border-emerald-500 p-2.5 rounded-t-xl text-xs font-bold flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Ready ({laneTickets.ready.length})</span>
                </div>
                <span className="text-[10px] font-medium text-emerald-700 bg-emerald-100/60 px-1.5 py-0.5 rounded truncate">
                  Send to service / delivery
                </span>
              </div>

              {/* Lane Cards Scrollable Column */}
              <div className="flex-1 overflow-y-auto p-2 bg-slate-100/50 space-y-2.5">
                {laneTickets.ready.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-white/70 rounded-lg border border-dashed border-slate-200 my-4">
                    No orders waiting in ready bay
                  </div>
                ) : (
                  laneTickets.ready.map((ticket) => {
                    const isSelected = ticket.id === selectedKotId;
                    const elapsed = getElapsedDisplay(ticket.createdAt, ticket.elapsedMinutes);
                    const isDelivery = ticket.orderType === 'Delivery';

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedKotId(ticket.id);
                          setActiveLaneIdx(3);
                        }}
                        className={`bg-white rounded-xl border p-3 flex flex-col justify-between transition-all cursor-pointer relative ${
                          isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 shadow-md transform scale-[1.01]'
                            : 'border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                        }`}
                      >
                        {/* Row 1: KOT Number (Green Bold Mono) + More Actions */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-sm text-emerald-700 tracking-tight">
                            {ticket.id}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedKotId(ticket.id);
                              setShowReprintModal(true);
                            }}
                            className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100"
                            title="More options / Print"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Row 2: Destination Badge + Timer */}
                        <div className="flex items-center justify-between gap-1 mt-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                              ticket.orderType === 'Room Service'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : ticket.orderType === 'Delivery'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {ticket.orderType === 'Delivery' ? (
                              <Bike className="w-3 h-3" />
                            ) : ticket.orderType === 'Room Service' ? (
                              <Hotel className="w-3 h-3" />
                            ) : (
                              <UtensilsCrossed className="w-3 h-3" />
                            )}
                            <span>{ticket.destination}</span>
                          </span>

                          <span className={`text-[11px] px-1.5 py-0.5 rounded flex items-center gap-1 ${elapsed.badgeClass}`}>
                            <Clock className="w-3 h-3" />
                            {elapsed.text}
                          </span>
                        </div>

                        {/* All items checked with green checkmark circles */}
                        <div className="space-y-1.5 my-2.5">
                          {ticket.items.map((item) => (
                            <div
                              key={item.id}
                              className="bg-emerald-50/40 border border-emerald-100 p-1.5 rounded-lg flex items-center justify-between gap-1.5"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-6 h-6 rounded object-cover flex-shrink-0 border border-slate-200"
                                />
                                <span className="text-xs font-semibold text-slate-800 leading-tight truncate">
                                  {item.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] font-bold text-slate-700">
                                {item.qty}x
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Bottom Action: Send to Service or Mark as Out for Delivery */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSendToService(ticket.id, isDelivery);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs w-full flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors mt-1"
                        >
                          {isDelivery ? (
                            <>
                              <Bike className="w-3.5 h-3.5" />
                              <span>Mark as Out for Delivery</span>
                            </>
                          ) : (
                            <>
                              <Bell className="w-3.5 h-3.5" />
                              <span>Send to Service</span>
                            </>
                          )}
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
         * 3. RIGHT PANEL: ACTIVE KOT INSPECTOR (~25% Width, Sticky)
         * ======================================================================= */}
        <aside
          className={`w-84 xl:w-96 flex-shrink-0 bg-white rounded-xl border flex flex-col h-full overflow-hidden shadow-xs transition-all ${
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
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {getElapsedDisplay(inspectorTicket.createdAt, inspectorTicket.elapsedMinutes).text}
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
                    Item Status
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
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
                {/* 6-Box Metadata Grid */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Box 1: Order No */}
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

                  {/* Box 2: Room No / Table */}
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

                  {/* Box 3: Order Type */}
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

                  {/* Box 4: Guest Name */}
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

                  {/* Box 5: Order Time */}
                  <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-lg flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400 uppercase font-medium">Order Time</p>
                      <p className="text-xs font-medium text-slate-800 truncate">
                        {inspectorTicket.orderTime}
                      </p>
                    </div>
                  </div>

                  {/* Box 6: Expected Time */}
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

                {/* Items Breakdown Table */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-800">
                      Items ({inspectorTicket.items.length})
                    </span>
                    <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500 pr-1">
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
                            <span className="text-[10px] text-slate-400">
                              {item.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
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
                  <div className="font-bold not-italic text-slate-800 flex items-center gap-1.5 mb-1">
                    <Info className="w-3.5 h-3.5 text-amber-600" />
                    <span>Special Instructions (For Kitchen):</span>
                  </div>
                  <p>{inspectorTicket.instructions || 'No special modifications specified.'}</p>
                </div>
              </div>

              {/* Pinned Bottom Inspector Action Buttons */}
              <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2 flex-shrink-0">
                {/* Row 1: Print KOT (F5) | Reprint | ••• */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReprintModal(true)}
                    className="border border-blue-300 text-blue-600 hover:bg-blue-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 flex-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print KOT (F5)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      notify?.(`Thermal KOT #${inspectorTicket.id} reprinted to Station Printer!`, 'success');
                    }}
                    className="border border-slate-200 text-slate-700 hover:bg-white text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    Reprint
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenCardMenuId(openCardMenuId ? null : inspectorTicket.id)}
                    className="border border-slate-200 text-slate-700 hover:bg-white text-xs font-semibold p-1.5 rounded-lg cursor-pointer transition-colors shadow-2xs"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Row 2: Mark Partial Ready | ✓ Mark Ready */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkPartialReady(inspectorTicket.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-lg flex-1 cursor-pointer transition-colors text-center shadow-2xs"
                  >
                    Mark Partial Ready
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkReady(inspectorTicket.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-lg flex-1 cursor-pointer transition-colors text-center shadow-2xs flex items-center justify-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Mark Ready</span>
                  </button>
                </div>

                {/* Row 3: 🗑 Cancel KOT */}
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="text-rose-600 hover:bg-rose-50 text-xs font-semibold py-1.5 w-full flex items-center justify-center gap-1 rounded-lg border border-transparent hover:border-rose-200 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Cancel KOT</span>
                </button>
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
       * MODAL 2: CANCEL KOT CONFIRMATION (Del / Backspace)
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
                  'Mistake by Steward',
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
    </div>
  );
};

export default KitchenKOTModule;
