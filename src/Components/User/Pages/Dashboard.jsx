import React, { useState, useEffect, useRef } from 'react';
import { useHotelContext } from '../../../Context/HotelContext';
import MetricPills from '../Components/Dashboard/MetricPills';
import SecondaryMetrics from '../Components/Dashboard/SecondaryMetrics';
import QuickActionsBar from '../Components/Dashboard/QuickActionsBar';
import OccupancyChart from '../Components/Dashboard/OccupancyChart';
import HousekeepingCard from '../Components/Dashboard/HousekeepingCard';
import ArrivalsTable from '../Components/Dashboard/ArrivalsTable';
import DeparturesTable from '../Components/Dashboard/DeparturesTable';
import RecentBookings from '../Components/Dashboard/RecentBookings';
import LowStockAlerts from '../Components/Dashboard/LowStockAlerts';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

const LEVEL_METRIC_PILLS = 0;
const LEVEL_SECONDARY_METRICS = 1;
const LEVEL_QUICK_ACTIONS = 2;
const LEVEL_ARRIVALS = 3;
const LEVEL_DEPARTURES = 4;

export const Dashboard = () => {
  const { notification, arrivals, departures, checkInGuest, checkOutGuest, setActiveModal } = useHotelContext();

  // Navigation State
  const [activeLevel, setActiveLevel] = useState(LEVEL_METRIC_PILLS);
  const [pillIdx, setPillIdx] = useState(0); // 0 to 5
  const [secIdx, setSecIdx] = useState(0); // 0 to 4
  const [qaIdx, setQaIdx] = useState(0); // 0 to 11
  const [arrivalIdx, setArrivalIdx] = useState(0);
  const [departureIdx, setDepartureIdx] = useState(0);

  // Keyboard Navigation Engine
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      if (activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA') {
        return;
      }

      const NAV_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'];
      if (NAV_KEYS.includes(e.key)) {
        e.preventDefault();
      }

      // Tab Cycle Levels
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          setActiveLevel((p) => (p - 1 + 5) % 5);
        } else {
          setActiveLevel((p) => (p + 1) % 5);
        }
        return;
      }

      // ArrowDown (Next Level / Row)
      if (e.key === 'ArrowDown') {
        if (activeLevel === LEVEL_METRIC_PILLS) {
          setActiveLevel(LEVEL_SECONDARY_METRICS);
          setSecIdx(Math.min(pillIdx, 4));
        } else if (activeLevel === LEVEL_SECONDARY_METRICS) {
          setActiveLevel(LEVEL_QUICK_ACTIONS);
          setQaIdx(Math.min(secIdx, 11));
        } else if (activeLevel === LEVEL_QUICK_ACTIONS) {
          setActiveLevel(LEVEL_ARRIVALS);
          setArrivalIdx(0);
        } else if (activeLevel === LEVEL_ARRIVALS) {
          if (arrivalIdx < arrivals.length - 1) {
            setArrivalIdx((p) => p + 1);
          } else {
            setActiveLevel(LEVEL_DEPARTURES);
            setDepartureIdx(0);
          }
        } else if (activeLevel === LEVEL_DEPARTURES) {
          if (departureIdx < departures.length - 1) {
            setDepartureIdx((p) => p + 1);
          }
        }
        return;
      }

      // ArrowUp (Previous Level / Row)
      if (e.key === 'ArrowUp') {
        if (activeLevel === LEVEL_DEPARTURES) {
          if (departureIdx > 0) {
            setDepartureIdx((p) => p - 1);
          } else {
            setActiveLevel(LEVEL_ARRIVALS);
            setArrivalIdx(Math.max(0, arrivals.length - 1));
          }
        } else if (activeLevel === LEVEL_ARRIVALS) {
          if (arrivalIdx > 0) {
            setArrivalIdx((p) => p - 1);
          } else {
            setActiveLevel(LEVEL_QUICK_ACTIONS);
            setQaIdx(0);
          }
        } else if (activeLevel === LEVEL_QUICK_ACTIONS) {
          setActiveLevel(LEVEL_SECONDARY_METRICS);
          setSecIdx(0);
        } else if (activeLevel === LEVEL_SECONDARY_METRICS) {
          setActiveLevel(LEVEL_METRIC_PILLS);
          setPillIdx(0);
        }
        return;
      }

      // ArrowRight (Horizontal item stepping)
      if (e.key === 'ArrowRight') {
        if (activeLevel === LEVEL_METRIC_PILLS) {
          setPillIdx((p) => (p + 1) % 6);
        } else if (activeLevel === LEVEL_SECONDARY_METRICS) {
          setSecIdx((p) => (p + 1) % 5);
        } else if (activeLevel === LEVEL_QUICK_ACTIONS) {
          setQaIdx((p) => (p + 1) % 12);
        } else if (activeLevel === LEVEL_ARRIVALS) {
          setActiveLevel(LEVEL_DEPARTURES);
          setDepartureIdx(Math.min(arrivalIdx, Math.max(0, departures.length - 1)));
        }
        return;
      }

      // ArrowLeft (Horizontal item stepping)
      if (e.key === 'ArrowLeft') {
        if (activeLevel === LEVEL_METRIC_PILLS) {
          setPillIdx((p) => (p - 1 + 6) % 6);
        } else if (activeLevel === LEVEL_SECONDARY_METRICS) {
          setSecIdx((p) => (p - 1 + 5) % 5);
        } else if (activeLevel === LEVEL_QUICK_ACTIONS) {
          setQaIdx((p) => (p - 1 + 12) % 12);
        } else if (activeLevel === LEVEL_DEPARTURES) {
          setActiveLevel(LEVEL_ARRIVALS);
          setArrivalIdx(Math.min(departureIdx, Math.max(0, arrivals.length - 1)));
        }
        return;
      }

      // Enter Trigger
      if (e.key === 'Enter') {
        e.preventDefault();
        if (activeLevel === LEVEL_METRIC_PILLS) {
          const modals = ['ROOM_RACK', 'ROOM_RACK', 'BILLING', 'NEW_BOOKING', 'HOUSEKEEPING', 'HOUSEKEEPING'];
          setActiveModal(modals[pillIdx]);
        } else if (activeLevel === LEVEL_SECONDARY_METRICS) {
          const modals = ['REPORTS', 'KOT', 'BILLING', 'CHECK_IN', 'CHECK_IN'];
          setActiveModal(modals[secIdx]);
        } else if (activeLevel === LEVEL_ARRIVALS) {
          const guest = arrivals[arrivalIdx];
          if (guest) checkInGuest(guest.id);
        } else if (activeLevel === LEVEL_DEPARTURES) {
          const item = departures[departureIdx];
          if (item) checkOutGuest(item.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLevel, pillIdx, secIdx, qaIdx, arrivalIdx, departureIdx, arrivals, departures, checkInGuest, checkOutGuest, setActiveModal]);

  // Viewport Centering Focus Sync
  useEffect(() => {
    let selector = null;
    if (activeLevel === LEVEL_METRIC_PILLS) {
      selector = `[data-nav-id="dashboard-metric-${pillIdx}"]`;
    } else if (activeLevel === LEVEL_SECONDARY_METRICS) {
      selector = `[data-nav-id="dashboard-sec-metric-${secIdx}"]`;
    } else if (activeLevel === LEVEL_QUICK_ACTIONS) {
      selector = `[data-nav-id="dashboard-qa-${qaIdx}"]`;
    } else if (activeLevel === LEVEL_ARRIVALS) {
      selector = `[data-nav-id="dashboard-arrival-row-${arrivalIdx}"]`;
    } else if (activeLevel === LEVEL_DEPARTURES) {
      selector = `[data-nav-id="dashboard-departure-row-${departureIdx}"]`;
    }

    if (selector) {
      const el = document.querySelector(selector);
      if (el) {
        if (typeof el.focus === 'function' && document.activeElement !== el) {
          el.focus({ preventScroll: true });
        }
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
  }, [activeLevel, pillIdx, secIdx, qaIdx, arrivalIdx, departureIdx]);

  return (
    <div className="space-y-6 pb-20 overflow-visible">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-16 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-xs font-semibold animate-in slide-in-from-top-4 duration-200 border border-slate-200 bg-white">
          {notification.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-600" />}
          {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600" />}
          {notification.type === 'info' && <Info className="w-4 h-4 text-blue-600" />}
          <span className="text-slate-800">{notification.message}</span>
        </div>
      )}

      {/* Row 1: Top Room Inventory Metric Pills (Level 0) */}
      <section className="overflow-visible">
        <MetricPills
          focusedIndex={activeLevel === LEVEL_METRIC_PILLS ? pillIdx : null}
          onSelect={(idx) => {
            setActiveLevel(LEVEL_METRIC_PILLS);
            setPillIdx(idx);
          }}
        />
      </section>

      {/* Row 2: Secondary Financial & Front Desk Counters (Level 1) */}
      <section className="overflow-visible">
        <SecondaryMetrics
          focusedIndex={activeLevel === LEVEL_SECONDARY_METRICS ? secIdx : null}
          onSelect={(idx) => {
            setActiveLevel(LEVEL_SECONDARY_METRICS);
            setSecIdx(idx);
          }}
        />
      </section>

      {/* Row 3: Quick Action Keyboard Triggers Bar (Level 2) */}
      <section className="overflow-visible">
        <QuickActionsBar
          focusedIndex={activeLevel === LEVEL_QUICK_ACTIONS ? qaIdx : null}
          onSelect={(idx) => {
            setActiveLevel(LEVEL_QUICK_ACTIONS);
            setQaIdx(idx);
          }}
        />
      </section>

      {/* Row 4: 7-Day Occupancy Trend Chart (2 cols) & Housekeeping Breakdown (1 col) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 overflow-visible">
        <div className="lg:col-span-2">
          <OccupancyChart />
        </div>
        <div className="lg:col-span-1">
          <HousekeepingCard />
        </div>
      </section>

      {/* Row 5: Today's Arrivals Table & Today's Departures Table (Level 3 & 4) */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5 overflow-visible">
        <ArrivalsTable
          focusedIndex={activeLevel === LEVEL_ARRIVALS ? arrivalIdx : null}
          onSelectRow={(idx) => {
            setActiveLevel(LEVEL_ARRIVALS);
            setArrivalIdx(idx);
          }}
        />
        <DeparturesTable
          focusedIndex={activeLevel === LEVEL_DEPARTURES ? departureIdx : null}
          onSelectRow={(idx) => {
            setActiveLevel(LEVEL_DEPARTURES);
            setDepartureIdx(idx);
          }}
        />
      </section>

      {/* Row 6: Recent Reservations & Low Stock Inventory Alerts */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5 overflow-visible">
        <RecentBookings />
        <LowStockAlerts />
      </section>
    </div>
  );
};

export default Dashboard;
