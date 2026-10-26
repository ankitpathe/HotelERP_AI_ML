import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { CalendarPlus, BookmarkCheck, ArrowRight, Tag } from 'lucide-react';

const getStatusBadge = (status) => {
  switch (status) {
    case 'Confirmed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'In-House':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Pending':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
};

export const RecentBookings = () => {
  const { recentBookings, setActiveModal } = useHotel();

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-4.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <BookmarkCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              Recent Reservations
              <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                5 Recent
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">Newly booked rooms across all distribution channels</p>
          </div>
        </div>

        <button
          onClick={() => setActiveModal('NEW_BOOKING')}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors"
        >
          <span>New Reservation</span>
          <ShortcutBadge variant="primary" size="xs">F2</ShortcutBadge>
        </button>
      </div>

      {/* Bookings List */}
      <div className="divide-y divide-slate-100">
        {recentBookings.map((bk) => (
          <div
            key={bk.id}
            onClick={() => setActiveModal('ROOM_RACK')}
            className="p-3.5 sm:p-4 hover:bg-slate-50/80 transition-colors flex items-center justify-between cursor-pointer group"
          >
            {/* Left: ID & Guest info */}
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded">
                {bk.id}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {bk.guestName}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span className="font-medium text-slate-700">{bk.roomType}</span>
                  <span className="text-slate-400">•</span>
                  <span>{bk.checkIn} - {bk.checkOut}</span>
                </div>
              </div>
            </div>

            {/* Right: Channel, Amount & Status */}
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-mono font-bold text-slate-900">
                  ₹{bk.amount.toLocaleString('en-IN')}
                </p>
                <span className="text-[11px] text-slate-500 font-medium">via {bk.source}</span>
              </div>

              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(bk.status)}`}>
                {bk.status}
              </span>

              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentBookings;

