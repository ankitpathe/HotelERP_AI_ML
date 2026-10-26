import React from 'react';

/**
 * Enterprise Front Desk Session Loader
 */
export const Loader = ({ message = 'Authenticating Desk Terminal Session...' }) => (
  <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-4 text-slate-200">
    <div className="relative w-16 h-16 mb-4">
      <div className="absolute inset-0 rounded-full border-4 border-blue-600/20 animate-ping" />
      <div className="w-full h-full rounded-full border-4 border-t-blue-500 border-r-transparent border-b-blue-600 border-l-transparent animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center font-bold text-white font-mono text-base">
        M
      </div>
    </div>
    <div className="text-sm font-semibold tracking-wide text-white">{message}</div>
    <div className="text-xs text-slate-400 font-mono mt-1">Moliaan Hotel & Restaurant ERP • Chhindwara Desk</div>
  </div>
);

export default Loader;
