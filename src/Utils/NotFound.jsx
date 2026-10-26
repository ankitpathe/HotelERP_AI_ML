import React from 'react';
import { Link } from 'react-router-dom';
import ShortcutBadge from './ShortcutBadge';
import { AlertTriangle } from 'lucide-react';

/**
 * Global 404 Not Found Page
 */
export const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-black tracking-tight mb-2">404 - Page Not Found</h1>
      <p className="text-xs text-slate-400 max-w-sm mb-6">
        The destination URL does not exist or has been relocated within the Moliaan Hotel ERP platform.
      </p>
      <Link
        to="/dashboard"
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2"
      >
        <span>Return to Front Desk</span>
        <ShortcutBadge variant="dark" size="xs" className="!bg-blue-800 !border-blue-400/40">F1</ShortcutBadge>
      </Link>
    </div>
  );
};

export default NotFound;
