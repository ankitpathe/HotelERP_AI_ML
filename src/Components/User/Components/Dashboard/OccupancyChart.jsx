import React, { useState } from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { BarChart3, TrendingUp, Info } from 'lucide-react';

export const OccupancyChart = () => {
  const { occupancyTrend, setActiveModal } = useHotel();
  const [hoveredDay, setHoveredDay] = useState(null);

  const averageRate = Math.round(
    occupancyTrend.reduce((acc, curr) => acc + curr.rate, 0) / occupancyTrend.length
  );

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              7-Day Occupancy Trend
            </h3>
            <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Avg {averageRate}%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Rooms sold across last 7 days</p>
        </div>

        <button
          onClick={() => setActiveModal('REPORTS')}
          className="text-xs font-semibold text-slate-700 hover:text-blue-600 flex items-center gap-1.5 transition-colors"
        >
          <span>Analytics</span>
          <ShortcutBadge variant="outline" size="xs">F11</ShortcutBadge>
        </button>
      </div>

      {/* Bar Chart Area */}
      <div className="mt-6 pt-4 relative">
        {/* 70% Target Dashed Line */}
        <div className="absolute top-[30%] left-0 right-0 border-b border-dashed border-slate-300 z-0 flex items-center justify-end">
          <span className="text-[10px] font-mono font-semibold text-slate-500 pr-1.5 -mt-3.5 bg-white">Target 70%</span>
        </div>

        {/* Bars Container */}
        <div className="grid grid-cols-7 gap-3 sm:gap-5 items-end h-44 relative z-10 px-2">
          {occupancyTrend.map((item, idx) => {
            const isToday = item.isCurrent;
            const isHovered = hoveredDay === idx;

            return (
              <div
                key={item.day}
                className="flex flex-col items-center group relative cursor-pointer"
                onMouseEnter={() => setHoveredDay(idx)}
                onMouseLeave={() => setHoveredDay(null)}
                onClick={() => setActiveModal('REPORTS')}
              >
                {/* Floating tooltip on hover */}
                {isHovered && (
                  <div className="absolute -top-14 bg-slate-900 text-white text-[11px] font-medium py-1.5 px-2.5 rounded-lg shadow-xl z-30 pointer-events-none whitespace-nowrap animate-fade-in border border-slate-800">
                    <p className="font-bold text-blue-300">{item.day} ({item.date})</p>
                    <p>{item.rate}% Occ • {item.rooms} Rooms</p>
                    <p className="text-[10px] text-slate-400">Rev: ₹{item.revenue.toLocaleString('en-IN')}</p>
                  </div>
                )}

                {/* Percentage label above bar */}
                <span className={`text-[11px] font-mono font-bold mb-1.5 transition-colors ${
                  isToday ? 'text-blue-600 font-extrabold' : 'text-slate-600'
                }`}>
                  {item.rate}%
                </span>

                {/* The Visual Bar */}
                <div className="w-full max-w-[44px] bg-slate-100 rounded-t-lg h-32 flex items-end overflow-hidden p-1 border-x border-t border-slate-200/60">
                  <div
                    className={`w-full rounded-t transition-all duration-300 ${
                      isToday
                        ? 'bg-gradient-to-t from-blue-700 via-blue-600 to-blue-500 shadow-md shadow-blue-500/30'
                        : isHovered
                        ? 'bg-blue-400'
                        : 'bg-slate-300 hover:bg-slate-400'
                    }`}
                    style={{ height: `${item.rate}%` }}
                  />
                </div>

                {/* Day label */}
                <div className="mt-2 text-center">
                  <span className={`block text-xs font-semibold ${
                    isToday ? 'text-blue-600 font-bold' : 'text-slate-700'
                  }`}>
                    {item.day}
                  </span>
                  <span className="block text-[10px] text-slate-400 font-medium">{item.date.split(' ')[0]}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Legend */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-600"></span>
            <span className="text-xs text-slate-700 font-medium">Today (Current)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-slate-300"></span>
            <span className="text-xs text-slate-500 font-medium">Past Days</span>
          </div>
        </div>
        <div className="text-xs font-mono font-semibold text-slate-600">
          Peak: Sat (95%)
        </div>
      </div>
    </div>
  );
};

export default OccupancyChart;

