import React from 'react';

export const ShortcutBadge = ({ 
  children, 
  variant = 'default', // 'default' | 'primary' | 'dark' | 'outline' | 'amber' | 'blueOutline'
  size = 'sm',
  className = ''
}) => {
  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px] min-w-[20px] h-[19px]',
    sm: 'px-1.5 py-0.5 text-[11px] min-w-[24px] h-[22px]',
    md: 'px-2 py-0.5 text-xs min-w-[28px] h-[24px]',
    lg: 'px-2.5 py-1 text-sm min-w-[34px] h-[28px]'
  };

  const variantClasses = {
    default: 'bg-slate-100 border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.08)]',
    primary: 'bg-blue-600 border border-blue-700 text-white shadow-[0_1px_0_1px_rgba(29,78,216,0.5)]',
    dark: 'bg-slate-900 border border-slate-950 text-white shadow-[0_1px_0_1px_rgba(0,0,0,0.4)]',
    outline: 'bg-white border border-slate-300 text-slate-700 shadow-[0_1px_0_1px_rgba(0,0,0,0.05)]',
    amber: 'bg-amber-100 border border-amber-300 text-amber-900 shadow-[0_1px_0_1px_rgba(180,83,9,0.2)]',
    blueOutline: 'bg-blue-50 border border-blue-300 text-blue-700 shadow-[0_1px_0_1px_rgba(37,99,235,0.15)]'
  };

  return (
    <kbd
      className={`inline-flex items-center justify-center font-mono font-bold rounded-[5px] uppercase tracking-wider select-none transition-all active:translate-y-px active:shadow-none ${sizeClasses[size] || sizeClasses.sm} ${variantClasses[variant] || variantClasses.default} ${className}`}
    >
      {children}
    </kbd>
  );
};

export default ShortcutBadge;
