import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  Database,
  Package,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import api from '../../../Context/Axios';
import { getStoredRecipes } from '../../../Services/recipeService';
import { getStoredInventory } from '../../../Services/stockTransactionService';

export default function DemandForecastModule() {
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [error, setError] = useState('');
  const [eda, setEda] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [rawMaterials, setRawMaterials] = useState(null);
  const [activeTab, setActiveTab] = useState('forecast'); // 'forecast' | 'materials' | 'eda'

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const recipes = getStoredRecipes();
      const inventoryItems = getStoredInventory();

      const [edaRes, modelRes, forecastRes] = await Promise.all([
        api.get('/api/ml/eda'),
        api.get('/api/ml/model-info'),
        api.post('/api/ml/forecast', {
          horizonDays: 7,
          recipes,
          inventoryItems,
        }),
      ]);

      setEda(edaRes.data?.eda || null);
      setModelInfo(modelRes.data?.model || null);
      setForecast(forecastRes.data?.forecast || null);
      setRawMaterials(forecastRes.data?.rawMaterials || null);
    } catch (err) {
      setError(err?.message || 'Failed to load ML demand forecast.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRetrain = async (regenerateDemoData = false) => {
    setTraining(true);
    setError('');
    try {
      await api.post('/api/ml/train', {
        n_estimators: 180,
        regenerate_demo_data: regenerateDemoData,
        num_days: 240,
      });
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Model training failed.');
    } finally {
      setTraining(false);
    }
  };

  const rfMetrics = modelInfo?.metrics?.random_forest;
  const baseMetrics = modelInfo?.metrics?.baseline_rolling_7;
  const itemSummary = forecast?.item_summary || [];
  const nextDayTotal = itemSummary.reduce((sum, it) => sum + (it.next_day_qty || 0), 0);
  const weekTotal = itemSummary.reduce((sum, it) => sum + (it.total_7d_qty || 0), 0);
  const weekRevenue = itemSummary.reduce((sum, it) => sum + (it.projected_7d_revenue || 0), 0);

  return (
    <div className="p-4 md:p-6 space-y-5 bg-slate-50 min-h-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-slate-900">
                Restaurant Food Demand Prediction
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                <Database className="w-3 h-3" />
                DEMO SYNTHETIC DATA
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Random Forest demand forecasting (Next-Day &amp; 7-Day) with Recipe BOM raw-material estimation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleRetrain(false)}
            disabled={training || loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${training ? 'animate-spin' : ''}`} />
            {training ? 'Training...' : 'Retrain Model'}
          </button>
          <button
            type="button"
            onClick={() => handleRetrain(true)}
            disabled={training || loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Regenerate Demo Data
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5 flex items-start gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <p className="font-semibold">ML Service Notice</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Next-Day Predicted Portions</span>
            <CalendarDays className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1.5">{loading ? '—' : nextDayTotal}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            After {forecast?.last_historical_date || '—'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>7-Day Total Portions</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1.5">{loading ? '—' : weekTotal}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Est. Revenue: ₹{loading ? '—' : weekRevenue.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Model Accuracy (MAE / RMSE)</span>
            <Activity className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1.5">
            {rfMetrics ? `${rfMetrics.mae} / ${rfMetrics.rmse}` : '—'}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            {baseMetrics
              ? `Baseline MAE: ${baseMetrics.mae} (${modelInfo?.metrics?.mae_improvement_vs_baseline_pct ?? 0}% better)`
              : 'Chronological 80/20 split'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>BOM Ingredients Matched</span>
            <Package className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-1.5">
            {rawMaterials ? `${rawMaterials.materials.length} items` : '—'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {rawMaterials
              ? `${rawMaterials.matchedDishes}/${rawMaterials.totalDishes} dishes linked to recipes`
              : 'From Recipe BOM'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'forecast', label: 'Dish Demand Forecast (1D & 7D)', icon: TrendingUp },
          { id: 'materials', label: 'Raw Material Requirements (BOM)', icon: Package },
          { id: 'eda', label: 'EDA & Model Diagnostics', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Dish Demand Forecast */}
      {activeTab === 'forecast' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Predicted Menu Item Quantities (Next Day &amp; Next 7 Days)
            </h2>
            <span className="text-[11px] text-slate-500">
              {itemSummary.length} menu items
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Code</th>
                  <th className="py-2.5 px-4">Menu Item</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-right">Price</th>
                  <th className="py-2.5 px-4 text-right">Next-Day Qty</th>
                  <th className="py-2.5 px-4 text-right">7-Day Qty</th>
                  <th className="py-2.5 px-4 text-right">Projected 7D Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {itemSummary.map((row) => (
                  <tr key={row.food_item_id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono text-slate-500">{row.food_item_id}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{row.food_item_name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{row.category}</td>
                    <td className="py-2.5 px-4 text-right text-slate-600">₹{row.selling_price}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-indigo-600">{row.next_day_qty}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900">{row.total_7d_qty}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-emerald-700">
                      ₹{Number(row.projected_7d_revenue || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {!loading && itemSummary.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No forecast data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Raw Material Requirements */}
      {activeTab === 'materials' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Estimated Raw Material Requirements (via Recipe BOM)
              </h2>
              <p className="text-[11px] text-slate-500">
                Calculated from predicted dish quantities × standardized recipe ingredients.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">SKU</th>
                  <th className="py-2.5 px-4">Ingredient</th>
                  <th className="py-2.5 px-4 text-right">Next-Day Need</th>
                  <th className="py-2.5 px-4 text-right">7-Day Need</th>
                  <th className="py-2.5 px-4 text-right">Current Stock</th>
                  <th className="py-2.5 px-4 text-right">7-Day Shortfall</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(rawMaterials?.materials || []).map((mat) => (
                  <tr key={`${mat.sku}-${mat.ingredientName}`} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono text-slate-500">{mat.sku}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{mat.ingredientName}</td>
                    <td className="py-2.5 px-4 text-right text-slate-700">
                      {mat.nextDayRequired} {mat.unit}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                      {mat.sevenDayRequired} {mat.unit}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-600">
                      {mat.currentStock !== null ? `${mat.currentStock} ${mat.unit}` : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {mat.shortfall7d !== null && mat.shortfall7d > 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold">
                          Reorder {mat.shortfall7d} {mat.unit}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Sufficient
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: EDA & Model Diagnostics */}
      {activeTab === 'eda' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Exploratory Data Analysis (EDA)</h2>
            {eda ? (
              <div className="space-y-2 text-xs text-slate-700">
                <p>
                  <span className="font-semibold">Date Range:</span> {eda.date_range?.start} to{' '}
                  {eda.date_range?.end} ({eda.date_range?.num_days} days)
                </p>
                <p>
                  <span className="font-semibold">Valid Records:</span> {eda.counts?.valid_rows} (Excluded{' '}
                  {eda.counts?.cancelled_rows_excluded} cancelled rows)
                </p>
                <p>
                  <span className="font-semibold">Weekend Lift:</span> Weekday avg{' '}
                  {eda.weekend_vs_weekday?.weekday_avg_per_item_day} vs. Weekend avg{' '}
                  {eda.weekend_vs_weekday?.weekend_avg_per_item_day} (
                  +{eda.weekend_vs_weekday?.weekend_lift_pct}%)
                </p>
                <div className="pt-2 border-t border-slate-100">
                  <p className="font-semibold mb-1.5">Top Meal Periods</p>
                  <div className="flex flex-wrap gap-2">
                    {(eda.meal_period_breakdown || []).map((mp) => (
                      <span
                        key={mp.meal_period}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium"
                      >
                        {mp.meal_period}: {mp.total_qty} units
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">No EDA summary loaded.</p>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Feature Importance (Random Forest)</h2>
            <div className="space-y-2">
              {(modelInfo?.feature_importances || []).slice(0, 7).map((fi) => (
                <div key={fi.feature} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-slate-700">{fi.feature}</span>
                    <span className="font-semibold text-slate-900">
                      {(fi.importance * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${Math.min(100, fi.importance * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
