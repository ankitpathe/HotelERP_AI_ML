import React from 'react';
import { useHotelContext } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { FOCUS_RING_CLASS, FocusBadge } from '../../../../Utils/focusTokens';
import {
  BedDouble,
  CheckCircle2,
  Users,
  CalendarClock,
  Sparkles,
  Wrench,
  ChevronRight
} from 'lucide-react';

export const MetricPills = ({ focusedIndex = null, onSelect = null }) => {
  const { roomMetrics, setActiveModal } = useHotelContext();

  const metrics = [
    {
      id: 'total',
      label: 'Total Rooms',
      count: roomMetrics.total,
      percentage: '100%',
      icon: BedDouble,
      container: 'bg-blue-50 border border-blue-200 text-blue-950',
      iconWrapper: 'bg-blue-500 text-white p-2.5 rounded-lg shadow-sm',
      valueClass: 'text-2xl font-bold text-blue-950',
      percentageTag: 'bg-blue-200/80 text-blue-900 font-bold px-2 py-0.5 rounded text-xs',
      barColor: 'bg-blue-500',
      shortcut: 'F3',
      modalAction: 'ROOM_RACK'
    },
    {
      id: 'available',
      label: 'Available',
      count: roomMetrics.available.count,
      percentage: `${roomMetrics.available.percentage}%`,
      icon: CheckCircle2,
      container: 'bg-emerald-50 border border-emerald-200 text-emerald-950',
      iconWrapper: 'bg-emerald-500 text-white p-2.5 rounded-lg shadow-sm',
      valueClass: 'text-2xl font-bold text-emerald-950',
      percentageTag: 'bg-emerald-200/80 text-emerald-900 font-bold px-2 py-0.5 rounded text-xs',
      barColor: 'bg-emerald-500',
      shortcut: 'F3',
      modalAction: 'ROOM_RACK'
    },
    {
      id: 'occupied',
      label: 'Occupied',
      count: roomMetrics.occupied.count,
      percentage: `${roomMetrics.occupied.percentage}%`,
      icon: Users,
      container: 'bg-rose-50 border border-rose-200 text-rose-950',
      iconWrapper: 'bg-rose-500 text-white p-2.5 rounded-lg shadow-sm',
      valueClass: 'text-2xl font-bold text-rose-950',
      percentageTag: 'bg-rose-200/80 text-rose-900 font-bold px-2 py-0.5 rounded text-xs',
      barColor: 'bg-rose-500',
      shortcut: 'F8',
      modalAction: 'BILLING'
    },
    {
      id: 'reserved',
      label: 'Reserved',
      count: roomMetrics.reserved.count,
      percentage: `${roomMetrics.reserved.percentage}%`,
      icon: CalendarClock,
      container: 'bg-purple-50 border border-purple-200 text-purple-950',
      iconWrapper: 'bg-purple-500 text-white p-2.5 rounded-lg shadow-sm',
      valueClass: 'text-2xl font-bold text-purple-950',
      percentageTag: 'bg-purple-200/80 text-purple-900 font-bold px-2 py-0.5 rounded text-xs',
      barColor: 'bg-purple-500',
      shortcut: 'F2',
      modalAction: 'NEW_BOOKING'
    },
    {
      id: 'dirty',
      label: 'Dirty / Turn',
      count: roomMetrics.dirty.count,
      percentage: `${roomMetrics.dirty.percentage}%`,
      icon: Sparkles,
      container: 'bg-amber-50 border border-amber-200 text-amber-950',
      iconWrapper: 'bg-amber-500 text-white p-2.5 rounded-lg shadow-sm',
      valueClass: 'text-2xl font-bold text-amber-950',
      percentageTag: 'bg-amber-200/80 text-amber-900 font-bold px-2 py-0.5 rounded text-xs',
      barColor: 'bg-amber-500',
      shortcut: 'F6',
      modalAction: 'HOUSEKEEPING'
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      count: roomMetrics.maintenance.count,
      percentage: `${roomMetrics.maintenance.percentage}%`,
      icon: Wrench,
      container: 'bg-cyan-50 border border-cyan-200 text-cyan-950',
      iconWrapper: 'bg-cyan-600 text-white p-2.5 rounded-lg shadow-sm',
      valueClass: 'text-2xl font-bold text-cyan-950',
      percentageTag: 'bg-cyan-200/80 text-cyan-900 font-bold px-2 py-0.5 rounded text-xs',
      barColor: 'bg-cyan-600',
      shortcut: 'F6',
      modalAction: 'HOUSEKEEPING'
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-xs"></span>
            Room Inventory Status
          </h2>
          <span className="text-xs text-slate-500 font-mono font-semibold">| Capacity: 60 Keys</span>
        </div>
        <button
          onClick={() => setActiveModal('ROOM_RACK')}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 group transition-colors"
        >
          <span>Open Room Rack Grid</span>
          <ShortcutBadge variant="outline" size="xs">F3</ShortcutBadge>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5 overflow-visible">
        {metrics.map((item, idx) => {
          const Icon = item.icon;
          const isFocused = focusedIndex === idx;

          return (
            <div
              key={item.id}
              data-nav-id={`dashboard-metric-${idx}`}
              tabIndex={0}
              onClick={() => {
                onSelect && onSelect(idx);
                setActiveModal(item.modalAction);
              }}
              className={`${item.container} rounded-xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer select-none transition-all duration-150 group relative overflow-visible ${
                isFocused ? FOCUS_RING_CLASS : 'hover:shadow-md hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={item.iconWrapper}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={item.percentageTag}>
                  {item.percentage}
                </span>
              </div>

              <div className="mt-3">
                <span className="text-xs font-semibold text-slate-600 truncate block">
                  {item.label}
                </span>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className={`${item.valueClass} font-sans`}>
                    {item.count}
                  </span>
                  {item.shortcut && (
                    <ShortcutBadge variant="outline" size="xs">
                      {item.shortcut}
                    </ShortcutBadge>
                  )}
                </div>
              </div>

              {/* Progress meter */}
              <div className="mt-3 w-full bg-black/10 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full ${item.barColor} rounded-full transition-all duration-500`}
                  style={{ width: item.percentage }}
                />
              </div>

              {isFocused && <FocusBadge label={item.shortcut || 'ENTER'} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MetricPills;
