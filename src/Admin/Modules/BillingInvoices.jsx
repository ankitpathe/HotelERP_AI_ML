import React, { useState, useMemo } from 'react';
import { 
  Receipt, Search, Filter, Download, ArrowUpRight, 
  CheckCircle2, AlertTriangle, Clock, X, ExternalLink, 
  RefreshCw, IndianRupee, FileText, Send, Building2, 
  ShieldCheck, AlertCircle, CreditCard, Printer, MoreVertical,
  Activity, Check, Banknote, Shield
} from 'lucide-react';

const INITIAL_INVOICES = [
  {
    id: 'INV-MOL-2026-1089',
    hotelName: 'Grand Imperial Palace',
    propertyId: 'HTL-101',
    hotelGstin: '08AAAAA0000A1Z5',
    plan: 'Enterprise',
    billingCycle: 'Annual',
    baseAmount: 89990,
    gstAmount: 16198,
    totalAmount: 106188,
    paymentMode: 'Razorpay AutoPay',
    txnRef: 'rzp_pay_9x81726a',
    gatewayId: 'gw_rzp_live_99812039',
    cardType: 'Visa Corporate Credit (**** 4421)',
    failureCode: null,
    status: 'PAID',
    date: '28 Oct 2026',
    dueDate: '28 Oct 2026'
  },
  {
    id: 'INV-MOL-2026-1088',
    hotelName: 'Sea Mist Residency',
    propertyId: 'HTL-102',
    hotelGstin: '30AAAAA1111B2Z6',
    plan: 'Professional',
    billingCycle: 'Monthly',
    baseAmount: 4999,
    gstAmount: 900,
    totalAmount: 5899,
    paymentMode: 'UPI AutoPay Mandate',
    txnRef: 'upi_ref_44102981',
    gatewayId: 'gw_upi_live_77192834',
    cardType: 'UPI e-Mandate (HDFC Bank)',
    failureCode: null,
    status: 'PAID',
    date: '14 Oct 2026',
    dueDate: '14 Oct 2026'
  },
  {
    id: 'INV-MOL-2026-1087',
    hotelName: 'The Urban Loft Suites',
    propertyId: 'HTL-105',
    hotelGstin: '29AAAAA2222C3Z7',
    plan: 'Enterprise',
    billingCycle: 'Annual',
    baseAmount: 89990,
    gstAmount: 16198,
    totalAmount: 106188,
    paymentMode: 'Bank Transfer (NEFT/RTGS)',
    txnRef: 'neft_utr_89172019',
    gatewayId: 'gw_bank_direct_3391029',
    cardType: 'Direct Treasury Settlement',
    failureCode: null,
    status: 'PAID',
    date: '12 Oct 2026',
    dueDate: '12 Oct 2026'
  },
  {
    id: 'INV-MOL-2026-1086',
    hotelName: 'Hotel Royal Orchid',
    propertyId: 'HTL-104',
    hotelGstin: '23AAAAA3333D4Z8',
    plan: 'Professional',
    billingCycle: 'Monthly',
    baseAmount: 4999,
    gstAmount: 900,
    totalAmount: 5899,
    paymentMode: 'Credit Card AutoPay',
    txnRef: 'rzp_fail_88291a',
    gatewayId: 'gw_rzp_live_22910398',
    cardType: 'Mastercard Debit (**** 8812)',
    failureCode: 'INSUFFICIENT_FUNDS_OR_EXPIRED_MANDATE',
    status: 'PAYMENT_DUE',
    date: '31 Oct 2026',
    dueDate: '07 Nov 2026'
  },
  {
    id: 'INV-MOL-2026-1085',
    hotelName: 'Hilltop Heritage Resort',
    propertyId: 'HTL-106',
    hotelGstin: '02AAAAA4444E5Z9',
    plan: 'Professional',
    billingCycle: 'Monthly',
    baseAmount: 4999,
    gstAmount: 900,
    totalAmount: 5899,
    paymentMode: 'Card Recurring',
    txnRef: 'rzp_fail_77192b',
    gatewayId: 'gw_rzp_live_11928374',
    cardType: 'RuPay Platinum (**** 1092)',
    failureCode: 'CARD_DECLINED_BY_ISSUING_BANK',
    status: 'FAILED',
    date: '15 Sep 2026',
    dueDate: '20 Sep 2026'
  },
  {
    id: 'INV-MOL-2026-1084',
    hotelName: 'Valley View Inn',
    propertyId: 'HTL-103',
    hotelGstin: '02BBBBB5555F6Z1',
    plan: 'Starter',
    billingCycle: 'Monthly',
    baseAmount: 2499,
    gstAmount: 450,
    totalAmount: 2949,
    paymentMode: 'Razorpay AutoPay',
    txnRef: 'rzp_pay_6628190c',
    gatewayId: 'gw_rzp_live_44910291',
    cardType: 'Visa Business Debit (**** 3341)',
    failureCode: null,
    status: 'PAID',
    date: '06 Oct 2026',
    dueDate: '06 Oct 2026'
  }
];

