import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { FOCUS_RING_CLASS, FocusBadge } from '../../../../Utils/focusTokens';
import {
  HelpCircle,
  CalendarPlus,
  Grid3X3,
  LogIn,
  Search,
  Sparkles,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  BarChart3,
  Moon
} from 'lucide-react';

const iconsMap = {
  HelpCircle,
  CalendarPlus,
  Grid: Grid3X3,
  LogIn,
  Search,
  Sparkles,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  BarChart3,
  Lock: Moon
};

const keyStyles = {
  F1: {
    container: 'bg-slate-50 border border-slate-300 text-slate-900 font-semibold hover:bg-slate-100',
    iconColor: 'text-slate-600',
    badgeClass: '!bg-slate-200 !text-slate-800 !border-slate-300'
  },
  F2: {
    container: 'bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold hover:bg-emerald-100',
    iconColor: 'text-emerald-600',
    badgeClass: '!bg-emerald-200/90 !text-emerald-900 !border-emerald-300'
  },
  F3: {
    container: 'bg-sky-50 border border-sky-300 text-sky-900 font-semibold hover:bg-sky-100',
    iconColor: 'text-sky-600',
    badgeClass: '!bg-sky-200/90 !text-sky-900 !border-sky-300'
  },
  F4: {
    container: 'bg-blue-50 border border-blue-300 text-blue-900 font-semibold hover:bg-blue-100',
    iconColor: 'text-blue-600',
    badgeClass: '!bg-blue-200/90 !text-blue-900 !border-blue-300'
  },
  F5: {
    container: 'bg-indigo-50 border border-indigo-300 text-indigo-900 font-semibold hover:bg-indigo-100',
    iconColor: 'text-indigo-600',
    badgeClass: '!bg-indigo-200/90 !text-indigo-900 !border-indigo-300'
  },
  F6: {
    container: 'bg-purple-50 border border-purple-300 text-purple-900 font-semibold hover:bg-purple-100',
    iconColor: 'text-purple-600',
    badgeClass: '!bg-purple-200/90 !text-purple-900 !border-purple-300'
  },
  F7: {
    container: 'bg-amber-50 border border-amber-300 text-amber-900 font-semibold hover:bg-amber-100',
    iconColor: 'text-amber-600',
    badgeClass: '!bg-amber-200/90 !text-amber-900 !border-amber-300'
  },
  F8: {
    container: 'bg-violet-50 border border-violet-300 text-violet-900 font-semibold hover:bg-violet-100',
    iconColor: 'text-violet-600',
    badgeClass: '!bg-violet-200/90 !text-violet-900 !border-violet-300'
  },
  F9: {
    container: 'bg-teal-50 border border-teal-300 text-teal-900 font-semibold hover:bg-teal-100',
    iconColor: 'text-teal-600',
    badgeClass: '!bg-teal-200/90 !text-teal-900 !border-teal-300'
  },
  F11: {
    container: 'bg-rose-50 border border-rose-300 text-rose-900 font-semibold hover:bg-rose-100',
    iconColor: 'text-rose-600',
    badgeClass: '!bg-rose-200/90 !text-rose-900 !border-rose-300'
  },
  F12: {
    container: 'bg-slate-100 border border-slate-300 text-slate-900 font-semibold hover:bg-slate-200',
    iconColor: 'text-slate-900',
    badgeClass: '!bg-slate-200 !text-slate-900 !border-slate-400'
  }
};

export const QuickActionsBar = ({ focusedIndex = null, onSelect = null }) => {
  const { quickActions, setActiveModal } = useHotel();

  const handleActionClick = (action) => {
    if (action.action === 'SEARCH') {
      const el = document.getElementById('global-search-input');
      if (el) {
        el.focus();
        el.select();
      }
    } else {
      setActiveModal(action.action);
    }
  };

  return (
    <div className="w-full overflow-visible">
      <div className="flex items-center justify-between mb-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-xs"></span>
          Quick Operational Triggers (Function Keys)
        </h3>
        <span className="text-[11px] text-slate-500 font-mono font-medium">Zero Mouse Latency Protocol</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 overflow-visible">
        {quickActions.map((qa, idx) => {
          const style = keyStyles[qa.key] || {
            container: 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200',
            iconColor: 'text-slate-500',
            badgeClass: ''
          };
          const Icon = (qa.key === 'F6' ? UtensilsCrossed : (iconsMap[qa.icon] || CalendarPlus));
          const displayLabel = qa.key === 'F6' ? 'Restaurant POS' : qa.label;
          const displayDesc = qa.key === 'F6' ? 'Table Orders & Billing' : qa.description;
          const isFocused = focusedIndex === idx;

          return (
            <div
              key={qa.key}
              data-nav-id={`dashboard-qa-${idx}`}
              tabIndex={0}
              onClick={() => {
                onSelect && onSelect(idx);
                handleActionClick(qa);
              }}
              className={`p-3.5 rounded-xl border cursor-pointer select-none transition-all duration-150 flex flex-col justify-between group relative overflow-visible ${
                style.container
              } shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] ${
                isFocused ? FOCUS_RING_CLASS : 'hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between">
                <ShortcutBadge
                  variant="outline"
                  size="xs"
                  className={style.badgeClass}
                >
                  {qa.key}
                </ShortcutBadge>
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${style.iconColor}`}
                />
              </div>

              <div className="mt-3.5">
                <p className="text-xs font-bold truncate">
                  {displayLabel}
                </p>
                <p className="text-[11px] truncate mt-0.5 opacity-80">
                  {displayDesc}
                </p>
              </div>

              {isFocused && <FocusBadge label={qa.key} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActionsBar;

