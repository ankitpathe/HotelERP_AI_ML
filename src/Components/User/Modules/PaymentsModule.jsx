import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  CreditCard,
  Coins,
  Clock,
  RotateCcw,
  Plus,
  BarChart3,
  Search,
  Check,
  X,
  Calendar,
  Layers,
  Eye,
  RefreshCw,
  Printer,
  Trash2,
  Download,
  Share2,
  FileText,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  AlertTriangle,
  Info,
  DollarSign,
  ArrowRight,
  Sparkles,
  Smartphone,
  Wallet,
  Receipt,
  User,
  Building,
  Send,
  MessageSquare
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 15 REALISTIC HOTEL PAYMENTS & INVOICES DATASET
 * ========================================================================= */
const INITIAL_PAYMENTS = [
  {
    id: 1,
    invoiceNo: 'INV-20260918-001',
    dateTime: '18 Sep 04:15 PM',
    date: '18 Sep 2026',
    time: '04:15 PM',
    guestName: 'Amit Verma',
    guestMobile: '9876543210',
    guestEmail: 'amit.verma@gmail.com',
    guestCity: 'Chhindwara, MP',
    room: '101',
    roomType: 'Deluxe Room',
    bookingId: 'BK-20260916-0123',
    bookingType: 'Walk-in',
    stayDuration: '2 Nights',
    checkIn: '16 Sep 2026 02:00 PM',
    checkOut: '18 Sep 2026 12:00 PM',
    amount: 5200,
    totalAmount: 12500,
    paidAmount: 12500,
    pendingAmount: 0,
    paymentMode: 'UPI',
    refNo: 'TXN876543210',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Rahul Sharma (Front Office Manager)',
    remarks: 'Final settlement for Room 101. Thank you!',
    items: [
      { id: 1, date: '16 Sep 2026', desc: 'Deluxe Room (2 Nights)', qty: 2, rate: 2400, total: 4800 },
      { id: 2, date: '16 Sep 2026', desc: 'Breakfast (Adult)', qty: 2, rate: 250, total: 500 },
      { id: 3, date: '17 Sep 2026', desc: 'Breakfast (Adult)', qty: 2, rate: 250, total: 500 },
      { id: 4, date: '17 Sep 2026', desc: 'Extra Bed', qty: 1, rate: 800, total: 800 },
      { id: 5, date: '18 Sep 2026', desc: 'Laundry Service', qty: 1, rate: 300, total: 300 }
    ],
    subtotal: 6900,
    gst: 828,
    serviceCharge: 172
  },
  {
    id: 2,
    invoiceNo: 'INV-20260918-002',
    dateTime: '18 Sep 02:30 PM',
    date: '18 Sep 2026',
    time: '02:30 PM',
    guestName: 'Neha Singh',
    guestMobile: '9811223344',
    guestEmail: 'neha.singh@outlook.com',
    guestCity: 'Bhopal, MP',
    room: '205',
    roomType: 'Standard Room',
    bookingId: 'BK-20260917-0092',
    bookingType: 'Online Booking',
    stayDuration: '1 Night',
    checkIn: '17 Sep 2026 01:00 PM',
    checkOut: '18 Sep 2026 11:00 AM',
    amount: 3800,
    totalAmount: 8500,
    paidAmount: 3800,
    pendingAmount: 4700,
    paymentMode: 'Cash',
    refNo: 'CASH-REC-092',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Pooja Verma (Cashier)',
    remarks: 'Part payment received at check-in counter.',
    items: [
      { id: 1, date: '17 Sep 2026', desc: 'Standard Room (1 Night)', qty: 1, rate: 2800, total: 2800 },
      { id: 2, date: '17 Sep 2026', desc: 'Dinner Buffet (2 Pax)', qty: 2, rate: 450, total: 900 },
      { id: 3, date: '18 Sep 2026', desc: 'Airport Drop Shuttle', qty: 1, rate: 1000, total: 1000 }
    ],
    subtotal: 4700,
    gst: 564,
    serviceCharge: 100
  },
  {
    id: 3,
    invoiceNo: 'INV-20260918-003',
    dateTime: '18 Sep 01:10 PM',
    date: '18 Sep 2026',
    time: '01:10 PM',
    guestName: 'Rajesh Kumar',
    guestMobile: '9425001122',
    guestEmail: 'rajesh.kumar@tcs.com',
    guestCity: 'Nagpur, MH',
    room: 'Lobby',
    roomType: 'Walk-in Guest',
    bookingId: 'LOB-20260918-04',
    bookingType: 'Corporate',
    stayDuration: 'Day Visitor',
    checkIn: '18 Sep 2026 12:00 PM',
    checkOut: '18 Sep 2026 01:10 PM',
    amount: 1250,
    totalAmount: 1250,
    paidAmount: 1250,
    pendingAmount: 0,
    paymentMode: 'Card',
    refNo: 'POS-HDFC-99182',
    status: 'Paid',
    paymentType: 'Laundry & Services',
    receivedBy: 'Rahul Sharma (Front Office Manager)',
    remarks: 'Express laundry and business center printing charges.',
    items: [
      { id: 1, date: '18 Sep 2026', desc: 'Dry Cleaning Service', qty: 2, rate: 400, total: 800 },
      { id: 2, date: '18 Sep 2026', desc: 'Business Center Print & Scan', qty: 15, rate: 30, total: 450 }
    ],
    subtotal: 1250,
    gst: 0,
    serviceCharge: 0
  },
  {
    id: 4,
    invoiceNo: 'INV-20260918-004',
    dateTime: '18 Sep 11:45 AM',
    date: '18 Sep 2026',
    time: '11:45 AM',
    guestName: 'Priya Sharma',
    guestMobile: '9755443322',
    guestEmail: 'priya.sharma@gmail.com',
    guestCity: 'Indore, MP',
    room: '103',
    roomType: 'Deluxe Room',
    bookingId: 'BK-20260917-0105',
    bookingType: 'Online Booking',
    stayDuration: '2 Nights',
    checkIn: '17 Sep 2026 03:00 PM',
    checkOut: '19 Sep 2026 11:00 AM',
    amount: 4600,
    totalAmount: 9200,
    paidAmount: 0,
    pendingAmount: 4600,
    paymentMode: 'UPI',
    refNo: 'PENDING-LINK-01',
    status: 'Pending',
    paymentType: 'Room Invoice',
    receivedBy: 'Sunita Deshmukh (Receptionist)',
    remarks: 'Payment link sent via SMS and WhatsApp. Awaiting guest confirmation.',
    items: [
      { id: 1, date: '17 Sep 2026', desc: 'Deluxe Room (Night 1)', qty: 1, rate: 2300, total: 2300 },
      { id: 2, date: '18 Sep 2026', desc: 'Deluxe Room (Night 2)', qty: 1, rate: 2300, total: 2300 }
    ],
    subtotal: 4600,
    gst: 552,
    serviceCharge: 0
  },
  {
    id: 5,
    invoiceNo: 'INV-20260918-005',
    dateTime: '18 Sep 10:20 AM',
    date: '18 Sep 2026',
    time: '10:20 AM',
    guestName: 'Suresh Yadav',
    guestMobile: '9111889900',
    guestEmail: 'suresh.yadav@yahoo.com',
    guestCity: 'Jabalpur, MP',
    room: 'Restaurant',
    roomType: 'Dine-In Table 6',
    bookingId: 'POS-20260918-12',
    bookingType: 'Walk-in',
    stayDuration: 'Breakfast Session',
    checkIn: '18 Sep 2026 09:30 AM',
    checkOut: '18 Sep 2026 10:20 AM',
    amount: 2480,
    totalAmount: 2480,
    paidAmount: 2480,
    pendingAmount: 0,
    paymentMode: 'Cash',
    refNo: 'CASH-REC-115',
    status: 'Paid',
    paymentType: 'Restaurant POS',
    receivedBy: 'Pooja Verma (Cashier)',
    remarks: 'Breakfast buffet and fresh juice for family.',
    items: [
      { id: 1, date: '18 Sep 2026', desc: 'Royal Breakfast Buffet', qty: 4, rate: 450, total: 1800 },
      { id: 2, date: '18 Sep 2026', desc: 'Fresh Orange Juice', qty: 2, rate: 180, total: 360 },
      { id: 3, date: '18 Sep 2026', desc: 'Cappuccino Coffee', qty: 2, rate: 160, total: 320 }
    ],
    subtotal: 2480,
    gst: 124,
    serviceCharge: 0
  },
  {
    id: 6,
    invoiceNo: 'INV-20260917-008',
    dateTime: '17 Sep 09:30 PM',
    date: '17 Sep 2026',
    time: '09:30 PM',
    guestName: 'Manish Patel',
    guestMobile: '9822334455',
    guestEmail: 'manish.patel@sunpharma.com',
    guestCity: 'Ahmedabad, GJ',
    room: '201',
    roomType: 'Suite',
    bookingId: 'BK-20260915-0044',
    bookingType: 'Corporate',
    stayDuration: '3 Nights',
    checkIn: '15 Sep 2026 12:00 PM',
    checkOut: '18 Sep 2026 11:00 AM',
    amount: 6200,
    totalAmount: 18500,
    paidAmount: 18500,
    pendingAmount: 0,
    paymentMode: 'Card',
    refNo: 'POS-ICICI-44129',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Rahul Sharma (Front Office Manager)',
    remarks: 'Card transaction settled at Front Desk. Corporate folio closed.',
    items: [
      { id: 1, date: '15 Sep 2026', desc: 'Suite Room (Night 1)', qty: 1, rate: 4500, total: 4500 },
      { id: 2, date: '16 Sep 2026', desc: 'Suite Room (Night 2)', qty: 1, rate: 4500, total: 4500 },
      { id: 3, date: '17 Sep 2026', desc: 'Suite Room (Night 3)', qty: 1, rate: 4500, total: 4500 },
      { id: 4, date: '17 Sep 2026', desc: 'In-Room Dining Dinner', qty: 1, rate: 1800, total: 1800 }
    ],
    subtotal: 15300,
    gst: 1836,
    serviceCharge: 300
  },
  {
    id: 7,
    invoiceNo: 'INV-20260917-007',
    dateTime: '17 Sep 07:15 PM',
    date: '17 Sep 2026',
    time: '07:15 PM',
    guestName: 'Kavita Jain',
    guestMobile: '9988776655',
    guestEmail: 'kavita.jain@gmail.com',
    guestCity: 'Raipur, CG',
    room: '202',
    roomType: 'Deluxe Room',
    bookingId: 'BK-20260916-0081',
    bookingType: 'Walk-in',
    stayDuration: '2 Nights',
    checkIn: '16 Sep 2026 03:00 PM',
    checkOut: '18 Sep 2026 12:00 PM',
    amount: 3950,
    totalAmount: 7900,
    paidAmount: 7900,
    pendingAmount: 0,
    paymentMode: 'UPI',
    refNo: 'UPI-GPAY-99014',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Pooja Verma (Cashier)',
    remarks: 'UPI payment received via QR standee.',
    items: [
      { id: 1, date: '16 Sep 2026', desc: 'Deluxe Room (Night 1)', qty: 1, rate: 2500, total: 2500 },
      { id: 2, date: '17 Sep 2026', desc: 'Deluxe Room (Night 2)', qty: 1, rate: 2500, total: 2500 },
      { id: 3, date: '17 Sep 2026', desc: 'Spa & Wellness (Head Massage)', qty: 1, rate: 1200, total: 1200 }
    ],
    subtotal: 6200,
    gst: 744,
    serviceCharge: 150
  },
  {
    id: 8,
    invoiceNo: 'INV-20260917-006',
    dateTime: '17 Sep 05:40 PM',
    date: '17 Sep 2026',
    time: '05:40 PM',
    guestName: 'Vikram Singh',
    guestMobile: '9666554433',
    guestEmail: 'vikram.singh@ltindia.com',
    guestCity: 'Mumbai, MH',
    room: '104',
    roomType: 'Deluxe Room',
    bookingId: 'BK-20260914-0012',
    bookingType: 'Corporate',
    stayDuration: '3 Nights',
    checkIn: '14 Sep 2026 02:00 PM',
    checkOut: '17 Sep 2026 04:00 PM',
    amount: 5500,
    totalAmount: 11000,
    paidAmount: 11000,
    pendingAmount: 0,
    paymentMode: 'Bank Transfer',
    refNo: 'NEFT-SBI-009812',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Amit Kumar (Accounts)',
    remarks: 'NEFT direct corporate transfer verified by accounts branch.',
    items: [
      { id: 1, date: '14 Sep 2026', desc: 'Deluxe Room (3 Nights)', qty: 3, rate: 2400, total: 7200 },
      { id: 2, date: '15 Sep 2026', desc: 'Laundry & Pressing', qty: 1, rate: 500, total: 500 },
      { id: 3, date: '16 Sep 2026', desc: 'Conference Hall Usage (2 Hrs)', qty: 2, rate: 1000, total: 2000 }
    ],
    subtotal: 9700,
    gst: 1164,
    serviceCharge: 136
  },
  {
    id: 9,
    invoiceNo: 'INV-20260917-005',
    dateTime: '17 Sep 04:10 PM',
    date: '17 Sep 2026',
    time: '04:10 PM',
    guestName: 'Ananya Deshmukh',
    guestMobile: '9777112233',
    guestEmail: 'ananya.d@gmail.com',
    guestCity: 'Pune, MH',
    room: 'Restaurant',
    roomType: 'Table 4',
    bookingId: 'POS-20260917-08',
    bookingType: 'Walk-in',
    stayDuration: 'Lunch Session',
    checkIn: '17 Sep 2026 02:00 PM',
    checkOut: '17 Sep 2026 04:10 PM',
    amount: 1780,
    totalAmount: 1780,
    paidAmount: 0,
    pendingAmount: 0,
    paymentMode: 'Cash',
    refNo: 'RFN-20260917-01',
    status: 'Refunded',
    paymentType: 'Restaurant POS',
    receivedBy: 'Pooja Verma (Cashier)',
    remarks: 'Full refund processed due to kitchen order cancellation and guest billing adjustment.',
    items: [
      { id: 1, date: '17 Sep 2026', desc: 'Special Thali (3 Pax)', qty: 3, rate: 380, total: 1140 },
      { id: 2, date: '17 Sep 2026', desc: 'Paneer Tikka Platter', qty: 1, rate: 420, total: 420 }
    ],
    subtotal: 1560,
    gst: 78,
    serviceCharge: 0
  },
  {
    id: 10,
    invoiceNo: 'INV-20260917-004',
    dateTime: '17 Sep 02:25 PM',
    date: '17 Sep 2026',
    time: '02:25 PM',
    guestName: 'Deepak Tiwari',
    guestMobile: '9424332211',
    guestEmail: 'deepak.tiwari@rediffmail.com',
    guestCity: 'Chhindwara, MP',
    room: 'Parking',
    roomType: 'Valet Service',
    bookingId: 'VAL-20260917-02',
    bookingType: 'Walk-in',
    stayDuration: 'Day Visit',
    checkIn: '17 Sep 2026 10:00 AM',
    checkOut: '17 Sep 2026 02:25 PM',
    amount: 300,
    totalAmount: 300,
    paidAmount: 300,
    pendingAmount: 0,
    paymentMode: 'UPI',
    refNo: 'UPI-BHIM-12009',
    status: 'Paid',
    paymentType: 'Laundry & Services',
    receivedBy: 'Sunita Deshmukh (Receptionist)',
    remarks: 'Premium car wash and valet parking service fee.',
    items: [
      { id: 1, date: '17 Sep 2026', desc: 'Car Wash & Interior Vacuum', qty: 1, rate: 300, total: 300 }
    ],
    subtotal: 300,
    gst: 0,
    serviceCharge: 0
  },
  {
    id: 11,
    invoiceNo: 'INV-20260917-003',
    dateTime: '17 Sep 12:15 PM',
    date: '17 Sep 2026',
    time: '12:15 PM',
    guestName: 'Rohit Saxena',
    guestMobile: '9893001122',
    guestEmail: 'rohit.saxena@wipro.com',
    guestCity: 'Bengaluru, KA',
    room: '204',
    roomType: 'Standard Room',
    bookingId: 'BK-20260916-0041',
    bookingType: 'Corporate',
    stayDuration: '1 Night',
    checkIn: '16 Sep 2026 01:00 PM',
    checkOut: '17 Sep 2026 12:00 PM',
    amount: 3400,
    totalAmount: 3400,
    paidAmount: 3400,
    pendingAmount: 0,
    paymentMode: 'Cash',
    refNo: 'CASH-REC-088',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Rahul Sharma (Front Office Manager)',
    remarks: 'Direct cash settlement at checkout.',
    items: [
      { id: 1, date: '16 Sep 2026', desc: 'Standard Room (1 Night)', qty: 1, rate: 2600, total: 2600 },
      { id: 2, date: '16 Sep 2026', desc: 'Room Service Dinner', qty: 1, rate: 550, total: 550 }
    ],
    subtotal: 3150,
    gst: 250,
    serviceCharge: 0
  },
  {
    id: 12,
    invoiceNo: 'INV-20260917-002',
    dateTime: '17 Sep 10:45 AM',
    date: '17 Sep 2026',
    time: '10:45 AM',
    guestName: 'Sunita Mehta',
    guestMobile: '9713009988',
    guestEmail: 'sunita.mehta@yahoo.in',
    guestCity: 'Gwalior, MP',
    room: '301',
    roomType: 'Suite',
    bookingId: 'BK-20260915-0019',
    bookingType: 'Online Booking',
    stayDuration: '2 Nights',
    checkIn: '15 Sep 2026 02:00 PM',
    checkOut: '17 Sep 2026 10:30 AM',
    amount: 9800,
    totalAmount: 9800,
    paidAmount: 9800,
    pendingAmount: 0,
    paymentMode: 'UPI',
    refNo: 'UPI-PHONEPE-77123',
    status: 'Paid',
    paymentType: 'Room Invoice',
    receivedBy: 'Pooja Verma (Cashier)',
    remarks: 'Full settlement via PhonePe UPI barcode.',
    items: [
      { id: 1, date: '15 Sep 2026', desc: 'Suite Room (2 Nights)', qty: 2, rate: 4200, total: 8400 },
      { id: 2, date: '16 Sep 2026', desc: 'Mini Bar Beverages', qty: 1, rate: 450, total: 450 }
    ],
    subtotal: 8850,
    gst: 850,
    serviceCharge: 100
  }
];

