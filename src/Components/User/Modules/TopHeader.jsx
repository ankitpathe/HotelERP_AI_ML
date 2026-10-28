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
  Wallet, 
  Bell, 
  ChevronDown,
  Plus,
  ShieldCheck,
  LogOut,
  Settings,
  Power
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
        if (isQuickActionOpen || isProfileOpen) {
          setIsQuickActionOpen(false);
          setIsProfileOpen(false);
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
        return;
      }

      // 3. F2: Toggle Quick Action Menu
      if (e.key === 'F2') {
        e.preventDefault();
        setIsQuickActionOpen((prev) => !prev);
        setIsProfileOpen(false);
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
  }, [isCollapsed, nav, isQuickActionOpen, isProfileOpen]);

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
            placeholder="Omni Search (Guest, Room, Folio)..."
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

        {/* 2. Unified "+ Quick Action ⌵" Button (Single Executive CTA) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsQuickActionOpen(!isQuickActionOpen);
              setIsProfileOpen(false);
            }}
            className="h-8.5 px-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5"/>
            <span>Quick Action</span>
            <kbd className="bg-white/20 border border-white/30 text-[9px] font-bold text-white px-1 py-0.2 rounded">F2</kbd>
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

        {/* 3. Notifications Bell */}
        <button
          type="button"
          className="relative w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
          title="Notifications"
        >
          <Bell className="w-4 h-4"/>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-bold text-white flex items-center justify-center border-2 border-white">
            3
          </span>
        </button>

        <div className="w-[1px] h-6 bg-slate-200 mx-0.5" />

        {/* 4. Interactive Profile Dropdown Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsQuickActionOpen(false);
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
