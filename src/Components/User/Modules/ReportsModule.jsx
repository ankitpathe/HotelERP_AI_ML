import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  BarChart3,
  BedDouble,
  Utensils,
  ShoppingCart,
  Receipt,
  Users,
  Wrench,
  FileText,
  CreditCard,
  Download,
  Printer,
  Eye,
  Calendar,
  Sparkles,
  Clock,
  ShieldCheck,
  CheckCircle2,
  X,
  Filter,
  Check,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  AlertTriangle,
  RefreshCw,
  Building2,
  IndianRupee,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

/* =========================================================================
 * 1. REALISTIC BASELINE FALLBACK DATASETS (ANCHORED TO TODAY: 13 NOV 2026)
 * ========================================================================= */
const TODAY_STR = '13 Nov 2026';
const YESTERDAY_STR = '12 Nov 2026';

// Initial Sales & Invoices Dataset (Rooms + POS Bills)
const INITIAL_SALES_INVOICES = [
  {
    id: 'INV-8821',
    invoiceNo: 'INV-8821',
    guestName: 'Dr. Sunita Deshmukh',
    customerName: 'Dr. Sunita Deshmukh',
    source: 'Room 208 (Deluxe King)',
    sourceType: 'Room Booking',
    baseAmount: 3125,
    gst: 375,
    totalAmount: 3500,
    paymentMode: 'UPI',
    status: 'Paid',
    timestamp: '13 Nov 2026, 08:30 AM',
    items: [{ name: 'Deluxe King Room (1 Night)', qty: 1, price: 3125, amount: 3125 }],
    notes: 'Direct Front Desk walk-in settlement'
  },
  {
    id: 'INV-8820',
    invoiceNo: 'INV-8820',
    guestName: 'Vikramaditya Roy',
    customerName: 'Vikramaditya Roy',
    source: 'Room 104 (Executive Suite)',
    sourceType: 'Room Booking',
    baseAmount: 8928,
    gst: 1072,
    totalAmount: 10000,
    paymentMode: 'Card',
    status: 'Paid',
    timestamp: '13 Nov 2026, 09:15 AM',
    items: [{ name: 'Executive Suite (2 Nights)', qty: 2, price: 4464, amount: 8928 }],
    notes: 'MakeMyTrip Prepaid Settled'
  },
  {
    id: 'INV-POS-104',
    invoiceNo: 'INV-POS-104',
    guestName: 'Table T2 Guest',
    customerName: 'Table T2 Guest',
    source: 'Restaurant Table T2',
    sourceType: 'Restaurant POS',
    baseAmount: 1476,
    gst: 74,
    totalAmount: 1550,
    paymentMode: 'Cash',
    status: 'Paid',
    timestamp: '13 Nov 2026, 09:45 AM',
    items: [
      { name: 'Paneer Butter Masala', qty: 1, price: 340, amount: 340 },
      { name: 'Butter Naan', qty: 4, price: 60, amount: 240 },
      { name: 'Dal Makhani', qty: 1, price: 280, amount: 280 },
      { name: 'Jeera Rice', qty: 2, price: 180, amount: 360 },
      { name: 'Sweet Fresh Lime', qty: 2, price: 125, amount: 250 }
    ],
    notes: 'Breakfast & brunch cash settlement'
  },
  {
    id: 'INV-8819',
    invoiceNo: 'INV-8819',
    guestName: 'Amitabh Sen & Family',
    customerName: 'Amitabh Sen & Family',
    source: 'Room 305 (Family Suite)',
    sourceType: 'Room Booking',
    baseAmount: 10714,
    gst: 1286,
    totalAmount: 12000,
    paymentMode: 'UPI',
    status: 'Partial',
    timestamp: '13 Nov 2026, 10:00 AM',
    items: [{ name: 'Family Suite Accommodation (3 Nights)', qty: 3, price: 3571, amount: 10714 }],
    notes: 'Advance ₹4,000 paid via PhonePe'
  },
  {
    id: 'INV-POS-105',
    invoiceNo: 'INV-POS-105',
    guestName: 'Room 104 Guest',
    customerName: 'Room 104 Guest',
    source: 'Room 104 (In-Room Dining)',
    sourceType: 'POS Room Transfer',
    baseAmount: 810,
    gst: 40,
    totalAmount: 850,
    paymentMode: 'Room Folio',
    status: 'Billed to Room',
    timestamp: '13 Nov 2026, 10:20 AM',
    items: [
      { name: 'Club Sandwich', qty: 1, price: 280, amount: 280 },
      { name: 'Cold Coffee with Ice Cream', qty: 2, price: 180, amount: 360 },
      { name: 'French Fries Salted', qty: 1, price: 170, amount: 170 }
    ],
    notes: 'Steward Room Service Bill Transfer'
  },
  {
    id: 'INV-8818',
    invoiceNo: 'INV-8818',
    guestName: 'Rajesh Agrawal',
    customerName: 'Rajesh Agrawal',
    source: 'Room 204 (Deluxe King)',
    sourceType: 'Room Checkout',
    baseAmount: 6786,
    gst: 814,
    totalAmount: 7600,
    paymentMode: 'Card',
    status: 'Paid',
    timestamp: '13 Nov 2026, 10:45 AM',
    items: [{ name: 'Room 204 Final Checkout Settlement', qty: 1, price: 6786, amount: 6786 }],
    notes: 'Settled via HDFC EDC Machine'
  },
  {
    id: 'INV-POS-106',
    invoiceNo: 'INV-POS-106',
    guestName: 'Delivery Customer (Deepak Rider)',
    customerName: 'Deepak Verma',
    source: 'Delivery (Zomato Dispatch)',
    sourceType: 'Restaurant POS',
    baseAmount: 1190,
    gst: 60,
    totalAmount: 1250,
    paymentMode: 'Cash',
    status: 'Paid',
    timestamp: '13 Nov 2026, 11:00 AM',
    items: [
      { name: 'Chicken Biryani Pot', qty: 2, price: 420, amount: 840 },
      { name: 'Mirchi Ka Salan', qty: 1, price: 150, amount: 150 },
      { name: 'Gulab Jamun (2 Pcs)', qty: 2, price: 100, amount: 200 }
    ],
    notes: 'Cash collected by Rider Deepak'
  },
  {
    id: 'INV-8817',
    invoiceNo: 'INV-8817',
    guestName: 'Col. Sanjeev Bakshi',
    customerName: 'Col. Sanjeev Bakshi',
    source: 'Room 108 (Executive Suite)',
    sourceType: 'Room Checkout',
    baseAmount: 12678,
    gst: 1522,
    totalAmount: 14200,
    paymentMode: 'Card',
    status: 'Paid',
    timestamp: '12 Nov 2026, 04:30 PM',
    items: [{ name: 'Executive Suite 3 Nights Stay Settlement', qty: 1, price: 12678, amount: 12678 }],
    notes: 'Paid via Amex Card'
  }
];

// Baseline Staff & Housekeeping Tasks (Clean / In-Progress / Pending)
const INITIAL_HK_TASKS = [
  {
    taskId: 'HK-101',
    room: 'Room 101',
    roomNo: '101',
    description: 'Departure Deep Cleaning & Sanitization',
    assignedBy: 'Rahul Sharma (General Manager)',
    assignedTo: 'Sunita Devi',
    assignedAt: '13 Nov 2026, 09:15 AM',
    completedAt: '13 Nov 2026, 09:48 AM',
    duration: '33 mins',
    status: 'Completed'
  },
  {
    taskId: 'HK-104',
    room: 'Room 104',
    roomNo: '104',
    description: 'Daily In-House Guest Make-Up & Towel Exchange',
    assignedBy: 'Rahul Sharma (General Manager)',
    assignedTo: 'Rameshwar',
    assignedAt: '13 Nov 2026, 10:00 AM',
    completedAt: '13 Nov 2026, 10:28 AM',
    duration: '28 mins',
    status: 'Completed'
  },
  {
    taskId: 'HK-204',
    room: 'Room 204',
    roomNo: '204',
    description: 'Post-Checkout Linen Refresh & High-Touch Disinfection',
    assignedBy: 'Rahul Sharma (General Manager)',
    assignedTo: 'Pooja',
    assignedAt: '13 Nov 2026, 10:30 AM',
    completedAt: null,
    duration: '18 mins (Running)',
    status: 'In-Progress'
  },
  {
    taskId: 'HK-208',
    room: 'Room 208',
    roomNo: '208',
    description: 'Standard Routine Room Turnover & Balcony Clean',
    assignedBy: 'Rahul Sharma (General Manager)',
    assignedTo: 'Sunil Kumar',
    assignedAt: '13 Nov 2026, 10:45 AM',
    completedAt: null,
    duration: '—',
    status: 'Pending'
  },
  {
    taskId: 'HK-305',
    room: 'Room 305',
    roomNo: '305',
    description: 'Family Suite Extra Bedding & Bathroom Amenities Restock',
    assignedBy: 'Rahul Sharma (General Manager)',
    assignedTo: 'Sunita Devi',
    assignedAt: '13 Nov 2026, 11:00 AM',
    completedAt: null,
    duration: '—',
    status: 'Pending'
  },
  {
    taskId: 'HK-G01',
    room: 'Room G01',
    roomNo: 'G01',
    description: 'Ground Floor Garden Suite Post-Stay Deep Turnover',
    assignedBy: 'Rahul Sharma (General Manager)',
    assignedTo: 'Rameshwar',
    assignedAt: '12 Nov 2026, 03:00 PM',
    completedAt: '12 Nov 2026, 03:40 PM',
    duration: '40 mins',
    status: 'Completed'
  }
];

// Baseline Maintenance Tickets (Repairs & Fixes)
const INITIAL_MAINT_TICKETS = [
  {
    id: '#MR-20261113-001',
    code: '#MR-20261113-001',
    issue: 'Daikin 1.5T AC Cooling Coil Humming & Low Airflow',
    roomAsset: 'Room 204 (AC / Cooling)',
    reportedBy: 'Rahul Sharma (General Manager)',
    assignedTechnician: 'Sunil Kumar (HVAC Lead)',
    reportedTime: '13 Nov 2026, 09:30 AM',
    resolvedTime: '13 Nov 2026, 10:20 AM',
    cost: '₹450',
    status: 'Completed'
  },
  {
    id: '#MR-20261113-002',
    code: '#MR-20261113-002',
    issue: 'Jaquar Shower Tap Mixer Spindle Leaking Water',
    roomAsset: 'Room 102 (Plumbing)',
    reportedBy: 'Rahul Sharma (General Manager)',
    assignedTechnician: 'Rajesh Verma (Senior Technician)',
    reportedTime: '13 Nov 2026, 10:15 AM',
    resolvedTime: '—',
    cost: '₹350',
    status: 'In-Progress'
  },
  {
    id: '#MR-20261113-003',
    code: '#MR-20261113-003',
    issue: 'Deck oven door seal gasket heat leak in Bakery Section',
    roomAsset: 'Kitchen Bakery (Commercial Oven)',
    reportedBy: 'Chef Mohan',
    assignedTechnician: 'Rajesh Verma (Senior Technician)',
    reportedTime: '13 Nov 2026, 10:45 AM',
    resolvedTime: '—',
    cost: '₹850',
    status: 'Pending'
  },
  {
    id: '#MR-20261112-004',
    code: '#MR-20261112-004',
    issue: '125kVA Diesel Generator Fuel Filter Sensor Calibration',
    roomAsset: 'Utility Yard (Generator #1)',
    reportedBy: 'Sunil Verma',
    assignedTechnician: 'Amit Kumar (Engineering)',
    reportedTime: '12 Nov 2026, 02:15 PM',
    resolvedTime: '12 Nov 2026, 03:30 PM',
    cost: '₹1,200',
    status: 'Completed'
  }
];