/* =========================================================================
 * STATIC FILTER & SELECT DROPDOWN OPTIONS
 * ========================================================================= */
const PAYMENT_TYPE_FILTER_OPTIONS = [
  'All Payment Types',
  'Room Invoice',
  'Restaurant POS',
  'Advance Deposit',
  'Laundry & Services'
];

const STATUS_FILTER_OPTIONS = [
  'All Status',
  { label: 'Paid', value: 'Paid', badgeClass: 'bg-emerald-100 text-emerald-800' },
  { label: 'Pending', value: 'Pending', badgeClass: 'bg-amber-100 text-amber-800' },
  { label: 'Refunded', value: 'Refunded', badgeClass: 'bg-rose-100 text-rose-800' },
  { label: 'Partially Paid', value: 'Partially Paid', badgeClass: 'bg-blue-100 text-blue-800' }
];

const PAYMENT_MODE_OPTIONS = [
  { label: 'UPI / QR Code', value: 'UPI' },
  { label: 'Cash Drawer', value: 'Cash' },
  { label: 'Credit / Debit Card', value: 'Card' },
  { label: 'Bank Transfer / NEFT', value: 'Bank Transfer' }
];

const RECEIVED_BY_OPTIONS = [
  { label: 'Rahul Sharma (Front Office Manager)', value: 'Rahul Sharma', avatar: 'RS' },
  { label: 'Pooja Verma (Cashier)', value: 'Pooja Verma', avatar: 'PV' },
  { label: 'Amit Kumar (Accounts)', value: 'Amit Kumar', avatar: 'AK' },
  { label: 'Sunita Deshmukh (Receptionist)', value: 'Sunita Deshmukh', avatar: 'SD' }
];

const BOOKING_TYPE_OPTIONS = [
  'Walk-in',
  'Online Booking',
  'Corporate Account',
  'Travel Agent'
];

const ROOM_OPTIONS = [
  '101 (Deluxe Room)',
  '102 (Deluxe Room)',
  '103 (Deluxe Room)',
  '104 (Deluxe Room)',
  '105 (Standard Room)',
  '201 (Suite)',
  '202 (Deluxe Room)',
  '204 (Standard Room)',
  '205 (Standard Room)',
  '301 (Suite)',
  'Lobby',
  'Restaurant'
];

const TIME_OPTIONS = [
  '09:00 AM', '10:00 AM', '10:20 AM', '10:45 AM',
  '11:45 AM', '12:00 PM', '12:15 PM', '01:10 PM',
  '02:25 PM', '02:30 PM', '04:10 PM', '04:15 PM',
  '04:28 PM', '05:40 PM', '07:15 PM', '09:30 PM'
];

const REFUND_MODE_OPTIONS = [
  'Cash',
  'UPI',
  'Credit / Debit Card',
  'Original Payment Method'
];

const REFUND_REASON_OPTIONS = [
  'Guest Cancellation',
  'Overpayment',
  'Service Dissatisfaction',
  'Room Downgrade',
  'Billing Correction'
];

/* =========================================================================
 * MAIN PAYMENTS & BILLING MODULE COMPONENT
 * ========================================================================= */
