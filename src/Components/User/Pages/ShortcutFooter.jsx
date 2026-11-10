import React from 'react';
import { useLocation } from 'react-router-dom';
import { useHotel } from '../../../Context/HotelContext';
import ShortcutBadge from '../../../Utils/ShortcutBadge';

export const ShortcutFooter = ({ lastKeyStroke, className = '' }) => {
  const location = useLocation();

  // Show footer ONLY on the root dashboard page (/dashboard or /)
  const isDashboardHome = location.pathname === '/dashboard' || location.pathname === '/';

  if (!isDashboardHome) {
    return null; // Do not render on other specialized modules
  }

  const { setActiveModal, activeModal } = useHotel();

  const dockItems = [
    { key: '1-4', label: 'Panel Focus', action: null, primary: true },
    { key: '↑↓', label: 'Select Row', action: null },
    { key: '←→', label: 'Filter', action: null },
    { key: 'Enter', label: 'Action', action: null, primary: true },
    { key: 'S', label: 'Settle', action: null, warning: true },
    { key: 'P', label: 'Create PO', action: null },
    { key: 'F2', label: 'Booking', action: 'NEW_BOOKING', highlight: true },
    { key: 'F4', label: 'Check-In', action: 'CHECK_IN' },
    { key: '/', label: 'Search', action: () => {
      const el = document.getElementById('dashboard-quick-search');
      if (el) { el.focus(); el.select(); }
    }},
    { key: 'Esc', label: 'Close', action: () => setActiveModal(null) },
  ];

  const handleClick = (item) => {
    if (typeof item.action === 'function') {
      item.action();
    } else if (item.action) {
      setActiveModal(prev => (prev === item.action ? null : item.action));
    }
  };

  return (
    <footer className={`sticky bottom-0 z-50 h-7 bg-slate-950 border-t border-slate-800 text-slate-300 px-3 flex items-center justify-between select-none shadow-[0_-2px_10px_rgba(0,0,0,0.2)] shrink-0 w-full overflow-hidden ${className}`}>
      {/* Keyboard Contextual Dock */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden py-0.5 flex-1 min-w-0">
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mr-0.5 hidden 2xl:inline shrink-0">
          WORKSTATION ENGINE:
        </span>
        {dockItems.map((item) => {
          const isPressed = lastKeyStroke === item.key;
          const isActive = activeModal === item.action;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleClick(item)}
              title={`${item.key}: ${item.label}`}
              className={`flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-medium transition-all shrink-0 border whitespace-nowrap cursor-pointer ${
                isPressed
                  ? 'bg-blue-500 text-white border-blue-400 scale-95 shadow-inner'
                  : isActive
                  ? 'bg-blue-600/30 text-blue-300 border-blue-500/50'
                  : item.highlight
                  ? 'bg-blue-950/60 hover:bg-blue-900/60 text-blue-200 border-blue-700/50'
                  : item.warning
                  ? 'bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 border-amber-700/50'
                  : item.primary
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600/60'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border-slate-800'
              }`}
            >
              <kbd className={`px-1 py-0.2 rounded text-[9px] font-bold tabular-nums shadow-xs ${
                item.highlight
                  ? 'bg-blue-600 text-white'
                  : item.warning
                  ? 'bg-amber-600 text-white'
                  : item.primary
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-200 border border-slate-700'
              }`}>
                {item.key}
              </kbd>
              <span className="font-sans font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Live System Indicator */}
      <div className="hidden lg:flex items-center gap-2 pl-3 ml-2 border-l border-slate-800 text-[10px] text-slate-400 shrink-0 whitespace-nowrap tabular-nums">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-slate-300 font-semibold">100% KEYBOARD READY</span>
        <span className="text-slate-600">|</span>
        <span className="text-blue-400 font-mono text-[9px]">MOLIAAN v2.4</span>
      </div>
    </footer>
  );
};

export default ShortcutFooter;
