import React from 'react';
import { 
  Menu, Search, Bell, Clock, Calendar, 
  ChevronDown, ShieldCheck, CreditCard, ChevronLeft, ChevronRight
} from 'lucide-react';

export default function TopHeader({ isSidebarCollapsed, toggleSidebar, propertyName = "ABC Grand Hotel" }) {
  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between select-none shrink-0 z-30 shadow-2xs">
      
      {/* Left: Sidebar Collapse Toggle + Property Switcher */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={toggleSidebar}
          className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
          title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isSidebarCollapsed ? <ChevronRight className="w-4 h-4"/> : <ChevronLeft className="w-4 h-4"/>}
        </button>

        <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
          <div className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
            {propertyName[0]}
          </div>
          <span className="text-xs font-bold text-slate-900">{propertyName}</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400"/>
        </div>
      </div>

      {/* Center: Expanded Omni Search Input (Replaces Quick Action) */}
      <div className="flex-1 max-w-xl mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
          <input
            type="text"
            placeholder="Omni Search: guest name, invoice number, room ID, food item (Press /)..."
            className="w-full h-9 pl-9 pr-4 bg-slate-100 border border-slate-200/90 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 shadow-2xs transition-all font-medium"
          />
        </div>
      </div>

      {/* Right: Operational Telemetry & Profile */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400"/>
          <span>Nov 03</span>
          <span className="text-slate-300">|</span>
          <Clock className="w-3.5 h-3.5 text-slate-400"/>
          <span className="font-mono">11:45 AM</span>
        </div>

        <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-xl font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/>
          <span>Shift Cash:</span>
          <strong className="font-mono font-bold text-emerald-800">₹ 24,000</strong>
        </div>

        <button 
          type="button"
          className="relative p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4"/>
          <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5"/>
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
            RS
          </div>
          <div className="hidden md:block leading-tight text-left">
            <span className="text-xs font-bold text-slate-900 block">Rahul Sharma</span>
            <span className="text-[10px] text-slate-500 font-medium">Manager / Owner</span>
          </div>
        </div>
      </div>

    </header>
  );
}
