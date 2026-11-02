import React, { useState, useMemo } from 'react';
import { 
  HelpCircle, Search, Filter, AlertTriangle, CheckCircle2, 
  Clock, MessageSquare, Phone, ExternalLink, X, Send, 
  UserCheck, ShieldAlert, Cpu, Building2, Tag, ChevronRight,
  UserPlus, Check, Sparkles, MessageCircle, FileText, Lock,
  RefreshCw, Terminal, AlertCircle
} from 'lucide-react';

const ENGINEERS = [
  'Unassigned',
  'Ankit (Lead Eng)',
  'Rohit (Integrations)',
  'Pooja (Support Rep)',
  'Siddharth (Billing Specialist)',
  'DevOps On-Call'
];

const CANNED_RESPONSES = [
  { label: 'Patch Deployed', text: 'Issue identified in spooler service. Hotfix v2.4.2 patch deployed to your terminal.' },
  { label: 'Thermal Printer Guide', text: 'Please verify raw port 9100 socket connectivity and reset the thermal buffer.' },
  { label: 'Gateway Re-authenticated', text: 'Razorpay AutoPay webhook handshake re-synchronized. Transactions are clearing normally.' }
];

const INITIAL_TICKETS = [
  {
    id: 'TCK-8921',
    hotelName: 'Grand Imperial Palace',
    propertyId: 'HTL-101',
    reportedBy: 'Vikramaditya Roy (Owner)',
    phone: '+91 98290 11223',
    subject: 'Thermal KOT printer timing out during peak dinner rush',
    category: 'POS / Billing Hardware',
    priority: 'CRITICAL',
    status: 'IN_PROGRESS',
    assignedTo: 'Ankit (Lead Eng)',
    createdAt: '18m ago',
    diagnostics: { 
      appVersion: 'v2.4.1', 
      os: 'Windows 11 Enterprise', 
      browser: 'Chrome 131.0', 
      terminalId: 'FD-TERM-01',
      lastErrorCode: 'ERR_SPOOL_TIMEOUT_EPIPE_9100'
    },
    internalNotes: [
      { author: 'Ankit', text: 'Checked raw socket pool. Spooler was holding 6 jobs in memory queue.', time: '14m ago' }
    ],
    messages: [
      { sender: 'merchant', text: 'Bar KOT slip is not auto-cutting. Printing hangs for 40 seconds on table 12.', time: '18m ago' },
      { sender: 'admin', text: 'Inspecting WebSocket spooler logs for printer IP 192.168.1.140.', time: '12m ago' }
    ]
  },
  {
    id: 'TCK-8920',
    hotelName: 'Sea Mist Residency',
    propertyId: 'HTL-102',
    reportedBy: 'Alok Fernandes (Manager)',
    phone: '+91 98221 44556',
    subject: 'Need to add SAC code 996331 to restaurant bar invoice',
    category: 'GST / Invoice Tax',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignedTo: 'Unassigned',
    createdAt: '1h ago',
    diagnostics: { 
      appVersion: 'v2.4.0', 
      os: 'macOS Sonoma 14.5', 
      browser: 'Safari 18.1', 
      terminalId: 'BAR-TERM-02',
      lastErrorCode: 'None (Config Request)'
    },
    internalNotes: [],
    messages: [
      { sender: 'merchant', text: 'Tax auditor wants liquor sales separated with 996331 code in the monthly report.', time: '1h ago' }
    ]
  },
  {
    id: 'TCK-8919',
    hotelName: 'Valley View Inn',
    propertyId: 'HTL-103',
    reportedBy: 'Sanjay Thakur (GM)',
    phone: '+91 94180 88990',
    subject: 'Payment QR dynamic intent link not opening on phonePe app',
    category: 'Payment Gateway / UPI',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignedTo: 'Rohit (Integrations)',
    createdAt: '2h ago',
    diagnostics: { 
      appVersion: 'v2.4.1', 
      os: 'Android 14 (Sunmi POS)', 
      browser: 'PWA Webview', 
      terminalId: 'TAB-03',
      lastErrorCode: 'INTENT_FALLBACK_HTTP_403'
    },
    internalNotes: [
      { author: 'Rohit', text: 'NPCI UPI intent schema was updated yesterday. Need to toggle deep-link fallback.', time: '1h ago' }
    ],
    messages: [
      { sender: 'merchant', text: 'Guest scan shows merchant VPA inactive on PhonePe QR.', time: '2h ago' }
    ]
  },
  {
    id: 'TCK-8918',
    hotelName: 'Hotel Royal Orchid',
    propertyId: 'HTL-104',
    reportedBy: 'Pradeep Sharma',
    phone: '+91 98260 77112',
    subject: 'Staff member forgot terminal master PIN',
    category: 'Staff Access / PIN',
    priority: 'LOW',
    status: 'RESOLVED',
    assignedTo: 'Pooja (Support Rep)',
    createdAt: 'Yesterday',
    diagnostics: { 
      appVersion: 'v2.4.0', 
      os: 'Windows 10 Pro', 
      browser: 'Edge 130.0', 
      terminalId: 'FD-TERM-01',
      lastErrorCode: 'AUTH_FAILED_MAX_ATTEMPTS'
    },
    internalNotes: [
      { author: 'Pooja', text: 'Owner confirmed PIN reset via registered WhatsApp number.', time: 'Yesterday' }
    ],
    messages: [
      { sender: 'merchant', text: 'Need quick PIN reset for front desk shift login.', time: 'Yesterday' },
      { sender: 'admin', text: 'Temporary OTP sent to registered owner phone. Verified and updated.', time: 'Yesterday' }
    ]
  },
  {
    id: 'TCK-8917',
    hotelName: 'The Urban Loft Suites',
    propertyId: 'HTL-105',
    reportedBy: 'Kavita Nair (Owner)',
    phone: '+91 98450 33445',
    subject: 'Kitchen KOT orders sync delayed between floor 2 and kitchen display',
    category: 'Kitchen KOT Sync',
    priority: 'HIGH',
    status: 'WAITING_ON_MERCHANT',
    assignedTo: 'Ankit (Lead Eng)',
    createdAt: '4h ago',
    diagnostics: { 
      appVersion: 'v2.4.1', 
      os: 'iPadOS 17.6', 
      browser: 'Mobile Safari', 
      terminalId: 'KITCHEN-KOT-01',
      lastErrorCode: 'WS_PING_PACKET_LOSS_18%'
    },
    internalNotes: [
      { author: 'Ankit', text: 'Wi-Fi repeater at merchant premises having high packet loss.', time: '3h ago' }
    ],
    messages: [
      { sender: 'merchant', text: 'Orders placed on tablets are taking 2 minutes to show up on the kitchen screen.', time: '4h ago' },
      { sender: 'admin', text: 'We detected packet loss on your local Wi-Fi router. Please check ethernet connection.', time: '3h ago' }
    ]
  }
];