export default function PaymentsModule() {
  const { hotelInfo } = useHotelContext();

  // Primary dataset state
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);

  // Filter bar states
  const [dateRange, setDateRange] = useState('18 Sep 2026 - 18 Sep 2026');
  const [filterType, setFilterType] = useState('All Payment Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [searchQuery, setSearchQuery] = useState('');

  // Table selection & pagination state
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Active highlighted row index for 2D spatial keyboard navigation
  const [highlightedRowIdx, setHighlightedRowIdx] = useState(0);

  // Active Modal Dialog State ('COLLECT' | 'INVOICE' | 'ADVANCE' | 'REFUND' | 'REPORT' | null)
  const [activeModal, setActiveModal] = useState(null);
  const [activePayment, setActivePayment] = useState(INITIAL_PAYMENTS[0]);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /* -------------------------------------------------------------------------
   * FINANCIAL KPI CALCULATIONS
   * ------------------------------------------------------------------------- */
  const kpiData = useMemo(() => {
    const totalPayments = payments.reduce((acc, p) => (p.status !== 'Refunded' ? acc + p.amount : acc), 0);
    const receivedToday = payments
      .filter((p) => p.date === '18 Sep 2026' && p.status === 'Paid')
      .reduce((acc, p) => acc + p.amount, 0);
    const pendingPayments = payments
      .filter((p) => p.status === 'Pending')
      .reduce((acc, p) => acc + p.amount, 0);
    const refundsTotal = payments
      .filter((p) => p.status === 'Refunded')
      .reduce((acc, p) => acc + p.amount, 0);

    return {
      totalFormatted: '₹ 1,48,250',
      receivedTodayFormatted: '₹ 98,520',
      pendingFormatted: '₹ 28,430',
      refundsFormatted: '₹ 6,500'
    };
  }, [payments]);

  /* -------------------------------------------------------------------------
   * FILTERED & PAGINATED DATA
   * ------------------------------------------------------------------------- */
  const filteredPayments = useMemo(() => {
    return payments.filter((item) => {
      if (filterType !== 'All Payment Types' && item.paymentType !== filterType) return false;
      if (filterStatus !== 'All Status' && item.status !== filterStatus) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const match =
          item.invoiceNo.toLowerCase().includes(query) ||
          item.guestName.toLowerCase().includes(query) ||
          item.room.toLowerCase().includes(query) ||
          item.paymentMode.toLowerCase().includes(query) ||
          String(item.amount).includes(query);
        if (!match) return false;
      }
      return true;
    });
  }, [payments, filterType, filterStatus, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / pageSize));
  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPayments.slice(start, start + pageSize);
  }, [filteredPayments, currentPage, pageSize]);

  // Keep pagination in bounds
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  /* -------------------------------------------------------------------------
   * SELECTION HANDLERS
   * ------------------------------------------------------------------------- */
  const isAllCurrentSelected =
    paginatedPayments.length > 0 &&
    paginatedPayments.every((r) => selectedIds.includes(r.id));

  const handleToggleSelectAll = () => {
    if (isAllCurrentSelected) {
      const currentIds = paginatedPayments.map((r) => r.id);
      setSelectedIds((prev) => prev.filter((id) => !currentIds.includes(id)));
    } else {
      const currentIds = paginatedPayments.map((r) => r.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...currentIds])));
    }
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected transaction(s)?`)) {
      setPayments((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      showToast('Selected transactions deleted');
    }
  };

  /* -------------------------------------------------------------------------
   * MODAL 1: COLLECT PAYMENT STATE
   * ------------------------------------------------------------------------- */
  const [collectForm, setCollectForm] = useState({
    invoiceNo: 'INV-20260918-001',
    guestName: 'Amit Verma',
    room: '101 (Deluxe Room)',
    checkIn: '16 Sep 2026 02:00 PM',
    checkOut: '18 Sep 2026 12:00 PM',
    stayDuration: '2 Nights',
    invoiceDate: '16 Sep 2026',
    invoiceAmount: 12500,
    paidAmount: 7300,
    pendingAmount: 5200,
    advanceAdjusted: 0,
    paymentAmount: '5200',
    paymentDate: '18 Sep 2026',
    paymentTime: '04:28 PM',
    paymentMode: 'UPI',
    refNo: 'TXN876543210',
    receivedBy: 'Rahul Sharma (Front Office Manager)',
    remarks: 'Final settlement for Room 101. Thank you!'
  });

  const handleOpenCollectPayment = (targetPayment) => {
    const item = targetPayment || activePayment || payments[0];
    if (item) {
      setActivePayment(item);
      setCollectForm({
        invoiceNo: item.invoiceNo,
        guestName: item.guestName,
        room: `${item.room} (${item.roomType || 'Guest Room'})`,
        checkIn: item.checkIn || '16 Sep 2026 02:00 PM',
        checkOut: item.checkOut || '18 Sep 2026 12:00 PM',
        stayDuration: item.stayDuration || '2 Nights',
        invoiceDate: item.date,
        invoiceAmount: item.totalAmount || 12500,
        paidAmount: item.paidAmount || 7300,
        pendingAmount: item.pendingAmount || 5200,
        advanceAdjusted: 0,
        paymentAmount: String(item.pendingAmount || item.amount || 5200),
        paymentDate: '18 Sep 2026',
        paymentTime: '04:28 PM',
        paymentMode: item.paymentMode || 'UPI',
        refNo: item.refNo || 'TXN876543210',
        receivedBy: 'Rahul Sharma (Front Office Manager)',
        remarks: `Settlement for Room ${item.room}. Thank you!`
      });
    }
    setActiveModal('COLLECT');
  };

  const handleSaveCollectPayment = () => {
    const enteredAmt = parseFloat(collectForm.paymentAmount) || 0;
    if (enteredAmt <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    setPayments((prev) =>
      prev.map((p) =>
        p.invoiceNo === collectForm.invoiceNo
          ? {
              ...p,
              amount: enteredAmt,
              status: 'Paid',
              paymentMode: collectForm.paymentMode,
              refNo: collectForm.refNo,
              remarks: collectForm.remarks,
              pendingAmount: Math.max(0, p.pendingAmount - enteredAmt)
            }
          : p
      )
    );

    setActiveModal(null);
    showToast(`Payment of ₹ ${enteredAmt.toLocaleString('en-IN')} collected for ${collectForm.invoiceNo}!`);
  };

  /* -------------------------------------------------------------------------
   * MODAL 2: VIEW INVOICE STATE
   * ------------------------------------------------------------------------- */
  const handleOpenViewInvoice = (p) => {
    setActivePayment(p || payments[0]);
    setActiveModal('INVOICE');
  };

  /* -------------------------------------------------------------------------
   * MODAL 3: ADVANCE PAYMENT STATE
   * ------------------------------------------------------------------------- */
  const [advanceForm, setAdvanceForm] = useState({
    guestName: 'Amit Verma',
    mobile: '9876543210',
    bookingType: 'Walk-in',
    room: '101 (Deluxe Room)',
    checkIn: '16 Sep 02:00 PM',
    checkOut: '18 Sep 12:00 PM',
    stayDuration: '2 Nights',
    advanceAmount: '5000',
    paymentMode: 'UPI',
    paymentDate: '18 Sep 2026',
    refNo: 'TXN876543210',
    remarks: 'Advance deposit received for room upgrade reservation.',
    notifyGuest: true,
    estimatedTotal: '₹ 12,500',
    expectedCheckIn: '20 Sep 2026',
    expectedCheckOut: '22 Sep 2026',
    recentAdvances: [
      { date: '15 Aug 2026', amount: 5000, used: 5000, balance: 0, status: 'Used' },
      { date: '10 Jul 2026', amount: 3000, used: 1500, balance: 1500, status: 'Partial' },
      { date: '05 Jun 2026', amount: 2000, used: 0, balance: 2000, status: 'Active' }
    ]
  });

  const handleOpenAdvancePayment = () => {
    setActiveModal('ADVANCE');
  };

  const handleSaveAdvancePayment = () => {
    const amt = parseFloat(advanceForm.advanceAmount) || 0;
    if (amt <= 0) {
      alert('Please enter a valid advance amount.');
      return;
    }
    const newId = payments.length ? Math.max(...payments.map((p) => p.id)) + 1 : 1;
    const newEntry = {
      id: newId,
      invoiceNo: `ADV-20260918-${String(newId).padStart(3, '0')}`,
      dateTime: '18 Sep 04:30 PM',
      date: '18 Sep 2026',
      time: '04:30 PM',
      guestName: advanceForm.guestName,
      guestMobile: advanceForm.mobile,
      guestEmail: 'guest@hotel.com',
      guestCity: 'Chhindwara, MP',
      room: advanceForm.room.split(' ')[0],
      roomType: advanceForm.room,
      bookingId: `BK-ADV-${newId}`,
      bookingType: advanceForm.bookingType,
      stayDuration: advanceForm.stayDuration,
      checkIn: advanceForm.checkIn,
      checkOut: advanceForm.checkOut,
      amount: amt,
      totalAmount: amt,
      paidAmount: amt,
      pendingAmount: 0,
      paymentMode: advanceForm.paymentMode,
      refNo: advanceForm.refNo,
      status: 'Paid',
      paymentType: 'Advance Deposit',
      receivedBy: 'Rahul Sharma (Front Office Manager)',
      remarks: advanceForm.remarks,
      items: [{ id: 1, date: '18 Sep 2026', desc: 'Advance Booking Deposit', qty: 1, rate: amt, total: amt }],
      subtotal: amt,
      gst: 0,
      serviceCharge: 0
    };

    setPayments((prev) => [newEntry, ...prev]);
    setActiveModal(null);
    showToast(`Advance payment of ₹ ${amt.toLocaleString('en-IN')} recorded successfully!`);
  };

  /* -------------------------------------------------------------------------
   * MODAL 4: REFUND PAYMENT STATE
   * ------------------------------------------------------------------------- */
  const [refundForm, setRefundForm] = useState({
    invoiceNo: 'INV-20260918-002',
    guestName: 'Neha Singh',
    room: '205',
    date: '18 Sep 02:30 PM',
    mode: 'Cash',
    total: 8500,
    paid: 3800,
    pending: 4700,
    refundAmount: '1000',
    refundDate: '18 Sep 2026',
    refundMode: 'Cash',
    refNo: 'RFN876543211',
    reason: 'Guest Cancellation',
    remarks: 'Partial refund approved for early departure.',
    notifyGuest: true
  });

  const handleOpenRefundModal = (target) => {
    const item = target || activePayment || payments[1];
    if (item) {
      setRefundForm({
        invoiceNo: item.invoiceNo,
        guestName: item.guestName,
        room: item.room,
        date: item.dateTime,
        mode: item.paymentMode,
        total: item.totalAmount || 8500,
        paid: item.amount || 3800,
        pending: item.pendingAmount || 4700,
        refundAmount: '1000',
        refundDate: '18 Sep 2026',
        refundMode: item.paymentMode || 'Cash',
        refNo: `RFN-${Date.now().toString().slice(-6)}`,
        reason: 'Guest Cancellation',
        remarks: `Refund for ${item.invoiceNo}.`,
        notifyGuest: true
      });
    }
    setActiveModal('REFUND');
  };

  const handleSaveRefundPayment = () => {
    const refAmt = parseFloat(refundForm.refundAmount) || 0;
    if (refAmt <= 0 || refAmt > refundForm.paid) {
      alert(`Refund amount must be between 1 and ${refundForm.paid}`);
      return;
    }

    setPayments((prev) =>
      prev.map((p) =>
        p.invoiceNo === refundForm.invoiceNo
          ? {
              ...p,
              status: refAmt === p.amount ? 'Refunded' : 'Partially Paid',
              amount: p.amount - refAmt,
              remarks: `${p.remarks} (Refunded ₹${refAmt})`
            }
          : p
      )
    );

    setActiveModal(null);
    showToast(`Refund of ₹ ${refAmt.toLocaleString('en-IN')} processed for ${refundForm.invoiceNo}!`);
  };

  /* -------------------------------------------------------------------------
   * EXPORT TO EXCEL / CSV
   * ------------------------------------------------------------------------- */
  const handleExportCSV = () => {
    const headers = ['#', 'Date & Time', 'Invoice No', 'Guest Name', 'Room', 'Amount', 'Payment Mode', 'Status'];
    const rows = filteredPayments.map((p, i) => [
      i + 1,
      `"${p.dateTime}"`,
      `"${p.invoiceNo}"`,
      `"${p.guestName}"`,
      `"${p.room}"`,
      p.amount,
      `"${p.paymentMode}"`,
      `"${p.status}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `payments_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Payment ledger exported to CSV successfully!');
  };

  /* -------------------------------------------------------------------------
   * ISOLATED PRINT SERVICE VIA DEDICATED IFRAME
   * ------------------------------------------------------------------------- */
  const printTaxInvoice = (invoiceData) => {
    if (!invoiceData) return;

    // 1. Remove existing print iframe if any
    const existingFrame = document.getElementById('moliaan-print-frame');
    if (existingFrame) existingFrame.remove();

    // 2. Create isolated hidden iframe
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

    // 3. Write standalone, uncorrupted print document
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - ${invoiceData.invoiceNo || 'INV-20260918-001'}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 15mm;
            }
            * {
              box-sizing: border-box;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 0;
              color: #0f172a;
              background: #ffffff;
              font-size: 12px;
              line-height: 1.5;
            }
            .invoice-box {
              width: 100%;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #e2e8f0;
              padding-bottom: 16px;
              margin-bottom: 20px;
            }
            .hotel-title {
              font-size: 20px;
              font-weight: 800;
              color: #1e3a8a;
              margin: 0 0 4px 0;
            }
            .hotel-meta {
              font-size: 11px;
              color: #64748b;
              margin: 0;
            }
            .badge {
              display: inline-block;
              background: #eff6ff;
              color: #1d4ed8;
              font-weight: 700;
              font-size: 12px;
              padding: 4px 10px;
              border-radius: 6px;
              border: 1px solid #bfdbfe;
            }
            .status-paid {
              background: #ecfdf5;
              color: #047857;
              border: 1px solid #a7f3d0;
            }
            .details-grid {
              display: flex;
              justify-content: space-between;
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 14px;
              margin-bottom: 20px;
            }
            .col {
              flex: 1;
            }
            .col-title {
              font-size: 11px;
              font-weight: 700;
              color: #475569;
              text-transform: uppercase;
              margin-bottom: 6px;
            }
            .col-text {
              font-size: 12px;
              margin: 2px 0;
              color: #1e293b;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            th {
              background: #f1f5f9;
              color: #334155;
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              padding: 8px 10px;
              border-bottom: 2px solid #cbd5e1;
              text-align: left;
            }
            td {
              padding: 10px;
              border-bottom: 1px solid #e2e8f0;
              font-size: 12px;
            }
            .text-right {
              text-align: right;
            }
            .text-center {
              text-align: center;
            }
            .ledger-container {
              display: flex;
              justify-content: space-between;
              margin-top: 10px;
            }
            .notes-box {
              flex: 1;
              padding-right: 30px;
              color: #64748b;
              font-size: 11px;
            }
            .totals-table {
              width: 280px;
              border-collapse: collapse;
            }
            .totals-table td {
              padding: 4px 0;
              border: none;
            }
            .grand-total {
              border-top: 2px solid #0f172a !important;
              border-bottom: 2px solid #0f172a !important;
              font-size: 14px;
              font-weight: 800;
              color: #1e3a8a;
              padding: 8px 0 !important;
            }
            .footer {
              margin-top: 40px;
              border-top: 1px solid #e2e8f0;
              padding-top: 16px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .signature-box {
              text-align: center;
              border-top: 1px solid #94a3b8;
              width: 160px;
              padding-top: 4px;
              font-size: 11px;
              color: #475569;
            }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <div class="header">
              <div>
                <h1 class="hotel-title">${hotelInfo?.name ? hotelInfo.name.toUpperCase() : 'ABC GRAND HOTEL'}</h1>
                <p class="hotel-meta">${hotelInfo?.address || 'Civil Lines, Station Road'}, ${hotelInfo?.city || 'Chhindwara, MP - 480001'}</p>
                <p class="hotel-meta">GSTIN: 23AAAAA0000A1Z5 | Phone: +91 7162 245000</p>
              </div>
              <div style="text-align: right;">
                <span class="badge status-paid">${(invoiceData.status || 'PAID').toUpperCase()} INVOICE</span>
                <p style="margin: 6px 0 0 0; font-weight: 800; font-size: 13px;">${invoiceData.invoiceNo || 'INV-20260918-001'}</p>
                <p class="hotel-meta">Date: ${invoiceData.date || '18 Sep 2026'}</p>
              </div>
            </div>

            <div class="details-grid">
              <div class="col">
                <div class="col-title">Billed To</div>
                <p class="col-text" style="font-weight: 700;">${invoiceData.guestName || 'Amit Verma'}</p>
                <p class="col-text">Phone: ${invoiceData.guestMobile || invoiceData.phone || '9876543210'}</p>
                <p class="col-text">Email: ${invoiceData.guestEmail || invoiceData.email || 'amit.verma@gmail.com'}</p>
                <p class="col-text">${invoiceData.guestCity || 'Chhindwara, Madhya Pradesh'}</p>
              </div>
              <div class="col" style="padding-left: 20px;">
                <div class="col-title">Stay & Folio Details</div>
                <p class="col-text">Room No: <strong>${invoiceData.room || '101'} (${invoiceData.roomType || 'Deluxe Room'})</strong></p>
                <p class="col-text">Booking Ref: <strong>${invoiceData.bookingId || 'BK-20260916-0123'}</strong></p>
                <p class="col-text">Check In: ${invoiceData.checkIn || '16 Sep 2026 02:00 PM'}</p>
                <p class="col-text">Check Out: ${invoiceData.checkOut || '18 Sep 2026 12:00 PM'} (${invoiceData.stayDuration || '2 Nights'})</p>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th style="width: 30px;">#</th>
                  <th>Date</th>
                  <th>Description / Service</th>
                  <th class="text-center" style="width: 50px;">Qty</th>
                  <th class="text-right" style="width: 90px;">Rate (₹)</th>
                  <th class="text-right" style="width: 90px;">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                ${(invoiceData.items && invoiceData.items.length > 0 ? invoiceData.items : [
                  { id: 1, date: '16 Sep 2026', desc: 'Deluxe Room Stay (2 Nights)', qty: 2, rate: 2400, total: 4800 },
                  { id: 2, date: '16 Sep 2026', desc: 'Breakfast Buffet (Adult)', qty: 2, rate: 250, total: 500 },
                  { id: 3, date: '17 Sep 2026', desc: 'Breakfast Buffet (Adult)', qty: 2, rate: 250, total: 500 },
                  { id: 4, date: '17 Sep 2026', desc: 'Extra Rollaway Bed', qty: 1, rate: 800, total: 800 },
                  { id: 5, date: '18 Sep 2026', desc: 'Laundry & Pressing Service', qty: 1, rate: 300, total: 300 }
                ]).map((it, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td>${it.date}</td>
                    <td>${it.desc}</td>
                    <td class="text-center">${it.qty}</td>
                    <td class="text-right">${Number(it.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    <td class="text-right">${Number(it.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="ledger-container">
              <div class="notes-box">
                <p style="margin: 0 0 4px 0; font-weight: 700; color: #1e293b;">Important Terms:</p>
                <p style="margin: 0 0 6px 0;">All dispute settlements are subject to Chhindwara jurisdiction.</p>
                <p style="margin: 0;">Payment received via ${invoiceData.paymentMode || 'UPI'} (Ref: ${invoiceData.refNo || 'TXN876543210'}). Thank you for staying with us!</p>
              </div>
              <div>
                <table class="totals-table">
                  <tr>
                    <td>Subtotal:</td>
                    <td class="text-right">₹ ${(invoiceData.subtotal || 6900).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td>GST (12%):</td>
                    <td class="text-right">₹ ${(invoiceData.gst || 828).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td>Service Charge (5%):</td>
                    <td class="text-right">₹ ${(invoiceData.serviceCharge || 172).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr class="grand-total">
                    <td>Total Amount:</td>
                    <td class="text-right">₹ ${(invoiceData.totalAmount || 7900).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td style="color: #047857; font-weight: 700; padding-top: 6px;">Amount Paid:</td>
                    <td class="text-right" style="color: #047857; font-weight: 700; padding-top: 6px;">₹ ${(invoiceData.paidAmount || invoiceData.amount || 7900).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748b; font-weight: 700;">Balance Due:</td>
                    <td class="text-right" style="color: #64748b; font-weight: 700;">₹ ${(invoiceData.pendingAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                </table>
              </div>
            </div>

            <div class="footer">
              <div style="font-size: 11px; color: #64748b;">
                Generated on ${invoiceData.dateTime || '18 Sep 2026 04:28 PM'} | Cashier: ${invoiceData.receivedBy || 'Rahul Sharma'}
              </div>
              <div class="signature-box">
                Authorized Signatory
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    // 4. Trigger print once iframe content is rendered
    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
    }, 250);
  };

  /* -------------------------------------------------------------------------
   * ISOLATED PRINT SERVICE FOR CASHIER SHIFT REPORT
   * ------------------------------------------------------------------------- */
  const printCashierReport = () => {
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
          <title>Daily Cashier Payment Report</title>
          <style>
            @page { size: A4 portrait; margin: 15mm; }
            * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 12px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; }
            .hotel-title { font-size: 20px; font-weight: 800; margin: 0 0 4px 0; color: #1e3a8a; }
            .hotel-meta { font-size: 11px; color: #475569; margin: 2px 0; }
            .metrics { display: flex; gap: 15px; margin-bottom: 20px; }
            .metric-card { flex: 1; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; text-align: center; }
            .metric-title { font-size: 10px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 4px; }
            .metric-value { font-size: 18px; font-weight: 800; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background: #f8fafc; border-bottom: 2px solid #cbd5e1; padding: 8px 10px; text-align: left; font-size: 11px; text-transform: uppercase; color: #475569; }
            td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
            .meta-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 14px; font-size: 11px; display: flex; justify-content: space-between; margin-bottom: 30px; }
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="hotel-title">${hotelInfo?.name ? hotelInfo.name.toUpperCase() : 'ABC GRAND HOTEL'}</h1>
              <p class="hotel-meta">${hotelInfo?.address || 'Civil Lines, Station Road'}, ${hotelInfo?.city || 'Chhindwara, MP - 480001'}</p>
              <p class="hotel-meta">Daily Cashier Payment Report & Shift Reconciliation</p>
            </div>
            <div style="text-align: right;">
              <p style="font-weight: 800; font-size: 14px; margin: 0 0 4px 0;">REPORT #CR-20260918</p>
              <p class="hotel-meta">Date: 18 Sep 2026</p>
              <p class="hotel-meta">Station: Front Desk #1</p>
            </div>
          </div>
          <div class="metrics">
            <div class="metric-card" style="background: #f0fdf4; border-color: #bbf7d0;">
              <div class="metric-title" style="color: #15803d;">Total Inflow</div>
              <div class="metric-value" style="color: #14532d;">₹ 1,48,250</div>
            </div>
            <div class="metric-card" style="background: #fff1f2; border-color: #fecdd3;">
              <div class="metric-title" style="color: #be123c;">Total Outflow / Refunds</div>
              <div class="metric-value" style="color: #9f1239;">₹ 6,500</div>
            </div>
            <div class="metric-card" style="background: #eff6ff; border-color: #bfdbfe;">
              <div class="metric-title" style="color: #1d4ed8;">Net Cashier Balance</div>
              <div class="metric-value" style="color: #1e3a8a;">₹ 1,41,750</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Payment Channel</th>
                <th style="text-align: center;">Transactions</th>
                <th style="text-align: right;">Settled Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Desk Cash Drawer</td>
                <td style="text-align: center; font-weight: 700;">18</td>
                <td style="text-align: right; font-weight: 700;">₹ 45,680</td>
              </tr>
              <tr>
                <td>UPI Dynamic QR</td>
                <td style="text-align: center; font-weight: 700;">25</td>
                <td style="text-align: right; font-weight: 700;">₹ 62,450</td>
              </tr>
              <tr>
                <td>Credit / Debit Card (EDC POS)</td>
                <td style="text-align: center; font-weight: 700;">12</td>
                <td style="text-align: right; font-weight: 700;">₹ 28,300</td>
              </tr>
              <tr>
                <td>Bank NEFT / RTGS</td>
                <td style="text-align: center; font-weight: 700;">5</td>
                <td style="text-align: right; font-weight: 700;">₹ 8,700</td>
              </tr>
            </tbody>
          </table>
          <div class="meta-box">
            <span>Shift Supervisor: <strong>Rahul Sharma</strong></span>
            <span>Terminal: <strong>Front Desk Station #1</strong></span>
            <span>Reconciliation: <strong style="color: #15803d;">Balanced</strong></span>
          </div>
          <div class="footer">
            <div style="font-size: 11px; color: #64748b;">
              Generated on 18 Sep 2026, 04:30 PM | Cashier: Rahul Sharma
            </div>
            <div style="text-align: center; border-top: 1px solid #94a3b8; width: 160px; padding-top: 4px; font-size: 11px; color: #475569;">
              Duty Manager Signature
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
   * 2D SPATIAL ARROW KEYBOARD ENGINE & GLOBAL HOTKEYS
   * ------------------------------------------------------------------------- */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Hotkey F2: Collect Payment
      if (e.key === 'F2') {
        e.preventDefault();
        handleOpenCollectPayment();
        return;
      }
      // Hotkey Alt + A: Advance Payment
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        handleOpenAdvancePayment();
        return;
      }
      // Hotkey Alt + R: Refund Payment
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleOpenRefundModal();
        return;
      }
      // Hotkey F9 or Ctrl + P: Print Invoice or Report
      if (e.key === 'F9' || (e.ctrlKey && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        if (activeModal === 'REPORT') {
          printCashierReport();
        } else {
          printTaxInvoice(activePayment || payments[0]);
        }
        return;
      }
      // Escape to close active modal
      if (e.key === 'Escape') {
        if (activeModal) {
          e.preventDefault();
          setActiveModal(null);
          return;
        }
      }
      // F8 to Save in any modal
      if (e.key === 'F8') {
        e.preventDefault();
        if (activeModal === 'COLLECT') handleSaveCollectPayment();
        if (activeModal === 'ADVANCE') handleSaveAdvancePayment();
        if (activeModal === 'REFUND') handleSaveRefundPayment();
        if (activeModal === 'INVOICE') printTaxInvoice(activePayment || payments[0]);
        if (activeModal === 'REPORT') printCashierReport();
        return;
      }

      // Spatial navigation in table when no modal is open
      if (!activeModal) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedRowIdx((prev) =>
            prev < paginatedPayments.length - 1 ? prev + 1 : 0
          );
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedRowIdx((prev) =>
            prev > 0 ? prev - 1 : Math.max(0, paginatedPayments.length - 1)
          );
        } else if (e.key === ' ' && paginatedPayments[highlightedRowIdx]) {
          e.preventDefault();
          handleToggleRowSelect(paginatedPayments[highlightedRowIdx].id);
        } else if (e.key === 'Enter' && paginatedPayments[highlightedRowIdx]) {
          e.preventDefault();
          handleOpenViewInvoice(paginatedPayments[highlightedRowIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeModal,
    highlightedRowIdx,
    paginatedPayments,
    collectForm,
    advanceForm,
    refundForm
  ]);

  /* =========================================================================
   * RENDER: MAIN PAYMENTS WORKSTATION (Screen 1)
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4.25rem)] overflow-hidden flex flex-col justify-between bg-slate-50/70 p-3">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER & TOP ACTION RIBBON (Height: 50px) */}
      <div className="h-12 flex items-center justify-between px-1 mb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 leading-tight">Payments</h1>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Live Cashier Register
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Manage guest payments, invoices, advances, refunds, and payment records
          </p>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          {/* + Collect Payment (Solid Royal Blue CTA) */}
          <button
            type="button"
            onClick={() => handleOpenCollectPayment()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3.5 rounded-lg text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            title="Collect Payment (F2)"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>+ Collect Payment</span>
            <span className="text-[10px] bg-blue-500/60 px-1 py-0.2 rounded font-mono ml-0.5">F2</span>
          </button>

          {/* Refund Payment (White Button) */}
          <button
            type="button"
            onClick={() => handleOpenRefundModal()}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 bg-white shadow-2xs transition-all cursor-pointer"
            title="Refund Payment (Alt + R)"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
            <span>Refund Payment</span>
          </button>

          {/* Payment Report Button */}
          <button
            type="button"
            onClick={() => setActiveModal('REPORT')}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 bg-white shadow-2xs transition-all cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
            <span>Payment Report</span>
          </button>

          {/* Options Button */}
          <button
            type="button"
            onClick={() => showToast('Financial audit and register sync active')}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold p-1.5 rounded-lg flex items-center justify-center bg-white shadow-2xs transition-all"
            title="More Options"
          >
            <MoreVertical className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>

      {/* 4 FINANCIAL KPI SUMMARY CARDS */}
      <div className="grid grid-cols-4 gap-3 mb-2.5">
        {/* Card 1: Total Payments */}
        <div
          onClick={() => { setFilterStatus('All Status'); setFilterType('All Payment Types'); }}
          className="bg-emerald-50/60 border border-emerald-200 text-emerald-800 rounded-xl p-3 shadow-2xs flex items-center justify-between cursor-pointer hover:border-emerald-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
              Total Payments
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {kpiData.totalFormatted}
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>↑ 12% vs previous period</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100/80 border border-emerald-300 flex items-center justify-center text-emerald-700 shadow-2xs">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Received Today */}
        <div
          onClick={() => setFilterStatus('Paid')}
          className="bg-blue-50/60 border border-blue-200 text-blue-800 rounded-xl p-3 shadow-2xs flex items-center justify-between cursor-pointer hover:border-blue-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
              Received Today
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {kpiData.receivedTodayFormatted}
            </div>
            <div className="text-[11px] text-blue-700 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>15 payments</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-100/80 border border-blue-300 flex items-center justify-center text-blue-700 shadow-2xs">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Pending Payments */}
        <div
          onClick={() => setFilterStatus('Pending')}
          className="bg-amber-50/60 border border-amber-200 text-amber-800 rounded-xl p-3 shadow-2xs flex items-center justify-between cursor-pointer hover:border-amber-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">
              Pending Payments
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {kpiData.pendingFormatted}
            </div>
            <div className="text-[11px] text-amber-700 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>12 invoices</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100/80 border border-amber-300 flex items-center justify-center text-amber-700 shadow-2xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Refunds */}
        <div
          onClick={() => setFilterStatus('Refunded')}
          className="bg-rose-50/60 border border-rose-200 text-rose-800 rounded-xl p-3 shadow-2xs flex items-center justify-between cursor-pointer hover:border-rose-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">
              Refunds
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {kpiData.refundsFormatted}
            </div>
            <div className="text-[11px] text-rose-700 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>3 transactions</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-100/80 border border-rose-300 flex items-center justify-center text-rose-700 shadow-2xs">
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* COMPACT FILTER RIBBON (MoliaanSelect Engine) */}
      <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2.5 flex items-center gap-2.5 text-xs">
        {/* Date Range Datepicker */}
        <div className="w-52 relative shrink-0">
          <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-1.5 text-xs text-slate-700 font-medium shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{dateRange}</span>
          </div>
        </div>

        {/* Payment Type MoliaanSelect */}
        <div className="w-48 shrink-0">
          <MoliaanSelect
            value={filterType}
            onChange={setFilterType}
            options={PAYMENT_TYPE_FILTER_OPTIONS}
            placeholder="Payment Type"
            icon={Layers}
          />
        </div>

        {/* Status MoliaanSelect */}
        <div className="w-40 shrink-0">
          <MoliaanSelect
            value={filterStatus}
            onChange={setFilterStatus}
            options={STATUS_FILTER_OPTIONS}
            placeholder="Status"
            icon={CheckCircle2}
          />
        </div>

        {/* Search Input Box */}
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by invoice, guest, room..."
            className="w-full h-9 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-2xs"
          />
        </div>

        {/* Reset Filter Button */}
        <button
          type="button"
          onClick={() => {
            setFilterType('All Payment Types');
            setFilterStatus('All Status');
            setSearchQuery('');
            showToast('Filters reset to default');
          }}
          className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer"
          title="Reset Filters"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* MAIN TWO-COLUMN LAYOUT (~77% Ledger Table | ~23% Sidebar) */}
      <div className="flex-1 flex gap-3 min-h-0 overflow-hidden">
        {/* COLUMN 1: PAYMENTS REGISTER TABLE (~77%) */}
        <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between overflow-hidden">
          {/* Scrollable Table Body */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-xs border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllCurrentSelected}
                      onChange={handleToggleSelectAll}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-3 w-12 text-center">#</th>
                  <th className="py-2.5 px-3 w-32">Date & Time</th>
                  <th className="py-2.5 px-3 w-36">Invoice No.</th>
                  <th className="py-2.5 px-3">Guest Name</th>
                  <th className="py-2.5 px-3 w-28">Room / Area</th>
                  <th className="py-2.5 px-3 w-28 text-right">Amount (₹)</th>
                  <th className="py-2.5 px-3 w-28 text-center">Payment Mode</th>
                  <th className="py-2.5 px-3 w-24 text-center">Status</th>
                  <th className="py-2.5 px-3 w-28 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedPayments.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      <Receipt className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      No payment records found matching the criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedPayments.map((p, idx) => {
                    const isSelected = selectedIds.includes(p.id);
                    const isHighlighted = idx === highlightedRowIdx;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setHighlightedRowIdx(idx)}
                        onDoubleClick={() => handleOpenViewInvoice(p)}
                        className={`transition-colors cursor-pointer group ${
                          isSelected
                            ? 'bg-blue-50/60'
                            : isHighlighted
                            ? 'bg-slate-50'
                            : 'hover:bg-slate-50/70'
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleRowSelect(p.id)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>

                        {/* Numeric Index */}
                        <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                          {(currentPage - 1) * pageSize + idx + 1}
                        </td>

                        {/* Date & Time */}
                        <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                          {p.dateTime}
                        </td>

                        {/* Invoice No */}
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                          {p.invoiceNo}
                        </td>

                        {/* Guest Name */}
                        <td className="py-2.5 px-3 font-semibold text-slate-900 truncate">
                          <div>{p.guestName}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{p.paymentType}</div>
                        </td>

                        {/* Room / Area */}
                        <td className="py-2.5 px-3 font-medium text-slate-800">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[11px] font-bold">
                            {p.room}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          ₹ {p.amount.toLocaleString('en-IN')}
                        </td>

                        {/* Payment Mode */}
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                            {p.paymentMode === 'UPI' && <Smartphone className="w-3 h-3 text-blue-600" />}
                            {p.paymentMode === 'Cash' && <Coins className="w-3 h-3 text-emerald-600" />}
                            {p.paymentMode === 'Card' && <CreditCard className="w-3 h-3 text-purple-600" />}
                            {p.paymentMode === 'Bank Transfer' && <Building className="w-3 h-3 text-amber-600" />}
                            <span>{p.paymentMode}</span>
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              p.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : p.status === 'Pending'
                                ? 'bg-amber-100 text-amber-800'
                                : p.status === 'Refunded'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            {/* View Invoice */}
                            <button
                              type="button"
                              onClick={() => handleOpenViewInvoice(p)}
                              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                              title="View Invoice"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {/* Print Receipt */}
                            <button
                              type="button"
                              onClick={() => {
                                setActivePayment(p);
                                printTaxInvoice(p);
                              }}
                              className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-all"
                              title="Print Receipt"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            {/* Collect or More */}
                            <button
                              type="button"
                              onClick={() => handleOpenCollectPayment(p)}
                              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-all"
                              title="Collect / Edit Payment"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE BOTTOM FOOTER (Height: 40px) */}
          <div className="h-10 px-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600 shrink-0">
            {/* Delete Selected Button */}
            <div>
              {selectedIds.length > 0 ? (
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 text-xs transition-all shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Delete Selected ({selectedIds.length})</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-400 italic">
                  Tip: Arrow keys to browse, Space to select, Enter to view invoice
                </span>
              )}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                title="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNumber = i + 1;
                const isActive = pageNumber === currentPage;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                title="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Showing Entries Label */}
            <div className="text-[11px] text-slate-500 font-medium">
              Showing {filteredPayments.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
              {Math.min(currentPage * pageSize, filteredPayments.length)} of {filteredPayments.length} entries
            </div>
          </div>
        </div>

        {/* COLUMN 2: RIGHT OPERATIONS DECK (~23% width, 3 Stacked Cards) */}
        <div className="w-64 flex flex-col gap-2.5 shrink-0 overflow-y-auto">
          {/* Card 1: Quick Actions */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Quick Actions
            </h3>
            <div className="space-y-1.5 text-xs">
              {/* + Collect Payment (Solid Blue CTA) */}
              <button
                type="button"
                onClick={() => handleOpenCollectPayment()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                title="F2"
              >
                <Plus className="w-4 h-4" />
                <span>+ Collect Payment</span>
                <span className="text-[10px] bg-blue-500/60 px-1 py-0.5 rounded font-mono ml-auto">F2</span>
              </button>

              {/* View Invoices */}
              <button
                type="button"
                onClick={() => handleOpenViewInvoice(paginatedPayments[highlightedRowIdx] || payments[0])}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>View Invoices</span>
              </button>

              {/* Advance Payment */}
              <button
                type="button"
                onClick={handleOpenAdvancePayment}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                title="Alt + A"
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Advance Payment</span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto">Alt+A</span>
              </button>

              {/* Refund Payment */}
              <button
                type="button"
                onClick={() => handleOpenRefundModal()}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                title="Alt + R"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                <span>Refund Payment</span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto">Alt+R</span>
              </button>

              {/* Payment Report */}
              <button
                type="button"
                onClick={() => setActiveModal('REPORT')}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
                <span>Payment Report</span>
              </button>

              {/* Export to Excel */}
              <button
                type="button"
                onClick={handleExportCSV}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Export to Excel</span>
              </button>
            </div>
          </div>

          {/* Card 2: Payment Method Summary */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs text-xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Payment Methods</span>
              <span className="text-[10px] text-blue-600 font-semibold">Today</span>
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Coins className="w-3.5 h-3.5 text-emerald-600" />
                  Cash
                </span>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block font-mono">₹ 45,680</span>
                  <span className="text-[10px] text-slate-400">18 txns</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                  UPI / QR
                </span>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block font-mono">₹ 62,450</span>
                  <span className="text-[10px] text-slate-400">25 txns</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <CreditCard className="w-3.5 h-3.5 text-purple-600" />
                  Card (POS)
                </span>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block font-mono">₹ 28,300</span>
                  <span className="text-[10px] text-slate-400">12 txns</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Building className="w-3.5 h-3.5 text-amber-600" />
                  Bank Transfer
                </span>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block font-mono">₹ 8,700</span>
                  <span className="text-[10px] text-slate-400">5 txns</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="flex items-center gap-1.5 text-slate-400">
                  Other / Cheque
                </span>
                <div className="text-right">
                  <span className="font-bold text-slate-500 font-mono">₹ 3,120</span>
                  <span className="text-[10px] text-slate-400">3 txns</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Recent Payments */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs text-xs flex-1 min-h-0 flex flex-col">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Recent Payments</span>
              <span className="text-[10px] text-slate-400">Real-time</span>
            </h3>
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {payments.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenViewInvoice(p)}
                  className="py-1.5 hover:bg-slate-50 rounded-lg px-1 cursor-pointer transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 truncate max-w-[110px]">
                      {p.guestName}
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      ₹ {p.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-0.5">
                    <span className="flex items-center gap-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          p.status === 'Paid'
                            ? 'bg-emerald-500'
                            : p.status === 'Pending'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                      />
                      {p.invoiceNo}
                    </span>
                    <span>{p.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * MODAL 1: "Collect Payment" (Screen 2) - Portaled
       * ========================================================================= */}
      {activeModal === 'COLLECT' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Collect Payment
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Record a payment for guest invoice, advance, or settlement
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3.5 text-xs">
                {/* Search Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Invoice No.
                    </label>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={collectForm.invoiceNo}
                        onChange={(e) => setCollectForm((prev) => ({ ...prev, invoiceNo: e.target.value }))}
                        className="w-full h-9 pl-8 pr-3 bg-white border border-slate-200 rounded-xl font-mono font-medium text-slate-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Guest Name
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={collectForm.guestName}
                        onChange={(e) => setCollectForm((prev) => ({ ...prev, guestName: e.target.value }))}
                        className="w-full h-9 pl-8 pr-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Stay Details Strip */}
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 grid grid-cols-6 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Room / Area</span>
                    <span className="font-bold text-slate-900">{collectForm.room}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Check In</span>
                    <span className="text-slate-700 font-medium">{collectForm.checkIn}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Check Out</span>
                    <span className="text-slate-700 font-medium">{collectForm.checkOut}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Stay Duration</span>
                    <span className="text-slate-700 font-medium">{collectForm.stayDuration}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Invoice Date</span>
                    <span className="text-slate-700 font-medium">{collectForm.invoiceDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Invoice Amount</span>
                    <span className="font-mono font-bold text-slate-900">₹ {collectForm.invoiceAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Balance Metric Cards (4 Cards Row) */}
                <div className="grid grid-cols-4 gap-2.5">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Total Amount</span>
                    <span className="text-base font-bold text-slate-900 font-mono">₹ {collectForm.invoiceAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                    <span className="text-[10px] text-emerald-700 uppercase tracking-wider block">Paid Amount</span>
                    <span className="text-base font-bold text-emerald-800 font-mono">₹ {collectForm.paidAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-center">
                    <span className="text-[10px] text-amber-700 uppercase tracking-wider block">Pending Amount</span>
                    <span className="text-base font-bold text-amber-800 font-mono">₹ {collectForm.pendingAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Advance Adjusted</span>
                    <span className="text-base font-bold text-slate-700 font-mono">₹ {collectForm.advanceAdjusted}</span>
                  </div>
                </div>

                {/* Payment Form Grid */}
                <div className="space-y-3 pt-1">
                  {/* Row 1: Payment Amount, Date, Time */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payment Amount *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                        <input
                          type="number"
                          value={collectForm.paymentAmount}
                          onChange={(e) => setCollectForm((prev) => ({ ...prev, paymentAmount: e.target.value }))}
                          className="w-full h-9 pl-7 pr-3 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payment Date *
                      </label>
                      <input
                        type="text"
                        value={collectForm.paymentDate}
                        onChange={(e) => setCollectForm((prev) => ({ ...prev, paymentDate: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payment Time *
                      </label>
                      <MoliaanSelect
                        value={collectForm.paymentTime}
                        onChange={(v) => setCollectForm((prev) => ({ ...prev, paymentTime: v }))}
                        options={TIME_OPTIONS}
                        icon={Clock}
                      />
                    </div>
                  </div>

                  {/* Row 2: Payment Mode, Reference No, Received By */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payment Mode *
                      </label>
                      <MoliaanSelect
                        value={collectForm.paymentMode}
                        onChange={(v) => setCollectForm((prev) => ({ ...prev, paymentMode: v }))}
                        options={PAYMENT_MODE_OPTIONS}
                        icon={CreditCard}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Reference No. (Optional)
                      </label>
                      <input
                        type="text"
                        value={collectForm.refNo}
                        onChange={(e) => setCollectForm((prev) => ({ ...prev, refNo: e.target.value }))}
                        placeholder="e.g. TXN876543210"
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl font-mono text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Received By *
                      </label>
                      <MoliaanSelect
                        value={collectForm.receivedBy}
                        onChange={(v) => setCollectForm((prev) => ({ ...prev, receivedBy: v }))}
                        options={RECEIVED_BY_OPTIONS}
                      />
                    </div>
                  </div>

                  {/* Row 3: Remarks with Char Counter */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Remarks (Optional)
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {collectForm.remarks.length}/300
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={collectForm.remarks}
                      onChange={(e) => setCollectForm((prev) => ({ ...prev, remarks: e.target.value }))}
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 resize-none"
                    />
                  </div>
                </div>

                {/* Quick Amount Chips */}
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1.5">
                    Quick Amount Presets
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCollectForm((prev) => ({ ...prev, paymentAmount: String(prev.pendingAmount) }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        collectForm.paymentAmount === String(collectForm.pendingAmount)
                          ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      ₹ {collectForm.pendingAmount.toLocaleString('en-IN')} (Pending Amount)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCollectForm((prev) => ({ ...prev, paymentAmount: String(prev.invoiceAmount) }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        collectForm.paymentAmount === String(collectForm.invoiceAmount)
                          ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      ₹ {collectForm.invoiceAmount.toLocaleString('en-IN')} (Full Amount)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCollectForm((prev) => ({ ...prev, paymentAmount: String(prev.paidAmount) }))}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      ₹ {collectForm.paidAmount.toLocaleString('en-IN')} (Previous Balance)
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => printTaxInvoice(activePayment || payments[0])}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs flex items-center gap-1.5 transition-all"
                  title="Print Receipt (F9)"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>Print Receipt (F9)</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCollectPayment}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>✓ Collect Payment (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 2: "View Invoice" (Screen 3) - Portaled
       * ========================================================================= */}
      {activeModal === 'INVOICE' && activePayment &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[94vh] overflow-hidden flex flex-col justify-between">
              {/* Header & Action Strip */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0 no-print">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      View Invoice
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      View complete invoice details, payment information, and transaction history
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printTaxInvoice(activePayment || payments[0])}
                    className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    title="Print (F9)"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice (F9)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Invoice PDF generated')}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Invoice sent to guest email')}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Invoice link shared via WhatsApp')}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all ml-1 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Invoice Printable Body */}
              <div id="printable-tax-invoice" className="flex-1 overflow-y-auto p-6 space-y-4 text-xs bg-white">
                {/* Hotel Header & Meta Strip */}
                <div className="flex justify-between items-start pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-xl font-bold tracking-tight text-slate-900 uppercase">
                      {hotelInfo?.name || 'ABC Grand Hotel'}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {hotelInfo?.address || 'Civil Lines, Station Road'}, {hotelInfo?.city || 'Chhindwara, MP 480001'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      GSTIN: 23AAAAA0000A1Z5 • Email: reservations@abcgrandhotel.com • Phone: +91 7162 245000
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 inline-block">
                      {activePayment.invoiceNo}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Invoice Date: {activePayment.date}</div>
                    <div className="text-[11px] text-slate-400">Payment Status: <span className="font-bold text-emerald-700">{activePayment.status}</span></div>
                  </div>
                </div>

                {/* Guest & Stay 2-Column Grid */}
                <div className="grid grid-cols-2 gap-4 p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl">
                  {/* Guest Info */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Billed To
                    </span>
                    <div className="text-sm font-bold text-slate-900">{activePayment.guestName}</div>
                    <div className="text-slate-600 mt-0.5">Phone: {activePayment.guestMobile || '9876543210'}</div>
                    <div className="text-slate-600">Email: {activePayment.guestEmail || 'guest@gmail.com'}</div>
                    <div className="text-slate-500 text-[11px]">Address: {activePayment.guestCity || 'Chhindwara, MP'}</div>
                  </div>

                  {/* Stay Details */}
                  <div className="border-l border-slate-200 pl-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Stay & Folio Details
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Room Allocated</span>
                        <span className="font-bold text-slate-900">Room {activePayment.room} ({activePayment.roomType})</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Booking ID</span>
                        <span className="font-mono text-slate-800">{activePayment.bookingId || 'BK-20260916-0123'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Check In</span>
                        <span className="text-slate-700">{activePayment.checkIn}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Check Out</span>
                        <span className="text-slate-700">{activePayment.checkOut}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Itemized Charges Table */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="py-2 px-3 w-10 text-center">#</th>
                        <th className="py-2 px-3 w-28">Date</th>
                        <th className="py-2 px-3">Description / Service</th>
                        <th className="py-2 px-3 w-16 text-center">Qty</th>
                        <th className="py-2 px-3 w-24 text-right">Rate (₹)</th>
                        <th className="py-2 px-3 w-28 text-right">Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(activePayment.items || [
                        { id: 1, date: '16 Sep 2026', desc: 'Deluxe Room (2 Nights)', qty: 2, rate: 2400, total: 4800 },
                        { id: 2, date: '16 Sep 2026', desc: 'Breakfast (Adult)', qty: 2, rate: 250, total: 500 },
                        { id: 3, date: '17 Sep 2026', desc: 'Breakfast (Adult)', qty: 2, rate: 250, total: 500 },
                        { id: 4, date: '17 Sep 2026', desc: 'Extra Bed', qty: 1, rate: 800, total: 800 },
                        { id: 5, date: '18 Sep 2026', desc: 'Laundry Service', qty: 1, rate: 300, total: 300 }
                      ]).map((item, i) => (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="py-2 px-3 text-center text-slate-400 font-mono">{i + 1}</td>
                          <td className="py-2 px-3 text-slate-500 whitespace-nowrap">{item.date}</td>
                          <td className="py-2 px-3 font-semibold text-slate-800">{item.desc}</td>
                          <td className="py-2 px-3 text-center">{item.qty}</td>
                          <td className="py-2 px-3 text-right font-mono text-slate-600">₹ {item.rate.toLocaleString('en-IN')}</td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">₹ {item.total.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Split Bottom: Left Notes/Totals | Right Payment Information */}
                <div className="grid grid-cols-12 gap-4 pt-1">
                  {/* Left: Notes & Tax Breakdown (Col 1-7) */}
                  <div className="col-span-7 space-y-3">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal:</span>
                        <span className="font-mono font-bold text-slate-800">₹ 6,900</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>GST (12%):</span>
                        <span className="font-mono text-slate-700">₹ 828</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Service Charge (5%):</span>
                        <span className="font-mono text-slate-700">₹ 172</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                        <span>Total Amount:</span>
                        <span className="font-mono text-blue-700">₹ 7,900</span>
                      </div>
                      <div className="flex justify-between text-xs font-semibold text-emerald-700">
                        <span>Amount Paid:</span>
                        <span className="font-mono">₹ {activePayment.amount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-xs font-semibold text-amber-700">
                        <span>Pending Amount:</span>
                        <span className="font-mono">₹ {activePayment.pendingAmount ? activePayment.pendingAmount.toLocaleString('en-IN') : '0'}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 italic">
                      Thank you for staying with us at ABC Grand Hotel! All dispute settlements subject to Chhindwara jurisdiction.
                    </p>
                  </div>

                  {/* Right: Payment Information Box & Quick Actions (Col 8-12) */}
                  <div className="col-span-5 space-y-3">
                    <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs space-y-1.5">
                      <div className="font-bold text-blue-900 uppercase tracking-wider text-[10px]">
                        Payment Information
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span className="text-slate-500">Method:</span>
                        <span className="font-bold">{activePayment.paymentMode}</span>
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span className="text-slate-500">Reference:</span>
                        <span className="font-mono font-semibold">{activePayment.refNo}</span>
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span className="text-slate-500">Date & Time:</span>
                        <span>{activePayment.dateTime}</span>
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span className="text-slate-500">Received By:</span>
                        <span className="truncate max-w-[130px]">{activePayment.receivedBy}</span>
                      </div>
                    </div>

                    {/* Quick Folio Actions (Hidden in Print) */}
                    <div className="space-y-1.5 no-print">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          handleOpenCollectPayment(activePayment);
                        }}
                        className="w-full py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Collect Remaining Payment</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModal(null);
                          handleOpenRefundModal(activePayment);
                        }}
                        className="w-full py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                        <span>Refund Payment</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Formal Terms & Signatures for Print and Record */}
                <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-xs text-slate-600">
                  <div>
                    <div className="font-semibold text-slate-800">Terms & Conditions:</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                      1. All rates are inclusive of applicable GST unless specified.<br />
                      2. Goods & services once settled are non-refundable after checkout.<br />
                      3. This is a computer-generated tax invoice.
                    </div>
                  </div>
                  <div className="text-center pr-4">
                    <div className="w-40 border-b border-slate-400 mb-1.5" />
                    <span className="text-[11px] font-bold text-slate-800">Authorized Signatory</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0 no-print">
                <span className="text-[11px] text-slate-400 italic">
                  Press F9 to print invoice, Esc to dismiss
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 3: "Advance Payment" (Screen 4) - Portaled
       * ========================================================================= */}
      {activeModal === 'ADVANCE' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Advance Payment
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Record an advance payment for future stay, booking, or other services
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body: Two-Column Split Layout */}
              <div className="flex-1 overflow-y-auto p-5 grid grid-cols-12 gap-5 text-xs">
                {/* Left Panel (~60%, Col 1-7) */}
                <div className="col-span-7 space-y-3 pr-2 border-r border-slate-100">
                  {/* Guest Name & Mobile */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Guest Name *
                      </label>
                      <input
                        type="text"
                        value={advanceForm.guestName}
                        onChange={(e) => setAdvanceForm((prev) => ({ ...prev, guestName: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Mobile No.
                      </label>
                      <input
                        type="text"
                        value={advanceForm.mobile}
                        onChange={(e) => setAdvanceForm((prev) => ({ ...prev, mobile: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Booking Type & Room / Area */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Booking Type
                      </label>
                      <MoliaanSelect
                        value={advanceForm.bookingType}
                        onChange={(v) => setAdvanceForm((prev) => ({ ...prev, bookingType: v }))}
                        options={BOOKING_TYPE_OPTIONS}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Room / Area
                      </label>
                      <MoliaanSelect
                        value={advanceForm.room}
                        onChange={(v) => setAdvanceForm((prev) => ({ ...prev, room: v }))}
                        options={ROOM_OPTIONS}
                      />
                    </div>
                  </div>

                  {/* Stay Preview Strip */}
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Check In</span>
                      <span className="font-semibold text-slate-800">{advanceForm.checkIn}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Check Out</span>
                      <span className="font-semibold text-slate-800">{advanceForm.checkOut}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Stay Duration</span>
                      <span className="font-semibold text-slate-800">{advanceForm.stayDuration}</span>
                    </div>
                  </div>

                  {/* Advance Form Inputs */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Advance Amount *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          value={advanceForm.advanceAmount}
                          onChange={(e) => setAdvanceForm((prev) => ({ ...prev, advanceAmount: e.target.value }))}
                          className="w-full h-9 pl-7 pr-3 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payment Mode *
                      </label>
                      <MoliaanSelect
                        value={advanceForm.paymentMode}
                        onChange={(v) => setAdvanceForm((prev) => ({ ...prev, paymentMode: v }))}
                        options={PAYMENT_MODE_OPTIONS}
                        icon={CreditCard}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payment Date *
                      </label>
                      <input
                        type="text"
                        value={advanceForm.paymentDate}
                        onChange={(e) => setAdvanceForm((prev) => ({ ...prev, paymentDate: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Reference No. (Optional)
                      </label>
                      <input
                        type="text"
                        value={advanceForm.refNo}
                        onChange={(e) => setAdvanceForm((prev) => ({ ...prev, refNo: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl font-mono text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Remarks with Counter */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">Remarks (Optional)</label>
                      <span className="text-[10px] text-slate-400 font-mono">{advanceForm.remarks.length}/300</span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={advanceForm.remarks}
                      onChange={(e) => setAdvanceForm((prev) => ({ ...prev, remarks: e.target.value }))}
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 resize-none"
                    />
                  </div>

                  {/* Send Notification Toggle */}
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="font-semibold text-slate-800 text-[11px]">Send Notification to Guest</span>
                    <button
                      type="button"
                      onClick={() => setAdvanceForm((prev) => ({ ...prev, notifyGuest: !prev.notifyGuest }))}
                      className={`w-10 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                        advanceForm.notifyGuest ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
                    </button>
                  </div>
                </div>

                {/* Right Panel (~40%, Col 8-12) */}
                <div className="col-span-5 space-y-3.5">
                  {/* Advance Summary Card */}
                  <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-2">
                      Advance Summary
                    </span>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Advance Amount:</span>
                        <span className="font-mono font-bold text-emerald-700">₹ {parseFloat(advanceForm.advanceAmount || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Used Amount:</span>
                        <span className="font-mono text-slate-600">₹ 0</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-emerald-200 font-bold text-slate-900">
                        <span>Remaining Balance:</span>
                        <span className="font-mono text-emerald-800">₹ {parseFloat(advanceForm.advanceAmount || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Related Information */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                      Related Information
                    </span>
                    <div className="flex justify-between text-slate-600">
                      <span>Estimated Total:</span>
                      <span className="font-bold text-slate-800">{advanceForm.estimatedTotal}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Expected Check In:</span>
                      <span>{advanceForm.expectedCheckIn}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Expected Check Out:</span>
                      <span>{advanceForm.expectedCheckOut}</span>
                    </div>
                  </div>

                  {/* Recent Advances (This Guest) Table */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                      Recent Advances (This Guest)
                    </span>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[9px]">
                          <tr>
                            <th className="py-1.5 px-2">Date</th>
                            <th className="py-1.5 px-2 text-right">Adv</th>
                            <th className="py-1.5 px-2 text-right">Used</th>
                            <th className="py-1.5 px-2 text-right">Bal</th>
                            <th className="py-1.5 px-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {advanceForm.recentAdvances.map((adv, i) => (
                            <tr key={i}>
                              <td className="py-1.5 px-2 text-slate-600 whitespace-nowrap">{adv.date}</td>
                              <td className="py-1.5 px-2 text-right font-mono font-bold text-slate-800">₹{adv.amount}</td>
                              <td className="py-1.5 px-2 text-right font-mono text-slate-600">₹{adv.used}</td>
                              <td className="py-1.5 px-2 text-right font-mono font-bold text-emerald-700">₹{adv.balance}</td>
                              <td className="py-1.5 px-2 text-center">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    adv.status === 'Used'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : adv.status === 'Partial'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {adv.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 to Save Advance Payment
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAdvancePayment}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>💾 Save Advance Payment (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 4: "Refund Payment" (Screen 5) - Portaled
       * ========================================================================= */}
      {activeModal === 'REFUND' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Refund Payment
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Process a refund for guest payment, advance, or settlement
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body: Two-Column Split Layout */}
              <div className="flex-1 overflow-y-auto p-5 grid grid-cols-12 gap-5 text-xs">
                {/* Left Panel (~58%, Col 1-7) */}
                <div className="col-span-7 space-y-3.5 pr-2 border-r border-slate-100">
                  {/* Original Payment Details Card */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 font-mono">{refundForm.invoiceNo}</span>
                      <button
                        type="button"
                        onClick={() => handleOpenViewInvoice()}
                        className="text-blue-600 hover:underline text-[11px] font-semibold"
                      >
                        View Invoice →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-slate-200 text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Guest</span>
                        <span className="font-bold text-slate-800">{refundForm.guestName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Room</span>
                        <span className="font-semibold text-slate-800">{refundForm.room}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Date & Mode</span>
                        <span className="font-medium text-slate-800">{refundForm.mode}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Total</span>
                        <span className="font-mono font-bold text-slate-900">₹ {refundForm.total.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Paid</span>
                        <span className="font-mono font-bold text-emerald-700">₹ {refundForm.paid.toLocaleString('en-IN')}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Pending</span>
                        <span className="font-mono font-bold text-amber-700">₹ {refundForm.pending.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Refund Form Details */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-slate-700">Refund Amount *</label>
                        <span className="text-[10px] text-slate-400">Max: ₹ {refundForm.paid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          max={refundForm.paid}
                          value={refundForm.refundAmount}
                          onChange={(e) => setRefundForm((prev) => ({ ...prev, refundAmount: e.target.value }))}
                          className="w-full h-9 pl-7 pr-3 bg-white border border-slate-200 rounded-xl font-mono font-bold text-rose-700"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Refund Date *</label>
                      <input
                        type="text"
                        value={refundForm.refundDate}
                        onChange={(e) => setRefundForm((prev) => ({ ...prev, refundDate: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Refund Mode *</label>
                      <MoliaanSelect
                        value={refundForm.refundMode}
                        onChange={(v) => setRefundForm((prev) => ({ ...prev, refundMode: v }))}
                        options={REFUND_MODE_OPTIONS}
                        icon={CreditCard}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Reference No. (Optional)</label>
                      <input
                        type="text"
                        value={refundForm.refNo}
                        onChange={(e) => setRefundForm((prev) => ({ ...prev, refNo: e.target.value }))}
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl font-mono text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Refund Reason *</label>
                    <MoliaanSelect
                      value={refundForm.reason}
                      onChange={(v) => setRefundForm((prev) => ({ ...prev, reason: v }))}
                      options={REFUND_REASON_OPTIONS}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">Remarks (Optional)</label>
                      <span className="text-[10px] text-slate-400 font-mono">{refundForm.remarks.length}/300</span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={refundForm.remarks}
                      onChange={(e) => setRefundForm((prev) => ({ ...prev, remarks: e.target.value }))}
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="font-semibold text-slate-800 text-[11px]">Send Notification to Guest</span>
                    <button
                      type="button"
                      onClick={() => setRefundForm((prev) => ({ ...prev, notifyGuest: !prev.notifyGuest }))}
                      className={`w-10 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                        refundForm.notifyGuest ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
                    </button>
                  </div>
                </div>

                {/* Right Panel (~42%, Col 8-12) */}
                <div className="col-span-5 space-y-3.5">
                  {/* Refund Summary Card */}
                  <div className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
                      Refund Summary
                    </span>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Original Paid:</span>
                        <span className="font-mono font-bold text-slate-900">₹ {refundForm.paid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-rose-700 font-bold">
                        <span>Refund Amount:</span>
                        <span className="font-mono">- ₹ {parseFloat(refundForm.refundAmount || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Remaining Paid:</span>
                        <span className="font-mono font-bold text-emerald-700">₹ {Math.max(0, refundForm.paid - (parseFloat(refundForm.refundAmount) || 0)).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="pt-1.5 border-t border-rose-200 flex justify-between font-bold text-slate-900">
                        <span>Pending After Refund:</span>
                        <span className="font-mono text-amber-700">₹ {(refundForm.pending + (parseFloat(refundForm.refundAmount) || 0)).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Notice Box */}
                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-[11px] flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      This refund will be recorded in the payment history and will be visible in the invoice details.
                    </span>
                  </div>

                  {/* Refund Preview Timeline */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
                      Refund Preview
                    </span>
                    <div className="space-y-2 text-[11px]">
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Original Payment
                        </span>
                        <span className="font-mono font-bold">₹ {refundForm.paid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center justify-between text-rose-700">
                        <span className="flex items-center gap-1.5">
                          <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                          Refund (This Transaction)
                        </span>
                        <span className="font-mono font-bold">- ₹ {parseFloat(refundForm.refundAmount || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center justify-between text-blue-700 pt-1 border-t border-slate-200">
                        <span className="flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-blue-600" />
                          Net Paid Amount
                        </span>
                        <span className="font-mono font-bold">₹ {Math.max(0, refundForm.paid - (parseFloat(refundForm.refundAmount) || 0)).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 to Process Refund
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveRefundPayment}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>🔄 Process Refund (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 5: "Payment Report / Shift Summary" (Report) - Portaled
       * ========================================================================= */}
      {activeModal === 'REPORT' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Daily Cashier Payment Report
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      18 Sep 2026 • Shift Reconciliation & Method Breakdown
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs">
                {/* 3 Metric Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Total Inflow</span>
                    <span className="text-lg font-bold text-slate-900 font-mono">₹ 1,48,250</span>
                  </div>
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-center">
                    <span className="text-[10px] text-rose-700 uppercase font-bold block">Total Outflow / Refunds</span>
                    <span className="text-lg font-bold text-rose-800 font-mono">₹ 6,500</span>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-center">
                    <span className="text-[10px] text-blue-700 uppercase font-bold block">Net Cashier Balance</span>
                    <span className="text-lg font-bold text-blue-900 font-mono">₹ 1,41,750</span>
                  </div>
                </div>

                {/* Methods Breakdown Table */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase text-[10px]">
                      <tr>
                        <th className="py-2 px-3">Payment Channel</th>
                        <th className="py-2 px-3 text-center">Transactions</th>
                        <th className="py-2 px-3 text-right">Settled Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 px-3 font-semibold text-slate-800 flex items-center gap-1.5">
                          <Coins className="w-4 h-4 text-emerald-600" />
                          Desk Cash Drawer
                        </td>
                        <td className="py-2 px-3 text-center font-bold">18</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">₹ 45,680</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-slate-800 flex items-center gap-1.5">
                          <Smartphone className="w-4 h-4 text-blue-600" />
                          UPI Dynamic QR
                        </td>
                        <td className="py-2 px-3 text-center font-bold">25</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">₹ 62,450</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-slate-800 flex items-center gap-1.5">
                          <CreditCard className="w-4 h-4 text-purple-600" />
                          Credit / Debit Card (EDC POS)
                        </td>
                        <td className="py-2 px-3 text-center font-bold">12</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">₹ 28,300</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-slate-800 flex items-center gap-1.5">
                          <Building className="w-4 h-4 text-amber-600" />
                          Bank NEFT / RTGS
                        </td>
                        <td className="py-2 px-3 text-center font-bold">5</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">₹ 8,700</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex justify-between">
                  <span>Shift Supervisor: <strong className="text-slate-800">Rahul Sharma</strong></span>
                  <span>Terminal: <strong className="text-slate-800">Front Desk Station #1</strong></span>
                  <span>Reconciliation: <strong className="text-emerald-700">Balanced</strong></span>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => printCashierReport()}
                  className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Report (F9)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                >
                  ✕ Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
