import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  getStoredDashboardAds,
  FALLBACK_AD_BANNER_SVG,
  ADS_STORAGE_KEY,
  ADS_UPDATED_EVENT
} from '../../../Utils/defaultAds';
import {
  BedDouble, CheckCircle2, Users, Calendar, AlertTriangle, Wrench, Sparkles,
  TrendingUp, IndianRupee, CreditCard, ArrowDownLeft, ArrowUpRight, Receipt,
  Search, Plus, Check, ExternalLink, Clock, Phone, ShieldAlert, HelpCircle,
  LogIn, LogOut, Utensils, ChefHat, Sliders, X, ChevronRight, ChevronLeft, Filter, AlertCircle,
  Building2, RefreshCw, Layers, ArrowRight, UserCheck, ShieldCheck, DollarSign,
  Key, FileText, Printer, Eye, Tag, CheckSquare, Sparkle, CircleDot, Zap,
  Megaphone, Gift, ChevronDown, Radio, Activity, Volume2, Bell, Play, Pause, Bookmark
} from 'lucide-react';

export const Dashboard = () => {
  const navigate = useNavigate();
  const {
    roomMetrics,
    setRoomMetrics,
    financials,
    arrivals,
    setArrivals,
    departures,
    setDepartures,
    recentBookings,
    setRecentBookings,
    lowStockAlerts,
    housekeepingStats,
    checkInGuest,
    checkOutGuest,
    addNewBooking,
    notify,
    notification,
    setActiveModal
  } = useHotelContext();

  // Active panel focus: 'arrivals' (1) | 'departures' (2) | 'bookings' (3) | 'alerts' (4)
  const [focusedPane, setFocusedPane] = useState('arrivals');

  // Active item index for keyboard selection (Arrow keys)
  const [selectedArrivalIdx, setSelectedArrivalIdx] = useState(0);
  const [selectedDepartureIdx, setSelectedDepartureIdx] = useState(0);
  const [selectedBookingIdx, setSelectedBookingIdx] = useState(0);
  const [selectedAlertIdx, setSelectedAlertIdx] = useState(0);

  // Filter tabs for the 4 panels
  const [arrivalFilter, setArrivalFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'VIP'
  const [departureFilter, setDepartureFilter] = useState('ALL'); // 'ALL' | 'DUE' | 'CLEARED'
  const [bookingFilter, setBookingFilter] = useState('ALL'); // 'ALL' | 'OTA' | 'DIRECT'
  const [alertFilter, setAlertFilter] = useState('ALL'); // 'ALL' | 'STOCK' | 'DEFECTS'

  // Modals & Drawers state (Preserving 100% of existing workflows)
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [showExpressCheckInModal, setShowExpressCheckInModal] = useState(false);
  const [showShiftCloseModal, setShowShiftCloseModal] = useState(false);
  const [settleModalDeparture, setSettleModalDeparture] = useState(null);
  const [ticketModalItem, setTicketModalItem] = useState(null);
  const [poModalItem, setPoModalItem] = useState(null);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [activePromoModal, setActivePromoModal] = useState(null);

  // Search states
  const [arrivalSearch, setArrivalSearch] = useState('');
  const [showArrivalSearch, setShowArrivalSearch] = useState(false);
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  const [settlementMode, setSettlementMode] = useState('UPI');

  // New Booking Form State
  const [newBooking, setNewBooking] = useState({
    guestName: '',
    phone: '',
    roomType: 'Deluxe King',
    roomNumber: '105',
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    source: 'Direct Web',
    amount: 5400,
    advancePaid: 2000
  });

  // Maintenance tickets state
  const [maintenanceTickets, setMaintenanceTickets] = useState([
    { id: 'TKT-101', roomNumber: '101', issue: 'AC Compressor cooling failure', priority: 'High', status: 'In Progress', reportedTime: '09:15 AM', technician: 'Sunil Verma (HVAC)' },
    { id: 'TKT-204', roomNumber: '204', issue: 'Geyser thermostat replacement', priority: 'Medium', status: 'Pending Tech', reportedTime: '11:40 AM', technician: 'Pending Assignment' },
  ]);

  // Local Stock alerts state so PO creation updates it
  const [localStockAlerts, setLocalStockAlerts] = useState(() => {
    return (lowStockAlerts || []).slice(0, 3);
  });

  // Dynamic Today's Formatted Date String
  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }, []);

  // ---------------------------------------------------------------------------
  // LIVE AD CAMPAIGNS & ROTATION ENGINE (Synced with Hotel Settings & LocalStorage)
  // ---------------------------------------------------------------------------
  const [dashboardAds, setDashboardAds] = useState(() => getStoredDashboardAds());
  const [activeHeroAdIdx, setActiveHeroAdIdx] = useState(0);
  const [isAdPaused, setIsAdPaused] = useState(false);

  // Sync ads with localStorage and custom event from Settings
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.key || e.key === ADS_STORAGE_KEY) {
        setDashboardAds(getStoredDashboardAds());
      }
    };
    const handleCustomUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setDashboardAds(e.detail);
      } else {
        setDashboardAds(getStoredDashboardAds());
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(ADS_UPDATED_EVENT, handleCustomUpdate);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(ADS_UPDATED_EVENT, handleCustomUpdate);
    };
  }, []);

  // Filter active hero campaigns vs secondary spotlight
  const activeHeroAds = useMemo(() => {
    const heroes = dashboardAds.filter(a => a.active !== false && a.slot !== 'secondary');
    if (heroes.length > 0) return heroes;
    const allActive = dashboardAds.filter(a => a.active !== false);
    return allActive.length > 0 ? allActive : dashboardAds;
  }, [dashboardAds]);

  const secondaryAd = useMemo(() => {
    const sec = dashboardAds.find(a => a.active !== false && a.slot === 'secondary');
    if (sec) return sec;
    const remaining = dashboardAds.filter(a => a.active !== false && a.slot !== 'hero');
    return remaining[0] || dashboardAds[dashboardAds.length - 1] || null;
  }, [dashboardAds]);

  // Keep rotation index safe within bounds
  const safeHeroIdx = activeHeroAds.length > 0 ? activeHeroAdIdx % activeHeroAds.length : 0;
  const activeHeroAd = activeHeroAds[safeHeroIdx] || activeHeroAds[0];

  // Auto-rotate Hero Ad every 7 seconds (pauses on mouse hover)
  useEffect(() => {
    if (isAdPaused || activeHeroAds.length <= 1) return;
    const interval = setInterval(() => {
      setActiveHeroAdIdx(prev => (prev + 1) % activeHeroAds.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [isAdPaused, activeHeroAds.length]);

  // Live Activity Feed Items
  const LIVE_FEED_ITEMS = [
    { id: 'F1', time: '12:30 PM', text: 'Room 104 guest checked in via MakeMyTrip', status: 'success' },
    { id: 'F2', time: '12:15 PM', text: 'Table T2 served KOT #42 Paneer Butter Masala', status: 'info' },
    { id: 'F3', time: '11:45 AM', text: 'Shift cash drawer verified at ₹24,000 by GM', status: 'warning' },
    { id: 'F4', time: '11:10 AM', text: 'Housekeeping cleared Room 204 ready for guest', status: 'success' }
  ];

  // ---------------------------------------------------------------------------
  // FILTERED LISTS
  // ---------------------------------------------------------------------------
  const filteredArrivals = useMemo(() => {
    let list = arrivals || [];
    if (arrivalFilter === 'PENDING') {
      list = list.filter(a => a.status !== 'Checked-In');
    } else if (arrivalFilter === 'VIP') {
      list = list.filter(a => a.vip);
    }
    const q = (arrivalSearch || quickSearchQuery).toLowerCase().trim();
    if (q) {
      list = list.filter(a =>
        a.guestName?.toLowerCase().includes(q) ||
        a.roomNumber?.toLowerCase().includes(q) ||
        a.channel?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [arrivals, arrivalFilter, arrivalSearch, quickSearchQuery]);

  const filteredDepartures = useMemo(() => {
    let list = departures || [];
    if (departureFilter === 'DUE') {
      list = list.filter(d => d.balance > 0);
    } else if (departureFilter === 'CLEARED') {
      list = list.filter(d => d.balance === 0);
    }
    const q = quickSearchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter(d =>
        d.guestName?.toLowerCase().includes(q) ||
        d.roomNumber?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [departures, departureFilter, quickSearchQuery]);

  const filteredBookings = useMemo(() => {
    let list = recentBookings || [];
    if (bookingFilter === 'OTA') {
      list = list.filter(b => ['MakeMyTrip', 'Booking.com', 'Agoda'].includes(b.source));
    } else if (bookingFilter === 'DIRECT') {
      list = list.filter(b => !['MakeMyTrip', 'Booking.com', 'Agoda'].includes(b.source));
    }
    const q = quickSearchQuery.toLowerCase().trim();
    if (q) {
      list = list.filter(b =>
        b.guestName?.toLowerCase().includes(q) ||
        b.id?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [recentBookings, bookingFilter, quickSearchQuery]);

  const combinedAlerts = useMemo(() => {
    const list = [];
    if (alertFilter === 'ALL' || alertFilter === 'STOCK') {
      localStockAlerts.forEach(item => {
        list.push({
          type: 'STOCK',
          id: item.id,
          title: item.item,
          subtitle: `Current: ${item.currentStock} ${item.unit} • Reorder: ${item.reorderLevel}`,
          severity: item.severity,
          supplier: item.supplier,
          raw: item
        });
      });
    }
    if (alertFilter === 'ALL' || alertFilter === 'DEFECTS') {
      maintenanceTickets.forEach(tkt => {
        list.push({
          type: 'TICKET',
          id: tkt.id,
          title: `Room ${tkt.roomNumber}: ${tkt.issue}`,
          subtitle: `Reported ${tkt.reportedTime} • ${tkt.status} (${tkt.technician})`,
          severity: tkt.priority === 'High' ? 'Critical' : 'Warning',
          raw: tkt
        });
      });
    }
    return list;
  }, [localStockAlerts, maintenanceTickets, alertFilter]);

  // ---------------------------------------------------------------------------
  // 100% MOUSE-FREE KEYBOARD NAVIGATION ENGINE
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName;
      const isInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

      // Allow Escape to dismiss search focus or modals
      if (e.key === 'Escape') {
        setShowArrivalSearch(false);
        setShowHelpModal(false);
        setShowNewBookingModal(false);
        setShowExpressCheckInModal(false);
        setShowShiftCloseModal(false);
        setSettleModalDeparture(null);
        setTicketModalItem(null);
        setPoModalItem(null);
        setSelectedBookingDetails(null);
        setActivePromoModal(null);
        if (isInput) {
          document.activeElement.blur();
        }
        return;
      }

      // If user is actively typing in an input, do not hijack normal typing keys
      if (isInput) return;

      // 1. Panel Switching via '1' - '4'
      if (e.key === '1') {
        e.preventDefault();
        setFocusedPane('arrivals');
        return;
      } else if (e.key === '2') {
        e.preventDefault();
        setFocusedPane('departures');
        return;
      } else if (e.key === '3') {
        e.preventDefault();
        setFocusedPane('bookings');
        return;
      } else if (e.key === '4') {
        e.preventDefault();
        setFocusedPane('alerts');
        return;
      }

      // 2. Panel Cycling via 'Tab' / 'Shift+Tab'
      if (e.key === 'Tab') {
        e.preventDefault();
        const panels = ['arrivals', 'departures', 'bookings', 'alerts'];
        const currentIdx = panels.indexOf(focusedPane);
        const nextIdx = e.shiftKey ? (currentIdx + 3) % 4 : (currentIdx + 1) % 4;
        setFocusedPane(panels[nextIdx]);
        return;
      }

      // 3. Row Cursor Movement via Up/Down Arrows (Auto-scrolls row into view)
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (focusedPane === 'arrivals') {
          setSelectedArrivalIdx(prev => {
            const next = Math.min(prev + 1, Math.max(0, filteredArrivals.length - 1));
            document.getElementById(`row-arrivals-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        } else if (focusedPane === 'departures') {
          setSelectedDepartureIdx(prev => {
            const next = Math.min(prev + 1, Math.max(0, filteredDepartures.length - 1));
            document.getElementById(`row-departures-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        } else if (focusedPane === 'bookings') {
          setSelectedBookingIdx(prev => {
            const next = Math.min(prev + 1, Math.max(0, filteredBookings.length - 1));
            document.getElementById(`row-bookings-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        } else if (focusedPane === 'alerts') {
          setSelectedAlertIdx(prev => {
            const next = Math.min(prev + 1, Math.max(0, combinedAlerts.length - 1));
            document.getElementById(`row-alerts-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        }
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (focusedPane === 'arrivals') {
          setSelectedArrivalIdx(prev => {
            const next = Math.max(0, prev - 1);
            document.getElementById(`row-arrivals-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        } else if (focusedPane === 'departures') {
          setSelectedDepartureIdx(prev => {
            const next = Math.max(0, prev - 1);
            document.getElementById(`row-departures-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        } else if (focusedPane === 'bookings') {
          setSelectedBookingIdx(prev => {
            const next = Math.max(0, prev - 1);
            document.getElementById(`row-bookings-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        } else if (focusedPane === 'alerts') {
          setSelectedAlertIdx(prev => {
            const next = Math.max(0, prev - 1);
            document.getElementById(`row-alerts-${next}`)?.scrollIntoView({ block: 'nearest' });
            return next;
          });
        }
        return;
      }

      // 4. Filter Tab Cycling via Left/Right Arrows
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        if (focusedPane === 'arrivals') {
          const tabs = ['ALL', 'PENDING', 'VIP'];
          const idx = (tabs.indexOf(arrivalFilter) + dir + 3) % 3;
          setArrivalFilter(tabs[idx]);
        } else if (focusedPane === 'departures') {
          const tabs = ['ALL', 'DUE', 'CLEARED'];
          const idx = (tabs.indexOf(departureFilter) + dir + 3) % 3;
          setDepartureFilter(tabs[idx]);
        } else if (focusedPane === 'bookings') {
          const tabs = ['ALL', 'OTA', 'DIRECT'];
          const idx = (tabs.indexOf(bookingFilter) + dir + 3) % 3;
          setBookingFilter(tabs[idx]);
        } else if (focusedPane === 'alerts') {
          const tabs = ['ALL', 'STOCK', 'DEFECTS'];
          const idx = (tabs.indexOf(alertFilter) + dir + 3) % 3;
          setAlertFilter(tabs[idx]);
        }
        return;
      }

      // 5. Contextual Primary Action via 'Enter'
      if (e.key === 'Enter') {
        if (focusedPane === 'arrivals' && filteredArrivals[selectedArrivalIdx]) {
          const item = filteredArrivals[selectedArrivalIdx];
          if (item.status !== 'Checked-In') {
            e.preventDefault();
            handleCheckIn(item.id, item.roomNumber, item.guestName);
          }
        } else if (focusedPane === 'departures' && filteredDepartures[selectedDepartureIdx]) {
          const dep = filteredDepartures[selectedDepartureIdx];
          e.preventDefault();
          if (dep.balance > 0) {
            setSettleModalDeparture(dep);
          } else {
            handleCheckOut(dep.id, dep.roomNumber);
          }
        } else if (focusedPane === 'bookings' && filteredBookings[selectedBookingIdx]) {
          e.preventDefault();
          setSelectedBookingDetails(filteredBookings[selectedBookingIdx]);
        } else if (focusedPane === 'alerts' && combinedAlerts[selectedAlertIdx]) {
          e.preventDefault();
          const item = combinedAlerts[selectedAlertIdx];
          if (item.type === 'STOCK') {
            setPoModalItem(item.raw);
          } else {
            setTicketModalItem(item.raw);
          }
        }
        return;
      }

      // 6. Direct Settle Folio Shortcut via 'S' or 's'
      if (e.key === 's' || e.key === 'S') {
        const dep = filteredDepartures[selectedDepartureIdx];
        if (dep && dep.balance > 0) {
          e.preventDefault();
          setSettleModalDeparture(dep);
          return;
        }
      }

      // 7. Direct Create PO Shortcut via 'P' or 'p'
      if (e.key === 'p' || e.key === 'P') {
        if (focusedPane === 'alerts' && combinedAlerts[selectedAlertIdx]?.type === 'STOCK') {
          e.preventDefault();
          setPoModalItem(combinedAlerts[selectedAlertIdx].raw);
          return;
        }
      }

      // 8. Global Workstation Hotkeys: F1 (Help), F2 (New Booking), F4 (Check-In), F5 or / (Search)
      if (e.key === 'F1') {
        e.preventDefault();
        setShowHelpModal(prev => !prev);
        return;
      } else if (e.key === 'F2') {
        e.preventDefault();
        setShowNewBookingModal(true);
        return;
      } else if (e.key === 'F4') {
        e.preventDefault();
        setShowExpressCheckInModal(true);
        return;
      } else if (e.key === 'F5' || e.key === '/') {
        e.preventDefault();
        e.stopPropagation();
        setShowArrivalSearch(true);
        setTimeout(() => {
          const searchInput = document.getElementById('dashboard-quick-search');
          if (searchInput) {
            searchInput.focus();
            searchInput.select();
          }
        }, 50);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [
    focusedPane,
    selectedArrivalIdx,
    selectedDepartureIdx,
    selectedBookingIdx,
    selectedAlertIdx,
    filteredArrivals,
    filteredDepartures,
    filteredBookings,
    combinedAlerts,
    arrivalFilter,
    departureFilter,
    bookingFilter,
    alertFilter
  ]);

  // ---------------------------------------------------------------------------
  // HANDLERS (Preserving 100% of existing workflows)
  // ---------------------------------------------------------------------------
  const handleCheckIn = async (arrivalId, roomNumber, guestName) => {
    let effectiveRoom = roomNumber;
    if (!effectiveRoom || effectiveRoom === 'Unassigned') {
      effectiveRoom = '102'; // assign best available ready room
    }
    await checkInGuest(arrivalId, effectiveRoom, { guestName });
    notify(`Guest ${guestName} successfully checked into Room ${effectiveRoom}!`, 'success');
  };

  const handleCheckOut = async (depId, roomNumber) => {
    await checkOutGuest(depId, roomNumber);
    notify(`Room ${roomNumber} check-out completed and sent to housekeeping turnover!`, 'success');
  };

  const handleSettleBillSubmit = () => {
    if (!settleModalDeparture) return;
    const depId = settleModalDeparture.id;
    setDepartures(prev =>
      prev.map(item => (item.id === depId ? { ...item, balance: 0, folioStatus: 'Cleared', settlementMode } : item))
    );
    notify(`Folio balance settled via ${settlementMode} for ${settleModalDeparture.guestName}!`, 'success');
    setSettleModalDeparture(null);
  };

  const handleCreateBookingSubmit = (e) => {
    e.preventDefault();
    if (!newBooking.guestName.trim()) {
      notify('Guest name is required', 'error');
      return;
    }
    const newEntry = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      guestName: newBooking.guestName,
      phone: newBooking.phone || '+91 98000 00000',
      roomType: newBooking.roomType,
      checkIn: newBooking.checkIn,
      checkOut: newBooking.checkOut,
      source: newBooking.source,
      amount: Number(newBooking.amount),
      status: 'Confirmed',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };
    setRecentBookings(prev => [newEntry, ...prev]);
    setRoomMetrics(prev => ({
      ...prev,
      reserved: {
        count: (prev.reserved?.count || 8) + 1,
        percentage: Math.round((((prev.reserved?.count || 8) + 1) / (prev.total || 60)) * 100)
      }
    }));
    notify(`Reservation ${newEntry.id} confirmed for ${newEntry.guestName}!`, 'success');
    setShowNewBookingModal(false);
    setNewBooking({
      guestName: '',
      phone: '',
      roomType: 'Deluxe King',
      roomNumber: '105',
      checkIn: new Date().toISOString().split('T')[0],
      checkOut: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      source: 'Direct Web',
      amount: 5400,
      advancePaid: 2000
    });
  };

  const handleUpdateTicketStatus = (tktId, newStatus, newTech) => {
    setMaintenanceTickets(prev =>
      prev.map(t => (t.id === tktId ? { ...t, status: newStatus, technician: newTech || t.technician } : t))
    );
    notify(`Maintenance ticket ${tktId} updated to "${newStatus}"`, 'success');
    setTicketModalItem(null);
  };

  const handleDispatchPO = (itemId, qty) => {
    setLocalStockAlerts(prev => prev.filter(i => i.id !== itemId));
    notify(`Purchase Order for ${qty} units dispatched to supplier! Item removed from critical alerts.`, 'success');
    setPoModalItem(null);
  };

  return (
    <div className="h-full flex flex-col p-2.5 overflow-hidden bg-[#f8fafc] gap-2 select-none">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-14 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold animate-in slide-in-from-top-3 duration-150 border border-slate-200 bg-white">
          {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          {notification.type === 'info' && <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />}
          <span className="text-slate-800">{notification.message}</span>
        </div>
      )}

      {/* =======================================================================
       * 1. TOP EXECUTIVE PULSE STRIP (4 High-Impact Modern KPI Cards)
       * ======================================================================= */}
      <section className="grid grid-cols-4 gap-2.5 shrink-0">
        {/* KPI 1: Room Occupancy */}
        <div
          onClick={() => navigate('/front-desk')}
          title="Drill-down to Front Desk & Room Rack (Hot-key [1])"
          className="h-[68px] px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl shadow-2xs border-l-4 border-l-blue-600 flex flex-col justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Room Occupancy</span>
              <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-bold tabular-nums">1</kbd>
            </div>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 tabular-nums">
              {roomMetrics?.occupied?.percentage || 70}% Active
            </span>
          </div>
          <div className="flex items-baseline justify-between mt-0.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-900 leading-none tabular-nums">
                {roomMetrics?.occupied?.count || 42} / {roomMetrics?.total || 60}
              </span>
              <span className="text-[10px] text-slate-500 font-semibold whitespace-nowrap">Rooms</span>
            </div>
            <span className="text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
              {roomMetrics?.available?.count || 42} Ready • 18 Reserved
            </span>
          </div>
          {/* Micro Progress Bar */}
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${roomMetrics?.occupied?.percentage || 70}%` }} />
          </div>
        </div>

        {/* KPI 2: Today's Room Revenue */}
        <div
          onClick={() => navigate('/reports')}
          title="Drill-down to Financial & Flash Reports (Hot-key [2])"
          className="h-[68px] px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl shadow-2xs border-l-4 border-l-emerald-500 flex flex-col justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Today's Room Revenue</span>
              <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-bold tabular-nums">2</kbd>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 tabular-nums">
              <TrendingUp className="w-3 h-3 shrink-0" />
              <span>+{financials?.roomRevenue?.change || 8}% vs y'day</span>
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-0.5">
            <span className="text-lg font-black text-slate-900 leading-none tabular-nums">
              ₹{financials?.roomRevenue?.amount?.toLocaleString('en-IN') || '26,400'}
            </span>
            <span className="text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
              ADR: ₹3,300 • RevPAR: ₹2,310
            </span>
          </div>
          {/* Micro Progress Bar */}
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all duration-500 w-[84%]" />
          </div>
        </div>

        {/* KPI 3: Restaurant POS Sales */}
        <div
          onClick={() => navigate('/restaurant-pos')}
          title="Drill-down to Restaurant Billing & Tables (Hot-key [3])"
          className="h-[68px] px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl shadow-2xs border-l-4 border-l-amber-500 flex flex-col justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Restaurant POS Sales</span>
              <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-bold tabular-nums">3</kbd>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 tabular-nums">
              <TrendingUp className="w-3 h-3 shrink-0" />
              <span>+{financials?.restaurantRevenue?.change || 15}% Live</span>
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-0.5">
            <span className="text-lg font-black text-slate-900 leading-none tabular-nums">
              ₹{financials?.restaurantRevenue?.amount?.toLocaleString('en-IN') || '18,750'}
            </span>
            <span className="text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
              14 Tables • 42 KOTs Dispatched
            </span>
          </div>
          {/* Micro Progress Bar */}
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full transition-all duration-500 w-[65%]" />
          </div>
        </div>

        {/* KPI 4: Total Shift Collections */}
        <div
          onClick={() => navigate('/payments')}
          title="Drill-down to Cash Register & Shift Drawer (Hot-key [4])"
          className="h-[68px] px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl shadow-2xs border-l-4 border-l-purple-600 flex flex-col justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">Total Collections</span>
              <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-bold tabular-nums">4</kbd>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 tabular-nums">
              <CheckCircle2 className="w-3 h-3 shrink-0" />
              <span>Shift Reconciled</span>
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-0.5">
            <span className="text-lg font-black text-slate-900 leading-none tabular-nums">
              ₹{financials?.totalBilling?.amount?.toLocaleString('en-IN') || '47,320'}
            </span>
            <span className="text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
              ₹24,000 Cash • ₹23,320 UPI
            </span>
          </div>
          {/* Micro Progress Bar */}
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-purple-600 rounded-full transition-all duration-500 w-[91%]" />
          </div>
        </div>
      </section>

      {/* =======================================================================
       * 2. EXECUTIVE PMS LIVE ROOM STATUS STRIP (5 Elevated Metric Cards)
       * ======================================================================= */}
      <section className="grid grid-cols-5 gap-2.5 shrink-0 select-none">
        {/* Box 1: Available Ready */}
        <div
          onClick={() => navigate('/front-desk')}
          title="Click to view Room Rack & Available Ready Rooms"
          className="h-[52px] px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-xs border-l-4 border-l-emerald-500 flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Available Ready
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-bold text-slate-900 leading-none tabular-nums">
                {roomMetrics?.available?.count || 42}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold whitespace-nowrap">Rooms</span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
            <BedDouble className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Box 2: In-House Occupied */}
        <div
          onClick={() => navigate('/front-desk')}
          title="Click to view In-House Occupied Rooms & Active Folios"
          className="h-[52px] px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-xs border-l-4 border-l-blue-600 flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              In-House Occupied
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-bold text-slate-900 leading-none tabular-nums">
                {roomMetrics?.occupied?.count || 8}
              </span>
              <span className="text-[10px] text-blue-700 font-semibold whitespace-nowrap">Stay Over</span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
            <Users className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Box 3: Reserved Today */}
        <div
          onClick={() => navigate('/reservations')}
          title="Click to view Reservations Calendar"
          className="h-[52px] px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-xs border-l-4 border-l-indigo-600 flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Reserved Today
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-bold text-slate-900 leading-none tabular-nums">
                {roomMetrics?.reserved?.count || 8}
              </span>
              <span className="text-[10px] text-indigo-700 font-semibold whitespace-nowrap">Guaranteed</span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
            <Calendar className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Box 4: Cleaning Due */}
        <div
          onClick={() => navigate('/housekeeping')}
          title="Click to view Housekeeping & Cleaning Schedule"
          className="h-[52px] px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-xs border-l-4 border-l-amber-500 flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Cleaning Due
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-bold text-slate-900 leading-none tabular-nums">
                {roomMetrics?.dirty?.count || 1}
              </span>
              <span className="text-[10px] text-amber-700 font-semibold whitespace-nowrap">Turnover</span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Box 5: Blocked / OOO */}
        <div
          onClick={() => navigate('/maintenance')}
          title="Click to view Out-Of-Order Rooms & Maintenance Tickets"
          className="h-[52px] px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-xs border-l-4 border-l-rose-500 flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99] group"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block truncate">
              Blocked / OOO
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-bold text-slate-900 leading-none tabular-nums">
                {roomMetrics?.maintenance?.count || 1}
              </span>
              <span className="text-[10px] text-rose-700 font-semibold whitespace-nowrap">Under Repair</span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
      </section>

      {/* =======================================================================
       * 3. ASYMMETRIC SPLIT WORKSPACE:
       *    Main Operations Workspace (Left) + Dedicated Live Ad & Promo Rail (Right)
       * ======================================================================= */}
      <div className="flex-1 min-h-0 flex gap-2.5 overflow-hidden">
        {/* -------------------------------------------------------------------
         * LEFT: MAIN OPERATIONS WORKSPACE (2x2 Grid of Redesigned Panels)
         * ------------------------------------------------------------------- */}
        <div className="flex-1 min-w-0 h-full flex flex-col gap-2.5 overflow-hidden">
          <div className="grid grid-cols-2 gap-2.5 flex-1 min-h-0 overflow-hidden">
            
            {/* =================================================================
             * PANEL 1: TODAY'S EXPECTED ARRIVALS [1]
             * ================================================================= */}
            <div
              id="panel-arrivals"
              onClick={() => setFocusedPane('arrivals')}
              className={`flex-1 min-h-0 flex flex-col bg-white rounded-xl border transition-all ${
                focusedPane === 'arrivals'
                  ? 'border-indigo-500 ring-2 ring-indigo-500/80 shadow-md'
                  : 'border-slate-200/90 shadow-2xs hover:border-slate-300'
              } overflow-hidden`}
            >
              {/* Panel Header */}
              <div className="h-9 px-3 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between shrink-0 whitespace-nowrap select-none">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider transition-colors ${
                    focusedPane === 'arrivals' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    1
                  </span>
                  <LogIn className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 whitespace-nowrap">Expected Arrivals</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold tabular-nums">
                    {filteredArrivals.length}
                  </span>

                  {/* Segmented Filter Pills */}
                  <div className="hidden sm:flex items-center gap-0.5 bg-slate-200/70 p-0.5 rounded-lg ml-1.5">
                    {['ALL', 'PENDING', 'VIP'].map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setArrivalFilter(f); setFocusedPane('arrivals'); }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                          arrivalFilter === f
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="relative">
                    <Search className="w-3 h-3 absolute left-2 top-2 text-slate-400" />
                    <input
                      type="text"
                      id="dashboard-quick-search"
                      value={arrivalSearch}
                      onChange={(e) => setArrivalSearch(e.target.value)}
                      placeholder="Search [F5 / /]"
                      className="w-28 h-6 pl-5 pr-4 text-[10px] bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                    />
                    {arrivalSearch && (
                      <button type="button" onClick={() => setArrivalSearch('')} className="absolute right-1 top-1.5 text-slate-400">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setShowExpressCheckInModal(true); }}
                    className="h-6 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Check-In</span>
                    <kbd className="px-1 py-0.2 bg-indigo-700 rounded text-[8px] font-bold">F4</kbd>
                  </button>
                </div>
              </div>

              {/* Arrivals List */}
              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
                {filteredArrivals.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-4 text-center text-slate-400">
                    <UserCheck className="w-7 h-7 text-slate-300 mb-1" />
                    <p className="text-xs font-semibold text-slate-600">No arrivals matching criteria</p>
                    <p className="text-[10px] text-slate-400">Press [←→] to switch filters</p>
                  </div>
                ) : (
                  filteredArrivals.map((arr, idx) => {
                    const isSelected = focusedPane === 'arrivals' && selectedArrivalIdx === idx;
                    const isCheckedIn = arr.status === 'Checked-In';
                    return (
                      <div
                        key={arr.id}
                        id={`row-arrivals-${idx}`}
                        onClick={() => {
                          setFocusedPane('arrivals');
                          setSelectedArrivalIdx(idx);
                        }}
                        className={`px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer border-l-4 ${
                          isSelected
                            ? 'bg-indigo-50/70 border-l-indigo-600 ring-1 ring-indigo-500/20 shadow-2xs'
                            : 'hover:bg-slate-50 border-l-transparent'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex flex-col items-center justify-center font-bold tabular-nums text-slate-800 text-[11px] shrink-0 shadow-2xs">
                            {arr.roomNumber || '—'}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 truncate whitespace-nowrap">{arr.guestName}</span>
                              {arr.vip && (
                                <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-black rounded shadow-2xs whitespace-nowrap">VIP</span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                              <span>{arr.roomType}</span>
                              <span>•</span>
                              <span className="px-1 py-0.2 rounded bg-slate-100 text-slate-700 text-[9px] font-semibold">{arr.channel}</span>
                              <span>•</span>
                              <span className="font-bold text-slate-700 flex items-center gap-1 tabular-nums">
                                <Clock className="w-3 h-3 text-blue-600 inline shrink-0" />
                                {todayFormatted}, {arr.checkInTime || '12:30 PM'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            {arr.amountDue === 0 ? (
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 tabular-nums whitespace-nowrap text-[10px]">Prepaid</span>
                            ) : (
                              <span className="text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 tabular-nums whitespace-nowrap text-[10px]">Due: ₹{arr.amountDue}</span>
                            )}
                          </div>
                          {isCheckedIn ? (
                            <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap">
                              <Check className="w-3 h-3" /> Checked In
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCheckIn(arr.id, arr.roomNumber, arr.guestName);
                              }}
                              className={`h-7 px-2.5 rounded-lg text-white text-[11px] font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                                isSelected ? 'bg-emerald-600 ring-2 ring-emerald-400' : 'bg-emerald-600 hover:bg-emerald-700'
                              }`}
                            >
                              <LogIn className="w-3 h-3" />
                              <span>Check-In</span>
                              <kbd className="px-1 py-0.2 bg-emerald-700 rounded text-[8px] font-bold tabular-nums">Enter</kbd>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* =================================================================
             * PANEL 2: TODAY'S SCHEDULED DEPARTURES [2]
             * ================================================================= */}
            <div
              id="panel-departures"
              onClick={() => setFocusedPane('departures')}
              className={`flex-1 min-h-0 flex flex-col bg-white rounded-xl border transition-all ${
                focusedPane === 'departures'
                  ? 'border-purple-500 ring-2 ring-purple-500/80 shadow-md'
                  : 'border-slate-200/90 shadow-2xs hover:border-slate-300'
              } overflow-hidden`}
            >
              {/* Panel Header */}
              <div className="h-9 px-3 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between shrink-0 whitespace-nowrap select-none">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider transition-colors ${
                    focusedPane === 'departures' ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    2
                  </span>
                  <LogOut className="w-4 h-4 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 whitespace-nowrap">Scheduled Departures</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold tabular-nums">
                    {filteredDepartures.length}
                  </span>

                  {/* Segmented Filter Pills */}
                  <div className="hidden sm:flex items-center gap-0.5 bg-slate-200/70 p-0.5 rounded-lg ml-1.5">
                    {['ALL', 'DUE', 'CLEARED'].map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setDepartureFilter(f); setFocusedPane('departures'); }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                          departureFilter === f
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('/payments')}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>Folio Ledger</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Departures List */}
              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
                {filteredDepartures.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-4 text-center text-slate-400">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400 mb-1" />
                    <p className="text-xs font-semibold text-slate-600">No departures in this category</p>
                    <p className="text-[10px] text-slate-400">All check-outs are cleared</p>
                  </div>
                ) : (
                  filteredDepartures.map((dep, idx) => {
                    const isSelected = focusedPane === 'departures' && selectedDepartureIdx === idx;
                    const hasBalance = dep.balance > 0;
                    return (
                      <div
                        key={dep.id}
                        id={`row-departures-${idx}`}
                        onClick={() => {
                          setFocusedPane('departures');
                          setSelectedDepartureIdx(idx);
                        }}
                        className={`px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer border-l-4 ${
                          isSelected
                            ? 'bg-purple-50/70 border-l-purple-600 ring-1 ring-purple-500/20 shadow-2xs'
                            : 'hover:bg-slate-50 border-l-transparent'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 text-purple-900 flex items-center justify-center font-bold tabular-nums text-[11px] shrink-0 shadow-2xs">
                            {dep.roomNumber}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 truncate whitespace-nowrap">{dep.guestName}</span>
                            </div>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                              <span>{dep.roomType}</span>
                              <span>•</span>
                              <span className="tabular-nums">{dep.nightsStayed} Nights</span>
                              <span>•</span>
                              <span className="text-slate-600 tabular-nums">Out Today, {dep.checkOutTime || '11:00 AM'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            {hasBalance ? (
                              <span className="text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 tabular-nums whitespace-nowrap text-[10px]">Due ₹{dep.balance}</span>
                            ) : (
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 tabular-nums whitespace-nowrap text-[10px]">Cleared ₹0</span>
                            )}
                            <div className="text-[9px] text-slate-400 tabular-nums">Bill ₹{dep.billAmount}</div>
                          </div>

                          {hasBalance ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSettleModalDeparture(dep);
                              }}
                              className={`h-7 px-2.5 rounded-lg text-white text-[11px] font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                                isSelected ? 'bg-amber-600 ring-2 ring-amber-400' : 'bg-amber-500 hover:bg-amber-600'
                              }`}
                            >
                              <CreditCard className="w-3 h-3" />
                              <span>Settle</span>
                              <kbd className="px-1 py-0.2 bg-amber-700 rounded text-[8px] font-bold">S</kbd>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCheckOut(dep.id, dep.roomNumber);
                              }}
                              className={`h-7 px-2.5 rounded-lg text-white text-[11px] font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer whitespace-nowrap ${
                                isSelected ? 'bg-emerald-600 ring-2 ring-emerald-400' : 'bg-emerald-600 hover:bg-emerald-700'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              <span>Check-Out</span>
                              <kbd className="px-1 py-0.2 bg-emerald-700 rounded text-[8px] font-bold">Enter</kbd>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* =================================================================
             * PANEL 3: RECENT RESERVATIONS [3]
             * ================================================================= */}
            <div
              id="panel-bookings"
              onClick={() => setFocusedPane('bookings')}
              className={`flex-1 min-h-0 flex flex-col bg-white rounded-xl border transition-all ${
                focusedPane === 'bookings'
                  ? 'border-blue-500 ring-2 ring-blue-500/80 shadow-md'
                  : 'border-slate-200/90 shadow-2xs hover:border-slate-300'
              } overflow-hidden`}
            >
              {/* Panel Header */}
              <div className="h-9 px-3 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between shrink-0 whitespace-nowrap select-none">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider transition-colors ${
                    focusedPane === 'bookings' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    3
                  </span>
                  <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 whitespace-nowrap">Recent Reservations</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold tabular-nums">
                    {filteredBookings.length}
                  </span>

                  {/* Segmented Filter Pills */}
                  <div className="hidden sm:flex items-center gap-0.5 bg-slate-200/70 p-0.5 rounded-lg ml-1.5">
                    {['ALL', 'OTA', 'DIRECT'].map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setBookingFilter(f); setFocusedPane('bookings'); }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                          bookingFilter === f
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNewBookingModal(true)}
                  className="h-6 px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" />
                  <span>+ New</span>
                  <kbd className="px-1 py-0.2 bg-blue-700 rounded text-[8px] font-bold">F2</kbd>
                </button>
              </div>

              {/* Bookings List */}
              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
                {filteredBookings.map((bk, idx) => {
                  const isSelected = focusedPane === 'bookings' && selectedBookingIdx === idx;
                  return (
                    <div
                      key={bk.id}
                      id={`row-bookings-${idx}`}
                      onClick={() => {
                        setFocusedPane('bookings');
                        setSelectedBookingIdx(idx);
                        setSelectedBookingDetails(bk);
                      }}
                      className={`px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer border-l-4 ${
                        isSelected
                          ? 'bg-blue-50/70 border-l-blue-600 ring-1 ring-blue-500/20 shadow-2xs'
                          : 'hover:bg-slate-50 border-l-transparent'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 hover:text-indigo-600 transition-colors truncate whitespace-nowrap">{bk.guestName}</span>
                          <span className="text-[10px] text-slate-400 tabular-nums whitespace-nowrap">{bk.id}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                          <span>{bk.roomType}</span>
                          <span>•</span>
                          <span className="font-semibold text-slate-700 tabular-nums">
                            {todayFormatted} → {bk.checkOut}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-right">
                          <div className="font-extrabold text-slate-900 tabular-nums whitespace-nowrap">₹{bk.amount?.toLocaleString('en-IN') || bk.amount}</div>
                          <div className="text-[9px] text-slate-400 whitespace-nowrap">{bk.source}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap ${bk.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                          {bk.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* =================================================================
             * PANEL 4: CRITICAL STOCK & DEFECTS ALERTS [4]
             * ================================================================= */}
            <div
              id="panel-alerts"
              onClick={() => setFocusedPane('alerts')}
              className={`flex-1 min-h-0 flex flex-col bg-white rounded-xl border transition-all ${
                focusedPane === 'alerts'
                  ? 'border-amber-500 ring-2 ring-amber-500/80 shadow-md'
                  : 'border-slate-200/90 shadow-2xs hover:border-slate-300'
              } overflow-hidden`}
            >
              {/* Panel Header */}
              <div className="h-9 px-3 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between shrink-0 whitespace-nowrap select-none">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider transition-colors ${
                    focusedPane === 'alerts' ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    4
                  </span>
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 whitespace-nowrap">Stock & Defect Alerts</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold tabular-nums">
                    {combinedAlerts.length}
                  </span>

                  {/* Segmented Filter Pills */}
                  <div className="hidden sm:flex items-center gap-0.5 bg-slate-200/70 p-0.5 rounded-lg ml-1.5">
                    {['ALL', 'STOCK', 'DEFECTS'].map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setAlertFilter(f); setFocusedPane('alerts'); }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                          alertFilter === f
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('/inventory')}
                    className="text-[10px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Inventory →
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => navigate('/maintenance')}
                    className="text-[10px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Repairs →
                  </button>
                </div>
              </div>

              {/* Alerts List */}
              <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
                {combinedAlerts.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-4 text-center text-slate-400">
                    <CheckCircle2 className="w-7 h-7 text-emerald-500 mb-1" />
                    <p className="text-xs font-semibold text-slate-600">Zero pending alerts</p>
                    <p className="text-[10px] text-slate-400">All materials and defect tickets are cleared</p>
                  </div>
                ) : (
                  combinedAlerts.map((item, idx) => {
                    const isSelected = focusedPane === 'alerts' && selectedAlertIdx === idx;
                    return (
                      <div
                        key={item.id}
                        id={`row-alerts-${idx}`}
                        onClick={() => {
                          setFocusedPane('alerts');
                          setSelectedAlertIdx(idx);
                        }}
                        className={`px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer border-l-4 ${
                          isSelected
                            ? 'bg-amber-50/70 border-l-amber-600 ring-1 ring-amber-500/20 shadow-2xs'
                            : 'hover:bg-slate-50 border-l-transparent'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            item.severity === 'Critical' ? 'bg-rose-500 ring-2 ring-rose-200' : 'bg-amber-500 ring-2 ring-amber-200'
                          }`} />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate whitespace-nowrap">{item.title}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5 truncate whitespace-nowrap">{item.subtitle}</div>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1.5">
                          {item.type === 'STOCK' ? (
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setPoModalItem(item.raw); }}
                              className="h-6 px-2 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[10px] font-bold shadow-2xs active:scale-95 cursor-pointer whitespace-nowrap flex items-center gap-1"
                            >
                              <span>Create PO</span>
                              <kbd className="px-1 py-0.2 bg-slate-100 text-slate-600 rounded text-[8px] font-bold">P</kbd>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setTicketModalItem(item.raw); }}
                              className="h-6 px-2 rounded-md bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 text-[10px] font-bold shadow-2xs active:scale-95 cursor-pointer whitespace-nowrap flex items-center gap-1"
                            >
                              <span>View Ticket</span>
                              <kbd className="px-1 py-0.2 bg-indigo-50 text-indigo-700 rounded text-[8px] font-bold">Enter</kbd>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>

        {/* -------------------------------------------------------------------
         * RIGHT: DEDICATED PHOTO-RICH LIVE AD & PARTNER SHOWCASE RAIL (Width 270px-295px)
         * ------------------------------------------------------------------- */}
        <aside id="dashboard-live-ad-rail" className="w-[270px] xl:w-[295px] shrink-0 h-full flex flex-col gap-2 overflow-hidden select-none">
          
          {/* Ad Slot 1: Photo-Rich Live Rotating Hero Banner Card */}
          {activeHeroAd && (
            <div
              onMouseEnter={() => setIsAdPaused(true)}
              onMouseLeave={() => setIsAdPaused(false)}
              className="h-[210px] shrink-0 rounded-2xl relative overflow-hidden shadow-xs group transition-all duration-300 flex flex-col justify-between p-3 select-none"
            >
              {/* High-Resolution Photo Background */}
              <img
                src={activeHeroAd.imageUrl || FALLBACK_AD_BANNER_SVG}
                alt={activeHeroAd.title}
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_AD_BANNER_SVG) {
                    e.currentTarget.src = FALLBACK_AD_BANNER_SVG;
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Dark Gradient Overlay for Crisp Text Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-900/40 pointer-events-none" />

              {/* Top Sponsor & Control Bar */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                  </span>
                  <span className="text-[9px] font-black tracking-wider uppercase text-white whitespace-nowrap">
                    PARTNER OFFER • LIVE
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-white/20 backdrop-blur-xs text-[8.5px] font-bold text-white/90 truncate max-w-[85px]">
                    {activeHeroAd.category || 'Hospitality'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveHeroAdIdx(prev => (prev - 1 + activeHeroAds.length) % activeHeroAds.length)}
                    className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/90 transition-colors cursor-pointer"
                    title="Previous Campaign"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveHeroAdIdx(prev => (prev + 1) % activeHeroAds.length)}
                    className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/90 transition-colors cursor-pointer"
                    title="Next Campaign"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Campaign Content */}
              <div className="relative z-10 mt-1 min-w-0">
                <span className="text-[10px] text-white/80 font-bold block truncate">{activeHeroAd.sponsor}</span>
                <h4 className="text-xs font-black leading-tight text-white mt-0.5 line-clamp-1">{activeHeroAd.title}</h4>
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/90 backdrop-blur-xs text-white text-[9.5px] font-black shadow-xs my-0.5 truncate max-w-full">
                  <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                  <span className="truncate">{activeHeroAd.metric || activeHeroAd.badge || 'Verified Partner Offer'}</span>
                </div>
                <p className="text-[10px] text-white/85 leading-snug line-clamp-2 mt-0.5">{activeHeroAd.subtitle}</p>
              </div>

              {/* Bottom CTA Bar & Dot Indicators */}
              <div className="relative z-10 flex items-center justify-between pt-1 border-t border-white/20">
                {/* Dots */}
                <div className="flex items-center gap-1">
                  {activeHeroAds.map((ad, i) => (
                    <button
                      key={ad.id || i}
                      type="button"
                      onClick={() => setActiveHeroAdIdx(i)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        safeHeroIdx === i ? 'w-4 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'
                      }`}
                      title={ad.title}
                    />
                  ))}
                </div>

                {/* Action Button */}
                <button
                  id="hero-ad-cta"
                  type="button"
                  onClick={() => setActivePromoModal(activeHeroAd)}
                  className="h-6 px-2.5 rounded-lg font-bold text-[10px] bg-white text-slate-900 hover:bg-slate-100 shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1"
                >
                  <span>{activeHeroAd.ctaText || 'Claim Offer →'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Ad Slot 2: Compact Secondary Partner Card */}
          {secondaryAd && (
            <div className="h-[105px] shrink-0 bg-white border border-slate-200/90 rounded-xl p-2.5 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-all overflow-hidden relative group">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                  {secondaryAd.badge || secondaryAd.category || 'PARTNER DEAL'}
                </span>
                <span className="text-[10px] font-extrabold text-emerald-700 tabular-nums">
                  {secondaryAd.metric || secondaryAd.price || 'Exclusive Offer'}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 min-w-0">
                {secondaryAd.imageUrl && (
                  <img
                    src={secondaryAd.imageUrl}
                    alt=""
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_AD_BANNER_SVG) {
                        e.currentTarget.src = FALLBACK_AD_BANNER_SVG;
                      }
                    }}
                    className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h5 className="text-[11px] font-bold text-slate-900 leading-tight truncate">{secondaryAd.title}</h5>
                  <p className="text-[9.5px] text-slate-500 leading-snug line-clamp-1 mt-0.5">{secondaryAd.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-[9px] text-slate-400 font-semibold truncate max-w-[120px]">{secondaryAd.sponsor}</span>
                <button
                  type="button"
                  onClick={() => setActivePromoModal(secondaryAd)}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>{secondaryAd.ctaText || 'Explore Deal →'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Ad Slot 3: Quick Operational Ticker / Live Hotel Feed */}
          <div className="flex-1 min-h-0 bg-white border border-slate-200/90 rounded-xl p-2.5 flex flex-col shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-800">HOTEL LIVE PULSE</span>
              </div>
              <span className="text-[9px] font-bold text-slate-400 tabular-nums">AUTO-SYNC</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
              {LIVE_FEED_ITEMS.map(feed => (
                <div key={feed.id} className="text-[10.5px] leading-tight text-slate-600 p-1.5 rounded-lg bg-slate-50/70 border border-slate-100 flex items-start gap-1.5">
                  <span className="text-[9px] font-extrabold text-slate-400 shrink-0 tabular-nums mt-0.5">{feed.time}</span>
                  <span className="flex-1 min-w-0 line-clamp-2 font-medium text-slate-700">{feed.text}</span>
                </div>
              ))}
            </div>
          </div>

        </aside>
      </div>

      {/* =======================================================================
       * 4. BOTTOM KEYBOARD SHORTCUT DOCK (Crisp Single Line, Height 28px)
       * ======================================================================= */}
      <footer className="h-7 px-3 bg-white border border-slate-200/90 rounded-xl shadow-2xs flex items-center justify-between text-xs shrink-0 select-none overflow-hidden">
        <div className="flex items-center gap-3 overflow-hidden text-[11px] font-semibold text-slate-600 whitespace-nowrap">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">SHORTCUTS:</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[9px] font-bold tabular-nums">1-4</kbd>
            <span>Focus Panels</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[9px] font-bold">↑↓</kbd>
            <span>Navigate Rows</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[9px] font-bold">←→</kbd>
            <span>Filter Tabs</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9px] font-bold">Enter</kbd>
            <span>Action</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-bold">S</kbd>
            <span>Settle Folio</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[9px] font-bold">P</kbd>
            <span>Create PO</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 text-[9px] font-bold">F2</kbd>
            <span>New Booking</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9px] font-bold">F4</kbd>
            <span>Check-In</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[9px] font-bold">/</kbd>
            <span>Search</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[9px] font-bold">Esc</kbd>
            <span>Close</span>
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] text-slate-400 font-bold whitespace-nowrap">
          <span>Moliaan Workstation v2.6</span>
        </div>
      </footer>

      {/* =======================================================================
       * MODAL 1: HELP CHEATSHEET MODAL (F1)
       * ======================================================================= */}
      {showHelpModal && (
        <div id="modal-help-cheatsheet" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Keyboard Shortcuts & Workstation Guide</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 grid grid-cols-2 gap-2 max-h-[70vh] overflow-y-auto text-xs">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-[10px] tabular-nums">1 - 4</kbd>
                  <span>Panel Switch</span>
                </div>
                <p className="text-[11px] text-slate-500">Jump focus to [1] Arrivals, [2] Departures, [3] Bookings, or [4] Defects.</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-[10px] tabular-nums">Tab</kbd>
                  <span>Cycle Panels</span>
                </div>
                <p className="text-[11px] text-slate-500">Cycle active panel focus forward (or Shift+Tab backward).</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded font-bold text-[10px] tabular-nums">↑ / ↓</kbd>
                  <span>Select Row</span>
                </div>
                <p className="text-[11px] text-slate-500">Move row selection cursor smoothly up and down in active panel.</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded font-bold text-[10px] tabular-nums">← / →</kbd>
                  <span>Cycle Filters</span>
                </div>
                <p className="text-[11px] text-slate-500">Cycle filter tabs in active panel (ALL / PENDING / VIP etc.).</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] tabular-nums">Enter</kbd>
                  <span>Primary Action</span>
                </div>
                <p className="text-[11px] text-slate-500">Check-In guest / Check-Out cleared / View ticket.</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[10px] tabular-nums">S</kbd>
                  <span>Settle Folio</span>
                </div>
                <p className="text-[11px] text-slate-500">Open fast bill settlement on departure with due balance.</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-bold text-[10px] tabular-nums">F2</kbd>
                  <span>New Booking</span>
                </div>
                <p className="text-[11px] text-slate-500">Fast modal to log Walk-in or OTA reservations.</p>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] tabular-nums">F4</kbd>
                  <span>Express Check-In</span>
                </div>
                <p className="text-[11px] text-slate-500">1-click guest check-in & keycard assignment drawer.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="h-8 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-2xs"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 2: FAST NEW BOOKING MODAL (F2)
       * ======================================================================= */}
      {showNewBookingModal && (
        <div id="modal-new-booking" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBookingSubmit}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">New Reservation Entry (F2)</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewBookingModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Guest Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newBooking.guestName}
                    onChange={(e) => setNewBooking({ ...newBooking, guestName: e.target.value })}
                    placeholder="e.g. Ramesh Gupta"
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Mobile Phone *</label>
                  <input
                    type="text"
                    required
                    value={newBooking.phone}
                    onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })}
                    placeholder="+91 98231 00000"
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Room Category</label>
                  <select
                    value={newBooking.roomType}
                    onChange={(e) => setNewBooking({ ...newBooking, roomType: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                  >
                    <option value="Deluxe King">Deluxe King (₹3,200/N)</option>
                    <option value="Executive Suite">Executive Suite (₹4,800/N)</option>
                    <option value="Standard Twin">Standard Twin (₹2,400/N)</option>
                    <option value="Presidential Suite">Presidential Suite (₹7,500/N)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Booking Channel / Source</label>
                  <select
                    value={newBooking.source}
                    onChange={(e) => setNewBooking({ ...newBooking, source: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                  >
                    <option value="Direct Web">Direct Web Booking</option>
                    <option value="Walk-In">Front Desk Walk-In</option>
                    <option value="MakeMyTrip">MakeMyTrip</option>
                    <option value="Booking.com">Booking.com</option>
                    <option value="Agoda">Agoda</option>
                    <option value="Corporate Desk">Corporate Desk</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Check-In Date</label>
                  <input
                    type="date"
                    value={newBooking.checkIn}
                    onChange={(e) => setNewBooking({ ...newBooking, checkIn: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Check-Out Date</label>
                  <input
                    type="date"
                    value={newBooking.checkOut}
                    onChange={(e) => setNewBooking({ ...newBooking, checkOut: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Total Stay Amount (₹)</label>
                  <input
                    type="number"
                    value={newBooking.amount}
                    onChange={(e) => setNewBooking({ ...newBooking, amount: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white tabular-nums font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Advance Received (₹)</label>
                  <input
                    type="number"
                    value={newBooking.advancePaid}
                    onChange={(e) => setNewBooking({ ...newBooking, advancePaid: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white tabular-nums font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewBookingModal(false)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirm Reservation</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =======================================================================
       * MODAL 3: EXPRESS CHECK-IN DRAWER (F4)
       * ======================================================================= */}
      {showExpressCheckInModal && (
        <div id="modal-express-checkin" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LogIn className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Express Check-In Drawer (F4)</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowExpressCheckInModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
              {arrivals.filter(a => a.status !== 'Checked-In').length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-slate-800">All Today's Guests Are Checked In</p>
                  <p className="text-xs text-slate-500">No pending arrivals awaiting key handover.</p>
                </div>
              ) : (
                arrivals
                  .filter(a => a.status !== 'Checked-In')
                  .map((arr) => (
                    <div key={arr.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{arr.guestName}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <span className="tabular-nums font-bold text-slate-700">Room {arr.roomNumber === 'Unassigned' ? '102 (Auto Assign)' : arr.roomNumber}</span>
                          <span>•</span>
                          <span>{arr.roomType}</span>
                          <span>•</span>
                          <span className="px-1.5 py-0.2 bg-slate-100 rounded text-slate-600 font-semibold">{arr.channel}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleCheckIn(arr.id, arr.roomNumber, arr.guestName);
                          setShowExpressCheckInModal(false);
                        }}
                        className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer"
                      >
                        <Key className="w-3.5 h-3.5" />
                        <span>Issue Key & Check In</span>
                      </button>
                    </div>
                  ))
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowExpressCheckInModal(false)}
                className="h-8 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 4: SETTLE FOLIO BALANCE MODAL (S)
       * ======================================================================= */}
      {settleModalDeparture && (
        <div id="modal-settle-folio" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-sm">Settle Folio Bill</h3>
              </div>
              <button
                type="button"
                onClick={() => setSettleModalDeparture(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                <div className="text-[11px] font-semibold text-amber-700">Guest & Room Details</div>
                <div className="text-sm font-extrabold text-amber-950 mt-0.5">
                  {settleModalDeparture.guestName} • Room {settleModalDeparture.roomNumber}
                </div>
                <div className="text-xs font-bold text-amber-800 mt-2 flex justify-between">
                  <span>Outstanding Folio Balance:</span>
                  <span className="text-base text-rose-700 tabular-nums font-black">₹{settleModalDeparture.balance}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Select Settlement Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Cash', 'Credit Card'].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSettlementMode(m)}
                      className={`h-9 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                        settlementMode === m
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSettleModalDeparture(null)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSettleBillSubmit}
                className="h-8 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Mark Paid & Clear Folio</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 5: SHIFT CLOSE MODAL (F12)
       * ======================================================================= */}
      {showShiftCloseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-slate-900 text-sm">Shift Handover & Cash Balancing (F12)</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowShiftCloseModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-purple-900">
                <div className="text-[11px] font-semibold text-purple-700">Active Shift Session</div>
                <div className="text-sm font-extrabold text-purple-950 mt-0.5">
                  Rahul Sharma (Lead GM) • Morning Shift
                </div>
                <div className="mt-2 text-xs flex justify-between">
                  <span className="text-purple-700">Shift Opening Float:</span>
                  <span className="font-bold text-purple-950 tabular-nums">₹5,000</span>
                </div>
                <div className="text-xs flex justify-between">
                  <span className="text-purple-700">Total Cash Collections:</span>
                  <span className="font-bold text-purple-950 tabular-nums">₹19,000</span>
                </div>
                <div className="text-xs font-bold text-purple-900 pt-1 border-t border-purple-200 flex justify-between items-center">
                  <span>Current Physical Cash in Drawer:</span>
                  <span className="text-emerald-700 font-black text-base tabular-nums">₹24,000</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Handover Notes for Next Shift Cashier</label>
                <textarea
                  rows={2}
                  defaultValue="Room 204 keys held at reception. ₹24,000 physically counted and verified."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowShiftCloseModal(false)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  notify('Shift closed successfully! Handover receipt logged in Cash Register.', 'success');
                  setShowShiftCloseModal(false);
                }}
                className="h-8 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Verify & Close Shift</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 6: DEFECT TICKET MODAL
       * ======================================================================= */}
      {ticketModalItem && (
        <div id="modal-view-ticket" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-slate-900 text-sm">Maintenance Ticket #{ticketModalItem.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setTicketModalItem(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-200">
                <div className="font-bold text-orange-900 text-sm">Room {ticketModalItem.roomNumber} - {ticketModalItem.issue}</div>
                <div className="text-[11px] text-orange-700 mt-1">
                  Reported at {ticketModalItem.reportedTime} • Priority: {ticketModalItem.priority}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Assigned Technician</label>
                <input
                  type="text"
                  id="tech-input"
                  defaultValue={ticketModalItem.technician}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Status Update</label>
                <select
                  id="status-select"
                  defaultValue={ticketModalItem.status}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="Pending Tech">Pending Technician</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved & Cleared</option>
                </select>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTicketModalItem(null)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const sel = document.getElementById('status-select');
                  const tech = document.getElementById('tech-input');
                  handleUpdateTicketStatus(ticketModalItem.id, sel?.value || 'Resolved', tech?.value);
                }}
                className="h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold active:scale-95 cursor-pointer"
              >
                Update Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 7: CREATE PO MODAL
       * ======================================================================= */}
      {poModalItem && (
        <div id="modal-create-po" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Create Purchase Order (PO)</h3>
              </div>
              <button
                type="button"
                onClick={() => setPoModalItem(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-900">{poModalItem.item}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Supplier: {poModalItem.supplier} • Stock: {poModalItem.currentStock} {poModalItem.unit}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Reorder Quantity</label>
                <input
                  type="number"
                  id="po-qty-input"
                  defaultValue={poModalItem.reorderLevel * 2}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs tabular-nums font-bold"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPoModalItem(null)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const qty = document.getElementById('po-qty-input')?.value || 50;
                  handleDispatchPO(poModalItem.id, qty);
                }}
                className="h-8 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold active:scale-95 cursor-pointer"
              >
                Dispatch PO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 8: RESERVATION DETAILS MODAL
       * ======================================================================= */}
      {selectedBookingDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Booking Voucher #{selectedBookingDetails.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingDetails(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200">
                <div className="text-sm font-extrabold text-slate-900">{selectedBookingDetails.guestName}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Channel: {selectedBookingDetails.source} • Status: {selectedBookingDetails.status}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block">Room Category</span>
                  <span className="font-bold text-slate-800">{selectedBookingDetails.roomType}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block">Stay Schedule</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {selectedBookingDetails.checkIn} → {selectedBookingDetails.checkOut}
                  </span>
                </div>
              </div>

              {selectedBookingDetails.createdAt && (
                <div className="px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Booking Created</span>
                  <span className="tabular-nums font-bold text-slate-800">{selectedBookingDetails.createdAt}</span>
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Billing</span>
                  <span className="text-base font-extrabold tabular-nums text-slate-900">
                    ₹{selectedBookingDetails.amount?.toLocaleString('en-IN') || selectedBookingDetails.amount}
                  </span>
                </div>
                <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                  Guaranteed
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  notify(`Printing guest folio for ${selectedBookingDetails.guestName}...`, 'info');
                  window.print();
                }}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 active:scale-95 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Folio</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedBookingDetails(null)}
                className="h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold active:scale-95 cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
       * MODAL 9: SPONSOR / PARTNER OFFER MODAL (From Live Ad Rail Clicks)
       * ======================================================================= */}
      {activePromoModal && (
        <div id="modal-promo-offer" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Top Photo Banner */}
            <div className="relative h-32 w-full bg-slate-900 overflow-hidden">
              <img
                src={activePromoModal.imageUrl || FALLBACK_AD_BANNER_SVG}
                alt={activePromoModal.title || 'Partner Offer'}
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_AD_BANNER_SVG) {
                    e.currentTarget.src = FALLBACK_AD_BANNER_SVG;
                  }
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent pointer-events-none" />
              
              <div className="absolute top-3 right-3 z-10">
                <button
                  type="button"
                  onClick={() => setActivePromoModal(null)}
                  className="w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="absolute bottom-2.5 left-4 right-4 z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/90 text-white font-extrabold text-[10px] tracking-wider uppercase">
                    OFFICIAL PARTNER
                  </span>
                  <span className="text-xs font-bold text-white/90">
                    {activePromoModal.sponsor || 'Hospitality Partner Network'}
                  </span>
                </div>
                {activePromoModal.category && (
                  <span className="px-2 py-0.5 rounded bg-white/20 text-white text-[10px] font-semibold">
                    {activePromoModal.category}
                  </span>
                )}
              </div>
            </div>

            <div className="p-4 space-y-3 text-xs max-h-[60vh] overflow-y-auto">
              <div>
                <h3 className="text-base font-black text-slate-900 leading-tight">
                  {activePromoModal.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {activePromoModal.details || activePromoModal.subtitle}
                </p>
              </div>

              {/* Value Metric Highlight */}
              {activePromoModal.metric && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-900">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="font-extrabold text-xs">
                    {activePromoModal.metric}
                  </div>
                </div>
              )}

              {/* Estimated Business ROI & Impact */}
              {activePromoModal.roi && (
                <div className="p-2.5 bg-blue-50/70 rounded-xl border border-blue-200 text-blue-900 text-[11px] leading-relaxed">
                  <span className="font-bold block text-[10px] text-blue-700 uppercase tracking-wider mb-0.5">
                    Estimated Business ROI &amp; Value Impact
                  </span>
                  {activePromoModal.roi}
                </div>
              )}

              {/* Exclusive Voucher Code with 1-Click Copy */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Exclusive Voucher Code</span>
                  <span className="text-sm font-mono font-black text-indigo-700">{activePromoModal.code || 'MOLIAAN-PARTNER-VIP'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activePromoModal.code || 'MOLIAAN-PARTNER-VIP');
                    notify(`Promo code ${activePromoModal.code || 'MOLIAAN-PARTNER-VIP'} copied to clipboard!`, 'success');
                  }}
                  className="h-7 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-2xs active:scale-95 cursor-pointer"
                >
                  Copy Code
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActivePromoModal(null)}
                className="h-8 px-4 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Close (Esc)
              </button>
              <button
                id="btn-promo-apply"
                type="button"
                onClick={() => {
                  notify(`Request submitted for ${activePromoModal.title}! A partner specialist will contact your front desk within 2 hours.`, 'success');
                  setActivePromoModal(null);
                  if (activePromoModal.targetRoute) {
                    navigate(activePromoModal.targetRoute);
                  }
                }}
                className="h-8 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply / Request Callback</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
