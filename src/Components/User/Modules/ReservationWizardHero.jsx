import React from 'react';
import { ArrowLeft, CalendarCheck, Building2, Users } from 'lucide-react';

export default function ReservationWizardHero({
  bookingCategory,
  onSelectCategory,
  currentStep = 1,
  getStepTitle,
  isBookingSuccess = false,
  onBack
}) {
  const stepTitle = getStepTitle ? getStepTitle(currentStep) : 'STAY & ROOMS';

  return (
    <div className="w-full bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-4 shrink-0 shadow-2xs select-none">
      
      {/* Left: Sleek Back Button + Divider */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="h-8 px-2.5 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-2 transition-all active:scale-95 shadow-2xs cursor-pointer"
          title="Return to Calendar (Esc)"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
          <span>Back to Calendar</span>
          <span className="text-[10px] font-mono bg-white border border-slate-200 text-slate-500 px-1.5 py-0.2 rounded shadow-2xs">
            Esc
          </span>
        </button>
        <div className="h-5 w-px bg-slate-200" />
      </div>

      {/* Center: Title & Subtitle */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-black text-slate-900 tracking-tight">
            {isBookingSuccess ? 'Reservation Success' : 'New Reservation Wizard'}
          </h1>
          <span className="text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md uppercase">
            {isBookingSuccess ? 'BOOKING CONFIRMED' : `STEP ${currentStep} OF 3: ${stepTitle.toUpperCase()}`}
          </span>
        </div>
        <p className="text-[11px] text-slate-400 font-medium truncate leading-tight">
          Live room inventory allocation, dynamic rate plans, and automated guest folio
        </p>
      </div>

      {/* Right: Functional 3-Pill Switcher */}
      <div className="bg-slate-100 p-1 rounded-xl border border-slate-200/80 flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onSelectCategory('ADVANCE')}
          className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            bookingCategory === 'ADVANCE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
          title="Advance Booking (Standard Reservation)"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>Advance Booking</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectCategory('CORPORATE')}
          className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            bookingCategory === 'CORPORATE'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
          title="Corporate Negotiated Rate & BTC"
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Corporate</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectCategory('GROUP')}
          className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            bookingCategory === 'GROUP'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
          title="Group Delegation & Master Folio"
        >
          <Users className="w-3.5 h-3.5" />
          <span>Group</span>
        </button>
      </div>

    </div>
  );
}
