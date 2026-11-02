import React, { useState, useMemo } from 'react';
import { 
  Building2, Users, UtensilsCrossed, ArrowRight, ArrowLeft,
  Bell, Search, RefreshCw, CheckCircle2, Clock, Sparkles,
  BedDouble, LogIn, LogOut, ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuthContext } from '../../../Context/AuthProvider';

export function MobileDashboardApp() {
  const navigate = useNavigate();
  const hotelContext = useHotelContext() || {};
  const { user } = useAuthContext() || {};

  const {
    hotelInfo,
    roomMetrics,
    financials,
    notify
  } = hotelContext;

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const hotelName = hotelInfo?.name || 'ABC Grand Hotel';
  const hotelInitial = hotelName.charAt(0).toUpperCase() || 'A';
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'R';

  const readyCount = roomMetrics?.available?.count ?? 42;
  const inHouseCount = roomMetrics?.occupied?.count ?? 8;
  const cleaningCount = roomMetrics?.dirty?.count ?? 1;
  const revenueDisplay = financials?.todayRevenue ? `₹ ${financials.todayRevenue.toLocaleString()}` : '₹ 48,500';

  const arrivalGuests = useMemo(() => [
    { name: 'Vikramaditya Roy', vip: true, room: '104', type: 'Deluxe King', time: '01:00 PM' },
    { name: 'Dr. Sunita Deshmukh', vip: false, room: '208', type: 'Deluxe King', time: '01:00 PM' },
    { name: 'Amitabh Sen & Family', vip: true, room: '305', type: 'Family Suite', time: '02:00 PM' },
    { name: 'Kavita Chawla', vip: false, room: '112', type: 'Standard Twin', time: '03:15 PM' }
  ], []);

  const departureGuests = useMemo(() => [
    { name: 'Rajesh Agrawal', room: '204', type: 'Deluxe King', bill: '₹1450 Due', alert: true },
    { name: 'Col. Sanjeev Bakshi', room: '108', type: 'Executive Suite', bill: 'Bill Cleared', alert: false },
    { name: 'Meera & Deepak Singhania', room: '310', type: 'Presidential Suite', bill: 'Bill Cleared', alert: false }
  ], []);

  const filteredArrivals = useMemo(() => {
    if (!searchQuery.trim()) return arrivalGuests;
    const q = searchQuery.toLowerCase();
    return arrivalGuests.filter(
      (g) => g.name.toLowerCase().includes(q) || g.room.includes(q) || g.type.toLowerCase().includes(q)
    );
  }, [arrivalGuests, searchQuery]);

  const filteredDepartures = useMemo(() => {
    if (!searchQuery.trim()) return departureGuests;
    const q = searchQuery.toLowerCase();
    return departureGuests.filter(
      (g) => g.name.toLowerCase().includes(q) || g.room.includes(q) || g.type.toLowerCase().includes(q)
    );
  }, [departureGuests, searchQuery]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      if (notify) notify('Dashboard metrics refreshed', 'info');
    }, 600);
  };

  const currentDateDisplay = useMemo(() => {
    return `${new Date().toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })} • Shift Active`;
  }, []);

  return (
    <div className="w-full max-w-full overflow-x-hidden pb-20">
      {/* Standardized Mobile Hero Section - Zero Top Gap */}
      <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/front-desk')}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
            title="Front Desk"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-none truncate">
                Dashboard
              </h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Ops
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">{currentDateDisplay}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            className="h-8 px-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span className="hidden xs:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="p-3.5 space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
          <input
            type="text"
            value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest, room no, phone..."
              className="w-full h-10 pl-9 pr-3 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-medium placeholder:text-slate-400 shadow-2xs"
            />
          </div>

          {/* Quick Action Buttons Grid (2x2) */}
          <div className="grid grid-cols-2 gap-2">
            <button 
              type="button"
              onClick={() => navigate('/front-desk')}
              className="h-10 px-3 bg-blue-600 active:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-2xs active:scale-97 transition-all cursor-pointer"
            >
              <span>+ Walk-In Guest</span>
            </button>
            <button 
              type="button"
              onClick={() => navigate('/front-desk')}
              className="h-10 px-3 bg-emerald-600 active:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-2xs active:scale-97 transition-all cursor-pointer"
            >
              <span>⚡ Express Desk</span>
            </button>
            <button 
              type="button"
              onClick={() => navigate('/front-desk')}
              className="h-10 px-3 bg-white border border-slate-200 active:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-2xs active:scale-97 transition-all cursor-pointer"
            >
              <BedDouble className="w-3.5 h-3.5 text-blue-600"/>
              <span>Room Rack</span>
            </button>
            <button 
              type="button"
              onClick={() => navigate('/kitchen-orders')}
              className="h-10 px-3 bg-amber-50 border border-amber-200 active:bg-amber-100 text-amber-900 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-2xs active:scale-97 transition-all cursor-pointer"
            >
              <span>🍳 KOT (14)</span>
            </button>
          </div>

          {/* Section: Live Status Overview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                Live Status Overview
              </h2>
              <span className="text-[10px] text-slate-400 font-medium">60 Total Rooms</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Ready Rooms */}
              <div className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col justify-between h-22">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600">Ready Rooms</span>
                  <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5"/>
                  </div>
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 leading-none">{readyCount}</span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-1">● Available Now</span>
                </div>
              </div>

              {/* In-House Stays */}
              <div className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col justify-between h-22">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600">In-House Stays</span>
                  <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                    <BedDouble className="w-3.5 h-3.5"/>
                  </div>
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 leading-none">{inHouseCount}</span>
                  <span className="text-[10px] text-rose-700 font-bold block mt-1">● Occupied</span>
                </div>
              </div>

              {/* Revenue */}
              <div className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col justify-between h-22">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600">Today Revenue</span>
                  <span className="text-xs text-purple-600 font-black">₹</span>
                </div>
                <div>
                  <span className="text-xl font-black text-slate-900 leading-none">{revenueDisplay}</span>
                  <span className="text-[10px] text-purple-700 font-medium block mt-1">Cash & Digital</span>
                </div>
              </div>

              {/* Cleaning Due */}
              <div className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col justify-between h-22">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600">Cleaning Due</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-500"/>
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 leading-none">{cleaningCount}</span>
                  <span className="text-[10px] text-amber-700 font-medium block mt-1">Housekeeping</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Today's Arrivals */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                  Today's Arrivals
                </h2>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-700">
                  {filteredArrivals.length} Due
                </span>
              </div>
              <button 
                type="button"
                onClick={() => navigate('/reservations')} 
                className="text-xs font-bold text-blue-600 flex items-center gap-0.5 cursor-pointer"
              >
                View All <ChevronRight className="w-3.5 h-3.5"/>
              </button>
            </div>

            {/* Arrival Guest Cards */}
            <div className="space-y-2">
              {filteredArrivals.map((guest, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 truncate">
                      {guest.vip && <span className="text-xs">👑</span>}
                      <span className="text-xs font-bold text-slate-900 truncate">{guest.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                      <span className="font-mono font-bold text-blue-600 bg-blue-50 px-1 py-0.2 rounded">Room {guest.room}</span> • {guest.type}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{guest.time}</div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => navigate('/front-desk')}
                    className="h-8 px-3 bg-blue-600 active:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1 shrink-0 active:scale-95 cursor-pointer"
                  >
                    <LogIn className="w-3 h-3"/>
                    <span>Check In</span>
                  </button>
                </div>
              ))}
              {filteredArrivals.length === 0 && (
                <p className="text-xs text-slate-400 italic text-center py-3">No arrivals match your search.</p>
              )}
            </div>
          </div>

          {/* Section: Today's Departures */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                  Today's Departures
                </h2>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                  {filteredDepartures.length} Pending
                </span>
              </div>
              <button 
                type="button"
                onClick={() => navigate('/reservations')} 
                className="text-xs font-bold text-blue-600 flex items-center gap-0.5 cursor-pointer"
              >
                View All <ChevronRight className="w-3.5 h-3.5"/>
              </button>
            </div>

            <div className="space-y-2">
              {filteredDepartures.map((guest, idx) => (
                <div key={idx} className="p-3 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <span className="text-xs font-bold text-slate-900 truncate block">{guest.name}</span>
                    <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                      <span className="font-mono font-bold text-slate-700 bg-slate-100 px-1 py-0.2 rounded">Room {guest.room}</span> • {guest.type}
                    </div>
                    <div className={`text-[10px] font-bold mt-0.5 ${guest.alert ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {guest.bill}
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => navigate('/front-desk')}
                    className="h-8 px-3 bg-amber-600 active:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1 shrink-0 active:scale-95 cursor-pointer"
                  >
                    <LogOut className="w-3 h-3"/>
                    <span>Check Out</span>
                  </button>
                </div>
              ))}
              {filteredDepartures.length === 0 && (
                <p className="text-xs text-slate-400 italic text-center py-3">No departures match your search.</p>
              )}
            </div>
          </div>
        </div>
      </div>
  );
}

export default MobileDashboardApp;