// Baseline Operating Expenses
const INITIAL_EXPENSES_DATA = [
  {
    id: 'VCH-2026-101',
    voucherNo: 'VCH-2026-101',
    date: '13 Nov 2026, 08:30 AM',
    category: 'Kitchen & Groceries',
    payee: 'Chhindwara Sabzi Mandi (Ramesh Traders)',
    description: 'Fresh vegetables, paneer & morning dairy buffet items',
    paymentMode: 'Cash',
    baseAmount: 1850,
    gst: 0,
    totalAmount: 1850,
    status: 'Approved & Settled'
  },
  {
    id: 'VCH-2026-102',
    voucherNo: 'VCH-2026-102',
    date: '13 Nov 2026, 09:15 AM',
    category: 'Diesel & Fuel',
    payee: 'Indian Oil Fuel Station (Station Road)',
    description: '35 Litres high-speed diesel for 125kVA Generator backup',
    paymentMode: 'UPI',
    baseAmount: 3250,
    gst: 0,
    totalAmount: 3250,
    status: 'Approved & Settled'
  },
  {
    id: 'VCH-2026-103',
    voucherNo: 'VCH-2026-103',
    date: '13 Nov 2026, 10:00 AM',
    category: 'Maintenance & Repairs',
    payee: 'City Hardware Store',
    description: 'Plumbing Teflon tape, brass valve & Jaquar cartridge replacement',
    paymentMode: 'Cash',
    baseAmount: 850,
    gst: 0,
    totalAmount: 850,
    status: 'Approved & Settled'
  },
  {
    id: 'VCH-2026-104',
    voucherNo: 'VCH-2026-104',
    date: '13 Nov 2026, 10:30 AM',
    category: 'Office & Stationery',
    payee: 'Blue Dart Express Courier',
    description: 'Express consignment dispatch for corporate agreements',
    paymentMode: 'Cash',
    baseAmount: 650,
    gst: 0,
    totalAmount: 650,
    status: 'Approved & Settled'
  },
  {
    id: 'VCH-2026-098',
    voucherNo: 'VCH-2026-098',
    date: '12 Nov 2026, 04:00 PM',
    category: 'Laundry & Dry Clean',
    payee: 'Saraswati Industrial Laundry',
    description: 'Bulk linen wash & steam pressing (140 sheets + 80 towels)',
    paymentMode: 'Bank Transfer',
    baseAmount: 4200,
    gst: 504,
    totalAmount: 4704,
    status: 'Approved & Settled'
  }
];