export default function BillingInvoices() {
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [gatewayTelemetryInvoice, setGatewayTelemetryInvoice] = useState(null);
  const [actionMenuInvoiceId, setActionMenuInvoiceId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Financial Computations
  const totalCollectedAllTime = invoices
    .filter(inv => inv.status === 'PAID')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const monthlyBilledVolume = invoices
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const totalGstOutward = invoices
    .filter(inv => inv.status === 'PAID')
    .reduce((sum, inv) => sum + inv.gstAmount, 0);

  const pendingDuesTotal = invoices
    .filter(inv => inv.status === 'PAYMENT_DUE' || inv.status === 'FAILED')
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchSearch =
        !searchQuery.trim() ||
        inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.hotelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.propertyId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.hotelGstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.txnRef.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        selectedStatusTab === 'ALL' ||
        (selectedStatusTab === 'PAID' && inv.status === 'PAID') ||
        (selectedStatusTab === 'DUE' && inv.status === 'PAYMENT_DUE') ||
        (selectedStatusTab === 'FAILED' && inv.status === 'FAILED') ||
        (selectedStatusTab === 'ANNUAL' && inv.billingCycle.toLowerCase().includes('annual'));

      return matchSearch && matchStatus;
    });
  }, [invoices, searchQuery, selectedStatusTab]);

  const handleMarkPaid = (id) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        return { 
          ...inv, 
          status: 'PAID', 
          paymentMode: 'Manual Bank Settlement',
          txnRef: `man_settle_${Date.now().toString().slice(-6)}`,
          failureCode: null
        };
      }
      return inv;
    }));
    showToast(`Invoice ${id} marked as Paid via manual bank settlement.`);
    setActionMenuInvoiceId(null);
  };

  const handleResendInvoice = (inv) => {
    showToast(`GST Tax Invoice ${inv.id} dispatched to ${inv.hotelName} (Email + WhatsApp).`);
    setActionMenuInvoiceId(null);
  };

  const handleDownloadInvoice = (inv) => {
    showToast(`Downloading B2B GST Tax PDF for ${inv.id}...`);
    setActionMenuInvoiceId(null);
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
            <h1 className="text-xl lg:text-2xl font-black text-white tracking-tight">Billing & Invoices</h1>
            <span className="text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 rounded-lg">
              SAC: 997331
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            SaaS subscription collections, automated recurring debits, and B2B GST tax invoices
          </p>
        </div>

        <button
          type="button"
          onClick={() => showToast('Exporting complete Financial Year Invoices to Excel / CSV...')}
          className="h-10 px-4 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 active:scale-95 transition-all self-start sm:self-auto cursor-pointer shadow-sm"
        >
          <Download className="w-4 h-4 text-slate-400"/>
          <span>Export All Invoices</span>
        </button>
      </div>

      {/* Financial KPIs Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Total SaaS Revenue Collected</span>
          <span className="text-xl font-black text-emerald-400 block mt-0.5 font-mono">
            ₹ {totalCollectedAllTime.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Cleared in Moliaan Escrow
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Monthly Billed Volume</span>
          <span className="text-xl font-black text-white block mt-0.5 font-mono">
            ₹ {monthlyBilledVolume.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {invoices.length} Invoices Generated
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Pending Invoices / Dues</span>
          <span className="text-xl font-black text-rose-400 block mt-0.5 font-mono">
            ₹ {pendingDuesTotal.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-rose-400 font-bold mt-1 block">
            {invoices.filter(i => i.status !== 'PAID').length} Properties Overdue / Failed
          </span>
        </div>

        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-sm">
          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider font-mono">Total GST Outward (18%)</span>
          <span className="text-xl font-black text-purple-400 block mt-0.5 font-mono">
            ₹ {totalGstOutward.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-purple-400 font-mono font-bold mt-1 block">
            CGST (9%) + SGST (9%) Remitted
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
            placeholder="Search invoice ID, hotel, GSTIN, txn ref..."
            className="w-full h-10 pl-9 pr-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-blue-500 placeholder:text-slate-500 font-medium transition-colors"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: 'All Invoices', count: invoices.length },
            { id: 'PAID', label: 'Paid & Settled', count: invoices.filter(i => i.status === 'PAID').length },
            { id: 'DUE', label: 'Overdue / Pending', count: invoices.filter(i => i.status === 'PAYMENT_DUE').length },
            { id: 'FAILED', label: 'Failed Transactions', count: invoices.filter(i => i.status === 'FAILED').length },
            { id: 'ANNUAL', label: 'Annual Billings', count: invoices.filter(i => i.billingCycle.toLowerCase().includes('annual')).length }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedStatusTab(tab.id)}
              className={`h-8 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedStatusTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850 border border-slate-800/80'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                selectedStatusTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Table (Zero Horizontal Overflow with Internal Responsive Wrapper) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs text-slate-300 min-w-[860px]">
            <thead className="bg-slate-900/90 text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px] tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Invoice ID & Date</th>
                <th className="py-3 px-4">Hotel Merchant</th>
                <th className="py-3 px-4">Plan & Period</th>
                <th className="py-3 px-4">Base (Taxable)</th>
                <th className="py-3 px-4">GST (18%)</th>
                <th className="py-3 px-4">Total Paid</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-xs text-slate-500">
                    <Receipt className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <span>No invoice records found matching your query criteria.</span>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-900/50 transition-colors group">
                    
                    {/* Invoice ID & Date */}
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="font-bold font-mono text-white hover:text-blue-400 transition-colors block text-left cursor-pointer"
                      >
                        {inv.id}
                      </button>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{inv.date}</span>
                    </td>

                    {/* Hotel Merchant */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-200 block truncate max-w-[200px]">{inv.hotelName}</span>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                        {inv.propertyId} &bull; GSTIN: {inv.hotelGstin}
                      </span>
                    </td>

                    {/* Plan */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-200 font-semibold">{inv.plan}</span>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                          inv.billingCycle === 'Annual'
                            ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                            : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                        }`}>
                          {inv.billingCycle}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{inv.paymentMode}</span>
                    </td>

                    {/* Taxable Base */}
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      ₹ {inv.baseAmount.toLocaleString('en-IN')}
                    </td>

                    {/* GST 18% */}
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      ₹ {inv.gstAmount.toLocaleString('en-IN')}
                    </td>

                    {/* Total */}
                    <td className="py-3.5 px-4 font-mono font-black text-white">
                      ₹ {inv.totalAmount.toLocaleString('en-IN')}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                        inv.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                        inv.status === 'PAYMENT_DUE' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          inv.status === 'PAID' ? 'bg-emerald-400' :
                          inv.status === 'PAYMENT_DUE' ? 'bg-amber-400' : 'bg-rose-400'
                        }`} />
                        {inv.status === 'PAID' ? 'Paid & Settled' : inv.status === 'PAYMENT_DUE' ? 'Payment Due' : 'Failed'}
                      </span>
                    </td>

                    {/* Action Controls */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 relative">
                        {/* Primary View Invoice Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(inv)}
                          className="h-7 px-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
                          title="View B2B GST Tax Invoice"
                        >
                          <FileText className="w-3 h-3 text-blue-400"/>
                          <span>Invoice</span>
                        </button>

                        {/* More Menu Toggle */}
                        <button
                          type="button"
                          onClick={() => setActionMenuInvoiceId(actionMenuInvoiceId === inv.id ? null : inv.id)}
                          className="w-7 h-7 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg flex items-center justify-center transition-colors border border-slate-800 cursor-pointer"
                        >
                          <MoreVertical className="w-3.5 h-3.5"/>
                        </button>

                        {/* Row Dropdown Menu */}
                        {actionMenuInvoiceId === inv.id && (
                          <>
                            <div 
                              className="fixed inset-0 z-30" 
                              onClick={() => setActionMenuInvoiceId(null)} 
                            />
                            <div className="absolute right-0 top-8 w-56 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-1.5 z-40 text-left space-y-1 animate-in fade-in zoom-in-95 duration-150">
                              
                              <button
                                type="button"
                                onClick={() => handleDownloadInvoice(inv)}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-900 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Download className="w-3.5 h-3.5 text-blue-400 shrink-0"/>
                                <span>Download Tax PDF</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleResendInvoice(inv)}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-900 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Send className="w-3.5 h-3.5 text-emerald-400 shrink-0"/>
                                <span>Resend via Email/WhatsApp</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => { setGatewayTelemetryInvoice(inv); setActionMenuInvoiceId(null); }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-slate-900 flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Activity className="w-3.5 h-3.5 text-purple-400 shrink-0"/>
                                <span>Gateway Telemetry</span>
                              </button>

                              {inv.status !== 'PAID' && (
                                <>
                                  <div className="border-t border-slate-800 my-1" />
                                  <button
                                    type="button"
                                    onClick={() => handleMarkPaid(inv.id)}
                                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-2 cursor-pointer font-bold"
                                  >
                                    <Banknote className="w-3.5 h-3.5 shrink-0"/>
                                    <span>Mark Paid (Offline Bank)</span>
                                  </button>
                                </>
                              )}

                            </div>
                          </>
                        )}
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drill-Down B2B Tax Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
                  <Receipt className="w-4 h-4"/>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">B2B Tax Invoice — {selectedInvoice.id}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">SAC: 997331 (Cloud SaaS Hosting & ERP Services)</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>

            {/* B2B Parties Grid */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-900/60 border border-slate-800 rounded-2xl text-xs">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Service Provider</span>
                <span className="font-bold text-white block mt-0.5">Moliaan Technologies Pvt Ltd</span>
                <span className="text-[10px] text-slate-400 block font-mono">GSTIN: 27AABCM9102P1Z4</span>
                <span className="text-[10px] text-slate-500 block">Pune, Maharashtra, India</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Billed Client (Hotel)</span>
                <span className="font-bold text-white block mt-0.5">{selectedInvoice.hotelName}</span>
                <span className="text-[10px] text-slate-400 block font-mono">GSTIN: {selectedInvoice.hotelGstin}</span>
                <span className="text-[10px] text-slate-500 block">Property Code: {selectedInvoice.propertyId}</span>
              </div>
            </div>

            {/* Breakdown Calculations */}
            <div className="space-y-2 p-3.5 bg-slate-900/40 border border-slate-800 rounded-2xl text-xs font-medium">
              <div className="flex justify-between py-1 border-b border-slate-800 text-slate-400">
                <span>Description:</span>
                <span className="font-bold text-slate-200">Moliaan ERP SaaS Platform License ({selectedInvoice.plan} - {selectedInvoice.billingCycle})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800 text-slate-400">
                <span>Taxable Base Value:</span>
                <span className="font-mono text-slate-200">₹ {selectedInvoice.baseAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800 text-slate-400">
                <span>CGST (9%):</span>
                <span className="font-mono text-slate-300">₹ {(selectedInvoice.gstAmount / 2).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800 text-slate-400">
                <span>SGST (9%):</span>
                <span className="font-mono text-slate-300">₹ {(selectedInvoice.gstAmount / 2).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-1.5 text-xs font-black text-white">
                <span>Total Invoice Value (Gross):</span>
                <span className="font-mono text-emerald-400 text-base">₹ {selectedInvoice.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Gateway Telemetry Strip */}
            <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400"/>
                <span className="text-slate-400">Payment Channel: <strong className="text-slate-200">{selectedInvoice.paymentMode}</strong></span>
              </div>
              <span className="font-mono text-slate-400 text-[11px]">{selectedInvoice.txnRef}</span>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDownloadInvoice(selectedInvoice)}
                className="flex-1 h-11 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/30 active:scale-95 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4"/>
                <span>Download Official Tax PDF</span>
              </button>

              <button
                type="button"
                onClick={() => handleResendInvoice(selectedInvoice)}
                className="h-11 px-4 bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs rounded-xl border border-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-emerald-400"/>
                <span>Resend</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="h-11 px-4 bg-slate-900 hover:bg-slate-800 text-slate-400 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Gateway Telemetry Modal */}
      {gatewayTelemetryInvoice && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Payment Gateway Telemetry</h3>
              </div>
              <button 
                type="button"
                onClick={() => setGatewayTelemetryInvoice(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Low-level payment gateway transaction traces for <strong className="text-white">{gatewayTelemetryInvoice.id}</strong>.
            </p>

            <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 text-xs font-mono space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Gateway Reference:</span>
                <span className="text-blue-400 font-bold">{gatewayTelemetryInvoice.gatewayId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID:</span>
                <span className="text-slate-200">{gatewayTelemetryInvoice.txnRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Instrument:</span>
                <span className="text-emerald-400 font-bold">{gatewayTelemetryInvoice.cardType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gateway Status:</span>
                <span className={gatewayTelemetryInvoice.status === 'PAID' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {gatewayTelemetryInvoice.status}
                </span>
              </div>
              {gatewayTelemetryInvoice.failureCode && (
                <div className="p-2 bg-rose-950/40 border border-rose-900/60 rounded-xl text-rose-300 text-[11px] mt-2">
                  <span className="font-bold block">Gateway Error Code:</span>
                  <span>{gatewayTelemetryInvoice.failureCode}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              {gatewayTelemetryInvoice.status !== 'PAID' && (
                <button
                  type="button"
                  onClick={() => {
                    handleMarkPaid(gatewayTelemetryInvoice.id);
                    setGatewayTelemetryInvoice(null);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Mark Paid Manually
                </button>
              )}
              <button
                type="button"
                onClick={() => setGatewayTelemetryInvoice(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
