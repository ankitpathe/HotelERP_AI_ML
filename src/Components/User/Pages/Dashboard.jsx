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
    <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-[#f4f6fa] flex flex-col gap-4 select-none">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-16 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold animate-in slide-in-from-top-3 duration-150 border border-slate-200 bg-white">
          {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          {notification.type === 'info' && <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />}
          <span className="text-slate-800">{notification.message}</span>
        </div>
      )}

      {/* =======================================================================
       * 1. TOP ROW: 4 HERO KPI CARDS
       * ======================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 shrink-0">
        {/* KPI 1: Room Occupancy */}
        <div
          onClick={() => navigate('/front-desk')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <BedDouble className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Room Occupancy</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">
                {roomMetrics?.occupied?.percentage || 13}% Active
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              {roomMetrics?.occupied?.count || 8} / {roomMetrics?.total || 60}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
              {roomMetrics?.available?.count || 42} Ready • 18 Reserved
            </div>
          </div>
        </div>

        {/* KPI 2: Today's Revenue */}
        <div
          onClick={() => navigate('/reports')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Today's Revenue</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-bold">
                +12% vs yday
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              ₹{financials?.roomRevenue?.amount?.toLocaleString('en-IN') || '26,400'}
            </div>
            {/* Green Sparkline Curve */}
            <div className="mt-1 flex items-center">
              <svg viewBox="0 0 100 16" className="w-24 h-3.5 fill-none stroke-emerald-500 stroke-[2.2]">
                <path d="M0 12 Q 25 15, 45 8 T 75 4 T 100 2" />
              </svg>
            </div>
          </div>
        </div>

        {/* KPI 3: Restaurant Pos Sales */}
        <div
          onClick={() => navigate('/restaurant-pos')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Utensils className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Restaurant Pos Sales</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[11px] font-bold">
                +8%
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              ₹{financials?.restaurantRevenue?.amount?.toLocaleString('en-IN') || '18,750'}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
              14 Tables • 42 KOTs
            </div>
          </div>
        </div>

        {/* KPI 4: Total Collections */}
        <div
          onClick={() => navigate('/payments')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Collections</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold">
                Shift Received
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              ₹{financials?.totalBilling?.amount?.toLocaleString('en-IN') || '47,320'}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
              ₹24,000 Cash • ₹23,320 UPI
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================================
       * 2. SECOND ROW: 4 SECONDARY METRIC CARDS
       * ======================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 shrink-0">
        {/* Metric 1: Today's Bookings */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Today's Bookings</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[10.5px] font-bold">
                +20%
              </span>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">12</div>
            <div className="text-[10.5px] text-slate-400 font-medium">8 Check-in • 4 Check-out</div>
          </div>
        </div>

        {/* Metric 2: In-House Guests */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">In-House Guests</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10.5px] font-bold">
                Stay Over
              </span>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">8</div>
            <div className="text-[10.5px] text-slate-400 font-medium">Family • Corporate</div>
          </div>
        </div>

        {/* Metric 3: Pending Tasks */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Pending Tasks</span>
              <button
                type="button"
                onClick={() => navigate('/housekeeping')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">5</div>
            <div className="text-[10.5px] text-slate-400 font-medium">Check-Out • Cleaning</div>
          </div>
        </div>

        {/* Metric 4: Maintenance */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Maintenance</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10.5px] font-bold">
                Action Required
              </span>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">2</div>
            <div className="text-[10.5px] text-slate-400 font-medium">AC • Water Heater</div>
          </div>
        </div>
      </section>

      {/* =======================================================================
       * 3. MIDDLE SECTION: 3 COLUMNS (Room Activity, Upcoming Reservations, Ads & Live Pulse)
       * ======================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 shrink-0">
        
        {/* Column 1 (lg:col-span-5): Room Activity & Arrivals */}
        <div id="panel-arrivals" className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Room Activity & Arrivals</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer">
                  <span>All</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
                <button
                  type="button"
                  id="btn-arrivals-checkin"
                  onClick={() => setShowExpressCheckInModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Check-In</span>
                  <kbd className="ml-1 px-1 py-0.2 rounded bg-blue-700/80 text-[9px] font-mono">F4</kbd>
                </button>
              </div>
            </div>

            {/* Quick Status Sub-Bar (4 pills) */}
            <div className="grid grid-cols-4 gap-2 p-2 bg-slate-50/80 rounded-xl border border-slate-100 mb-3 text-center">
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <UserCheck className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-tight">3</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Expected Arrivals</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-emerald-700 block leading-tight">All</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Checked-In</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-tight">5</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Checked-Out</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-emerald-700 block leading-tight">12</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">In House</span>
                </div>
              </div>
            </div>

            {/* Arrivals Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10.5px] font-bold text-slate-400 uppercase">
                    <th className="pb-2 font-medium">#</th>
                    <th className="pb-2 font-medium">Guest Name</th>
                    <th className="pb-2 font-medium">Room No.</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { num: '01', initials: 'VR', color: 'bg-purple-100 text-purple-700', name: 'Vikramaditya Roy', tag: 'Executive Suite • Family Trip', room: '104' },
                    { num: '02', initials: 'DS', color: 'bg-orange-100 text-orange-700', name: 'Dr. Sunita Deshmukh', tag: 'Deluxe King • Medical', room: '208' },
                    { num: '03', initials: 'AS', color: 'bg-amber-100 text-amber-700', name: 'Amitabh Sen & Family', tag: 'Family Suite • Booking.com', room: '305' },
                    { num: '04', initials: 'KC', color: 'bg-indigo-100 text-indigo-700', name: 'Kavita Chawla', tag: 'Standard Twin • Agoda', room: '112' }
                  ].map((row) => (
                    <tr key={row.num} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 text-slate-400 font-mono text-[11px]">{row.num}</td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-full ${row.color} font-bold text-[10px] flex items-center justify-center shrink-0`}>
                            {row.initials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 leading-tight">{row.name}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{row.tag}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 font-bold text-slate-800">{row.room}</td>
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                          <Check className="w-3 h-3" />
                          Checked-In
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate('/front-desk')}
                          className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 mt-2">
            <button
              type="button"
              onClick={() => navigate('/front-desk')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All Arrivals</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Column 2 (lg:col-span-3): Upcoming Reservations */}
        <div id="panel-departures" className="lg:col-span-3 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Upcoming Reservations →</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/reservations')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            {/* List */}
            <div className="space-y-3">
              {[
                { date: '24', month: 'Nov', color: 'text-purple-600 bg-purple-50', name: 'Rajesh Agarwal', room: 'Executive Suite • 2 Nights', status: 'Due ₹1,450', statusType: 'due', time: 'Today, 11:00 AM' },
                { date: '08', month: 'Nov', color: 'text-blue-600 bg-blue-50', name: 'Col. Sanjeev Bakshi', room: 'Executive Suite • 3 Nights', status: 'Cleared ✓', statusType: 'cleared' },
                { date: '10', month: 'Nov', color: 'text-indigo-600 bg-indigo-50', name: 'Meera & Deepak Singhania', room: 'Presidential Suite • 1 Nights', status: 'Due ₹2,100', statusType: 'due', time: 'Today, 06:00 PM' },
                { date: '15', month: 'Nov', color: 'text-purple-600 bg-purple-50', name: 'Anand Verma', room: 'Standard Single • 4 Nights', status: 'Due ₹2,100', statusType: 'due' }
              ].map((res, i) => (
                <div key={i} className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className={`w-10 h-10 rounded-xl ${res.color} flex flex-col items-center justify-center font-bold shrink-0 text-center`}>
                    <span className="text-xs leading-none font-black">{res.date}</span>
                    <span className="text-[9px] uppercase leading-none mt-0.5 font-medium">{res.month}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900 truncate">{res.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium truncate">{res.room}</div>
                  </div>
                  <div className="text-right shrink-0">
                    {res.statusType === 'cleared' ? (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        Cleared ✓
                      </span>
                    ) : (
                      <>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                          {res.status}
                        </span>
                        {res.time && <div className="text-[9px] text-slate-400 mt-0.5">{res.time}</div>}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3 (lg:col-span-4): Live Ad + Hotel Live Pulse */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Ad Slot: 300TC Egyptian Hotel Linen Supply */}
          <div className="relative h-[175px] rounded-2xl overflow-hidden p-4 flex flex-col justify-between text-white shadow-xs group">
            <img
              src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
              alt="Hotel Linen Supply"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-900/30" />
            <div className="relative z-10 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-white">Partner Offer • Live</span>
            </div>
            <div className="relative z-10">
              <h4 className="text-sm font-black leading-tight text-white">300TC Egyptian Hotel Linen Supply</h4>
              <p className="text-[10px] text-slate-300 font-medium mt-0.5">Premium Quality • Long Lasting • Hotel Grade</p>
              <button
                type="button"
                onClick={() => setActivePromoModal({ title: '300TC Egyptian Linen', ctaText: 'Claim 15% Partner Discount' })}
                className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Know More</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Hotel Live Pulse */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-900">Hotel Live Pulse</span>
              </div>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                <span>AUTO-SYNC</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2 text-xs">
                <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">12:30 PM</span>
                <div className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <BedDouble className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-[11px] font-medium leading-tight">Room 104 guest checked in via MakeMyTrip</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">12:15 PM</span>
                <div className="w-5 h-5 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Utensils className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-[11px] font-medium leading-tight">Table 12 served KOT #42 Paneer Butter Masala</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">11:45 AM</span>
                <div className="w-5 h-5 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-[11px] font-medium leading-tight">Shift cash drawer verified at ₹24,000 by GM</span>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* =======================================================================
       * 4. BOTTOM SECTION: 2 CARDS (Recent Reservations & Alerts)
       * ======================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 shrink-0">
        
        {/* Left: Recent Reservations (lg:col-span-8) */}
        <div id="panel-bookings" className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Recent Reservations</h3>
                <span className="px-2 py-0.2 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">5</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                  {['All', 'OTA', 'Direct'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookingFilter(f.toUpperCase())}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                        bookingFilter === f.toUpperCase() || (f === 'All' && bookingFilter === 'ALL')
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewBookingModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ New</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10.5px] font-bold text-slate-400 uppercase">
                    <th className="pb-2 font-medium">Guest Name</th>
                    <th className="pb-2 font-medium">Booking No.</th>
                    <th className="pb-2 font-medium">Check-In</th>
                    <th className="pb-2 font-medium">Check-Out</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { name: 'Harish Choudhury', bkg: 'BK-9024', in: '10 Nov 2026', out: '- 20 Oct 2028', amt: '₹11,400', status: 'Confirmed', statusColor: 'bg-emerald-50 text-emerald-700' },
                    { name: 'Shalini Saxena', bkg: 'BK-9023', in: '10 Nov 2026', out: '- 19 Oct 2028', amt: '₹4,800', status: 'Guaranteed', statusColor: 'bg-blue-50 text-blue-700' },
                    { name: 'Tarun Joshi', bkg: 'BK-9022', in: '10 Nov 2026', out: '- 22 Oct 2026', amt: '₹32,500', status: 'Checked-In', statusColor: 'bg-blue-50 text-blue-700' },
                    { name: 'Pooja Bhatt', bkg: 'BK-9021', in: '10 Nov 2026', out: '- 21 Oct 2026', amt: '₹6,200', status: 'Reserved', statusColor: 'bg-amber-50 text-amber-700' },
                    { name: 'Capt. Varun Pillai', bkg: 'BK-9020', in: '10 Nov 2026', out: '- 21 Oct 2026', amt: '₹9,600', status: 'Confirmed', statusColor: 'bg-emerald-50 text-emerald-700' }
                  ].map((row) => (
                    <tr key={row.bkg} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 font-bold text-slate-900">{row.name}</td>
                      <td className="py-2.5 font-mono text-[11px] text-slate-500">{row.bkg}</td>
                      <td className="py-2.5 text-slate-600">{row.in}</td>
                      <td className="py-2.5 text-slate-600">{row.out}</td>
                      <td className="py-2.5 font-black text-slate-900 tabular-nums">{row.amt}</td>
                      <td className="py-2.5">
                        <span className={`inline-block px-2 py-0.5 rounded-full ${row.statusColor} text-[10.5px] font-bold`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate('/reservations')}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Alerts & Notifications (lg:col-span-4) */}
        <div id="panel-alerts" className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Alerts & Notifications →</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/maintenance')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="space-y-3">
              {/* Alert 1 */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">Luxury Toiletries Kit (5-in-1)</p>
                    <p className="text-[10px] text-slate-400 font-medium">Current: 14 Boxes • Reorder: 50</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPoModalItem({ name: 'Luxury Toiletries Kit', currentStock: 14, reorderLevel: 50, unit: 'Boxes' })}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Create PO
                </button>
              </div>

              {/* Alert 2 */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">King Size Cotton Bedsheets (White)</p>
                    <p className="text-[10px] text-slate-400 font-medium">Current: 38 Pieces • Reorder: 40</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPoModalItem({ name: 'King Size Cotton Bedsheets', currentStock: 38, reorderLevel: 40, unit: 'Pieces' })}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Create PO
                </button>
              </div>

              {/* Alert 3 */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">Arabica Coffee Pods (Box of 100)</p>
                    <p className="text-[10px] text-slate-400 font-medium">Current: 3 Boxes • Reorder: 10</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPoModalItem({ name: 'Arabica Coffee Pods', currentStock: 3, reorderLevel: 10, unit: 'Boxes' })}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Create PO
                </button>
              </div>

              {/* Alert 4 */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">Room 101: AC Compressor cooling failure</p>
                    <p className="text-[10px] text-slate-400 font-medium">Reported 10:45 AM • In Progress (Sujit Verma, HVAC)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketModalItem({ id: 'TKT-101', room: '101', issue: 'AC Compressor cooling failure', status: 'In Progress' })}
                  className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  View Ticket
                </button>
              </div>
            </div>
          </div>
        </div>

      </section>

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
