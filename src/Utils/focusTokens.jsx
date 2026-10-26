import React from 'react';

/**
 * Enterprise FinTech & Hospitality ERP High-Visibility Focus Tokens
 * Clean, crisp corporate focus without jarring AI-washed glow or text-obscuring floating badges
 */
export const FOCUS_RING_CLASS =
  'outline-none ring-2 ring-blue-500 ring-offset-1 ring-offset-white shadow-xs transition-all duration-100 relative z-20';

export const FocusBadge = ({ label = '', className = '' }) => {
  if (!label) return null;
  return (
    <span
      className={`absolute -top-2 -right-1.5 bg-blue-600 text-white text-[8px] font-bold px-1 py-0.2 rounded shadow-xs uppercase tracking-wider pointer-events-none select-none z-30 opacity-90 ${className}`}
    >
      {label}
    </span>
  );
};

export default {
  FOCUS_RING_CLASS,
  FocusBadge
};
