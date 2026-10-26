import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Calendar,
  Search,
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  User,
  Users,
  BedDouble,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Ban,
  Wrench,
  Filter,
  ArrowRight,
  Printer,
  Download,
  FileText,
  Phone,
  Mail,
  Layers,
  X,
  ExternalLink,
  Edit,
  Trash2,
  CalendarDays,
  Sparkles,
  Building2
} from 'lucide-react';
import { useSpatialNavigation } from '../../../Hooks/useSpatialNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';


// ============================================================================
// CONSTANTS & CATALOG DATA
// ============================================================================

const DATES = [
  { id: '2026-09-18', day: '18', month: 'Sep', weekday: 'Thu', label: '18 Sep Thu', isToday: true },
  { id: '2026-09-19', day: '19', month: 'Sep', weekday: 'Fri', label: '19 Sep Fri', isToday: false },
  { id: '2026-09-20', day: '20', month: 'Sep', weekday: 'Sat', label: '20 Sep Sat', isToday: false },
  { id: '2026-09-21', day: '21', month: 'Sep', weekday: 'Sun', label: '21 Sep Sun', isToday: false },
  { id: '2026-09-22', day: '22', month: 'Sep', weekday: 'Mon', label: '22 Sep Mon', isToday: false },
  { id: '2026-09-23', day: '23', month: 'Sep', weekday: 'Tue', label: '23 Sep Tue', isToday: false },
  { id: '2026-09-24', day: '24', month: 'Sep', weekday: 'Wed', label: '24 Sep Wed', isToday: false },
  { id: '2026-09-25', day: '25', month: 'Sep', weekday: 'Thu', label: '25 Sep Thu', isToday: false }
];

const STATUS_CONFIG = {
  Confirmed: {
    bg: 'bg-emerald-600',
    hover: 'hover:bg-emerald-700',
    border: 'border-emerald-700',
    text: 'text-white',
    pillBg: 'bg-emerald-100',
    pillText: 'text-emerald-800',
    pillBorder: 'border-emerald-300',
    label: 'Confirmed',
    icon: CheckCircle2
  },
  'Checked-in': {
    bg: 'bg-blue-600',
    hover: 'hover:bg-blue-700',
    border: 'border-blue-700',
    text: 'text-white',
    pillBg: 'bg-blue-100',
    pillText: 'text-blue-800',
    pillBorder: 'border-blue-300',
    label: 'Checked-in',
    icon: User
  },
  'Checked-out': {
    bg: 'bg-rose-500',
    hover: 'hover:bg-rose-600',
    border: 'border-rose-600',
    text: 'text-white',
    pillBg: 'bg-rose-100',
    pillText: 'text-rose-800',
    pillBorder: 'border-rose-300',
    label: 'Checked-out',
    icon: Clock
  },
  Reserved: {
    bg: 'bg-amber-500',
    hover: 'hover:bg-amber-600',
    border: 'border-amber-600',
    text: 'text-white',
    pillBg: 'bg-amber-100',
    pillText: 'text-amber-800',
    pillBorder: 'border-amber-300',
    label: 'Reserved',
    icon: CalendarDays
  },
  Blocked: {
    bg: 'bg-purple-600',
    hover: 'hover:bg-purple-700',
    border: 'border-purple-700',
    text: 'text-white',
    pillBg: 'bg-purple-100',
    pillText: 'text-purple-800',
    pillBorder: 'border-purple-300',
    label: 'Blocked',
    icon: Ban
  },
  Maintenance: {
    bg: 'bg-teal-600',
    hover: 'hover:bg-teal-700',
    border: 'border-teal-700',
    text: 'text-white',
    pillBg: 'bg-teal-100',
    pillText: 'text-teal-800',
    pillBorder: 'border-teal-300',
    label: 'Maintenance',
    icon: Wrench
  },
  Tentative: {
    bg: 'bg-slate-500',
    hover: 'hover:bg-slate-600',
    border: 'border-slate-600',
    text: 'text-white',
    pillBg: 'bg-slate-100',
    pillText: 'text-slate-800',
    pillBorder: 'border-slate-300',
    label: 'Tentative',
    icon: AlertCircle
  }
};

