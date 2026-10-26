import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotel } from '../../../Context/HotelContext';
import { useAuth } from '../../../Context/AuthProvider';
import {
  USER_ROLES,
  checkPermission,
  getFallbackPath,
  requiresPinElevation,
  verifyRolePin
} from '../../../Config/rbacConfig';
import {
  Search,
  Bell,
  Clock,
  Calendar,
  X,
  ArrowRight,
  Building,
  Shield,
  ShieldCheck,
  ChevronDown,
  Check,
  Lock,
  KeyRound,
  AlertTriangle,
  Eye,
  EyeOff,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  Settings,
  LogOut,
  CheckCheck,
  Printer,
  Receipt,
  DollarSign,
  TrendingUp,
  CreditCard,
  QrCode,
  UserPlus,
  UtensilsCrossed,
  Wallet,
  Coins,
  Sparkles,
  Layers
} from 'lucide-react';

export const TopHeader = ({
  className = '',
  isSidebarCollapsed = false,
  setIsSidebarCollapsed = null
}) => {
  const {
    hotelInfo,
    financials,
    searchQuery,
    setSearchQuery,
    searchResults = [],
    setActiveModal,
    lowStockAlerts = [],
    notify
  } = useHotel();
  const { user, switchRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Internal collapse fallback if not passed as prop
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = isSidebarCollapsed !== undefined ? isSidebarCollapsed : internalCollapsed;
  const toggleSidebar = () => {
    if (typeof setIsSidebarCollapsed === 'function') {
      setIsSidebarCollapsed(!isSidebarCollapsed);
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  // State & Popover Controllers
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeNotificationTab, setActiveNotificationTab] = useState('alerts'); // 'alerts' | 'activity'
  const [notificationsDismissed, setNotificationsDismissed] = useState(false);

  // Cash Drawer / Shift Reconciliation State
  const [countedCash, setCountedCash] = useState('23450');
  const [shiftHandoverNotes, setShiftHandoverNotes] = useState('');

  // Security PIN Gate State Controllers
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [targetRole, setTargetRole] = useState(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPinMask, setShowPinMask] = useState(false);

  // Element Refs
  const searchInputRef = useRef(null);
  const notificationRef = useRef(null);
  const profileMenuRef = useRef(null);

  // Live ticking clock (every second)
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Format Date and Time
  const formattedTime = useMemo(() => {
    return currentTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }, [currentTime]);

  const formattedDate = useMemo(() => {
    return currentTime.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  }, [currentTime]);

  // Click outside listener for all popovers
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setIsNotificationOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hotkey Engine: F2 (Quick Check-In), F3 (Omni Search), F7 (POS/KOT), F12 (Cash Drawer/Shift), Ctrl+B (Sidebar), Esc (Dismiss)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Esc: Dismiss open modals, popovers, or clear search
      if (e.key === 'Escape') {
        if (isShiftModalOpen) {
          setIsShiftModalOpen(false);
          return;
        }
        if (isPinModalOpen) {
          setIsPinModalOpen(false);
          setPinError('');
          return;
        }
        if (isNotificationOpen) {
          setIsNotificationOpen(false);
          return;
        }
        if (isProfileMenuOpen) {
          setIsProfileMenuOpen(false);
          return;
        }
        if (showSearchDropdown || isSearchFocused || searchQuery) {
          setShowSearchDropdown(false);
          setIsSearchFocused(false);
          if (searchQuery) setSearchQuery('');
          searchInputRef.current?.blur();
          return;
        }
      }

      // 2. F2: + Quick Check-In
      if (e.key === 'F2') {
        e.preventDefault();
        handleQuickCheckIn();
        return;
      }

      // 3. F3: Focus Omni-Search
      if (e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        setIsSearchFocused(true);
        setShowSearchDropdown(true);
        return;
      }

      // 4. F7: Open Restaurant POS / KOT
      if (e.key === 'F7') {
        e.preventDefault();
        handleOpenPOS();
        return;
      }

      // 5. F12: Open Cash Drawer / Shift Reconciliation
      if (e.key === 'F12') {
        e.preventDefault();
        setIsShiftModalOpen((prev) => !prev);
        return;
      }

      // 6. Ctrl + B or Cmd + B: Toggle Sidebar Collapse
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      // 7. Quick slash '/' for search when not typing in form controls
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        setIsSearchFocused(true);
        setShowSearchDropdown(true);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isShiftModalOpen,
    isPinModalOpen,
    isNotificationOpen,
    isProfileMenuOpen,
    showSearchDropdown,
    isSearchFocused,
    searchQuery,
    isCollapsed
  ]);

  // Operational Action Handlers
  const handleQuickCheckIn = () => {
    if (typeof notify === 'function') notify('Opening Quick Check-In / Reservation...', 'info');
    navigate('/new-reservation');
  };

  const handleOpenPOS = () => {
    if (typeof notify === 'function') notify('Navigating to Restaurant POS & KOT terminal...', 'info');
    navigate('/restaurant-pos');
  };

  const handleOpenShiftDrawer = () => {
    setIsShiftModalOpen(true);
  };

  // Auto-focus first PIN box when gate modal is displayed
  useEffect(() => {
    if (isPinModalOpen) {
      setPinError('');
      setEnteredPin('');
      const timer = setTimeout(() => {
        document.getElementById('pin-box-0')?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isPinModalOpen]);

  // Dev Role Options (Super Admin strictly hidden)
  const devRoleOptions = [
    {
      value: USER_ROLES.STAFF,
      label: 'STAFF',
      subtitle: 'Floor & Front Desk Executive',
      desc: 'Operational floor: Front Desk, POS, KOT, Housekeeping, Maintenance'
    },
    {
      value: USER_ROLES.MANAGER,
      label: 'MANAGER',
      subtitle: 'Operations & Duty Manager',
      desc: 'Supervisory: Dashboard, Reservations, Rooms, Inventory, Purchasing, Payments'
    },
    {
      value: USER_ROLES.OWNER,
      label: 'OWNER',
      subtitle: 'Merchant / General Manager',
      desc: 'Full Merchant Control: Expenses, Reports, Staff RBAC, Master Settings'
    }
  ];

  // Digit Input Handlers for Luxury 4-Box PIN Layout
  const handleDigitChange = (index, value) => {
    const cleanDigit = value.replace(/\D/g, '').slice(-1);
    const chars = (enteredPin || '').split('');
    while (chars.length < 4) chars.push('');
    chars[index] = cleanDigit;
    const combined = chars.join('').slice(0, 4);
    setEnteredPin(combined);
    if (pinError) setPinError('');

    if (cleanDigit && index < 3) {
      document.getElementById(`pin-box-${index + 1}`)?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      const chars = (enteredPin || '').split('');
      while (chars.length < 4) chars.push('');
      if (!chars[index] && index > 0) {
        chars[index - 1] = '';
        setEnteredPin(chars.join('').trimEnd());
        document.getElementById(`pin-box-${index - 1}`)?.focus();
      } else {
        chars[index] = '';
        setEnteredPin(chars.join('').trimEnd());
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      document.getElementById(`pin-box-${index - 1}`)?.focus();
    } else if (e.key === 'ArrowRight' && index < 3) {
      document.getElementById(`pin-box-${index + 1}`)?.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleVerifyPinSubmit();
    }
  };

  const handleDigitPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted) {
      setEnteredPin(pasted);
      if (pinError) setPinError('');
      const targetBox = Math.min(pasted.length, 3);
      document.getElementById(`pin-box-${targetBox}`)?.focus();
    }
  };

  // Role transition execution
  const executeRoleTransition = (newRole, pin = null) => {
    if (typeof switchRole === 'function') {
      const res = switchRole(newRole, pin);
      if (!res.success) {
        setPinError(res.error || 'Access elevation rejected.');
        if (typeof notify === 'function') {
          notify(`Security Alert: Elevation to ${newRole} rejected. Invalid security PIN.`, 'error');
        }
        return false;
      }
    }

    try {
      localStorage.setItem('moliaan_user_role', newRole);
    } catch (e) {
      console.warn('Could not persist role', e);
    }

    if (typeof notify === 'function') {
      notify(
        pin
          ? `Privilege elevated to ${newRole}. Verified by Security PIN.`
          : `Switched role to ${newRole}. Permissions updated.`,
        'success'
      );
    }

    if (!checkPermission(newRole, location.pathname)) {
      const fallback = getFallbackPath(location.pathname, newRole);
      navigate(fallback);
    }
    return true;
  };

  const handleRoleSelect = (newRole) => {
    setShowRoleDropdown(false);
    if (user?.role === newRole) return;

    if (requiresPinElevation(user?.role, newRole)) {
      setTargetRole(newRole);
      setEnteredPin('');
      setPinError('');
      setIsPinModalOpen(true);
      return;
    }

    executeRoleTransition(newRole);
  };

  const handleVerifyPinSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!enteredPin || enteredPin.trim().length === 0) {
      setPinError('Please enter the 4-digit security PIN.');
      return;
    }

    if (!verifyRolePin(targetRole, enteredPin)) {
      setPinError('Invalid Passcode. Access elevation rejected.');
      if (typeof notify === 'function') {
        notify(`Security Alert: Elevation to ${targetRole} rejected. Invalid security PIN.`, 'error');
      }
      return;
    }

    const success = executeRoleTransition(targetRole, enteredPin);
    if (success) {
      setIsPinModalOpen(false);
      setTargetRole(null);
      setEnteredPin('');
      setPinError('');
    }
  };

  // Actionable Active Hotel Alerts List
  const activeHotelAlerts = [
    {
      id: 1,
      title: 'Room 101 cleaning completed',
      subtitle: 'Inspected by Sunita (Housekeeping) • Ready for check-in',
      time: '5m ago',
      type: 'Housekeeping',
      severity: 'Info',
      actionPath: '/rooms'
    },
    {
      id: 2,
      title: 'Pending KOT: Table 4 (3 items)',
      subtitle: 'Order waiting at Tandoor section > 14 mins',
      time: '8m ago',
      type: 'Restaurant POS',
      severity: 'Warning',
      actionPath: '/restaurant-pos'
    },
    {
      id: 3,
      title: 'VIP Guest Arrival: Mr. Singhania',
      subtitle: 'Expected at 17:00 • Executive Suite 402 prepared',
      time: '25m ago',
      type: 'Front Desk',
      severity: 'VIP',
      actionPath: '/front-desk'
    },
  ];

  const unreadAlertCount = notificationsDismissed ? 0 : 3;

  return (
    <header
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs h-14 px-3 flex items-center justify-between flex-shrink-0 select-none ${className}`}
    >
      {/* -------------------------------------------------------------------
       * LEFT GROUP: [Property Selector] | [Omni Search F3]
       * ------------------------------------------------------------------- */}
      <div className="flex items-center gap-2 flex-1 max-w-xl min-w-0">
        {/* Sidebar Collapse Toggle Button */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 border border-slate-200/80 shadow-2xs"
          title={`Toggle Sidebar (${navigator.platform.includes('Mac') ? 'Cmd+B' : 'Ctrl+B'})`}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-slate-700" />
          ) : (
            <PanelLeftClose className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* 1. [Property Selector] */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80 text-xs shrink-0 font-medium text-slate-700">
          <Building className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="font-bold text-slate-900 truncate max-w-[130px]">
            {hotelInfo?.name || 'ABC Grand Hotel'}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
        </div>

        {/* 2. [Omni Search F3] */}
        <div className="relative flex-1 min-w-[160px] max-w-md">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </div>

          <input
            ref={searchInputRef}
            id="omni-search-input"
            type="text"
            placeholder="Search Guest, Room, Folio (F3)..."
            value={searchQuery || ''}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDropdown(true);
            }}
            onFocus={() => {
              setIsSearchFocused(true);
              setShowSearchDropdown(true);
            }}
            onBlur={() => setIsSearchFocused(false)}
            className={`w-full pl-8 pr-14 h-8 text-xs bg-slate-50 hover:bg-slate-100/70 focus:bg-white border transition-all rounded-xl outline-none placeholder:text-slate-400 text-slate-800 font-semibold ${
              isSearchFocused
                ? 'border-blue-500 ring-2 ring-blue-500/20 bg-white'
                : 'border-slate-200/90'
            }`}
          />

          <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center gap-1 pointer-events-none">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="pointer-events-auto p-0.5 text-slate-400 hover:text-slate-700 rounded transition-colors"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-[9px] font-mono text-slate-400 bg-slate-200/70 border border-slate-300/80 px-1 py-0.2 rounded font-bold">
                F3
              </span>
            )}
          </div>

          {/* Omni-Search Live Results Popover */}
          {showSearchDropdown && searchQuery && searchQuery.trim().length > 0 && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowSearchDropdown(false)}
              />
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden max-h-96 overflow-y-auto animate-in fade-in duration-100">
                <div className="p-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="font-bold text-slate-700">
                    Search Results ({searchResults.length})
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Press ESC to dismiss</span>
                </div>

                {searchResults.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No guests, rooms, or bookings matching <strong className="text-slate-600">"{searchQuery}"</strong>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {searchResults.map((result) => (
                      <div
                        key={result.key || result.id || Math.random()}
                        onClick={() => {
                          setShowSearchDropdown(false);
                          if (result.type === 'Arrival') setActiveModal('CHECK_IN');
                          else if (result.type === 'Departure') setActiveModal('BILLING');
                          else if (result.type === 'Reservation') setActiveModal('ROOM_RACK');
                          else navigate('/front-desk');
                        }}
                        className="p-2.5 hover:bg-blue-50/70 cursor-pointer transition-colors flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase shrink-0 ${
                              result.type === 'Arrival'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : result.type === 'Departure'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {result.type}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                              {result.title}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">{result.subtitle}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* -------------------------------------------------------------------
       * RIGHT GROUP: Layout Order Matching Specifications 1:1
       * [Date & Live Clock] | [+ Quick Check-In F2] | [KOT/POS F7] | [Cash Drawer F12] | [Bell Alerts] | [User Profile]
       * ------------------------------------------------------------------- */}
      <div className="flex items-center gap-2 shrink-0">
        {/* 3. [Date & Live Clock] */}
        <div className="hidden md:flex items-center gap-1.5 px-2 py-1 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
          <div className="flex items-center gap-1 text-slate-600 font-medium">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span className="font-semibold text-[11px] whitespace-nowrap">{formattedDate}</span>
          </div>
          <div className="h-3 w-px bg-slate-300" />
          <div className="flex items-center gap-1 font-mono font-bold text-slate-900 tracking-tight text-[11px] whitespace-nowrap">
            <Clock className="w-3 h-3 text-blue-600 animate-pulse" />
            <span>{formattedTime}</span>
          </div>
        </div>

        {/* 4. [+ Quick Check-In (F2)] CTA Button */}
        <button
          type="button"
          onClick={handleQuickCheckIn}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          title="Quick Check-In / New Reservation (F2)"
        >
          <UserPlus className="w-3.5 h-3.5 shrink-0" />
          <span>+ Quick Check-In</span>
          <span className="text-[10px] font-mono bg-blue-500/80 px-1 py-0.2 rounded border border-blue-400/60 font-semibold hidden sm:inline-block">
            F2
          </span>
        </button>

        {/* 5. [KOT / POS (F7)] Button */}
        <button
          type="button"
          onClick={handleOpenPOS}
          className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 font-semibold px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          title="Restaurant POS & Kitchen KOT (F7)"
        >
          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>KOT / POS</span>
          <span className="text-[10px] font-mono bg-white px-1 py-0.2 rounded border border-amber-200 text-amber-700 font-bold hidden sm:inline-block">
            F7
          </span>
        </button>

        {/* 6. [Cash Drawer / Shift (F12)] Button */}
        <button
          type="button"
          onClick={handleOpenShiftDrawer}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          title="Cash Drawer & Shift Reconciliation (F12)"
        >
          <Wallet className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <span className="hidden xl:inline">Cash Drawer / Shift</span>
          <span className="xl:hidden">Shift</span>
          <span className="text-[10px] font-mono bg-white px-1 py-0.2 rounded border border-slate-300 text-slate-600 font-bold hidden sm:inline-block">
            F12
          </span>
        </button>

        {/* 7. [Bell Alerts] Actionable Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className="p-1.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative cursor-pointer border border-slate-200/80 shadow-2xs"
            title="Active Operational Alerts & Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadAlertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white font-mono text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadAlertCount}
              </span>
            )}
          </button>

          {/* Actionable Alerts Popover */}
          {isNotificationOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="p-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-900">Active Hotel Alerts</span>
                  {unreadAlertCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 text-[10px] font-mono font-bold">
                      {unreadAlertCount} New
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setNotificationsDismissed(true);
                    if (typeof notify === 'function') notify('All alerts marked as acknowledged.', 'info');
                  }}
                  className="text-[10px] text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
                >
                  Mark all read
                </button>
              </div>

              {/* Alerts Body */}
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notificationsDismissed ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    <CheckCheck className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
                    All active alerts cleared!
                  </div>
                ) : (
                  activeHotelAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => {
                        setIsNotificationOpen(false);
                        navigate(alert.actionPath);
                      }}
                      className="p-3 hover:bg-blue-50/50 transition-colors cursor-pointer flex items-start justify-between gap-2 group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              alert.severity === 'Warning'
                                ? 'bg-amber-500'
                                : alert.severity === 'VIP'
                                ? 'bg-purple-500'
                                : 'bg-emerald-500'
                            }`}
                          />
                          <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                            {alert.title}
                          </p>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{alert.subtitle}</p>
                        <span className="text-[9px] font-mono text-slate-400 block mt-1">
                          {alert.type} • {alert.time}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                    </div>
                  ))
                )}
              </div>

              {/* Popover Footer */}
              <div className="p-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs px-3">
                <span className="text-[10px] text-slate-500">Auto-refreshes every 30s</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsNotificationOpen(false);
                    navigate('/dashboard');
                  }}
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <span>Operations Hub</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 8. [User Profile] Capsule & Executive Menu */}
        <div className="relative pl-1 border-l border-slate-200" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer select-none text-left"
          >
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-blue-100 shadow-2xs shrink-0">
              {(user?.name || 'Rahul Sharma')
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>

            <div className="hidden xl:block min-w-0 pr-1">
              <div className="text-xs font-bold text-slate-900 leading-tight truncate">
                {user?.name || 'Rahul Sharma'}
              </div>
              <div className="text-[10px] text-slate-500 leading-tight truncate">
                {user?.role === USER_ROLES.STAFF
                  ? 'Front Desk Executive'
                  : user?.role === USER_ROLES.MANAGER
                  ? 'Operations Manager'
                  : 'General Manager / Owner'}
              </div>
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                isProfileMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Luxury Profile Popover Menu */}
          {isProfileMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 p-2 animate-in fade-in zoom-in-95 duration-150">
              {/* Profile Snapshot Header */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                  {(user?.name || 'RS').split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Rahul Sharma'}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email || 'rahul.sharma@abcgrand.com'}</p>
                  <span className="text-[9px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-200 inline-block mt-0.5">
                    {user?.terminalId || 'FD-TERM-01'} • Online
                  </span>
                </div>
              </div>

              {/* Dev Environment Simulation Role Selector */}
              <div className="mt-2 p-2 bg-slate-50/70 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
                    Role Simulation
                  </span>
                  <span className="text-[9px] font-mono font-bold text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                    PIN GATE
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {devRoleOptions.map((opt) => {
                    const isSelected = user?.role === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleRoleSelect(opt.value)}
                        className={`py-1 px-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer text-center ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                        title={opt.desc}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Menu Actions */}
              <div className="py-1.5 space-y-0.5 text-xs text-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    navigate('/staff');
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>My Account & Roles</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-500" />
                  <span>Master Hotel Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    setIsShiftModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Wallet className="w-3.5 h-3.5 text-slate-500" />
                    <span>Shift & Drawer Report</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1 py-0.2 rounded border border-slate-200">
                    F12
                  </span>
                </button>
              </div>

              <div className="my-1 border-t border-slate-100" />

              {/* Logout Action */}
              <button
                type="button"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  if (typeof logout === 'function') logout();
                  if (typeof notify === 'function') notify('Session locked. Signed out safely.', 'info');
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors text-left font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lock Terminal & Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* -------------------------------------------------------------------
       * MODAL 1: DAY SHIFT & CASH DRAWER RECONCILIATION MODAL (F12)
       * ------------------------------------------------------------------- */}
      {isShiftModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 select-none animate-in fade-in duration-150"
            onClick={() => setIsShiftModalOpen(false)}
          >
            <div
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-left animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Accent Bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-blue-600 to-indigo-600" />

              {/* Modal Header */}
              <div className="p-4 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Day Shift & Cash Drawer Reconciliation
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium">
                      Terminal {user?.terminalId || 'FD-TERM-01'} • Duty Executive: {user?.name || 'Rahul Sharma'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsShiftModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 space-y-4 text-xs">
                {/* 4 Shift Revenue Breakdown Cards */}
                <div className="grid grid-cols-4 gap-2.5">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-medium block">Opening Float</span>
                    <strong className="text-xs font-mono font-bold text-slate-900 block mt-0.5">₹5,000</strong>
                    <span className="text-[9px] text-slate-400 font-medium">Petty Float</span>
                  </div>

                  <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200/80">
                    <span className="text-[10px] text-emerald-700 font-medium block">Cash In Hand</span>
                    <strong className="text-xs font-mono font-bold text-emerald-950 block mt-0.5">₹18,450</strong>
                    <span className="text-[9px] text-emerald-600 font-medium">14 Folios</span>
                  </div>

                  <div className="p-2.5 bg-blue-50/70 rounded-xl border border-blue-200/80">
                    <span className="text-[10px] text-blue-700 font-medium block">UPI / Soundbox</span>
                    <strong className="text-xs font-mono font-bold text-blue-950 block mt-0.5">₹34,200</strong>
                    <span className="text-[9px] text-blue-600 font-medium">Dynamic QR</span>
                  </div>

                  <div className="p-2.5 bg-purple-50/70 rounded-xl border border-purple-200/80">
                    <span className="text-[10px] text-purple-700 font-medium block">Card EDC Swipes</span>
                    <strong className="text-xs font-mono font-bold text-purple-950 block mt-0.5">₹26,800</strong>
                    <span className="text-[9px] text-purple-600 font-medium">PineLabs EDC</span>
                  </div>
                </div>

                {/* Total Day Revenue Banner */}
                <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                      Total Shift Revenue (All Modes)
                    </span>
                    <div className="text-lg font-mono font-black text-emerald-400">₹79,450.00</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono block">
                      Target Cash in Drawer
                    </span>
                    <strong className="text-sm font-mono text-white">₹23,450.00</strong>
                  </div>
                </div>

                {/* Counted Cash Verification */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Physical Counted Cash in Cash Drawer (₹)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={countedCash}
                      onChange={(e) => setCountedCash(e.target.value)}
                      placeholder="Enter counted cash"
                      className="w-full h-9 pl-3 pr-24 rounded-xl border border-slate-300 font-mono text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Balanced (₹0.00)
                    </span>
                  </div>
                </div>

                {/* Shift Handover Notes */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Shift Handover Remarks & Cash Notes
                  </label>
                  <textarea
                    rows={2}
                    value={shiftHandoverNotes}
                    onChange={(e) => setShiftHandoverNotes(e.target.value)}
                    placeholder="Enter cashier handover notes, room deposits held, or cashier change balances..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 resize-none font-medium"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof notify === 'function') notify('Printing Shift Reconciliation Summary Slip...', 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Shift Slip</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsShiftModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsShiftModalOpen(false);
                      if (typeof notify === 'function') notify('✓ Shift reconciled & cash drawer closed successfully!', 'success');
                    }}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Reconcile & Close Shift</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* -------------------------------------------------------------------
       * MODAL 2: SECURITY PIN GATE MODAL (Upward Role Elevation)
       * ------------------------------------------------------------------- */}
      {isPinModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 select-none animate-in fade-in duration-150"
            onClick={() => {
              setIsPinModalOpen(false);
              setPinError('');
            }}
          >
            <div
              className="relative w-full max-w-[420px] bg-white rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] border border-slate-200 overflow-hidden text-left animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsPinModalOpen(false);
                  setPinError('');
                }
              }}
            >
              {/* Top Accent Gradient Bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />

              {/* Modal Header */}
              <div className="p-5 bg-gradient-to-b from-slate-50/90 to-white border-b border-slate-100 flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 flex items-center justify-center text-blue-600 shadow-2xs shrink-0">
                    <KeyRound className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/80">
                        PRIVILEGE GATE
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">AUTHORIZATION</span>
                    </div>
                    <h3 className="text-sm font-black text-slate-900 tracking-tight mt-0.5">Security PIN Required</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Elevating from <strong className="text-slate-700 font-mono">{user?.role}</strong> to{' '}
                      <strong className="text-blue-700 font-mono">{targetRole}</strong>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPinModalOpen(false);
                    setPinError('');
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleVerifyPinSubmit} className="p-6 space-y-5">
                {/* Context Notice Card */}
                <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-3.5 flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div className="text-xs text-slate-600 leading-relaxed">
                    {targetRole === USER_ROLES.OWNER ? (
                      <span>
                        <strong className="text-slate-800">Master Owner Tier:</strong> Unlocks master financial ledger, operating outflows, audited analytics, staff RBAC credentials, and master hotel settings.
                      </span>
                    ) : (
                      <span>
                        <strong className="text-slate-800">Operations Manager Tier:</strong> Unlocks central reservations tape chart, room inventory, procurement orders, and cash register.
                      </span>
                    )}
                  </div>
                </div>

                {/* 4-Box PIN Layout */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Enter 4-Digit Passcode</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPinMask(!showPinMask)}
                      className="text-[11px] text-slate-500 hover:text-blue-600 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      {showPinMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPinMask ? 'Hide' : 'Show'}</span>
                    </button>
                  </div>

                  {/* 4 Discrete Square Input Boxes */}
                  <div className="flex items-center justify-center gap-3 my-3">
                    {[0, 1, 2, 3].map((idx) => {
                      const char = enteredPin[idx] || '';
                      return (
                        <input
                          key={idx}
                          id={`pin-box-${idx}`}
                          type={showPinMask ? 'text' : 'password'}
                          inputMode="numeric"
                          maxLength={1}
                          value={char ? (showPinMask ? char : '●') : ''}
                          onChange={(e) => handleDigitChange(idx, e.target.value)}
                          onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                          onPaste={handleDigitPaste}
                          className={`w-14 h-16 text-center text-2xl font-mono font-bold rounded-2xl border transition-all outline-none shadow-2xs ${
                            pinError
                              ? 'border-rose-400 bg-rose-50/50 text-rose-700 ring-4 ring-rose-100'
                              : char
                              ? 'border-blue-600 bg-blue-50/40 text-blue-900 ring-2 ring-blue-100'
                              : 'border-slate-300 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-100 text-slate-800'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Error Banner */}
                  {pinError && (
                    <div className="flex items-center justify-center gap-2 mt-2 px-3 py-2 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 animate-in fade-in">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{pinError}</span>
                    </div>
                  )}

                  {/* Demo Passcode Auto-Fill Helper */}
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/80">
                    <span>Default Passcode:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const defaultPin = targetRole === USER_ROLES.OWNER ? '8899' : '2026';
                        setEnteredPin(defaultPin);
                        if (pinError) setPinError('');
                        document.getElementById('pin-box-3')?.focus();
                      }}
                      className="text-blue-600 hover:text-blue-700 font-mono font-bold hover:underline cursor-pointer flex items-center gap-1"
                    >
                      Auto-fill {targetRole === USER_ROLES.OWNER ? '8899 (Owner)' : '2026 (Manager)'}
                    </button>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPinModalOpen(false);
                      setPinError('');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-md shadow-blue-600/20 hover:shadow-lg transition-all rounded-xl flex items-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Verify & Elevate</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};

export default TopHeader;