export default function SupportTickets() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activeTicket, setActiveTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [newInternalNote, setNewInternalNote] = useState('');
  const [activeTab, setActiveTab] = useState('REPLY'); // 'REPLY' | 'NOTES'
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // KPIs
  const openCount = tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS' || t.status === 'WAITING_ON_MERCHANT').length;
  const criticalCount = tickets.filter(t => t.priority === 'CRITICAL' && t.status !== 'RESOLVED').length;
  const resolvedThisMonth = 142; // Telemetry constant

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      const matchSearch = 
        !searchQuery.trim() ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.hotelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.propertyId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.subject.toLowerCase().includes(searchQuery.toLowerCase());

      const matchFilter = 
        selectedFilter === 'ALL' ||
        (selectedFilter === 'OPEN' && (t.status === 'OPEN' || t.assignedTo === 'Unassigned')) ||
        (selectedFilter === 'PROGRESS' && t.status === 'IN_PROGRESS') ||
        (selectedFilter === 'WAITING' && t.status === 'WAITING_ON_MERCHANT') ||
        (selectedFilter === 'CRITICAL' && t.priority === 'CRITICAL') ||
        (selectedFilter === 'RESOLVED' && t.status === 'RESOLVED');

      const matchCategory = 
        selectedCategory === 'ALL' || t.category === selectedCategory;

      return matchSearch && matchFilter && matchCategory;
    });
  }, [tickets, searchQuery, selectedFilter, selectedCategory]);

  const handleSendReply = (e) => {
    if (e) e.preventDefault();
    if (!replyMessage.trim() || !activeTicket) return;

    const updated = {
      ...activeTicket,
      status: activeTicket.status === 'OPEN' ? 'IN_PROGRESS' : activeTicket.status,
      messages: [
        ...activeTicket.messages,
        { sender: 'admin', text: replyMessage, time: 'Just now' }
      ]
    };

    setTickets(tickets.map(t => t.id === activeTicket.id ? updated : t));
    setActiveTicket(updated);
    setReplyMessage('');
    showToast(`Reply sent to ${activeTicket.hotelName}`);
  };

  const handleAddInternalNote = (e) => {
    e.preventDefault();
    if (!newInternalNote.trim() || !activeTicket) return;

    const updated = {
      ...activeTicket,
      internalNotes: [
        ...activeTicket.internalNotes,
        { author: 'Super Admin', text: newInternalNote, time: 'Just now' }
      ]
    };

    setTickets(tickets.map(t => t.id === activeTicket.id ? updated : t));
    setActiveTicket(updated);
    setNewInternalNote('');
    showToast('Internal note saved.');
  };

  const handleUpdateStatus = (ticketId, nextStatus) => {
    setTickets(tickets.map(t => t.id === ticketId ? { ...t, status: nextStatus } : t));
    if (activeTicket?.id === ticketId) {
      setActiveTicket(prev => ({ ...prev, status: nextStatus }));
    }
    showToast(`Ticket ${ticketId} status updated to ${nextStatus.replace('_', ' ')}`);
  };

  const handleAssignEngineer = (ticketId, engineer) => {
    setTickets(tickets.map(t => t.id === ticketId ? { ...t, assignedTo: engineer, status: t.status === 'OPEN' ? 'IN_PROGRESS' : t.status } : t));
    if (activeTicket?.id === ticketId) {
      setActiveTicket(prev => ({ ...prev, assignedTo: engineer }));
    }
    showToast(`Assigned ${ticketId} to ${engineer}`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 select-none bg-[#0b1120] text-slate-200 min-h-screen pb-16">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 border border-blue-500/40 text-white shadow-2xl text-xs font-semibold animate-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-black text-white tracking-tight">Merchant Support & Tickets</h1>
            <span className="text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-lg">
              {openCount} Unresolved
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Operational hotel escalations, technical bug reports, and hardware integrations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => showToast('Support queue synchronized via real-time WebSocket.')}
            className="h-10 px-4 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
          >
            <Clock className="w-4 h-4 text-blue-400"/>
            <span>Sync Live</span>
          </button>
        </div>
      </div>

      {/* Support Telemetry KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Open Unresolved Tickets</span>
          <span className="text-xl font-black text-white block mt-0.5 font-mono">{openCount} Tickets</span>
          <span className="text-[10px] text-blue-400 font-bold flex items-center gap-1 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" /> Live Hotel Assistance
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Critical System Blockers</span>
          <span className="text-xl font-black text-rose-400 block mt-0.5 font-mono">{criticalCount} Urgent</span>
          <span className="text-[10px] text-rose-400 font-bold mt-1 block">
            15-Minute Target Resolution SLA
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Avg First Response Time</span>
          <span className="text-xl font-black text-emerald-400 block mt-0.5 font-mono">4.2 Mins</span>
          <span className="text-[10px] text-emerald-400 font-bold mt-1 block">
            Faster than 15-min SLA limit
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Resolved This Month</span>
          <span className="text-xl font-black text-slate-200 block mt-0.5 font-mono">{resolvedThisMonth} Cases</span>
          <span className="text-[10px] text-slate-400 mt-1 block">
            98.4% Merchant Satisfaction
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-88">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"/>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ticket ID (TCK-...), hotel, issue keyword..."
            className="w-full h-10 pl-9 pr-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 font-medium transition-colors"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: 'All Tickets' },
            { id: 'CRITICAL', label: 'Critical Blockers' },
            { id: 'OPEN', label: 'Unassigned' },
            { id: 'PROGRESS', label: 'In Investigation' },
            { id: 'WAITING', label: 'Waiting on Hotel' },
            { id: 'RESOLVED', label: 'Resolved' }
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFilter(f.id)}
              className={`h-8 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedFilter === f.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800/80'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets Master Table (Zero Horizontal Overflow with Clean Internal Scroll Wrapper) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs text-slate-300 min-w-[880px]">
            <thead className="bg-slate-900/90 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px] tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Ticket & Priority</th>
                <th className="py-3 px-4">Hotel Merchant</th>
                <th className="py-3 px-4">Issue Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Assignee</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-slate-500">
                    <HelpCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <span>No support tickets match the selected query and filter.</span>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/50 transition-colors group">
                    
                    {/* Ticket ID & Priority */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <button 
                          type="button"
                          onClick={() => setActiveTicket(t)}
                          className="font-mono font-bold text-white hover:text-blue-400 block cursor-pointer"
                        >
                          {t.id}
                        </button>
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold border ${
                          t.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse' :
                          t.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                          t.priority === 'MEDIUM' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                          'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {t.priority}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">{t.createdAt}</span>
                    </td>

                    {/* Hotel Merchant */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-200 block truncate max-w-[200px]">{t.hotelName}</span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                        {t.propertyId} &bull; {t.reportedBy}
                      </span>
                    </td>

                    {/* Subject */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="truncate text-slate-200 font-semibold">{t.subject}</p>
                      <span className="text-[10px] text-slate-500 font-mono">Terminal: {t.diagnostics.terminalId}</span>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-900 border border-slate-800 text-slate-300">
                        {t.category}
                      </span>
                    </td>

                    {/* Assignee */}
                    <td className="py-3.5 px-4">
                      <select
                        value={t.assignedTo}
                        onChange={(e) => handleAssignEngineer(t.id, e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-blue-500 cursor-pointer"
                      >
                        {ENGINEERS.map(eng => (
                          <option key={eng} value={eng}>{eng}</option>
                        ))}
                      </select>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                        t.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                        t.status === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' :
                        t.status === 'WAITING_ON_MERCHANT' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          t.status === 'RESOLVED' ? 'bg-emerald-400' :
                          t.status === 'IN_PROGRESS' ? 'bg-blue-400 animate-pulse' :
                          t.status === 'WAITING_ON_MERCHANT' ? 'bg-purple-400' :
                          'bg-amber-400'
                        }`} />
                        {t.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveTicket(t)}
                          className="h-7 px-2.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                          title="Open Ticket Investigation Thread"
                        >
                          <MessageSquare className="w-3 h-3"/>
                          <span>Resolve</span>
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 92vh Slide-Up / Modal Ticket Resolver */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 flex flex-col max-h-[92vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold shrink-0">
                  <HelpCircle className="w-4 h-4"/>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white truncate">{activeTicket.id}: {activeTicket.subject}</h3>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${
                      activeTicket.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse' :
                      activeTicket.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                      'bg-blue-500/20 text-blue-400 border-blue-500/30'
                    }`}>
                      {activeTicket.priority}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5">
                    {activeTicket.hotelName} ({activeTicket.propertyId}) &bull; Reported by {activeTicket.reportedBy}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setActiveTicket(null)}
                className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer shrink-0 ml-2"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>

            {/* Merchant Technical Diagnostics Strip */}
            <div className="my-3 p-3 bg-slate-900/70 border border-slate-800 rounded-2xl text-[11px] grid grid-cols-2 sm:grid-cols-4 gap-2 text-center shrink-0 font-mono">
              <div>
                <span className="text-slate-500 text-[10px] block">App Version</span>
                <span className="text-slate-200 font-bold">{activeTicket.diagnostics.appVersion}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">OS Platform</span>
                <span className="text-slate-200 font-bold">{activeTicket.diagnostics.os}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Browser</span>
                <span className="text-slate-200 font-bold">{activeTicket.diagnostics.browser}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Terminal Tag</span>
                <span className="text-blue-400 font-bold">{activeTicket.diagnostics.terminalId}</span>
              </div>
            </div>

            {/* Error Code Trace */}
            {activeTicket.diagnostics.lastErrorCode && (
              <div className="px-3 py-1.5 bg-rose-950/20 border border-rose-900/40 rounded-xl text-[11px] font-mono text-rose-300 flex items-center gap-2 mb-2 shrink-0">
                <Terminal className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="truncate">Trace: {activeTicket.diagnostics.lastErrorCode}</span>
              </div>
            )}

            {/* Tab Switcher: Public Thread vs Internal Notes */}
            <div className="flex items-center gap-2 mb-2 border-b border-slate-800 pb-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('REPLY')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'REPLY'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                Merchant Thread ({activeTicket.messages.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('NOTES')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'NOTES'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Lock className="w-3 h-3 text-amber-400"/>
                <span>Internal Team Notes ({activeTicket.internalNotes.length})</span>
              </button>
            </div>

            {/* Conversation Messages Container */}
            <div className="flex-1 overflow-y-auto space-y-2.5 p-3 bg-slate-900/40 rounded-2xl border border-slate-800/80 my-1">
              {activeTab === 'REPLY' ? (
                activeTicket.messages.map((m, idx) => (
                  <div 
                    key={idx}
                    className={`p-3 rounded-2xl text-xs max-w-[85%] ${
                      m.sender === 'admin'
                        ? 'ml-auto bg-blue-600 text-white rounded-tr-none'
                        : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2 mb-1 text-[10px] opacity-75 font-mono">
                      <span>{m.sender === 'admin' ? 'Moliaan Central Support' : activeTicket.reportedBy}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="font-medium leading-relaxed">{m.text}</p>
                  </div>
                ))
              ) : (
                <div className="space-y-2">
                  {activeTicket.internalNotes.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">No internal team notes logged yet.</p>
                  ) : (
                    activeTicket.internalNotes.map((note, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-900/40 text-xs text-amber-200">
                        <div className="flex justify-between items-center text-[10px] font-mono text-amber-400 mb-1">
                          <span>Note by {note.author}</span>
                          <span>{note.time}</span>
                        </div>
                        <p className="leading-relaxed">{note.text}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Canned Responses Templates */}
            {activeTab === 'REPLY' && (
              <div className="py-1 flex items-center gap-1.5 overflow-x-auto shrink-0">
                <span className="text-[10px] text-slate-500 font-mono font-semibold shrink-0">Canned:</span>
                {CANNED_RESPONSES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setReplyMessage(tmpl.text)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 hover:text-white shrink-0 cursor-pointer transition-colors"
                  >
                    {tmpl.label}
                  </button>
                ))}
              </div>
            )}

            {/* Reply or Note Input Form */}
            {activeTab === 'REPLY' ? (
              <form onSubmit={handleSendReply} className="pt-2 flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Type technical reply to merchant or log fix..."
                  className="flex-1 h-10 px-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-blue-500 font-medium transition-colors"
                />
                <button
                  type="submit"
                  className="h-10 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-blue-600/30 active:scale-95 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5"/>
                  <span>Reply</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleAddInternalNote} className="pt-2 flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  value={newInternalNote}
                  onChange={(e) => setNewInternalNote(e.target.value)}
                  placeholder="Add internal super-admin note (hidden from merchant)..."
                  className="flex-1 h-10 px-3 bg-slate-900 border border-amber-900/60 rounded-xl text-xs text-amber-200 outline-none focus:border-amber-500 font-medium"
                />
                <button
                  type="submit"
                  className="h-10 px-4 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <span>Log Note</span>
                </button>
              </form>
            )}

            {/* Modal Bottom Resolver Controls */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 mt-3 shrink-0">
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${activeTicket.phone}`}
                  className="h-9 px-3 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400"/>
                  <span>Call {activeTicket.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => showToast(`WhatsApp chat opened with ${activeTicket.reportedBy} (${activeTicket.phone})`)}
                  className="h-9 px-3 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400"/>
                  <span>WhatsApp</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {activeTicket.status !== 'RESOLVED' ? (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(activeTicket.id, 'RESOLVED')}
                    className="h-9 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/30 active:scale-95 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5"/>
                    <span>Mark Issue Resolved</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(activeTicket.id, 'OPEN')}
                    className="h-9 px-3 bg-slate-900 hover:bg-slate-850 text-slate-300 font-bold text-xs rounded-xl border border-slate-800 cursor-pointer"
                  >
                    <span>Reopen Ticket</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
