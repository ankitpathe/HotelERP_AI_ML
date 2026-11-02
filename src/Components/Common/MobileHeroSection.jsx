import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MobileHeroSection({
  title,
  subtitle,
  badgeText,
  badgeColor,
  actions,
  rightSlot,
  onBack,
  icon: Icon
}) {
  const navigate = useNavigate();

  return (
    <div className="w-full bg-white border border-slate-200/90 rounded-2xl px-3 py-2 sticky top-0 z-30 shrink-0 shadow-2xs">
      {/* Row 1: Back Button + Title & Badge */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack ? onBack : () => navigate(-1)}
            className="w-8 h-8 rounded-xl bg-slate-100 active:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          {Icon && (
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-bold text-slate-900 truncate leading-tight">{title}</h2>
              {badgeText && (
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                    badgeColor || 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {badgeText}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-[10px] text-slate-500 font-medium truncate leading-tight mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {rightSlot && (
          <div className="shrink-0 flex items-center gap-1.5">
            {rightSlot}
          </div>
        )}
      </div>

      {/* Row 2: Action Buttons (No Clipping - Fluid Wrap / Grid) */}
      {actions && (
        <div className="mt-2 pt-2 border-t border-slate-100 w-full">
          {actions}
        </div>
      )}
    </div>
  );
}
