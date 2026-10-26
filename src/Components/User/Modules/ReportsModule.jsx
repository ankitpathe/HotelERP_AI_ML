import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  BarChart3,
  BedDouble,
  Utensils,
  ShoppingCart,
  Receipt,
  Users,
  UserCheck,
  Wrench,
  FileText,
  CreditCard,
  PieChart,
  Layers,
  Download,
  Printer,
  Eye,
  Calendar,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Clock,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  FileSpreadsheet,
  FileDown,
  X,
  Plus,
  Play,
  Share2,
  DollarSign,
  ArrowUpRight,
  Filter,
  Check,
  Building,
  Coins
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 12 REPORT CATEGORIES DEFINITIONS (MATCHING REFERENCE SPECIFICATION)
 * ========================================================================= */
const REPORT_CATEGORIES = [
  {
    id: 'sales',
    title: 'Sales Reports',
    subtitle: 'Revenue, bookings, invoices and sales analysis >',
    icon: BarChart3,
    color: 'blue',
    iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
    hoverBorder: 'hover:border-blue-500',
    kpi: '₹ 1,28,450 Today',
    tags: ['Daily Sales', 'Monthly Revenue', 'RevPAR Analysis'],
  },
  {
    id: 'room',
    title: 'Room Reports',
    subtitle: 'Room occupancy, booking and room wise reports >',
    icon: BedDouble,
    color: 'emerald',
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    hoverBorder: 'hover:border-emerald-500',
    kpi: '88% Occupancy',
    tags: ['Occupancy Trend', 'Room Rack Log', 'ADR Performance'],
  },
  {
    id: 'restaurant',
    title: 'Restaurant Reports',
    subtitle: 'Food & beverage sales, KOT and menu reports >',
    icon: Utensils,
    color: 'purple',
    iconBg: 'bg-purple-50 text-purple-600 border-purple-200',
    hoverBorder: 'hover:border-purple-500',
    kpi: '142 KOTs Cleared',
    tags: ['F&B Revenue', 'Item-wise Sales', 'Table Turnover'],
  },
  {
    id: 'inventory',
    title: 'Inventory Reports',
    subtitle: 'Stock, purchase and inventory movement >',
    icon: ShoppingCart,
    color: 'amber',
    iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
    hoverBorder: 'hover:border-amber-500',
    kpi: '₹ 3,45,000 Asset',
    tags: ['Low Stock Audit', 'Purchase Register', 'Stock Valuation'],
  },
  {
    id: 'expense',
    title: 'Expense Reports',
    subtitle: 'All expense and category wise reports >',
    icon: Receipt,
    color: 'rose',
    iconBg: 'bg-rose-50 text-rose-600 border-rose-200',
    hoverBorder: 'hover:border-rose-500',
    kpi: '₹ 68,450 Outflow',
    tags: ['Petty Cash Ledger', 'Departmental Spend', 'Vendor Payables'],
  },
  {
    id: 'guest',
    title: 'Guest Reports',
    subtitle: 'Guest details, stay history and guest analysis >',
    icon: Users,
    color: 'blue',
    iconBg: 'bg-sky-50 text-sky-600 border-sky-200',
    hoverBorder: 'hover:border-sky-500',
    kpi: '34 Check-ins',
    tags: ['Guest Demographics', 'Corporate Folios', 'Repeat Guest Ratio'],
  },
  {
    id: 'staff',
    title: 'Staff Reports',
    subtitle: 'Staff attendance, performance and activity reports >',
    icon: UserCheck,
    color: 'teal',
    iconBg: 'bg-teal-50 text-teal-600 border-teal-200',
    hoverBorder: 'hover:border-teal-500',
    kpi: '28 Present',
    tags: ['Shift Log', 'Housekeeping Speed', 'Front Desk Terminal Log'],
  },
  {
    id: 'maintenance',
    title: 'Maintenance Reports',
    subtitle: 'Maintenance requests, service and asset reports >',
    icon: Wrench,
    color: 'rose',
    iconBg: 'bg-red-50 text-red-600 border-red-200',
    hoverBorder: 'hover:border-red-500',
    kpi: '2 Pending',
    tags: ['Equipment AMC', 'Work Order Resolution', 'Cost of Repairs'],
  },
  {
    id: 'tax',
    title: 'Tax Reports',
    subtitle: 'GST, tax summary and compliance reports >',
    icon: FileText,
    color: 'amber',
    iconBg: 'bg-orange-50 text-orange-600 border-orange-200',
    hoverBorder: 'hover:border-orange-500',
    kpi: '₹ 19,420 GST',
    tags: ['GSTR-1 Summary', 'GSTR-3B Tax Offset', 'HSN/SAC Breakdown'],
  },
  {
    id: 'payment',
    title: 'Payment Reports',
    subtitle: 'Payment collection and mode wise reports >',
    icon: CreditCard,
    color: 'indigo',
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    hoverBorder: 'hover:border-indigo-500',
    kpi: 'UPI 48% • Cash 32%',
    tags: ['Cash Drawer Settlement', 'EDC Card Batch', 'Refund Registry'],
  },
  {
    id: 'business',
    title: 'Business Reports',
    subtitle: 'Profit & loss, revenue analysis and business summary >',
    icon: PieChart,
    color: 'cyan',
    iconBg: 'bg-cyan-50 text-cyan-600 border-cyan-200',
    hoverBorder: 'hover:border-cyan-500',
    kpi: '46.7% Net Margin',
    tags: ['P&L Statement', 'EBITDA Summary', 'Year-on-Year Growth'],
  },
  {
    id: 'custom',
    title: 'Custom Reports',
    subtitle: 'Create custom reports with filters >',
    icon: Layers,
    color: 'slate',
    iconBg: 'bg-slate-100 text-slate-700 border-slate-300',
    hoverBorder: 'hover:border-slate-500',
    kpi: 'Multi-Filter Engine',
    tags: ['Custom Date Range', 'Export CSV / PDF', 'Formula Metrics'],
  },
];

