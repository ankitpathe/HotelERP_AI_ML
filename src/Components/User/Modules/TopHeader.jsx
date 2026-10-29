import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PanelLeftClose, 
  PanelLeft, 
  Building2, 
  Search, 
  Clock, 
  UserCheck, 
  CalendarPlus,
  Utensils,
  UtensilsCrossed,
  Wallet, 
  Bell, 
  ChevronDown,
  Plus,
  ShieldCheck,
  LogOut,
  Settings,
  Power,
  Sparkles,
  CheckCheck,
  ArrowRight
} from 'lucide-react';

export default function TopHeader({
  sidebarOpen,
  setSidebarOpen,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  navigate: propNavigate,
  className = ''
}) {
  const hookNavigate = useNavigate();
  const nav = propNavigate || hookNavigate;
  const searchInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Dropdown States
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Real-time Actionable Hotel Notifications
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Room 101 cleaning completed',
      subtitle: 'Inspected by Sunita (Housekeeping) • Ready for check-in',
      time: '5m ago',
      type: 'Housekeeping',
      severity: 'Info',
      actionPath: '/front-desk',
      unread: true
    },
    {
      id: 2,
      title: 'Pending KOT: Table 4 (3 items)',
      subtitle: 'Order waiting at Tandoor section > 14 mins',
      time: '8m ago',
      type: 'Restaurant POS',
      severity: 'Warning',
      actionPath: '/restaurant-pos',
      unread: true
    },
    {
      id: 3,
      title: 'VIP Guest Arrival: Mr. Singhania',
      subtitle: 'Expected at 17:00 • Executive Suite 402 prepared',
      time: '25m ago',
      type: 'Front Desk',
      severity: 'VIP',
      actionPath: '/front-desk',
      unread: true
    }
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Determine collapsed state handling both prop interfaces
  const isCollapsed = isSidebarCollapsed !== undefined 
    ? isSidebarCollapsed 
    : (sidebarOpen !== undefined ? !sidebarOpen : false);

  const handleToggleSidebar = () => {
    if (typeof setIsSidebarCollapsed === 'function') {
      setIsSidebarCollapsed(!isCollapsed);
    }
    if (typeof setSidebarOpen === 'function') {
      setSidebarOpen(isCollapsed);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard Shortcuts Engine:
  // Esc (close dropdowns), Ctrl+Alt+P (profile menu), F2 (quick action menu),
  // Ctrl+B (sidebar), F3 (search), F12 (cash register)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Esc: close any open dropdowns or blur search
      if (e.key === 'Escape') {
        if (isQuickActionOpen || isProfileOpen || isNotificationOpen) {
          setIsQuickActionOpen(false);
          setIsProfileOpen(false);
          setIsNotificationOpen(false);
          return;
        }
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
          return;
        }
      }

      // 2. Ctrl+Alt+P: Toggle Profile Menu
      if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        setIsProfileOpen((prev) => !prev);
        setIsQuickActionOpen(false);
        setIsNotificationOpen(false);
        return;
      }

      // 3. F2: Toggle Quick Action Menu
      if (e.key === 'F2') {
        e.preventDefault();
        setIsQuickActionOpen((prev) => !prev);
        setIsProfileOpen(false);
        setIsNotificationOpen(false);
        return;
      }

      // 4. Ctrl+B or Cmd+B: Toggle Sidebar
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        handleToggleSidebar();
        return;
      }

      // 5. F3: Focus Omni Search Field
      if (e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      // 6. F12: Cash Drawer / Register
      if (e.key === 'F12') {
        e.preventDefault();
        nav('/cash-drawer');
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCollapsed, nav, isQuickActionOpen, isProfileOpen, isNotificationOpen]);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  };

  return (
    <header className={`w-full h-14 bg-white border-b border-slate-200/90 px-5 flex items-center justify-between gap-3 select-none flex-nowrap z-40 ${className}`}>
      
      {/* Zone 1: Left - Sidebar Toggle & Property Brand Switcher */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={handleToggleSidebar}
          title="Toggle Sidebar (Ctrl+B)"
          className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
        >
          {isCollapsed ? <PanelLeft className="w-4 h-4"/> : <PanelLeftClose className="w-4 h-4"/>}
        </button>

        {/* Property Switcher */}
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100 transition-all cursor-pointer">
          <Building2 className="w-3.5 h-3.5 text-blue-600"/>
          <span className="text-xs font-bold text-slate-800 tracking-tight whitespace-nowrap">ABC Grand Hotel</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
          <ChevronDown className="w-3 h-3 text-slate-400 ml-1"/>
        </div>
      </div>

      {/* Zone 2: Center - Omni Search & Isolated Live Clock */}
      <div className="flex items-center gap-2.5 flex-1 max-w-xl mx-2">
        {/* Omni Search Field */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Omni Search (Guest, Room, Room Bill)..."
            className="w-full h-8 pl-8 pr-8 bg-slate-50 border border-slate-200/80 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-400 bg-white border border-slate-200 px-1 py-0.2 rounded shadow-2xs">
            F3
          </kbd>
        </div>

        {/* Dedicated Live Clock Pill (Separate from input) */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 h-8 bg-slate-50 border border-slate-200/80 rounded-lg text-slate-600 shrink-0">
          <Clock className="w-3.5 h-3.5 text-slate-400"/>
          <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">{formatDate(currentTime)}</span>
          <span className="text-slate-300">|</span>
          <span className="text-[11px] font-mono font-semibold text-slate-600 whitespace-nowrap">{formatTime(currentTime)}</span>
        </div>
      </div>

      {/* Zone 3: Right - Executive Actions & Profile Dropdown */}
      <div className="flex items-center gap-2.5 shrink-0">
        
        {/* 1. Shift / Cash Pulse Pill */}
        <div 
          onClick={() => nav('/cash-drawer')}
          className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer shadow-2xs"
          title="Open Cash Register (F12)"
        >
          <Wallet className="w-3.5 h-3.5 text-emerald-600"/>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium">Shift Cash:</span>
            <span className="font-bold text-slate-800">₹ 24,000</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
          </div>
          <kbd className="text-[9px] font-mono font-bold text-slate-400 bg-white border border-slate-200 px-1 py-0.2 rounded shadow-2xs">F12</kbd>
        </div>

        {/* 2. Redesigned Corporate Executive Quick Action CTA */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsQuickActionOpen(!isQuickActionOpen);
              setIsProfileOpen(false);
              setIsNotificationOpen(false);
            }}
            className="h-9 px-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-xs border border-blue-500 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5"/>
            <span>Quick Action</span>
            <kbd className="bg-blue-700/80 border border-blue-400/50 text-[10px] font-mono font-bold text-white px-1.5 py-0.2 rounded shadow-2xs">F2</kbd>
            <ChevronDown className="w-3.5 h-3.5 text-blue-200"/>
          </button>

          {isQuickActionOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsQuickActionOpen(false)} />
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in duration-100">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Front Desk Rapid Actions
                </div>
                <button
                  type="button"
                  onClick={() => { setIsQuickActionOpen(false); nav('/front-desk'); }}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <UserCheck className="w-3.5 h-3.5 text-blue-600"/> Express Check-In
                  </span>
                  <kbd className="text-[10px] text-slate-400">F4</kbd>
                </button>
                <button
                  type="button"
                  onClick={() => { setIsQuickActionOpen(false); nav('/new-reservation'); }}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <CalendarPlus className="w-3.5 h-3.5 text-emerald-600"/> New Reservation
                  </span>
                  <kbd className="text-[10px] text-slate-400">Alt+N</kbd>
                </button>
                <button
                  type="button"
                  onClick={() => { setIsQuickActionOpen(false); nav('/restaurant-pos'); }}
                  className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <Utensils className="w-3.5 h-3.5 text-amber-600"/> New Restaurant Order
                  </span>
                  <kbd className="text-[10px] text-slate-400">Alt+5</kbd>
                </button>
              </div>
            </>
          )}
        </div>

        {/* 3. Notifications Bell (Fully Working Dropdown) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsNotificationOpen(!isNotificationOpen);
              setIsQuickActionOpen(false);
              setIsProfileOpen(false);
            }}
            className={`relative w-9 h-9 rounded-xl border transition-all flex items-center justify-center cursor-pointer shadow-2xs ${
              isNotificationOpen 
                ? 'bg-blue-50 border-blue-300 text-blue-600' 
                : 'border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
            title="Notifications & Live Alerts"
          >
            <Bell className="w-4 h-4"/>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center border-2 border-white animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Active Notifications Popover */}
          {isNotificationOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsNotificationOpen(false)} />
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/90 py-2 z-50 animate-in fade-in duration-150 select-none overflow-hidden">
                {/* Header */}
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">Hotel Alerts & Feed</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.2 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                {/* Alerts List */}
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {notifications.map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => {
                        setNotifications((prev) => prev.map((n) => (n.id === alert.id ? { ...n, unread: false } : n)));
                        setIsNotificationOpen(false);
                        nav(alert.actionPath);
                      }}
                      className={`p-3 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-2.5 ${
                        alert.unread ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        alert.severity === 'Warning'
                          ? 'bg-amber-100 text-amber-700'
                          : alert.severity === 'VIP'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {alert.type === 'Housekeeping' ? (
                          <Sparkles className="w-3.5 h-3.5" />
                        ) : alert.type === 'Restaurant POS' ? (
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-xs truncate ${alert.unread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                            {alert.title}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0 font-mono">{alert.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{alert.subtitle}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-1" />
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
                  <span className="text-[10px] text-slate-400 font-medium">Auto-synced with Front Desk, Housekeeping & POS</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="w-[1px] h-6 bg-slate-200 mx-0.5" />

        {/* 4. Interactive Profile Dropdown Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsQuickActionOpen(false);
              setIsNotificationOpen(false);
            }}
            title="Profile Menu (Ctrl+Alt+P)"
            className="flex items-center gap-2 pl-2 py-1 pr-1.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer select-none"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
              RS
            </div>
            <div className="hidden xl:flex flex-col text-left leading-tight">
              <span className="text-xs font-bold text-slate-900 tracking-tight whitespace-nowrap">
                Rahul Sharma
              </span>
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                General Manager / Owner
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400"/>
          </button>

          {/* Active Dropdown Menu */}
          {isProfileOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200/90 py-2 z-50 animate-in fade-in duration-150 select-none">
                
                {/* User Card Header */}
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    RS
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-xs font-bold text-slate-900 leading-tight">Rahul Sharma</h4>
                    <span className="text-[11px] text-slate-400">rahul.sharma@moliaan.com</span>
                    <span className="inline-block mt-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded w-fit">
                      Super Admin / Master Role
                    </span>
                  </div>
                </div>

                {/* Menu Links */}
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => { setIsProfileOpen(false); nav('/settings/staff-roles'); }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer font-medium"
                  >
                    <ShieldCheck className="w-4 h-4 text-slate-400"/>
                    <span>Security & RBAC Clearance</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => { setIsProfileOpen(false); nav('/cash-drawer'); }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer font-medium"
                  >
                    <span className="flex items-center gap-2.5">
                      <LogOut className="w-4 h-4 text-slate-400 rotate-180"/>
                      <span>Shift Handover / Day Close</span>
                    </span>
                    <kbd className="text-[10px] text-slate-400 font-mono">F12</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setIsProfileOpen(false); nav('/settings'); }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer font-medium"
                  >
                    <span className="flex items-center gap-2.5">
                      <Settings className="w-4 h-4 text-slate-400"/>
                      <span>Property Master Settings</span>
                    </span>
                    <kbd className="text-[10px] text-slate-400 font-mono">Alt+S</kbd>
                  </button>
                </div>

                <div className="my-1 border-t border-slate-100" />

                {/* Sign Out Action */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (window.confirm('Are you sure you want to lock terminal and log out?')) {
                      localStorage.removeItem('moliaan_auth_session');
                      nav('/login');
                    }
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer font-semibold"
                >
                  <Power className="w-4 h-4 text-rose-500"/>
                  <span>Lock Terminal & Sign Out</span>
                </button>

              </div>
            </>
          )}
        </div>

      </div>
    </header>
  );
}

export { TopHeader };
