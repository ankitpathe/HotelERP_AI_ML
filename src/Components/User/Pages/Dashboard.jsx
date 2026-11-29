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
    rooms,
    updateRoomStatus,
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

  // Filter tabs for panels
  const [arrivalFilter, setArrivalFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'VIP'
  const [departureFilter, setDepartureFilter] = useState('ALL'); // 'ALL' | 'DUE' | 'CLEARED'
  const [bookingFilter, setBookingFilter] = useState('ALL'); // 'ALL' | 'OTA' | 'DIRECT'
  const [alertFilter, setAlertFilter] = useState('ALL'); // 'ALL' | 'STOCK' | 'DEFECTS'

  // Modals & Drawers state
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [showExpressCheckInModal, setShowExpressCheckInModal] = useState(false);
  const [checkInModalTab, setCheckInModalTab] = useState('pending'); // 'pending' | 'walkin'
  const [settleModalDeparture, setSettleModalDeparture] = useState(null);
  const [ticketModalItem, setTicketModalItem] = useState(null);
  const [poModalItem, setPoModalItem] = useState(null);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [activePromoModal, setActivePromoModal] = useState(null);

  // Search states
  const [arrivalSearch, setArrivalSearch] = useState('');
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  const [settlementMode, setSettlementMode] = useState('UPI');

  // Dynamic Today's Formatted Date String
  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }, []);

  // Walk-In Fast Check-In Form State
  const [walkInForm, setWalkInForm] = useState({
    guestName: '',
    phone: '+91 98000 00000',
    roomNumber: '102',
    roomType: 'Deluxe King',
    nights: 1,
    amount: 3200,
    advancePaid: 3200,
    idProof: 'Aadhaar Card'
  });

  // New Booking Form State (F2)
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
    {
      id: 'TKT-101',
      roomNumber: '101',
      issue: 'AC Compressor cooling failure',
      priority: 'High',
      status: 'In Progress',
      reportedTime: '10:45 AM',
      technician: 'Sujit Verma (HVAC)'
    },
    {
      id: 'TKT-204',
      roomNumber: '204',
      issue: 'Geyser thermostat replacement',
      priority: 'Medium',
      status: 'Pending Tech',
      reportedTime: '11:40 AM',
      technician: 'Pending Assignment'
    }
  ]);

  const computeLiveStockAlerts = () => {
    try {
      const saved = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_inventory_stock');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((it) => Number(it.currentStock ?? 0) <= Number(it.minStock ?? 0))
            .sort((a, b) => Number(a.currentStock ?? 0) - Number(b.currentStock ?? 0))
            .map((it) => ({
              id: it.sku || String(it.id),
              item: it.name,
              currentStock: Number(it.currentStock ?? 0),
              reorderLevel: Number(it.minStock ?? 5),
              unit: it.unit || 'Units',
              supplier: it.supplier || 'Store Vendor',
              severity: Number(it.currentStock ?? 0) === 0 ? 'Critical' : 'Warning'
            }));
        }
      }
    } catch (e) {}
    return [
      {
        id: 'STK-01',
        item: 'Luxury Toiletries Kit (5-in-1)',
        currentStock: 14,
        reorderLevel: 50,
        unit: 'Boxes',
        supplier: 'Hindustan Unilever Hospitality',
        severity: 'Critical'
      },
      {
        id: 'STK-02',
        item: 'King Size Cotton Bedsheets (White)',
        currentStock: 38,
        reorderLevel: 40,
        unit: 'Pieces',
        supplier: 'Bombay Dyeing Mills',
        severity: 'Critical'
      },
      {
        id: 'STK-03',
        item: 'Arabica Coffee Pods (Box of 100)',
        currentStock: 3,
        reorderLevel: 10,
        unit: 'Boxes',
        supplier: 'Blue Tokai Roasters',
        severity: 'Warning'
      }
    ];
  };

  // Live Stock alerts state synchronized with Stock & Inventory
  const [localStockAlerts, setLocalStockAlerts] = useState(computeLiveStockAlerts);

  useEffect(() => {
    const syncAlerts = () => setLocalStockAlerts(computeLiveStockAlerts());
    window.addEventListener('storage', syncAlerts);
    window.addEventListener('moliaan_inventory_update', syncAlerts);
    window.addEventListener('moliaan_inventory_updated', syncAlerts);
    return () => {
      window.removeEventListener('storage', syncAlerts);
      window.removeEventListener('moliaan_inventory_update', syncAlerts);
      window.removeEventListener('moliaan_inventory_updated', syncAlerts);
    };
  }, []);

  // Live Partner Ad State
  const defaultPartnerAd = useMemo(() => ({
    title: '300TC Egyptian Hotel Linen Supply',
    subtitle: 'Premium Quality • Long Lasting • Hotel Grade',
    details: 'Upgrade guest sleep comfort with 300TC single-ply combed cotton percale sheets designed for 250+ commercial wash cycles.',
    sponsor: 'Bombay Dyeing Hospitality Div.',
    metric: 'Guaranteed 35% Laundry Replacement Savings',
    roi: 'Hotels switching save avg ₹42,000/quarter in linen replacement and earn higher guest TripAdvisor reviews.',
    code: 'MOLIAAN-LINEN-30',
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    category: 'Linens & Bedding'
  }), []);

  const [dashboardAds, setDashboardAds] = useState(() => getStoredDashboardAds());
  const activeHeroAd = useMemo(() => {
    return dashboardAds.find(a => a.active !== false && a.slot !== 'secondary') || defaultPartnerAd;
  }, [dashboardAds, defaultPartnerAd]);

  // ---------------------------------------------------------------------------
  // FILTERED LISTS FOR THE 4 PANELS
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
      list = list.filter(d => (Number(d.balance) || 0) > 0);
    } else if (departureFilter === 'CLEARED') {
      list = list.filter(d => (Number(d.balance) || 0) === 0);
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

  // Available Rooms for Walk-In
  const availableRoomsList = useMemo(() => {
    const fromContext = (rooms || []).filter(r => r.status === 'Available' || r.status === 'Clean');
    if (fromContext.length > 0) return fromContext;
    return [
      { id: '101', type: 'Deluxe King', price: 3200 },
      { id: '102', type: 'Executive Suite', price: 4800 },
      { id: '103', type: 'Standard Twin', price: 2400 },
      { id: '201', type: 'Deluxe King', price: 3200 },
      { id: '202', type: 'Executive Club', price: 4500 }
    ];
  }, [rooms]);

  // ---------------------------------------------------------------------------
  // 100% MOUSE-FREE KEYBOARD NAVIGATION ENGINE
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName;
      const isInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

      // Escape to dismiss search focus or modals
      if (e.key === 'Escape') {
        setShowHelpModal(false);
        setShowNewBookingModal(false);
        setShowExpressCheckInModal(false);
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

      // 2. Panel Cycling via Tab / Shift+Tab
      if (e.key === 'Tab') {
        e.preventDefault();
        const panels = ['arrivals', 'departures', 'bookings', 'alerts'];
        const currentIdx = panels.indexOf(focusedPane);
        const nextIdx = e.shiftKey ? (currentIdx + 3) % 4 : (currentIdx + 1) % 4;
        setFocusedPane(panels[nextIdx]);
        return;
      }

      // 3. Row Cursor Movement via Up/Down Arrows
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
          e.preventDefault();
          if (item.status !== 'Checked-In') {
            handleCheckIn(item.id, item.roomNumber, item.guestName);
          } else {
            setSelectedBookingDetails({
              id: item.id,
              guestName: item.guestName,
              roomType: item.roomType,
              roomNumber: item.roomNumber,
              source: item.channel || 'Front Desk',
              status: 'Checked-In',
              checkIn: item.checkInDate || todayFormatted,
              checkOut: item.checkOutDate || 'Next Day',
              amount: item.amountDue || 4800,
              paymentStatus: item.paymentStatus || 'Cleared'
            });
          }
        } else if (focusedPane === 'departures' && filteredDepartures[selectedDepartureIdx]) {
          const dep = filteredDepartures[selectedDepartureIdx];
          e.preventDefault();
          if (Number(dep.balance) > 0) {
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
        if (dep && Number(dep.balance) > 0) {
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

      // 8. Global Hotkeys: F1 (Help), F2 (New Booking), F4 (Check-In), '/' (Search)
      if (e.key === 'F1') {
        e.preventDefault();
        setShowHelpModal(prev => !prev);
        return;
      } else if (e.key === 'F2') {
        e.preventDefault();
        navigate('/bookings/new');
        return;
      } else if (e.key === 'F4') {
        e.preventDefault();
        setShowExpressCheckInModal(true);
        return;
      } else if (e.key === '/') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('moliaan_open_omni_search'));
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
    alertFilter,
    todayFormatted
  ]);

  // ---------------------------------------------------------------------------
  // WORKFLOW ACTION HANDLERS
  // ---------------------------------------------------------------------------
  const handleCheckIn = async (arrivalId, roomNumber, guestName) => {
    let effectiveRoom = roomNumber;
    if (!effectiveRoom || effectiveRoom === 'Unassigned') {
      const firstAvailable = availableRoomsList[0]?.id || '102';
      effectiveRoom = firstAvailable;
    }
    await checkInGuest(arrivalId, effectiveRoom, { guestName });
    // Update local arrivals reactive state
    setArrivals(prev =>
      prev.map(a => (a.id === arrivalId ? { ...a, status: 'Checked-In', roomNumber: effectiveRoom } : a))
    );
    notify(`Guest ${guestName} checked into Room ${effectiveRoom}! Keycard Issued.`, 'success');
  };

  const handleWalkInCheckInSubmit = (e) => {
    e.preventDefault();
    if (!walkInForm.guestName.trim()) {
      notify('Guest name is required', 'error');
      return;
    }
    const targetRoom = walkInForm.roomNumber;
    if (updateRoomStatus) {
      updateRoomStatus(targetRoom, 'Occupied', {
        guest: walkInForm.guestName,
        phone: walkInForm.phone,
        checkIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        notes: `Walk-In Fast Check-In (${walkInForm.idProof})`
      });
    }

    // Add new confirmed arrival entry
    const newArrival = {
      id: `ARR-${Math.floor(100 + Math.random() * 900)}`,
      guestName: walkInForm.guestName,
      phone: walkInForm.phone,
      roomType: walkInForm.roomType,
      roomNumber: targetRoom,
      checkInDate: todayFormatted,
      checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      checkOutDate: 'Tomorrow',
      checkOutTime: '11:00 AM',
      duration: `${walkInForm.nights} Night`,
      channel: 'Front Desk Walk-in',
      amountDue: 0,
      paymentStatus: 'Paid at Desk',
      status: 'Checked-In',
      vip: false
    };

    if (typeof setArrivals === 'function') {
      setArrivals(prev => [newArrival, ...prev]);
    }
    if (typeof setRoomMetrics === 'function') {
      setRoomMetrics(prev => ({
        ...prev,
        occupied: {
          count: (prev.occupied?.count || 8) + 1,
          percentage: Math.round((((prev.occupied?.count || 8) + 1) / (prev.total || 60)) * 100)
        },
        available: {
          count: Math.max(0, (prev.available?.count || 42) - 1),
          percentage: Math.round(((Math.max(0, (prev.available?.count || 42) - 1)) / (prev.total || 60)) * 100)
        }
      }));
    }

    notify(`Walk-in guest ${walkInForm.guestName} checked into Room ${targetRoom}!`, 'success');
    setShowExpressCheckInModal(false);
    setWalkInForm({
      guestName: '',
      phone: '',
      roomNumber: '102',
      roomType: 'Deluxe King',
      nights: 1,
      amount: 3200,
      advancePaid: 3200,
      idProof: 'Aadhaar Card'
    });
  };

  const handleCheckOut = async (depId, roomNumber) => {
    await checkOutGuest(depId, roomNumber);
    setDepartures(prev => prev.filter(d => d.id !== depId));
    notify(`Room ${roomNumber} check-out completed and sent to housekeeping turnover!`, 'success');
  };

  const handleSettleBillSubmit = () => {
    if (!settleModalDeparture) return;
    const depId = settleModalDeparture.id;
    if (typeof setDepartures === 'function') {
      setDepartures(prev =>
        prev.map(item => (item.id === depId ? { ...item, balance: 0, folioStatus: 'Cleared', settlementMode } : item))
      );
    }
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
    if (typeof setRecentBookings === 'function') {
      setRecentBookings(prev => [newEntry, ...prev]);
    }
    if (typeof setRoomMetrics === 'function') {
      setRoomMetrics(prev => ({
        ...prev,
        reserved: {
          count: (prev.reserved?.count || 8) + 1,
          percentage: Math.round((((prev.reserved?.count || 8) + 1) / (prev.total || 60)) * 100)
        }
      }));
    }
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
        
        {/* Column 1 (lg:col-span-5): Room Activity & Arrivals (Panel 1) */}
        <div
          id="panel-arrivals"
          onClick={() => setFocusedPane('arrivals')}
          className={`lg:col-span-5 bg-white border rounded-2xl p-4 shadow-xs flex flex-col justify-between transition-all cursor-pointer ${
            focusedPane === 'arrivals' ? 'border-blue-500 ring-2 ring-blue-500/80 shadow-md' : 'border-slate-200/90'
          }`}
        >
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Room Activity & Arrivals</h3>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded font-mono">[1]</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                  {['All', 'Pending', 'VIP'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setArrivalFilter(f.toUpperCase());
                      }}
                      className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                        arrivalFilter === f.toUpperCase() || (f === 'All' && arrivalFilter === 'ALL')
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
                  id="btn-arrivals-checkin"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowExpressCheckInModal(true);
                  }}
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
                  <span className="text-xs font-bold text-slate-900 block leading-tight">
                    {arrivals.filter(a => a.status !== 'Checked-In').length}
                  </span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Expected Arrivals</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-emerald-700 block leading-tight">
                    {arrivals.filter(a => a.status === 'Checked-In').length}
                  </span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Checked-In</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-tight">
                    {departures.length}
                  </span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Departures</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-emerald-700 block leading-tight">
                    {roomMetrics?.occupied?.count || 8}
                  </span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">In House</span>
                </div>
              </div>
            </div>

            {/* Arrivals Table: Reactive Data Binding with Active Selection Cursor */}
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
                  {filteredArrivals.slice(0, 5).map((row, idx) => {
                    const isSelected = focusedPane === 'arrivals' && selectedArrivalIdx === idx;
                    const initials = row.guestName
                      ? row.guestName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
                      : 'G';
                    const isCheckedIn = row.status === 'Checked-In';

                    return (
                      <tr
                        key={row.id}
                        id={`row-arrivals-${idx}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedArrivalIdx(idx);
                          setFocusedPane('arrivals');
                        }}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50/80 ring-1 ring-blue-500/80' : 'hover:bg-slate-50/60'
                        }`}
                      >
                        <td className="py-2.5 text-slate-400 font-mono text-[11px] pl-1">
                          0{idx + 1}
                        </td>
                        <td className="py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 leading-tight truncate">{row.guestName}</div>
                              <div className="text-[10px] text-slate-400 font-medium truncate">
                                {row.roomType} • {row.channel || 'Direct'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 font-bold text-slate-800">{row.roomNumber}</td>
                        <td className="py-2.5">
                          {isCheckedIn ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                              <Check className="w-3 h-3" />
                              Checked-In
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10.5px] font-bold">
                              <Clock className="w-3 h-3" />
                              {row.status || 'Expected'}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 text-right pr-1">
                          {!isCheckedIn ? (
                            <button
                              type="button"
                              id={`btn-checkin-${row.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCheckIn(row.id, row.roomNumber, row.guestName);
                              }}
                              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer"
                            >
                              <Key className="w-3 h-3" />
                              <span>Check-In</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              id={`btn-view-arrival-${row.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedBookingDetails({
                                  id: row.id,
                                  guestName: row.guestName,
                                  roomType: row.roomType,
                                  roomNumber: row.roomNumber,
                                  source: row.channel || 'Front Desk',
                                  status: 'Checked-In',
                                  checkIn: row.checkInDate || todayFormatted,
                                  checkOut: row.checkOutDate || 'Next Day',
                                  amount: row.amountDue || 4800,
                                  paymentStatus: row.paymentStatus || 'Cleared'
                                });
                              }}
                              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              View →
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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

        {/* Column 2 (lg:col-span-3): Upcoming Departures / Reservations & Settle Actions (Panel 2) */}
        <div
          id="panel-departures"
          onClick={() => setFocusedPane('departures')}
          className={`lg:col-span-3 bg-white border rounded-2xl p-4 shadow-xs flex flex-col justify-between transition-all cursor-pointer ${
            focusedPane === 'departures' ? 'border-blue-500 ring-2 ring-blue-500/80 shadow-md' : 'border-slate-200/90'
          }`}
        >
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Upcoming Reservations →</h3>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded font-mono">[2]</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            {/* Departures List with Active Selection Cursor & Action Buttons */}
            <div className="space-y-2.5">
              {filteredDepartures.slice(0, 4).map((res, i) => {
                const isSelected = focusedPane === 'departures' && selectedDepartureIdx === i;
                const hasDue = Number(res.balance) > 0;

                return (
                  <div
                    key={res.id || i}
                    id={`row-departures-${i}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDepartureIdx(i);
                      setFocusedPane('departures');
                    }}
                    className={`flex items-center gap-2.5 p-1.5 rounded-xl transition-all cursor-pointer ${
                      isSelected ? 'bg-blue-50/80 ring-1 ring-blue-500/80' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex flex-col items-center justify-center font-bold shrink-0 text-center">
                      <span className="text-xs leading-none font-black">{res.roomNumber}</span>
                      <span className="text-[9px] uppercase leading-none mt-0.5 font-medium">Room</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{res.guestName}</div>
                      <div className="text-[10px] text-slate-400 font-medium truncate">
                        {res.roomType} • {res.nightsStayed || 2} Nights
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex items-center gap-1.5">
                      {hasDue ? (
                        <>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                            Due ₹{res.balance}
                          </span>
                          <button
                            type="button"
                            id={`btn-settle-${res.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSettleModalDeparture(res);
                            }}
                            className="px-2 py-0.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[10.5px] font-bold shadow-2xs active:scale-95 cursor-pointer"
                            title="Settle Folio Bill (S)"
                          >
                            Settle
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            Cleared ✓
                          </span>
                          <button
                            type="button"
                            id={`btn-checkout-${res.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCheckOut(res.id, res.roomNumber);
                            }}
                            className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-900 text-white text-[10.5px] font-bold shadow-2xs active:scale-95 cursor-pointer"
                            title="Complete Check-Out (Enter)"
                          >
                            Check-Out
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Column 3 (lg:col-span-4): Live Ad + Hotel Live Pulse (Right Rail) */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Ad Slot: 300TC Egyptian Hotel Linen Supply */}
          <div
            id="ad-banner-hero"
            onClick={() => setActivePromoModal(activeHeroAd)}
            className="relative h-[175px] rounded-2xl overflow-hidden p-4 flex flex-col justify-between text-white shadow-xs group cursor-pointer"
          >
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
              <h4 className="text-sm font-black leading-tight text-white">{activeHeroAd.title}</h4>
              <p className="text-[10px] text-slate-300 font-medium mt-0.5">{activeHeroAd.subtitle}</p>
              <button
                type="button"
                id="btn-ad-know-more"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePromoModal(activeHeroAd);
                }}
                className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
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
        
        {/* Left: Recent Reservations (lg:col-span-8) (Panel 3) */}
        <div
          id="panel-bookings"
          onClick={() => setFocusedPane('bookings')}
          className={`lg:col-span-8 bg-white border rounded-2xl p-4 shadow-xs flex flex-col justify-between transition-all cursor-pointer ${
            focusedPane === 'bookings' ? 'border-blue-500 ring-2 ring-blue-500/80 shadow-md' : 'border-slate-200/90'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Recent Reservations</h3>
                <span className="px-2 py-0.2 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">
                  {filteredBookings.length}
                </span>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded font-mono">[3]</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                  {['All', 'OTA', 'Direct'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBookingFilter(f.toUpperCase());
                      }}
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
                  id="btn-new-reservation"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowNewBookingModal(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ New</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Reservations Table: Reactive with Active Keyboard Cursor */}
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
                  {filteredBookings.slice(0, 5).map((row, idx) => {
                    const isSelected = focusedPane === 'bookings' && selectedBookingIdx === idx;

                    return (
                      <tr
                        key={row.id}
                        id={`row-bookings-${idx}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBookingIdx(idx);
                          setFocusedPane('bookings');
                        }}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50/80 ring-1 ring-blue-500/80' : 'hover:bg-slate-50/60'
                        }`}
                      >
                        <td className="py-2.5 font-bold text-slate-900 pl-1">{row.guestName}</td>
                        <td className="py-2.5 font-mono text-[11px] text-slate-500">{row.id}</td>
                        <td className="py-2.5 text-slate-600">{row.checkIn}</td>
                        <td className="py-2.5 text-slate-600">{row.checkOut}</td>
                        <td className="py-2.5 font-black text-slate-900 tabular-nums">
                          ₹{row.amount?.toLocaleString('en-IN') || row.amount}
                        </td>
                        <td className="py-2.5">
                          <span className={`inline-block px-2 py-0.5 rounded-full ${row.badgeColor || 'bg-emerald-50 text-emerald-700'} text-[10.5px] font-bold`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right pr-1">
                          <button
                            type="button"
                            id={`btn-view-booking-${row.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBookingDetails(row);
                            }}
                            className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                          >
                            View →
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

        {/* Right: Alerts & Notifications (lg:col-span-4) (Panel 4) */}
        <div
          id="panel-alerts"
          onClick={() => setFocusedPane('alerts')}
          className={`lg:col-span-4 bg-white border rounded-2xl p-4 shadow-xs flex flex-col justify-between transition-all cursor-pointer ${
            focusedPane === 'alerts' ? 'border-blue-500 ring-2 ring-blue-500/80 shadow-md' : 'border-slate-200/90'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Alerts & Notifications →</h3>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded font-mono">[4]</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/maintenance')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="space-y-2.5">
              {combinedAlerts.map((item, idx) => {
                const isSelected = focusedPane === 'alerts' && selectedAlertIdx === idx;

                return (
                  <div
                    key={item.id}
                    id={`row-alerts-${idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedAlertIdx(idx);
                      setFocusedPane('alerts');
                    }}
                    className={`flex items-center justify-between gap-2 p-1.5 rounded-xl transition-all cursor-pointer ${
                      isSelected ? 'bg-blue-50/80 ring-1 ring-blue-500/80' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <div className={`w-5 h-5 rounded-full ${item.severity === 'Critical' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'} flex items-center justify-center shrink-0 mt-0.5`}>
                        <AlertCircle className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-900 truncate">{item.title}</p>
                        <p className="text-[10px] text-slate-400 font-medium truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    {item.type === 'STOCK' ? (
                      <button
                        type="button"
                        id={`btn-create-po-${item.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPoModalItem(item.raw);
                        }}
                        className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        Create PO
                      </button>
                    ) : (
                      <button
                        type="button"
                        id={`btn-view-ticket-${item.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTicketModalItem(item.raw);
                        }}
                        className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        View Ticket
                      </button>
                    )}
                  </div>
                );
              })}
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
                  <kbd className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] tabular-nums">P</kbd>
                  <span>Create PO</span>
                </div>
                <p className="text-[11px] text-slate-500">Create fast Purchase Order on selected stock alert.</p>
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
                className="h-8 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-2xs cursor-pointer"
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
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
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
                    id="new-booking-name"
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
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-confirm-reservation"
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
       * MODAL 3: QUICK CHECK-IN & WALK-IN MODAL (F4)
       * ======================================================================= */}
      {showExpressCheckInModal && (
        <div id="modal-express-checkin" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LogIn className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Quick Check-In / Walk-In Station (F4)</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowExpressCheckInModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-Tabs: Pending Arrivals vs Direct Walk-In */}
            <div className="flex border-b border-slate-200 bg-slate-50/50 px-4 pt-2 gap-2">
              <button
                type="button"
                onClick={() => setCheckInModalTab('pending')}
                className={`pb-2 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  checkInModalTab === 'pending'
                    ? 'border-emerald-600 text-emerald-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Expected Arrivals ({arrivals.filter(a => a.status !== 'Checked-In').length})
              </button>
              <button
                type="button"
                onClick={() => setCheckInModalTab('walkin')}
                className={`pb-2 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  checkInModalTab === 'walkin'
                    ? 'border-emerald-600 text-emerald-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                + Instant Walk-In Check-In
              </button>
            </div>

            {checkInModalTab === 'pending' ? (
              <div className="p-4 max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
                {arrivals.filter(a => a.status !== 'Checked-In').length === 0 ? (
                  <div className="py-8 text-center text-slate-500">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    <p className="font-bold text-slate-800">All Today's Expected Guests Are Checked In</p>
                    <p className="text-xs text-slate-500 mt-1">Use the "Instant Walk-In Check-In" tab above to check in a walk-in guest.</p>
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
                          id={`btn-modal-issue-key-${arr.id}`}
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
            ) : (
              <form onSubmit={handleWalkInCheckInSubmit} className="p-4 space-y-3 text-xs max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Guest Full Name *</label>
                    <input
                      type="text"
                      required
                      id="walkin-guest-name"
                      value={walkInForm.guestName}
                      onChange={(e) => setWalkInForm({ ...walkInForm, guestName: e.target.value })}
                      placeholder="e.g. Manish Tiwari"
                      className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Mobile Phone</label>
                    <input
                      type="text"
                      id="walkin-phone"
                      value={walkInForm.phone}
                      onChange={(e) => setWalkInForm({ ...walkInForm, phone: e.target.value })}
                      placeholder="+91 98000 00000"
                      className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Select Available Room *</label>
                    <select
                      id="walkin-room-select"
                      value={walkInForm.roomNumber}
                      onChange={(e) => {
                        const rNum = e.target.value;
                        const matched = availableRoomsList.find(r => r.id === rNum);
                        setWalkInForm({
                          ...walkInForm,
                          roomNumber: rNum,
                          roomType: matched?.type || walkInForm.roomType,
                          amount: (matched?.price || 3200) * walkInForm.nights
                        });
                      }}
                      className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white font-bold"
                    >
                      {availableRoomsList.map(r => (
                        <option key={r.id} value={r.id}>
                          Room {r.id} ({r.type || 'Deluxe'} - ₹{r.price || 3200}/N)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">ID Proof Presented</label>
                    <select
                      value={walkInForm.idProof}
                      onChange={(e) => setWalkInForm({ ...walkInForm, idProof: e.target.value })}
                      className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white"
                    >
                      <option value="Aadhaar Card">Aadhaar Card</option>
                      <option value="Passport">Passport</option>
                      <option value="Driving License">Driving License</option>
                      <option value="Voter ID">Voter ID</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Total Stay Amount (₹)</label>
                    <input
                      type="number"
                      value={walkInForm.amount}
                      onChange={(e) => setWalkInForm({ ...walkInForm, amount: e.target.value })}
                      className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white tabular-nums font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Advance Received (₹)</label>
                    <input
                      type="number"
                      value={walkInForm.advancePaid}
                      onChange={(e) => setWalkInForm({ ...walkInForm, advancePaid: e.target.value })}
                      className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white tabular-nums font-bold"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    id="btn-confirm-walkin"
                    className="h-8 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs flex items-center gap-1.5 active:scale-95 cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Confirm Walk-In Check-In</span>
                  </button>
                </div>
              </form>
            )}

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowExpressCheckInModal(false)}
                className="h-8 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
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
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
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
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-settle-folio"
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
       * MODAL 5: DEFECT TICKET MODAL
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
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-200">
                <div className="font-bold text-orange-900 text-sm">
                  Room {ticketModalItem.roomNumber || '101'} - {ticketModalItem.issue}
                </div>
                <div className="text-[11px] text-orange-700 mt-1">
                  Reported at {ticketModalItem.reportedTime || '10:45 AM'} • Priority: {ticketModalItem.priority || 'High'}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Assigned Technician</label>
                <input
                  type="text"
                  id="tech-input"
                  defaultValue={ticketModalItem.technician || 'Sujit Verma (HVAC)'}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Status Update</label>
                <select
                  id="status-select"
                  defaultValue={ticketModalItem.status || 'In Progress'}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="Pending Tech">Pending Technician</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved & Cleared">Resolved & Cleared</option>
                </select>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTicketModalItem(null)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-update-ticket"
                onClick={() => {
                  const sel = document.getElementById('status-select');
                  const tech = document.getElementById('tech-input');
                  handleUpdateTicketStatus(ticketModalItem.id, sel?.value || 'Resolved & Cleared', tech?.value);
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
       * MODAL 6: CREATE PO MODAL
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
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-900">{poModalItem.item || poModalItem.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Supplier: {poModalItem.supplier || 'Hospitality Supplies Co.'} • Current Stock: {poModalItem.currentStock} {poModalItem.unit}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Reorder Quantity ({poModalItem.unit || 'Units'})</label>
                <input
                  type="number"
                  id="po-qty-input"
                  defaultValue={(poModalItem.reorderLevel || 25) * 2}
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs tabular-nums font-bold"
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPoModalItem(null)}
                className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-dispatch-po"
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
       * MODAL 7: RESERVATION DETAILS / GUEST FOLIO MODAL
       * ======================================================================= */}
      {selectedBookingDetails && (
        <div id="modal-booking-details" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="h-12 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Guest Stay Folio #{selectedBookingDetails.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingDetails(null)}
                className="w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200">
                <div className="text-sm font-extrabold text-slate-900">{selectedBookingDetails.guestName}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Source: {selectedBookingDetails.source} • Status: {selectedBookingDetails.status}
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

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Billing</span>
                  <span className="text-base font-extrabold tabular-nums text-slate-900">
                    ₹{selectedBookingDetails.amount?.toLocaleString('en-IN') || selectedBookingDetails.amount}
                  </span>
                </div>
                <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                  Guaranteed Folio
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
       * MODAL 8: PARTNER OFFER PREVIEW MODAL (From Live Ad Rail Clicks)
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

              {/* Estimated Business ROI */}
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