/* =========================================================================
 * 5 DEFAULT RECENT REPORTS DATASET
 * ========================================================================= */
const INITIAL_RECENT_REPORTS = [
  {
    id: 1,
    name: 'Daily Sales & Revenue Report',
    dateRange: '18 Sep 2026',
    generatedOn: '18 Sep 2026 04:30 PM',
    generatedBy: 'Rahul Sharma',
    type: 'sales',
    format: 'PDF',
    size: '245 KB',
    status: 'Ready',
    records: 48,
    totalAmount: '₹ 1,28,450',
  },
  {
    id: 2,
    name: 'Operating Expense & Petty Cash Report',
    dateRange: '01 Sep - 18 Sep 2026',
    generatedOn: '18 Sep 2026 02:15 PM',
    generatedBy: 'Rohan Gupta',
    type: 'expense',
    format: 'CSV',
    size: '180 KB',
    status: 'Ready',
    records: 20,
    totalAmount: '₹ 68,450',
  },
  {
    id: 3,
    name: 'Room Occupancy, RevPAR & ADR Audit',
    dateRange: '10 Sep - 17 Sep 2026',
    generatedOn: '18 Sep 2026 10:00 AM',
    generatedBy: 'Anil Verma (GM)',
    type: 'room',
    format: 'PDF',
    size: '520 KB',
    status: 'Ready',
    records: 124,
    totalAmount: '₹ 82,300',
  },
  {
    id: 4,
    name: 'Restaurant F&B Sales & KOT Breakdown',
    dateRange: '17 Sep 2026',
    generatedOn: '17 Sep 2026 11:45 PM',
    generatedBy: 'Chef Sanjeev Roy',
    type: 'restaurant',
    format: 'PDF',
    size: '310 KB',
    status: 'Ready',
    records: 142,
    totalAmount: '₹ 46,150',
  },
  {
    id: 5,
    name: 'GST Tax Summary & HSN Statement (GSTR-1)',
    dateRange: '01 Aug - 31 Aug 2026',
    generatedOn: '15 Sep 2026 06:20 PM',
    generatedBy: 'Rohan Gupta',
    type: 'tax',
    format: 'CSV',
    size: '410 KB',
    status: 'Ready',
    records: 310,
    totalAmount: '₹ 38,450',
  },
];

/* =========================================================================
 * DROPDOWN OPTIONS (STRICT ZERO NATIVE SELECTS)
 * ========================================================================= */
const DATE_RANGE_OPTIONS = [
  { value: '18 Sep 2026 - 18 Sep 2026', label: 'Today (18 Sep 2026)' },
  { value: '17 Sep 2026 - 17 Sep 2026', label: 'Yesterday (17 Sep 2026)' },
  { value: '12 Sep 2026 - 18 Sep 2026', label: 'Last 7 Days (12-18 Sep)' },
  { value: '01 Sep 2026 - 30 Sep 2026', label: 'This Month (Sep 2026)' },
  { value: '01 Aug 2026 - 31 Aug 2026', label: 'Last Month (Aug 2026)' },
  { value: 'CUSTOM', label: 'Custom Range...' },
];

const TREND_PERIOD_OPTIONS = [
  { value: 'LAST_7_DAYS', label: 'Last 7 Days' },
  { value: 'THIS_MONTH', label: 'This Month' },
  { value: 'LAST_30_DAYS', label: 'Last 30 Days' },
  { value: 'LAST_QUARTER', label: 'Last Quarter' },
];

const REPORT_FORMAT_OPTIONS = [
  { value: 'PDF', label: 'Formal PDF Report (.pdf)' },
  { value: 'EXCEL', label: 'Excel Spreadsheet (.xlsx)' },
  { value: 'CSV', label: 'CSV Comma Delimited (.csv)' },
];

/**
 * Enterprise-Grade Reports & Analytics Module
 * Mapped to route /reports
 */
