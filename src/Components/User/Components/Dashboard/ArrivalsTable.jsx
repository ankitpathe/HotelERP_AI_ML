import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { FOCUS_RING_CLASS, FocusBadge } from '../../../../Utils/focusTokens';
import { LogIn, Crown, Phone, ArrowUpRight, Check } from 'lucide-react';

export const ArrivalsTable = ({ focusedIndex = null, onSelectRow = null }) => {
  const { arrivals, checkInGuest, setActiveModal } = useHotel();

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] overflow-visible">
      {/* Header */}
      <div className="p-4 sm:p-4.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/60 overflow-visible">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
            <LogIn className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              Today's Arrivals
              <span className="text-[11px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                {arrivals.length}
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">Scheduled guest check-ins for today</p>
          </div>
        </div>

        <button
          onClick={() => setActiveModal('CHECK_IN')}
          className="text-xs font-semibold text-slate-700 hover:text-blue-600 flex items-center gap-1.5 transition-colors"
        >
          <span>Express Desk</span>
          <ShortcutBadge variant="outline" size="xs">F4</ShortcutBadge>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto overflow-y-visible py-1">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3 sm:px-4">Guest Details</th>
              <th className="py-2.5 px-3">Room & Channel</th>
              <th className="py-2.5 px-3">Schedule & Folio</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 sm:px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {arrivals.map((guest, idx) => {
              const isCheckedIn = guest.status === 'Checked-In';
              const isDue = guest.status === 'Due';
              const isFocused = focusedIndex === idx;

              return (
                <tr
                  key={guest.id}
                  data-nav-id={`dashboard-arrival-row-${idx}`}
                  tabIndex={0}
                  onClick={() => onSelectRow && onSelectRow(idx)}
                  className={`transition-all select-none relative ${
                    isFocused
                      ? `border-l-4 border-l-blue-600 bg-blue-50/80 ${FOCUS_RING_CLASS}`
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Guest Name & VIP */}
                  <td className="py-3 px-3 sm:px-4">
                    <div className="flex items-center gap-1.5">
                      {guest.vip && (
                        <span title="VIP Guest" className="p-0.5 rounded bg-amber-100 text-amber-700 border border-amber-200">
                          <Crown className="w-3 h-3" />
                        </span>
                      )}
                      <div className="font-semibold text-slate-900 text-sm truncate max-w-[150px] sm:max-w-none">
                        {guest.guestName}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                      <Phone className="w-2.5 h-2.5 text-slate-400" />
                      <span>{guest.phone}</span>
                      <span className="text-slate-400">• {guest.guestsCount}</span>
                    </div>
                  </td>

                  {/* Room & Category */}
                  <td className="py-3 px-3">
                    <div>
                      {guest.roomNumber === 'Unassigned' ? (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold font-mono bg-amber-50 text-amber-700 border border-amber-200">
                          Unassigned
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
                          Room {guest.roomNumber}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[140px]">
                      {guest.roomType} • <span className="text-slate-400">{guest.channel}</span>
                    </div>
                  </td>

                  {/* ETA & Payment */}
                  <td className="py-3 px-3">
                    <div className="font-mono text-slate-900 font-semibold text-xs whitespace-nowrap">
                      {guest.checkInTime} <span className="text-slate-400 font-sans font-normal text-[11px]">({guest.duration})</span>
                    </div>
                    <div className="mt-0.5 whitespace-nowrap">
                      {guest.amountDue === 0 ? (
                        <span className="text-emerald-700 font-semibold text-[11px]">Paid Full</span>
                      ) : (
                        <span className="text-rose-600 font-bold font-mono text-[11px]">
                          Due ₹{guest.amountDue.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isCheckedIn
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : isDue
                        ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {guest.status}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap relative overflow-visible">
                    {isCheckedIn ? (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-md">
                        <Check className="w-3.5 h-3.5" /> In-House
                      </span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          checkInGuest(guest.id);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors shadow-2xs"
                      >
                        Check In
                      </button>
                    )}
                    {isFocused && <FocusBadge label="CHECK-IN ↵" />}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ArrivalsTable;
