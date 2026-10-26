import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import { FOCUS_RING_CLASS, FocusBadge } from '../../../../Utils/focusTokens';
import {
  BedDouble,
  UtensilsCrossed,
  Receipt,
  LogIn,
  Users,
  ArrowUpRight
} from 'lucide-react';

export const SecondaryMetrics = ({ focusedIndex = null, onSelect = null }) => {
  const { financials, setActiveModal } = useHotel();

  const metrics = [
    {
      id: 'room-rev',
      title: "Today's Room Rev",
      value: `₹${(financials?.roomRevenue?.amount ?? 168000).toLocaleString('en-IN')}`,
      badge: {
        type: 'trend',
        text: `+${financials?.roomRevenue?.change ?? 12}%`,
        className: 'inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200'
      },
      icon: BedDouble,
      iconBoxStyle: 'bg-blue-50 text-blue-600 border border-blue-100',
      shortcut: 'F11',
      subtextLeft: 'Occupancy 78% (ADR: ₹3,300)',
      subtextRight: 'vs target',
      onClick: () => setActiveModal('REPORTS')
    },
    {
      id: 'restaurant-pos',
      title: 'Restaurant (F&B)',
      value: `₹${(financials?.restaurantRevenue?.amount ?? 48500).toLocaleString('en-IN')}`,
      badge: {
        type: 'trend',
        text: `+${financials?.restaurantRevenue?.change ?? 8}%`,
        className: 'inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200'
      },
      icon: UtensilsCrossed,
      iconBoxStyle: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      shortcut: 'F7',
      subtextLeft: '38 KOTs settled today',
      subtextRight: 'vs yesterday',
      onClick: () => setActiveModal('KOT')
    },
    {
      id: 'total-billing',
      title: 'Total Billing',
      value: `₹${(financials?.totalBilling?.amount ?? 216500).toLocaleString('en-IN')}`,
      badge: {
        type: 'trend',
        text: `+${financials?.totalBilling?.change ?? 10}%`,
        className: 'inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200'
      },
      icon: Receipt,
      iconBoxStyle: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
      shortcut: 'F8',
      subtextLeft: 'Includes GST & Service Charge',
      subtextRight: 'gross collections',
      onClick: () => setActiveModal('BILLING')
    },
    {
      id: 'today-arrivals',
      title: 'Today Arrivals',
      value: financials?.todayArrivalsCount ?? 6,
      badge: {
        type: 'status',
        text: `${financials?.todayArrivalsCount ?? 6} Scheduled`,
        className: 'inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200'
      },
      icon: LogIn,
      iconBoxStyle: 'bg-sky-50 text-sky-600 border border-sky-100',
      shortcut: 'F4',
      subtextLeft: '4 Confirmed, 2 Due',
      subtextRight: 'Desk Arrivals',
      onClick: () => setActiveModal('CHECK_IN')
    },
    {
      id: 'inhouse-departures',
      title: 'In-House & Departures',
      value: `${financials?.inHouseGuests?.count ?? 42} In-House`,
      badge: {
        type: 'status',
        text: `${financials?.todayDeparturesCount ?? 4} Departures`,
        className: 'inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200'
      },
      icon: Users,
      iconBoxStyle: 'bg-rose-50 text-rose-600 border border-rose-100',
      shortcut: 'F8',
      subtextLeft: `${financials?.inHouseGuests?.adults ?? 68} Adults, ${financials?.inHouseGuests?.children ?? 14} Kids`,
      subtextRight: 'Active Stay',
      onClick: () => setActiveModal('BILLING')
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 w-full overflow-visible">
      {metrics.map((card, idx) => {
        const Icon = card.icon;
        const isFocused = focusedIndex === idx;

        return (
          <div
            key={card.id}
            data-nav-id={`dashboard-sec-metric-${idx}`}
            tabIndex={0}
            onClick={() => {
              onSelect && onSelect(idx);
              card.onClick();
            }}
            className={`bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between min-h-[140px] cursor-pointer group select-none relative overflow-visible transition-all duration-200 ${
              isFocused ? FOCUS_RING_CLASS : 'hover:border-slate-300 hover:shadow-md'
            }`}
          >
            {/* Top Row: Icon, Title, Hardware Keycap */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${card.iconBoxStyle}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  {card.title}
                </span>
              </div>
              {card.shortcut && (
                <kbd className="inline-flex items-center text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 shadow-xs select-none">
                  {card.shortcut}
                </kbd>
              )}
            </div>

            {/* Middle Row: Primary Metric & Inline Status/Trend Badge */}
            <div className="flex items-baseline justify-between mt-3">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight font-sans">
                {card.value}
              </span>
              <span className={card.badge.className}>
                {card.badge.type === 'trend' && <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />}
                {card.badge.text}
              </span>
            </div>

            {/* Bottom Row: Operational Context & Benchmark */}
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium truncate max-w-[65%]">
                {card.subtextLeft}
              </span>
              <span className="text-slate-400 font-normal shrink-0">
                {card.subtextRight}
              </span>
            </div>

            {isFocused && <FocusBadge label={card.shortcut || 'ENTER'} />}
          </div>
        );
      })}
    </div>
  );
};

export default SecondaryMetrics;