const INITIAL_FLOORS = [
  {
    id: 'ground',
    name: 'Ground Floor',
    roomsCount: 6,
    rooms: [
      {
        roomNo: '101',
        type: 'Deluxe',
        cap: 2,
        bookings: [
          {
            id: 'BK-1051',
            bookingNo: 'BK-1051',
            guestName: 'Amit Verma',
            roomNo: '101',
            roomType: 'Deluxe',
            status: 'Confirmed',
            source: 'MakeMyTrip',
            startDay: 0,
            span: 3,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '20 Sep 2026 (Sat)',
            nights: 2,
            adults: 2,
            children: 0,
            totalAmount: 7500,
            advancePaid: 2500,
            balance: 5000,
            phone: '+91 98234 11002',
            email: 'amit.verma@example.com'
          },
          {
            id: 'BK-1052',
            bookingNo: 'BK-1052',
            guestName: 'Rahul Sinha',
            roomNo: '101',
            roomType: 'Deluxe',
            status: 'Reserved',
            source: 'Direct Phone',
            startDay: 4,
            span: 3,
            checkIn: '22 Sep 2026 (Mon)',
            checkOut: '24 Sep 2026 (Wed)',
            nights: 2,
            adults: 2,
            children: 1,
            totalAmount: 7500,
            advancePaid: 2000,
            balance: 5500,
            phone: '+91 97112 44321',
            email: 'rahul.sinha@example.com'
          }
        ]
      },
      {
        roomNo: '102',
        type: 'Deluxe',
        cap: 2,
        bookings: [
          {
            id: 'BK-1049',
            bookingNo: 'BK-1049',
            guestName: 'Neha Singh',
            roomNo: '102',
            roomType: 'Deluxe',
            status: 'Checked-in',
            source: 'Booking.com',
            startDay: 0,
            span: 2,
            checkIn: '17 Sep 2026 (Wed)',
            checkOut: '19 Sep 2026 (Fri)',
            nights: 2,
            adults: 1,
            children: 0,
            totalAmount: 5000,
            advancePaid: 5000,
            balance: 0,
            phone: '+91 94120 78654',
            email: 'neha.singh@example.com'
          },
          {
            id: 'BK-1050',
            bookingNo: 'BK-1050',
            guestName: 'Checked Out',
            roomNo: '102',
            roomType: 'Deluxe',
            status: 'Checked-out',
            source: 'Walk-in',
            startDay: 2,
            span: 1,
            checkIn: '19 Sep 2026 (Fri)',
            checkOut: '20 Sep 2026 (Sat)',
            nights: 1,
            adults: 1,
            children: 0,
            totalAmount: 2500,
            advancePaid: 2500,
            balance: 0,
            phone: '+91 98991 22345',
            email: 'checkout.102@example.com'
          },
          {
            id: 'BK-1055',
            bookingNo: 'BK-1055',
            guestName: 'Karan Malhotra',
            roomNo: '102',
            roomType: 'Deluxe',
            status: 'Confirmed',
            source: 'Corporate Direct',
            startDay: 5,
            span: 3,
            checkIn: '23 Sep 2026 (Tue)',
            checkOut: '25 Sep 2026 (Thu)',
            nights: 2,
            adults: 2,
            children: 0,
            totalAmount: 7500,
            advancePaid: 3000,
            balance: 4500,
            phone: '+91 99100 88219',
            email: 'karan.m@example.com'
          }
        ]
      },
      {
        roomNo: '103',
        type: 'Executive',
        cap: 2,
        bookings: [
          {
            id: 'BK-1053',
            bookingNo: 'BK-1053',
            guestName: 'Simran Kaur',
            roomNo: '103',
            roomType: 'Executive',
            status: 'Confirmed',
            source: 'Walk-in',
            startDay: 0,
            span: 5,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '22 Sep 2026 (Mon)',
            nights: 4,
            adults: 2,
            children: 0,
            totalAmount: 14000,
            advancePaid: 5000,
            balance: 9000,
            phone: '+91 98765 43210',
            email: 'simran.k@example.com'
          }
        ]
      },
      {
        roomNo: '104',
        type: 'Suite',
        cap: 4,
        bookings: [
          {
            id: 'BK-BLK1',
            bookingNo: 'BLK-01',
            guestName: 'Blocked (Maintenance)',
            roomNo: '104',
            roomType: 'Suite',
            status: 'Blocked',
            source: 'Internal Hold',
            startDay: 0,
            span: 2,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '19 Sep 2026 (Fri)',
            nights: 1,
            adults: 0,
            children: 0,
            totalAmount: 0,
            advancePaid: 0,
            balance: 0,
            phone: 'Engineering Dept',
            email: 'hvac.service@hotel.com'
          },
          {
            id: 'BK-1056',
            bookingNo: 'BK-1056',
            guestName: 'Pooja Sharma',
            roomNo: '104',
            roomType: 'Suite',
            status: 'Confirmed',
            source: 'Agoda',
            startDay: 3,
            span: 4,
            checkIn: '21 Sep 2026 (Sun)',
            checkOut: '24 Sep 2026 (Wed)',
            nights: 3,
            adults: 3,
            children: 1,
            totalAmount: 20000,
            advancePaid: 10000,
            balance: 10000,
            phone: '+91 97654 33211',
            email: 'pooja.sharma@example.com'
          }
        ]
      },
      {
        roomNo: '105',
        type: 'Deluxe',
        cap: 2,
        bookings: [
          {
            id: 'BK-1057',
            bookingNo: 'BK-1057',
            guestName: 'Vikas Gupta',
            roomNo: '105',
            roomType: 'Deluxe',
            status: 'Checked-in',
            source: 'Direct Web',
            startDay: 1,
            span: 4,
            checkIn: '19 Sep 2026 (Fri)',
            checkOut: '22 Sep 2026 (Mon)',
            nights: 3,
            adults: 2,
            children: 0,
            totalAmount: 10000,
            advancePaid: 5000,
            balance: 5000,
            phone: '+91 96541 22908',
            email: 'vikas.g@example.com'
          },
          {
            id: 'BK-1058',
            bookingNo: 'BK-1058',
            guestName: 'Arjun Kapoor',
            roomNo: '105',
            roomType: 'Deluxe',
            status: 'Reserved',
            source: 'OTA Expedia',
            startDay: 5,
            span: 3,
            checkIn: '23 Sep 2026 (Tue)',
            checkOut: '25 Sep 2026 (Thu)',
            nights: 2,
            adults: 2,
            children: 0,
            totalAmount: 7500,
            advancePaid: 2500,
            balance: 5000,
            phone: '+91 98112 33490',
            email: 'arjun.k@example.com'
          }
        ]
      },
      {
        roomNo: '106',
        type: 'Standard',
        cap: 2,
        bookings: [
          {
            id: 'BK-1059',
            bookingNo: 'BK-1059',
            guestName: 'Ramesh Yadav',
            roomNo: '106',
            roomType: 'Standard',
            status: 'Tentative',
            source: 'Phone Inquiry',
            startDay: 0,
            span: 4,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '21 Sep 2026 (Sun)',
            nights: 3,
            adults: 2,
            children: 0,
            totalAmount: 7200,
            advancePaid: 0,
            balance: 7200,
            phone: '+91 94551 12340',
            email: 'ramesh.yadav@example.com'
          },
          {
            id: 'BK-1060',
            bookingNo: 'BK-1060',
            guestName: 'Deepak Patel',
            roomNo: '106',
            roomType: 'Standard',
            status: 'Checked-in',
            source: 'Walk-in',
            startDay: 4,
            span: 4,
            checkIn: '22 Sep 2026 (Mon)',
            checkOut: '25 Sep 2026 (Thu)',
            nights: 3,
            adults: 1,
            children: 0,
            totalAmount: 7200,
            advancePaid: 7200,
            balance: 0,
            phone: '+91 99001 44552',
            email: 'deepak.patel@example.com'
          }
        ]
      }
    ]
  },
  {
    id: 'first',
    name: 'First Floor',
    roomsCount: 6,
    rooms: [
      {
        roomNo: '201',
        type: 'Executive',
        cap: 2,
        bookings: [
          {
            id: 'BK-2051',
            bookingNo: 'BK-2051',
            guestName: 'Sunil Mehta',
            roomNo: '201',
            roomType: 'Executive',
            status: 'Confirmed',
            source: 'Direct Phone',
            startDay: 0,
            span: 4,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '21 Sep 2026 (Sun)',
            nights: 3,
            adults: 2,
            children: 0,
            totalAmount: 14000,
            advancePaid: 7000,
            balance: 7000,
            phone: '+91 98200 44556',
            email: 'sunil.mehta@example.com'
          },
          {
            id: 'BK-2052',
            bookingNo: 'BK-2052',
            guestName: 'Aditi Rao',
            roomNo: '201',
            roomType: 'Executive',
            status: 'Checked-out',
            source: 'MakeMyTrip',
            startDay: 4,
            span: 4,
            checkIn: '22 Sep 2026 (Mon)',
            checkOut: '25 Sep 2026 (Thu)',
            nights: 3,
            adults: 2,
            children: 0,
            totalAmount: 14000,
            advancePaid: 14000,
            balance: 0,
            phone: '+91 97123 99881',
            email: 'aditi.rao@example.com'
          }
        ]
      },
      {
        roomNo: '202',
        type: 'Suite',
        cap: 4,
        bookings: [
          {
            id: 'BK-2053',
            bookingNo: 'BK-2053',
            guestName: 'Sanjay Singhania',
            roomNo: '202',
            roomType: 'Suite',
            status: 'Confirmed',
            source: 'Corporate VIP',
            startDay: 1,
            span: 5,
            checkIn: '19 Sep 2026 (Fri)',
            checkOut: '23 Sep 2026 (Tue)',
            nights: 4,
            adults: 4,
            children: 0,
            totalAmount: 25000,
            advancePaid: 10000,
            balance: 15000,
            phone: '+91 99440 12890',
            email: 'sanjay.s@singhania.com'
          }
        ]
      },
      {
        roomNo: '203',
        type: 'Deluxe',
        cap: 2,
        bookings: [
          {
            id: 'BK-2054',
            bookingNo: 'BK-2054',
            guestName: 'Manish Tiwari',
            roomNo: '203',
            roomType: 'Deluxe',
            status: 'Reserved',
            source: 'Walk-in',
            startDay: 0,
            span: 3,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '20 Sep 2026 (Sat)',
            nights: 2,
            adults: 2,
            children: 0,
            totalAmount: 7500,
            advancePaid: 2500,
            balance: 5000,
            phone: '+91 95432 11987',
            email: 'manish.t@example.com'
          },
          {
            id: 'BK-BLK2',
            bookingNo: 'BLK-02',
            guestName: 'Blocked (VIP Hold)',
            roomNo: '203',
            roomType: 'Deluxe',
            status: 'Blocked',
            source: 'General Manager Hold',
            startDay: 3,
            span: 3,
            checkIn: '21 Sep 2026 (Sun)',
            checkOut: '23 Sep 2026 (Tue)',
            nights: 2,
            adults: 0,
            children: 0,
            totalAmount: 0,
            advancePaid: 0,
            balance: 0,
            phone: 'GM Desk',
            email: 'gm@hotel.com'
          }
        ]
      },
      {
        roomNo: '204',
        type: 'Family Room',
        cap: 4,
        bookings: [
          {
            id: 'BK-2055',
            bookingNo: 'BK-2055',
            guestName: 'Dr. Ananya Roy',
            roomNo: '204',
            roomType: 'Family Room',
            status: 'Confirmed',
            source: 'Direct Web',
            startDay: 0,
            span: 6,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '23 Sep 2026 (Tue)',
            nights: 5,
            adults: 3,
            children: 1,
            totalAmount: 24000,
            advancePaid: 12000,
            balance: 12000,
            phone: '+91 98300 55678',
            email: 'ananya.roy@example.com'
          }
        ]
      },
      {
        roomNo: '205',
        type: 'Standard',
        cap: 2,
        bookings: [
          {
            id: 'BK-2056',
            bookingNo: 'BK-2056',
            guestName: 'Gaurav Chopra',
            roomNo: '205',
            roomType: 'Standard',
            status: 'Checked-in',
            source: 'Booking.com',
            startDay: 2,
            span: 5,
            checkIn: '20 Sep 2026 (Sat)',
            checkOut: '24 Sep 2026 (Wed)',
            nights: 4,
            adults: 2,
            children: 0,
            totalAmount: 9000,
            advancePaid: 5000,
            balance: 4000,
            phone: '+91 99201 33412',
            email: 'gaurav.c@example.com'
          }
        ]
      },
      {
        roomNo: '206',
        type: 'Deluxe',
        cap: 2,
        bookings: [
          {
            id: 'BK-2057',
            bookingNo: 'BK-2057',
            guestName: 'Rohan Bakshi',
            roomNo: '206',
            roomType: 'Deluxe',
            status: 'Confirmed',
            source: 'MakeMyTrip',
            startDay: 0,
            span: 5,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '22 Sep 2026 (Mon)',
            nights: 4,
            adults: 2,
            children: 0,
            totalAmount: 12500,
            advancePaid: 6000,
            balance: 6500,
            phone: '+91 97890 12345',
            email: 'rohan.b@example.com'
          }
        ]
      }
    ]
  },
  {
    id: 'second',
    name: 'Second Floor',
    roomsCount: 6,
    rooms: [
      {
        roomNo: '301',
        type: 'Suite',
        cap: 4,
        bookings: [
          {
            id: 'BK-3051',
            bookingNo: 'BK-3051',
            guestName: 'Kunal Shah',
            roomNo: '301',
            roomType: 'Suite',
            status: 'Confirmed',
            source: 'Direct VIP',
            startDay: 0,
            span: 4,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '21 Sep 2026 (Sun)',
            nights: 3,
            adults: 2,
            children: 0,
            totalAmount: 20000,
            advancePaid: 10000,
            balance: 10000,
            phone: '+91 98221 66789',
            email: 'kunal.shah@example.com'
          },
          {
            id: 'BK-3052',
            bookingNo: 'BK-3052',
            guestName: 'Vivek Oberoi',
            roomNo: '301',
            roomType: 'Suite',
            status: 'Reserved',
            source: 'Corporate',
            startDay: 4,
            span: 4,
            checkIn: '22 Sep 2026 (Mon)',
            checkOut: '25 Sep 2026 (Thu)',
            nights: 3,
            adults: 2,
            children: 1,
            totalAmount: 20000,
            advancePaid: 5000,
            balance: 15000,
            phone: '+91 98450 77123',
            email: 'vivek.o@example.com'
          }
        ]
      },
      {
        roomNo: '302',
        type: 'Executive',
        cap: 2,
        bookings: [
          {
            id: 'BK-3053',
            bookingNo: 'BK-3053',
            guestName: 'Tarun Bajaj',
            roomNo: '302',
            roomType: 'Executive',
            status: 'Checked-in',
            source: 'Direct Phone',
            startDay: 1,
            span: 4,
            checkIn: '19 Sep 2026 (Fri)',
            checkOut: '22 Sep 2026 (Mon)',
            nights: 3,
            adults: 2,
            children: 0,
            totalAmount: 14000,
            advancePaid: 7000,
            balance: 7000,
            phone: '+91 97110 33890',
            email: 'tarun.bajaj@example.com'
          }
        ]
      },
      {
        roomNo: '303',
        type: 'Deluxe',
        cap: 2,
        bookings: [
          {
            id: 'BK-3054',
            bookingNo: 'BK-3054',
            guestName: 'Pradeep Kumar',
            roomNo: '303',
            roomType: 'Deluxe',
            status: 'Confirmed',
            source: 'Booking.com',
            startDay: 0,
            span: 3,
            checkIn: '18 Sep 2026 (Thu)',
            checkOut: '20 Sep 2026 (Sat)',
            nights: 2,
            adults: 2,
            children: 0,
            totalAmount: 7500,
            advancePaid: 3000,
            balance: 4500,
            phone: '+91 94112 55432',
            email: 'pradeep.k@example.com'
          },
          {
            id: 'BK-3055',
            bookingNo: 'BK-3055',
            guestName: 'Meera Nair',
            roomNo: '303',
            roomType: 'Deluxe',
            status: 'Confirmed',
            source: 'Direct Web',
            startDay: 3,
            span: 5,
            checkIn: '21 Sep 2026 (Sun)',
            checkOut: '25 Sep 2026 (Thu)',
            nights: 4,
            adults: 2,
            children: 0,
            totalAmount: 12500,
            advancePaid: 5000,
            balance: 7500,
            phone: '+91 98401 22334',
            email: 'meera.nair@example.com'
          }
        ]
      }
    ]
  }
];

