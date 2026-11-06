import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  BedDouble, CheckCircle2, Users, Calendar, AlertTriangle, Wrench, Sparkles,
  TrendingUp, IndianRupee, CreditCard, ArrowDownLeft, ArrowUpRight, Receipt,
  Search, Plus, Check, ExternalLink, Clock, Phone, ShieldAlert, HelpCircle,
  LogIn, LogOut, Utensils, ChefHat, Sliders, X, ChevronRight, Filter, AlertCircle,
  Building2, RefreshCw, Layers, ArrowRight, UserCheck, ShieldCheck, DollarSign,
  Key, FileText, Printer, Eye, Tag, CheckSquare, Sparkle, CircleDot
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
    setHousekeepingStats,
    checkInGuest,
    checkOutGuest,
    addNewBooking,
    notify,
    notification
  } = useHotelContext();

  // Active item index for keyboard selection (Arrow keys)
  const [selectedArrivalIdx, setSelectedArrivalIdx] = useState(0);
  const [selectedDepartureIdx, setSelectedDepartureIdx] = useState(0);
  const [focusedPane, setFocusedPane] = useState('arrivals'); // 'arrivals' | 'departures'

  // Filter tabs
  const [arrivalFilter, setArrivalFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'VIP'
  const [departureFilter, setDepartureFilter] = useState('ALL'); // 'ALL' | 'DUE' | 'CLEARED'
  const [bookingFilter, setBookingFilter] = useState('ALL'); // 'ALL' | 'OTA' | 'DIRECT'
  const [alertFilter, setAlertFilter] = useState('ALL'); // 'ALL' | 'STOCK' | 'DEFECTS'

  // Modals & Drawers state
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [showExpressCheckInModal, setShowExpressCheckInModal] = useState(false);
  const [showShiftCloseModal, setShowShiftCloseModal] = useState(false);
  const [settleModalDeparture, setSettleModalDeparture] = useState(null);
  const [ticketModalItem, setTicketModalItem] = useState(null);
  const [poModalItem, setPoModalItem] = useState(null);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);

  // Search states
  const [arrivalSearch, setArrivalSearch] = useState('');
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

  // Filtered arrivals
  const filteredArrivals = useMemo(() => {
    let list = arrivals || [];
    if (arrivalFilter === 'PENDING') {
      list = list.filter(a => a.status !== 'Checked-In');
    } else if (arrivalFilter === 'VIP') {
      list = list.filter(a => a.vip);
    }
    if (arrivalSearch.trim()) {
      const q = arrivalSearch.toLowerCase().trim();
      list = list.filter(a =>
        a.guestName?.toLowerCase().includes(q) ||
        a.roomNumber?.toLowerCase().includes(q) ||
        a.channel?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [arrivals, arrivalFilter, arrivalSearch]);

  // Filtered departures
  const filteredDepartures = useMemo(() => {
    let list = departures || [];
    if (departureFilter === 'DUE') {
      list = list.filter(d => d.balance > 0);
    } else if (departureFilter === 'CLEARED') {
      list = list.filter(d => d.balance === 0);
    }
    return list;
  }, [departures, departureFilter]);

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    let list = recentBookings || [];
    if (bookingFilter === 'OTA') {
      list = list.filter(b => ['MakeMyTrip', 'Booking.com', 'Agoda'].includes(b.source));
    } else if (bookingFilter === 'DIRECT') {
      list = list.filter(b => !['MakeMyTrip', 'Booking.com', 'Agoda'].includes(b.source));
    }
    return list;
  }, [recentBookings, bookingFilter]);

  // Combined alerts list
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

  // Global Keyboard Navigation (F1-F12, Arrows, Enter, S, Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName;
      const isInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

      if (e.key === 'Escape') {
        setShowHelpModal(false);
        setShowNewBookingModal(false);
        setShowExpressCheckInModal(false);
        setShowShiftCloseModal(false);
        setSettleModalDeparture(null);
        setTicketModalItem(null);
        setPoModalItem(null);
        setSelectedBookingDetails(null);
        return;
      }

      // Hotkeys F1 - F12
      if (e.key === 'F1') {
        e.preventDefault();
        setShowHelpModal(true);
      } else if (e.key === 'F2') {
        e.preventDefault();
        setShowNewBookingModal(true);
      } else if (e.key === 'F3') {
        e.preventDefault();
        navigate('/front-desk');
      } else if (e.key === 'F4') {
        e.preventDefault();
        setShowExpressCheckInModal(true);
      } else if (e.key === 'F5') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('moliaan_open_omni_search'));
      } else if (e.key === 'F6') {
        e.preventDefault();
        navigate('/restaurant-pos');
      } else if (e.key === 'F7') {
        e.preventDefault();
        navigate('/kitchen-kot');
      } else if (e.key === 'F8') {
        e.preventDefault();
        navigate('/payments');
      } else if (e.key === 'F9') {
        e.preventDefault();
        navigate('/expenses');
      } else if (e.key === 'F10') {
        e.preventDefault();
        navigate('/housekeeping');
      } else if (e.key === 'F11') {
        e.preventDefault();
        navigate('/reports');
      } else if (e.key === 'F12') {
        e.preventDefault();
        setShowShiftCloseModal(true);
      }

      if (isInput) return;

      // Pane navigation (Left/Right to switch between arrivals and departures)
      if (e.key === 'ArrowLeft') {
        setFocusedPane('arrivals');
      } else if (e.key === 'ArrowRight') {
        setFocusedPane('departures');
      }

      // Up/Down selection
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (focusedPane === 'arrivals') {
          setSelectedArrivalIdx(prev => Math.min(prev + 1, Math.max(0, filteredArrivals.length - 1)));
        } else {
          setSelectedDepartureIdx(prev => Math.min(prev + 1, Math.max(0, filteredDepartures.length - 1)));
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (focusedPane === 'arrivals') {
          setSelectedArrivalIdx(prev => Math.max(0, prev - 1));
        } else {
          setSelectedDepartureIdx(prev => Math.max(0, prev - 1));
        }
      }

      // Enter trigger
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
        }
      }

      // Key 's' or 'S' to settle bill
      if ((e.key === 's' || e.key === 'S') && focusedPane === 'departures' && filteredDepartures[selectedDepartureIdx]) {
        const dep = filteredDepartures[selectedDepartureIdx];
        if (dep.balance > 0) {
          e.preventDefault();
          setSettleModalDeparture(dep);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedPane, selectedArrivalIdx, selectedDepartureIdx, filteredArrivals, filteredDepartures, navigate]);

  // Check In handler
  const handleCheckIn = async (arrivalId, roomNumber, guestName) => {
    let effectiveRoom = roomNumber;
    if (!effectiveRoom || effectiveRoom === 'Unassigned') {
      effectiveRoom = '102'; // assign best ready room
    }
    await checkInGuest(arrivalId, effectiveRoom, { guestName });
  };

  // Check Out handler
  const handleCheckOut = async (depId, roomNumber) => {
    await checkOutGuest(depId, roomNumber);
  };

  // Settle Bill handler
  const handleSettleBillSubmit = () => {
    if (!settleModalDeparture) return;
    const depId = settleModalDeparture.id;
    setDepartures(prev =>
      prev.map(item => (item.id === depId ? { ...item, balance: 0, folioStatus: 'Cleared', settlementMode } : item))
    );
    notify(`Folio balance settled via ${settlementMode} for ${settleModalDeparture.guestName}!`, 'success');
    setSettleModalDeparture(null);
  };

  // Create New Booking Handler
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
        count: prev.reserved.count + 1,
        percentage: Math.round(((prev.reserved.count + 1) / prev.total) * 100)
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

  // Update Defect Ticket handler
  const handleUpdateTicketStatus = (tktId, newStatus, newTech) => {
    setMaintenanceTickets(prev =>
      prev.map(t => (t.id === tktId ? { ...t, status: newStatus, technician: newTech || t.technician } : t))
    );
    notify(`Maintenance ticket ${tktId} updated to "${newStatus}"`, 'success');
    setTicketModalItem(null);
  };

  // Create PO handler
  const handleDispatchPO = (itemId, qty) => {
    setLocalStockAlerts(prev => prev.filter(i => i.id !== itemId));
    notify(`Purchase Order for ${qty} units sent to supplier! Item removed from critical alerts.`, 'success');
    setPoModalItem(null);
  };

  return (
    <div className="h-full flex flex-col p-3 overflow-hidden bg-[#f8fafc] gap-2 select-none">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-14 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold animate-in slide-in-from-top-3 duration-150 border border-slate-200 bg-white">
          {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600" />}
          {notification.type === 'info' && <AlertCircle className="w-4 h-4 text-blue-600" />}
          <span className="text-slate-800">{notification.message}</span>
        </div>
      )}

      {/* 1. ROOM MATRIX TELEMETRY STRIP (Height 56px, 6 PMS Status Cards) */}
      <section className="grid grid-cols-6 gap-2 shrink-0">
        {/* Total Rooms */}
        <div
          onClick={() => navigate('/front-desk')}
          className="h-14 px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs flex items-center gap-2.5 cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-700 shadow-2xs">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Rooms</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-slate-900 leading-tight font-mono">{roomMetrics?.total || 60}</span>
              <span className="text-[10px] font-semibold text-slate-500">100% Inv</span>
            </div>
          </div>
        </div>

        {/* Available Rooms */}
        <div
          onClick={() => navigate('/front-desk')}
          className="h-14 px-3 py-1.5 bg-emerald-50/60 border border-emerald-200 rounded-xl shadow-2xs flex items-center gap-2.5 cursor-pointer hover:bg-emerald-50 hover:border-emerald-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 font-bold shadow-2xs">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Available</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-emerald-700 leading-tight font-mono">{roomMetrics?.available?.count || 42}</span>
              <span className="text-[10px] font-semibold text-emerald-700">{roomMetrics?.available?.percentage || 70}% Ready</span>
            </div>
          </div>
        </div>

        {/* Occupied Rooms (Strict PMS: Indigo/Slate - NEVER RED) */}
        <div
          onClick={() => navigate('/front-desk')}
          className="h-14 px-3 py-1.5 bg-indigo-50/60 border border-indigo-200 rounded-xl shadow-2xs flex items-center gap-2.5 cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 text-indigo-700 shadow-2xs">
            <BedDouble className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-800">Occupied</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-indigo-700 leading-tight font-mono">{roomMetrics?.occupied?.count || 8}</span>
              <span className="text-[10px] font-semibold text-indigo-700">{roomMetrics?.occupied?.percentage || 13}% In-House</span>
            </div>
          </div>
        </div>

        {/* Reserved Rooms */}
        <div
          onClick={() => navigate('/reservations')}
          className="h-14 px-3 py-1.5 bg-sky-50/60 border border-sky-200 rounded-xl shadow-2xs flex items-center gap-2.5 cursor-pointer hover:bg-sky-50 hover:border-sky-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center shrink-0 text-sky-700 shadow-2xs">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Reserved</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-sky-700 leading-tight font-mono">{roomMetrics?.reserved?.count || 8}</span>
              <span className="text-[10px] font-semibold text-sky-700">{roomMetrics?.reserved?.percentage || 13}% Upcoming</span>
            </div>
          </div>
        </div>

        {/* Dirty / Turnover (Amber) */}
        <div
          onClick={() => navigate('/housekeeping')}
          className="h-14 px-3 py-1.5 bg-amber-50/60 border border-amber-200 rounded-xl shadow-2xs flex items-center gap-2.5 cursor-pointer hover:bg-amber-50 hover:border-amber-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-amber-700 shadow-2xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Dirty / Clean</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-amber-700 leading-tight font-mono">{roomMetrics?.dirty?.count || 1}</span>
              <span className="text-[10px] font-semibold text-amber-700">Room 204</span>
            </div>
          </div>
        </div>

        {/* Maintenance / OOO (Orange) */}
        <div
          onClick={() => navigate('/maintenance')}
          className="h-14 px-3 py-1.5 bg-orange-50/60 border border-orange-200 rounded-xl shadow-2xs flex items-center gap-2.5 cursor-pointer hover:bg-orange-50 hover:border-orange-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0 text-orange-700 shadow-2xs">
            <Wrench className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-orange-800">Blocked OOO</div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-orange-700 leading-tight font-mono">{roomMetrics?.maintenance?.count || 1}</span>
              <span className="text-[10px] font-semibold text-orange-700">Room 101</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FINANCIAL METRICS STRIP (Height 56px, 4 Strategic Financial Cards) */}
      <section className="grid grid-cols-4 gap-2 shrink-0">
        <div
          onClick={() => navigate('/reports')}
          className="h-14 px-3.5 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Today's Room Revenue</div>
            <div className="text-base font-extrabold text-slate-900 leading-tight font-mono">
              ₹{financials?.roomRevenue?.amount?.toLocaleString('en-IN') || '26,400'}
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs">
            <TrendingUp className="w-3 h-3" />
            <span>+{financials?.roomRevenue?.change || 12}%</span>
          </div>
        </div>

        <div
          onClick={() => navigate('/restaurant-pos')}
          className="h-14 px-3.5 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Restaurant (POS Sales)</div>
            <div className="text-base font-extrabold text-slate-900 leading-tight font-mono">
              ₹{financials?.restaurantRevenue?.amount?.toLocaleString('en-IN') || '18,750'}
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs">
            <TrendingUp className="w-3 h-3" />
            <span>+{financials?.restaurantRevenue?.change || 8}%</span>
          </div>
        </div>

        <div
          onClick={() => navigate('/payments')}
          className="h-14 px-3.5 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Collections</div>
            <div className="text-base font-extrabold text-slate-900 leading-tight font-mono">
              ₹{financials?.totalBilling?.amount?.toLocaleString('en-IN') || '47,320'}
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs">
            <TrendingUp className="w-3 h-3" />
            <span>+{financials?.totalBilling?.change || 10}%</span>
          </div>
        </div>

        <div
          onClick={() => setFocusedPane(focusedPane === 'arrivals' ? 'departures' : 'arrivals')}
          className="h-14 px-3.5 py-1.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 hover:shadow-xs transition-all active:scale-[0.99]"
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Turnover Schedule</div>
            <div className="text-sm font-extrabold text-slate-900 leading-tight font-mono">
              {(arrivals || []).length} Arrivals • {(departures || []).length} Departures
            </div>
          </div>
          <div className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-200 shadow-2xs">
            {financials?.inHouseGuests?.count || 14} In-House
          </div>
        </div>
      </section>

      {/* 3. OPERATIONAL HOTKEY ACTION RIBBON (Compact, 32px height) */}
      <section className="h-8 shrink-0 flex items-center gap-1.5 overflow-x-auto px-1 bg-white border border-slate-200/90 rounded-xl shadow-2xs text-[11px] font-bold text-slate-700">
        <button
          type="button"
          onClick={() => setShowHelpModal(true)}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F1</kbd>
          <span>Help</span>
        </button>
        <span className="text-slate-300">|</span>
        <button
          type="button"
          onClick={() => setShowNewBookingModal(true)}
          className="px-2.5 py-1 rounded-lg hover:bg-blue-50 text-blue-700 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-blue-100 text-blue-800 rounded text-[9px] font-mono">F2</kbd>
          <span>+ New Booking</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/front-desk')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F3</kbd>
          <span>Room Rack</span>
        </button>
        <button
          type="button"
          onClick={() => setShowExpressCheckInModal(true)}
          className="px-2.5 py-1 rounded-lg hover:bg-emerald-50 text-emerald-700 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-emerald-100 text-emerald-800 rounded text-[9px] font-mono">F4</kbd>
          <span>Express Check-In</span>
        </button>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('moliaan_open_omni_search'))}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F5</kbd>
          <span>Omni Search</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/restaurant-pos')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F6</kbd>
          <span>Restaurant POS</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/kitchen-kot')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F7</kbd>
          <span>Kitchen KDS</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/payments')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F8</kbd>
          <span>Folio & Billing</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/expenses')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F9</kbd>
          <span>Daily Outflows</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/housekeeping')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F10</kbd>
          <span>Housekeeping</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/reports')}
          className="px-2.5 py-1 rounded-lg hover:bg-slate-100 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-slate-200/80 rounded text-[9px] text-slate-700 font-mono">F11</kbd>
          <span>Reports</span>
        </button>
        <button
          type="button"
          onClick={() => setShowShiftCloseModal(true)}
          className="px-2.5 py-1 rounded-lg hover:bg-purple-50 text-purple-700 flex items-center gap-1 shrink-0 transition-colors active:scale-95 cursor-pointer"
        >
          <kbd className="px-1 py-0.2 bg-purple-100 text-purple-800 rounded text-[9px] font-mono">F12</kbd>
          <span>Shift Close</span>
        </button>
      </section>

      {/* 4. TWO-COLUMN SPLIT WORKSPACE (Fills remaining height, zero page scroll) */}
      <section className="flex-1 min-h-0 grid grid-cols-2 gap-2.5 overflow-hidden">
        {/* COLUMN 1: LEFT (Arrivals & Recent Reservations) */}
        <div className="flex flex-col gap-2.5 h-full min-h-0 overflow-hidden">
          {/* Card 1A: Today's Expected Arrivals */}
          <div
            onClick={() => setFocusedPane('arrivals')}
            className={`h-[50%] flex flex-col bg-white rounded-xl border ${
              focusedPane === 'arrivals' ? 'border-indigo-400 ring-2 ring-indigo-500/10' : 'border-slate-200/90'
            } shadow-2xs overflow-hidden transition-all`}
          >
            {/* Header with Filters */}
            <div className="h-10 px-3 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <LogIn className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-900">Today's Expected Arrivals</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                  {filteredArrivals.length}
                </span>

                {/* Filter Pills */}
                <div className="hidden sm:flex items-center gap-1 ml-2">
                  {['ALL', 'PENDING', 'VIP'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setArrivalFilter(f); }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                        arrivalFilter === f ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3 h-3 absolute left-2 top-2 text-slate-400" />
                  <input
                    type="text"
                    value={arrivalSearch}
                    onChange={(e) => setArrivalSearch(e.target.value)}
                    placeholder="Search guest, room..."
                    className="w-36 h-7 pl-6 pr-5 text-[11px] bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                  {arrivalSearch && (
                    <button
                      type="button"
                      onClick={() => setArrivalSearch('')}
                      className="absolute right-1.5 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setShowExpressCheckInModal(true); }}
                  className="h-7 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Check-In (F4)</span>
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
              {filteredArrivals.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-4 text-center text-slate-400">
                  <UserCheck className="w-8 h-8 text-slate-300 mb-1" />
                  <p className="text-xs font-semibold text-slate-600">No arrivals matching criteria</p>
                  <p className="text-[10px] text-slate-400">Try switching the filter to "ALL"</p>
                </div>
              ) : (
                filteredArrivals.map((arr, idx) => {
                  const isSelected = focusedPane === 'arrivals' && selectedArrivalIdx === idx;
                  const isCheckedIn = arr.status === 'Checked-In';
                  return (
                    <div
                      key={arr.id}
                      onClick={() => {
                        setFocusedPane('arrivals');
                        setSelectedArrivalIdx(idx);
                      }}
                      className={`px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer border-l-4 ${
                        isSelected ? 'bg-indigo-50/50 border-l-indigo-600' : 'hover:bg-slate-50 border-l-transparent'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex flex-col items-center justify-center font-bold font-mono text-slate-800 text-[11px] shrink-0 shadow-2xs">
                          {arr.roomNumber || '—'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 truncate">{arr.guestName}</span>
                            {arr.vip && (
                              <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-extrabold rounded shadow-2xs">VIP</span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span className="font-medium">{arr.roomType}</span>
                            <span>•</span>
                            <span className="px-1 py-0.2 rounded bg-slate-100 text-slate-700 text-[9px] font-semibold">{arr.channel}</span>
                            <span>•</span>
                            <span className="font-bold text-slate-700 flex items-center gap-1 font-mono">
                              <Clock className="w-3 h-3 text-blue-600 inline" />
                              {arr.checkInDate ? `${arr.checkInDate}, ` : ''}{arr.checkInTime || '12:30 PM'}
                            </span>
                            {arr.bookingCreatedAt && (
                              <>
                                <span>•</span>
                                <span className="text-[9px] text-slate-400">Booked: {arr.bookingCreatedAt}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-right">
                          <div className="text-[10px] font-semibold">
                            {arr.amountDue === 0 ? (
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Prepaid</span>
                            ) : (
                              <span className="text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">Due: ₹{arr.amountDue}</span>
                            )}
                          </div>
                        </div>
                        {isCheckedIn ? (
                          <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Checked In
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCheckIn(arr.id, arr.roomNumber, arr.guestName);
                            }}
                            className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer"
                          >
                            <LogIn className="w-3 h-3" />
                            <span>Check-In</span>
                            {isSelected && <span className="text-[9px] opacity-80 font-mono font-normal">[Enter]</span>}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Card 1B: Recent Reservations */}
          <div className="h-[50%] flex flex-col bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            {/* Header with Filters */}
            <div className="h-10 px-3 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-900">Recent Reservations</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                  {filteredBookings.length}
                </span>

                {/* Filter Pills */}
                <div className="hidden sm:flex items-center gap-1 ml-2">
                  {['ALL', 'OTA', 'DIRECT'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookingFilter(f)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                        bookingFilter === f ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-200'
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
                className="h-7 px-2.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-[11px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer"
              >
                <Plus className="w-3 h-3 text-blue-600" />
                <span>+ New (F2)</span>
              </button>
            </div>

            {/* List */}
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
              {filteredBookings.map((bk) => (
                <div
                  key={bk.id}
                  onClick={() => setSelectedBookingDetails(bk)}
                  className="px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 hover:text-indigo-600 transition-colors">{bk.guestName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{bk.id}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span>{bk.roomType}</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">
                        {bk.checkIn} {bk.checkInTime ? `(${bk.checkInTime})` : ''} → {bk.checkOut} {bk.checkOutTime ? `(${bk.checkOutTime})` : ''}
                      </span>
                      {bk.createdAt && (
                        <>
                          <span>•</span>
                          <span className="text-[9px] text-slate-400">Booked: {bk.createdAt}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-extrabold text-slate-900 font-mono">₹{bk.amount?.toLocaleString('en-IN') || bk.amount}</div>
                      <div className="text-[9px] text-slate-400">{bk.source}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${bk.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                      {bk.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* COLUMN 2: RIGHT (Departures & Stock/Defects Alerts) */}
        <div className="flex flex-col gap-2.5 h-full min-h-0 overflow-hidden">
          {/* Card 2A: Today's Scheduled Departures */}
          <div
            onClick={() => setFocusedPane('departures')}
            className={`h-[50%] flex flex-col bg-white rounded-xl border ${
              focusedPane === 'departures' ? 'border-purple-400 ring-2 ring-purple-500/10' : 'border-slate-200/90'
            } shadow-2xs overflow-hidden transition-all`}
          >
            {/* Header with Filters */}
            <div className="h-10 px-3 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <LogOut className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-bold text-slate-900">Today's Scheduled Departures</span>
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold">
                  {filteredDepartures.length}
                </span>

                {/* Filter Pills */}
                <div className="hidden sm:flex items-center gap-1 ml-2">
                  {['ALL', 'DUE', 'CLEARED'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setDepartureFilter(f); }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                        departureFilter === f ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/payments')}
                className="text-[11px] font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Folio Ledger</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
              {filteredDepartures.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-4 text-center text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-1" />
                  <p className="text-xs font-semibold text-slate-600">No departures in this category</p>
                  <p className="text-[10px] text-slate-400">Check-out turnovers are up to date</p>
                </div>
              ) : (
                filteredDepartures.map((dep, idx) => {
                  const isSelected = focusedPane === 'departures' && selectedDepartureIdx === idx;
                  const hasBalance = dep.balance > 0;
                  return (
                    <div
                      key={dep.id}
                      onClick={() => {
                        setFocusedPane('departures');
                        setSelectedDepartureIdx(idx);
                      }}
                      className={`px-3 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer border-l-4 ${
                        isSelected ? 'bg-purple-50/50 border-l-purple-600' : 'hover:bg-slate-50 border-l-transparent'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 text-purple-900 flex items-center justify-center font-bold font-mono text-[11px] shrink-0 shadow-2xs">
                          {dep.roomNumber}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 truncate">{dep.guestName}</span>
                          </div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>{dep.roomType}</span>
                            <span>•</span>
                            <span>{dep.nightsStayed} Nights</span>
                            <span>•</span>
                            <span className="text-slate-600">Out {dep.checkOutTime}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-right">
                          <div className="text-[10px] font-semibold">
                            {hasBalance ? (
                              <span className="text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">Due ₹{dep.balance}</span>
                            ) : (
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Cleared ₹0</span>
                            )}
                          </div>
                          <div className="text-[9px] text-slate-400 font-mono">Bill ₹{dep.billAmount}</div>
                        </div>

                        {hasBalance ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSettleModalDeparture(dep);
                            }}
                            className="h-7 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer"
                          >
                            <CreditCard className="w-3 h-3" />
                            <span>Settle [S]</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCheckOut(dep.id, dep.roomNumber);
                            }}
                            className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-2xs flex items-center gap-1 active:scale-95 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Check-Out</span>
                            {isSelected && <span className="text-[9px] opacity-80 font-mono font-normal">[Enter]</span>}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Card 2B: Critical Stock & Defects Alerts */}
          <div className="h-[50%] flex flex-col bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            {/* Header with Filters */}
            <div className="h-10 px-3 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-slate-900">Critical Stock & Defects</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                  {combinedAlerts.length}
                </span>

                {/* Filter Pills */}
                <div className="hidden sm:flex items-center gap-1 ml-2">
                  {['ALL', 'STOCK', 'DEFECTS'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setAlertFilter(f)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                        alertFilter === f ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/inventory')}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Inventory →
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => navigate('/maintenance')}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Maintenance →
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100">
              {combinedAlerts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-4 text-center text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-1" />
                  <p className="text-xs font-semibold text-slate-600">Zero pending alerts</p>
                  <p className="text-[10px] text-slate-400">All materials and defect tickets are cleared</p>
                </div>
              ) : (
                combinedAlerts.map((item) => (
                  <div key={item.id} className="px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors">
                    <div className="min-w-0 flex items-center gap-2.5">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        item.severity === 'Critical' ? 'bg-rose-500' : 'bg-amber-500'
                      }`} />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{item.title}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 truncate">{item.subtitle}</div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {item.type === 'STOCK' ? (
                        <button
                          type="button"
                          onClick={() => setPoModalItem(item.raw)}
                          className="h-6 px-2.5 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[10px] font-bold shadow-2xs active:scale-95 cursor-pointer"
                        >
                          Create PO
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTicketModalItem(item.raw)}
                          className="h-6 px-2.5 rounded-md bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 text-[10px] font-bold shadow-2xs active:scale-95 cursor-pointer"
                        >
                          View Ticket
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
       * MODAL 1: HELP CHEATSHEET MODAL (F1)
       * ========================================================================= */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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

            <div className="p-4 grid grid-cols-2 gap-2.5 max-h-[70vh] overflow-y-auto text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-mono text-[10px]">F1</kbd>
                  <span>Help Guide</span>
                </div>
                <p className="text-[11px] text-slate-500">Opens this shortcut cheatsheet from anywhere.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-mono text-[10px]">F2</kbd>
                  <span>New Booking</span>
                </div>
                <p className="text-[11px] text-slate-500">Fast modal to log Walk-in or OTA reservations.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded font-mono text-[10px]">F3</kbd>
                  <span>Room Rack Matrix</span>
                </div>
                <p className="text-[11px] text-slate-500">Directly navigate to the interactive Room Grid.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-mono text-[10px]">F4</kbd>
                  <span>Express Check-In</span>
                </div>
                <p className="text-[11px] text-slate-500">1-click guest check-in & keycard assignment drawer.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded font-mono text-[10px]">F5 / /</kbd>
                  <span>Omni-Search Palette</span>
                </div>
                <p className="text-[11px] text-slate-500">Universal search for Guests, Rooms, and Invoices.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded font-mono text-[10px]">F12</kbd>
                  <span>Shift Close / Audit</span>
                </div>
                <p className="text-[11px] text-slate-500">Review shift cash and trigger handover report.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded font-mono text-[10px]">↑ / ↓</kbd>
                  <span>List Row Selection</span>
                </div>
                <p className="text-[11px] text-slate-500">Move row selection in Arrivals or Departures.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-800 rounded font-mono text-[10px]">Enter</kbd>
                  <span>Check-In / Out</span>
                </div>
                <p className="text-[11px] text-slate-500">Executes Check-In for arrival, or Check-Out for zero-balance departure.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 col-span-2">
                <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded font-mono text-[10px]">S</kbd>
                  <span>Settle Pending Folio</span>
                </div>
                <p className="text-[11px] text-slate-500">When on a departure with outstanding balance, press S to open payment settlement modal.</p>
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

      {/* =========================================================================
       * MODAL 2: FAST NEW BOOKING MODAL (F2)
       * ========================================================================= */}
      {showNewBookingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Advance Received (₹)</label>
                  <input
                    type="number"
                    value={newBooking.advancePaid}
                    onChange={(e) => setNewBooking({ ...newBooking, advancePaid: e.target.value })}
                    className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white font-mono font-bold"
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

      {/* =========================================================================
       * MODAL 3: EXPRESS CHECK-IN DRAWER (F4)
       * ========================================================================= */}
      {showExpressCheckInModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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
                          <span className="font-mono font-bold text-slate-700">Room {arr.roomNumber === 'Unassigned' ? '102 (Auto Assign)' : arr.roomNumber}</span>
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

      {/* =========================================================================
       * MODAL 4: SETTLE FOLIO BALANCE MODAL (S)
       * ========================================================================= */}
      {settleModalDeparture && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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
                  <span className="text-base text-rose-700 font-mono font-black">₹{settleModalDeparture.balance}</span>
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

      {/* =========================================================================
       * MODAL 5: SHIFT CLOSE MODAL (F12)
       * ========================================================================= */}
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
                  <span className="font-bold text-purple-950 font-mono">₹5,000</span>
                </div>
                <div className="text-xs flex justify-between">
                  <span className="text-purple-700">Total Cash Collections:</span>
                  <span className="font-bold text-purple-950 font-mono">₹19,000</span>
                </div>
                <div className="text-xs font-bold text-purple-900 pt-1 border-t border-purple-200 flex justify-between items-center">
                  <span>Current Physical Cash in Drawer:</span>
                  <span className="text-emerald-700 font-black text-base font-mono">₹24,000</span>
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

      {/* =========================================================================
       * MODAL 6: DEFECT TICKET MODAL
       * ========================================================================= */}
      {ticketModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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

      {/* =========================================================================
       * MODAL 7: CREATE PO MODAL
       * ========================================================================= */}
      {poModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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
                  className="w-full h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold"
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

      {/* =========================================================================
       * MODAL 8: RESERVATION DETAILS MODAL (When clicking any recent booking)
       * ========================================================================= */}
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
                  <span className="font-bold text-slate-800">
                    {selectedBookingDetails.checkIn} {selectedBookingDetails.checkInTime || '12:00 PM'} → {selectedBookingDetails.checkOut} {selectedBookingDetails.checkOutTime || '11:00 AM'}
                  </span>
                </div>
              </div>

              {selectedBookingDetails.createdAt && (
                <div className="px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Booking Received / Created</span>
                  <span className="font-mono font-bold text-slate-800">{selectedBookingDetails.createdAt}</span>
                </div>
              )}

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Billing</span>
                  <span className="text-base font-extrabold font-mono text-slate-900">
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
    </div>
  );
};

export default Dashboard;
