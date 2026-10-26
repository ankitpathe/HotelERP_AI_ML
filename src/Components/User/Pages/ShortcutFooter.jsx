import React from 'react';
import { useLocation } from 'react-router-dom';
import { useHotel } from '../../../Context/HotelContext';
import ShortcutBadge from '../../../Utils/ShortcutBadge';

export const ShortcutFooter = ({ lastKeyStroke, className = '' }) => {
  const location = useLocation();

  // Show footer ONLY on the root dashboard page (/dashboard or /)
  const isDashboardHome = location.pathname === '/dashboard' || location.pathname === '/';

  if (!isDashboardHome) {
    return null; // Do not render on /reservations, /rooms, /front-desk, etc.
  }

  const { setActiveModal, activeModal } = useHotel();

  const shortcuts = [
    { key: 'F1', label: 'Help', action: 'HELP' },
    { key: 'F2', label: 'New Booking', action: 'NEW_BOOKING', highlight: true },
    { key: 'F3', label: 'Room Rack', action: 'ROOM_RACK' },
    { key: 'F4', label: 'Check-In', action: 'CHECK_IN' },
    { key: 'F5', label: 'Search', action: () => {
      const el = document.getElementById('global-search-input');
      if (el) { el.focus(); el.select(); }
    }},
    { key: 'F6', label: 'Housekeeping', action: 'HOUSEKEEPING' },
    { key: 'F7', label: 'KOT', action: 'KOT' },
    { key: 'F8', label: 'Billing', action: 'BILLING' },
    { key: 'F9', label: 'Payments', action: 'PAYMENTS' },
    { key: 'F11', label: 'Reports', action: 'REPORTS' },
    { key: 'F12', label: 'Day Closing', action: 'DAY_CLOSING' },
    { key: 'Esc', label: 'Close / Cancel', action: () => setActiveModal(null) },
  ];

  const handleClick = (s) => {
    if (typeof s.action === 'function') {
      s.action();
    } else {
      setActiveModal(prev => (prev === s.action ? null : s.action));
    }
  };

  return (
    <footer className={`sticky bottom-0 z-50 h-10 bg-slate-900 border-t border-slate-800 text-slate-300 px-4 flex items-center justify-between select-none shadow-[0_-2px_10px_rgba(0,0,0,0.1)] flex-shrink-0 w-full ${className}`}>
      {/* Keyboard Pills Reel */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1 min-w-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden 2xl:inline flex-shrink-0">
          Shortcuts:
        </span>
        {shortcuts.map((s) => {
          const isPressed = lastKeyStroke === s.key;
          const isActive = activeModal === s.action;

          return (
            <button
              key={s.key}
              onClick={() => handleClick(s)}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium transition-all flex-shrink-0 border ${
                isPressed
                  ? 'bg-blue-500 text-white border-blue-400 scale-95 shadow-inner'
                  : isActive
                  ? 'bg-blue-600/30 text-blue-300 border-blue-500/50'
                  : s.highlight
                  ? 'bg-slate-800 hover:bg-slate-700/80 text-white border-blue-500/40'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border-slate-700/60'
              }`}
            >
              <ShortcutBadge
                variant={s.highlight ? 'primary' : isActive ? 'primary' : 'dark'}
                size="xs"
                className={isPressed ? 'scale-110 !bg-white !text-blue-900' : ''}
              >
                {s.key}
              </ShortcutBadge>
              <span className="text-[11px] font-sans font-medium whitespace-nowrap">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Merged Navigation Hint for Desk / Room Rack */}
      <div className="hidden lg:flex items-center gap-2 pl-3 ml-2 border-l border-slate-800 text-[11px] font-mono text-slate-400 flex-shrink-0 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-slate-300">Arrow Keys (↑ ↓ ← →) Navigate</span>
        <span className="text-slate-600">|</span>
        <span className="text-blue-400 font-semibold">Enter Inspect</span>
      </div>
    </footer>
  );
};

export default ShortcutFooter;


