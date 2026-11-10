const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, '../src/Components/User/Pages/Dashboard.jsx');
const content = fs.readFileSync(targetFile, 'utf8');

const lines = content.split('\n');
const startLine = lines.findIndex((l, i) => l.includes('return (') && i > 550);
const endLine = lines.findIndex((l, i) => l.includes('MODAL 1: HELP CHEATSHEET MODAL'));

if (startLine === -1 || endLine === -1) {
  console.error('Could not find startLine or endLine:', { startLine, endLine });
  process.exit(1);
}

// Find the line with </aside> </div> right before endLine
let cutEndLine = endLine - 1;
while (cutEndLine > startLine && !lines[cutEndLine].includes('</aside>') && !lines[cutEndLine].includes('</div>')) {
  cutEndLine--;
}
// Now find the closing </div>
while (cutEndLine > startLine && !lines[cutEndLine].includes('</div>')) {
  cutEndLine--;
}

console.log(`Replacing lines ${startLine} to ${cutEndLine + 1}...`);

const newJSX = `  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-[#f4f6fa] flex flex-col gap-4 select-none">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="fixed top-16 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold animate-in slide-in-from-top-3 duration-150 border border-slate-200 bg-white">
          {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          {notification.type === 'info' && <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />}
          <span className="text-slate-800">{notification.message}</span>
        </div>
      )}

      {/* =======================================================================
       * 1. TOP ROW: 4 HERO KPI CARDS
       * ======================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 shrink-0">
        {/* KPI 1: Room Occupancy */}
        <div
          onClick={() => navigate('/front-desk')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <BedDouble className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Room Occupancy</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">
                {roomMetrics?.occupied?.percentage || 13}% Active
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              {roomMetrics?.occupied?.count || 8} / {roomMetrics?.total || 60}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
              {roomMetrics?.available?.count || 42} Ready • 18 Reserved
            </div>
          </div>
        </div>

        {/* KPI 2: Today's Revenue */}
        <div
          onClick={() => navigate('/reports')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Today's Revenue</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-bold">
                +12% vs yday
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              ₹{financials?.roomRevenue?.amount?.toLocaleString('en-IN') || '26,400'}
            </div>
            {/* Green Sparkline Curve */}
            <div className="mt-1 flex items-center">
              <svg viewBox="0 0 100 16" className="w-24 h-3.5 fill-none stroke-emerald-500 stroke-[2.2]">
                <path d="M0 12 Q 25 15, 45 8 T 75 4 T 100 2" />
              </svg>
            </div>
          </div>
        </div>

        {/* KPI 3: Restaurant Pos Sales */}
        <div
          onClick={() => navigate('/restaurant-pos')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Utensils className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Restaurant Pos Sales</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-[11px] font-bold">
                +8%
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              ₹{financials?.restaurantRevenue?.amount?.toLocaleString('en-IN') || '18,750'}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
              14 Tables • 42 KOTs
            </div>
          </div>
        </div>

        {/* KPI 4: Total Collections */}
        <div
          onClick={() => navigate('/payments')}
          className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-slate-300 transition-all hover:shadow-sm"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Collections</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold">
                Shift Received
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">
              ₹{financials?.totalBilling?.amount?.toLocaleString('en-IN') || '47,320'}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-0.5">
              ₹24,000 Cash • ₹23,320 UPI
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================================
       * 2. SECOND ROW: 4 SECONDARY METRIC CARDS
       * ======================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 shrink-0">
        {/* Metric 1: Today's Bookings */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Today's Bookings</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[10.5px] font-bold">
                +20%
              </span>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">12</div>
            <div className="text-[10.5px] text-slate-400 font-medium">8 Check-in • 4 Check-out</div>
          </div>
        </div>

        {/* Metric 2: In-House Guests */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">In-House Guests</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10.5px] font-bold">
                Stay Over
              </span>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">8</div>
            <div className="text-[10.5px] text-slate-400 font-medium">Family • Corporate</div>
          </div>
        </div>

        {/* Metric 3: Pending Tasks */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Pending Tasks</span>
              <button
                type="button"
                onClick={() => navigate('/housekeeping')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">5</div>
            <div className="text-[10.5px] text-slate-400 font-medium">Check-Out • Cleaning</div>
          </div>
        </div>

        {/* Metric 4: Maintenance */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Maintenance</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10.5px] font-bold">
                Action Required
              </span>
            </div>
            <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">2</div>
            <div className="text-[10.5px] text-slate-400 font-medium">AC • Water Heater</div>
          </div>
        </div>
      </section>

      {/* =======================================================================
       * 3. MIDDLE SECTION: 3 COLUMNS (Room Activity, Upcoming Reservations, Ads & Live Pulse)
       * ======================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 shrink-0">
        
        {/* Column 1 (lg:col-span-5): Room Activity & Arrivals */}
        <div id="panel-arrivals" className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Room Activity & Arrivals</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer">
                  <span>All</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
                <button
                  type="button"
                  id="btn-arrivals-checkin"
                  onClick={() => setShowExpressCheckInModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Check-In</span>
                  <kbd className="ml-1 px-1 py-0.2 rounded bg-blue-700/80 text-[9px] font-mono">F4</kbd>
                </button>
              </div>
            </div>

            {/* Quick Status Sub-Bar (4 pills) */}
            <div className="grid grid-cols-4 gap-2 p-2 bg-slate-50/80 rounded-xl border border-slate-100 mb-3 text-center">
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <UserCheck className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-tight">3</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Expected Arrivals</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-emerald-700 block leading-tight">All</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Checked-In</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-tight">5</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">Checked-Out</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 justify-center">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-emerald-700 block leading-tight">12</span>
                  <span className="text-[9.5px] text-slate-500 font-medium block">In House</span>
                </div>
              </div>
            </div>

            {/* Arrivals Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10.5px] font-bold text-slate-400 uppercase">
                    <th className="pb-2 font-medium">#</th>
                    <th className="pb-2 font-medium">Guest Name</th>
                    <th className="pb-2 font-medium">Room No.</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { num: '01', initials: 'VR', color: 'bg-purple-100 text-purple-700', name: 'Vikramaditya Roy', tag: 'Executive Suite • Family Trip', room: '104' },
                    { num: '02', initials: 'DS', color: 'bg-orange-100 text-orange-700', name: 'Dr. Sunita Deshmukh', tag: 'Deluxe King • Medical', room: '208' },
                    { num: '03', initials: 'AS', color: 'bg-amber-100 text-amber-700', name: 'Amitabh Sen & Family', tag: 'Family Suite • Booking.com', room: '305' },
                    { num: '04', initials: 'KC', color: 'bg-indigo-100 text-indigo-700', name: 'Kavita Chawla', tag: 'Standard Twin • Agoda', room: '112' }
                  ].map((row) => (
                    <tr key={row.num} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 text-slate-400 font-mono text-[11px]">{row.num}</td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <div className={\`w-7 h-7 rounded-full \${row.color} font-bold text-[10px] flex items-center justify-center shrink-0\`}>
                            {row.initials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 leading-tight">{row.name}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{row.tag}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 font-bold text-slate-800">{row.room}</td>
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                          <Check className="w-3 h-3" />
                          Checked-In
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate('/front-desk')}
                          className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 mt-2">
            <button
              type="button"
              onClick={() => navigate('/front-desk')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All Arrivals</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Column 2 (lg:col-span-3): Upcoming Reservations */}
        <div id="panel-departures" className="lg:col-span-3 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Upcoming Reservations →</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/reservations')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            {/* List */}
            <div className="space-y-3">
              {[
                { date: '24', month: 'Nov', color: 'text-purple-600 bg-purple-50', name: 'Rajesh Agarwal', room: 'Executive Suite • 2 Nights', status: 'Due ₹1,450', statusType: 'due', time: 'Today, 11:00 AM' },
                { date: '08', month: 'Nov', color: 'text-blue-600 bg-blue-50', name: 'Col. Sanjeev Bakshi', room: 'Executive Suite • 3 Nights', status: 'Cleared ✓', statusType: 'cleared' },
                { date: '10', month: 'Nov', color: 'text-indigo-600 bg-indigo-50', name: 'Meera & Deepak Singhania', room: 'Presidential Suite • 1 Nights', status: 'Due ₹2,100', statusType: 'due', time: 'Today, 06:00 PM' },
                { date: '15', month: 'Nov', color: 'text-purple-600 bg-purple-50', name: 'Anand Verma', room: 'Standard Single • 4 Nights', status: 'Due ₹2,100', statusType: 'due' }
              ].map((res, i) => (
                <div key={i} className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                  <div className={\`w-10 h-10 rounded-xl \${res.color} flex flex-col items-center justify-center font-bold shrink-0 text-center\`}>
                    <span className="text-xs leading-none font-black">{res.date}</span>
                    <span className="text-[9px] uppercase leading-none mt-0.5 font-medium">{res.month}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-slate-900 truncate">{res.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium truncate">{res.room}</div>
                  </div>
                  <div className="text-right shrink-0">
                    {res.statusType === 'cleared' ? (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        Cleared ✓
                      </span>
                    ) : (
                      <>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                          {res.status}
                        </span>
                        {res.time && <div className="text-[9px] text-slate-400 mt-0.5">{res.time}</div>}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3 (lg:col-span-4): Live Ad + Hotel Live Pulse */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Ad Slot: 300TC Egyptian Hotel Linen Supply */}
          <div className="relative h-[175px] rounded-2xl overflow-hidden p-4 flex flex-col justify-between text-white shadow-xs group">
            <img
              src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
              alt="Hotel Linen Supply"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-900/30" />
            <div className="relative z-10 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-white">Partner Offer • Live</span>
            </div>
            <div className="relative z-10">
              <h4 className="text-sm font-black leading-tight text-white">300TC Egyptian Hotel Linen Supply</h4>
              <p className="text-[10px] text-slate-300 font-medium mt-0.5">Premium Quality • Long Lasting • Hotel Grade</p>
              <button
                type="button"
                onClick={() => setActivePromoModal({ title: '300TC Egyptian Linen', ctaText: 'Claim 15% Partner Discount' })}
                className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Know More</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Hotel Live Pulse */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-900">Hotel Live Pulse</span>
              </div>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                <span>AUTO-SYNC</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-2 text-xs">
                <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">12:30 PM</span>
                <div className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <BedDouble className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-[11px] font-medium leading-tight">Room 104 guest checked in via MakeMyTrip</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">12:15 PM</span>
                <div className="w-5 h-5 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Utensils className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-[11px] font-medium leading-tight">Table 12 served KOT #42 Paneer Butter Masala</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5">11:45 AM</span>
                <div className="w-5 h-5 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-3 h-3" />
                </div>
                <span className="text-slate-700 text-[11px] font-medium leading-tight">Shift cash drawer verified at ₹24,000 by GM</span>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* =======================================================================
       * 4. BOTTOM SECTION: 2 CARDS (Recent Reservations & Alerts)
       * ======================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 shrink-0">
        
        {/* Left: Recent Reservations (lg:col-span-8) */}
        <div id="panel-bookings" className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Recent Reservations</h3>
                <span className="px-2 py-0.2 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">5</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                  {['All', 'OTA', 'Direct'].map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookingFilter(f.toUpperCase())}
                      className={\`px-2 py-0.5 rounded-md transition-all cursor-pointer \${
                        bookingFilter === f.toUpperCase() || (f === 'All' && bookingFilter === 'ALL')
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }\`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewBookingModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ New</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10.5px] font-bold text-slate-400 uppercase">
                    <th className="pb-2 font-medium">Guest Name</th>
                    <th className="pb-2 font-medium">Booking No.</th>
                    <th className="pb-2 font-medium">Check-In</th>
                    <th className="pb-2 font-medium">Check-Out</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { name: 'Harish Choudhury', bkg: 'BK-9024', in: '10 Nov 2026', out: '- 20 Oct 2028', amt: '₹11,400', status: 'Confirmed', statusColor: 'bg-emerald-50 text-emerald-700' },
                    { name: 'Shalini Saxena', bkg: 'BK-9023', in: '10 Nov 2026', out: '- 19 Oct 2028', amt: '₹4,800', status: 'Guaranteed', statusColor: 'bg-blue-50 text-blue-700' },
                    { name: 'Tarun Joshi', bkg: 'BK-9022', in: '10 Nov 2026', out: '- 22 Oct 2026', amt: '₹32,500', status: 'Checked-In', statusColor: 'bg-blue-50 text-blue-700' },
                    { name: 'Pooja Bhatt', bkg: 'BK-9021', in: '10 Nov 2026', out: '- 21 Oct 2026', amt: '₹6,200', status: 'Reserved', statusColor: 'bg-amber-50 text-amber-700' },
                    { name: 'Capt. Varun Pillai', bkg: 'BK-9020', in: '10 Nov 2026', out: '- 21 Oct 2026', amt: '₹9,600', status: 'Confirmed', statusColor: 'bg-emerald-50 text-emerald-700' }
                  ].map((row) => (
                    <tr key={row.bkg} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 font-bold text-slate-900">{row.name}</td>
                      <td className="py-2.5 font-mono text-[11px] text-slate-500">{row.bkg}</td>
                      <td className="py-2.5 text-slate-600">{row.in}</td>
                      <td className="py-2.5 text-slate-600">{row.out}</td>
                      <td className="py-2.5 font-black text-slate-900 tabular-nums">{row.amt}</td>
                      <td className="py-2.5">
                        <span className={\`inline-block px-2 py-0.5 rounded-full \${row.statusColor} text-[10.5px] font-bold\`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate('/reservations')}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Alerts & Notifications (lg:col-span-4) */}
        <div id="panel-alerts" className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Alerts & Notifications →</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/maintenance')}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="space-y-3">
              {/* Alert 1 */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">Luxury Toiletries Kit (5-in-1)</p>
                    <p className="text-[10px] text-slate-400 font-medium">Current: 14 Boxes • Reorder: 50</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPoModalItem({ name: 'Luxury Toiletries Kit', currentStock: 14, reorderLevel: 50, unit: 'Boxes' })}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Create PO
                </button>
              </div>

              {/* Alert 2 */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">King Size Cotton Bedsheets (White)</p>
                    <p className="text-[10px] text-slate-400 font-medium">Current: 38 Pieces • Reorder: 40</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPoModalItem({ name: 'King Size Cotton Bedsheets', currentStock: 38, reorderLevel: 40, unit: 'Pieces' })}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Create PO
                </button>
              </div>

              {/* Alert 3 */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">Arabica Coffee Pods (Box of 100)</p>
                    <p className="text-[10px] text-slate-400 font-medium">Current: 3 Boxes • Reorder: 10</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPoModalItem({ name: 'Arabica Coffee Pods', currentStock: 3, reorderLevel: 10, unit: 'Boxes' })}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Create PO
                </button>
              </div>

              {/* Alert 4 */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-slate-900 truncate">Room 101: AC Compressor cooling failure</p>
                    <p className="text-[10px] text-slate-400 font-medium">Reported 10:45 AM • In Progress (Sujit Verma, HVAC)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketModalItem({ id: 'TKT-101', room: '101', issue: 'AC Compressor cooling failure', status: 'In Progress' })}
                  className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  View Ticket
                </button>
              </div>
            </div>
          </div>
        </div>

      </section>
    </div>
`;

const updatedContent = [
  ...lines.slice(0, startLine),
  newJSX,
  ...lines.slice(cutEndLine + 1)
].join('\n');

fs.writeFileSync(targetFile, updatedContent, 'utf8');
console.log('Successfully updated Dashboard.jsx to match executive mockup UI!');