export default function ReportsModule() {
  const { hotelInfo } = useHotelContext();

  /* -------------------------------------------------------------------------
   * STATE CONTROLLERS & NAVIGATION
   * ------------------------------------------------------------------------- */
  const [selectedDateRange, setSelectedDateRange] = useState('18 Sep 2026 - 18 Sep 2026');
  const [trendPeriod, setTrendPeriod] = useState('LAST_7_DAYS');
  const [selectedCategoryIdx, setSelectedCategoryIdx] = useState(0); // 0 to 11
  const [recentReports, setRecentReports] = useState(INITIAL_RECENT_REPORTS);
  const [activeModal, setActiveModal] = useState(null); // 'VIEW_REPORT' | 'NIGHT_AUDIT' | 'CUSTOM_BUILDER' | null
  const [activeReportData, setActiveReportData] = useState(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /* -------------------------------------------------------------------------
   * DUAL-LINE REVENUE TREND SVG DATASET (7 DAYS: 12 SEP - 18 SEP)
   * ------------------------------------------------------------------------- */
  const revenueTrendData = [
    { date: '12 Sep', room: 32000, restaurant: 18500, total: 50500 },
    { date: '13 Sep', room: 36500, restaurant: 22000, total: 58500 },
    { date: '14 Sep', room: 28000, restaurant: 16500, total: 44500 },
    { date: '15 Sep', room: 41000, restaurant: 24000, total: 65000 },
    { date: '16 Sep', room: 38000, restaurant: 21500, total: 59500 },
    { date: '17 Sep', room: 44500, restaurant: 26000, total: 70500 },
    { date: '18 Sep', room: 48200, restaurant: 29800, total: 78000 },
  ];

  /* -------------------------------------------------------------------------
   * ISOLATED IFRAME PRINT SERVICE
   * ------------------------------------------------------------------------- */
  const printReportDocument = (report) => {
    if (!report) return;

    const existingFrame = document.getElementById('moliaan-print-frame');
    if (existingFrame) existingFrame.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'moliaan-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${report.name || 'Hotel Operations Report'}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 15mm;
            }
            * {
              box-sizing: border-box;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 0;
              color: #0f172a;
              background: #ffffff;
              font-size: 11px;
              line-height: 1.5;
            }
            .report-box {
              width: 100%;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #0f172a;
              padding-bottom: 12px;
              margin-bottom: 16px;
            }
            .hotel-title {
              font-size: 20px;
              font-weight: 800;
              color: #1e3a8a;
              margin: 0 0 4px 0;
              text-transform: uppercase;
            }
            .hotel-meta {
              font-size: 10px;
              color: #64748b;
              margin: 2px 0;
            }
            .report-title-banner {
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              border-radius: 6px;
              padding: 10px 14px;
              margin-bottom: 16px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .metric-grid {
              display: flex;
              gap: 10px;
              margin-bottom: 16px;
            }
            .metric-card {
              flex: 1;
              border: 1px solid #e2e8f0;
              border-radius: 6px;
              padding: 8px 12px;
              background: #f8fafc;
              text-align: center;
            }
            .metric-label {
              font-size: 9px;
              text-transform: uppercase;
              font-weight: 700;
              color: #64748b;
            }
            .metric-value {
              font-size: 16px;
              font-weight: 800;
              color: #0f172a;
              margin-top: 2px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            th {
              background: #f1f5f9;
              border: 1px solid #cbd5e1;
              padding: 6px 8px;
              text-align: left;
              font-size: 10px;
              text-transform: uppercase;
              color: #334155;
            }
            td {
              padding: 6px 8px;
              border: 1px solid #e2e8f0;
              font-size: 10px;
            }
            .footer {
              margin-top: 40px;
              border-top: 1px solid #cbd5e1;
              padding-top: 10px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              font-size: 9px;
              color: #64748b;
            }
            .sig-box {
              width: 160px;
              border-top: 1px solid #475569;
              text-align: center;
              padding-top: 4px;
              font-size: 10px;
              color: #334155;
            }
          </style>
        </head>
        <body>
          <div class="report-box">
            <div class="header">
              <div>
                <h1 class="hotel-title">${hotelInfo?.name ? hotelInfo.name.toUpperCase() : 'ABC GRAND HOTEL'}</h1>
                <p class="hotel-meta">${hotelInfo?.address || 'Civil Lines, Station Road'}, ${hotelInfo?.city || 'Chhindwara, MP - 480001'}</p>
                <p class="hotel-meta">GSTIN: 23AAAAA0000A1Z5 | Phone: +91 7162 245000</p>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 14px; font-weight: 800; color: #1e3a8a;">AUDIT REPORT</div>
                <p class="hotel-meta">Generated: ${report.generatedOn || new Date().toLocaleString()}</p>
                <p class="hotel-meta">Terminal: Front Desk #1</p>
              </div>
            </div>

            <div class="report-title-banner">
              <div>
                <div style="font-size: 14px; font-weight: 800; color: #0f172a;">${report.name}</div>
                <div style="font-size: 10px; color: #64748b;">Reporting Period: <strong>${report.dateRange || selectedDateRange}</strong></div>
              </div>
              <div style="text-align: right;">
                <span style="font-size: 12px; font-weight: 800; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 4px;">
                  STATUS: VERIFIED
                </span>
              </div>
            </div>

            <div class="metric-grid">
              <div class="metric-card">
                <div class="metric-label">Total Volume / Turnover</div>
                <div class="metric-value">${report.totalAmount || '₹ 1,28,450'}</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Processed Records</div>
                <div class="metric-value">${report.records || 48} Items</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Audited By</div>
                <div class="metric-value" style="font-size: 13px; margin-top: 4px;">${report.generatedBy || 'Rahul Sharma'}</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th style="width: 30px;">#</th>
                  <th>Revenue Head / Particulars</th>
                  <th style="width: 120px;">Category</th>
                  <th style="width: 100px; text-align: center;">Transactions</th>
                  <th style="width: 120px; text-align: right;">Gross Outturn (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td><strong>Room Rack & Suite Stays (Front Desk)</strong></td>
                  <td>Accommodation</td>
                  <td style="text-align: center;">28</td>
                  <td style="text-align: right; font-weight: 700;">₹ 82,300.00</td>
                </tr>
                <tr>
                  <td>2</td>
                  <td><strong>Restaurant & Banquet Dining (Spice Court)</strong></td>
                  <td>Food & Beverage</td>
                  <td style="text-align: center;">142</td>
                  <td style="text-align: right; font-weight: 700;">₹ 46,150.00</td>
                </tr>
                <tr>
                  <td>3</td>
                  <td><strong>Laundry & Guest Valet Pressing Service</strong></td>
                  <td>Guest Services</td>
                  <td style="text-align: center;">18</td>
                  <td style="text-align: right; font-weight: 700;">₹ 4,800.00</td>
                </tr>
                <tr>
                  <td>4</td>
                  <td><strong>Mini-Bar & In-Room Dining Express</strong></td>
                  <td>F&B Outflow</td>
                  <td style="text-align: center;">12</td>
                  <td style="text-align: right; font-weight: 700;">₹ 3,250.00</td>
                </tr>
                <tr style="background: #f8fafc; font-weight: 800;">
                  <td colspan="4" style="text-align: right;">TOTAL CONSOLIDATED REPORT VALUE:</td>
                  <td style="text-align: right; color: #1e3a8a; font-size: 12px;">${report.totalAmount || '₹ 1,28,450.00'}</td>
                </tr>
              </tbody>
            </table>

            <div class="footer">
              <div>
                <span>Certified official document generated from Moliaan Hotel ERP</span><br/>
                <span>Document Hash: SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
              </div>
              <div class="sig-box">
                Authorized Signatory / GM
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
    }, 250);
  };

  /* -------------------------------------------------------------------------
   * CSV EXPORT UTILITY
   * ------------------------------------------------------------------------- */
  const handleExportRecentReportsCSV = () => {
    const headers = ['#', 'Report Name', 'Date Range', 'Generated On', 'Generated By', 'Records', 'Total Amount', 'Status'];
    const rows = recentReports.map((r) => [
      r.id,
      `"${r.name}"`,
      `"${r.dateRange}"`,
      `"${r.generatedOn}"`,
      `"${r.generatedBy}"`,
      r.records,
      `"${r.totalAmount}"`,
      `"${r.status}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hotel_reports_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Recent reports audit log exported to CSV successfully!');
  };

  /* -------------------------------------------------------------------------
   * MODAL ACTION HANDLERS
   * ------------------------------------------------------------------------- */
  const handleOpenCategoryReport = (cat) => {
    setActiveReportData({
      id: Date.now(),
      name: `${cat.title} - Operational Audit`,
      dateRange: selectedDateRange,
      generatedOn: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      generatedBy: 'Rahul Sharma (Front Desk)',
      type: cat.id,
      format: 'PDF',
      records: 36,
      totalAmount: cat.kpi,
      tags: cat.tags,
    });
    setActiveModal('VIEW_REPORT');
  };

  const handleOpenNightAudit = () => {
    setActiveReportData({
      id: Date.now(),
      name: 'Comprehensive Night Audit Reconciliation & Day Closing',
      dateRange: '18 Sep 2026',
      generatedOn: new Date().toLocaleString('en-GB'),
      generatedBy: 'System Auto-Audit',
      type: 'sales',
      records: 184,
      totalAmount: '₹ 1,74,600',
    });
    setActiveModal('NIGHT_AUDIT');
  };

  /* -------------------------------------------------------------------------
   * 2D SPATIAL ARROW KEYBOARD ENGINE (12 CARDS GRID: 3 ROWS x 4 COLS)
   * ------------------------------------------------------------------------- */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape to close active modal
      if (e.key === 'Escape') {
        if (activeModal) {
          e.preventDefault();
          setActiveModal(null);
          return;
        }
      }

      // Hotkey F9 or Ctrl + P: Print active report or summary
      if (e.key === 'F9' || (e.ctrlKey && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        printReportDocument(activeReportData || recentReports[0]);
        return;
      }

      // Hotkey F8: Quick Export CSV
      if (e.key === 'F8') {
        e.preventDefault();
        handleExportRecentReportsCSV();
        return;
      }

      // Alt + N: Quick trigger Night Audit
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        handleOpenNightAudit();
        return;
      }

      // Spatial navigation in 12-Card Grid when no modal is open
      if (!activeModal) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setSelectedCategoryIdx((prev) => (prev < REPORT_CATEGORIES.length - 1 ? prev + 1 : 0));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setSelectedCategoryIdx((prev) => (prev > 0 ? prev - 1 : REPORT_CATEGORIES.length - 1));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedCategoryIdx((prev) => (prev + 4 < REPORT_CATEGORIES.length ? prev + 4 : prev % 4));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedCategoryIdx((prev) => (prev - 4 >= 0 ? prev - 4 : (REPORT_CATEGORIES.length - 4) + (prev % 4)));
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpenCategoryReport(REPORT_CATEGORIES[selectedCategoryIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, selectedCategoryIdx, activeReportData, recentReports, selectedDateRange]);

  /* =========================================================================
   * RENDER WORKSPACE (LOCKED TO h-[calc(100vh-4rem)] WITH ZERO PAGE SCROLL)
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-2.5 text-slate-800">
      {/* Toast Notification Feedback */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * 1. HEADER & DATE RANGE RIBBON (Height: 46px)
       * --------------------------------------------------------------------- */}
      <div className="h-11 px-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center justify-between shrink-0">
        {/* Left: Branding & Subtitle */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 leading-none">
                Reports & Analytics
              </h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 leading-none">
                Hotel Intelligence
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              Generate and view detailed reports for hotel and restaurant operations
            </p>
          </div>
        </div>

        {/* Right: Date Range Dropdown with MoliaanSelect (STRICT ZERO NATIVE SELECTS) */}
        <div className="flex items-center gap-2">
          <div className="w-56 shrink-0">
            <MoliaanSelect
              value={selectedDateRange}
              onChange={(val) => {
                setSelectedDateRange(val);
                showToast(`Reporting window updated to: ${val}`);
              }}
              options={DATE_RANGE_OPTIONS}
              icon={Calendar}
              size="sm"
            />
          </div>

          <button
            type="button"
            onClick={() => printReportDocument(recentReports[0])}
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            title="Print Summary Report (F9)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print (F9)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenNightAudit}
            className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            title="Generate Night Audit (Alt + N)"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Night Audit (Alt+N)</span>
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
       * 2. TOP 4 PERFORMANCE KPI CARDS (Height: ~68px)
       * --------------------------------------------------------------------- */}
      <div className="grid grid-cols-4 gap-2.5 mb-2 shrink-0">
        {/* Card 1: Total Revenue */}
        <div className="p-2.5 bg-emerald-50/60 border border-emerald-200 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
              Total Revenue
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-base font-extrabold text-emerald-950 font-mono">
                ₹ 1,28,450
              </span>
              <span className="text-[10px] font-bold text-emerald-700 flex items-center">
                <TrendingUp className="w-2.5 h-2.5" /> ↑ 12%
              </span>
            </div>
            <span className="text-[10px] text-emerald-700/80">vs previous period</span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Total Expenses */}
        <div className="p-2.5 bg-rose-50/60 border border-rose-200 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
              Total Expenses
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-base font-extrabold text-rose-950 font-mono">
                ₹ 68,450
              </span>
              <span className="text-[10px] font-bold text-rose-700 flex items-center">
                <TrendingDown className="w-2.5 h-2.5" /> ↑ 8%
              </span>
            </div>
            <span className="text-[10px] text-rose-700/80">vs previous period</span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </div>
        </div>

        {/* Card 3: Room Revenue */}
        <div className="p-2.5 bg-amber-50/60 border border-amber-200 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
              Room Revenue
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-base font-extrabold text-amber-950 font-mono">
                ₹ 82,300
              </span>
              <span className="text-[10px] font-bold text-amber-700 flex items-center">
                <TrendingUp className="w-2.5 h-2.5" /> ↑ 14%
              </span>
            </div>
            <span className="text-[10px] text-amber-700/80">vs previous period</span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <BedDouble className="w-4 h-4" />
          </div>
        </div>

        {/* Card 4: Restaurant Revenue */}
        <div className="p-2.5 bg-purple-50/60 border border-purple-200 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">
              Restaurant Revenue
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-base font-extrabold text-purple-950 font-mono">
                ₹ 46,150
              </span>
              <span className="text-[10px] font-bold text-purple-700 flex items-center">
                <TrendingUp className="w-2.5 h-2.5" /> ↑ 10%
              </span>
            </div>
            <span className="text-[10px] text-purple-700/80">vs previous period</span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Utensils className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
       * 3. REPORT CATEGORIES GRID (3 ROWS x 4 COLS = 12 CARDS)
       * --------------------------------------------------------------------- */}
      <div className="mb-2 shrink-0">
        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold text-slate-900 leading-none">
              Report Categories
            </h2>
            <span className="text-[10px] text-slate-500">
              Select a report type to view detailed information (Use Arrow keys + Enter)
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Card {selectedCategoryIdx + 1} of 12
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {REPORT_CATEGORIES.map((cat, idx) => {
            const isFocused = idx === selectedCategoryIdx;
            const IconComponent = cat.icon;

            return (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategoryIdx(idx);
                  handleOpenCategoryReport(cat);
                }}
                className={`bg-white p-2.5 rounded-xl border shadow-2xs transition-all flex items-start gap-2.5 cursor-pointer text-left ${cat.hoverBorder} ${
                  isFocused
                    ? 'ring-2 ring-blue-600 border-blue-600 bg-blue-50/20'
                    : 'border-slate-200/90 hover:shadow-xs'
                }`}
                title={`Press Enter to view ${cat.title}`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${cat.iconBg}`}
                >
                  <IconComponent className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 truncate">
                      {cat.title}
                    </h3>
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                  </div>
                  <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------------------------------
       * 4. BOTTOM MID-SECTION (~77% LEFT DECK | ~23% RIGHT SIDEBAR)
       * --------------------------------------------------------------------- */}
      <div className="flex-1 flex gap-2.5 min-h-0 overflow-hidden">
        {/* LEFT DECK (~77% width): Revenue Trend Chart + Recent Reports Table */}
        <div className="flex-1 flex gap-2.5 min-h-0 overflow-hidden">
          {/* Column A: Revenue Trend SVG Chart (~42% width) */}
          <div className="w-[42%] bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900">Revenue Trend</h3>
              </div>
              <div className="w-32 shrink-0">
                <MoliaanSelect
                  value={trendPeriod}
                  onChange={(v) => {
                    setTrendPeriod(v);
                    showToast(`Trend adjusted: ${v}`);
                  }}
                  options={TREND_PERIOD_OPTIONS}
                  size="sm"
                />
              </div>
            </div>

            {/* Smooth Multi-Series SVG Line Chart */}
            <div className="flex-1 flex items-center justify-center py-1 min-h-0">
              <svg viewBox="0 0 350 120" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="roomGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="restaurantGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Y-Axis Grid Lines & Labels */}
                {[
                  { val: '50K', y: 15 },
                  { val: '40K', y: 33 },
                  { val: '30K', y: 51 },
                  { val: '20K', y: 69 },
                  { val: '10K', y: 87 },
                  { val: '0', y: 105 },
                ].map((grid, i) => (
                  <g key={i}>
                    <line
                      x1="30"
                      y1={grid.y}
                      x2="340"
                      y2={grid.y}
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <text
                      x="24"
                      y={grid.y + 3}
                      textAnchor="end"
                      fontSize="8"
                      fill="#94a3b8"
                      fontFamily="monospace"
                    >
                      {grid.val}
                    </text>
                  </g>
                ))}

                {/* Area Gradient Under Blue Line (Room Revenue) */}
                <path
                  d="M 35 47.4 L 86.7 39.3 L 138.3 54.6 L 190.0 31.2 L 241.7 36.6 L 293.3 24.9 L 340 18.2 L 340 105 L 35 105 Z"
                  fill="url(#roomGradient)"
                />

                {/* Area Gradient Under Green Line (Restaurant Revenue) */}
                <path
                  d="M 35 71.7 L 86.7 65.4 L 138.3 75.3 L 190.0 61.8 L 241.7 66.3 L 293.3 58.2 L 340 51.4 L 340 105 L 35 105 Z"
                  fill="url(#restaurantGradient)"
                />

                {/* Blue Line: Room Revenue */}
                <path
                  d="M 35 47.4 L 86.7 39.3 L 138.3 54.6 L 190.0 31.2 L 241.7 36.6 L 293.3 24.9 L 340 18.2"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Green Line: Restaurant Revenue */}
                <path
                  d="M 35 71.7 L 86.7 65.4 L 138.3 75.3 L 190.0 61.8 L 241.7 66.3 L 293.3 58.2 L 340 51.4"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Dot Indicators */}
                {[
                  { cx: 35, cy: 47.4 },
                  { cx: 86.7, cy: 39.3 },
                  { cx: 138.3, cy: 54.6 },
                  { cx: 190.0, cy: 31.2 },
                  { cx: 241.7, cy: 36.6 },
                  { cx: 293.3, cy: 24.9 },
                  { cx: 340, cy: 18.2 },
                ].map((pt, i) => (
                  <circle
                    key={`b-${i}`}
                    cx={pt.cx}
                    cy={pt.cy}
                    r="3"
                    fill="#ffffff"
                    stroke="#2563eb"
                    strokeWidth="2"
                  />
                ))}

                {[
                  { cx: 35, cy: 71.7 },
                  { cx: 86.7, cy: 65.4 },
                  { cx: 138.3, cy: 75.3 },
                  { cx: 190.0, cy: 61.8 },
                  { cx: 241.7, cy: 66.3 },
                  { cx: 293.3, cy: 58.2 },
                  { cx: 340, cy: 51.4 },
                ].map((pt, i) => (
                  <circle
                    key={`g-${i}`}
                    cx={pt.cx}
                    cy={pt.cy}
                    r="3"
                    fill="#ffffff"
                    stroke="#10b981"
                    strokeWidth="2"
                  />
                ))}

                {/* X-Axis Labels */}
                {revenueTrendData.map((d, i) => (
                  <text
                    key={i}
                    x={35 + i * 50.8}
                    y="116"
                    textAnchor="middle"
                    fontSize="7.5"
                    fill="#64748b"
                    fontWeight="600"
                  >
                    {d.date}
                  </text>
                ))}
              </svg>
            </div>

            {/* Legend Strip */}
            <div className="flex items-center justify-center gap-4 pt-1.5 border-t border-slate-100 text-[10px] text-slate-600 shrink-0">
              <span className="flex items-center gap-1 font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                Room Revenue (₹ 48.2K peak)
              </span>
              <span className="flex items-center gap-1 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Restaurant Revenue (₹ 29.8K peak)
              </span>
            </div>
          </div>

          {/* Column B: Recent Reports Table (~58% width) */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-700" />
                <h3 className="text-xs font-bold text-slate-900">Recent Reports</h3>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-bold">
                  {recentReports.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportRecentReportsCSV}
                  className="text-blue-600 hover:text-blue-700 text-[11px] font-semibold cursor-pointer"
                >
                  Export All (F8)
                </button>
              </div>
            </div>

            {/* High Density Table Container */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-1.5 px-2 w-7">#</th>
                    <th className="py-1.5 px-2">Report Name</th>
                    <th className="py-1.5 px-2 w-28">Date Range</th>
                    <th className="py-1.5 px-2 w-32">Generated On</th>
                    <th className="py-1.5 px-2 w-24">By</th>
                    <th className="py-1.5 px-2 w-14 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {recentReports.map((r, index) => (
                    <tr
                      key={r.id}
                      onClick={() => handleOpenCategoryReport({ id: r.type, title: r.name, kpi: r.totalAmount, tags: ['Audited', r.format] })}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors text-[11px]"
                    >
                      <td className="py-1.5 px-2 font-mono text-slate-400 font-bold">
                        {index + 1}
                      </td>
                      <td className="py-1.5 px-2 font-bold text-slate-900 truncate max-w-[150px]">
                        {r.name}
                      </td>
                      <td className="py-1.5 px-2 text-slate-600 font-medium">
                        {r.dateRange}
                      </td>
                      <td className="py-1.5 px-2 text-slate-500 text-[10px]">
                        {r.generatedOn}
                      </td>
                      <td className="py-1.5 px-2 text-slate-700 font-medium truncate">
                        {r.generatedBy}
                      </td>
                      <td
                        className="py-1.5 px-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => printReportDocument(r)}
                            className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                            title="Print / View PDF (F9)"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Status Hint */}
            <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 shrink-0">
              <span>Automatic night audits stored in hotel cloud registry</span>
              <span className="font-mono text-emerald-600 font-bold">● Storage 99.4% Free</span>
            </div>
          </div>
        </div>

        {/* RIGHT OPERATIONS SIDEBAR (~23% width) */}
        <div className="w-64 flex flex-col gap-2 shrink-0 overflow-y-auto">
          {/* Card 1: Quick Actions */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Quick Actions
            </h3>
            <div className="space-y-1.5 text-xs">
              <button
                type="button"
                onClick={handleOpenNightAudit}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-between gap-1 shadow-xs transition-all cursor-pointer"
                title="Generate Night Audit (Alt + N)"
              >
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Night Audit</span>
                </div>
                <span className="text-[10px] bg-blue-500/60 px-1 py-0.2 rounded font-mono">Alt+N</span>
              </button>

              <button
                type="button"
                onClick={() => printReportDocument(recentReports[0])}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-between gap-1 transition-all cursor-pointer shadow-2xs"
                title="Daily Flash Summary (Alt + D)"
              >
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>Daily Flash Report</span>
                </div>
                <span className="text-[9px] text-slate-400 font-mono">Alt+D</span>
              </button>

              <button
                type="button"
                onClick={handleExportRecentReportsCSV}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-2.5 rounded-lg flex items-center justify-between gap-1 transition-all cursor-pointer shadow-2xs"
                title="Export Ledger to CSV"
              >
                <div className="flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Export Financial CSV</span>
                </div>
                <span className="text-[9px] text-slate-400 font-mono">F8</span>
              </button>
            </div>
          </div>

          {/* Card 2: Scheduled Automation */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs text-xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Automated Schedule</span>
              <span className="text-[10px] text-emerald-600 font-bold">Active</span>
            </h3>

            <div className="space-y-1.5">
              <div className="p-1.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                  <span>Night Audit Job</span>
                  <span className="text-blue-600 font-mono text-[10px]">02:00 AM</span>
                </div>
                <span className="text-[10px] text-slate-500 block">
                  Reconciles folio ledger & rolls system business date
                </span>
              </div>

              <div className="p-1.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                  <span>GM Flash Digest</span>
                  <span className="text-emerald-600 font-mono text-[10px]">08:00 AM</span>
                </div>
                <span className="text-[10px] text-slate-500 block">
                  Email PDF summary to anil.verma@hotel.com
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Terminal Audit Stamp */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs text-xs flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Audit Status
              </h3>
              <div className="space-y-1 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>Last Audit:</span>
                  <strong className="text-slate-800">17 Sep, 02:00 AM</strong>
                </div>
                <div className="flex justify-between">
                  <span>Ledger Integrity:</span>
                  <strong className="text-emerald-700">100% Balanced</strong>
                </div>
                <div className="flex justify-between">
                  <span>Station:</span>
                  <strong className="text-slate-800">Front Desk #1</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[10px] text-slate-400">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>Next Audit in ~14h 26m</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
       * 5. BOTTOM KEYBOARD SHORTCUTS HINTS STRIP (Height: 28px)
       * --------------------------------------------------------------------- */}
      <div className="h-7 px-3 bg-white rounded-lg border border-slate-200/90 shadow-2xs mt-2 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700">Keyboard Controls:</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Arrow Keys</span> Move Category
          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Enter</span> Open Report
          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Alt + N</span> Night Audit
          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">F8</span> Export CSV
          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">F9</span> Print
          <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-700">Esc</span> Close
        </div>
        <div className="text-slate-400 font-mono">
          Moliaan Hotel ERP v2.4 • Reporting Engine
        </div>
      </div>

      {/* =====================================================================
       * MODAL: REPORT GENERATOR & VIEWER - PORTALED
       * ===================================================================== */}
      {activeModal && activeReportData &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      {activeReportData.name}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Period: {activeReportData.dateRange} • Generated by {activeReportData.generatedBy}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printReportDocument(activeReportData)}
                    className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    title="Print Document (F9)"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Report (F9)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto space-y-4">
                {/* 3 Metric Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">
                      Total Revenue Inflow
                    </span>
                    <span className="text-lg font-extrabold text-emerald-950 font-mono">
                      {activeReportData.totalAmount || '₹ 1,28,450'}
                    </span>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-center">
                    <span className="text-[10px] text-blue-700 uppercase font-bold block">
                      Audited Transactions
                    </span>
                    <span className="text-lg font-extrabold text-blue-950 font-mono">
                      {activeReportData.records || 48} Vouchers
                    </span>
                  </div>
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-center">
                    <span className="text-[10px] text-purple-700 uppercase font-bold block">
                      Accounting Classification
                    </span>
                    <span className="text-lg font-extrabold text-purple-950 font-mono">
                      100% Reconciled
                    </span>
                  </div>
                </div>

                {/* Report Table Preview */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Transaction Head</th>
                        <th className="py-2.5 px-3">Department</th>
                        <th className="py-2.5 px-3 text-center">Volume</th>
                        <th className="py-2.5 px-3 text-right">Settled Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">Room Accommodation (Deluxe & Suites)</td>
                        <td className="py-2.5 px-3">Front Desk</td>
                        <td className="py-2.5 px-3 text-center font-bold">28 Rooms</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">₹ 82,300.00</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">Restaurant Dining & Banquet Buffet</td>
                        <td className="py-2.5 px-3">Kitchen & F&B</td>
                        <td className="py-2.5 px-3 text-center font-bold">142 KOTs</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">₹ 46,150.00</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">Laundry & Valet Pressing Charge</td>
                        <td className="py-2.5 px-3">Housekeeping</td>
                        <td className="py-2.5 px-3 text-center font-bold">18 Orders</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">₹ 4,800.00</td>
                      </tr>
                      <tr className="bg-slate-50 font-bold">
                        <td colSpan="3" className="py-2.5 px-3 text-right uppercase text-[11px] text-slate-700">
                          Total Reconciled Amount:
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-sm text-blue-700">
                          {activeReportData.totalAmount || '₹ 1,28,450.00'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex justify-between items-center">
                  <span>Shift Supervisor: <strong className="text-slate-800">Rahul Sharma</strong></span>
                  <span>Terminal: <strong className="text-slate-800">Front Desk Station #1</strong></span>
                  <span className="text-emerald-700 font-bold">Status: Audit Closed & Verified</span>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-500">
                  Press <strong className="text-slate-800">F9</strong> to print • <strong className="text-slate-800">Esc</strong> to dismiss
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleExportRecentReportsCSV();
                      setActiveModal(null);
                    }}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-all cursor-pointer"
                  >
                    Close (Esc)
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
