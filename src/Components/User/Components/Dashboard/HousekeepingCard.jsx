import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { Sparkles, CheckCircle2, Hourglass, Wrench, AlertTriangle, ChevronRight } from 'lucide-react';

export const HousekeepingCard = () => {
  const { housekeepingStats, setActiveModal, updateRoomCleaning } = useHotel();

  const statuses = [
    {
      label: 'Clean Rooms',
      count: housekeepingStats.clean,
      icon: CheckCircle2,
      container: 'bg-emerald-50 border border-emerald-200 text-emerald-950',
      badge: 'bg-emerald-500 text-white p-1.5 rounded-lg shadow-sm flex items-center justify-center',
      countColor: 'text-emerald-950',
      tag: 'Ready'
    },
    {
      label: 'Dirty Rooms',
      count: housekeepingStats.dirty,
      icon: AlertTriangle,
      container: 'bg-rose-50 border border-rose-200 text-rose-950',
      badge: 'bg-rose-500 text-white p-1.5 rounded-lg shadow-sm flex items-center justify-center',
      countColor: 'text-rose-950',
      tag: housekeepingStats.dirtyRooms[0] || '1 Room'
    },
    {
      label: 'In Progress',
      count: housekeepingStats.inProgress,
      icon: Hourglass,
      container: 'bg-amber-50 border border-amber-200 text-amber-950',
      badge: 'bg-amber-500 text-white p-1.5 rounded-lg shadow-sm flex items-center justify-center',
      countColor: 'text-amber-950',
      tag: 'Active'
    },
    {
      label: 'Maintenance',
      count: housekeepingStats.maintenance,
      icon: Wrench,
      container: 'bg-slate-100 border border-slate-300 text-slate-900',
      badge: 'bg-slate-800 text-white p-1.5 rounded-lg shadow-sm flex items-center justify-center',
      countColor: 'text-slate-900',
      tag: housekeepingStats.maintenanceRooms[0] || '1 Room'
    }
  ];

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            Housekeeping Status
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Real-time room readiness</p>
        </div>

        <button
          onClick={() => setActiveModal('HOUSEKEEPING')}
          className="text-xs font-semibold text-slate-700 hover:text-blue-600 flex items-center gap-1.5 transition-colors"
        >
          <span>Manage</span>
          <ShortcutBadge variant="outline" size="xs">F6</ShortcutBadge>
        </button>
      </div>

      {/* Grid of status tiles */}
      <div className="grid grid-cols-2 gap-3 my-4">
        {statuses.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={idx}
              onClick={() => setActiveModal('HOUSEKEEPING')}
              className={`p-3.5 rounded-xl border ${s.container} cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold truncate">{s.label}</span>
                <div className={s.badge}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between">
                <span className={`text-2xl font-bold font-sans tracking-tight ${s.countColor}`}>{s.count}</span>
                {s.tag && (
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white/90 border border-black/10 shadow-2xs">
                    {s.tag}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick alert banner */}
      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          <span className="text-xs font-medium">Room 204 flagged: Priority checkout cleaning</span>
        </div>
        <button
          onClick={() => updateRoomCleaning('204', 'Clean')}
          className="text-xs font-bold text-blue-700 hover:text-white bg-blue-50 hover:bg-blue-600 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors shadow-2xs"
        >
          Mark Clean
        </button>
      </div>
    </div>
  );
};

export default HousekeepingCard;

