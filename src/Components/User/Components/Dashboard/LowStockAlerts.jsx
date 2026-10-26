import React from 'react';
import { useHotel } from '../../../../Context/HotelContext';
import ShortcutBadge from '../../../../Utils/ShortcutBadge';
import { AlertTriangle, Package, ShoppingCart, Check } from 'lucide-react';

export const LowStockAlerts = () => {
  const { lowStockAlerts, notify } = useHotel();

  const handleReorder = (item) => {
    notify(`Purchase Order generated for ${item.item} (${item.supplier})`, 'success');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.06),0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-4.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              Critical Stock Alerts
              <span className="text-[11px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                {lowStockAlerts.length} Items Low
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">Inventory items below minimum reorder threshold</p>
          </div>
        </div>

        <button
          onClick={() => notify("All purchase requests queued for Store Manager approval.", "info")}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 transition-colors"
        >
          <span>Bulk Purchase PO</span>
          <ShoppingCart className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3 sm:px-4">Item & Category</th>
              <th className="py-2.5 px-3">Stock Level</th>
              <th className="py-2.5 px-3">Urgency</th>
              <th className="py-2.5 px-3 sm:px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lowStockAlerts.map((item) => {
              const isCritical = item.severity === 'Critical';

              return (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Item, Category & Supplier */}
                  <td className="py-3 px-3 sm:px-4">
                    <div className="font-semibold text-slate-900 text-sm truncate max-w-[170px] sm:max-w-none">
                      {item.item}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                      {item.category} • <span className="text-slate-400">{item.supplier}</span>
                    </div>
                  </td>

                  {/* Stock Level (Current vs Reorder) */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1">
                      <span className="font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 text-xs whitespace-nowrap">
                        {item.currentStock} {item.unit}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">
                        / {item.reorderLevel}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 whitespace-nowrap">
                      Min threshold: {item.reorderLevel} {item.unit}
                    </div>
                  </td>

                  {/* Urgency */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isCritical
                        ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {item.severity}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleReorder(item)}
                      className="px-2.5 py-1 text-xs font-bold text-blue-700 hover:text-white bg-blue-50 hover:bg-blue-600 border border-blue-200 rounded-md transition-colors shadow-2xs whitespace-nowrap"
                    >
                      Create PO
                    </button>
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

export default LowStockAlerts;