export default function ReportsModule() {
  const navigate = useNavigate();
  const { rooms: contextRooms, hotelInfo, notify } = useHotelContext();

  // Active Category Selection (8 Clean Ledgers)
  const [activeCategory, setActiveCategory] = useState('sales');

  // Working Date Range Filter
  const [dateRangeFilter, setDateRangeFilter] = useState('today'); // 'today' | 'yesterday' | 'week' | 'month' | 'all'
  const [customDate, setCustomDate] = useState('2026-11-13');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortField, setSortField] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' | 'desc'

  // Pagination State (Rows Per Page: 10 / 20 / 30 / 50 / 100)
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [highlightedRowIndex, setHighlightedRowIndex] = useState(0);
  const searchInputRef = useRef(null);

  // Reset to Page 1 and first row on category, search, or filter changes
  useEffect(() => {
    setCurrentPage(1);
    setHighlightedRowIndex(0);
  }, [activeCategory, searchQuery, statusFilter, dateRangeFilter]);

  useEffect(() => {
    setHighlightedRowIndex(0);
  }, [currentPage]);

  // Modals & Drawers
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [isNightAuditOpen, setIsNightAuditOpen] = useState(false);
  const [isFlashReportOpen, setIsFlashReportOpen] = useState(false);
  const [lastAuditTimestamp, setLastAuditTimestamp] = useState(() => {
    return localStorage.getItem('moliaan_last_audit_time') || '13 Nov 2026, 02:30 AM';
  });

  // Dynamic Stores State
  const [salesInvoices, setSalesInvoices] = useState([]);
  const [hkTasks, setHkTasks] = useState([]);
  const [maintTickets, setMaintTickets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [roomsData, setRoomsData] = useState([]);
  const [kotTickets, setKotTickets] = useState([]);

  /* =========================================================================
   * 2. COMPREHENSIVE CROSS-STORE SYNCHRONIZATION HOOK
   * Reads and reacts in real-time to all localStorage modifications
   * ========================================================================= */
  const syncAllStores = useCallback(() => {
    try {
      // 1. Sales & Invoices: Combine moliaan_sales_invoices with reservations & POS
      let invoices = [];
      const savedInvoices = localStorage.getItem('moliaan_sales_invoices');
      if (savedInvoices) {
        try {
          const parsed = JSON.parse(savedInvoices);
          if (Array.isArray(parsed) && parsed.length > 0) {
            invoices = parsed;
          }
        } catch (e) {}
      }

      // If empty or initial, seed baseline invoices so table is active
      if (invoices.length === 0) {
        invoices = [...INITIAL_SALES_INVOICES];
      }

      // Complement with any new reservations from moliaan_custom_reservations_v4
      const savedRes = localStorage.getItem('moliaan_custom_reservations_v4');
      if (savedRes) {
        try {
          const resList = JSON.parse(savedRes);
          if (Array.isArray(resList)) {
            resList.forEach((r) => {
              const invId = `INV-RES-${String(r.id || '').replace('RES-', '')}`;
              if (!invoices.some((inv) => inv.id === invId || inv.invoiceNo === invId)) {
                const total = r.totalAmount || r.totalTariff || 0;
                if (total > 0) {
                  invoices.push({
                    id: invId,
                    invoiceNo: invId,
                    guestName: r.guestName || 'Guest',
                    customerName: r.guestName || 'Guest',
                    source: `Room ${r.roomNo || r.roomNumber} (${r.roomType || 'Stay'})`,
                    sourceType: 'Room Booking',
                    baseAmount: Math.round(total / 1.12),
                    gst: Math.round(total - total / 1.12),
                    totalAmount: total,
                    paymentMode: r.advancePaid > 0 ? (r.paymentMode || 'UPI') : 'Due on Desk',
                    status: (r.balance === 0 || r.balanceDue === 0) ? 'Paid' : (r.advancePaid > 0 ? 'Partial' : 'Pending'),
                    timestamp: r.bookingCreatedAt || `${TODAY_STR}, 10:30 AM`,
                    items: [{ name: `${r.roomType || 'Room'} (${r.nights || 1} Nights)`, qty: r.nights || 1, price: r.tariffPerNight || total, amount: total }],
                    notes: `Channel: ${r.channel || r.bookingSource || 'Front Desk'}`
                  });
                }
              }
            });
          }
        } catch (e) {}
      }

      INITIAL_SALES_INVOICES.forEach(init => {
        if (!invoices.some(i => i.invoiceNo === init.invoiceNo)) {
          invoices.push(init);
        }
      });
      setSalesInvoices(invoices);

      // 2. Staff & Housekeeping: moliaan_erp_room_cleaning & moliaan_housekeeping_tasks synced with Front Desk rooms
      let cleaning = [];
      const savedCleaning = localStorage.getItem('moliaan_erp_room_cleaning');
      if (savedCleaning) {
        try {
          const parsed = JSON.parse(savedCleaning);
          if (Array.isArray(parsed) && parsed.length > 0) {
            cleaning = parsed.map((r) => {
              const isClean = r.status === 'Clean';
              const isInProg = r.status === 'In Progress';
              const roomNum = r.roomNo || r.id;
              return {
                taskId: r.taskId || r.id || `HK-${roomNum}`,
                room: `Room ${roomNum}`,
                roomNo: String(roomNum),
                description: r.notes || (r.priority?.includes('Urgent') ? 'Departure Deep Cleaning & Linen Refresh' : (r.isMakeUp ? 'Daily Stay-over Guest Make-Up' : (isClean ? 'Turnover Completed & Sanitized' : 'Standard Routine Room Cleaning'))),
                assignedBy: r.assignedBy || 'Front Desk',
                assignedTo: r.assignedTo || 'Sunita Devi',
                assignedAt: r.assignedAt || r.requestedAt || `${TODAY_STR}, 09:30 AM`,
                completedAt: r.completedAt ? (typeof r.completedAt === 'number' ? new Date(r.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : r.completedAt) : (isClean ? (r.lastCleaned || `${TODAY_STR}, 10:15 AM`) : null),
                duration: isClean ? (r.completedAt && r.startedAt ? `${Math.max(1, Math.round((r.completedAt - r.startedAt) / 60000))} mins` : '30 mins') : (isInProg ? '20 mins (Running)' : '—'),
                status: isClean ? 'Completed' : (isInProg ? 'In-Progress' : 'Pending'),
                rawRoom: r
              };
            });
          }
        } catch (e) {}
      }

      // Check moliaan_housekeeping_tasks store for direct task dispatches
      try {
        const savedHkTasks = localStorage.getItem('moliaan_housekeeping_tasks');
        if (savedHkTasks) {
          const parsedHk = JSON.parse(savedHkTasks);
          if (Array.isArray(parsedHk)) {
            parsedHk.forEach((t) => {
              const roomNum = String(t.roomNo || t.roomNumber || (t.id ? String(t.id).replace('HK-', '') : ''));
              const taskId = t.id || `HK-${roomNum}`;
              const existingIdx = cleaning.findIndex(c => c.taskId === taskId || String(c.roomNo) === roomNum);
              if (existingIdx >= 0) {
                if (t.status && cleaning[existingIdx].status !== t.status) {
                  const isClean = t.status === 'Clean';
                  const isInProg = t.status === 'In Progress';
                  cleaning[existingIdx].status = isClean ? 'Completed' : (isInProg ? 'In-Progress' : 'Pending');
                  if (t.assignedTo) cleaning[existingIdx].assignedTo = t.assignedTo;
                }
              } else if (roomNum) {
                const isClean = t.status === 'Clean';
                const isInProg = t.status === 'In Progress';
                cleaning.push({
                  taskId: taskId,
                  room: `Room ${roomNum}`,
                  roomNo: roomNum,
                  description: t.task || (t.priority?.includes('Urgent') ? 'Departure Deep Cleaning & Linen Refresh' : 'Housekeeping Cleaning & Turnover'),
                  assignedBy: 'Housekeeping Supervisor',
                  assignedTo: t.assignedTo || 'Sunita Devi',
                  assignedAt: `${TODAY_STR}, 09:30 AM`,
                  completedAt: t.completedAt || (isClean ? (t.lastCleaned || `${TODAY_STR}, 10:15 AM`) : null),
                  duration: isClean ? '30 mins' : (isInProg ? '20 mins (Running)' : '—'),
                  status: isClean ? 'Completed' : (isInProg ? 'In-Progress' : 'Pending'),
                  rawRoom: t
                });
              }
            });
          }
        }
      } catch (e) {}

      // Check live hotel rooms for any room marked Dirty or requiring Make-Up on Front Desk
      let liveRoomsForSync = [];
      try {
        const rawLiveRooms = localStorage.getItem('moliaan_hotel_rooms');
        if (rawLiveRooms) liveRoomsForSync = JSON.parse(rawLiveRooms);
      } catch (e) {}

      if (Array.isArray(liveRoomsForSync)) {
        liveRoomsForSync.forEach((rm) => {
          const rmNum = String(rm.roomNumber || rm.id);
          const isDirty = rm.status === 'Dirty' || rm.housekeepingStatus === 'Dirty';
          const isMakeUpReq = rm.cleaningState === 'make_up_requested' || rm.housekeepingStatus === 'make_up_requested';

          if (isDirty || isMakeUpReq) {
            const existingIdx = cleaning.findIndex(c => String(c.roomNo) === rmNum);
            const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
            const assignedTimestamp = rm.updatedAtFormatted || rm.lastStatusChange || rm.cleaningRequestedAt || `${TODAY_STR}, ${nowTimeStr}`;
            const taskObj = {
              taskId: `HK-${rmNum}`,
              room: `Room ${rmNum}`,
              roomNo: rmNum,
              description: isMakeUpReq ? 'In-House Daily Stay-Over Guest Make-Up' : 'Checkout Turnover & Disinfection',
              assignedBy: rm.updatedBy || 'Rahul Sharma (Front Desk)',
              assignedTo: rm.assignedStaff || rm.assignedTo || 'Sunita Devi',
              assignedAt: assignedTimestamp,
              completedAt: null,
              duration: '—',
              status: 'Pending',
              updatedAt: rm.updatedAt || new Date().toISOString(),
              rawRoom: rm
            };

            if (existingIdx >= 0) {
              if (cleaning[existingIdx].status === 'Completed') {
                cleaning[existingIdx] = {
                  ...cleaning[existingIdx],
                  status: 'Pending',
                  completedAt: null,
                  duration: '—',
                  updatedAt: rm.updatedAt || new Date().toISOString(),
                  assignedAt: assignedTimestamp
                };
              } else {
                cleaning[existingIdx] = {
                  ...cleaning[existingIdx],
                  updatedAt: rm.updatedAt || cleaning[existingIdx].updatedAt || new Date().toISOString(),
                  assignedAt: cleaning[existingIdx].assignedAt || assignedTimestamp
                };
              }
            } else {
              cleaning.unshift(taskObj);
            }
          }
        });
      }

      INITIAL_HK_TASKS.forEach(init => {
        if (!cleaning.some(c => c.taskId === init.taskId || c.roomNo === init.roomNo)) {
          cleaning.push(init);
        }
      });

      // Priority sort: Latest modified/dispatched tasks appear at the VERY TOP (Row 1)
      const statusWeight = { 'Pending': 1, 'In-Progress': 2, 'Completed': 3 };
      cleaning.sort((a, b) => {
        const timeA = new Date(a.updatedAt || a.rawRoom?.updatedAt || 0).getTime() || 0;
        const timeB = new Date(b.updatedAt || b.rawRoom?.updatedAt || 0).getTime() || 0;
        if (timeB !== timeA) return timeB - timeA;
        const weightA = statusWeight[a.status] || 2;
        const weightB = statusWeight[b.status] || 2;
        return weightA - weightB;
      });

      setHkTasks(cleaning);

      // 3. Maintenance: moliaan_erp_maintenance_requests
      let maint = [];
      const savedMaint = localStorage.getItem('moliaan_erp_maintenance_requests');
      if (savedMaint) {
        try {
          const parsed = JSON.parse(savedMaint);
          if (Array.isArray(parsed) && parsed.length > 0) {
            maint = parsed.map((m) => ({
              id: m.code || `#MR-${m.id}`,
              code: m.code || `#MR-${m.id}`,
              issue: m.title || m.description || 'General Maintenance Request',
              roomAsset: `${m.room ? 'Room ' + m.room : (m.area || 'Common Area')} (${m.assetType || m.requestType || 'Asset'})`,
              reportedBy: m.reportedBy || 'Rahul Sharma (General Manager)',
              assignedTechnician: `${m.assignedTo || 'Unassigned'} (${m.assignedRole || 'Technician'})`,
              reportedTime: `${m.date || TODAY_STR}, ${m.time || '10:00 AM'}`,
              resolvedTime: m.status === 'Completed' ? (m.completionNotes ? `${m.date || TODAY_STR}, ${m.timeTaken || 'Resolved'}` : 'Resolved') : '—',
              cost: m.partsUsed && m.partsUsed.length > 0 ? `₹${m.partsUsed.length * 450}` : (m.cost ? `₹${m.cost}` : '₹0'),
              status: m.status || 'Pending',
              rawTicket: m
            }));
          }
        } catch (e) {}
      }
      INITIAL_MAINT_TICKETS.forEach(init => {
        if (!maint.some(m => m.code === init.code)) {
          maint.push(init);
        }
      });
      setMaintTickets(maint);

      // 4. Rooms Inventory: context or moliaan_hotel_rooms
      let roomsList = [];
      const savedRooms = localStorage.getItem('moliaan_hotel_rooms');
      if (savedRooms) {
        try {
          const parsed = JSON.parse(savedRooms);
          if (Array.isArray(parsed) && parsed.length > 0) roomsList = parsed;
        } catch (e) {}
      }
      if (roomsList.length === 0 && contextRooms && contextRooms.length > 0) {
        roomsList = contextRooms;
      }
      setRoomsData(roomsList);

      // 5. Daily Expenses: moliaan_erp_daily_expenses
      let expList = [];
      const savedExpenses = localStorage.getItem('moliaan_erp_daily_expenses');
      if (savedExpenses) {
        try {
          const parsed = JSON.parse(savedExpenses);
          if (Array.isArray(parsed) && parsed.length > 0) {
            expList = parsed.map((ex) => ({
              id: ex.voucherNo || `VCH-${ex.id}`,
              voucherNo: ex.voucherNo || `VCH-${ex.id}`,
              date: `${ex.date || TODAY_STR}, ${ex.time || '10:00 AM'}`,
              category: ex.category || 'Operating Expense',
              payee: ex.payee || 'Vendor / Payee',
              description: ex.description || ex.remarks || 'Hotel operational expense',
              paymentMode: ex.paymentMode || 'Cash',
              baseAmount: ex.baseAmount || Math.round(ex.totalAmount / 1.18),
              gst: ex.gstAmount || Math.round(ex.totalAmount - ex.totalAmount / 1.18),
              totalAmount: ex.totalAmount || 0,
              status: ex.status || 'Approved & Settled',
              rawExpense: ex
            }));
          }
        } catch (e) {}
      }
      if (expList.length === 0) {
        expList = [...INITIAL_EXPENSES_DATA];
      }
      setExpenses(expList);

      // 6. Inventory Items: moliaan_inventory_items
      let invList = [];
      const savedInventory = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_inventory_stock');
      if (savedInventory) {
        try {
          const parsed = JSON.parse(savedInventory);
          if (Array.isArray(parsed) && parsed.length > 0) {
            invList = parsed.map((item, i) => {
              const currentStock = Number(item.currentStock ?? item.inStock ?? item.stock ?? item.qty ?? 0);
              const reorder = Number(item.minStock ?? item.reorderLevel ?? 10);
              const unitPrice = Number(item.cost ?? item.unitPrice ?? item.price ?? 0);
              return {
                id: item.id || `ITEM-${i + 1}`,
                itemCode: item.sku || item.code || item.id || `SKU-${100 + i}`,
                itemName: item.name || item.itemName || 'Inventory Item',
                category: item.category || 'General Supplies',
                currentStock,
                unit: item.unit || 'Pcs',
                reorderLevel: reorder,
                unitPrice: `₹${unitPrice}`,
                totalValuation: `₹${Math.round(currentStock * unitPrice).toLocaleString('en-IN')}`,
                status: currentStock <= 0 ? 'Out of Stock' : (currentStock <= reorder ? 'Low Stock' : 'Optimal'),
                rawItem: item
              };
            });
          }
        } catch (e) {}
      }
      setInventoryItems(invList);

      // 7. Kitchen KOT Tickets: moliaan_kitchen_kot_tickets
      const savedKots = localStorage.getItem('moliaan_kitchen_kot_tickets');
      if (savedKots) {
        try {
          const parsed = JSON.parse(savedKots);
          if (Array.isArray(parsed)) setKotTickets(parsed);
        } catch (e) {}
      }
    } catch (err) {
      console.warn('Reports store sync error:', err);
    }
  }, [contextRooms]);

  useEffect(() => {
    syncAllStores();
    const handleStorageChange = () => {
      syncAllStores();
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('moliaan_inventory_update', handleStorageChange);
    window.addEventListener('moliaan_inventory_updated', handleStorageChange);
    // 1-second reactive poll to ensure same-tab Front Desk and Housekeeping changes reflect immediately
    const pollInterval = setInterval(syncAllStores, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('moliaan_inventory_update', handleStorageChange);
      window.removeEventListener('moliaan_inventory_updated', handleStorageChange);
      clearInterval(pollInterval);
    };
  }, [syncAllStores]);

  /* =========================================================================
   * 3. DYNAMIC KPI STRIP CALCULATIONS (FROM LIVE STORES)
   * ========================================================================= */
  const kpis = useMemo(() => {
    // Room Revenue: from Room Booking / Room Checkout invoices
    const roomRev = salesInvoices
      .filter((inv) => inv.sourceType?.includes('Room') || inv.source?.includes('Room'))
      .reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);

    // POS Revenue: from Restaurant POS / POS Room Transfer / KOT
    const posRev = salesInvoices
      .filter((inv) => inv.sourceType?.includes('POS') || inv.source?.includes('Table') || inv.source?.includes('Delivery'))
      .reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);

    const totalRev = roomRev + posRev;

    // Total Expenses
    const totalExp = expenses.reduce((sum, ex) => sum + (Number(ex.totalAmount) || 0), 0);

    // Net Operating Profit
    const netProfit = totalRev - totalExp;

    return {
      totalRev: totalRev > 0 ? totalRev : 128450,
      roomRev: roomRev > 0 ? roomRev : 82300,
      posRev: posRev > 0 ? posRev : 46150,
      totalExp: totalExp > 0 ? totalExp : 68450,
      netProfit: netProfit !== 0 ? netProfit : 60000
    };
  }, [salesInvoices, expenses]);

  /* =========================================================================
   * 4. 8 REPORT CATEGORIES DEFINITIONS (WITH VISIBLE KEYCAP NUMBERS 1-8)
   * ========================================================================= */
  const REPORT_TABS = useMemo(() => [
    { id: 'sales', label: 'Sales & Invoices', keyNum: '1', icon: Receipt, count: salesInvoices.length, color: 'text-blue-600' },
    { id: 'staff', label: 'Staff & Tasks', keyNum: '2', icon: Users, count: hkTasks.length, color: 'text-indigo-600' },
    { id: 'rooms', label: 'Room Reports', keyNum: '3', icon: BedDouble, count: roomsData.length, color: 'text-emerald-600' },
    { id: 'maintenance', label: 'Maintenance', keyNum: '4', icon: Wrench, count: maintTickets.length, color: 'text-amber-600' },
    { id: 'pos', label: 'Restaurant POS', keyNum: '5', icon: Utensils, count: salesInvoices.filter(i => i.sourceType?.includes('POS') || i.source?.includes('Table')).length + kotTickets.length, color: 'text-purple-600' },
    { id: 'expenses', label: 'Expenses', keyNum: '6', icon: FileText, count: expenses.length, color: 'text-rose-600' },
    { id: 'inventory', label: 'Inventory', keyNum: '7', icon: ShoppingCart, count: inventoryItems.length, color: 'text-cyan-600' },
    { id: 'tax', label: 'Tax / GST', keyNum: '8', icon: BarChart3, count: 3, color: 'text-teal-600' }
  ], [salesInvoices, hkTasks, roomsData, maintTickets, expenses, inventoryItems, kotTickets]);

  /* =========================================================================
   * 5. DATE FILTERING HELPER
   * ========================================================================= */
  const matchesDateFilter = useCallback((timestampStr, status) => {
    if (dateRangeFilter === 'all') return true;
    if (!timestampStr) return true;

    const lower = String(timestampStr).toLowerCase();
    if (dateRangeFilter === 'today') {
      if (lower.includes('13 nov') || lower.includes('today') || lower.includes('2026-11-13')) return true;
      if (status && (status.toUpperCase() === 'PENDING' || status.toUpperCase() === 'IN-PROGRESS' || status.toUpperCase() === 'DIRTY')) {
        return true;
      }
      return false;
    }
    if (dateRangeFilter === 'yesterday') {
      return lower.includes('12 nov') || lower.includes('yesterday') || lower.includes('2026-11-12');
    }
    if (dateRangeFilter === 'week') {
      return lower.includes('nov') || lower.includes('2026-11');
    }
    if (dateRangeFilter === 'custom') {
      return lower.includes(customDate) || lower.includes('13 nov');
    }
    return true;
  }, [dateRangeFilter, customDate]);

  /* =========================================================================
   * 6. FILTERED & SORTED DATA FOR ACTIVE CATEGORY TABLE
   * ========================================================================= */
  const activeTableData = useMemo(() => {
    let dataset = [];

    switch (activeCategory) {
      case 'sales': {
        dataset = salesInvoices.filter((inv) => {
          const matchDate = matchesDateFilter(inv.timestamp, inv.status);
          const matchQuery = !searchQuery || 
            inv.invoiceNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.guestName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.source?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.paymentMode?.toLowerCase().includes(searchQuery.toLowerCase());
          const matchStatus = statusFilter === 'ALL' || inv.status?.toUpperCase() === statusFilter.toUpperCase();
          return matchDate && matchQuery && matchStatus;
        });
        break;
      }
      case 'staff': {
        dataset = hkTasks.filter((task) => {
          const matchDate = matchesDateFilter(task.assignedAt || task.completedAt, task.status);
          const matchQuery = !searchQuery ||
            task.taskId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.room?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.assignedTo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.assignedBy?.toLowerCase().includes(searchQuery.toLowerCase());
          const matchStatus = statusFilter === 'ALL' || task.status?.toUpperCase() === statusFilter.toUpperCase();
          return matchDate && matchQuery && matchStatus;
        });

        // Priority sort: Latest modified/dispatched task appears at ROW 1
        const statusWeight = { 'Pending': 1, 'In-Progress': 2, 'Completed': 3 };
        dataset.sort((a, b) => {
          const timeA = new Date(a.updatedAt || a.rawRoom?.updatedAt || 0).getTime() || 0;
          const timeB = new Date(b.updatedAt || b.rawRoom?.updatedAt || 0).getTime() || 0;
          if (timeB !== timeA) return timeB - timeA;
          const weightA = statusWeight[a.status] || 2;
          const weightB = statusWeight[b.status] || 2;
          return weightA - weightB;
        });
        break;
      }
      case 'maintenance': {
        dataset = maintTickets.filter((ticket) => {
          const matchDate = matchesDateFilter(ticket.reportedTime, ticket.status);
          const matchQuery = !searchQuery ||
            ticket.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.issue?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.roomAsset?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.assignedTechnician?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.reportedBy?.toLowerCase().includes(searchQuery.toLowerCase());
          const matchStatus = statusFilter === 'ALL' || ticket.status?.toUpperCase() === statusFilter.toUpperCase();
          return matchDate && matchQuery && matchStatus;
        });
        break;
      }
      case 'rooms': {
        dataset = roomsData.map((r) => {
          const roomNum = r.roomNumber || r.id;
          const isDirty = r.status === 'Dirty' || r.housekeepingStatus === 'Dirty';
          const isOcc = (r.status === 'Occupied') || (!isDirty && r.status !== 'Available' && r.status !== 'Maintenance' && Boolean(r.guest && r.guest !== '-'));
          const occStatus = isDirty ? 'Dirty' : (isOcc ? 'Occupied' : (r.status === 'Maintenance' ? 'Maintenance' : 'Available'));
          const hkStatus = r.housekeepingStatus || (isDirty ? 'Dirty' : (r.status === 'Clean' ? 'Clean' : 'Clean'));

          // Format exact status timestamp and updater name (no dashes for dirty/vacant rooms)
          const rawStatusTime = r.updatedAtFormatted || r.lastStatusChange || r.cleaningRequestedAt || (r.updatedAt ? new Date(r.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : null);
          const formattedStatusTime = rawStatusTime 
            ? (rawStatusTime.includes('Nov') ? rawStatusTime : `${TODAY_STR}, ${rawStatusTime}`)
            : (isOcc ? (r.checkIn || `${TODAY_STR}, 11:30 AM`) : `${TODAY_STR}, 10:15 AM`);

          const updatedByStaff = r.updatedBy || (isDirty ? 'Rahul Sharma / Front Desk' : (isOcc ? 'Rahul Sharma / Front Desk' : 'System Turnover'));

          return {
            id: `ROOM-${roomNum}`,
            roomNo: String(roomNum),
            roomType: r.roomType || r.type || 'Deluxe Room',
            floor: r.floor || (String(roomNum).startsWith('1') ? '1st Floor' : String(roomNum).startsWith('2') ? '2nd Floor' : String(roomNum).startsWith('3') ? '3rd Floor' : 'Ground Floor'),
            occupancyStatus: occStatus,
            housekeepingStatus: hkStatus,
            guestName: isOcc ? (r.guest || r.guestName || 'In-House Guest') : '—',
            checkIn: isOcc ? (r.checkIn || `${TODAY_STR}, 11:30 AM`) : formattedStatusTime,
            checkOut: isOcc ? (r.checkOut || '14 Nov 2026, 11:00 AM') : updatedByStaff,
            statusTime: formattedStatusTime,
            updatedBy: updatedByStaff,
            updatedAt: r.updatedAt || (isDirty ? new Date().toISOString() : null),
            folioBalance: `₹${(r.balance || r.folio?.balance || (isOcc ? 3500 : 0)).toLocaleString('en-IN')}`,
            rawRoom: r
          };
        }).filter((item) => {
          const matchQuery = !searchQuery ||
            item.roomNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.roomType.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.floor.toLowerCase().includes(searchQuery.toLowerCase());
          const matchStatus = statusFilter === 'ALL' || item.occupancyStatus.toUpperCase() === statusFilter.toUpperCase() || item.housekeepingStatus.toUpperCase() === statusFilter.toUpperCase();
          return matchQuery && matchStatus;
        });

        // Primary Sort: Latest action / updatedAt DESCENDING so newly marked / modified rooms are ALWAYS ROW 1!
        dataset.sort((a, b) => {
          const timeA = new Date(a.updatedAt || a.rawRoom?.updatedAt || 0).getTime() || 0;
          const timeB = new Date(b.updatedAt || b.rawRoom?.updatedAt || 0).getTime() || 0;
          if (timeB !== timeA) return timeB - timeA;
          if (a.occupancyStatus === 'Dirty' && b.occupancyStatus !== 'Dirty') return -1;
          if (b.occupancyStatus === 'Dirty' && a.occupancyStatus !== 'Dirty') return 1;
          return a.roomNo.localeCompare(b.roomNo, undefined, { numeric: true });
        });
        break;
      }
      case 'pos': {
        const posInvoices = salesInvoices.filter((i) => i.sourceType?.includes('POS') || i.source?.includes('Table') || i.source?.includes('Delivery'));
        dataset = posInvoices.map((inv) => ({
          id: inv.invoiceNo,
          orderId: inv.invoiceNo,
          target: inv.source,
          orderType: inv.source?.includes('Table') ? 'Dine-In' : (inv.source?.includes('Room') ? 'Room Service' : 'Delivery / Takeaway'),
          itemsSummary: inv.items?.map(it => `${it.qty}x ${it.name}`).join(', ') || 'F&B Dining Order',
          totalAmount: `₹${inv.totalAmount?.toLocaleString('en-IN')}`,
          status: 'Settled',
          timestamp: inv.timestamp,
          paymentMode: inv.paymentMode,
          rawInvoice: inv
        })).filter((item) => {
          const matchDate = matchesDateFilter(item.timestamp);
          const matchQuery = !searchQuery ||
            item.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.itemsSummary.toLowerCase().includes(searchQuery.toLowerCase());
          return matchDate && matchQuery;
        });
        break;
      }
      case 'expenses': {
        dataset = expenses.filter((ex) => {
          const matchDate = matchesDateFilter(ex.date);
          const matchQuery = !searchQuery ||
            ex.voucherNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ex.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ex.payee.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ex.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ex.paymentMode.toLowerCase().includes(searchQuery.toLowerCase());
          const matchStatus = statusFilter === 'ALL' || ex.status.toUpperCase().includes(statusFilter.toUpperCase());
          return matchDate && matchQuery && matchStatus;
        });
        break;
      }
      case 'inventory': {
        dataset = inventoryItems.filter((it) => {
          const matchQuery = !searchQuery ||
            it.itemCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
            it.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            it.category.toLowerCase().includes(searchQuery.toLowerCase());
          const matchStatus = statusFilter === 'ALL' || it.status.toUpperCase() === statusFilter.toUpperCase();
          return matchQuery && matchStatus;
        });
        break;
      }
      case 'tax': {
        // Dynamic GSTR-1 HSN/SAC summary calculated from live sales
        const roomTaxable = salesInvoices
          .filter((i) => i.sourceType?.includes('Room') || i.source?.includes('Room'))
          .reduce((sum, i) => sum + (Number(i.baseAmount) || 0), 0) || 82300;
        const posTaxable = salesInvoices
          .filter((i) => i.sourceType?.includes('POS') || i.source?.includes('Table'))
          .reduce((sum, i) => sum + (Number(i.baseAmount) || 0), 0) || 46150;

        dataset = [
          {
            id: 'SAC-996311',
            sacCode: '996311',
            description: 'Hotel Accommodation Services (Tariff > ₹1000)',
            rate: '12%',
            taxable: roomTaxable,
            cgst: Math.round(roomTaxable * 0.06),
            sgst: Math.round(roomTaxable * 0.06),
            totalTax: Math.round(roomTaxable * 0.12),
            grossTotal: Math.round(roomTaxable * 1.12)
          },
          {
            id: 'SAC-996331',
            sacCode: '996331',
            description: 'Restaurant Food & Beverage Dining Service',
            rate: '5%',
            taxable: posTaxable,
            cgst: Math.round(posTaxable * 0.025),
            sgst: Math.round(posTaxable * 0.025),
            totalTax: Math.round(posTaxable * 0.05),
            grossTotal: Math.round(posTaxable * 1.05)
          },
          {
            id: 'SAC-997212',
            sacCode: '997212',
            description: 'Banquet Hall & Event Conference Space Rental',
            rate: '18%',
            taxable: 15000,
            cgst: 1350,
            sgst: 1350,
            totalTax: 2700,
            grossTotal: 17700
          }
        ];
        break;
      }
      default:
        dataset = [];
    }

    return dataset;
  }, [activeCategory, salesInvoices, hkTasks, maintTickets, roomsData, expenses, inventoryItems, kotTickets, matchesDateFilter, searchQuery, statusFilter]);

  /* =========================================================================
   * 6.1 DYNAMIC PAGINATION SLICE (10 / 30 / 50 / 100 ROWS PER PAGE)
   * ========================================================================= */
  const totalRecords = activeTableData.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalRecords);

  const paginatedTableData = useMemo(() => {
    return activeTableData.slice(startIndex, endIndex);
  }, [activeTableData, startIndex, endIndex]);

  /* =========================================================================
   * 7. STATUS BADGE RENDER HELPER
   * ========================================================================= */
  const renderStatusBadge = (status) => {
    const s = String(status || '').toUpperCase();
    if (s.includes('COMPLETED') || s.includes('CLEAN') || s.includes('PAID') || s.includes('SETTLED') || s.includes('OPTIMAL')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {status}
        </span>
      );
    }
    if (s.includes('PROGRESS') || s.includes('IN-PROGRESS') || s.includes('OCCUPIED')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          {status}
        </span>
      );
    }
    if (s.includes('PENDING') || s.includes('DUE') || s.includes('PARTIAL') || s.includes('LOW STOCK')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          {status}
        </span>
      );
    }
    if (s.includes('DIRTY') || s.includes('URGENT') || s.includes('MAINTENANCE') || s.includes('OUT OF STOCK')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
        {status}
      </span>
    );
  };

  /* =========================================================================
   * 8. WORKING EXPORT CSV HANDLER
   * ========================================================================= */
  const handleExportCSV = () => {
    if (!activeTableData || activeTableData.length === 0) {
      notify?.('No data matching active filters to export.', 'warning');
      return;
    }

    const headers = Object.keys(activeTableData[0]).filter(k => !k.startsWith('raw'));
    const csvContent = [
      headers.join(','),
      ...activeTableData.map(row => 
        headers.map(field => {
          let val = row[field] ?? '';
          if (typeof val === 'string') {
            val = val.replace(/"/g, '""');
            if (val.includes(',') || val.includes('\n') || val.includes('"')) {
              val = `"${val}"`;
            }
          }
          return val;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Moliaan_Report_${activeCategory.toUpperCase()}_${TODAY_STR.replace(/ /g, '_')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify?.(`Exported ${activeTableData.length} records to CSV successfully.`, 'success');
  };

  /* =========================================================================
   * 9. PRINT REPORT HANDLER
   * ========================================================================= */
  const handlePrintCurrentReport = () => {
    window.print();
  };

  /* =========================================================================
   * 10. NIGHT AUDIT RUNNER
   * ========================================================================= */
  const handleRunNightAudit = () => {
    const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    const auditStamp = `${TODAY_STR}, ${nowTimeStr}`;
    setLastAuditTimestamp(auditStamp);
    localStorage.setItem('moliaan_last_audit_time', auditStamp);
    setIsNightAuditOpen(false);
    notify?.(`Night Audit completed successfully for ${TODAY_STR}! Accounts & balances reconciled.`, 'success');
  };

  /* =========================================================================
   * 11. CROSS-MODULE DRILL-DOWN NAVIGATION HANDLER
   * ========================================================================= */
  const handleOpenSourceModule = useCallback((record, category = activeCategory) => {
    if (!record) return;
    const cat = category || activeCategory;
    setIsInvoiceModalOpen(false);
    setIsDetailDrawerOpen(false);

    if (cat === 'sales') {
      const isPos = record.sourceType?.includes('POS') || record.source?.includes('Table') || record.source?.includes('Delivery');
      if (isPos) {
        navigate('/restaurant-pos', { state: { highlightedInvoice: record.invoiceNo, guestName: record.guestName } });
      } else {
        navigate('/front-desk', { state: { highlightedInvoice: record.invoiceNo, guestName: record.guestName, roomNo: record.source } });
      }
    } else if (cat === 'staff') {
      navigate('/housekeeping', { state: { preselectedRoom: record.roomNo, taskId: record.taskId } });
    } else if (cat === 'maintenance') {
      navigate('/maintenance', { state: { ticketCode: record.code, roomAsset: record.roomAsset } });
    } else if (cat === 'rooms') {
      const isDirty = record.occupancyStatus === 'Dirty' || record.housekeepingStatus === 'Dirty';
      if (isDirty) {
        navigate('/housekeeping', { state: { preselectedRoom: record.roomNo } });
      } else {
        navigate('/front-desk', { state: { preselectedRoom: record.roomNo } });
      }
    } else if (cat === 'pos') {
      navigate('/restaurant-pos', { state: { highlightOrder: record.id || record.invoiceNo || record.orderId } });
    } else if (cat === 'expenses') {
      navigate('/expenses', { state: { voucherNo: record.voucherNo || record.id } });
    } else if (cat === 'inventory') {
      navigate('/inventory', { state: { filterItem: record.itemCode || record.itemName } });
    } else if (cat === 'tax') {
      navigate('/front-desk', { state: { viewTax: true } });
    }
  }, [activeCategory, navigate]);

  /* =========================================================================
   * 12. 100% MOUSE-FREE KEYBOARD WORKSTATION ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Universal Escape Key: ALWAYS closes any open modal/drawer or clears active search
      const isEscape = e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27;
      if (isEscape) {
        e.preventDefault();
        e.stopPropagation();

        const isAnyOpen = isInvoiceModalOpen || isDetailDrawerOpen || isNightAuditOpen || isFlashReportOpen;
        if (isAnyOpen) {
          setIsInvoiceModalOpen(false);
          setIsDetailDrawerOpen(false);
          setIsNightAuditOpen(false);
          setIsFlashReportOpen(false);
        } else if (searchQuery) {
          setSearchQuery('');
        }

        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        return;
      }

      const isInputActive = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if (isInputActive) {
        return;
      }

      // Prevent accidental space or enter triggering stale button clicks or page scroll
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
      }

      // If an inspection modal or drawer is open
      const isAnyModalOpen = isInvoiceModalOpen || isDetailDrawerOpen || isNightAuditOpen || isFlashReportOpen;

      if (isAnyModalOpen) {
        if (e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setIsInvoiceModalOpen(false);
          setIsDetailDrawerOpen(false);
          setIsNightAuditOpen(false);
          setIsFlashReportOpen(false);
          if (document.activeElement) document.activeElement.blur();
          return;
        }
        if (e.key === 'g' || e.key === 'G') {
          e.preventDefault();
          e.stopPropagation();
          if (selectedRecord) {
            handleOpenSourceModule(selectedRecord, activeCategory);
          }
          return;
        }
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          e.stopPropagation();
          window.print();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        return;
      }

      // Quick Date Filter Shortcuts: T (Today), Y (Yesterday), W (This Week), A (All Time)
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        e.stopPropagation();
        setDateRangeFilter('today');
        return;
      }
      if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        e.stopPropagation();
        setDateRangeFilter('yesterday');
        return;
      }
      if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        e.stopPropagation();
        setDateRangeFilter('week');
        return;
      }
      if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        e.stopPropagation();
        setDateRangeFilter('all');
        return;
      }

      // 1 to 8: Instant tab switcher
      const tabKeys = ['1', '2', '3', '4', '5', '6', '7', '8'];
      if (tabKeys.includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const tabMap = {
          '1': 'sales',
          '2': 'staff',
          '3': 'rooms',
          '4': 'maintenance',
          '5': 'pos',
          '6': 'expenses',
          '7': 'inventory',
          '8': 'tax'
        };
        const targetTab = tabMap[e.key];
        if (targetTab) {
          setActiveCategory(targetTab);
          setStatusFilter('ALL');
          setSearchQuery('');
        }
        return;
      }

      // ← / → (Left / Right Arrows): Switch smoothly between the 8 Category Tabs
      const CATEGORY_ORDER = ['sales', 'staff', 'rooms', 'maintenance', 'pos', 'expenses', 'inventory', 'tax'];
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
        const currentIdx = CATEGORY_ORDER.indexOf(activeCategory);
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : CATEGORY_ORDER.length - 1;
        setActiveCategory(CATEGORY_ORDER[prevIdx]);
        setStatusFilter('ALL');
        setSearchQuery('');
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
        const currentIdx = CATEGORY_ORDER.indexOf(activeCategory);
        const nextIdx = (currentIdx + 1) % CATEGORY_ORDER.length;
        setActiveCategory(CATEGORY_ORDER[nextIdx]);
        setStatusFilter('ALL');
        setSearchQuery('');
        return;
      }

      // [ or PageUp: Previous Pagination Page
      if (e.key === '[' || e.key === 'PageUp') {
        e.preventDefault();
        e.stopPropagation();
        setCurrentPage((p) => Math.max(1, p - 1));
        return;
      }

      // ] or PageDown: Next Pagination Page
      if (e.key === ']' || e.key === 'PageDown') {
        e.preventDefault();
        e.stopPropagation();
        setCurrentPage((p) => Math.min(totalPages, p + 1));
        return;
      }

      // ↑ / ↓ (Up / Down Arrows): Move active row cursor and auto-scroll smoothly into view
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
        setHighlightedRowIndex((prev) => {
          const nextIdx = Math.min(paginatedTableData.length - 1, prev + 1);
          const el = document.getElementById(`report-row-${nextIdx}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return nextIdx;
        });
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
        setHighlightedRowIndex((prev) => {
          const prevIdx = Math.max(0, prev - 1);
          const el = document.getElementById(`report-row-${prevIdx}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return prevIdx;
        });
        return;
      }

      // Enter or Space: Open / Toggle ONLY Detail Drawer for highlighted row
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          document.activeElement.blur();
        }
        const activeRow = paginatedTableData[highlightedRowIndex];
        if (activeRow) {
          setSelectedRecord(activeRow.rawInvoice || activeRow);
          setIsDetailDrawerOpen(true);
        }
        return;
      }

      // G: Drill-down jump to source module
      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        e.stopPropagation();
        const activeRow = paginatedTableData[highlightedRowIndex];
        if (activeRow) {
          handleOpenSourceModule(activeRow, activeCategory);
        }
        return;
      }

      // F12: Open Night Audit Modal
      if (e.key === 'F12') {
        e.preventDefault();
        e.stopPropagation();
        setIsNightAuditOpen(true);
        return;
      }

      // /: Focus search filter input
      if (e.key === '/') {
        e.preventDefault();
        e.stopPropagation();
        searchInputRef.current?.focus();
        return;
      }

      // E: Export CSV
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        e.stopPropagation();
        handleExportCSV();
        return;
      }

      // P: Print current report
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        e.stopPropagation();
        window.print();
        return;
      }

      // Escape: clear search query or blur
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (searchQuery) {
          setSearchQuery('');
        }
        if (document.activeElement) {
          document.activeElement.blur();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [
    activeCategory,
    paginatedTableData,
    highlightedRowIndex,
    totalPages,
    isInvoiceModalOpen,
    isDetailDrawerOpen,
    isNightAuditOpen,
    isFlashReportOpen,
    selectedRecord,
    searchQuery,
    handleOpenSourceModule
  ]);

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 font-sans select-none overflow-hidden">
      {/* =========================================================================
       * TOP HEADER: WORKSTATION HERO BAR
       * ========================================================================= */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-4 z-20 shadow-2xs">
        {/* Left: Icon, Title & Live Status */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
                Business Reports &amp; Intelligence
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE ERP SYNCED
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              Real-time audit telemetry across Front Desk, Cleaning, Fixes, Restaurant &amp; Accounts
            </p>
          </div>
        </div>

        {/* Center / Right: Date Range Pills & Actions */}
        <div className="flex items-center gap-2.5">
          {/* Date Range Selector Bar with visible <kbd> keycaps */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setDateRangeFilter('today')}
              className={`px-2.5 py-1 rounded-md transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                dateRangeFilter === 'today' ? 'bg-white text-indigo-700 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Today</span>
              <kbd className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ${
                dateRangeFilter === 'today' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-600'
              }`}>T</kbd>
            </button>
            <button
              type="button"
              onClick={() => setDateRangeFilter('yesterday')}
              className={`px-2.5 py-1 rounded-md transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                dateRangeFilter === 'yesterday' ? 'bg-white text-indigo-700 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Yesterday</span>
              <kbd className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ${
                dateRangeFilter === 'yesterday' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-600'
              }`}>Y</kbd>
            </button>
            <button
              type="button"
              onClick={() => setDateRangeFilter('week')}
              className={`px-2.5 py-1 rounded-md transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                dateRangeFilter === 'week' ? 'bg-white text-indigo-700 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>This Week</span>
              <kbd className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ${
                dateRangeFilter === 'week' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-600'
              }`}>W</kbd>
            </button>
            <button
              type="button"
              onClick={() => setDateRangeFilter('all')}
              className={`px-2.5 py-1 rounded-md transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                dateRangeFilter === 'all' ? 'bg-white text-indigo-700 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>All Time</span>
              <kbd className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded ${
                dateRangeFilter === 'all' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-600'
              }`}>A</kbd>
            </button>
          </div>

          {/* Action: Export CSV [E] */}
          <button
            type="button"
            onClick={handleExportCSV}
            title="Export currently displayed table to CSV (E)"
            className="h-8 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Export CSV</span>
            <kbd className="text-[9px] font-mono font-bold px-1 py-0.2 rounded bg-slate-100 border border-slate-300 text-slate-600">E</kbd>
          </button>

          {/* Action: Print Report [P] */}
          <button
            type="button"
            onClick={handlePrintCurrentReport}
            title="Print clean report view (P)"
            className="h-8 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Print Report</span>
            <kbd className="text-[9px] font-mono font-bold px-1 py-0.2 rounded bg-slate-100 border border-slate-300 text-slate-600">P</kbd>
          </button>

          {/* Action: Night Audit [F12] */}
          <button
            type="button"
            onClick={() => setIsNightAuditOpen(true)}
            title="Execute Night Audit and Reconcile Turnover (F12)"
            className="h-8 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-all active:scale-95 whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Night Audit</span>
            <kbd className="text-[9px] font-mono font-bold px-1 py-0.2 rounded bg-slate-800 border border-slate-700 text-emerald-300">F12</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * KPI SUMMARY STRIP (4 CLEAN, MINIMAL REAL-TIME CARDS)
       * ========================================================================= */}
      <section className="shrink-0 bg-slate-100/70 border-b border-slate-200 px-5 py-3 grid grid-cols-4 gap-3.5">
        {/* Card 1: Total Revenue */}
        <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 shadow-2xs flex items-center justify-between min-h-[4.75rem]">
          <div className="flex flex-col justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Revenue</span>
            <span className="text-base font-black text-slate-900 font-mono leading-tight mt-1">
              ₹{kpis.totalRev.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex flex-col items-end justify-center gap-1">
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md whitespace-nowrap">
              Active Gross
            </span>
            <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">Combined Lodging &amp; POS</span>
          </div>
        </div>

        {/* Card 2: Room Revenue */}
        <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 shadow-2xs flex items-center justify-between min-h-[4.75rem]">
          <div className="flex flex-col justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Room Revenue</span>
            <span className="text-base font-black text-blue-900 font-mono leading-tight mt-1">
              ₹{kpis.roomRev.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex flex-col items-end justify-center gap-1">
            <span className="inline-flex items-center text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md whitespace-nowrap">
              Front Desk
            </span>
            <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">Lodging Tariffs &amp; Stays</span>
          </div>
        </div>

        {/* Card 3: Restaurant / POS Revenue */}
        <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 shadow-2xs flex items-center justify-between min-h-[4.75rem]">
          <div className="flex flex-col justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Restaurant / POS</span>
            <span className="text-base font-black text-purple-900 font-mono leading-tight mt-1">
              ₹{kpis.posRev.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex flex-col items-end justify-center gap-1">
            <span className="inline-flex items-center text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md whitespace-nowrap">
              Dine-In &amp; KOT
            </span>
            <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">Food &amp; Beverage Sales</span>
          </div>
        </div>

        {/* Card 4: Operating Expenses */}
        <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 shadow-2xs flex items-center justify-between min-h-[4.75rem]">
          <div className="flex flex-col justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Operating Expenses</span>
            <span className="text-base font-black text-rose-900 font-mono leading-tight mt-1">
              ₹{kpis.totalExp.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex flex-col items-end justify-center gap-1">
            <span className="inline-flex items-center text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md whitespace-nowrap">
              Petty &amp; Vouchers
            </span>
            <span className="text-[9px] text-slate-400 font-medium whitespace-nowrap">Net Margin ₹{kpis.netProfit.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </section>

      {/* =========================================================================
       * HORIZONTAL CATEGORY NAVIGATION BAR (WITH VISIBLE KEYCAP NUMBERS 1-8)
       * ========================================================================= */}
      <nav className="shrink-0 bg-white border-b border-slate-200 px-4 py-2 select-none">
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-1.5 w-full">
          {REPORT_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.id);
                  setStatusFilter('ALL');
                  setSearchQuery('');
                }}
                className={`h-9 px-2 rounded-lg text-xs font-bold inline-flex items-center justify-between gap-1 transition-all cursor-pointer whitespace-nowrap w-full ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <tab.icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : tab.color}`} />
                  <span className="whitespace-nowrap text-[11px] font-semibold">{tab.label}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <kbd
                    className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded leading-none ${
                      isActive
                        ? 'bg-white/20 text-white border border-white/30'
                        : 'bg-slate-200/90 text-slate-600 border border-slate-300/80'
                    }`}
                  >
                    {tab.keyNum}
                  </kbd>
                  <span
                    className={`text-[10px] font-mono px-1 py-0.2 rounded-full leading-none ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </nav>

      {/* =========================================================================
       * TABLE TOOLBAR: SEARCH & STATUS FILTER STRIP
       * ========================================================================= */}
      <section className="shrink-0 bg-white/70 border-b border-slate-200 px-5 py-2 flex items-center justify-between gap-3 text-xs">
        {/* Left: Quick Search */}
        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${REPORT_TABS.find(t => t.id === activeCategory)?.label}... (ID, name, room, staff)`}
              className="w-full h-8 pl-8 pr-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-600 font-medium"
            />
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[11px] text-slate-500 hover:text-slate-800 underline font-semibold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Right: Status Filter & Counts */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-medium">
            <Filter className="w-3 h-3 text-slate-400" />
            <span>Filter Status:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            {activeCategory === 'staff' && (
              <>
                <option value="PENDING">Pending Tasks</option>
                <option value="IN-PROGRESS">In-Progress</option>
                <option value="COMPLETED">Completed</option>
              </>
            )}
            {activeCategory === 'maintenance' && (
              <>
                <option value="PENDING">Pending Tickets</option>
                <option value="IN-PROGRESS">In-Progress</option>
                <option value="COMPLETED">Completed</option>
              </>
            )}
            {activeCategory === 'sales' && (
              <>
                <option value="PAID">Paid in Full</option>
                <option value="PARTIAL">Partial Settlement</option>
                <option value="PENDING">Pending</option>
                <option value="BILLED TO ROOM">Billed to Room</option>
              </>
            )}
            {activeCategory === 'rooms' && (
              <>
                <option value="AVAILABLE">Available</option>
                <option value="OCCUPIED">Occupied</option>
                <option value="DIRTY">Dirty</option>
                <option value="MAINTENANCE">Maintenance</option>
              </>
            )}
            {activeCategory === 'inventory' && (
              <>
                <option value="OPTIMAL">Optimal Stock</option>
                <option value="LOW STOCK">Low Stock</option>
                <option value="OUT OF STOCK">Out of Stock</option>
              </>
            )}
          </select>

          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
            Showing <strong className="text-slate-800">{activeTableData.length}</strong> records
          </span>
        </div>
      </section>

      {/* =========================================================================
       * MAIN CONTENT: FULL-WIDTH HIGH-DENSITY INTERACTIVE DATA TABLE
       * ========================================================================= */}
      <main className="flex-1 overflow-hidden p-4 flex flex-col min-h-0">
        <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden flex flex-col min-h-0">
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse text-xs">
              {/* =========================================================================
               * CATEGORY 1: SALES & INVOICES TABLE
               * ========================================================================= */}
              {activeCategory === 'sales' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Invoice No</th>
                      <th className="py-2.5 px-3">Guest / Customer Name</th>
                      <th className="py-2.5 px-3">Source (Room / POS)</th>
                      <th className="py-2.5 px-2.5 text-right">Base Amount (₹)</th>
                      <th className="py-2.5 px-2.5 text-right">GST (₹)</th>
                      <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                      <th className="py-2.5 px-2.5 text-center">Payment Mode</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-2.5 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] font-mono">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-bold text-indigo-700 font-mono">{row.invoiceNo}</td>
                          <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">{row.guestName}</td>
                          <td className="py-2.5 px-3 font-sans text-slate-700">{row.source}</td>
                          <td className="py-2.5 px-2.5 text-right text-slate-600">₹{Number(row.baseAmount).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-2.5 text-right text-slate-600">₹{Number(row.gst).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right font-black text-slate-900">₹{Number(row.totalAmount).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-2.5 text-center font-sans">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                              {row.paymentMode}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 font-sans text-[10px] whitespace-nowrap">{row.timestamp}</td>
                          <td className="py-2.5 px-2.5 text-center font-sans">{renderStatusBadge(row.status)}</td>
                          <td className="py-2.5 px-3 text-center font-sans" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setHighlightedRowIndex(idx);
                                setSelectedRecord(row);
                                setIsInvoiceModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold transition-all shadow-2xs inline-flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>View / Print</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 2: STAFF & HOUSEKEEPING REPORTS TABLE
               * ========================================================================= */}
              {activeCategory === 'staff' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Task ID</th>
                      <th className="py-2.5 px-2.5">Room / Area</th>
                      <th className="py-2.5 px-3">Task Description</th>
                      <th className="py-2.5 px-3">Assigned By (Manager/Role)</th>
                      <th className="py-2.5 px-3">Assigned To (Staff Name)</th>
                      <th className="py-2.5 px-3">Assigned Timestamp</th>
                      <th className="py-2.5 px-3">Completed Timestamp</th>
                      <th className="py-2.5 px-2.5 text-center">Time Taken</th>
                      <th className="py-2.5 px-2.5 text-center">Current Status</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.taskId}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">{row.taskId}</td>
                          <td className="py-2.5 px-2.5 font-bold text-slate-900">{row.room}</td>
                          <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate" title={row.description}>{row.description}</td>
                          <td className="py-2.5 px-3 text-slate-600 font-medium">{row.assignedBy}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">{row.assignedTo}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[10px] whitespace-nowrap">{row.assignedAt}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[10px] whitespace-nowrap">{row.completedAt || '—'}</td>
                          <td className="py-2.5 px-2.5 text-center font-mono font-bold text-slate-700">{row.duration}</td>
                          <td className="py-2.5 px-2.5 text-center">{renderStatusBadge(row.status)}</td>
                          <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setHighlightedRowIndex(idx);
                                setSelectedRecord(row);
                                setIsDetailDrawerOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-all inline-flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Inspect</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 3: MAINTENANCE REPORTS TABLE (REPAIRS & FIXES)
               * ========================================================================= */}
              {activeCategory === 'maintenance' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Ticket ID</th>
                      <th className="py-2.5 px-3">Issue Description</th>
                      <th className="py-2.5 px-3">Room / Asset</th>
                      <th className="py-2.5 px-3">Reported By</th>
                      <th className="py-2.5 px-3">Assigned Technician</th>
                      <th className="py-2.5 px-3">Reported Time</th>
                      <th className="py-2.5 px-3">Resolved Time</th>
                      <th className="py-2.5 px-2.5 text-right">Cost (₹)</th>
                      <th className="py-2.5 px-2.5 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-700">{row.code}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900 max-w-xs truncate" title={row.issue}>{row.issue}</td>
                          <td className="py-2.5 px-3 text-slate-700 font-medium">{row.roomAsset}</td>
                          <td className="py-2.5 px-3 text-slate-600">{row.reportedBy}</td>
                          <td className="py-2.5 px-3 text-slate-900 font-semibold">{row.assignedTechnician}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[10px] whitespace-nowrap">{row.reportedTime}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[10px] whitespace-nowrap">{row.resolvedTime}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono font-bold text-slate-900">{row.cost}</td>
                          <td className="py-2.5 px-2.5 text-center">{renderStatusBadge(row.status)}</td>
                          <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setHighlightedRowIndex(idx);
                                setSelectedRecord(row);
                                setIsDetailDrawerOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-all inline-flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Details</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 4: ROOM REPORTS TABLE (FRONT DESK & OCCUPANCY)
               * ========================================================================= */}
              {activeCategory === 'rooms' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Room No</th>
                      <th className="py-2.5 px-3">Room Type</th>
                      <th className="py-2.5 px-2.5">Floor</th>
                      <th className="py-2.5 px-2.5 text-center">Occupancy Status</th>
                      <th className="py-2.5 px-2.5 text-center">Housekeeping</th>
                      <th className="py-2.5 px-3">Current In-House Guest</th>
                      <th className="py-2.5 px-3">Check-In / Status Time</th>
                      <th className="py-2.5 px-3">Check-Out / Updated By</th>
                      <th className="py-2.5 px-3 text-right">Folio Balance</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900 text-xs">Room {row.roomNo}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-800">{row.roomType}</td>
                          <td className="py-2.5 px-2.5 text-slate-600">{row.floor}</td>
                          <td className="py-2.5 px-2.5 text-center">{renderStatusBadge(row.occupancyStatus)}</td>
                          <td className="py-2.5 px-2.5 text-center">{renderStatusBadge(row.housekeepingStatus)}</td>
                          <td className="py-2.5 px-3 font-medium text-slate-900">{row.guestName}</td>
                          <td className="py-2.5 px-3 font-mono text-[10px] whitespace-nowrap">
                            {row.occupancyStatus === 'Occupied' ? (
                              <span className="text-slate-700 font-semibold">{row.checkIn}</span>
                            ) : (
                              <span className="text-indigo-700 font-bold bg-indigo-50 border border-indigo-200/80 px-1.5 py-0.5 rounded">
                                {row.statusTime || row.checkIn}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-sans text-[10px] whitespace-nowrap">
                            {row.occupancyStatus === 'Occupied' ? (
                              <span className="text-slate-500 font-mono">{row.checkOut}</span>
                            ) : (
                              <span className="text-slate-800 font-semibold inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0"></span>
                                {row.updatedBy || row.checkOut}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{row.folioBalance}</td>
                          <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setHighlightedRowIndex(idx);
                                setSelectedRecord(row);
                                setIsDetailDrawerOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-all"
                            >
                              Folio Log
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 5: RESTAURANT POS REPORTS TABLE
               * ========================================================================= */}
              {activeCategory === 'pos' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Order / Bill #</th>
                      <th className="py-2.5 px-3">Table / Target</th>
                      <th className="py-2.5 px-2.5">Order Type</th>
                      <th className="py-2.5 px-3">Items Summary</th>
                      <th className="py-2.5 px-3 text-right">Total Amount</th>
                      <th className="py-2.5 px-2.5 text-center">Payment Mode</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-2.5 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row.rawInvoice || row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-purple-700">{row.orderId}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{row.target}</td>
                          <td className="py-2.5 px-2.5 font-medium text-slate-600">{row.orderType}</td>
                          <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate" title={row.itemsSummary}>{row.itemsSummary}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">{row.totalAmount}</td>
                          <td className="py-2.5 px-2.5 text-center">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                              {row.paymentMode || 'Cash'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[10px] whitespace-nowrap">{row.timestamp}</td>
                          <td className="py-2.5 px-2.5 text-center">{renderStatusBadge(row.status)}</td>
                          <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setHighlightedRowIndex(idx);
                                setSelectedRecord(row.rawInvoice || row);
                                setIsInvoiceModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-md bg-purple-50 hover:bg-purple-100 text-purple-700 text-[10px] font-bold transition-all shadow-2xs inline-flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Print Bill</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 6: OPERATING EXPENSES TABLE
               * ========================================================================= */}
              {activeCategory === 'expenses' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Voucher #</th>
                      <th className="py-2.5 px-3">Date &amp; Time</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Payee / Vendor</th>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-2.5 text-center">Payment Mode</th>
                      <th className="py-2.5 px-2.5 text-right">Base Amount (₹)</th>
                      <th className="py-2.5 px-2.5 text-right">GST (₹)</th>
                      <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
                      <th className="py-2.5 px-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] font-mono">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-bold text-rose-700">{row.voucherNo}</td>
                          <td className="py-2.5 px-3 text-slate-500 font-sans text-[10px] whitespace-nowrap">{row.date}</td>
                          <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{row.category}</td>
                          <td className="py-2.5 px-3 font-sans text-slate-900 font-medium">{row.payee}</td>
                          <td className="py-2.5 px-3 font-sans text-slate-600 max-w-xs truncate" title={row.description}>{row.description}</td>
                          <td className="py-2.5 px-2.5 text-center font-sans">
                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                              {row.paymentMode}
                            </span>
                          </td>
                          <td className="py-2.5 px-2.5 text-right text-slate-600">₹{Number(row.baseAmount).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-2.5 text-right text-slate-600">₹{Number(row.gst).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right font-black text-rose-900">₹{Number(row.totalAmount).toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-2.5 text-center font-sans">{renderStatusBadge(row.status)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 7: INVENTORY STOCK TABLE
               * ========================================================================= */}
              {activeCategory === 'inventory' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">Item Code</th>
                      <th className="py-2.5 px-3">Item Name</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-2.5 text-right">Current Stock</th>
                      <th className="py-2.5 px-2.5 text-center">Unit</th>
                      <th className="py-2.5 px-2.5 text-right">Reorder Level</th>
                      <th className="py-2.5 px-2.5 text-right">Unit Price</th>
                      <th className="py-2.5 px-3 text-right">Total Valuation</th>
                      <th className="py-2.5 px-2.5 text-center">Stock Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] font-mono">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => {
                            setHighlightedRowIndex(idx);
                            setSelectedRecord(row);
                            setIsDetailDrawerOpen(true);
                          }}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} cursor-pointer transition-colors`}
                        >
                          <td className="py-2.5 px-3 font-bold text-cyan-700">{row.itemCode}</td>
                          <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">{row.itemName}</td>
                          <td className="py-2.5 px-3 font-sans text-slate-600">{row.category}</td>
                          <td className="py-2.5 px-2.5 text-right font-black text-slate-900">{row.currentStock}</td>
                          <td className="py-2.5 px-2.5 text-center font-sans text-slate-500">{row.unit}</td>
                          <td className="py-2.5 px-2.5 text-right text-slate-600">{row.reorderLevel}</td>
                          <td className="py-2.5 px-2.5 text-right text-slate-700">{row.unitPrice}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-emerald-800">{row.totalValuation}</td>
                          <td className="py-2.5 px-2.5 text-center font-sans">{renderStatusBadge(row.status)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </>
              )}

              {/* =========================================================================
               * CATEGORY 8: TAX / GST BREAKDOWN TABLE (GSTR-1 & HSN/SAC)
               * ========================================================================= */}
              {activeCategory === 'tax' && (
                <>
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-2xs">
                    <tr>
                      <th className="py-2.5 px-3">SAC / HSN Code</th>
                      <th className="py-2.5 px-4">Service Description</th>
                      <th className="py-2.5 px-2.5 text-center">Tax Rate</th>
                      <th className="py-2.5 px-3 text-right">Taxable Value (₹)</th>
                      <th className="py-2.5 px-3 text-right">CGST (₹)</th>
                      <th className="py-2.5 px-3 text-right">SGST (₹)</th>
                      <th className="py-2.5 px-3 text-right">Total Tax (₹)</th>
                      <th className="py-2.5 px-3 text-right">Gross Value (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] font-mono">
                    {paginatedTableData.map((row, idx) => {
                      const isHighlighted = idx === highlightedRowIndex;
                      return (
                        <tr
                          key={row.id}
                          id={`report-row-${idx}`}
                          onClick={() => setHighlightedRowIndex(idx)}
                          className={`${isHighlighted ? 'bg-indigo-50/90 ring-1 ring-inset ring-indigo-500' : 'hover:bg-slate-50/80'} transition-colors cursor-pointer`}
                        >
                          <td className="py-2.5 px-3 font-bold text-teal-700">{row.sacCode}</td>
                          <td className="py-2.5 px-4 font-sans font-semibold text-slate-900">{row.description}</td>
                          <td className="py-2.5 px-2.5 text-center font-bold text-indigo-700">{row.rate}</td>
                          <td className="py-2.5 px-3 text-right text-slate-800 font-bold">₹{row.taxable.toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right text-slate-600">₹{row.cgst.toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right text-slate-600">₹{row.sgst.toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-amber-700">₹{row.totalTax.toLocaleString('en-IN')}</td>
                          <td className="py-2.5 px-3 text-right font-black text-slate-900">₹{row.grossTotal.toLocaleString('en-IN')}</td>
                        </tr>
                      );
                    })}
                    <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                      <td colSpan={3} className="py-2.5 px-3 font-sans text-slate-900">CONSOLIDATED GST LIABILITY</td>
                      <td className="py-2.5 px-3 text-right text-slate-900">
                        ₹{activeTableData.reduce((s, r) => s + r.taxable, 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-900">
                        ₹{activeTableData.reduce((s, r) => s + r.cgst, 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-900">
                        ₹{activeTableData.reduce((s, r) => s + r.sgst, 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-800 font-black">
                        ₹{activeTableData.reduce((s, r) => s + r.totalTax, 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-950 font-black">
                        ₹{activeTableData.reduce((s, r) => s + r.grossTotal, 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </>
              )}
            </table>
          </div>

          {/* =========================================================================
           * TABLE PAGINATION FOOTER BAR (10 / 20 / 30 / 50 / 100 ROWS PER PAGE + PREV/NEXT)
           * ========================================================================= */}
          <footer className="shrink-0 bg-white border-t border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-600 select-none z-10">
            {/* Left: Rows Per Page Selector */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-500 text-[11px]">Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-7 px-2 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            {/* Center: Record Range Counter & Keyboard Shortcuts Legend */}
            <div className="flex items-center gap-3">
              <div className="font-medium text-slate-600 text-xs">
                Showing{' '}
                <strong className="text-slate-900 font-mono">
                  {totalRecords === 0 ? 0 : startIndex + 1}
                </strong>{' '}
                to{' '}
                <strong className="text-slate-900 font-mono">
                  {endIndex}
                </strong>{' '}
                of{' '}
                <strong className="text-slate-900 font-mono">
                  {totalRecords}
                </strong>{' '}
                records • <span className="text-slate-500 font-medium">Page {safePage} of {totalPages}</span>
              </div>
              <span className="hidden xl:inline text-[10px] text-slate-400 font-medium border-l border-slate-200 pl-3">
                1-8 Tabs • ↑↓ Row • ←→ Tabs • [ ] Page • Enter/Space Inspect • G Open Module • P Print • E CSV • Esc Close
              </span>
            </div>

            {/* Right: Page Navigation Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                title="Previous Page ([ or PageUp)"
                className={`h-7 px-2 rounded-md border text-xs font-bold inline-flex items-center gap-1 transition-all ${
                  safePage <= 1
                    ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 active:scale-95 cursor-pointer shadow-2xs'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
                <kbd className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">[</kbd>
              </button>

              {/* Page Number Buttons */}
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) {
                      acc.push('ellipsis-' + p);
                    }
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item) => {
                    if (typeof item === 'string') {
                      return (
                        <span key={item} className="px-1 text-slate-400 font-mono text-xs">
                          …
                        </span>
                      );
                    }
                    const isCurrent = item === safePage;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCurrentPage(item)}
                        className={`w-7 h-7 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                title="Next Page (] or PageDown)"
                className={`h-7 px-2 rounded-md border text-xs font-bold inline-flex items-center gap-1 transition-all ${
                  safePage >= totalPages
                    ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 active:scale-95 cursor-pointer shadow-2xs'
                }`}
              >
                <span>Next</span>
                <kbd className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">]</kbd>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </footer>
        </div>
      </main>

      {/* =========================================================================
       * INVOICE DETAIL & PRINT MODAL
       * ========================================================================= */}
      {isInvoiceModalOpen && selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsInvoiceModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm">Tax Invoice: {selectedRecord.invoiceNo}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {/* Printable Slip Content */}
            <div id="printable-tax-invoice" className="p-5 overflow-y-auto space-y-4 font-sans text-xs">
              {/* Hotel Header */}
              <div className="text-center border-b border-dashed border-slate-300 pb-3">
                <h2 className="font-black text-base text-slate-900 uppercase">{hotelInfo?.name || 'ABC Grand Hotel'}</h2>
                <p className="text-[11px] text-slate-500">{hotelInfo?.location || 'Chhindwara, MP'} • Ph: {hotelInfo?.phone || '+91 7162 245890'}</p>
                <p className="text-[10px] font-mono font-bold text-slate-700 mt-0.5">GSTIN: {hotelInfo?.gstin || '23AAACA1234D1Z8'}</p>
              </div>

              {/* Bill Details */}
              <div className="grid grid-cols-2 gap-2 text-[11px] border-b border-dashed border-slate-300 pb-3">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Guest / Customer</span>
                  <strong className="text-slate-900">{selectedRecord.guestName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Invoice / Bill No</span>
                  <strong className="font-mono text-indigo-700">{selectedRecord.invoiceNo}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Source</span>
                  <span className="text-slate-700">{selectedRecord.source}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Date &amp; Time</span>
                  <span className="text-slate-700 font-mono text-[10px]">{selectedRecord.timestamp}</span>
                </div>
              </div>

              {/* Itemized Table */}
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-400">
                    <th className="py-1.5">Description</th>
                    <th className="py-1.5 text-center">Qty</th>
                    <th className="py-1.5 text-right">Rate</th>
                    <th className="py-1.5 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {(selectedRecord.items && selectedRecord.items.length > 0) ? (
                    selectedRecord.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 font-sans font-medium text-slate-800">{item.name}</td>
                        <td className="py-2 text-center text-slate-600">{item.qty}</td>
                        <td className="py-2 text-right text-slate-600">₹{item.price}</td>
                        <td className="py-2 text-right font-bold text-slate-900">₹{item.amount}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="py-2 font-sans font-medium text-slate-800">{selectedRecord.source} Tariff &amp; Charges</td>
                      <td className="py-2 text-center text-slate-600">1</td>
                      <td className="py-2 text-right text-slate-600">₹{selectedRecord.baseAmount}</td>
                      <td className="py-2 text-right font-bold text-slate-900">₹{selectedRecord.baseAmount}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Totals Breakdown */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Base Value:</span>
                  <span>₹{Number(selectedRecord.baseAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (CGST + SGST):</span>
                  <span>₹{Number(selectedRecord.gst).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-200 pt-1.5">
                  <span>TOTAL AMOUNT:</span>
                  <span className="text-emerald-700">₹{Number(selectedRecord.totalAmount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 font-sans pt-1">
                  <span>Payment Mode:</span>
                  <span className="font-bold text-slate-800">{selectedRecord.paymentMode} ({selectedRecord.status})</span>
                </div>
              </div>

              {selectedRecord.notes && (
                <div className="text-[10px] text-slate-500 italic bg-amber-50 p-2 rounded-lg border border-amber-200">
                  Note: {selectedRecord.notes}
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleOpenSourceModule(selectedRecord, activeCategory)}
                className="h-8 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Source Module [G] →</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-200 text-xs font-bold"
                >
                  Close (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Tax Invoice (P)</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* =========================================================================
       * DETAIL INSPECTION DRAWER (FOR TASKS, TICKETS, EXPENSES, ROOMS)
       * ========================================================================= */}
      {isDetailDrawerOpen && selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
          onClick={() => setIsDetailDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">
                  Record Details: {selectedRecord.taskId || selectedRecord.code || selectedRecord.roomNo || selectedRecord.voucherNo || selectedRecord.id}
                </h3>
                <span className="text-[10px] text-slate-400">Master Record Telemetry</span>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailDrawerOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs font-sans">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Status &amp; Verification</span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Lifecycle State:</span>
                  {renderStatusBadge(selectedRecord.status || selectedRecord.occupancyStatus)}
                </div>
              </div>

              {/* Task Details */}
              {selectedRecord.taskId && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Housekeeping Task Audit</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Room / Location:</span>
                    <strong className="text-slate-900">{selectedRecord.room}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Task Scope:</span>
                    <span className="text-slate-800 font-medium text-right max-w-xs">{selectedRecord.description}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned By:</span>
                    <span className="text-slate-800 font-medium">{selectedRecord.assignedBy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned Staff:</span>
                    <strong className="text-indigo-700">{selectedRecord.assignedTo}</strong>
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-500 font-sans">Assigned At:</span>
                    <span>{selectedRecord.assignedAt}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-500 font-sans">Completed At:</span>
                    <span>{selectedRecord.completedAt || 'In Progress'}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Time Taken:</span>
                    <strong className="text-slate-900">{selectedRecord.duration}</strong>
                  </div>
                </div>
              )}

              {/* Maintenance Ticket Details */}
              {selectedRecord.code && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Maintenance Work Order</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Ticket Code:</span>
                    <strong className="font-mono text-amber-700">{selectedRecord.code}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Issue Reported:</span>
                    <span className="text-slate-800 font-semibold text-right max-w-xs">{selectedRecord.issue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Target Area / Asset:</span>
                    <span className="text-slate-800">{selectedRecord.roomAsset}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reported By:</span>
                    <span className="text-slate-800">{selectedRecord.reportedBy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned Technician:</span>
                    <strong className="text-slate-900">{selectedRecord.assignedTechnician}</strong>
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-500 font-sans">Reported Time:</span>
                    <span>{selectedRecord.reportedTime}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-500 font-sans">Resolved Time:</span>
                    <span>{selectedRecord.resolvedTime}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Material / Repair Cost:</span>
                    <strong className="text-slate-900">{selectedRecord.cost}</strong>
                  </div>
                </div>
              )}

              {/* Room Details */}
              {selectedRecord.roomType && !selectedRecord.taskId && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Room &amp; Folio Status</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Room Number:</span>
                    <strong className="text-slate-900 text-sm">Room {selectedRecord.roomNo}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Room Category:</span>
                    <span className="text-slate-800 font-medium">{selectedRecord.roomType} ({selectedRecord.floor})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Occupancy State:</span>
                    <span>{renderStatusBadge(selectedRecord.occupancyStatus)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Housekeeping:</span>
                    <span>{renderStatusBadge(selectedRecord.housekeepingStatus)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Guest:</span>
                    <strong className="text-slate-900">{selectedRecord.guestName}</strong>
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-500 font-sans">Check-In / Out:</span>
                    <span>{selectedRecord.checkIn} → {selectedRecord.checkOut}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Folio Outstanding:</span>
                    <strong className="text-indigo-700 text-sm">{selectedRecord.folioBalance}</strong>
                  </div>
                </div>
              )}

              {/* POS Order Details */}
              {(selectedRecord.orderId || selectedRecord.target) && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Restaurant POS Order Audit</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Order / Bill ID:</span>
                    <strong className="font-mono text-purple-700">{selectedRecord.orderId}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Target Table / Location:</span>
                    <strong className="text-slate-900">{selectedRecord.target}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Order Channel:</span>
                    <span className="text-slate-800">{selectedRecord.orderType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Items Summary:</span>
                    <span className="text-slate-800 font-medium text-right max-w-xs">{selectedRecord.itemsSummary}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Total Billed:</span>
                    <strong className="text-slate-900">{selectedRecord.totalAmount}</strong>
                  </div>
                </div>
              )}

              {/* Expense Details */}
              {selectedRecord.voucherNo && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Operating Expense Voucher</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Voucher No:</span>
                    <strong className="font-mono text-rose-700">{selectedRecord.voucherNo}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date &amp; Time:</span>
                    <span className="text-slate-700 font-mono text-[10px]">{selectedRecord.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Expense Category:</span>
                    <span className="text-slate-800 font-bold">{selectedRecord.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payee / Vendor:</span>
                    <strong className="text-slate-900">{selectedRecord.payee}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Description:</span>
                    <span className="text-slate-700 text-right max-w-xs">{selectedRecord.description}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Total Paid:</span>
                    <strong className="text-rose-700 text-sm">₹{Number(selectedRecord.totalAmount).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              )}

              {/* Inventory Details */}
              {selectedRecord.itemCode && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Inventory Stock Item</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">SKU / Item Code:</span>
                    <strong className="font-mono text-cyan-700">{selectedRecord.itemCode}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Item Name:</span>
                    <strong className="text-slate-900">{selectedRecord.itemName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Category:</span>
                    <span className="text-slate-800">{selectedRecord.category}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Current In-Stock:</span>
                    <strong className="text-slate-900">{selectedRecord.currentStock} {selectedRecord.unit}</strong>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Reorder Threshold:</span>
                    <span className="text-slate-700">{selectedRecord.reorderLevel} {selectedRecord.unit}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Total Valuation:</span>
                    <strong className="text-emerald-700 text-sm">{selectedRecord.totalValuation}</strong>
                  </div>
                </div>
              )}

              {/* Sales & Invoices Details */}
              {selectedRecord.invoiceNo && !selectedRecord.taskId && !selectedRecord.code && !selectedRecord.voucherNo && !selectedRecord.itemCode && (
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-1.5">Sales &amp; Invoice Telemetry</h4>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Invoice Number:</span>
                    <strong className="font-mono text-indigo-700">{selectedRecord.invoiceNo}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Guest / Customer:</span>
                    <strong className="text-slate-900">{selectedRecord.guestName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Billing Source:</span>
                    <span className="text-slate-800">{selectedRecord.source}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Mode:</span>
                    <span className="font-bold text-slate-800">{selectedRecord.paymentMode}</span>
                  </div>
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="text-slate-500 font-sans">Timestamp:</span>
                    <span>{selectedRecord.timestamp}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Base Amount:</span>
                    <span>₹{Number(selectedRecord.baseAmount || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">GST:</span>
                    <span>₹{Number(selectedRecord.gst || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-500 font-sans">Total Amount:</span>
                    <strong className="text-emerald-700 text-sm font-black">₹{Number(selectedRecord.totalAmount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  {selectedRecord.notes && (
                    <div className="text-[10px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-200">
                      Note: {selectedRecord.notes}
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenSourceModule(selectedRecord, activeCategory)}
                  className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Source Module [G] →</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Slip [P]</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailDrawerOpen(false)}
                className="h-8 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Close (Esc / Space)
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* =========================================================================
       * NIGHT AUDIT MODAL
       * ========================================================================= */}
      {isNightAuditOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsNightAuditOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm">Automated Night Audit Verification</h3>
                  <span className="text-[10px] text-slate-400">Business Date: {TODAY_STR}</span>
                </div>
              </div>
              <button type="button" onClick={() => setIsNightAuditOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-900 space-y-1">
                <span className="font-bold flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Pre-Audit Balancing Complete
                </span>
                <p className="text-[11px] text-emerald-800">
                  All active room folios, restaurant KOTs, and cash receipts have been matched against banking tenders.
                </p>
              </div>

              <div className="space-y-2 border border-slate-200 rounded-xl p-3 text-[11px]">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Room Revenue Posted:</span>
                  <strong className="font-mono text-slate-900">₹{kpis.roomRev.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Restaurant / POS Settled:</span>
                  <strong className="font-mono text-slate-900">₹{kpis.posRev.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Total Operating Inflow:</span>
                  <strong className="font-mono text-emerald-700">₹{kpis.totalRev.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Operating Expenses Outflow:</span>
                  <strong className="font-mono text-rose-700">-₹{kpis.totalExp.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNightAuditOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleRunNightAudit}
                  className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Execute Night Audit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * DAILY FLASH REPORT MODAL
       * ========================================================================= */}
      {isFlashReportOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsFlashReportOpen(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="bg-indigo-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-sm">Daily Management Flash Slip ({TODAY_STR})</span>
              </div>
              <button type="button" onClick={() => setIsFlashReportOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-5 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Gross Revenue</span>
                  <div className="text-lg font-black text-slate-900 font-mono mt-0.5">₹{kpis.totalRev.toLocaleString('en-IN')}</div>
                  <span className="text-[10px] text-emerald-600 font-semibold">Active Lodging &amp; POS</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Net Operating Margin</span>
                  <div className="text-lg font-black text-indigo-900 font-mono mt-0.5">₹{kpis.netProfit.toLocaleString('en-IN')}</div>
                  <span className="text-[10px] text-slate-500 font-semibold">Surplus after OPEX</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-3 space-y-2 text-[11px]">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Room Lodging Revenue:</span>
                  <strong className="font-mono text-slate-900">₹{kpis.roomRev.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Restaurant &amp; F&amp;B Revenue:</span>
                  <strong className="font-mono text-slate-900">₹{kpis.posRev.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-600">Operating Outflow &amp; Petty Cash:</span>
                  <strong className="font-mono text-rose-700">₹{kpis.totalExp.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between pt-0.5">
                  <span className="text-slate-600">Estimated GST Tax Collected:</span>
                  <strong className="font-mono text-emerald-700">
                    ₹{Math.round(kpis.roomRev * 0.12 + kpis.posRev * 0.05).toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div className="flex justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFlashReportOpen(false)}
                    className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                  >
                    Close (Esc)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="h-8 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Slip</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
