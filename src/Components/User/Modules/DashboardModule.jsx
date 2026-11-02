import React from 'react';
import Dashboard from '../Pages/Dashboard';
import MobileDashboardApp from '../Mobile/MobileDashboardApp';

/**
 * DashboardModule: Viewport Adaptive Orchestrator
 *
 * 1. Desktop Workstation (>= 1024px):
 *    Strictly preserves the 5-star Moliaan workstation zero-scroll standard
 *    with keyboard-driven fast operations (Level 0-4 arrow/tab keys).
 *
 * 2. Native Mobile App (< 1024px):
 *    Delivers a 100% Native Mobile App UX with sticky Top App Bar,
 *    Thumb-Zone Safe Bottom Navigation Bar, pull-to-refresh metrics carousel,
 *    1-tap arrival/departure operations, and slide-up Bottom Sheets.
 */
export const DashboardModule = () => {
  return (
    <>
      {/* Desktop View (>= 1024px) - Unaltered Desktop Workstation */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f8fafc] -m-5">
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-6">
          <Dashboard />
        </div>
      </div>

      {/* Native App Shell (< 1024px) */}
      <div className="lg:hidden w-full min-h-screen">
        <MobileDashboardApp />
      </div>
    </>
  );
};

export default DashboardModule;
