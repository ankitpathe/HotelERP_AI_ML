import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { FOCUS_RING_CLASS, FocusBadge } from '../../../../Utils/focusTokens';
import { LogOut, Receipt, CheckCircle, AlertCircle } from 'lucide-react';

export const DeparturesTable = ({ focusedIndex = null, onSelectRow = null }) => {
  const { departures, checkOutGuest, setActiveModal } = useHotel();

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] overflow-visible">
      {/* Header */}
      <div className="p-4 sm:p-4.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/60 overflow-visible">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
            <LogOut className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              Today's Departures
              <span className="text-[11px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                {departures.length}
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">Guests checking out today</p>
          </div>
        </div>

        <button
          onClick={() => setActiveModal('BILLING')}
          className="text-xs font-semibold text-slate-700 hover:text-blue-600 flex items-center gap-1.5 transition-colors"
        >
          <span>Folio Ledger</span>
          <ShortcutBadge variant="outline" size="xs">F8</ShortcutBadge>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto overflow-y-visible py-1">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3 sm:px-4">Guest & Room</th>
              <th className="py-2.5 px-3">Schedule</th>
              <th className="py-2.5 px-3">Bill & Balance</th>
              <th className="py-2.5 px-3 sm:px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {departures.map((item, idx) => {
              const isCleared = item.balance === 0;
              const isFocused = focusedIndex === idx;

              return (
                <tr
                  key={item.id}
                  data-nav-id={`dashboard-departure-row-${idx}`}
                  tabIndex={0}
                  onClick={() => onSelectRow && onSelectRow(idx)}
                  className={`transition-all select-none relative ${
                    isFocused
                      ? `border-l-4 border-l-blue-600 bg-blue-50/80 ${FOCUS_RING_CLASS}`
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Guest & Room */}
                  <td className="py-3 px-3 sm:px-4">
                    <div className="font-semibold text-slate-900 text-sm truncate max-w-[160px] sm:max-w-none">
                      {item.guestName}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold font-mono bg-amber-50 text-amber-700 border border-amber-200">
                        Room {item.roomNumber}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate max-w-[130px]">
                        {item.roomType}
                      </span>
                    </div>
                  </td>

                  {/* Checkout Time & Stay */}
                  <td className="py-3 px-3">
                    <div className="font-mono text-slate-900 font-semibold text-xs whitespace-nowrap">
                      {item.checkOutTime}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 whitespace-nowrap">
                      {item.nightsStayed} Nights
                    </div>
                  </td>

                  {/* Bill & Balance */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-900 text-xs">
                        ₹{item.billAmount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        ({item.settlementMode})
                      </span>
                    </div>
                    <div className="mt-0.5">
                      {isCleared ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 whitespace-nowrap">
                          <CheckCircle className="w-3 h-3" /> Nil (Cleared)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-bold font-mono text-[11px] bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200 whitespace-nowrap">
                          <AlertCircle className="w-3 h-3" /> Due ₹{item.balance.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Action */}
                  <td className="py-3 px-3 sm:px-4 text-right relative overflow-visible whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {!isCleared && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveModal('BILLING');
                          }}
                          className="px-2 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap"
                        >
                          Settle
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          checkOutGuest(item.id);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-2xs whitespace-nowrap"
                      >
                        Check Out
                      </button>
                    </div>
                    {isFocused && <FocusBadge label={isCleared ? 'CHECKOUT ↵' : 'SETTLE ↵'} />}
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

export default DeparturesTable;