// Sequential Keyboard Navigation Levels (Top-to-Bottom)
const LEVEL_0_ACTIONS = 0;
const LEVEL_1_FILTERS = 1;
const LEVEL_2_GRID = 2;
const LEVEL_3_SIDEBAR = 3;

const LEVEL_NAMES = ['Level 0: Actions', 'Level 1: Filters', 'Level 2: Grid Rows', 'Level 3: Sidebar'];

const TOP_ACTION_KEYS = ['new-booking', 'corporate-booking', 'walkin', 'group-booking', 'more-actions'];
const FILTER_KEYS = ['date-range', 'view-by', 'floor', 'type', 'status', 'search'];
const SIDEBAR_ACTION_KEYS = ['view-details', 'modify', 'cancel'];

// High-Visibility Active Cursor Focus Class
const FOCUS_CLASS =
  'outline-none ring-2 ring-blue-500 ring-offset-1 ring-offset-white shadow-xs transition-all duration-100 relative z-20';

// Floating Tactile Badge Pill
const FocusBadge = ({ label = '' }) => {
  if (!label) return null;
  return (
    <span className="absolute -top-2 -right-1.5 bg-blue-600 text-white text-[8px] font-bold px-1 py-0.2 rounded shadow-xs uppercase tracking-wider pointer-events-none select-none z-30 opacity-90">
      {label}
    </span>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ReservationCalendarModule() {
  const navigate = useNavigate();
  const { setActiveModal, notify } = useHotelContext();

  // Navigation Levels State (Ordered Vertical Linear Map)
  const [currentLevel, setCurrentLevel] = useState(LEVEL_2_GRID);
  const [topActionIdx, setTopActionIdx] = useState(0);
  const [filterIdx, setFilterIdx] = useState(0);
  const [roomRowIdx, setRoomRowIdx] = useState(2); // Default: Room 103 (index 2)
  const [roomBookingIdx, setRoomBookingIdx] = useState(0); // Booking block inside row
  const [sidebarActionIdx, setSidebarActionIdx] = useState(0);

  // Selected Booking State
  const [selectedBookingId, setSelectedBookingId] = useState('BK-1053'); // Default: Simran Kaur in Room 103
  const [activeRowNo, setActiveRowNo] = useState('103');

  // Filter States
  const [dateRange, setDateRange] = useState({ start: '18-09-2026 Thu', end: '25-09-2026 Fri' });
  const [viewBy, setViewBy] = useState('Room Wise');
  const [floorFilter, setFloorFilter] = useState('All Floors');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown & Modal States
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [actionNotice, setActionNotice] = useState(null);

  // Collapsed floors tracker
  const [collapsedFloors, setCollapsedFloors] = useState({});

  // Refs for focusing & scrolling elements
  const searchInputRef = useRef(null);
  const containerRef = useRef(null);

  // Spatial Navigation Hook for DOM-driven Arrow Key navigation
  useSpatialNavigation(containerRef, !detailsModalOpen);


  // Flatten visible rooms based on filters and accordions
  const visibleRooms = useMemo(() => {
    const list = [];
    INITIAL_FLOORS.forEach((floor) => {
      if (floorFilter !== 'All Floors' && floor.name !== floorFilter) {
        return;
      }
      if (collapsedFloors[floor.id]) {
        return;
      }

      floor.rooms.forEach((room) => {
        if (typeFilter !== 'All Types' && room.type !== typeFilter) {
          return;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchRoom = room.roomNo.toLowerCase().includes(q);
          const matchBooking = room.bookings.some(
            (b) =>
              b.guestName.toLowerCase().includes(q) ||
              b.bookingNo.toLowerCase().includes(q) ||
              b.phone?.toLowerCase().includes(q)
          );
          if (!matchRoom && !matchBooking) return;
        }

        if (statusFilter !== 'All Status') {
          const hasStatus = room.bookings.some((b) => b.status === statusFilter);
          if (!hasStatus) return;
        }

        list.push({ ...room, floorId: floor.id, floorName: floor.name });
      });
    });
    return list;
  }, [floorFilter, typeFilter, statusFilter, searchQuery, collapsedFloors]);

  // All bookings map for quick lookup
  const allBookingsMap = useMemo(() => {
    const map = new Map();
    INITIAL_FLOORS.forEach((floor) => {
      floor.rooms.forEach((room) => {
        room.bookings.forEach((b) => {
          map.set(b.id, b);
        });
      });
    });
    return map;
  }, []);

  // Currently selected booking object
  const selectedBooking = useMemo(() => {
    return allBookingsMap.get(selectedBookingId) || null;
  }, [allBookingsMap, selectedBookingId]);

  // Flash action notification banner
  const triggerNotice = useCallback((msg) => {
    setActionNotice(msg);
    if (notify) notify(msg);
    setTimeout(() => {
      setActionNotice(null);
    }, 3200);
  }, [notify]);

  // Actions
  const handleNewBooking = useCallback(() => {
    navigate('/new-reservation');
  }, [navigate]);

  const handleCorporateBooking = useCallback(() => {
    navigate('/corporate-booking');
  }, [navigate]);

  const handleWalkIn = useCallback(() => {
    if (setActiveModal) {
      setActiveModal('CHECK_IN');
    } else {
      triggerNotice('Opening Walk-in Check-in Form (F4)...');
    }
  }, [setActiveModal, triggerNotice]);

  const handleGroupBooking = useCallback(() => {
    triggerNotice('Group Booking Matrix Initialized (F6)');
  }, [triggerNotice]);

  const handleFocusSearch = useCallback(() => {
    setCurrentLevel(LEVEL_1_FILTERS);
    setFilterIdx(5); // Search input
    setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }, 50);
  }, []);

  const handleModifyBooking = useCallback(() => {
    if (!selectedBooking) return;
    triggerNotice(`Modifying Reservation: ${selectedBooking.bookingNo} (${selectedBooking.guestName})`);
  }, [selectedBooking, triggerNotice]);

  const handleCancelBooking = useCallback(() => {
    if (!selectedBooking) return;
    triggerNotice(`Cancellation Requested for: ${selectedBooking.bookingNo} (${selectedBooking.guestName})`);
  }, [selectedBooking, triggerNotice]);

  const handleViewDetails = useCallback(() => {
    if (selectedBooking) {
      setDetailsModalOpen(true);
    }
  }, [selectedBooking]);

  const toggleFloor = useCallback((floorId) => {
    setCollapsedFloors((prev) => ({
      ...prev,
      [floorId]: !prev[floorId]
    }));
  }, []);

  // Sync active booking when room row changes
  useEffect(() => {
    if (visibleRooms.length === 0) return;
    const clampedRowIdx = Math.max(0, Math.min(roomRowIdx, visibleRooms.length - 1));
    const currRoom = visibleRooms[clampedRowIdx];
    if (currRoom) {
      setActiveRowNo(currRoom.roomNo);
      if (currRoom.bookings.length > 0) {
        const clampedBIdx = Math.max(0, Math.min(roomBookingIdx, currRoom.bookings.length - 1));
        const activeB = currRoom.bookings[clampedBIdx];
        if (activeB) {
          setSelectedBookingId(activeB.id);
        }
      }
    }
  }, [roomRowIdx, roomBookingIdx, visibleRooms]);

  // DOM FOCUS SYNC & AUTO SCROLL (Smooth centering & active element focus)
  useEffect(() => {
    let targetSelector = null;

    if (currentLevel === LEVEL_0_ACTIONS) {
      targetSelector = `[data-nav-id="top-action-${TOP_ACTION_KEYS[topActionIdx]}"]`;
    } else if (currentLevel === LEVEL_1_FILTERS) {
      targetSelector = `[data-nav-id="filter-${FILTER_KEYS[filterIdx]}"]`;
    } else if (currentLevel === LEVEL_2_GRID) {
      const activeRoom = visibleRooms[roomRowIdx];
      if (activeRoom) {
        if (activeRoom.bookings && activeRoom.bookings.length > 0) {
          const clampedBIdx = Math.max(0, Math.min(roomBookingIdx, activeRoom.bookings.length - 1));
          const activeB = activeRoom.bookings[clampedBIdx] || activeRoom.bookings[0];
          targetSelector = `[data-nav-id="booking-${activeB.id}"]`;
        } else {
          targetSelector = `[data-nav-id="room-row-${activeRoom.roomNo}"]`;
        }
      }
    } else if (currentLevel === LEVEL_3_SIDEBAR) {
      targetSelector = `[data-nav-id="sidebar-action-${SIDEBAR_ACTION_KEYS[sidebarActionIdx]}"]`;
    }

    if (targetSelector) {
      const el = document.querySelector(targetSelector);
      if (el) {
        // 1. Direct DOM Focus Sync
        if (typeof el.focus === 'function' && document.activeElement !== el) {
          el.focus({ preventScroll: true });
        }
        // 2. Smooth Centering Viewport Scroll
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
  }, [currentLevel, topActionIdx, filterIdx, roomRowIdx, roomBookingIdx, sidebarActionIdx, visibleRooms]);

  // ============================================================================
  // FOOLPROOF KEYBOARD FOCUS ENGINE (Level 0 -> Level 1 -> Level 2 -> Level 3)
  // ============================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Function Keys (Global, works everywhere)
      if (e.key === 'F2') {
        e.preventDefault();
        handleNewBooking();
        return;
      }
      if (e.altKey && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        handleCorporateBooking();
        return;
      }
      if (e.key === 'F4') {
        e.preventDefault();
        handleWalkIn();
        return;
      }
      if (e.key === 'F5') {
        e.preventDefault(); // Stop native browser page refresh
        handleFocusSearch();
        return;
      }
      if (e.key === 'F6') {
        e.preventDefault();
        handleGroupBooking();
        return;
      }
      if (e.key === 'F7') {
        e.preventDefault();
        handleModifyBooking();
        return;
      }
      if (e.key === 'F8') {
        e.preventDefault();
        handleCancelBooking();
        return;
      }

      // Close modal on Escape
      if (e.key === 'Escape') {
        if (detailsModalOpen) {
          setDetailsModalOpen(false);
          e.preventDefault();
          return;
        }
        if (showMoreActions) {
          setShowMoreActions(false);
          e.preventDefault();
          return;
        }
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
          setCurrentLevel(LEVEL_2_GRID);
          e.preventDefault();
          return;
        }
      }

      // 2. TAB / Shift+TAB: Cycle cleanly between Levels (0 -> 1 -> 2 -> 3)
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          setCurrentLevel((prev) => (prev - 1 + 4) % 4);
        } else {
          setCurrentLevel((prev) => (prev + 1) % 4);
        }
        return;
      }

      // 3. ENTER KEY: Trigger focused action or inspect selected booking block
      if (e.key === 'Enter') {
        const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
        if (!isInput) {
          e.preventDefault();
          if (currentLevel === LEVEL_0_ACTIONS) {
            const actionKey = TOP_ACTION_KEYS[topActionIdx];
            if (actionKey === 'new-booking') handleNewBooking();
            else if (actionKey === 'corporate-booking') handleCorporateBooking();
            else if (actionKey === 'walkin') handleWalkIn();
            else if (actionKey === 'group-booking') handleGroupBooking();
            else if (actionKey === 'more-actions') setShowMoreActions((p) => !p);
          } else if (currentLevel === LEVEL_1_FILTERS) {
            if (filterIdx === 5) {
              searchInputRef.current?.focus();
            } else {
              triggerNotice(`Filter selected: ${FILTER_KEYS[filterIdx]}`);
            }
          } else if (currentLevel === LEVEL_2_GRID) {
            handleViewDetails();
          } else if (currentLevel === LEVEL_3_SIDEBAR) {
            const actionKey = SIDEBAR_ACTION_KEYS[sidebarActionIdx];
            if (actionKey === 'view-details') handleViewDetails();
            else if (actionKey === 'modify') handleModifyBooking();
            else if (actionKey === 'cancel') handleCancelBooking();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentLevel,
    topActionIdx,
    filterIdx,
    roomRowIdx,
    roomBookingIdx,
    sidebarActionIdx,
    visibleRooms,
    detailsModalOpen,
    showMoreActions,
    handleNewBooking,
    handleCorporateBooking,
    handleWalkIn,
    handleGroupBooking,
    handleFocusSearch,
    handleModifyBooking,
    handleCancelBooking,
    handleViewDetails,
    triggerNotice
  ]);

  // Focus Tester Helper Functions
  const isItemFocused = (level, keyOrIdx) => {
    if (currentLevel !== level) return false;
    if (level === LEVEL_0_ACTIONS) return TOP_ACTION_KEYS[topActionIdx] === keyOrIdx;
    if (level === LEVEL_1_FILTERS) return FILTER_KEYS[filterIdx] === keyOrIdx;
    if (level === LEVEL_3_SIDEBAR) return SIDEBAR_ACTION_KEYS[sidebarActionIdx] === keyOrIdx;
    return false;
  };

  const getFocusRing = (level, keyOrIdx) => {
    return isItemFocused(level, keyOrIdx) ? FOCUS_CLASS : '';
  };

  return (
    <div ref={containerRef} className="-m-5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-3 gap-2.5 font-sans text-slate-800">
      {/* Toast Notification Banner */}
      {actionNotice && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* =========================================================================
       * 1. TOP HEADER & LEVEL 0 ACTION BUTTONS (overflow-visible to prevent clipping)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-2 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-visible shrink-0">
        <div>
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1 font-medium">
            <span className="hover:text-slate-700 cursor-pointer">Home</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="hover:text-slate-700 cursor-pointer">Front Desk</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-slate-900 font-semibold">Reservation Calendar</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Reservation Calendar
            <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Tape Chart
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View and manage all reservations at a glance
          </p>
        </div>

        {/* Level 0: Top Action Buttons */}
        <div className="flex items-center gap-2 relative overflow-visible select-none">
          {/* 1. Primary Individual Booking (F2) */}
          <button
            type="button"
            data-nav-id="top-action-new-booking"
            tabIndex={0}
            onClick={handleNewBooking}
            onFocus={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(0);
            }}
            onMouseEnter={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(0);
            }}
            className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ring-2 ring-blue-600/20 ${getFocusRing(
              LEVEL_0_ACTIONS,
              'new-booking'
            )}`}
            title="Create New Reservation Wizard (F2)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Booking</span>
            <kbd className="bg-white/20 border border-white/30 text-[10px] font-bold text-white px-1.5 py-0.2 rounded shadow-2xs">
              F2
            </kbd>
            {isItemFocused(LEVEL_0_ACTIONS, 'new-booking') && <FocusBadge />}
          </button>

          {/* 2. Corporate B2B Booking (Alt+C) - Now directly beside New Booking */}
          <button
            type="button"
            data-nav-id="top-action-corporate-booking"
            tabIndex={0}
            onClick={handleCorporateBooking}
            onFocus={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(1);
            }}
            onMouseEnter={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(1);
            }}
            className={`bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/90 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${getFocusRing(
              LEVEL_0_ACTIONS,
              'corporate-booking'
            )}`}
            title="Corporate & B2B Ledger Booking (Alt+C)"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Corporate Booking</span>
            <kbd className="bg-white border border-indigo-200 text-[10px] font-bold text-indigo-600 px-1.5 py-0.2 rounded shadow-2xs">
              Alt+C
            </kbd>
            {isItemFocused(LEVEL_0_ACTIONS, 'corporate-booking') && <FocusBadge />}
          </button>

          {/* 3. Walk-in Booking (F4) */}
          <button
            type="button"
            data-nav-id="top-action-walkin"
            tabIndex={0}
            onClick={handleWalkIn}
            onFocus={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(2);
            }}
            onMouseEnter={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(2);
            }}
            className={`bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${getFocusRing(
              LEVEL_0_ACTIONS,
              'walkin'
            )}`}
            title="Quick Walk-In Entry (F4)"
          >
            <User className="w-3.5 h-3.5" />
            <span>Walk-in</span>
            <kbd className="bg-white/20 border border-white/30 text-[10px] font-bold text-white px-1.5 py-0.2 rounded shadow-2xs">
              F4
            </kbd>
            {isItemFocused(LEVEL_0_ACTIONS, 'walkin') && <FocusBadge />}
          </button>

          {/* 4. Group Booking (F6) */}
          <button
            type="button"
            data-nav-id="top-action-group-booking"
            tabIndex={0}
            onClick={handleGroupBooking}
            onFocus={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(3);
            }}
            onMouseEnter={() => {
              setCurrentLevel(LEVEL_0_ACTIONS);
              setTopActionIdx(3);
            }}
            className={`bg-amber-600 hover:bg-amber-700 text-white font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${getFocusRing(
              LEVEL_0_ACTIONS,
              'group-booking'
            )}`}
            title="Group / Tour Operator Booking (F6)"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Group Booking</span>
            <kbd className="bg-white/20 border border-white/30 text-[10px] font-bold text-white px-1.5 py-0.2 rounded shadow-2xs">
              F6
            </kbd>
            {isItemFocused(LEVEL_0_ACTIONS, 'group-booking') && <FocusBadge />}
          </button>

          {/* 5. More Actions Dropdown */}
          <div className="relative">
            <button
              type="button"
              data-nav-id="top-action-more-actions"
              tabIndex={0}
              onClick={() => setShowMoreActions((p) => !p)}
              onFocus={() => {
                setCurrentLevel(LEVEL_0_ACTIONS);
                setTopActionIdx(4);
              }}
              onMouseEnter={() => {
                setCurrentLevel(LEVEL_0_ACTIONS);
                setTopActionIdx(4);
              }}
              className={`bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${getFocusRing(
                LEVEL_0_ACTIONS,
                'more-actions'
              )}`}
            >
              <span>More Actions</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              {isItemFocused(LEVEL_0_ACTIONS, 'more-actions') && <FocusBadge label="OPEN ▾" />}
            </button>

            {showMoreActions && (
              <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-1 text-xs">
                <button
                  onClick={() => {
                    triggerNotice('Printing Tape Chart View...');
                    setShowMoreActions(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Tape Chart</span>
                </button>
                <button
                  onClick={() => {
                    triggerNotice('Exporting to Excel (CSV)...');
                    setShowMoreActions(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export Spreadsheet</span>
                </button>
                <div className="border-t border-slate-100 my-1" />
                <button
                  onClick={() => {
                    triggerNotice('Running Room Turnover Matrix...');
                    setShowMoreActions(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                >
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  <span>Turnover Matrix</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 2. LEVEL 1: FILTERS & STATUS LEGEND BAR (overflow-visible)
       * ========================================================================= */}
      <div data-form-container="true" className="bg-white border border-slate-200/90 rounded-xl p-2.5 shadow-2xs space-y-2 overflow-visible shrink-0">
        {/* Row 1: Filters & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 overflow-visible">
          <div className="flex flex-wrap items-center gap-2.5 overflow-visible">
            {/* Date Range Dual Input */}
            <div
              data-nav-id="filter-date-range"
              tabIndex={0}
              onFocus={() => {
                setCurrentLevel(LEVEL_1_FILTERS);
                setFilterIdx(0);
              }}
              onClick={() => {
                setCurrentLevel(LEVEL_1_FILTERS);
                setFilterIdx(0);
              }}
              className={`flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-semibold cursor-pointer hover:bg-slate-100 ${getFocusRing(
                LEVEL_1_FILTERS,
                'date-range'
              )}`}
            >
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>{dateRange.start}</span>
              <span className="text-slate-400 font-bold">»</span>
              <span>{dateRange.end}</span>
              {isItemFocused(LEVEL_1_FILTERS, 'date-range') && <FocusBadge label="DATE" />}
            </div>

            {/* View By */}
            <div className="relative overflow-visible">
              <MoliaanSelect
                value={viewBy}
                onChange={(val) => setViewBy(val)}
                onFocus={() => {
                  setCurrentLevel(LEVEL_1_FILTERS);
                  setFilterIdx(1);
                }}
                options={[
                  { value: 'Room Wise', label: 'View By: Room Wise' },
                  { value: 'Category Wise', label: 'View By: Category Wise' },
                  { value: 'Floor Wise', label: 'View By: Floor Wise' },
                ]}
                size="sm"
                className="w-44"
                buttonClassName={getFocusRing(LEVEL_1_FILTERS, 'view-by')}
              />
              {isItemFocused(LEVEL_1_FILTERS, 'view-by') && <FocusBadge label="SELECT" />}
            </div>

            {/* Floor Filter */}
            <div className="relative overflow-visible">
              <MoliaanSelect
                value={floorFilter}
                onChange={(val) => setFloorFilter(val)}
                onFocus={() => {
                  setCurrentLevel(LEVEL_1_FILTERS);
                  setFilterIdx(2);
                }}
                options={[
                  { value: 'All Floors', label: 'Floor: All Floors' },
                  { value: 'Ground Floor', label: 'Floor: Ground Floor' },
                  { value: 'First Floor', label: 'Floor: First Floor' },
                  { value: 'Second Floor', label: 'Floor: Second Floor' },
                ]}
                size="sm"
                className="w-40"
                buttonClassName={getFocusRing(LEVEL_1_FILTERS, 'floor')}
              />
              {isItemFocused(LEVEL_1_FILTERS, 'floor') && <FocusBadge label="FLOOR" />}
            </div>

            {/* Room Type Filter */}
            <div className="relative overflow-visible">
              <MoliaanSelect
                value={typeFilter}
                onChange={(val) => setTypeFilter(val)}
                onFocus={() => {
                  setCurrentLevel(LEVEL_1_FILTERS);
                  setFilterIdx(3);
                }}
                options={[
                  { value: 'All Types', label: 'Room Type: All Types' },
                  { value: 'Deluxe', label: 'Deluxe' },
                  { value: 'Executive', label: 'Executive' },
                  { value: 'Suite', label: 'Suite' },
                  { value: 'Standard', label: 'Standard' },
                  { value: 'Family Room', label: 'Family Room' },
                ]}
                size="sm"
                className="w-44"
                buttonClassName={getFocusRing(LEVEL_1_FILTERS, 'type')}
              />
              {isItemFocused(LEVEL_1_FILTERS, 'type') && <FocusBadge label="TYPE" />}
            </div>

            {/* Status Filter */}
            <div className="relative overflow-visible">
              <MoliaanSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                onFocus={() => {
                  setCurrentLevel(LEVEL_1_FILTERS);
                  setFilterIdx(4);
                }}
                options={[
                  { value: 'All Status', label: 'Status: All Status' },
                  'Confirmed',
                  'Checked-in',
                  'Checked-out',
                  'Reserved',
                  'Blocked',
                  'Maintenance',
                  'Tentative',
                ]}
                size="sm"
                className="w-40"
                buttonClassName={getFocusRing(LEVEL_1_FILTERS, 'status')}
              />
              {isItemFocused(LEVEL_1_FILTERS, 'status') && <FocusBadge label="STATUS" />}
            </div>
          </div>

          {/* Search Input with F5 badge */}
          <div className="relative w-full sm:w-72 overflow-visible">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              data-nav-id="filter-search"
              tabIndex={0}
              type="text"
              placeholder="Search guest / booking no. (F5)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                setCurrentLevel(LEVEL_1_FILTERS);
                setFilterIdx(5);
              }}
              className={`w-full bg-white border border-slate-300 rounded-lg text-xs py-1.5 pl-8 pr-10 text-slate-800 placeholder-slate-400 focus:border-blue-600 ${getFocusRing(
                LEVEL_1_FILTERS,
                'search'
              )}`}
            />
            <kbd className="absolute right-2 top-1.5 text-[10px] bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-500 font-mono">
              F5
            </kbd>
            {isItemFocused(LEVEL_1_FILTERS, 'search') && <FocusBadge label="SEARCH" />}
          </div>
        </div>

        {/* Row 2: Legend & Navigation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 text-xs">
          {/* Status Color Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mr-1">
              Legend:
            </span>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <div
                key={key}
                onClick={() => setStatusFilter((p) => (p === key ? 'All Status' : key))}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-all ${
                  config.pillBg
                } ${config.pillText} border ${config.pillBorder} ${
                  statusFilter === key ? 'ring-2 ring-blue-600 ring-offset-1' : ''
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${config.bg}`} />
                <span>{config.label}</span>
              </div>
            ))}
          </div>

          {/* Date Step Controls (Today, <, >) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setDateRange({ start: '18-09-2026 Thu', end: '25-09-2026 Fri' });
                triggerNotice('Reset calendar view to Today (18 Sep 2026)');
              }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-2.5 py-1 rounded-md font-semibold border border-slate-200 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => triggerNotice('Stepped backward 7 days')}
              className="p-1 hover:bg-slate-100 rounded border border-slate-200 text-slate-600 transition-colors"
              title="Previous Week"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => triggerNotice('Stepped forward 7 days')}
              className="p-1 hover:bg-slate-100 rounded border border-slate-200 text-slate-600 transition-colors"
              title="Next Week"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 3. LEVEL 2: TIMELINE GANTT GRID & LEVEL 3: SIDEBAR (overflow-visible)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-3 items-stretch overflow-hidden">
        {/* Left Column (xl:col-span-9): Timeline Gantt Grid (Level 2) */}
        <div className="xl:col-span-9 h-full bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col">
          <div className="flex-1 overflow-x-auto overflow-y-auto min-w-[760px] py-1 px-0.5">
            {/* Grid Header Row */}
            <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 select-none">
              <div className="col-span-4 grid grid-cols-8 border-r border-slate-200">
                <div className="col-span-4 px-3 py-2.5 font-bold text-slate-700">Room</div>
                <div className="col-span-3 px-2 py-2.5 font-bold text-slate-700">Type</div>
                <div className="col-span-1 px-1 py-2.5 font-bold text-slate-700 text-center">Cap.</div>
              </div>

              {/* Date Columns: 8 days */}
              <div className="col-span-8 grid grid-cols-8 divide-x divide-slate-200">
                {DATES.map((d) => (
                  <div
                    key={d.id}
                    className={`py-2 text-center transition-colors ${
                      d.isToday
                        ? 'bg-blue-600 text-white font-bold shadow-xs'
                        : 'text-slate-700 font-medium hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="text-[11px] leading-tight font-extrabold">{d.day} {d.month}</div>
                    <div className={`text-[10px] uppercase tracking-wider ${d.isToday ? 'text-blue-100' : 'text-slate-500'}`}>
                      {d.weekday}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Floor Sections & Room Rows */}
            <div className="divide-y divide-slate-200">
              {visibleRooms.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No rooms or reservations match the selected filters.
                </div>
              ) : (
                visibleRooms.map((room, roomIdx) => {
                  const isCurrentRow = currentLevel === LEVEL_2_GRID && roomRowIdx === roomIdx;
                  const isRowSelected = activeRowNo === room.roomNo;

                  return (
                    <div
                      key={room.roomNo}
                      data-nav-id={`room-row-${room.roomNo}`}
                      tabIndex={-1}
                      onClick={() => {
                        setCurrentLevel(LEVEL_2_GRID);
                        setRoomRowIdx(roomIdx);
                        setRoomBookingIdx(0);
                        setActiveRowNo(room.roomNo);
                        if (room.bookings.length > 0) {
                          setSelectedBookingId(room.bookings[0].id);
                        }
                      }}
                      className={`grid grid-cols-12 min-h-[46px] transition-colors relative ${
                        isCurrentRow
                          ? 'border-l-4 border-l-blue-600 bg-blue-50/80 shadow-xs z-20'
                          : isRowSelected
                          ? 'bg-blue-50/50 border-l-4 border-l-blue-400'
                          : 'hover:bg-slate-50/50'
                      }`}
                    >
                      {/* Left Meta Cell */}
                      <div className="col-span-4 grid grid-cols-8 border-r border-slate-200 items-center text-xs py-1.5 cursor-pointer select-none">
                        <div className="col-span-4 px-3 flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isCurrentRow ? 'bg-blue-600 ring-2 ring-blue-300' : 'bg-slate-400'
                            }`}
                          />
                          <span
                            className={`font-black tracking-tight ${
                              isCurrentRow
                                ? 'text-blue-900 bg-blue-100/90 px-1.5 py-0.5 rounded font-mono'
                                : 'text-slate-900'
                            }`}
                          >
                            {room.roomNo}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                            ({room.floorName?.replace(' Floor', '')})
                          </span>
                        </div>
                        <div className="col-span-3 px-2 text-slate-600 text-[11px] font-medium truncate">
                          {room.type}
                        </div>
                        <div className="col-span-1 px-1 text-center flex items-center justify-center gap-0.5 text-slate-500 font-semibold text-[11px]">
                          <Users className="w-3 h-3 text-slate-400" />
                          <span>{room.cap}</span>
                        </div>
                      </div>

                      {/* Timeline Canvas (8 cols = 8 dates) */}
                      <div className="col-span-8 relative grid grid-cols-8 divide-x divide-slate-100 items-center p-1 overflow-visible">
                        {/* Background date cells */}
                        {DATES.map((d) => (
                          <div
                            key={d.id}
                            className={`h-full min-h-[38px] ${
                              d.isToday ? 'bg-blue-50/20' : ''
                            }`}
                          />
                        ))}

                        {/* Booking Bars */}
                        <div className="absolute inset-x-1 inset-y-1 grid grid-cols-8 gap-1 items-center pointer-events-none overflow-visible">
                          {room.bookings.map((b, bIdx) => {
                            const isThisBookingActive =
                              isCurrentRow && roomBookingIdx === bIdx;
                            const isSelectedInSidebar = selectedBookingId === b.id;
                            const config = STATUS_CONFIG[b.status] || STATUS_CONFIG.Confirmed;

                            const colStart = b.startDay + 1;
                            const colSpan = Math.min(b.span, 8 - b.startDay);

                            return (
                              <div
                                key={b.id}
                                data-nav-id={`booking-${b.id}`}
                                tabIndex={0}
                                onFocus={() => {
                                  setCurrentLevel(LEVEL_2_GRID);
                                  setRoomRowIdx(roomIdx);
                                  setRoomBookingIdx(bIdx);
                                  setSelectedBookingId(b.id);
                                  setActiveRowNo(room.roomNo);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleViewDetails();
                                  }
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentLevel(LEVEL_2_GRID);
                                  setRoomRowIdx(roomIdx);
                                  setRoomBookingIdx(bIdx);
                                  setSelectedBookingId(b.id);
                                  setActiveRowNo(room.roomNo);
                                }}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  handleViewDetails();
                                }}
                                style={{
                                  gridColumnStart: colStart,
                                  gridColumnEnd: `span ${colSpan}`
                                }}
                                className={`pointer-events-auto h-7 rounded-md px-2 flex items-center justify-between text-xs font-semibold cursor-pointer select-none border ${
                                  config.bg
                                } ${config.text} ${config.border} ${config.hover} ${
                                  isSelectedInSidebar ? 'shadow-md ring-2 ring-slate-900/40' : 'shadow-2xs'
                                } ${isThisBookingActive ? FOCUS_CLASS : ''}`}
                              >
                                <div className="flex items-center gap-1.5 truncate">
                                  <span className="font-bold truncate">{b.guestName}</span>
                                  <span className="text-[10px] opacity-80 hidden sm:inline">
                                    · {b.nights}n
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono bg-black/20 px-1 rounded opacity-90 hidden md:inline">
                                  {b.bookingNo}
                                </span>
                                {isThisBookingActive && <FocusBadge label="ENTER ↵" />}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column (xl:col-span-3): Selected Reservation Details (Level 3) */}
        <div className="xl:col-span-3 h-full flex flex-col gap-2.5 overflow-hidden">
          {/* Top Mini Calendar Widget */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800">September 2026</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => triggerNotice('Previous month')}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => triggerNotice('Next month')}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Mini Calendar Day Matrix */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-1">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-700">
              <span className="text-slate-300 py-0.5">30</span>
              <span className="text-slate-300 py-0.5">31</span>
              {[...Array(30)].map((_, i) => {
                const day = i + 1;
                const isSelectedDay = day === 18;
                const isTimelineSpan = day >= 18 && day <= 22;

                return (
                  <span
                    key={day}
                    onClick={() => triggerNotice(`Selected Date: ${day} Sep 2026`)}
                    className={`py-0.5 cursor-pointer rounded-full transition-colors flex items-center justify-center ${
                      isSelectedDay
                        ? 'bg-blue-600 text-white font-bold shadow-xs'
                        : isTimelineSpan
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'hover:bg-slate-100'
                    }`}
                  >
                    {day}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Selected Reservation Details Card */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs space-y-3 overflow-y-auto flex-1 min-h-0">
            {/* Card Header & Status Badges */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Selected Reservation
                </span>
                <span className="text-xs font-black text-slate-900 font-mono">
                  {selectedBooking ? selectedBooking.bookingNo : 'None Selected'}
                </span>
              </div>

              {selectedBooking && (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      STATUS_CONFIG[selectedBooking.status]?.pillBg || 'bg-slate-100'
                    } ${STATUS_CONFIG[selectedBooking.status]?.pillText || 'text-slate-800'}`}
                  >
                    ✓ {selectedBooking.status}
                  </span>
                  <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                    {selectedBooking.source}
                  </span>
                </div>
              )}
            </div>

            {selectedBooking ? (
              <>
                {/* Guest Identity */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
                  <div className="text-sm font-bold text-slate-900 flex items-center justify-between">
                    <span>{selectedBooking.guestName}</span>
                    <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                      Room {selectedBooking.roomNo}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex flex-col gap-0.5">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {selectedBooking.phone || '+91 98765 43210'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      {selectedBooking.email || 'guest@example.com'}
                    </span>
                  </div>
                </div>

                {/* Stay & Room Details */}
                <div className="space-y-2 text-xs divide-y divide-slate-100">
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Room Category</span>
                    <span className="font-semibold text-slate-800">{selectedBooking.roomType}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Check-in Date</span>
                    <span className="font-semibold text-slate-800">{selectedBooking.checkIn}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Check-out Date</span>
                    <span className="font-semibold text-slate-800">{selectedBooking.checkOut}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Duration & Occupancy</span>
                    <span className="font-semibold text-slate-800">
                      {selectedBooking.nights} Nights · {selectedBooking.adults}A, {selectedBooking.children}C
                    </span>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Total Amount</span>
                    <span className="font-bold text-slate-900">
                      ₹ {selectedBooking.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Advance Paid</span>
                    <span className="font-semibold text-emerald-700">
                      - ₹ {selectedBooking.advancePaid.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-1.5 flex items-center justify-between">
                    <span className="font-bold text-slate-900">Balance Due</span>
                    <span className="text-sm font-black text-slate-950">
                      ₹ {selectedBooking.balance.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Level 3: Action Buttons (overflow-visible) */}
                <div className="space-y-2 pt-1 overflow-visible">
                  {/* View Details Enter */}
                  <button
                    data-nav-id="sidebar-action-view-details"
                    tabIndex={0}
                    onClick={handleViewDetails}
                    onFocus={() => {
                      setCurrentLevel(LEVEL_3_SIDEBAR);
                      setSidebarActionIdx(0);
                    }}
                    onMouseEnter={() => {
                      setCurrentLevel(LEVEL_3_SIDEBAR);
                      setSidebarActionIdx(0);
                    }}
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg w-full flex items-center justify-center text-xs shadow-sm gap-2 ${getFocusRing(
                      LEVEL_3_SIDEBAR,
                      'view-details'
                    )}`}
                  >
                    <span>View Details</span>
                    <kbd className="text-[10px] bg-blue-700 px-1.5 py-0.5 rounded text-blue-100 font-mono">
                      Enter
                    </kbd>
                    {isItemFocused(LEVEL_3_SIDEBAR, 'view-details') && <FocusBadge />}
                  </button>

                  {/* Modify (F7) & Cancel (F8) */}
                  <div className="grid grid-cols-2 gap-2 overflow-visible">
                    <button
                      data-nav-id="sidebar-action-modify"
                      tabIndex={0}
                      onClick={handleModifyBooking}
                      onFocus={() => {
                        setCurrentLevel(LEVEL_3_SIDEBAR);
                        setSidebarActionIdx(1);
                      }}
                      onMouseEnter={() => {
                        setCurrentLevel(LEVEL_3_SIDEBAR);
                        setSidebarActionIdx(1);
                      }}
                      className={`bg-white border border-blue-400 text-blue-700 hover:bg-blue-50 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 shadow-2xs ${getFocusRing(
                        LEVEL_3_SIDEBAR,
                        'modify'
                      )}`}
                    >
                      <Edit className="w-3 h-3" />
                      <span>Modify</span>
                      <kbd className="text-[9px] bg-blue-100 px-1 rounded text-blue-800 font-mono">F7</kbd>
                      {isItemFocused(LEVEL_3_SIDEBAR, 'modify') && <FocusBadge label="F7" />}
                    </button>

                    <button
                      data-nav-id="sidebar-action-cancel"
                      tabIndex={0}
                      onClick={handleCancelBooking}
                      onFocus={() => {
                        setCurrentLevel(LEVEL_3_SIDEBAR);
                        setSidebarActionIdx(2);
                      }}
                      onMouseEnter={() => {
                        setCurrentLevel(LEVEL_3_SIDEBAR);
                        setSidebarActionIdx(2);
                      }}
                      className={`bg-white border border-rose-400 text-rose-700 hover:bg-rose-50 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 shadow-2xs ${getFocusRing(
                        LEVEL_3_SIDEBAR,
                        'cancel'
                      )}`}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Cancel</span>
                      <kbd className="text-[9px] bg-rose-100 px-1 rounded text-rose-800 font-mono">F8</kbd>
                      {isItemFocused(LEVEL_3_SIDEBAR, 'cancel') && <FocusBadge label="F8" />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 text-center text-xs text-slate-500">
                Click any reservation bar to inspect details.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 4. FOOTER SHORTCUT HINT RIBBON (Linear Navigation Guide)
       * ========================================================================= */}
      <div className="bg-slate-900 text-slate-200 rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs border border-slate-800 shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold text-white uppercase text-[11px] tracking-wide">
            Linear Focus Engine:
          </span>
          <span className="text-slate-300">
            Current: <strong className="text-blue-400 font-mono uppercase">{LEVEL_NAMES[currentLevel]}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              ↑ ↓
            </kbd>{' '}
            Top-to-Bottom Levels
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              ← →
            </kbd>{' '}
            Horizontal Controls/Bookings
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              Tab
            </kbd>{' '}
            Cycle Levels
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              Enter
            </kbd>{' '}
            Folio Details
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              F2
            </kbd>{' '}
            New
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              Alt+C
            </kbd>{' '}
            Corporate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              F4
            </kbd>{' '}
            Walk-in
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              F6
            </kbd>{' '}
            Group
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              F5
            </kbd>{' '}
            Search
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              F7
            </kbd>{' '}
            Modify
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded font-mono text-white text-[10px]">
              F8
            </kbd>{' '}
            Cancel
          </span>
        </div>
      </div>

      {/* =========================================================================
       * 5. DETAILED RESERVATION INSPECTION MODAL (Enter to open)
       * ========================================================================= */}
      {detailsModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="text-base font-bold tracking-tight">
                    Reservation Folio: {selectedBooking.bookingNo}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Room {selectedBooking.roomNo} ({selectedBooking.roomType}) · {selectedBooking.guestName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Status</span>
                  <span className="font-bold text-slate-900 text-xs">
                    {selectedBooking.status}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Source</span>
                  <span className="font-bold text-slate-900 text-xs">{selectedBooking.source}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Check-in</span>
                  <span className="font-bold text-slate-900 text-xs">{selectedBooking.checkIn}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Check-out</span>
                  <span className="font-bold text-slate-900 text-xs">{selectedBooking.checkOut}</span>
                </div>
              </div>

              {/* Guest & Billing Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1.5">
                    Guest Information
                  </h4>
                  <div className="space-y-1">
                    <p><strong>Primary Guest:</strong> {selectedBooking.guestName}</p>
                    <p><strong>Phone:</strong> {selectedBooking.phone}</p>
                    <p><strong>Email:</strong> {selectedBooking.email}</p>
                    <p><strong>Occupants:</strong> {selectedBooking.adults} Adults, {selectedBooking.children} Children</p>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-1.5">
                    Folio & Invoicing
                  </h4>
                  <div className="space-y-1">
                    <p className="flex justify-between">
                      <span>Room Tariff Total:</span>
                      <strong>₹ {selectedBooking.totalAmount.toLocaleString('en-IN')}</strong>
                    </p>
                    <p className="flex justify-between text-emerald-700">
                      <span>Advance Received:</span>
                      <strong>- ₹ {selectedBooking.advancePaid.toLocaleString('en-IN')}</strong>
                    </p>
                    <div className="border-t border-slate-200 pt-1 flex justify-between text-sm font-black text-slate-900">
                      <span>Outstanding Balance:</span>
                      <span>₹ {selectedBooking.balance.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Press <kbd className="bg-slate-200 px-1 rounded text-slate-700 font-mono">Esc</kbd> to close
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    triggerNotice(`Printing Folio ${selectedBooking.bookingNo}...`);
                    setDetailsModalOpen(false);
                  }}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Folio</span>
                </button>
                <button
                  onClick={() => setDetailsModalOpen(false)}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-xs shadow-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
