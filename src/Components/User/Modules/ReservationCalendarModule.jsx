import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Calendar,
  LogIn,
  LogOut,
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
  Building2,
  Moon,
  RefreshCw,
  ArrowRightLeft,
  ShieldCheck,
  List,
  Command,
  CalendarRange,
  UserPlus,
  UserCheck,
  ShieldAlert
} from 'lucide-react';
import { useSpatialNavigation } from '../../../Hooks/useSpatialNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';
import { INITIAL_ROOMS } from '../../../Utils/initialRooms';

// Lazy-loaded heavy offscreen subcomponents for instant workstation mounting
const FrontDeskPage = React.lazy(() => import('./FrontDeskPage'));
const ExpressCheckInDrawer = React.lazy(() => import('./ExpressCheckInDrawer'));
const RoomFolioDrawer = React.lazy(() => import('./RoomFolioDrawer'));
const MobileReservationsApp = React.lazy(() => import('../Mobile/MobileReservationsApp'));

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
  { id: '2026-09-25', day: '25', month: 'Sep', weekday: 'Thu', label: '25 Sep Thu', isToday: false },
  { id: '2026-09-26', day: '26', month: 'Sep', weekday: 'Fri', label: '26 Sep Fri', isToday: false },
  { id: '2026-09-27', day: '27', month: 'Sep', weekday: 'Sat', label: '27 Sep Sat', isToday: false },
  { id: '2026-09-28', day: '28', month: 'Sep', weekday: 'Sun', label: '28 Sep Sun', isToday: false },
  { id: '2026-09-29', day: '29', month: 'Sep', weekday: 'Mon', label: '29 Sep Mon', isToday: false },
  { id: '2026-09-30', day: '30', month: 'Sep', weekday: 'Tue', label: '30 Sep Tue', isToday: false },
  { id: '2026-10-01', day: '01', month: 'Oct', weekday: 'Wed', label: '01 Oct Wed', isToday: false }
];

const STATUS_CONFIG = {
  Available: {
    bg: 'bg-emerald-600',
    hover: 'hover:bg-emerald-700',
    border: 'border-emerald-700',
    text: 'text-white',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-800',
    pillBorder: 'border-emerald-500',
    label: 'Available',
    icon: CheckCircle2,
    description: 'Clean, inspected, ready to sell.'
  },
  AVAILABLE: {
    bg: 'bg-emerald-600',
    hover: 'hover:bg-emerald-700',
    border: 'border-emerald-700',
    text: 'text-white',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-800',
    pillBorder: 'border-emerald-500',
    label: 'Available',
    icon: CheckCircle2,
    description: 'Clean, inspected, ready to sell.'
  },
  Confirmed: {
    bg: 'bg-emerald-600',
    hover: 'hover:bg-emerald-700',
    border: 'border-emerald-700',
    text: 'text-white',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-800',
    pillBorder: 'border-emerald-500',
    label: 'Confirmed',
    icon: CheckCircle2,
    description: 'Guaranteed reservation with advance paid or confirmed OTA voucher.'
  },
  'Checked-in': {
    bg: 'bg-indigo-600',
    hover: 'hover:bg-indigo-700',
    border: 'border-indigo-700',
    text: 'text-white',
    pillBg: 'bg-indigo-50',
    pillText: 'text-indigo-800',
    pillBorder: 'border-indigo-500',
    label: 'Staying',
    icon: User,
    description: 'In-House active guest currently residing in room.'
  },
  Staying: {
    bg: 'bg-indigo-600',
    hover: 'hover:bg-indigo-700',
    border: 'border-indigo-700',
    text: 'text-white',
    pillBg: 'bg-indigo-50',
    pillText: 'text-indigo-800',
    pillBorder: 'border-indigo-500',
    label: 'Staying',
    icon: User,
    description: 'In-House active guest currently residing in room.'
  },
  STAYING: {
    bg: 'bg-indigo-600',
    hover: 'hover:bg-indigo-700',
    border: 'border-indigo-700',
    text: 'text-white',
    pillBg: 'bg-indigo-50',
    pillText: 'text-indigo-800',
    pillBorder: 'border-indigo-500',
    label: 'Staying',
    icon: User,
    description: 'In-House active guest currently residing in room.'
  },
  Occupied: {
    bg: 'bg-indigo-600',
    hover: 'hover:bg-indigo-700',
    border: 'border-indigo-700',
    text: 'text-white',
    pillBg: 'bg-indigo-50',
    pillText: 'text-indigo-800',
    pillBorder: 'border-indigo-500',
    label: 'Staying',
    icon: User,
    description: 'In-House active guest currently residing in room.'
  },
  OCCUPIED: {
    bg: 'bg-indigo-600',
    hover: 'hover:bg-indigo-700',
    border: 'border-indigo-700',
    text: 'text-white',
    pillBg: 'bg-indigo-50',
    pillText: 'text-indigo-800',
    pillBorder: 'border-indigo-500',
    label: 'Staying',
    icon: User,
    description: 'In-House active guest currently residing in room.'
  },
  Reserved: {
    bg: 'bg-sky-600',
    hover: 'hover:bg-sky-700',
    border: 'border-sky-700',
    text: 'text-white',
    pillBg: 'bg-sky-50',
    pillText: 'text-sky-800',
    pillBorder: 'border-sky-500',
    label: 'Reserved',
    icon: CalendarDays,
    description: 'Guaranteed advance reservation arriving today or upcoming.'
  },
  RESERVED: {
    bg: 'bg-sky-600',
    hover: 'hover:bg-sky-700',
    border: 'border-sky-700',
    text: 'text-white',
    pillBg: 'bg-sky-50',
    pillText: 'text-sky-800',
    pillBorder: 'border-sky-500',
    label: 'Reserved',
    icon: CalendarDays,
    description: 'Guaranteed advance reservation arriving today or upcoming.'
  },
  Dirty: {
    bg: 'bg-amber-600',
    hover: 'hover:bg-amber-700',
    border: 'border-amber-700',
    text: 'text-white',
    pillBg: 'bg-amber-50',
    pillText: 'text-amber-800',
    pillBorder: 'border-amber-500',
    label: 'Dirty',
    icon: Sparkles,
    description: 'Room needs cleaning and turndown inspection.'
  },
  DIRTY: {
    bg: 'bg-amber-600',
    hover: 'hover:bg-amber-700',
    border: 'border-amber-700',
    text: 'text-white',
    pillBg: 'bg-amber-50',
    pillText: 'text-amber-800',
    pillBorder: 'border-amber-500',
    label: 'Dirty',
    icon: Sparkles,
    description: 'Room needs cleaning and turndown inspection.'
  },
  'Checked-out': {
    bg: 'bg-amber-600',
    hover: 'hover:bg-amber-700',
    border: 'border-amber-700',
    text: 'text-white',
    pillBg: 'bg-amber-50',
    pillText: 'text-amber-800',
    pillBorder: 'border-amber-500',
    label: 'Dirty',
    icon: Sparkles,
    description: 'Guest departed; folio settled, room queued for housekeeping.'
  },
  Maintenance: {
    bg: 'bg-orange-600',
    hover: 'hover:bg-orange-700',
    border: 'border-orange-700',
    text: 'text-white',
    pillBg: 'bg-orange-50',
    pillText: 'text-orange-800',
    pillBorder: 'border-orange-500',
    label: 'Under Repair',
    icon: Wrench,
    description: 'Room out of service for repair / engineering maintenance.'
  },
  MAINTENANCE: {
    bg: 'bg-orange-600',
    hover: 'hover:bg-orange-700',
    border: 'border-orange-700',
    text: 'text-white',
    pillBg: 'bg-orange-50',
    pillText: 'text-orange-800',
    pillBorder: 'border-orange-500',
    label: 'Under Repair',
    icon: Wrench,
    description: 'Room out of service for repair / engineering maintenance.'
  },
  'Under Repair': {
    bg: 'bg-orange-600',
    hover: 'hover:bg-orange-700',
    border: 'border-orange-700',
    text: 'text-white',
    pillBg: 'bg-orange-50',
    pillText: 'text-orange-800',
    pillBorder: 'border-orange-500',
    label: 'Under Repair',
    icon: Wrench,
    description: 'Room out of service for repair / engineering maintenance.'
  },
  'UNDER REPAIR': {
    bg: 'bg-orange-600',
    hover: 'hover:bg-orange-700',
    border: 'border-orange-700',
    text: 'text-white',
    pillBg: 'bg-orange-50',
    pillText: 'text-orange-800',
    pillBorder: 'border-orange-500',
    label: 'Under Repair',
    icon: Wrench,
    description: 'Room out of service for repair / engineering maintenance.'
  },
  Blocked: {
    bg: 'bg-orange-600',
    hover: 'hover:bg-orange-700',
    border: 'border-orange-700',
    text: 'text-white',
    pillBg: 'bg-orange-50',
    pillText: 'text-orange-800',
    pillBorder: 'border-orange-500',
    label: 'Under Repair',
    icon: Wrench,
    description: 'Management hold, VIP allocation, or repair block.'
  },
  'VIP Block': {
    bg: 'bg-purple-700',
    hover: 'hover:bg-purple-800',
    border: 'border-purple-800',
    text: 'text-white',
    pillBg: 'bg-purple-100',
    pillText: 'text-purple-800',
    pillBorder: 'border-purple-300',
    label: 'VIP Block',
    icon: Ban,
    description: 'Management hold, VIP allocation, or corporate room reservation.'
  }
};

// Complete Hotel Rooms Catalog (18 rooms across 3 floors)
const HOTEL_ROOMS_CATALOG = [
  // Ground Floor (Floor 1: Rooms 101 - 106)
  { roomNo: '101', floorId: 'ground', floorName: 'Ground Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },
  { roomNo: '102', floorId: 'ground', floorName: 'Ground Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },
  { roomNo: '103', floorId: 'ground', floorName: 'Ground Floor', type: 'Executive', cap: 2, defaultRate: 4500 },
  { roomNo: '104', floorId: 'ground', floorName: 'Ground Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },
  { roomNo: '105', floorId: 'ground', floorName: 'Ground Floor', type: 'Suite', cap: 4, defaultRate: 6500 },
  { roomNo: '106', floorId: 'ground', floorName: 'Ground Floor', type: 'Standard', cap: 2, defaultRate: 2400 },

  // First Floor (Floor 2: Rooms 201 - 206)
  { roomNo: '201', floorId: 'first', floorName: 'First Floor', type: 'Executive', cap: 2, defaultRate: 4500 },
  { roomNo: '202', floorId: 'first', floorName: 'First Floor', type: 'Suite', cap: 4, defaultRate: 6500 },
  { roomNo: '203', floorId: 'first', floorName: 'First Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },
  { roomNo: '204', floorId: 'first', floorName: 'First Floor', type: 'Family Room', cap: 4, defaultRate: 5500 },
  { roomNo: '205', floorId: 'first', floorName: 'First Floor', type: 'Standard', cap: 2, defaultRate: 2400 },
  { roomNo: '206', floorId: 'first', floorName: 'First Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },

  // Second Floor (Floor 3: Rooms 301 - 306)
  { roomNo: '301', floorId: 'second', floorName: 'Second Floor', type: 'Suite', cap: 4, defaultRate: 6500 },
  { roomNo: '302', floorId: 'second', floorName: 'Second Floor', type: 'Executive', cap: 2, defaultRate: 4500 },
  { roomNo: '303', floorId: 'second', floorName: 'Second Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },
  { roomNo: '304', floorId: 'second', floorName: 'Second Floor', type: 'Deluxe', cap: 2, defaultRate: 3500 },
  { roomNo: '305', floorId: 'second', floorName: 'Second Floor', type: 'Standard', cap: 2, defaultRate: 2400 },
  { roomNo: '306', floorId: 'second', floorName: 'Second Floor', type: 'Family Room', cap: 4, defaultRate: 5500 }
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Helper: Generate ISO date string relative to active timeline start
export const getRelDate = (baseDate, offsetDays) => {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper: Format human-readable date relative to active timeline start (fast array lookup)
export const formatDisplayDate = (baseDate, offsetDays) => {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTH_NAMES[d.getMonth()];
  const year = d.getFullYear();
  const weekday = WEEKDAY_NAMES[d.getDay()];
  return `${day} ${month} ${year} (${weekday})`;
};

// Master relative reservations template across all 18 rooms (Rooms 101-106, 201-206, 301-306)
const MOCK_RESERVATIONS_TEMPLATE = [
  // --- GROUND FLOOR (Rooms 101 - 106) ---
  {
    id: 'BK-1051',
    bookingNo: 'BK-1051',
    guestName: 'Amit Verma',
    phone: '+91 98234 11002',
    email: 'amit.verma@example.com',
    roomNo: '101',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 0,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 2500,
    status: 'Confirmed',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1052',
    bookingNo: 'BK-1052',
    guestName: 'Rahul Sinha',
    phone: '+91 97112 44321',
    email: 'rahul.sinha@example.com',
    roomNo: '101',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 3,
    nights: 3,
    pax: { adults: 2, children: 1 },
    adults: 2,
    children: 1,
    tariffPerNight: 3500,
    advancePaid: 3500,
    status: 'Reserved',
    source: 'GoIbibo',
    bookingSource: 'GoIbibo'
  },
  {
    id: 'BK-1053',
    bookingNo: 'BK-1053',
    guestName: 'Sanjay Patel',
    phone: '+91 94220 88712',
    email: 'sanjay.patel@example.com',
    roomNo: '101',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 8,
    nights: 2,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 0,
    status: 'Tentative',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1054',
    bookingNo: 'BK-1054',
    guestName: 'Neha Kapoor',
    phone: '+91 98331 44521',
    email: 'neha.kapoor@example.com',
    roomNo: '102',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3500,
    status: 'Checked-in',
    source: 'Booking.com',
    bookingSource: 'Booking.com'
  },
  {
    id: 'BK-1055',
    bookingNo: 'BK-1055',
    guestName: 'Vikram Rathore',
    phone: '+91 99100 23411',
    email: 'vikram.rathore@example.com',
    roomNo: '102',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 4,
    nights: 2,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3000,
    status: 'Confirmed',
    source: 'Corporate Direct',
    bookingSource: 'Corporate Direct'
  },
  {
    id: 'BK-1056',
    bookingNo: 'BK-1056',
    guestName: 'Deepak Joshi',
    phone: '+91 95551 77209',
    email: 'deepak.joshi@example.com',
    roomNo: '102',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 7,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 4000,
    status: 'Reserved',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1057',
    bookingNo: 'BK-1057',
    guestName: 'Rajesh Malhotra',
    phone: '+91 98450 11982',
    email: 'rajesh.malhotra@example.com',
    roomNo: '103',
    roomType: 'Executive',
    floor: 'Ground Floor',
    offset: 0,
    nights: 4,
    pax: { adults: 2, children: 1 },
    adults: 2,
    children: 1,
    tariffPerNight: 4500,
    advancePaid: 10000,
    status: 'Checked-in',
    source: 'Walk-in',
    bookingSource: 'Walk-in'
  },
  {
    id: 'BK-1058',
    bookingNo: 'BK-1058',
    guestName: 'Sunita Rao',
    phone: '+91 97321 00412',
    email: 'sunita.rao@example.com',
    roomNo: '103',
    roomType: 'Executive',
    floor: 'Ground Floor',
    offset: 5,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 4500,
    advancePaid: 5000,
    status: 'Confirmed',
    source: 'Agoda',
    bookingSource: 'Agoda'
  },
  {
    id: 'BK-1059',
    bookingNo: 'BK-1059',
    guestName: 'Vikramaditya Roy',
    phone: '+91 98200 44551',
    email: 'vikramaditya.roy@example.com',
    roomNo: '104',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 0,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3500,
    status: 'Confirmed',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip',
    checkInTime: '12:30 PM',
    checkOutTime: '11:00 AM',
    createdAt: '17 Sep 2026, 04:15 PM',
    bookingCreatedAt: '17 Sep 2026, 04:15 PM'
  },
  {
    id: 'BK-1060',
    bookingNo: 'BK-1060',
    guestName: 'AC Maintenance Overhaul',
    phone: '+91 00000 00000',
    email: 'engineering@hotel.internal',
    roomNo: '104',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 3,
    nights: 2,
    pax: { adults: 0, children: 0 },
    adults: 0,
    children: 0,
    tariffPerNight: 0,
    advancePaid: 0,
    status: 'Maintenance',
    source: 'Engineering Hold',
    bookingSource: 'Engineering Hold'
  },
  {
    id: 'BK-1061',
    bookingNo: 'BK-1061',
    guestName: 'Karthik Swaminathan',
    phone: '+91 98401 99221',
    email: 'karthik.s@example.com',
    roomNo: '104',
    roomType: 'Deluxe',
    floor: 'Ground Floor',
    offset: 6,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3000,
    status: 'Reserved',
    source: 'GoIbibo',
    bookingSource: 'GoIbibo'
  },
  {
    id: 'BK-1062',
    bookingNo: 'BK-1062',
    guestName: 'Manish Choudhary',
    phone: '+91 97110 33214',
    email: 'manish.choudhary@example.com',
    roomNo: '105',
    roomType: 'Suite',
    floor: 'Ground Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 2, children: 1 },
    adults: 2,
    children: 1,
    tariffPerNight: 6500,
    advancePaid: 12000,
    status: 'Checked-in',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1063',
    bookingNo: 'BK-1063',
    guestName: 'Alok Nath',
    phone: '+91 98101 22345',
    email: 'alok.nath@example.com',
    roomNo: '105',
    roomType: 'Suite',
    floor: 'Ground Floor',
    offset: 4,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 6500,
    advancePaid: 6500,
    status: 'Confirmed',
    source: 'Booking.com',
    bookingSource: 'Booking.com'
  },
  {
    id: 'BK-1064',
    bookingNo: 'BK-1064',
    guestName: 'Gaurav Aggarwal',
    phone: '+91 99200 88123',
    email: 'gaurav.aggarwal@example.com',
    roomNo: '105',
    roomType: 'Suite',
    floor: 'Ground Floor',
    offset: 8,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 6500,
    advancePaid: 5000,
    status: 'Reserved',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1065',
    bookingNo: 'BK-1065',
    guestName: 'Mehra Family Vacation',
    phone: '+91 98711 55662',
    email: 'mehra.family@example.com',
    roomNo: '106',
    roomType: 'Standard',
    floor: 'Ground Floor',
    offset: 1,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 4800,
    status: 'Confirmed',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1066',
    bookingNo: 'BK-1066',
    guestName: 'VIP Delegation Block',
    phone: '+91 00000 00000',
    email: 'gm@hotel.internal',
    roomNo: '106',
    roomType: 'Standard',
    floor: 'Ground Floor',
    offset: 5,
    nights: 4,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 9600,
    status: 'Blocked',
    source: 'Management Hold',
    bookingSource: 'Management Hold'
  },

  // --- FIRST FLOOR (Rooms 201 - 206) ---
  {
    id: 'BK-1067',
    bookingNo: 'BK-1067',
    guestName: 'Rohit Singhal',
    phone: '+91 98119 22001',
    email: 'rohit.singhal@example.com',
    roomNo: '201',
    roomType: 'Executive',
    floor: 'First Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 4500,
    advancePaid: 13500,
    status: 'Checked-in',
    source: 'Corporate Direct',
    bookingSource: 'Corporate Direct'
  },
  {
    id: 'BK-1068',
    bookingNo: 'BK-1068',
    guestName: 'Nitin Gadkari',
    phone: '+91 98220 11440',
    email: 'nitin.gadkari@example.com',
    roomNo: '201',
    roomType: 'Executive',
    floor: 'First Floor',
    offset: 4,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 4500,
    advancePaid: 4500,
    status: 'Confirmed',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1069',
    bookingNo: 'BK-1069',
    guestName: 'Suresh Raina',
    phone: '+91 99110 33445',
    email: 'suresh.raina@example.com',
    roomNo: '201',
    roomType: 'Executive',
    floor: 'First Floor',
    offset: 7,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 4500,
    advancePaid: 5000,
    status: 'Reserved',
    source: 'GoIbibo',
    bookingSource: 'GoIbibo'
  },
  {
    id: 'BK-1070',
    bookingNo: 'BK-1070',
    guestName: 'Tanvi Sethi',
    phone: '+91 98200 77112',
    email: 'tanvi.sethi@example.com',
    roomNo: '202',
    roomType: 'Suite',
    floor: 'First Floor',
    offset: 0,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 6500,
    advancePaid: 6500,
    status: 'Confirmed',
    source: 'Agoda',
    bookingSource: 'Agoda'
  },
  {
    id: 'BK-1071',
    bookingNo: 'BK-1071',
    guestName: 'Master Suite Servicing',
    phone: '+91 00000 00000',
    email: 'engineering@hotel.internal',
    roomNo: '202',
    roomType: 'Suite',
    floor: 'First Floor',
    offset: 3,
    nights: 2,
    pax: { adults: 0, children: 0 },
    adults: 0,
    children: 0,
    tariffPerNight: 0,
    advancePaid: 0,
    status: 'Maintenance',
    source: 'Internal Engineering',
    bookingSource: 'Internal Engineering'
  },
  {
    id: 'BK-1072',
    bookingNo: 'BK-1072',
    guestName: 'Arvind Kejriwal',
    phone: '+91 98112 00441',
    email: 'arvind.k@example.com',
    roomNo: '202',
    roomType: 'Suite',
    floor: 'First Floor',
    offset: 6,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 6500,
    advancePaid: 7000,
    status: 'Reserved',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1073',
    bookingNo: 'BK-1073',
    guestName: 'Preeti Nair',
    phone: '+91 98402 11983',
    email: 'preeti.nair@example.com',
    roomNo: '203',
    roomType: 'Deluxe',
    floor: 'First Floor',
    offset: 0,
    nights: 2,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3500,
    status: 'Checked-in',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1074',
    bookingNo: 'BK-1074',
    guestName: 'Devendra Fadnavis',
    phone: '+91 98230 44551',
    email: 'devendra.f@example.com',
    roomNo: '203',
    roomType: 'Deluxe',
    floor: 'First Floor',
    offset: 3,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 7000,
    status: 'Confirmed',
    source: 'Booking.com',
    bookingSource: 'Booking.com'
  },
  {
    id: 'BK-1075',
    bookingNo: 'BK-1075',
    guestName: 'Sachin Tendulkar',
    phone: '+91 98200 99881',
    email: 'sachin.t@example.com',
    roomNo: '203',
    roomType: 'Deluxe',
    floor: 'First Floor',
    offset: 7,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 0,
    status: 'Tentative',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1076',
    bookingNo: 'BK-1076',
    guestName: 'Ashok Gehlot',
    phone: '+91 94140 33221',
    email: 'ashok.gehlot@example.com',
    roomNo: '204',
    roomType: 'Family Room',
    floor: 'First Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 3, children: 1 },
    adults: 3,
    children: 1,
    tariffPerNight: 5500,
    advancePaid: 11000,
    status: 'Confirmed',
    source: 'Corporate Direct',
    bookingSource: 'Corporate Direct'
  },
  {
    id: 'BK-1077',
    bookingNo: 'BK-1077',
    guestName: 'Vasundhara Raje',
    phone: '+91 94140 88990',
    email: 'vasundhara.r@example.com',
    roomNo: '204',
    roomType: 'Family Room',
    floor: 'First Floor',
    offset: 4,
    nights: 3,
    pax: { adults: 2, children: 1 },
    adults: 2,
    children: 1,
    tariffPerNight: 5500,
    advancePaid: 6000,
    status: 'Reserved',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1078',
    bookingNo: 'BK-1078',
    guestName: 'Manoj Tiwari',
    phone: '+91 98110 55441',
    email: 'manoj.tiwari@example.com',
    roomNo: '205',
    roomType: 'Standard',
    floor: 'First Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 7200,
    status: 'Checked-in',
    source: 'Walk-in',
    bookingSource: 'Walk-in'
  },
  {
    id: 'BK-1079',
    bookingNo: 'BK-1079',
    guestName: 'Ravi Kishan',
    phone: '+91 98201 44332',
    email: 'ravi.kishan@example.com',
    roomNo: '205',
    roomType: 'Standard',
    floor: 'First Floor',
    offset: 4,
    nights: 3,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 4000,
    status: 'Confirmed',
    source: 'GoIbibo',
    bookingSource: 'GoIbibo'
  },
  {
    id: 'BK-1080',
    bookingNo: 'BK-1080',
    guestName: 'Sharma Family Reunion',
    phone: '+91 98100 77665',
    email: 'sharma.reunion@example.com',
    roomNo: '206',
    roomType: 'Standard',
    floor: 'First Floor',
    offset: 0,
    nights: 4,
    pax: { adults: 2, children: 1 },
    adults: 2,
    children: 1,
    tariffPerNight: 2400,
    advancePaid: 9600,
    status: 'Confirmed',
    source: 'Agoda',
    bookingSource: 'Agoda'
  },
  {
    id: 'BK-1081',
    bookingNo: 'BK-1081',
    guestName: 'Wedding Delegation Hold',
    phone: '+91 00000 00000',
    email: 'events@hotel.internal',
    roomNo: '206',
    roomType: 'Standard',
    floor: 'First Floor',
    offset: 5,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 7200,
    status: 'Blocked',
    source: 'Event Management',
    bookingSource: 'Event Management'
  },

  // --- SECOND FLOOR (Rooms 301 - 306) ---
  {
    id: 'BK-1082',
    bookingNo: 'BK-1082',
    guestName: 'Karan Johar',
    phone: '+91 98200 11223',
    email: 'karan.johar@example.com',
    roomNo: '301',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 10500,
    status: 'Checked-in',
    source: 'Booking.com',
    bookingSource: 'Booking.com'
  },
  {
    id: 'BK-1083',
    bookingNo: 'BK-1083',
    guestName: 'Farah Khan',
    phone: '+91 98201 33442',
    email: 'farah.khan@example.com',
    roomNo: '301',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 4,
    nights: 2,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3500,
    status: 'Confirmed',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1084',
    bookingNo: 'BK-1084',
    guestName: 'Rohit Shetty',
    phone: '+91 98203 55667',
    email: 'rohit.shetty@example.com',
    roomNo: '301',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 7,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 6000,
    status: 'Reserved',
    source: 'Corporate Direct',
    bookingSource: 'Corporate Direct'
  },
  {
    id: 'BK-1085',
    bookingNo: 'BK-1085',
    guestName: 'Kabir Khan',
    phone: '+91 98204 77889',
    email: 'kabir.khan@example.com',
    roomNo: '302',
    roomType: 'Executive',
    floor: 'Second Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 4500,
    advancePaid: 13500,
    status: 'Confirmed',
    source: 'Corporate Direct',
    bookingSource: 'Corporate Direct'
  },
  {
    id: 'BK-1086',
    bookingNo: 'BK-1086',
    guestName: 'Zoya Akhtar',
    phone: '+91 98205 99001',
    email: 'zoya.akhtar@example.com',
    roomNo: '302',
    roomType: 'Executive',
    floor: 'Second Floor',
    offset: 4,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 4500,
    advancePaid: 5000,
    status: 'Reserved',
    source: 'Agoda',
    bookingSource: 'Agoda'
  },
  {
    id: 'BK-1087',
    bookingNo: 'BK-1087',
    guestName: 'Anurag Kashyap',
    phone: '+91 98206 11335',
    email: 'anurag.kashyap@example.com',
    roomNo: '303',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 0,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 3500,
    status: 'Checked-in',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1088',
    bookingNo: 'BK-1088',
    guestName: 'Imtiaz Ali',
    phone: '+91 98207 33557',
    email: 'imtiaz.ali@example.com',
    roomNo: '303',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 3,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 7000,
    status: 'Confirmed',
    source: 'Booking.com',
    bookingSource: 'Booking.com'
  },
  {
    id: 'BK-1089',
    bookingNo: 'BK-1089',
    guestName: 'Vishal Bhardwaj',
    phone: '+91 98208 55779',
    email: 'vishal.b@example.com',
    roomNo: '303',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 7,
    nights: 2,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 0,
    status: 'Tentative',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1090',
    bookingNo: 'BK-1090',
    guestName: 'Rajkumar Hirani',
    phone: '+91 98209 77991',
    email: 'rajkumar.h@example.com',
    roomNo: '304',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 3500,
    advancePaid: 5000,
    status: 'Confirmed',
    source: 'Direct Call',
    bookingSource: 'Direct Call'
  },
  {
    id: 'BK-1091',
    bookingNo: 'BK-1091',
    guestName: 'Vidhu Vinod Chopra',
    phone: '+91 98210 99113',
    email: 'vidhu.v@example.com',
    roomNo: '304',
    roomType: 'Deluxe',
    floor: 'Second Floor',
    offset: 4,
    nights: 3,
    pax: { adults: 2, children: 1 },
    adults: 2,
    children: 1,
    tariffPerNight: 3500,
    advancePaid: 4000,
    status: 'Reserved',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1092',
    bookingNo: 'BK-1092',
    guestName: 'Dibakar Banerjee',
    phone: '+91 98211 11335',
    email: 'dibakar.b@example.com',
    roomNo: '305',
    roomType: 'Standard',
    floor: 'Second Floor',
    offset: 0,
    nights: 3,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 7200,
    status: 'Checked-in',
    source: 'Walk-in',
    bookingSource: 'Walk-in'
  },
  {
    id: 'BK-1093',
    bookingNo: 'BK-1093',
    guestName: 'Shoojit Sircar',
    phone: '+91 98212 33557',
    email: 'shoojit.s@example.com',
    roomNo: '305',
    roomType: 'Standard',
    floor: 'Second Floor',
    offset: 4,
    nights: 2,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 2400,
    status: 'Confirmed',
    source: 'GoIbibo',
    bookingSource: 'GoIbibo'
  },
  {
    id: 'BK-1094',
    bookingNo: 'BK-1094',
    guestName: 'Neeraj Pandey',
    phone: '+91 98213 55779',
    email: 'neeraj.p@example.com',
    roomNo: '305',
    roomType: 'Standard',
    floor: 'Second Floor',
    offset: 7,
    nights: 3,
    pax: { adults: 1, children: 0 },
    adults: 1,
    children: 0,
    tariffPerNight: 2400,
    advancePaid: 3000,
    status: 'Reserved',
    source: 'Agoda',
    bookingSource: 'Agoda'
  },
  {
    id: 'BK-1095',
    bookingNo: 'BK-1095',
    guestName: 'Kapoor Family Holiday',
    phone: '+91 98214 77991',
    email: 'kapoor.holiday@example.com',
    roomNo: '306',
    roomType: 'Family Room',
    floor: 'Second Floor',
    offset: 0,
    nights: 4,
    pax: { adults: 4, children: 2 },
    adults: 4,
    children: 2,
    tariffPerNight: 5500,
    advancePaid: 16500,
    status: 'Confirmed',
    source: 'MakeMyTrip',
    bookingSource: 'MakeMyTrip'
  },
  {
    id: 'BK-1096',
    bookingNo: 'BK-1096',
    guestName: 'Executive Suite Block',
    phone: '+91 00000 00000',
    email: 'reservations@hotel.internal',
    roomNo: '306',
    roomType: 'Family Room',
    floor: 'Second Floor',
    offset: 5,
    nights: 3,
    pax: { adults: 2, children: 0 },
    adults: 2,
    children: 0,
    tariffPerNight: 5500,
    advancePaid: 16500,
    status: 'Blocked',
    source: 'Owner Hold',
    bookingSource: 'Owner Hold'
  }
];

// Backwards-compatible placeholder
const INITIAL_RESERVATIONS_DATA = [];

const LOCAL_STORAGE_KEY = 'moliaan_reservations_data_v3';

// Navigation Levels State (Ordered Vertical Linear Map)
const LEVEL_0_ACTIONS = 0;
const LEVEL_1_FILTERS = 1;
const LEVEL_2_GRID = 2;

const LEVEL_NAMES = ['Level 0: Actions', 'Level 1: Filters', 'Level 2: Grid Rows'];

const TOP_ACTION_KEYS = ['new-booking', 'more-actions'];
const FILTER_KEYS = ['date-range', 'view-by', 'floor', 'type', 'status', 'search'];

// High-Visibility Active Cursor Focus Class
const FOCUS_CLASS =
  'outline-none ring-2 ring-blue-500 ring-offset-1 ring-offset-white shadow-xs transition-all duration-100 relative z-20';

// Live system base date (Midnight)
const BASE_LIVE_DATE = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
})();

// Floating Tactile Badge Pill
const FocusBadge = ({ label = '' }) => {
  if (!label) return null;
  return (
    <span className="absolute -top-2 -right-1.5 bg-blue-600 text-white text-[8px] font-bold px-1 py-0.2 rounded shadow-xs uppercase tracking-wider pointer-events-none select-none z-30 opacity-90">
      {label}
    </span>
  );
};

// Pre-calculate base mock reservations once at module level so zero time is spent during component mount
const BASE_MOCK_RESERVATIONS = (() => {
  const list = [];
  const cycles = [-2, -1, 0, 1, 2, 3, 4, 5, 6];

  cycles.forEach((cycle) => {
    const cycleOffset = cycle * 14;
    MOCK_RESERVATIONS_TEMPLATE.forEach((tpl) => {
      const isBaseCycle = cycle === 0;
      const offset = tpl.offset + cycleOffset;
      const nights = tpl.nights;
      const roomNo = tpl.roomNo;
      const status = tpl.status;
      const checkInDate = getRelDate(BASE_LIVE_DATE, offset);
      const checkOutDate = getRelDate(BASE_LIVE_DATE, offset + nights);
      const checkInFormatted = formatDisplayDate(BASE_LIVE_DATE, offset);
      const checkOutFormatted = formatDisplayDate(BASE_LIVE_DATE, offset + nights);
      const tariffPerNight = tpl.tariffPerNight || 3500;
      const totalTariff = tariffPerNight * nights;
      const advancePaid = tpl.advancePaid ?? 0;
      const balanceDue = Math.max(0, totalTariff - advancePaid);
      const bId = isBaseCycle ? tpl.id : `${tpl.id}_c${cycle}`;
      const bookingNo = isBaseCycle
        ? (tpl.bookingNo || tpl.id)
        : `${tpl.bookingNo || tpl.id}-${cycle > 0 ? '+' : ''}${cycle * 2}w`;

      list.push({
        ...tpl,
        id: bId,
        bookingNo,
        roomNo,
        status,
        checkInDate,
        checkOutDate,
        checkIn: checkInFormatted,
        checkOut: checkOutFormatted,
        checkInTime: tpl.checkInTime || '12:30 PM',
        checkOutTime: tpl.checkOutTime || '11:00 AM',
        createdAt: tpl.createdAt || '17 Sep 2026, 04:15 PM',
        bookingCreatedAt: tpl.bookingCreatedAt || tpl.createdAt || '17 Sep 2026, 04:15 PM',
        nights,
        tariffPerNight,
        totalTariff,
        totalAmount: totalTariff,
        advancePaid,
        balanceDue,
        balance: balanceDue
      });
    });
  });
  return list;
})();

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ReservationCalendarModule() {
  const navigate = useNavigate();
  const { setActiveModal, notify, rooms: sharedRooms, setRooms: setSharedRooms, updateRoomStatus, roomFolioCharges = [] } = useHotelContext() || {};

  // Local rooms inventory state synchronized with localStorage
  const [localRooms, setLocalRooms] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_hotel_rooms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse moliaan_hotel_rooms', e);
    }
    return INITIAL_ROOMS;
  });

  const rooms = sharedRooms || localRooms;
  const setRooms = setSharedRooms || setLocalRooms;

  // Cross-tab/window storage synchronization
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'moliaan_hotel_rooms' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLocalRooms(parsed);
          }
        } catch (err) {
          console.warn('Error syncing moliaan_hotel_rooms from storage event', err);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Slide-over Express Check-In Drawer State
  const [expressDrawerRoom, setExpressDrawerRoom] = useState(null);
  const [showFolioDrawer, setShowFolioDrawer] = useState(false);
  const [isModifyingDates, setIsModifyingDates] = useState(false);
  const [modifyDatesForm, setModifyDatesForm] = useState({
    checkInDate: '2026-09-18',
    checkOutDate: '2026-09-22',
    nights: 4,
    tariffPerNight: 3500,
    totalAmount: 14000,
    advancePaid: 7000,
    balance: 7000
  });

  // Navigation Levels State
  const [currentLevel, setCurrentLevel] = useState(LEVEL_2_GRID);
  const [topActionIdx, setTopActionIdx] = useState(0);
  const [filterIdx, setFilterIdx] = useState(0);
  const [roomRowIdx, setRoomRowIdx] = useState(0); // Default: Room 101 (index 0)
  const [roomBookingIdx, setRoomBookingIdx] = useState(0);
  const [viewMode, setViewMode] = useState('TAPE'); // 'TAPE' | 'LIST' | 'ARRIVALS'
  const activeView = viewMode === 'TAPE' ? 'TAPE_CHART' : viewMode === 'LIST' ? 'LIST_VIEW' : viewMode;
  const setActiveView = (v) => {
    if (v === 'TAPE_CHART') setViewMode('TAPE');
    else if (v === 'LIST_VIEW') setViewMode('LIST');
    else setViewMode(v);
  };

  // Filter & Timeline Date States (Dynamic 14-day Window)
  const [timelineStartDate, setTimelineStartDate] = useState(() => new Date(BASE_LIVE_DATE));
  const [selectedFocusDate, setSelectedFocusDate] = useState(() => new Date(BASE_LIVE_DATE));
  const selectedDate = selectedFocusDate;
  const setSelectedDate = setSelectedFocusDate;
  const currentDate = timelineStartDate;
  const setCurrentDate = setTimelineStartDate;

  // Selected Booking State
  const [selectedBookingId, setSelectedBookingId] = useState('BK-1051');
  const [activeRowNo, setActiveRowNo] = useState('101');

  // Custom User-Created Reservations (Walk-ins, Group, Custom Blocks)
  const [customReservations, setCustomReservations] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_custom_reservations_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn('Failed to parse custom reservations:', err);
    }
    return [];
  });

  // User modifications/status overrides on mock reservations (Cancel, Room Swap, etc.)
  const [modifiedMocks, setModifiedMocks] = useState({});

  // Dynamic relative mock reservations anchored across multi-week cycles around BASE_LIVE_DATE (Instant: zero recalculation on mount)
  const relativeMockReservations = useMemo(() => {
    const hasOverrides = Object.keys(modifiedMocks).length > 0;
    if (!hasOverrides) return BASE_MOCK_RESERVATIONS;

    return BASE_MOCK_RESERVATIONS.map((item) => {
      const override = modifiedMocks[item.id];
      if (!override) return item;
      return { ...item, ...override };
    });
  }, [modifiedMocks]);

  // Combined Live Reservations Data
  const reservationsData = useMemo(() => {
    return [...customReservations, ...relativeMockReservations];
  }, [customReservations, relativeMockReservations]);

  // Unified State Updater
  const setReservationsData = useCallback((action) => {
    const nextList = typeof action === 'function' ? action(reservationsData) : action;
    if (!Array.isArray(nextList)) return;
    const newCustom = [];
    const newOverrides = { ...modifiedMocks };
    nextList.forEach((item) => {
      const isMock = MOCK_RESERVATIONS_TEMPLATE.some((m) => m.id === item.id);
      if (isMock) {
        newOverrides[item.id] = { ...(newOverrides[item.id] || {}), ...item };
      } else {
        newCustom.push(item);
      }
    });
    setModifiedMocks(newOverrides);
    setCustomReservations(newCustom);
    try {
      localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify(newCustom));
    } catch (e) {
      console.warn('Storage save error:', e);
    }
  }, [reservationsData, modifiedMocks]);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDateValue, setPickerDateValue] = useState(() => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
  const [dateRange, setDateRange] = useState({ start: '18-09-2026 Thu', end: '01-10-2026 Wed' });
  const [viewBy, setViewBy] = useState('Room Wise');
  const [selectedFloor, setSelectedFloor] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const floorFilter = selectedFloor;
  const setFloorFilter = setSelectedFloor;
  const typeFilter = selectedType;
  const setTypeFilter = setSelectedType;
  const statusFilter = selectedStatus;
  const setStatusFilter = setSelectedStatus;
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdowns & Modals State (with sessionStorage draft restoration)
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [showBookingTypeModal, setShowBookingTypeModal] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [showWalkInModal, setShowWalkInModal] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('moliaan_reservation_form_draft') || '{}');
      if (draft.showWalkInModal) return true;
    } catch (e) {}
    return false;
  });
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showBlockRoomModal, setShowBlockRoomModal] = useState(false);
  const [showRoomSwapModal, setShowRoomSwapModal] = useState(false);
  const [showLegendModal, setShowLegendModal] = useState(false);
  const [showNightAuditModal, setShowNightAuditModal] = useState(false);
  const [actionNotice, setActionNotice] = useState(null);

  // Forms State (with sessionStorage draft restoration)
  const [walkInForm, setWalkInForm] = useState(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem('moliaan_reservation_form_draft') || '{}');
      if (draft.walkInForm) return draft.walkInForm;
    } catch (e) {}
    return {
      guestName: '',
      phone: '',
      roomNo: '104',
      nights: 2,
      adults: 2,
      children: 0,
      tariffPerNight: 3500,
      advancePaid: 7000,
      paymentMode: 'UPI / QR'
    };
  });

  // FIX 4 (Reservation): Auto-save in-progress reservation draft to sessionStorage
  useEffect(() => {
    try {
      if (showBookingTypeModal || showWalkInModal || expressDrawerRoom) {
        const draft = {
          showBookingTypeModal,
          showWalkInModal,
          hasExpressDrawer: Boolean(expressDrawerRoom),
          expressDrawerRoomId: expressDrawerRoom?.id || expressDrawerRoom?.roomNo || null,
          walkInForm,
          timestamp: Date.now()
        };
        sessionStorage.setItem('moliaan_reservation_form_draft', JSON.stringify(draft));
      } else {
        sessionStorage.removeItem('moliaan_reservation_form_draft');
      }
    } catch (e) {
      console.warn('Failed to save reservation draft', e);
    }
  }, [showBookingTypeModal, showWalkInModal, expressDrawerRoom, walkInForm]);

  const [groupForm, setGroupForm] = useState({
    groupName: 'Apex Tech Delegation',
    leaderName: 'Priya Sharma',
    phone: '+91 98112 99880',
    roomCount: 2,
    floor: 'Second Floor',
    roomType: 'Deluxe',
    nights: 3,
    advancePaid: 15000
  });

  const [blockForm, setBlockForm] = useState({
    roomNo: '101',
    reason: 'HVAC / AC Coil Servicing',
    status: 'Maintenance',
    nights: 2,
    notes: 'Scheduled preventative maintenance & cooling overhaul.'
  });

  const [swapForm, setSwapForm] = useState({
    targetRoomNo: '104',
    reason: 'Guest Upgrade (Executive/Suite)',
    notes: 'Shifted as per guest preference.'
  });

  // Collapsed floors tracker
  const [collapsedFloors, setCollapsedFloors] = useState({});

  // Refs
  const searchInputRef = useRef(null);
  const containerRef = useRef(null);
  const moreActionsRef = useRef(null);
  const gridScrollRef = useRef(null);
  const tapeChartScrollRef = useRef(null);

  // Ensure initial scroll position defaults to scrollTop = 0 so Room 101 is clearly visible at top upon loading
  useEffect(() => {
    if (gridScrollRef.current) {
      gridScrollRef.current.scrollTop = 0;
      gridScrollRef.current.scrollLeft = 0;
    }
  }, []);

  // Viewport mode detector to avoid mounting desktop & mobile UI simultaneously
  const [isMobileScreen, setIsMobileScreen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1024;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobileScreen((prev) => (prev !== mobile ? mobile : prev));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isAnyModalOpen =
    showBookingTypeModal ||
    detailsModalOpen ||
    showWalkInModal ||
    showGroupModal ||
    showBlockRoomModal ||
    showRoomSwapModal ||
    showLegendModal ||
    showNightAuditModal ||
    showDatePicker;

  // Spatial Navigation Hook for DOM-driven Arrow Key navigation
  useSpatialNavigation(containerRef, !isAnyModalOpen && viewMode !== 'ARRIVALS');

  // Close more-actions dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreActionsRef.current && !moreActionsRef.current.contains(e.target)) {
        setShowMoreActions(false);
      }
    };
    if (showMoreActions) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMoreActions]);

  // Flash action notification banner
  const triggerNotice = useCallback(
    (msg) => {
      setActionNotice(msg);
      if (notify) notify(msg);
      setTimeout(() => {
        setActionNotice(null);
      }, 3400);
    },
    [notify]
  );

  // 3. Dynamic 14-Day Timeline Generator (Real Date Calculations)
  const visibleDates = useMemo(() => {
    const dates = [];
    const start = new Date(timelineStartDate);
    start.setHours(0, 0, 0, 0);
    const todayStr = new Date().toDateString();

    for (let i = 0; i < 12; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const id = `${year}-${month}-${day}`;
      const isToday = d.toDateString() === todayStr;

      dates.push({
        id,
        date: d,
        day: d.toLocaleDateString('en-US', { day: '2-digit' }),
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        label: `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })} ${d.toLocaleDateString('en-US', { weekday: 'short' })}`,
        isToday
      });
    }
    return dates;
  }, [timelineStartDate]);

  const DATES = visibleDates;

  const selectedFocusDateId = useMemo(() => {
    if (!selectedFocusDate) return '';
    const d = new Date(selectedFocusDate);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [selectedFocusDate]);

  // Dynamic 14-day window bounds pre-calculated once
  const { windowStart, windowEnd, windowStartTime } = useMemo(() => {
    const ws = new Date(timelineStartDate);
    ws.setHours(0, 0, 0, 0);
    const we = new Date(ws);
    we.setDate(ws.getDate() + 12);
    return { windowStart: ws, windowEnd: we, windowStartTime: ws.getTime() };
  }, [timelineStartDate]);

  // Calculate dynamic startDay & span relative to current timelineStartDate
  const computeBookingTimeline = useCallback(
    (b) => {
      const parseDateSafe = (val) => {
        if (!val) return null;
        if (val instanceof Date && !isNaN(val.getTime())) return new Date(val);
        if (typeof val === 'string') {
          const trimmed = val.trim();
          if (trimmed.includes('T')) {
            const d = new Date(trimmed);
            if (!isNaN(d.getTime())) return d;
          }
          if (trimmed.includes('-')) {
            const datePart = trimmed.split('T')[0];
            const parts = datePart.split('-');
            if (parts.length === 3) {
              const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
              if (!isNaN(d.getTime())) return d;
            }
          }
          const d = new Date(trimmed);
          if (!isNaN(d.getTime())) return d;
        }
        return null;
      };

      let inDate = parseDateSafe(b.checkInDate || b.checkIn);
      if (!inDate) {
        if (typeof b.startDay === 'number') {
          inDate = new Date(windowStartTime + b.startDay * 86400000);
        } else {
          inDate = new Date(windowStart);
        }
      }

      let outDate = parseDateSafe(b.checkOutDate || b.checkOut);
      if (!outDate) {
        const nights = b.nights || b.span || 1;
        outDate = new Date(inDate.getTime() + nights * 86400000);
      }

      // Check if booking overlaps visible 14-day window
      if (outDate <= windowStart || inDate >= windowEnd) {
        return null;
      }

      const isContinuingStay = inDate < windowStart;
      const diffDaysIn = Math.floor((inDate.getTime() - windowStartTime) / 86400000);
      const diffDaysOut = Math.round((outDate.getTime() - windowStartTime) / 86400000);

      const colStart = isContinuingStay ? 1 : Math.max(1, diffDaysIn + 1);
      const colEnd = Math.min(13, Math.max(colStart + 1, diffDaysOut + 1));
      const colSpan = Math.max(1, colEnd - colStart);

      const remainingNights = Math.max(
        1,
        Math.round((outDate.getTime() - Math.max(inDate.getTime(), windowStartTime)) / 86400000)
      );

      return {
        colStart,
        colSpan,
        startDay: colStart - 1,
        span: colSpan,
        isContinuingStay,
        remainingNights,
        isVisible: true
      };
    },
    [windowStart, windowEnd, windowStartTime]
  );

  // Dynamic floors grouping from HOTEL_ROOMS_CATALOG + live reservationsData (O(N) single-pass)
  const floorsWithRooms = useMemo(() => {
    const floorGroups = {
      ground: { id: 'ground', name: 'Ground Floor', rooms: [] },
      first: { id: 'first', name: 'First Floor', rooms: [] },
      second: { id: 'second', name: 'Second Floor', rooms: [] }
    };

    const bookingsByRoom = new Map();
    for (let i = 0; i < reservationsData.length; i++) {
      const b = reservationsData[i];
      const rNo = String(b.roomNo);
      let arr = bookingsByRoom.get(rNo);
      if (!arr) {
        arr = [];
        bookingsByRoom.set(rNo, arr);
      }
      arr.push(b);
    }

    HOTEL_ROOMS_CATALOG.forEach((room) => {
      const rawList = bookingsByRoom.get(String(room.roomNo)) || [];
      const roomBookings = [];
      for (let i = 0; i < rawList.length; i++) {
        const b = rawList[i];
        const timeline = computeBookingTimeline(b);
        if (timeline) {
          roomBookings.push({
            ...b,
            bookingNo: b.bookingNo || b.id,
            source: b.bookingSource || b.source || 'Direct',
            totalAmount: b.totalTariff ?? b.totalAmount ?? 0,
            balance: b.balanceDue ?? b.balance ?? 0,
            adults: b.pax?.adults ?? b.adults ?? 1,
            children: b.pax?.children ?? b.children ?? 0,
            startDay: timeline.startDay,
            span: timeline.span,
            colStart: timeline.colStart,
            colSpan: timeline.colSpan,
            isContinuingStay: timeline.isContinuingStay,
            remainingNights: timeline.remainingNights
          });
        }
      }

      if (floorGroups[room.floorId]) {
        floorGroups[room.floorId].rooms.push({
          ...room,
          bookings: roomBookings
        });
      }
    });

    return Object.values(floorGroups);
  }, [reservationsData, computeBookingTimeline]);

  // Flatten visible rooms based on filters and collapsed floors
  const visibleRooms = useMemo(() => {
    const list = [];
    floorsWithRooms.forEach((floor) => {
      if (
        selectedFloor !== 'ALL' &&
        selectedFloor !== 'All Floors' &&
        floor.name !== selectedFloor &&
        !floor.name.toLowerCase().includes(selectedFloor.toLowerCase())
      ) {
        return;
      }
      if (collapsedFloors[floor.id]) {
        return;
      }

      floor.rooms.forEach((room) => {
        if (
          selectedType !== 'ALL' &&
          selectedType !== 'All Types' &&
          room.type.toLowerCase() !== selectedType.toLowerCase()
        ) {
          return;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchRoom = room.roomNo.toLowerCase().includes(q);
          const matchBooking = room.bookings.some(
            (b) =>
              b.guestName.toLowerCase().includes(q) ||
              b.id.toLowerCase().includes(q) ||
              (b.bookingNo && b.bookingNo.toLowerCase().includes(q)) ||
              (b.phone && b.phone.toLowerCase().includes(q))
          );
          if (!matchRoom && !matchBooking) return;
        }

        if (selectedStatus !== 'ALL' && selectedStatus !== 'All Status') {
          const normFilter = selectedStatus.toUpperCase();
          const rObj = rooms.find(
            (r) => String(r.id) === String(room.roomNo) || String(r.roomNumber) === String(room.roomNo)
          );
          const rStatus = String(rObj?.status || room.status || 'Available').toUpperCase();

          let matches = false;
          if (normFilter === 'AVAILABLE') {
            matches = rStatus === 'AVAILABLE' || rStatus === 'READY';
          } else if (normFilter === 'STAYING' || normFilter === 'OCCUPIED') {
            matches = rStatus === 'OCCUPIED' || rStatus === 'STAYING' || rStatus === 'IN-HOUSE';
          } else if (normFilter === 'RESERVED') {
            matches = rStatus === 'RESERVED' || room.bookings.some((b) => String(b.status).toUpperCase() === 'RESERVED');
          } else if (normFilter === 'DIRTY') {
            matches = rStatus === 'DIRTY' || rStatus === 'CLEANING';
          } else if (normFilter === 'MAINTENANCE' || normFilter === 'UNDER REPAIR') {
            matches = rStatus === 'MAINTENANCE' || rStatus === 'UNDER REPAIR' || rStatus === 'OUT OF ORDER';
          } else {
            matches = rStatus === normFilter;
          }
          if (!matches) return;
        }

        list.push({ ...room, floorId: floor.id, floorName: floor.name });
      });
    });
    return list;
  }, [floorsWithRooms, selectedFloor, selectedType, selectedStatus, searchQuery, collapsedFloors]);

  // Currently selected booking object (direct targeted lookup: zero overhead on mount)
  const selectedBooking = useMemo(() => {
    if (!selectedBookingId) return null;
    const raw = reservationsData.find((b) => b.id === selectedBookingId);
    if (!raw) return null;
    const timeline = computeBookingTimeline(raw);
    return {
      ...raw,
      bookingNo: raw.bookingNo || raw.id,
      source: raw.bookingSource || raw.source || 'Direct',
      totalAmount: raw.totalTariff ?? raw.totalAmount ?? 0,
      balance: raw.balanceDue ?? raw.balance ?? 0,
      adults: raw.pax?.adults ?? raw.adults ?? 1,
      children: raw.pax?.children ?? raw.children ?? 0,
      startDay: timeline?.startDay ?? 0,
      span: timeline?.span ?? 1,
      colStart: timeline?.colStart ?? 1,
      colSpan: timeline?.colSpan ?? 1,
      isContinuingStay: Boolean(timeline?.isContinuingStay),
      remainingNights: timeline?.remainingNights ?? 1,
      isVisible: Boolean(timeline?.isVisible)
    };
  }, [reservationsData, selectedBookingId, computeBookingTimeline]);

  // Context-aware Search Placeholder text
  const searchPlaceholder = useMemo(() => {
    if (viewMode === 'ARRIVALS') return 'Search arrivals / guests... (F5)';
    if (viewMode === 'LIST') return 'Search bookings / guest... (F5)';
    return 'Search guest / room... (F5)';
  }, [viewMode]);

  // Contextual Human-Readable Date Label (Viewing: Fri, 06 Nov 2026)
  const focusDateLabel = useMemo(() => {
    const d = new Date(timelineStartDate);
    const dayName = WEEKDAY_NAMES[d.getDay()];
    const day = String(d.getDate()).padStart(2, '0');
    const month = MONTH_NAMES[d.getMonth()];
    const year = d.getFullYear();
    return `Viewing: ${dayName}, ${day} ${month} ${year}`;
  }, [timelineStartDate]);

  // Flattened reservations list for List View mode (Context-Aware Live Search & Date Filtering)
  const filteredReservationsList = useMemo(() => {
    const list = [];
    const q = searchQuery.trim().toLowerCase();
    const pad = (n) => String(n).padStart(2, '0');
    const fDate = timelineStartDate ? new Date(timelineStartDate) : null;
    const focusStr = fDate ? `${fDate.getFullYear()}-${pad(fDate.getMonth() + 1)}-${pad(fDate.getDate())}` : '';

    visibleRooms.forEach((room) => {
      room.bookings.forEach((b) => {
        // When in List View, strictly filter by timelineStartDate
        if (focusStr && b.checkInDate && b.checkOutDate) {
          const isCheckIn = b.checkInDate === focusStr;
          const isCheckOut = b.checkOutDate === focusStr;
          const isStaying = b.checkInDate <= focusStr && b.checkOutDate > focusStr;
          if (!isCheckIn && !isCheckOut && !isStaying) return;
        }

        if (q) {
          const match =
            (b.guestName && b.guestName.toLowerCase().includes(q)) ||
            (b.id && b.id.toLowerCase().includes(q)) ||
            (b.bookingNo && b.bookingNo.toLowerCase().includes(q)) ||
            (b.phone && b.phone.toLowerCase().includes(q)) ||
            (room.roomNo && room.roomNo.toLowerCase().includes(q)) ||
            (room.type && room.type.toLowerCase().includes(q));
          if (!match) return;
        }

        list.push({
          ...b,
          roomNo: room.roomNo,
          roomType: room.type,
          floorName: room.floorName,
          isFocusCheckIn: b.checkInDate === focusStr,
          isFocusCheckOut: b.checkOutDate === focusStr,
          isFocusStay: b.checkInDate <= focusStr && b.checkOutDate > focusStr
        });
      });
    });
    return list;
  }, [visibleRooms, searchQuery, timelineStartDate]);

  // 5 PMS Status Counts & Dynamic Metrics (Live Synchronized with Front Desk)
  const roomStats = useMemo(() => {
    const counts = {
      Available: 0,
      Occupied: 0,
      Reserved: 0,
      Dirty: 0,
      Maintenance: 0
    };

    rooms.forEach((r) => {
      const s = String(r.status || 'Available').toUpperCase();
      if (s === 'AVAILABLE' || s === 'READY') counts.Available++;
      else if (s === 'OCCUPIED' || s === 'STAYING' || s === 'IN-HOUSE' || s === 'IN_HOUSE') counts.Occupied++;
      else if (s === 'RESERVED') counts.Reserved++;
      else if (s === 'DIRTY' || s === 'CLEANING') counts.Dirty++;
      else if (s === 'MAINTENANCE' || s === 'UNDER REPAIR' || s === 'UNDER_REPAIR' || s === 'REPAIRS' || s === 'OUT OF ORDER' || s === 'OUT_OF_ORDER') counts.Maintenance++;
      else counts.Available++;
    });

    const total = rooms.length || 18;
    const occupiedOrReserved = counts.Occupied + counts.Reserved;
    const occupancyPercent = total > 0 ? Math.round((occupiedOrReserved / total) * 100) : 0;

    return {
      counts,
      total,
      occupiedOrReserved,
      occupancyPercent
    };
  }, [rooms]);

  const occupancyStats = useMemo(() => ({
    occupied: roomStats.occupiedOrReserved,
    total: roomStats.total,
    pct: roomStats.occupancyPercent
  }), [roomStats]);

  // 2. Navigation Actions & Synchronized Horizontal Timeline Shifting
  const handleSelectDate = useCallback(
    (targetDate) => {
      const d = new Date(targetDate);
      d.setHours(0, 0, 0, 0);
      setTimelineStartDate(d);
      setSelectedFocusDate(d);

      if (tapeChartScrollRef.current) {
        tapeChartScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      }
      if (gridScrollRef.current) {
        gridScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      }

      triggerNotice(
        `Timeline shifted to ${d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })} (${d.toLocaleDateString('en-US', { weekday: 'short' })})`
      );
    },
    [triggerNotice]
  );

  const handlePrevDate = useCallback(() => {
    setTimelineStartDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 1);
      setSelectedFocusDate(next);
      return next;
    });
    if (tapeChartScrollRef.current) tapeChartScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    if (gridScrollRef.current) gridScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  }, []);

  const handlePrev14Days = useCallback(() => {
    setTimelineStartDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 14);
      setSelectedFocusDate(next);
      return next;
    });
    if (tapeChartScrollRef.current) tapeChartScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    if (gridScrollRef.current) gridScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    triggerNotice('Shifted timeline -14 days backward');
  }, [triggerNotice]);

  const handleNextDate = useCallback(() => {
    setTimelineStartDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 1);
      setSelectedFocusDate(next);
      return next;
    });
    if (tapeChartScrollRef.current) tapeChartScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    if (gridScrollRef.current) gridScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  }, []);

  const handleNext14Days = useCallback(() => {
    setTimelineStartDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 14);
      setSelectedFocusDate(next);
      return next;
    });
    if (tapeChartScrollRef.current) tapeChartScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    if (gridScrollRef.current) gridScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    triggerNotice('Shifted timeline +14 days forward');
  }, [triggerNotice]);

  const handleJumpToToday = useCallback(() => {
    const today = new Date(BASE_LIVE_DATE);
    setTimelineStartDate(today);
    setSelectedFocusDate(today);
    setRoomRowIdx(0);
    setActiveRowNo('101');

    if (tapeChartScrollRef.current) {
      tapeChartScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
    if (gridScrollRef.current) {
      gridScrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }

    triggerNotice('Calendar reset to Today');
  }, [triggerNotice]);

  const handleShiftDates = useCallback(
    (direction) => {
      setTimelineStartDate((prev) => {
        const next = new Date(prev);
        next.setDate(next.getDate() + direction * 7); // Shift by 7 days
        return next;
      });
      triggerNotice(
        `Shifted timeline ${direction > 0 ? '+7 days forward' : '-7 days backward'}`
      );
    },
    [triggerNotice]
  );

  const handleResetToToday = handleJumpToToday;

  const handleShiftTimeline = useCallback(
    (days) => {
      if (days < 0) {
        handlePrevDate();
      } else {
        handleNextDate();
      }
    },
    [handlePrevDate, handleNextDate]
  );

  const handleSelectSpecificDate = useCallback(
    (customDate) => {
      const target = new Date(customDate);
      target.setHours(0, 0, 0, 0);
      setTimelineStartDate(target);
      setSelectedFocusDate(target);
      setShowDatePicker(false);
      triggerNotice(
        `Calendar jumped to ${target.toLocaleDateString('en-US', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })}`
      );
    },
    [triggerNotice]
  );

    // Check-In Booking from Details Modal
  const handleCheckInSelectedBooking = useCallback(() => {
    if (!selectedBooking) return;
    const roomNo = selectedBooking.roomNo;
    const guestName = selectedBooking.guestName || 'Guest';

    // Update custom reservations to Checked-in (Indigo)
    setCustomReservations((prev) => {
      const updated = prev.map((b) => (b.id === selectedBooking.id ? { ...b, status: 'Checked-in' } : b));
      try {
        localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify(updated));
        localStorage.setItem('moliaan_reservations', JSON.stringify(updated));
      } catch (e) {
        console.warn(e);
      }
      return updated;
    });

    setReservationsData((prev) =>
      prev.map((b) => (b.id === selectedBooking.id ? { ...b, status: 'Checked-in' } : b))
    );

    // Update moliaan_hotel_rooms in localStorage so Front Desk & Room Rack sync
    try {
      const roomsSaved = localStorage.getItem('moliaan_hotel_rooms');
      const parsedRooms = roomsSaved ? JSON.parse(roomsSaved) : rooms;
      const updatedRooms = parsedRooms.map((r) => {
        if (String(r.id) === String(roomNo) || String(r.roomNumber) === String(roomNo)) {
          return {
            ...r,
            status: 'Occupied',
            guest: guestName,
            guestName: guestName,
            phone: selectedBooking.phone || '+91 98200 12345'
          };
        }
        return r;
      });
      localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(updatedRooms));
      setLocalRooms(updatedRooms);
      if (setSharedRooms) setSharedRooms(updatedRooms);
    } catch (e) {
      console.warn(e);
    }

    triggerNotice(`Guest ${guestName} checked in to Room ${roomNo} successfully!`);
    notify?.(`Guest ${guestName} checked in successfully. Room ${roomNo} is now In-House.`, 'success');
    setDetailsModalOpen(false);
  }, [selectedBooking, rooms, setSharedRooms, triggerNotice, notify]);

  // Check-Out Guest & Settle Folio -> Mark Room Dirty (Amber) for Housekeeping
  const handleCheckOutSelectedBooking = useCallback(() => {
    if (!selectedBooking) return;
    const roomNo = selectedBooking.roomNo;
    const guestName = selectedBooking.guestName || 'Guest';

    // 1. Update reservation status to Checked-out
    setCustomReservations((prev) => {
      const updated = prev.map((b) =>
        b.id === selectedBooking.id ? { ...b, status: 'Checked-out', balance: 0, balanceDue: 0 } : b
      );
      try {
        localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify(updated));
        localStorage.setItem('moliaan_reservations', JSON.stringify(updated));
      } catch (e) {
        console.warn(e);
      }
      return updated;
    });

    setReservationsData((prev) =>
      prev.map((b) =>
        b.id === selectedBooking.id ? { ...b, status: 'Checked-out', balance: 0, balanceDue: 0 } : b
      )
    );

    // 2. Mark room status as Dirty in moliaan_hotel_rooms (Amber for housekeeping)
    try {
      const roomsSaved = localStorage.getItem('moliaan_hotel_rooms');
      const parsedRooms = roomsSaved ? JSON.parse(roomsSaved) : rooms;
      const updatedRooms = parsedRooms.map((r) => {
        if (String(r.id) === String(roomNo) || String(r.roomNumber) === String(roomNo)) {
          return {
            ...r,
            status: 'Dirty',
            guest: '',
            guestName: '',
            phone: '',
            notes: `Guest ${guestName} checked out. Full linen turnover and sanitization required.`
          };
        }
        return r;
      });
      localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(updatedRooms));
      setLocalRooms(updatedRooms);
      if (setSharedRooms) setSharedRooms(updatedRooms);
    } catch (e) {
      console.warn(e);
    }

    triggerNotice(`Room ${roomNo} checked out successfully. Marked as Dirty for Housekeeping.`);
    notify?.(`Room ${roomNo} checked out. Marked as Dirty for Housekeeping.`, 'info');
    setDetailsModalOpen(false);
  }, [selectedBooking, rooms, setSharedRooms, triggerNotice, notify]);

  // Inline Stay Date Editor Handlers
  const handleOpenModifyDates = useCallback(() => {
    if (!selectedBooking) return;
    const inDate = selectedBooking.checkInDate || selectedBooking.checkIn || '2026-09-18';
    const outDate = selectedBooking.checkOutDate || selectedBooking.checkOut || '2026-09-22';
    const nights = Number(selectedBooking.nights) || 1;
    const tariffPerNight = Number(selectedBooking.tariffPerNight) || Math.round((Number(selectedBooking.totalAmount) || 3500) / nights);
    const advancePaid = Number(selectedBooking.advancePaid) || 0;
    const totalAmount = Number(selectedBooking.totalAmount) || tariffPerNight * nights;
    const balance = Math.max(0, totalAmount - advancePaid);

    setModifyDatesForm({
      checkInDate: inDate.length === 10 ? inDate : '2026-09-18',
      checkOutDate: outDate.length === 10 ? outDate : '2026-09-22',
      nights,
      tariffPerNight,
      totalAmount,
      advancePaid,
      balance
    });
    setIsModifyingDates(true);
  }, [selectedBooking]);

  const handleModifyDateChange = useCallback((field, value) => {
    setModifyDatesForm((prev) => {
      const updated = { ...prev, [field]: value };
      const inTime = new Date(updated.checkInDate).getTime();
      const outTime = new Date(updated.checkOutDate).getTime();
      const diffDays = Math.max(1, Math.round((outTime - inTime) / 86400000) || 1);
      const newTotal = diffDays * updated.tariffPerNight;
      const newBal = Math.max(0, newTotal - updated.advancePaid);

      return {
        ...updated,
        nights: diffDays,
        totalAmount: newTotal,
        balance: newBal
      };
    });
  }, []);

  const handleSaveModifiedDates = useCallback(() => {
    if (!selectedBooking) return;
    const updatedBooking = {
      ...selectedBooking,
      checkInDate: modifyDatesForm.checkInDate,
      checkOutDate: modifyDatesForm.checkOutDate,
      checkIn: modifyDatesForm.checkInDate,
      checkOut: modifyDatesForm.checkOutDate,
      nights: modifyDatesForm.nights,
      totalAmount: modifyDatesForm.totalAmount,
      totalTariff: modifyDatesForm.totalAmount,
      balance: modifyDatesForm.balance,
      balanceDue: modifyDatesForm.balance,
      span: modifyDatesForm.nights + 1
    };

    setCustomReservations((prev) => {
      const list = prev.map((b) => (b.id === selectedBooking.id ? updatedBooking : b));
      try {
        localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify(list));
        localStorage.setItem('moliaan_reservations', JSON.stringify(list));
      } catch (e) {
        console.warn(e);
      }
      return list;
    });

    setReservationsData((prev) =>
      prev.map((b) => (b.id === selectedBooking.id ? updatedBooking : b))
    );

    setIsModifyingDates(false);
    triggerNotice(`Stay dates updated: ${modifyDatesForm.nights} Nights (₹${modifyDatesForm.totalAmount.toLocaleString('en-IN')})`);
    notify?.(`Stay dates modified for Room ${selectedBooking.roomNo} (${modifyDatesForm.nights} Nights)`, 'success');
  }, [selectedBooking, modifyDatesForm, triggerNotice, notify]);

  // Settle Folio Direct Payment Handler
  const handleSettleFolioPayment = useCallback((amount, mode) => {
    if (!selectedBooking) return;
    const roomNo = selectedBooking.roomNo;
    const guestName = selectedBooking.guestName || 'Guest';

    const newAdvance = (Number(selectedBooking.advancePaid) || 0) + amount;
    const newBalance = Math.max(0, (Number(selectedBooking.totalAmount) || 0) - newAdvance);

    const updatedBooking = {
      ...selectedBooking,
      advancePaid: newAdvance,
      balance: newBalance,
      balanceDue: newBalance
    };

    setCustomReservations((prev) => {
      const list = prev.map((b) => (b.id === selectedBooking.id ? updatedBooking : b));
      try {
        localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify(list));
        localStorage.setItem('moliaan_reservations', JSON.stringify(list));
      } catch (e) {
        console.warn(e);
      }
      return list;
    });

    setReservationsData((prev) =>
      prev.map((b) => (b.id === selectedBooking.id ? updatedBooking : b))
    );

    // Record cash/bank transaction in moliaan_shift_cash
    try {
      const existingCash = JSON.parse(localStorage.getItem('moliaan_shift_cash') || '[]');
      existingCash.push({
        id: `TXN-FOLIO-${Date.now()}`,
        roomNo,
        guest: guestName,
        amount,
        mode,
        type: 'ROOM_FOLIO_SETTLEMENT',
        description: `Direct Folio settlement for Room ${roomNo} (${guestName})`,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem('moliaan_shift_cash', JSON.stringify(existingCash));
    } catch (e) {
      console.warn(e);
    }

    triggerNotice(`Payment of ₹${amount.toLocaleString('en-IN')} settled via ${mode}!`);
    notify?.(`Folio payment of ₹${amount.toLocaleString('en-IN')} settled via ${mode} successfully!`, 'success');
  }, [selectedBooking, triggerNotice, notify]);

  const handleOpenSlotBooking = useCallback(
    (roomNo, dateStr) => {
      const target = rooms.find((r) => String(r.id) === String(roomNo) || String(r.roomNumber) === String(roomNo)) || {
        id: roomNo,
        roomNo: String(roomNo),
        roomNumber: String(roomNo),
        type: 'Deluxe Room',
        rate: 3200,
        floor: 'First Floor',
        status: 'Available'
      };
      setExpressDrawerRoom(target);
      triggerNotice(`Opening reservation for Room ${roomNo} on ${dateStr}`);
    },
    [rooms, triggerNotice]
  );

  // Global Key Listener for 'T' (Jump to Today)
  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;
      if (e.key === 't' || e.key === 'T') {
        if (!e.altKey && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          handleJumpToToday();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleJumpToToday]);

  const floorOptions = useMemo(
    () => [
      { value: 'All Floors', label: 'All Floors' },
      { value: 'Ground Floor', label: 'Ground Floor' },
      { value: 'First Floor', label: 'First Floor' },
      { value: 'Second Floor', label: 'Second Floor' }
    ],
    []
  );

  const roomTypeOptions = useMemo(
    () => [
      { value: 'All Types', label: 'All Types' },
      { value: 'Deluxe', label: 'Deluxe' },
      { value: 'Executive', label: 'Executive' },
      { value: 'Suite', label: 'Suite' },
      { value: 'Standard', label: 'Standard' },
      { value: 'Family Room', label: 'Family Room' }
    ],
    []
  );

  const statusOptions = useMemo(
    () => [
      { value: 'All Status', label: 'All Status' },
      { value: 'Confirmed', label: 'Confirmed' },
      { value: 'Checked-in', label: 'Checked-in' },
      { value: 'Checked-out', label: 'Checked-out' },
      { value: 'Reserved', label: 'Reserved' },
      { value: 'Blocked', label: 'Blocked' },
      { value: 'Maintenance', label: 'Maintenance' },
      { value: 'Tentative', label: 'Tentative' }
    ],
    []
  );

  // Top Action Handlers
  const handleNewBooking = useCallback(() => {
    setShowBookingTypeModal(false);
    navigate('/bookings/new');
  }, [navigate]);
  const handleOpenNewBooking = handleNewBooking;

  const handleCorporateBooking = useCallback(() => {
    navigate('/corporate-booking');
  }, [navigate]);

  const handleWalkIn = useCallback(() => {
    setSelectedBookingId(null);
    let target = rooms.find((r) => String(r.status).toUpperCase() === 'AVAILABLE') || rooms[0] || HOTEL_ROOMS_CATALOG[0];
    setExpressDrawerRoom(target);
  }, [rooms]);

  const handleConfirmExpressDrawerCheckIn = useCallback((data) => {
    const roomNum = data.roomNo;
    const guestName = data.guestName;

    // FIX 2: Pre-commit atomic conflict verification against fresh localStorage
    try {
      const freshRooms = JSON.parse(localStorage.getItem('moliaan_hotel_rooms') || '[]');
      const targetRoomEntity = freshRooms.find(r => String(r.id) === String(roomNum) || String(r.roomNumber) === String(roomNum));
      if (targetRoomEntity && (targetRoomEntity.status === 'Occupied' || targetRoomEntity.status === 'Staying')) {
        notify?.(`Conflict: Room ${roomNum} was just booked by another terminal.`, 'error');
        triggerNotice(`Conflict: Room ${roomNum} was just booked by another terminal.`);
        return;
      }
      const freshReservations = JSON.parse(localStorage.getItem('moliaan_custom_reservations_v4') || localStorage.getItem('moliaan_reservations') || '[]');
      const inDate = new Date(data.checkInDate || Date.now());
      const outDate = new Date(data.checkOutDate || (Date.now() + 86400000));
      const hasConflict = freshReservations.some(res => {
        if (String(res.roomNo) !== String(roomNum) && String(res.roomId) !== String(roomNum)) return false;
        if (res.status === 'Cancelled' || res.status === 'Checked-out') return false;
        const rIn = new Date(res.checkInDate || res.checkIn || 0);
        const rOut = new Date(res.checkOutDate || res.checkOut || 0);
        return inDate < rOut && outDate > rIn;
      });
      if (hasConflict) {
        notify?.(`Conflict: Room ${roomNum} was just booked by another terminal.`, 'error');
        triggerNotice(`Conflict: Room ${roomNum} was just booked by another terminal.`);
        return;
      }
    } catch (e) {
      console.warn('Pre-commit conflict check failed', e);
    }

    // 1. Update rooms in localStorage & context
    try {
      const roomsSaved = localStorage.getItem('moliaan_hotel_rooms');
      const parsedRooms = roomsSaved ? JSON.parse(roomsSaved) : rooms;
      const updatedRooms = parsedRooms.map((r) => {
        if (String(r.id) === String(roomNum) || String(r.roomNumber) === String(roomNum)) {
          return {
            ...r,
            status: 'Occupied',
            guest: guestName,
            guestName: guestName,
            phone: data.phone,
            email: data.email,
            idProofType: data.idProofType,
            idNumber: data.idNumber,
            checkIn: data.checkIn,
            checkOut: data.checkOut,
            voucherNo: data.voucherNo,
            channel: data.channel,
            folio: data.totalAmount,
            paid: data.advancePaid,
            balance: data.balance,
            nights: data.nights
          };
        }
        return r;
      });
      localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(updatedRooms));
      setLocalRooms(updatedRooms);
      if (setSharedRooms) setSharedRooms(updatedRooms);
    } catch (e) {
      console.warn('Failed to update moliaan_hotel_rooms', e);
    }

    // 2. Create / update reservation in localStorage & state
    const isWalkIn = data.channel === 'Walk-In' || data.source === 'Walk-In';
    const newBookingId = (!isWalkIn && data.voucherNo) ? data.voucherNo : `BK-${roomNum}-${Date.now().toString().slice(-4)}`;
    const newBooking = {
      id: newBookingId,
      bookingNo: newBookingId,
      guestName,
      phone: data.phone,
      email: data.email,
      roomNo: roomNum,
      roomType: data.roomType || 'Deluxe',
      checkInDate: data.checkInDate,
      checkInTime: data.checkInTime || '12:00 PM',
      checkOutDate: data.checkOutDate,
      checkOutTime: data.checkOutTime || '11:00 AM',
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      bookingCreatedAt: data.bookingCreatedAt || data.createdAt || new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      nights: data.nights,
      pax: { adults: data.adults, children: data.children },
      adults: data.adults,
      children: data.children,
      tariffPerNight: data.tariffPerNight,
      totalTariff: data.tariffTotal,
      totalAmount: data.totalAmount,
      advancePaid: data.advancePaid,
      balanceDue: data.balance,
      balance: data.balance,
      status: 'Checked-in',
      source: data.channel,
      bookingSource: data.channel,
      startDay: 0,
      span: data.nights + 1
    };

    setReservationsData((prev) => [newBooking, ...prev]);

    try {
      const existingCustom = JSON.parse(localStorage.getItem('moliaan_custom_reservations_v4') || '[]');
      localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify([newBooking, ...existingCustom]));
      localStorage.setItem('moliaan_reservations', JSON.stringify([newBooking, ...existingCustom]));

      // Also record invoice to moliaan_sales_invoices
      const invNo = `INV-RES-${newBookingId.replace('RES-', '')}`;
      const now = new Date();
      const nowStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      const invoiceEntry = {
        id: invNo,
        invoiceNo: invNo,
        guestName: data.guestName,
        customerName: data.guestName,
        source: `Room ${roomNum} (${data.roomType})`,
        sourceType: 'Room Booking',
        baseAmount: Math.round((data.tariffTotal || data.totalAmount || 0) / 1.12),
        gst: Math.round((data.tariffTotal || data.totalAmount || 0) - ((data.tariffTotal || data.totalAmount || 0) / 1.12)),
        totalAmount: data.tariffTotal || data.totalAmount || 0,
        advancePaid: data.advancePaid || 0,
        balanceDue: data.balance || 0,
        paymentMode: (data.advancePaid > 0) ? (data.paymentMode || 'UPI') : 'Due on Desk',
        status: (data.balance === 0 || data.balanceDue === 0) ? 'Paid' : (data.advancePaid > 0 ? 'Partial' : 'Pending'),
        timestamp: newBooking.bookingCreatedAt || nowStr,
        items: [{ name: `${data.roomType} (${data.nights} Nights)`, qty: data.nights, price: data.tariffPerNight, amount: data.tariffTotal || data.totalAmount }],
        notes: `Channel: ${data.channel || 'Direct Desk'}`
      };
      const existingInvoices = JSON.parse(localStorage.getItem('moliaan_sales_invoices') || '[]');
      localStorage.setItem('moliaan_sales_invoices', JSON.stringify([invoiceEntry, ...existingInvoices]));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn('Failed to update moliaan_custom_reservations_v4', e);
    }

    // 3. Close drawer, update selection, and toast
    sessionStorage.removeItem('moliaan_reservation_form_draft');
    setExpressDrawerRoom(null);
    setSelectedBookingId(newBookingId);
    setActiveRowNo(roomNum);
    triggerNotice(`Guest ${guestName} checked in to Room ${roomNum} successfully! Key Issued.`);
    notify?.(`Room ${roomNum} (${guestName}) checked in successfully as In-House Guest`, 'success');
  }, [rooms, setSharedRooms, triggerNotice, notify]);

  const handleGroupBooking = useCallback(() => {
    setShowGroupModal(true);
  }, []);

  const handleBlockMaintenance = useCallback(() => {
    setShowBlockRoomModal(true);
  }, []);

  const handleFocusSearch = useCallback(() => {
    setCurrentLevel(LEVEL_1_FILTERS);
    setFilterIdx(5);
    setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }, 50);
  }, []);

  const handleModifyBooking = useCallback(() => {
    if (!selectedBooking) return;
    setShowRoomSwapModal(true);
  }, [selectedBooking]);

  const handleCancelBooking = useCallback(() => {
    if (!selectedBooking) return;
    setReservationsData((prev) =>
      prev.map((b) => (b.id === selectedBooking.id ? { ...b, status: 'Checked-out' } : b))
    );
    triggerNotice(`Reservation ${selectedBooking.bookingNo} cancelled/checked-out.`);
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

  // Export Calendar as CSV
  const handleExportCSV = useCallback(() => {
    const headers = [
      'Booking ID',
      'Guest Name',
      'Phone',
      'Room No',
      'Room Type',
      'Floor',
      'Status',
      'Source',
      'Check In',
      'Check Out',
      'Nights',
      'Tariff Total (INR)',
      'Advance Paid (INR)',
      'Balance Due (INR)'
    ];
    const rows = reservationsData.map((b) => [
      b.id,
      `"${b.guestName}"`,
      `"${b.phone || ''}"`,
      b.roomNo,
      b.roomType,
      `"${b.floor || ''}"`,
      b.status,
      `"${b.bookingSource || b.source || ''}"`,
      `"${b.checkInDate || b.checkIn || ''}"`,
      `"${b.checkOutDate || b.checkOut || ''}"`,
      b.nights || 1,
      b.totalTariff ?? b.totalAmount ?? 0,
      b.advancePaid || 0,
      b.balanceDue ?? b.balance ?? 0
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `moliaan_tape_chart_reservations_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowMoreActions(false);
    triggerNotice('📊 Tape Chart reservations exported successfully.');
  }, [reservationsData, triggerNotice]);

  // Print Tape Chart Matrix
  const handlePrintMatrix = useCallback(() => {
    setShowMoreActions(false);
    triggerNotice('🖨️ Opening Print Matrix view...');
    setTimeout(() => {
      window.print();
    }, 250);
  }, [triggerNotice]);

  // Robust Isolated Print Engine for Reservation Folio & Voucher (100% Reliable, Zero Blank Pages, Standard A4)
  const handlePrintVoucher = useCallback((booking) => {
    if (!booking) return;

    triggerNotice(`🖨️ Preparing Folio Voucher ${booking.bookingNo || booking.id} for A4 print...`);

    // Remove any previous print frame
    const existingFrame = document.getElementById('moliaan-print-frame');
    if (existingFrame) {
      try { existingFrame.remove(); } catch (e) {}
    }

    // Create a real-dimensioned iframe (A4: 210mm x 297mm) so Chromium computes full layout tree
    const iframe = document.createElement('iframe');
    iframe.id = 'moliaan-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = 'none';
    iframe.style.zIndex = '-9999';
    iframe.style.opacity = '0.01';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const nights = Number(booking.nights) || 1;
    const totalAmount = Number(booking.totalAmount) || 0;
    const advancePaid = Number(booking.advancePaid) || 0;
    const balance = Math.max(0, Number(booking.balance ?? (totalAmount - advancePaid)));
    const ratePerNight = Math.round(totalAmount / nights);
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Reservation Folio - ${booking.bookingNo || booking.id}</title>
  <style>
    @page { 
      size: A4 portrait; 
      margin: 10mm 12mm; 
    }
    * { 
      box-sizing: border-box; 
      margin: 0; 
      padding: 0; 
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; 
    }
    html, body { 
      width: 100%;
      min-height: 100%;
      background: #ffffff !important; 
      color: #0f172a !important; 
      font-size: 11px; 
      line-height: 1.45; 
      -webkit-print-color-adjust: exact !important; 
      print-color-adjust: exact !important; 
    }
    body { 
      padding: 14px 18px; 
    }
    .header { 
      border-bottom: 2px solid #0f172a; 
      padding-bottom: 10px; 
      margin-bottom: 14px; 
      display: flex; 
      justify-content: space-between; 
      align-items: flex-start; 
    }
    .hotel-name { 
      font-size: 22px; 
      font-weight: 900; 
      text-transform: uppercase; 
      color: #020617; 
      letter-spacing: -0.5px; 
    }
    .hotel-address { 
      font-size: 11px; 
      color: #475569; 
      margin-top: 2px; 
    }
    .gst-tag { 
      font-family: monospace; 
      font-weight: 700; 
      color: #1e293b; 
      margin-top: 4px; 
      font-size: 11px; 
    }
    .status-pill { 
      display: inline-block; 
      padding: 4px 10px; 
      background: #0f172a; 
      color: #ffffff; 
      font-size: 11px; 
      font-weight: 800; 
      text-transform: uppercase; 
      border-radius: 4px; 
    }
    .doc-title { 
      text-align: center; 
      background: #f1f5f9; 
      border: 1px solid #cbd5e1; 
      padding: 7px; 
      border-radius: 4px; 
      margin-bottom: 14px; 
      font-size: 13px; 
      font-weight: 900; 
      letter-spacing: 1.5px; 
      color: #0f172a; 
    }
    .grid { 
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 14px; 
      margin-bottom: 14px; 
    }
    .box { 
      border: 1px solid #e2e8f0; 
      border-radius: 6px; 
      padding: 10px 12px; 
      background: #f8fafc; 
    }
    .box-title { 
      font-size: 11px; 
      font-weight: 800; 
      text-transform: uppercase; 
      color: #0f172a; 
      border-bottom: 1px solid #cbd5e1; 
      padding-bottom: 3px; 
      margin-bottom: 7px; 
      letter-spacing: 0.5px; 
    }
    .field { 
      display: flex; 
      justify-content: space-between; 
      margin-bottom: 4px; 
      font-size: 11px; 
    }
    .lbl { color: #64748b; }
    .val { font-weight: 700; color: #0f172a; }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin-bottom: 14px; 
      font-size: 11px; 
    }
    th { 
      background: #f1f5f9; 
      padding: 7px 9px; 
      text-align: left; 
      border: 1px solid #cbd5e1; 
      font-weight: 800; 
      color: #334155; 
    }
    td { 
      padding: 7px 9px; 
      border: 1px solid #e2e8f0; 
    }
    .r { text-align: right; }
    .c { text-align: center; }
    .m { font-family: monospace; }
    .tot { font-weight: 900; background: #f8fafc; }
    .terms { 
      font-size: 10px; 
      color: #64748b; 
      border-top: 1px solid #e2e8f0; 
      padding-top: 7px; 
      margin-bottom: 20px; 
      line-height: 1.4; 
    }
    .sigs { 
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 36px; 
      margin-top: 24px; 
      padding-top: 8px; 
    }
    .sig-line { 
      border-top: 1px solid #94a3b8; 
      padding-top: 5px; 
      text-align: center; 
      font-size: 11px; 
      font-weight: 700; 
    }
    .sig-sub { 
      font-size: 9px; 
      color: #64748b; 
      font-weight: normal; 
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="hotel-name">ABC Grand Hotel</div>
      <div class="hotel-address">Station Road, Chhindwara, Madhya Pradesh - 480001</div>
      <div class="hotel-address">Phone: +91 7162 245890 | Email: reservations@abcgrandhotel.com</div>
      <div class="gst-tag">GSTIN: 23AAACA1234D1Z8</div>
    </div>
    <div style="text-align: right;">
      <div class="status-pill">${booking.status || 'Confirmed'}</div>
      <div style="font-size: 11px; font-family: monospace; color: #334155; margin-top: 5px;">
        Folio: <strong>#${booking.bookingNo || booking.id}</strong>
      </div>
      <div style="font-size: 10px; color: #64748b; margin-top: 2px;">
        Printed: ${nowStr}
      </div>
    </div>
  </div>

  <div class="doc-title">GUEST RESERVATION &amp; FOLIO RECEIPT</div>

  <div class="grid">
    <div class="box">
      <div class="box-title">Guest Information</div>
      <div class="field"><span class="lbl">Primary Guest:</span><span class="val">${booking.guestName || 'Guest'}</span></div>
      <div class="field"><span class="lbl">Contact Phone:</span><span class="val m">${booking.phone || '+91 98450 11982'}</span></div>
      <div class="field"><span class="lbl">Email Address:</span><span class="val">${booking.email || 'guest@example.com'}</span></div>
      <div class="field"><span class="lbl">Total Occupancy:</span><span class="val">${booking.adults || 1} Adults, ${booking.children || 0} Children</span></div>
      <div class="field"><span class="lbl">Booking Source:</span><span class="val">${booking.source || booking.bookingSource || 'Direct'}</span></div>
      <div class="field"><span class="lbl">Booking Created:</span><span class="val m">${booking.bookingCreatedAt || booking.createdAt || '17 Sep 2026, 04:15 PM'}</span></div>
    </div>

    <div class="box">
      <div class="box-title">Room &amp; Stay Schedule</div>
      <div class="field"><span class="lbl">Assigned Room:</span><span class="val">Room ${booking.roomNo} (${booking.roomType || 'Standard'})</span></div>
      <div class="field"><span class="lbl">Check-In:</span><span class="val">${booking.checkIn || booking.checkInDate} (${booking.checkInTime || '12:30 PM'})</span></div>
      <div class="field"><span class="lbl">Check-Out:</span><span class="val">${booking.checkOut || booking.checkOutDate} (${booking.checkOutTime || '11:00 AM'})</span></div>
      <div class="field"><span class="lbl">Duration of Stay:</span><span class="val">${nights} Night(s)</span></div>
      <div class="field"><span class="lbl">Current Status:</span><span class="val" style="color: #166534;">${booking.status || 'Active'}</span></div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th class="c">Rate / Night</th>
        <th class="c">Duration</th>
        <th class="r">Amount (₹)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Room Accommodation - Room ${booking.roomNo} (${booking.roomType || 'Deluxe'})</td>
        <td class="c m">₹${ratePerNight.toLocaleString('en-IN')}</td>
        <td class="c m">${nights}N</td>
        <td class="r m" style="font-weight: 700;">₹${totalAmount.toLocaleString('en-IN')}</td>
      </tr>
      <tr>
        <td>Restaurant POS / Room Service F&amp;B Charges</td>
        <td class="c m">—</td>
        <td class="c m">—</td>
        <td class="r m">₹0</td>
      </tr>
      <tr>
        <td>Applicable Hospitality Taxes (CGST 6% + SGST 6%)</td>
        <td class="c m">12%</td>
        <td class="c m">Inclusive</td>
        <td class="r m">Included</td>
      </tr>
      <tr class="tot">
        <td colspan="3" class="r" style="text-transform: uppercase;">Total Folio Amount:</td>
        <td class="r m" style="font-size: 13px;">₹${totalAmount.toLocaleString('en-IN')}</td>
      </tr>
      <tr style="color: #166534; font-weight: 700;">
        <td colspan="3" class="r" style="text-transform: uppercase;">Advance Received:</td>
        <td class="r m">- ₹${advancePaid.toLocaleString('en-IN')}</td>
      </tr>
      <tr class="tot" style="background: #f1f5f9; font-size: 13px;">
        <td colspan="3" class="r" style="text-transform: uppercase; font-weight: 900;">Net Balance Due:</td>
        <td class="r m" style="font-weight: 900; color: #020617;">₹${balance.toLocaleString('en-IN')}</td>
      </tr>
    </tbody>
  </table>

  <div class="terms">
    <p>• Government photo identity proof is mandatory at check-in for all occupants.</p>
    <p>• Standard check-out time is 11:00 AM. Late check-out is subject to room availability.</p>
    <p>• Hotel management is not responsible for valuables not deposited in the front desk security locker.</p>
  </div>

  <div class="sigs">
    <div class="sig-line">
      <div>Guest Signature</div>
      <div class="sig-sub">I acknowledge receipt &amp; agree to hotel policies</div>
    </div>
    <div class="sig-line">
      <div>Front Desk Cashier / Duty Manager</div>
      <div class="sig-sub">Authorized Stamp &amp; Signature</div>
    </div>
  </div>
</body>
</html>`;

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    const cleanupFrame = () => {
      try {
        const frame = document.getElementById('moliaan-print-frame');
        if (frame && frame.parentNode) {
          frame.parentNode.removeChild(frame);
        }
      } catch (e) {}
    };

    // Safely listen for print completion
    try {
      iframe.contentWindow.onafterprint = cleanupFrame;
    } catch (e) {}

    // Allow browser layout engine to paint before triggering print
    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (err) {
        console.error('Iframe print error, falling back to window.print():', err);
        window.print();
      }
      // Keep frame available for preview generation; only clean up after ample time if onafterprint didn't fire
      setTimeout(cleanupFrame, 120000);
    }, 350);
  }, [triggerNotice]);

  // Execute Night Audit
  const handleExecuteNightAudit = useCallback(() => {
    setShowNightAuditModal(false);
    setShowMoreActions(false);
    setDateRange({ start: '19-09-2026 Fri', end: '26-09-2026 Sat' });
    triggerNotice('🌙 Night Audit complete: System date rolled over to 19 Sep 2026.');
  }, [triggerNotice]);

  // Submit Walk-in Reservation
  const handleConfirmWalkIn = useCallback(() => {
    if (!walkInForm.guestName.trim()) {
      triggerNotice('Please enter Guest Full Name');
      return;
    }

    // FIX 2: Pre-commit atomic conflict verification against fresh localStorage
    try {
      const freshRooms = JSON.parse(localStorage.getItem('moliaan_hotel_rooms') || '[]');
      const targetRoomEntity = freshRooms.find(r => String(r.id) === String(walkInForm.roomNo) || String(r.roomNumber) === String(walkInForm.roomNo));
      if (targetRoomEntity && (targetRoomEntity.status === 'Occupied' || targetRoomEntity.status === 'Staying')) {
        notify?.(`Conflict: Room ${walkInForm.roomNo} was just booked by another terminal.`, 'error');
        triggerNotice(`Conflict: Room ${walkInForm.roomNo} was just booked by another terminal.`);
        return;
      }
      const freshReservations = JSON.parse(localStorage.getItem('moliaan_custom_reservations_v4') || localStorage.getItem('moliaan_reservations') || '[]');
      const inDate = new Date('2026-09-18');
      const outDate = new Date('2026-09-20');
      const hasConflict = freshReservations.some(res => {
        if (String(res.roomNo) !== String(walkInForm.roomNo) && String(res.roomId) !== String(walkInForm.roomNo)) return false;
        if (res.status === 'Cancelled' || res.status === 'Checked-out') return false;
        const rIn = new Date(res.checkInDate || res.checkIn || 0);
        const rOut = new Date(res.checkOutDate || res.checkOut || 0);
        return inDate < rOut && outDate > rIn;
      });
      if (hasConflict) {
        notify?.(`Conflict: Room ${walkInForm.roomNo} was just booked by another terminal.`, 'error');
        triggerNotice(`Conflict: Room ${walkInForm.roomNo} was just booked by another terminal.`);
        return;
      }
    } catch (e) {
      console.warn('Pre-commit conflict check failed', e);
    }
    const targetRoom = HOTEL_ROOMS_CATALOG.find((r) => r.roomNo === walkInForm.roomNo);
    const newId = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
    const nights = Number(walkInForm.nights) || 1;
    const tariff = Number(walkInForm.tariffPerNight) || targetRoom?.defaultRate || 3500;
    const advance = Number(walkInForm.advancePaid) || tariff * nights;

    const newBooking = {
      id: newId,
      bookingNo: newId,
      guestName: walkInForm.guestName.trim(),
      phone: walkInForm.phone.trim() || '+91 98765 00000',
      email: `${walkInForm.guestName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      roomNo: walkInForm.roomNo,
      roomType: targetRoom?.type || 'Deluxe',
      floor: targetRoom?.floorName || 'Ground Floor',
      checkInDate: '2026-09-18',
      checkOutDate: '2026-09-20',
      checkIn: '18 Sep 2026 (Thu)',
      checkOut: '20 Sep 2026 (Sat)',
      nights,
      pax: { adults: Number(walkInForm.adults) || 2, children: Number(walkInForm.children) || 0 },
      adults: Number(walkInForm.adults) || 2,
      children: Number(walkInForm.children) || 0,
      tariffPerNight: tariff,
      totalTariff: tariff * nights,
      totalAmount: tariff * nights,
      advancePaid: advance,
      balanceDue: Math.max(0, tariff * nights - advance),
      balance: Math.max(0, tariff * nights - advance),
      status: 'Checked-in',
      bookingSource: 'Walk-in',
      source: 'Walk-in',
      startDay: 0,
      span: nights + 1
    };

    setReservationsData((prev) => [newBooking, ...prev]);

    // Update custom reservations in localStorage
    try {
      const existingRes = JSON.parse(localStorage.getItem('moliaan_custom_reservations_v4') || '[]');
      localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify([newBooking, ...existingRes]));
      localStorage.setItem('moliaan_reservations', JSON.stringify([newBooking, ...existingRes]));

      // Also record invoice to moliaan_sales_invoices
      const invNo = `INV-RES-${newBooking.id.replace('RES-', '')}`;
      const now = new Date();
      const nowStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      const invoiceEntry = {
        id: invNo,
        invoiceNo: invNo,
        guestName: newBooking.guestName,
        customerName: newBooking.guestName,
        source: `Room ${newBooking.roomNo} (${newBooking.roomType})`,
        sourceType: 'Room Booking',
        baseAmount: Math.round((newBooking.totalAmount || 0) / 1.12),
        gst: Math.round((newBooking.totalAmount || 0) - ((newBooking.totalAmount || 0) / 1.12)),
        totalAmount: newBooking.totalAmount || 0,
        advancePaid: newBooking.advancePaid || 0,
        balanceDue: newBooking.balance || 0,
        paymentMode: (newBooking.advancePaid > 0) ? (newBooking.paymentMode || 'UPI') : 'Due on Desk',
        status: (newBooking.balance === 0) ? 'Paid' : (newBooking.advancePaid > 0 ? 'Partial' : 'Pending'),
        timestamp: newBooking.bookingCreatedAt || nowStr,
        items: [{ name: `${newBooking.roomType} (${newBooking.nights} Nights)`, qty: newBooking.nights, price: newBooking.tariffPerNight, amount: newBooking.totalAmount }],
        notes: `Channel: ${newBooking.channel || newBooking.source || 'Direct Walk-in'}`
      };
      const existingInvoices = JSON.parse(localStorage.getItem('moliaan_sales_invoices') || '[]');
      localStorage.setItem('moliaan_sales_invoices', JSON.stringify([invoiceEntry, ...existingInvoices]));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn(e);
    }

    // Update moliaan_hotel_rooms in localStorage
    try {
      const roomsSaved = localStorage.getItem('moliaan_hotel_rooms');
      if (roomsSaved) {
        const parsedRooms = JSON.parse(roomsSaved);
        const updatedRooms = parsedRooms.map((r) => {
          if (String(r.id) === String(newBooking.roomNo) || String(r.roomNumber) === String(newBooking.roomNo)) {
            return {
              ...r,
              status: 'Occupied',
              guest: newBooking.guestName,
              guestName: newBooking.guestName,
              phone: newBooking.phone
            };
          }
          return r;
        });
        localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(updatedRooms));
      }
    } catch (e) {
      console.warn(e);
    }

    setSelectedBookingId(newId);
    setActiveRowNo(walkInForm.roomNo);
    sessionStorage.removeItem('moliaan_reservation_form_draft');
    setShowWalkInModal(false);
    triggerNotice(`Walk-in guest ${newBooking.guestName} checked in to Room ${newBooking.roomNo}!`);
    notify?.(`Room ${newBooking.roomNo} (${newBooking.guestName}) checked in successfully as In-House Guest`, 'success');
  }, [walkInForm, triggerNotice, notify]);

  // Submit Block Room for Maintenance
  const handleConfirmBlockRoom = useCallback(() => {
    const targetRoom = HOTEL_ROOMS_CATALOG.find((r) => r.roomNo === blockForm.roomNo);
    const blockId = `BLK-${blockForm.roomNo}-${Date.now().toString().slice(-4)}`;
    const nights = Number(blockForm.nights) || 2;

    const newBlock = {
      id: blockId,
      bookingNo: `BLK-${blockForm.roomNo}`,
      guestName: `Block: ${blockForm.reason}`,
      phone: 'Engineering Dept',
      email: 'maintenance@hotel.com',
      roomNo: blockForm.roomNo,
      roomType: targetRoom?.type || 'Deluxe',
      floor: targetRoom?.floorName || 'Ground Floor',
      checkInDate: '2026-09-18',
      checkOutDate: '2026-09-21',
      checkIn: '18 Sep 2026 (Thu)',
      checkOut: '21 Sep 2026 (Sun)',
      nights,
      pax: { adults: 0, children: 0 },
      adults: 0,
      children: 0,
      tariffPerNight: 0,
      totalTariff: 0,
      totalAmount: 0,
      advancePaid: 0,
      balanceDue: 0,
      balance: 0,
      status: blockForm.status,
      bookingSource: 'Engineering Block',
      source: 'Engineering Block',
      startDay: 0,
      span: nights + 1
    };

    setReservationsData((prev) => [newBlock, ...prev]);
    setSelectedBookingId(blockId);
    setActiveRowNo(blockForm.roomNo);
    setShowBlockRoomModal(false);
    setShowMoreActions(false);
    triggerNotice(`Room ${blockForm.roomNo} placed under ${blockForm.status}.`);
  }, [blockForm, triggerNotice]);

  // Submit Room Swap / Shift
  const handleConfirmRoomSwap = useCallback(() => {
    if (!selectedBooking) return;
    const destRoom = HOTEL_ROOMS_CATALOG.find((r) => r.roomNo === swapForm.targetRoomNo);

    setReservationsData((prev) =>
      prev.map((b) => {
        if (b.id === selectedBooking.id) {
          return {
            ...b,
            roomNo: swapForm.targetRoomNo,
            roomType: destRoom?.type || b.roomType,
            floor: destRoom?.floorName || b.floor
          };
        }
        return b;
      })
    );

    setActiveRowNo(swapForm.targetRoomNo);
    setShowRoomSwapModal(false);
    setShowMoreActions(false);
    triggerNotice(
      `Guest ${selectedBooking.guestName} transferred from Room ${selectedBooking.roomNo} to Room ${swapForm.targetRoomNo}.`
    );
  }, [selectedBooking, swapForm, triggerNotice]);

  // Submit Group Booking Allocation
  const handleConfirmGroupBooking = useCallback(() => {
    if (!groupForm.groupName.trim()) {
      triggerNotice('Please provide Group Name');
      return;
    }
    const count = Number(groupForm.roomCount) || 2;
    // Find unbooked rooms on target floor
    const candidateRooms = HOTEL_ROOMS_CATALOG.filter(
      (r) =>
        (groupForm.floor === 'All Floors' || r.floorName === groupForm.floor) &&
        (groupForm.roomType === 'All Types' || r.type === groupForm.roomType)
    ).slice(0, count);

    if (candidateRooms.length === 0) {
      triggerNotice('No matching rooms available for group allocation');
      return;
    }

    const newBookings = candidateRooms.map((room, idx) => {
      const gid = `GRP-${Date.now().toString().slice(-4)}-${idx + 1}`;
      return {
        id: gid,
        bookingNo: gid,
        guestName: `${groupForm.groupName} (${groupForm.leaderName} #${idx + 1})`,
        phone: groupForm.phone,
        email: 'group@tour.com',
        roomNo: room.roomNo,
        roomType: room.type,
        floor: room.floorName,
        checkInDate: '2026-09-18',
        checkOutDate: '2026-09-21',
        checkIn: '18 Sep 2026 (Thu)',
        checkOut: '21 Sep 2026 (Sun)',
        nights: Number(groupForm.nights) || 3,
        pax: { adults: 2, children: 0 },
        adults: 2,
        children: 0,
        tariffPerNight: room.defaultRate,
        totalTariff: room.defaultRate * 3,
        totalAmount: room.defaultRate * 3,
        advancePaid: Math.floor(Number(groupForm.advancePaid) / count),
        balanceDue: room.defaultRate * 3 - Math.floor(Number(groupForm.advancePaid) / count),
        balance: room.defaultRate * 3 - Math.floor(Number(groupForm.advancePaid) / count),
        status: 'Confirmed',
        bookingSource: 'Group / Tour',
        source: 'Group / Tour',
        startDay: 0,
        span: 4
      };
    });

    setReservationsData((prev) => [...newBookings, ...prev]);
    setShowGroupModal(false);
    triggerNotice(`Group ${groupForm.groupName} allocated across ${candidateRooms.length} rooms.`);
  }, [groupForm, triggerNotice]);

  // Sync active booking when room row changes (guarded to avoid re-renders)
  useEffect(() => {
    if (visibleRooms.length === 0) return;
    const clampedRowIdx = Math.max(0, Math.min(roomRowIdx, visibleRooms.length - 1));
    const currRoom = visibleRooms[clampedRowIdx];
    if (currRoom) {
      if (currRoom.roomNo !== activeRowNo) {
        setActiveRowNo(currRoom.roomNo);
      }
      if (currRoom.bookings.length > 0) {
        const clampedBIdx = Math.max(0, Math.min(roomBookingIdx, currRoom.bookings.length - 1));
        const activeB = currRoom.bookings[clampedBIdx];
        if (activeB && activeB.id !== selectedBookingId) {
          setSelectedBookingId(activeB.id);
        }
      }
    }
  }, [roomRowIdx, roomBookingIdx, visibleRooms, activeRowNo, selectedBookingId]);

  // DOM Focus Sync & Viewport Scroll Centering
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
    }

    if (targetSelector) {
      const activeEl = document.activeElement;
      const isTypingOrInModal = Boolean(
        activeEl &&
        (
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName) ||
          activeEl.isContentEditable ||
          activeEl.getAttribute?.('data-moliaan-select') === 'true' ||
          activeEl.closest?.('[role="dialog"]')
        )
      );
      if (isTypingOrInModal) return;

      const el = document.querySelector(targetSelector);
      if (el) {
        // Only steal focus if user is actively keyboard navigating outside grid
        if (currentLevel !== LEVEL_2_GRID && typeof el.focus === 'function' && document.activeElement !== el) {
          el.focus({ preventScroll: true });
        }
        if (currentLevel === LEVEL_2_GRID && roomRowIdx > 0) {
          el.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
        }
      }
    }
  }, [currentLevel, topActionIdx, filterIdx, roomRowIdx, roomBookingIdx, visibleRooms]);

  // ============================================================================
  // DETERMINISTIC 2D SPATIAL ENGINE & HOTKEY DISPATCHER
  // ============================================================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 0. Active Modal Hotkeys: Booking Type Selector
      if (showBookingTypeModal) {
        if (e.key === '1' || e.key === 'F4') {
          e.preventDefault();
          setShowBookingTypeModal(false);
          handleWalkIn();
          return;
        }
        if (e.key === '2' || (e.altKey && (e.key === 'c' || e.key === 'C'))) {
          e.preventDefault();
          setShowBookingTypeModal(false);
          handleCorporateBooking();
          return;
        }
        if (e.key === '3' || e.key === 'F6') {
          e.preventDefault();
          setShowBookingTypeModal(false);
          handleGroupBooking();
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowBookingTypeModal(false);
          return;
        }
      }

      // 1. Global Function Keys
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
        e.preventDefault();
        handleFocusSearch();
        return;
      }
      if (e.key === 'F6') {
        e.preventDefault();
        handleGroupBooking();
        return;
      }
      if (e.altKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        setShowBlockRoomModal(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handlePrintMatrix();
        return;
      }
      if (e.key === 'F7') {
        e.preventDefault();
        setShowRoomSwapModal(true);
        return;
      }
      if (e.key === 'F8') {
        e.preventDefault();
        handleCancelBooking();
        return;
      }
      if (e.key === 'F12') {
        e.preventDefault();
        setShowNightAuditModal(true);
        return;
      }
      // Tab View Shortcuts: Tape Chart (Alt+1 / Alt+T), List View (Alt+2 / Alt+L), Arrivals (Alt+3 / Alt+Q)
      if (e.altKey && (e.key === '1' || e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        setActiveView('TAPE_CHART');
        triggerNotice('Switched to Tape Chart Matrix (Alt+1)');
        return;
      }
      if (e.altKey && (e.key === '2' || e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        setActiveView('LIST_VIEW');
        triggerNotice('Switched to List View (Alt+2)');
        return;
      }
      if (e.altKey && (e.key === '3' || e.key === 'q' || e.key === 'Q' || e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        setActiveView('ARRIVALS');
        triggerNotice('Switched to Arrivals & Bookings (Alt+3)');
        return;
      }

      // Close open modals / dropdowns on Escape
      if (e.key === 'Escape') {
        if (showBookingTypeModal) {
          setShowBookingTypeModal(false);
          e.preventDefault();
          return;
        }
        if (detailsModalOpen) {
          setDetailsModalOpen(false);
          e.preventDefault();
          return;
        }
        if (expressDrawerRoom) {
          setExpressDrawerRoom(null);
          e.preventDefault();
          return;
        }
        if (showGroupModal) {
          setShowGroupModal(false);
          e.preventDefault();
          return;
        }
        if (showBlockRoomModal) {
          setShowBlockRoomModal(false);
          e.preventDefault();
          return;
        }
        if (showRoomSwapModal) {
          setShowRoomSwapModal(false);
          e.preventDefault();
          return;
        }
        if (showLegendModal) {
          setShowLegendModal(false);
          e.preventDefault();
          return;
        }
        if (showDatePicker) {
          setShowDatePicker(false);
          e.preventDefault();
          return;
        }
        if (showNightAuditModal) {
          setShowNightAuditModal(false);
          e.preventDefault();
          return;
        }
        if (showMoreActions) {
          setShowMoreActions(false);
          e.preventDefault();
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          searchInputRef.current?.blur();
          setCurrentLevel(LEVEL_2_GRID);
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

      // If a modal is open, let standard dialog interaction proceed
      if (isAnyModalOpen) return;

      const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);

      // Reset Timeline to Today on T keypress
      if (!isInput && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        handleJumpToToday();
        return;
      }

      // 2. Tab Navigation between Linear Levels
      if (e.key === 'Tab') {
        if (viewMode === 'ARRIVALS') return;
        if (!isInput) {
          e.preventDefault();
          if (e.shiftKey) {
            setCurrentLevel((prev) => (prev - 1 + 3) % 3);
          } else {
            setCurrentLevel((prev) => (prev + 1) % 3);
          }
          return;
        }
      }

      // 3. Arrow Keys 2D Spatial Steering
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (viewMode === 'ARRIVALS') return;
        if (isInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          return; // Allow text editing inside search
        }

        e.preventDefault();

        if (e.key === 'ArrowUp') {
          if (currentLevel === LEVEL_2_GRID) {
            if (roomRowIdx > 0) {
              setRoomRowIdx((prev) => prev - 1);
            } else {
              setCurrentLevel(LEVEL_1_FILTERS);
            }
          } else if (currentLevel === LEVEL_1_FILTERS) {
            setCurrentLevel(LEVEL_0_ACTIONS);
          }
        } else if (e.key === 'ArrowDown') {
          if (searchInputRef?.current && document.activeElement === searchInputRef.current) {
            e.preventDefault();
            searchInputRef.current.blur();
            setRoomRowIdx(0);
            setCurrentLevel(LEVEL_2_GRID);
          } else if (currentLevel === LEVEL_0_ACTIONS) {
            setCurrentLevel(LEVEL_1_FILTERS);
          } else if (currentLevel === LEVEL_1_FILTERS) {
            setCurrentLevel(LEVEL_2_GRID);
          } else if (currentLevel === LEVEL_2_GRID) {
            if (roomRowIdx < visibleRooms.length - 1) {
              setRoomRowIdx((prev) => prev + 1);
            }
          }
        } else if (e.key === 'ArrowLeft') {
          if (currentLevel === LEVEL_0_ACTIONS) {
            setTopActionIdx((prev) => (prev - 1 + TOP_ACTION_KEYS.length) % TOP_ACTION_KEYS.length);
          } else if (currentLevel === LEVEL_1_FILTERS) {
            setFilterIdx((prev) => (prev - 1 + FILTER_KEYS.length) % FILTER_KEYS.length);
          } else if (currentLevel === LEVEL_2_GRID) {
            setRoomBookingIdx((prev) => Math.max(0, prev - 1));
          }
        } else if (e.key === 'ArrowRight') {
          if (currentLevel === LEVEL_0_ACTIONS) {
            setTopActionIdx((prev) => (prev + 1) % TOP_ACTION_KEYS.length);
          } else if (currentLevel === LEVEL_1_FILTERS) {
            setFilterIdx((prev) => (prev + 1) % FILTER_KEYS.length);
          } else if (currentLevel === LEVEL_2_GRID) {
            const activeRoom = visibleRooms[roomRowIdx];
            if (activeRoom && activeRoom.bookings.length > 0 && roomBookingIdx < activeRoom.bookings.length - 1) {
              setRoomBookingIdx((prev) => prev + 1);
            }
          }
        }
        return;
      }

      // 4. Enter Key Execution
      if (e.key === 'Enter') {
        if (viewMode === 'ARRIVALS') return;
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
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    viewMode,
    currentLevel,
    topActionIdx,
    filterIdx,
    roomRowIdx,
    roomBookingIdx,
    visibleRooms,
    isAnyModalOpen,
    showBookingTypeModal,
    detailsModalOpen,
    showWalkInModal,
    showGroupModal,
    showBlockRoomModal,
    showRoomSwapModal,
    showLegendModal,
    showNightAuditModal,
    showMoreActions,
    handleNewBooking,
    handleCorporateBooking,
    handleWalkIn,
    handleGroupBooking,
    handleFocusSearch,
    handleModifyBooking,
    handleCancelBooking,
    handleViewDetails,
    handlePrintMatrix,
    triggerNotice
  ]);

  // Focus Tester Helper Functions
  const isItemFocused = (level, keyOrIdx) => {
    if (currentLevel !== level) return false;
    if (level === LEVEL_0_ACTIONS) return TOP_ACTION_KEYS[topActionIdx] === keyOrIdx;
    if (level === LEVEL_1_FILTERS) return FILTER_KEYS[filterIdx] === keyOrIdx;
    return false;
  };

  const getFocusRing = (level, keyOrIdx) => {
    return isItemFocused(level, keyOrIdx) ? FOCUS_CLASS : '';
  };

  return (
    <>
      {/* Desktop Workstation View (>= 1024px) */}
      {!isMobileScreen && (
        <div
          ref={containerRef}
          className="hidden lg:flex h-full flex-1 overflow-hidden flex-col justify-between bg-[#f8fafc] p-0 gap-2 font-sans text-slate-800 select-none"
        >
      {/* Toast Notification Banner */}
      {actionNotice && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* =========================================================================
       * 1. REBALANCED 2-ZONE HERO DECK & BALANCED CONTROLS (Task 2)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-2xs mb-2.5 select-none shrink-0 overflow-visible">
        {/* Top Row: Navigation Controls & Quick Stats */}
        <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-slate-100 overflow-visible select-none">
          {/* Left: Module Title & Workstation Tag */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-2xs border border-blue-100">
              <Calendar className="w-4 h-4"/>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-slate-900 tracking-tight leading-tight">Bookings</h1>
                <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-200/80 uppercase">
                  Workstation
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">
                Live Tape Chart, Reservations & Rooming List
              </p>
            </div>
          </div>

          {/* Center: Full-Width Expanding Enterprise Search Bar (No Dead Space) */}
          <div className="flex-1 mx-4 min-w-[240px]">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
              <input
                ref={searchInputRef}
                type="text"
                id="bookings-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      triggerNotice(`Searching for: "${searchQuery.trim()}"`);
                    }
                  }
                }}
                placeholder="Search by guest name, booking ID, phone number, room no... (Press F5)"
                className="w-full h-10 pl-9 pr-14 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200/90 focus:border-blue-500 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-2xs font-medium"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer transition-colors"
                  title="Clear search (Esc)"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
                <span className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-mono font-bold text-slate-500 shadow-2xs">
                  F5
                </span>
              </div>
            </div>
          </div>

          {/* Right: Primary Action Buttons Flush Right */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleWalkIn}
              className="h-10 px-3.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              title="Quick Check-In (Press F4)"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Check-In Guest</span>
              <span className="text-[10px] font-mono bg-emerald-700/80 px-1.5 py-0.5 rounded border border-emerald-400/30">F4</span>
            </button>
            <button
              type="button"
              data-nav-id="top-action-new-booking"
              tabIndex={0}
              onClick={() => handleNewBooking()}
              className={`h-10 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all active:scale-95 whitespace-nowrap cursor-pointer ${getFocusRing(
                LEVEL_0_ACTIONS,
                'new-booking'
              )}`}
            >
              <Plus className="w-4 h-4"/>
              <span>New Booking</span>
              <span className="text-[10px] font-mono bg-blue-700/60 border border-blue-400/30 px-1.5 py-0.5 rounded text-blue-100">
                F2
              </span>
              {isItemFocused(LEVEL_0_ACTIONS, 'new-booking') && <FocusBadge />}
            </button>
          </div>
        </div>

        {/* Row 2: Sub-header Filter Toolbar */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 select-none rounded-xl mt-2">
          
          {/* Left: View Mode Switchers */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="tape-chart-tab-btn"
              onClick={() => setActiveView('TAPE_CHART')}
              className={`h-8 px-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'TAPE_CHART'
                  ? 'bg-white text-blue-600 border border-blue-200 shadow-2xs'
                  : 'bg-transparent text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5"/>
              <span>Tape Chart</span>
              <span className="text-[10px] font-mono text-slate-400">Alt+1</span>
            </button>

            <button
              type="button"
              id="list-view-tab-btn"
              onClick={() => setActiveView('LIST_VIEW')}
              className={`h-8 px-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'LIST_VIEW'
                  ? 'bg-white text-blue-600 border border-blue-200 shadow-2xs'
                  : 'bg-transparent text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <List className="w-3.5 h-3.5"/>
              <span>List View</span>
              <span className="text-[10px] font-mono text-slate-400">Alt+2</span>
            </button>

            <button
              type="button"
              id="arrivals-tab-btn"
              onClick={() => setActiveView('ARRIVALS')}
              className={`h-8 px-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeView === 'ARRIVALS'
                  ? 'bg-white text-blue-600 border border-blue-200 shadow-2xs'
                  : 'bg-transparent text-slate-600 hover:bg-slate-200/60'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5"/>
              <span>Arrivals &amp; Bookings</span>
              <span className="text-[10px] font-mono text-slate-400">Alt+3</span>
            </button>
          </div>



          {/* Right: Occupancy Badge & Today Navigation Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="h-8 px-3 bg-white border border-slate-200 rounded-xl flex items-center gap-1.5 text-xs shadow-2xs">
              <span className="text-slate-500 font-medium">Occupancy:</span>
              <span className="font-mono font-bold text-slate-800">{occupancyStats.occupied}/{occupancyStats.total}</span>
              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded text-[10px]">{occupancyStats.pct}%</span>
            </div>

            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5 shadow-2xs">
              <button
                type="button"
                id="prev-14-days-btn"
                onClick={handlePrev14Days}
                className="h-7 px-2 rounded-lg hover:bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-700 transition-colors active:scale-95 cursor-pointer"
                title="Shift -14 Days Backward"
              >
                &lt; Prev 14 Days
              </button>

              <button
                type="button"
                id="prev-day-btn"
                onClick={handlePrevDate}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors active:scale-95 cursor-pointer"
                title="Previous Day (Shift backward)"
              >
                <ChevronLeft className="w-4 h-4"/>
              </button>

              <button
                type="button"
                id="jump-today-btn"
                onClick={handleJumpToToday}
                className="h-7 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-xs font-bold text-slate-700 transition-all flex items-center gap-1 cursor-pointer"
                title="Jump to Today (Press T)"
              >
                <span>Today</span>
                <span className="text-[10px] font-mono text-slate-400">T</span>
              </button>

              <button
                type="button"
                id="next-day-btn"
                onClick={handleNextDate}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors active:scale-95 cursor-pointer"
                title="Next Day (Shift forward)"
              >
                <ChevronRight className="w-4 h-4"/>
              </button>

              <button
                type="button"
                id="next-14-days-btn"
                onClick={handleNext14Days}
                className="h-7 px-2 rounded-lg hover:bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-700 transition-colors active:scale-95 cursor-pointer"
                title="Shift +14 Days Forward"
              >
                Next 14 Days &gt;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * DAILY BOOKING & PMS TELEMETRY SUMMARY STRIP (Synchronized with Front Desk)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-3 text-xs shadow-2xs select-none shrink-0 overflow-x-auto no-scrollbar mb-1">
        {/* Left: Active Focus Date with Visual Indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-100 shadow-2xs">
            <Calendar className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium text-[11px]">Viewing:</span>
            <span className="font-extrabold text-blue-900 bg-blue-50 border border-blue-200/90 px-2.5 py-0.5 rounded-lg whitespace-nowrap shadow-2xs">
              {focusDateLabel}
            </span>
          </div>
        </div>

        {/* Right: 5 Strict PMS Status Telemetry Counters & Live Filters */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {/* Reset Filter Button if Active */}
          {selectedStatus !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedStatus('ALL')}
              className="h-8 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 bg-slate-900 hover:bg-slate-800 text-white shadow-2xs"
              title="Reset filter and view All Rooms"
            >
              All: {roomStats.total}
            </button>
          )}

          {/* Available Pill */}
          <button
            type="button"
            onClick={() => setSelectedStatus((prev) => prev === 'AVAILABLE' ? 'ALL' : 'AVAILABLE')}
            className={`h-8 bg-emerald-50 text-emerald-800 border-2 border-emerald-500 font-bold px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
              selectedStatus === 'AVAILABLE' ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs bg-emerald-100' : 'hover:bg-emerald-100/70'
            }`}
            title="Filter Available Rooms"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>Available:</span>
            <span className="font-mono font-black">{roomStats.counts.Available}</span>
          </button>

          {/* Staying Pill */}
          <button
            type="button"
            onClick={() => setSelectedStatus((prev) => prev === 'STAYING' ? 'ALL' : 'STAYING')}
            className={`h-8 bg-indigo-50 text-indigo-800 border-2 border-indigo-500 font-bold px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
              selectedStatus === 'STAYING' ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs bg-indigo-100' : 'hover:bg-indigo-100/70'
            }`}
            title="Filter In-House Guests (Staying)"
          >
            <span className="w-2 h-2 rounded-full bg-indigo-600" />
            <span>Staying:</span>
            <span className="font-mono font-black">{roomStats.counts.Occupied}</span>
          </button>

          {/* Reserved Pill */}
          <button
            type="button"
            onClick={() => setSelectedStatus((prev) => prev === 'RESERVED' ? 'ALL' : 'RESERVED')}
            className={`h-8 bg-sky-50 text-sky-800 border-2 border-sky-500 font-bold px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
              selectedStatus === 'RESERVED' ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs bg-sky-100' : 'hover:bg-sky-100/70'
            }`}
            title="Filter Reserved Rooms"
          >
            <span className="w-2 h-2 rounded-full bg-sky-600" />
            <span>Reserved:</span>
            <span className="font-mono font-black">{roomStats.counts.Reserved}</span>
          </button>

          {/* Dirty Pill */}
          <button
            type="button"
            onClick={() => setSelectedStatus((prev) => prev === 'DIRTY' ? 'ALL' : 'DIRTY')}
            className={`h-8 bg-amber-50 text-amber-800 border-2 border-amber-500 font-bold px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
              selectedStatus === 'DIRTY' ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs bg-amber-100' : 'hover:bg-amber-100/70'
            }`}
            title="Filter Dirty Rooms (Needs Housekeeping)"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Dirty:</span>
            <span className="font-mono font-black">{roomStats.counts.Dirty}</span>
          </button>

          {/* Under Repair Pill */}
          <button
            type="button"
            onClick={() => setSelectedStatus((prev) => prev === 'MAINTENANCE' ? 'ALL' : 'MAINTENANCE')}
            className={`h-8 bg-orange-50 text-orange-800 border-2 border-orange-500 font-bold px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
              selectedStatus === 'MAINTENANCE' ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs bg-orange-100' : 'hover:bg-orange-100/70'
            }`}
            title="Filter Under Repair (Maintenance) Rooms"
          >
            <Wrench className="w-3.5 h-3.5 text-orange-600" />
            <span>Under Repair:</span>
            <span className="font-mono font-black">{roomStats.counts.Maintenance}</span>
          </button>

          {/* Live Occupancy Rate */}
          <div className="h-8 flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200/90 text-slate-800 font-bold whitespace-nowrap shadow-2xs">
            <span className="text-xs text-slate-600 font-semibold">Occupancy:</span>
            <span className="font-mono font-bold text-slate-900">
              {roomStats.occupiedOrReserved}/{roomStats.total}
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              roomStats.occupancyPercent >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {roomStats.occupancyPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * ACTIVE SELECTED RESERVATION PILL IN HERO DECK (Task 2)
       * ========================================================================= */}
      {selectedBooking && viewMode !== 'ARRIVALS' && (
        <div className="flex items-center gap-3 bg-blue-50/80 border border-blue-200 px-3 py-1.5 rounded-xl text-xs select-text shrink-0 animate-in fade-in duration-150">
          <span className="font-bold text-blue-900 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-blue-600" />
            {selectedBooking.guestName}
          </span>
          <span className="text-slate-400">•</span>
          <span className="font-semibold text-slate-700">
            Room {selectedBooking.roomNo} ({selectedBooking.roomType})
          </span>
          <span className="text-slate-400">•</span>
          <span className="font-mono text-slate-600">
            {selectedBooking.bookingId || selectedBooking.bookingNo || selectedBooking.id}
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              STATUS_CONFIG[selectedBooking.status]?.pillBg || 'bg-slate-100'
            } ${STATUS_CONFIG[selectedBooking.status]?.pillText || 'text-slate-800'}`}
          >
            {selectedBooking.status}
          </span>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowRoomSwapModal(true)}
              className="text-slate-600 hover:text-blue-700 font-semibold cursor-pointer text-[11px] flex items-center gap-1"
            >
              <ArrowRightLeft className="w-3 h-3 text-slate-400" />
              <span>Shift Room (F7)</span>
            </button>
            <button
              type="button"
              onClick={handleViewDetails}
              className="text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer text-[11px]"
            >
              View Folio (Enter)
            </button>
            <button
              type="button"
              onClick={() => setSelectedBookingId(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded"
              title="Deselect"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 3. MAIN WORKSTATION: FULL-WIDTH 14-DAY TAPE CHART, LIST VIEW, OR ARRIVALS
       * ========================================================================= */}
      {viewMode === 'TAPE' ? (
        /* Full-Width 14-Day Tape Chart Gantt Matrix */
        <div className="flex-1 min-h-0 w-full bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col">
          <div
            ref={(el) => {
              gridScrollRef.current = el;
              tapeChartScrollRef.current = el;
            }}
            id="tape-chart-scroll-container"
            className="flex-1 overflow-x-auto overflow-y-auto min-w-[960px] relative scroll-smooth"
          >
            {/* Grid Header Row (Sticky Top) */}
            <div className="flex bg-slate-100/95 backdrop-blur-xs border-b border-slate-200 text-xs font-semibold text-slate-600 select-none sticky top-0 z-20">
              {/* Frozen Left Header (Sticky Left + Sticky Top) */}
              <div className="w-64 shrink-0 grid grid-cols-8 border-r-2 border-slate-300 sticky left-0 top-0 z-30 bg-slate-100 shadow-xs">
                <div className="col-span-4 px-3 py-2.5 font-bold text-slate-700">Room</div>
                <div className="col-span-3 px-2 py-2.5 font-bold text-slate-700">Type</div>
                <div className="col-span-1 px-1 py-2.5 font-bold text-slate-700 text-center">Cap.</div>
              </div>

              {/* Date Columns (12 days) with Solid Sticky Left and Clean Horizontal Scroll */}
              <div className="flex-1 min-w-0">
                <div
                  className="grid divide-x divide-slate-200 w-full h-full"
                  style={{ gridTemplateColumns: `repeat(${DATES.length}, minmax(110px, 1fr))` }}
                >
                  {DATES.map((d, dIdx) => {
                    const isCol1 = dIdx === 0;
                    return (
                      <button
                        type="button"
                        key={d.id}
                        id={`tape-header-col-${dIdx}`}
                        onClick={() => {
                          handleSelectDate(d.date);
                        }}
                        onDoubleClick={() => {
                          setPickerDateValue(d.id);
                          setShowDatePicker(true);
                        }}
                        title={`${d.day} ${d.month} (${d.weekday}) — Click to shift timeline start here | Double-click for Date Picker`}
                        className={`py-2 px-1 text-center transition-all relative group/dcol cursor-pointer select-none outline-none ${
                          isCol1
                            ? 'bg-blue-600 text-white font-black shadow-xs ring-2 ring-blue-500 ring-inset'
                            : d.isToday
                            ? 'bg-blue-50 text-blue-900 font-bold hover:bg-blue-100/80'
                            : 'text-slate-700 font-medium hover:bg-slate-200/80 hover:text-slate-900'
                        }`}
                      >
                        {d.isToday && (
                          <>
                            <span id="tape-col-today" className="sr-only">Today Column</span>
                            <span
                              className={`absolute -top-1 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full shadow-2xs tracking-tight ${
                                isCol1 ? 'bg-amber-300 text-slate-950 ring-1 ring-amber-400' : 'bg-amber-400 text-slate-900'
                              }`}
                            >
                              Today
                            </span>
                          </>
                        )}
                        {isCol1 && !d.isToday && (
                          <span className="absolute -top-1 left-1/2 -translate-x-1/2 bg-blue-800 text-white text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full shadow-2xs tracking-tight ring-1 ring-blue-400">
                            Active
                          </span>
                        )}
                        <div className="text-[11px] leading-tight font-extrabold flex items-center justify-center gap-1">
                          <span>{d.day} {d.month}</span>
                          <Calendar className="w-2.5 h-2.5 opacity-0 group-hover/dcol:opacity-70 transition-opacity text-current" />
                        </div>
                        <div
                          className={`text-[10px] uppercase tracking-wider ${
                            isCol1 ? 'text-blue-100 font-bold' : d.isToday ? 'text-blue-700 font-bold' : 'text-slate-500'
                          }`}
                        >
                          {d.weekday}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Room Rows & Timeline Canvas */}
            <div className="divide-y divide-slate-200">
              {visibleRooms.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No rooms or reservations match the active filters.
                </div>
              ) : (
                visibleRooms.map((room, roomIdx) => {
                  const isCurrentRow = currentLevel === LEVEL_2_GRID && roomRowIdx === roomIdx;
                  const isRowSelected = activeRowNo === room.roomNo;
                  const q = searchQuery.trim().toLowerCase();
                  const isRoomSearchMatch = Boolean(
                    q && room.roomNo.toLowerCase().includes(q)
                  );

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
                      className={`flex min-h-[46px] transition-colors relative ${
                        isCurrentRow
                          ? 'border-l-4 border-l-blue-600 bg-blue-50/80 shadow-xs z-10'
                          : isRowSelected
                          ? 'bg-blue-50/50 border-l-4 border-l-blue-400'
                          : 'hover:bg-slate-50/50'
                      }`}
                    >
                      {/* Left Meta Cell (Sticky Left) */}
                      <div
                        className={`w-64 shrink-0 grid grid-cols-8 border-r-2 border-slate-300 sticky left-0 z-20 shadow-xs ${
                          isCurrentRow ? 'bg-blue-50' : 'bg-white'
                        } items-center text-xs py-1.5 cursor-pointer select-none`}
                      >
                        <div className="col-span-4 px-3 flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isCurrentRow ? 'bg-blue-600 ring-2 ring-blue-300' : 'bg-slate-400'
                            }`}
                          />
                          <span
                            className={`font-black tracking-tight ${
                              isRoomSearchMatch
                                ? 'text-amber-900 bg-amber-200 ring-2 ring-amber-400 px-1.5 py-0.5 rounded font-mono'
                                : isCurrentRow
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

                      {/* Timeline Canvas (DATES.length cols) */}
                      <div
                        className="flex-1 relative grid divide-x divide-slate-100 items-center p-1 overflow-visible min-w-0"
                        style={{ gridTemplateColumns: `repeat(${DATES.length}, minmax(110px, 1fr))` }}
                      >
                        {DATES.map((d, dIdx) => (
                          <div
                            key={d.id}
                            id={`room-${room.roomNo}-col-${dIdx}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenSlotBooking(room.roomNo, d.id);
                            }}
                            title={`Click to book Room ${room.roomNo} on ${d.day} ${d.month} (${d.weekday})`}
                            className={`h-full min-h-[38px] cursor-pointer transition-colors relative group/slot hover:bg-blue-100/50 ${
                              d.isToday ? 'bg-blue-50/30' : ''
                            }`}
                          >
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/slot:opacity-100 transition-opacity pointer-events-none">
                              <Plus className="w-3.5 h-3.5 text-blue-600 bg-white/95 rounded-full shadow-2xs p-0.5" />
                            </div>
                          </div>
                        ))}

                        {/* Booking Bars */}
                        <div
                          className="absolute inset-x-1 inset-y-1 grid gap-1 items-center pointer-events-none overflow-visible"
                          style={{ gridTemplateColumns: `repeat(${DATES.length}, minmax(0, 1fr))` }}
                        >
                          {room.bookings.map((b, bIdx) => {
                            const isThisBookingActive = isCurrentRow && roomBookingIdx === bIdx;
                            const isSelectedInDeck = selectedBookingId === b.id;
                            const config = STATUS_CONFIG[b.status] || STATUS_CONFIG.Confirmed;

                            const isBookingSearchMatch = Boolean(
                              q &&
                              ((b.guestName && b.guestName.toLowerCase().includes(q)) ||
                               (b.id && b.id.toLowerCase().includes(q)) ||
                               (b.bookingNo && b.bookingNo.toLowerCase().includes(q)) ||
                               (b.phone && b.phone.toLowerCase().includes(q)) ||
                               (room.roomNo && room.roomNo.toLowerCase().includes(q)))
                            );

                            const colStart = b.colStart || Math.max(1, Math.min(DATES.length, (b.startDay ?? 0) + 1));
                            const colSpan = b.colSpan || Math.max(1, Math.min(DATES.length - (b.startDay ?? 0), b.span ?? 2));

                            return (
                              <div
                                key={b.id}
                                data-nav-id={`booking-${b.id}`}
                                tabIndex={0}
                                onFocus={() => {
                                  if (roomRowIdx !== roomIdx || roomBookingIdx !== bIdx || selectedBookingId !== b.id || currentLevel !== LEVEL_2_GRID) {
                                    setCurrentLevel(LEVEL_2_GRID);
                                    setRoomRowIdx(roomIdx);
                                    setRoomBookingIdx(bIdx);
                                    setSelectedBookingId(b.id);
                                    setActiveRowNo(room.roomNo);
                                  }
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
                                  handleViewDetails();
                                }}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  handleViewDetails();
                                }}
                                style={{
                                  gridColumnStart: colStart,
                                  gridColumnEnd: `span ${colSpan}`
                                }}
                                title={`${b.guestName} (${b.bookingNo || b.id}) | Check-In: ${b.checkIn || b.checkInDate} (${b.checkInTime || '12:30 PM'}) → Check-Out: ${b.checkOut || b.checkOutDate} (${b.checkOutTime || '11:00 AM'})${b.bookingCreatedAt || b.createdAt ? ` | Booked: ${b.bookingCreatedAt || b.createdAt}` : ''}`}
                                className={`pointer-events-auto h-7 min-w-[70px] rounded-md px-2 flex items-center justify-between text-xs font-semibold cursor-pointer select-none border transition-all ${
                                  config.bg
                                } ${config.text} ${config.border} ${config.hover} ${
                                  isBookingSearchMatch
                                    ? 'ring-2 ring-amber-400 ring-offset-1 font-black shadow-md scale-[1.02] z-20'
                                    : isSelectedInDeck
                                    ? 'shadow-md ring-2 ring-slate-900/40'
                                    : 'shadow-2xs'
                                } ${isThisBookingActive ? FOCUS_CLASS : ''}`}
                              >
                                {/* Left Container: Guest Name / Group Name & Stay Duration */}
                                <div className="flex items-center gap-1 overflow-hidden min-w-0 pr-1">
                                  {b.isContinuingStay && (
                                    <span className="text-[9px] bg-black/30 text-amber-200 px-1 py-0.2 rounded font-mono font-bold shrink-0">
                                      ◂ In-House
                                    </span>
                                  )}
                                  <span className="text-[11px] font-bold truncate leading-tight" title={b.guestName}>
                                    {b.guestName}
                                  </span>
                                  <span className="text-[10px] opacity-80 shrink-0 font-medium whitespace-nowrap">
                                    • {b.isContinuingStay ? `${b.remainingNights}n left` : `${b.nights || 2}n`}
                                  </span>
                                  <span className="text-[9px] bg-black/25 px-1 py-0.2 rounded font-mono font-semibold shrink-0 hidden md:inline-flex items-center gap-0.5">
                                    🕒 {b.checkInTime || '12:30 PM'}
                                  </span>
                                </div>

                                {/* Right Container: Booking Voucher Badge & Focus Badge */}
                                <div className="flex items-center gap-1 shrink-0">
                                  <span className="text-[9px] font-mono font-bold bg-black/20 px-1.5 py-0.5 rounded border border-white/20 whitespace-nowrap">
                                    {b.bookingNo || b.id}
                                  </span>
                                  {isThisBookingActive && <FocusBadge label="ENTER ↵" />}
                                </div>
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
      ) : viewMode === 'LIST' ? (
        /* Full-Width Reservations List View Table */
        <div className="flex-1 min-h-0 w-full bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px] z-10 select-none">
                <tr>
                  <th className="py-3 px-4">Booking #</th>
                  <th className="py-3 px-4">Guest Details</th>
                  <th className="py-3 px-4">Room / Type</th>
                  <th className="py-3 px-4">Stay Dates</th>
                  <th className="py-3 px-4">Nights</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 text-right">Tariff</th>
                  <th className="py-3 px-4 text-right">Balance Due</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredReservationsList.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400 text-xs">
                      No reservations found for {focusDateLabel} matching the active filters.
                    </td>
                  </tr>
                ) : (
                  filteredReservationsList.map((res) => {
                    const config = STATUS_CONFIG[res.status] || STATUS_CONFIG.Confirmed;
                    const isSelected = selectedBookingId === res.id;
                    return (
                      <tr
                        key={res.id}
                        onClick={() => setSelectedBookingId(res.id)}
                        className={`hover:bg-slate-50/80 cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/50' : ''
                        }`}
                      >
                        <td className="py-2.5 px-4 font-mono font-black text-slate-950">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span>{res.bookingNo || res.id}</span>
                            {res.isFocusCheckIn && (
                              <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.2 rounded-full uppercase tracking-tight">
                                Arrival
                              </span>
                            )}
                            {res.isFocusCheckOut && (
                              <span className="text-[9px] font-bold bg-rose-100 text-rose-800 border border-rose-300 px-1.5 py-0.2 rounded-full uppercase tracking-tight">
                                Departure
                              </span>
                            )}
                            {res.isFocusStay && !res.isFocusCheckIn && !res.isFocusCheckOut && (
                              <span className="text-[9px] font-bold bg-blue-100 text-blue-800 border border-blue-300 px-1.5 py-0.2 rounded-full uppercase tracking-tight">
                                In-House
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-slate-900">{res.guestName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{res.phone || '+91 98765 43210'}</div>
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[11px]">
                            Room {res.roomNo}
                          </span>
                          <span className="ml-1.5 text-slate-600 font-medium text-[11px]">{res.roomType}</span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-700">
                          <div>
                            <span className="font-semibold">{res.checkIn || res.checkInDate}</span>
                            <span className="text-[10px] text-indigo-700 font-mono ml-1 font-bold">({res.checkInTime || '12:30 PM'})</span>
                            <span className="text-slate-400 mx-1">→</span>
                            <span className="font-semibold">{res.checkOut || res.checkOutDate}</span>
                            <span className="text-[10px] text-indigo-700 font-mono ml-1 font-bold">({res.checkOutTime || '11:00 AM'})</span>
                          </div>
                          {(res.bookingCreatedAt || res.createdAt) && (
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                              Booked: {res.bookingCreatedAt || res.createdAt}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {res.nights} Nights
                        </td>
                        <td className="py-2.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${config.pillBg} ${config.pillText} border ${config.pillBorder}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${config.bg}`} />
                            {res.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 text-[11px]">
                          {res.source || res.bookingSource}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                          ₹ {Number(res.totalAmount).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-700">
                          ₹ {Number(res.balance).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBookingId(res.id);
                              handleViewDetails();
                            }}
                            className="text-blue-600 hover:text-blue-800 font-bold focus:underline cursor-pointer"
                          >
                            Inspect (Enter)
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* In-Place Arrivals & In-House Guest Workstation */
        <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
          <React.Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Front Desk Workstation...</div>}>
            <FrontDeskPage
              isEmbedded={true}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              onFocusSearch={handleFocusSearch}
            />
          </React.Suspense>
        </div>
      )}

      {/* =========================================================================
       * 4. EXECUTIVE SHORTCUT FOOTER (Single-Row, Clean White Design)
       * ========================================================================= */}
      <footer className="h-10 bg-white border border-slate-200/90 rounded-xl px-3.5 shadow-xs flex items-center justify-between text-xs text-slate-600 shrink-0 select-none overflow-hidden gap-3">
        {/* Left: Keyboard Nav & Operational Shortcuts Reel */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
          {/* Section Indicator */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0 border border-slate-200/70">
            <Command className="w-3 h-3 text-slate-500" />
            <span>Hotkeys</span>
          </div>

          <div className="h-3.5 w-px bg-slate-200 shrink-0 mx-0.5" />

          {/* Operational Action Hotkeys */}
          {viewMode === 'ARRIVALS' ? (
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">F2</kbd>
                <span className="text-[11px] font-semibold text-slate-700">New Booking</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+1</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Arrivals</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+2</kbd>
                <span className="text-[11px] font-semibold text-slate-700">In-House</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+3</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Departures</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+4</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Unassigned</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">↑↓</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Navigate Rows</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Enter</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Action</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+O</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Tape Chart</span>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">F2</kbd>
                <span className="text-[11px] font-semibold text-slate-700">New</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+C</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Corporate</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">F4</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Walk-In</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">F6</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Group</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Alt+B</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Block</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">F7</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Swap</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Ctrl+P</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Print</span>
              </span>

              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">F12</kbd>
                <span className="text-[11px] font-semibold text-slate-700">Night Audit</span>
              </span>
            </div>
          )}

          <div className="h-3.5 w-px bg-slate-200 shrink-0 mx-0.5" />

          {/* Spatial Grid & Layer Navigation */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-slate-500 whitespace-nowrap">
              <span className="flex items-center gap-0.5">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-300/80 px-1 py-0.5 rounded text-[10px] shadow-2xs">↑</kbd>
                <kbd className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-300/80 px-1 py-0.5 rounded text-[10px] shadow-2xs">↓</kbd>
              </span>
              <span className="text-[11px] font-medium text-slate-600">Rows</span>
            </span>

            <span className="inline-flex items-center gap-1.5 text-slate-500 whitespace-nowrap">
              <span className="flex items-center gap-0.5">
                <kbd className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-300/80 px-1 py-0.5 rounded text-[10px] shadow-2xs">←</kbd>
                <kbd className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-300/80 px-1 py-0.5 rounded text-[10px] shadow-2xs">→</kbd>
              </span>
              <span className="text-[11px] font-medium text-slate-600">Bookings</span>
            </span>

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Enter</kbd>
              <span className="text-[11px] font-semibold text-slate-700">Folio</span>
            </span>

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <kbd className="font-mono font-bold bg-slate-50 text-slate-800 border border-slate-300/80 px-1.5 py-0.5 rounded text-[10px] shadow-2xs">Tab</kbd>
              <span className="text-[11px] font-semibold text-slate-700">Cycle</span>
            </span>
          </div>
        </div>

        {/* Right: Linear Focus Engine Telemetry Dock */}
        <div className="flex items-center gap-2 shrink-0 pl-3 border-l border-slate-200">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-lg px-2.5 py-1 shadow-2xs">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">
              Linear Engine:
            </span>
            <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-100/70 border border-blue-200 px-1.5 py-0.2 rounded">
              {viewMode === 'ARRIVALS' ? 'Arrivals & Bookings' : LEVEL_NAMES[currentLevel] || 'Grid'}
            </span>
            <span className="text-slate-300 font-mono text-xs">|</span>
            <span className="text-[11px] font-semibold text-slate-600 whitespace-nowrap flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{viewMode === 'ARRIVALS' ? 'Arrivals Roster' : '14-Day Tape Matrix'}</span>
            </span>
          </div>
        </div>
      </footer>

      {/* =========================================================================
       * 5. DETAILED RESERVATION INSPECTION MODAL (With Lifecycle Check-In/Check-Out & Inline Date Editor)
       * ========================================================================= */}
      {detailsModalOpen && selectedBooking && (() => {
        const normStatus = String(selectedBooking.status || '').toUpperCase();
        const isStaying = normStatus === 'OCCUPIED' || normStatus === 'STAYING' || normStatus === 'CHECKED-IN' || normStatus === 'CHECKED_IN' || normStatus === 'IN-HOUSE';
        const isCheckedOut = normStatus === 'CHECKED-OUT' || normStatus === 'CHECKED_OUT';

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] my-auto animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header (Always Visible at Top) */}
              <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between shrink-0 select-none">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-400/30">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold tracking-tight">
                      Reservation Folio: {selectedBooking.bookingNo || selectedBooking.id}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Room {selectedBooking.roomNo} ({selectedBooking.roomType}) · {selectedBooking.guestName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDetailsModalOpen(false);
                    setIsModifyingDates(false);
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Modal Body (Flex-1, Scrollable on small screens) */}
              <div className="p-4 sm:p-5 space-y-4 text-xs text-slate-700 overflow-y-auto flex-1">
                {/* Inline Date Modification Panel (When Active) */}
                {isModifyingDates && (
                  <div className="p-3.5 bg-blue-50/80 border-2 border-blue-300 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-1">
                    <div className="flex items-center justify-between border-b border-blue-200 pb-2">
                      <span className="font-bold text-blue-950 text-xs flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-blue-600" />
                        <span>Modify Stay Dates &amp; Extend Reservation</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-blue-600 text-white px-2 py-0.5 rounded">
                        {modifyDatesForm.nights} Nights Total
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          Check-In Date
                        </label>
                        <input
                          type="date"
                          value={modifyDatesForm.checkInDate}
                          onChange={(e) => handleModifyDateChange('checkInDate', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-blue-300 rounded-lg text-xs bg-white text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          Check-Out Date
                        </label>
                        <input
                          type="date"
                          value={modifyDatesForm.checkOutDate}
                          onChange={(e) => handleModifyDateChange('checkOutDate', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-blue-300 rounded-lg text-xs bg-white text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Dynamic Recalculated Financial Breakdown */}
                    <div className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-blue-200 text-xs">
                      <div>
                        <span className="text-slate-500 block text-[10px]">New Room Tariff Total:</span>
                        <span className="font-mono font-black text-slate-900">
                          ₹{modifyDatesForm.totalAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Advance Paid:</span>
                        <span className="font-mono font-bold text-emerald-700">
                          - ₹{modifyDatesForm.advancePaid.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block text-[10px]">Adjusted Balance Due:</span>
                        <span className="font-mono font-black text-rose-700">
                          ₹{modifyDatesForm.balance.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsModifyingDates(false)}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveModifiedDates}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Save &amp; Update Tape Chart</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Status Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Status</span>
                    <span className={`font-bold text-xs ${
                      isStaying ? 'text-indigo-700' : isCheckedOut ? 'text-slate-600' : 'text-emerald-700'
                    }`}>
                      {isStaying ? 'Staying (In-House)' : selectedBooking.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Source</span>
                    <span className="font-bold text-slate-900 text-xs">{selectedBooking.source || selectedBooking.bookingSource || 'Walk-In'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Check-in</span>
                    <span className="font-bold text-slate-900 text-xs block">
                      {selectedBooking.checkIn || selectedBooking.checkInDate}
                    </span>
                    <span className="text-[10px] text-indigo-700 font-mono font-semibold">
                      🕒 {selectedBooking.checkInTime || '12:30 PM'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Check-out</span>
                    <span className="font-bold text-slate-900 text-xs block">
                      {selectedBooking.checkOut || selectedBooking.checkOutDate}
                    </span>
                    <span className="text-[10px] text-indigo-700 font-mono font-semibold">
                      🕒 {selectedBooking.checkOutTime || '11:00 AM'}
                    </span>
                  </div>
                </div>

                {/* Guest & Folio Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1.5 flex items-center justify-between">
                      <span>Guest Information</span>
                      <span className="text-[10px] font-mono text-slate-400 font-normal">ID Verified</span>
                    </h4>
                    <div className="space-y-1">
                      <p>
                        <strong>Primary Guest:</strong> {selectedBooking.guestName}
                      </p>
                      <p>
                        <strong>Phone:</strong> {selectedBooking.phone || '+91 98450 11982'}
                      </p>
                      <p>
                        <strong>Email:</strong> {selectedBooking.email || 'guest@example.com'}
                      </p>
                      <p>
                        <strong>Room Assigned:</strong> Room {selectedBooking.roomNo} ({selectedBooking.roomType || 'Standard'})
                      </p>
                      <p>
                        <strong>Occupancy:</strong> {selectedBooking.adults || 1} Adults, {selectedBooking.children || 0} Children
                      </p>
                      <p className="flex items-center justify-between pt-1.5 border-t border-slate-200 text-[11px]">
                        <span className="text-slate-500 font-medium">Booking Received:</span>
                        <strong className="font-mono text-indigo-900 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                          {selectedBooking.bookingCreatedAt || selectedBooking.createdAt || '17 Sep 2026, 04:15 PM'}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-3.5 space-y-2 bg-slate-50/50">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1.5 flex items-center justify-between">
                      <span>Folio &amp; Financial Breakdown</span>
                      <span className="text-[10px] font-mono text-slate-400 font-normal">GST 12% Inc.</span>
                    </h4>
                    <div className="space-y-1">
                      <p className="flex justify-between">
                        <span>Room Accommodation ({selectedBooking.nights || 1}N):</span>
                        <strong>₹ {Number(selectedBooking.totalAmount).toLocaleString('en-IN')}</strong>
                      </p>
                      <p className="flex justify-between text-emerald-700">
                        <span>Advance Received:</span>
                        <strong>- ₹ {Number(selectedBooking.advancePaid || 0).toLocaleString('en-IN')}</strong>
                      </p>
                      <p className="flex justify-between text-slate-500 text-[11px]">
                        <span>Hospitality GST (CGST 6% + SGST 6%):</span>
                        <span>Included (12%)</span>
                      </p>
                      <div className="border-t border-slate-200 pt-1.5 flex justify-between text-sm font-black text-slate-900">
                        <span>Outstanding Balance:</span>
                        <span className={Number(selectedBooking.balance) > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                          ₹ {Math.max(0, Number(selectedBooking.balance || 0)).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fixed Footer Actions (Always Visible at Bottom) */}
              <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between gap-2 flex-wrap shrink-0">
                <span className="text-xs text-slate-500">
                  Press <kbd className="bg-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono font-bold text-[10px]">Esc</kbd> to close
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Dynamic Primary Lifecycle Action Button: Check-In Now vs Check-Out & Settle */}
                  {isStaying ? (
                    <button
                      type="button"
                      onClick={handleCheckOutSelectedBooking}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      title="Check-Out Guest & Settle Folio (Enter)"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Check-Out &amp; Settle Folio</span>
                      <span className="text-[10px] font-mono bg-rose-700/80 px-1 py-0.2 rounded border border-rose-400/30">Enter</span>
                    </button>
                  ) : isCheckedOut ? (
                    <span className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />
                      <span>Checked-Out</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCheckInSelectedBooking}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      title="Check-In Guest & Assign Room (Enter)"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Check-In Now</span>
                      <span className="text-[10px] font-mono bg-emerald-700/80 px-1 py-0.2 rounded border border-emerald-400/30">Enter</span>
                    </button>
                  )}

                  {/* View Room Folio Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setDetailsModalOpen(false);
                      setIsModifyingDates(false);
                      setShowFolioDrawer(true);
                    }}
                    className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="View Room Folio & Departmental Charges"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Room Folio</span>
                  </button>

                  {/* Modify Dates Button */}
                  <button
                    type="button"
                    onClick={handleOpenModifyDates}
                    className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Reschedule / Change Dates"
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>Modify Dates</span>
                  </button>

                  {/* Print A4 Folio Button */}
                  <button
                    type="button"
                    id="print-folio-modal-btn"
                    onClick={() => handlePrintVoucher(selectedBooking)}
                    className="px-3 py-1.5 bg-blue-50 border border-blue-300 hover:bg-blue-100 text-blue-700 rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    title="Print Official A4 Folio Voucher (A4 Size)"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span>Print (A4)</span>
                    <span className="text-[9px] font-mono bg-blue-600 text-white px-1 py-0.2 rounded font-bold">A4</span>
                  </button>

                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setDetailsModalOpen(false);
                      setIsModifyingDates(false);
                    }}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold text-xs shadow-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* =========================================================================
       * 5B. INITIAL BOOKING TYPE SELECTOR MODAL (Triggered by F2 / New Booking)
       * ========================================================================= */}
      {showBookingTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
              <div>
                <h2 className="text-base font-bold text-slate-900">Select Booking Type</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose reservation workflow for streamlined registration &amp; accurate billing
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingTypeModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Booking Type Cards */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: Walk-In Guest */}
              <button
                type="button"
                onClick={() => {
                  setShowBookingTypeModal(false);
                  handleWalkIn();
                }}
                className="group relative text-left p-4 rounded-xl border-2 border-emerald-200 hover:border-emerald-500 bg-emerald-50/30 hover:bg-emerald-50/70 transition-all cursor-pointer flex flex-col justify-between h-full hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                      1 / F4
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                    Walk-In Guest
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Instant desk check-in, immediate room allocation &amp; fast-track verification.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs font-bold text-emerald-700">
                  <span>Start Walk-In</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 2: Corporate Booking */}
              <button
                type="button"
                onClick={() => {
                  setShowBookingTypeModal(false);
                  navigate('/bookings/new', { state: { bookingCategory: 'CORPORATE' } });
                }}
                className="group relative text-left p-4 rounded-xl border-2 border-blue-200 hover:border-blue-500 bg-blue-50/30 hover:bg-blue-50/70 transition-all cursor-pointer flex flex-col justify-between h-full hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 border border-blue-300">
                      2 / Alt+C
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-800 transition-colors">
                    Corporate Booking
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Company billing, GSTIN invoice, negotiated rate contract &amp; BTC routing.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-blue-200/60 flex items-center justify-between text-xs font-bold text-blue-700">
                  <span>Start Corporate</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 3: Group Booking */}
              <button
                type="button"
                onClick={() => {
                  setShowBookingTypeModal(false);
                  navigate('/bookings/new', { state: { bookingCategory: 'GROUP' } });
                }}
                className="group relative text-left p-4 rounded-xl border-2 border-amber-200 hover:border-amber-500 bg-amber-50/30 hover:bg-amber-50/70 transition-all cursor-pointer flex flex-col justify-between h-full hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                      <Users className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                      3 / F6
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                    Group Booking
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Multiple rooms, tour/event delegation, master folio &amp; rooming list.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center justify-between text-xs font-bold text-amber-700">
                  <span>Start Group</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </div>

            {/* Modal Footer Hotkeys Hint */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <span>Quick select using keys:</span>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-slate-700 shadow-2xs">1</kbd>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-slate-700 shadow-2xs">2</kbd>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-slate-700 shadow-2xs">3</kbd>
              </span>
              <span className="flex items-center gap-1">
                <span>Press</span>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono font-bold text-slate-700 shadow-2xs">Esc</kbd>
                <span>to close</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 6. UNIFIED EXPRESS CHECK-IN DRAWER (Matches Front Desk Standards)
       * ========================================================================= */}
      {/* Room Folio Comprehensive Breakdown Drawer */}
      {showFolioDrawer && (
        <React.Suspense fallback={null}>
          <RoomFolioDrawer
            isOpen={showFolioDrawer}
            onClose={() => setShowFolioDrawer(false)}
            booking={selectedBooking}
            roomFolioCharges={roomFolioCharges}
            onSettlePayment={handleSettleFolioPayment}
            onPrintVoucher={() => {
              setShowFolioDrawer(false);
              handlePrintVoucher(selectedBooking);
            }}
            notify={notify}
          />
        </React.Suspense>
      )}

      {Boolean(expressDrawerRoom) && (
        <React.Suspense fallback={null}>
          <ExpressCheckInDrawer
            isOpen={Boolean(expressDrawerRoom)}
            onClose={() => setExpressDrawerRoom(null)}
            selectedRoom={expressDrawerRoom}
            allRooms={rooms}
            reservedBooking={
              selectedBooking && String(selectedBooking.roomNo) === String(expressDrawerRoom?.roomNo || expressDrawerRoom?.id)
                ? selectedBooking
                : null
            }
            onConfirmCheckIn={handleConfirmExpressDrawerCheckIn}
            notify={notify}
          />
        </React.Suspense>
      )}

      {/* =========================================================================
       * 7. GROUP BOOKING ALLOCATION MODAL (F6)
       * ========================================================================= */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-amber-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-200" />
                <div>
                  <h3 className="text-base font-bold">Group Booking Allocation (F6)</h3>
                  <p className="text-xs text-amber-100">Block multiple rooms for delegations & tour parties</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="p-1 rounded-lg hover:bg-amber-700 text-amber-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Group / Event Name *</label>
                  <input
                    type="text"
                    value={groupForm.groupName}
                    onChange={(e) => setGroupForm({ ...groupForm, groupName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 focus:bg-white focus:border-amber-600"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tour Leader / Organizer</label>
                  <input
                    type="text"
                    value={groupForm.leaderName}
                    onChange={(e) => setGroupForm({ ...groupForm, leaderName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 focus:bg-white focus:border-amber-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Floor</label>
                  <MoliaanSelect
                    value={groupForm.floor}
                    onChange={(val) => setGroupForm({ ...groupForm, floor: val })}
                    options={['All Floors', 'Ground Floor', 'First Floor', 'Second Floor']}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room Category</label>
                  <MoliaanSelect
                    value={groupForm.roomType}
                    onChange={(val) => setGroupForm({ ...groupForm, roomType: val })}
                    options={['All Types', 'Deluxe', 'Executive', 'Suite', 'Standard', 'Family Room']}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Rooms Count</label>
                  <MoliaanSelect
                    value={String(groupForm.roomCount)}
                    onChange={(val) => setGroupForm({ ...groupForm, roomCount: Number(val) })}
                    options={[
                      { value: '2', label: '2 Rooms' },
                      { value: '3', label: '3 Rooms' },
                      { value: '4', label: '4 Rooms' },
                      { value: '5', label: '5 Rooms' }
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Leader Mobile Phone</label>
                  <input
                    type="text"
                    value={groupForm.phone}
                    onChange={(e) => setGroupForm({ ...groupForm, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 focus:bg-white focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Advance Deposit (₹)</label>
                  <input
                    type="number"
                    value={groupForm.advancePaid}
                    onChange={(e) => setGroupForm({ ...groupForm, advancePaid: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 focus:bg-white focus:border-amber-600"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Press Esc to cancel</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGroupModal(false)}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmGroupBooking}
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs shadow-xs cursor-pointer"
                >
                  Allocate Group Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 8. BLOCK ROOM FOR MAINTENANCE MODAL (Alt+B)
       * ========================================================================= */}
      {showBlockRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-purple-700 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ban className="w-5 h-5 text-purple-200" />
                <div>
                  <h3 className="text-base font-bold">Block Room for Maintenance (Alt+B)</h3>
                  <p className="text-xs text-purple-200">
                    Set room status to Maintenance (Teal) or Blocked (Purple)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBlockRoomModal(false)}
                className="p-1 rounded-lg hover:bg-purple-800 text-purple-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Room</label>
                  <MoliaanSelect
                    value={blockForm.roomNo}
                    onChange={(val) => setBlockForm({ ...blockForm, roomNo: val })}
                    options={HOTEL_ROOMS_CATALOG.map((r) => ({
                      value: r.roomNo,
                      label: `${r.roomNo} - ${r.type} (${r.floorName})`
                    }))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Block Status Type</label>
                  <MoliaanSelect
                    value={blockForm.status}
                    onChange={(val) => setBlockForm({ ...blockForm, status: val })}
                    options={[
                      { value: 'Maintenance', label: 'Maintenance (Teal - Engineering)' },
                      { value: 'Blocked', label: 'Blocked (Purple - Management)' }
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Maintenance Reason / Purpose</label>
                <MoliaanSelect
                  value={blockForm.reason}
                  onChange={(val) => setBlockForm({ ...blockForm, reason: val })}
                  options={[
                    'HVAC / AC Coil Servicing',
                    'Plumbing Overhaul & Leak Repair',
                    'Deep Sanitization & Turndown',
                    'Electrical & Light Fixture Repair',
                    'Carpentry & Painting Work',
                    'VIP General Manager Hold'
                  ]}
                  className="w-full"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Duration (Nights)</label>
                <MoliaanSelect
                  value={String(blockForm.nights)}
                  onChange={(val) => setBlockForm({ ...blockForm, nights: Number(val) })}
                  options={[
                    { value: '1', label: '1 Night' },
                    { value: '2', label: '2 Nights' },
                    { value: '3', label: '3 Nights' },
                    { value: '4', label: '4 Nights' },
                    { value: '7', label: '7 Nights' }
                  ]}
                  className="w-full"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Work Order Notes</label>
                <textarea
                  value={blockForm.notes}
                  onChange={(e) => setBlockForm({ ...blockForm, notes: e.target.value })}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 text-xs focus:bg-white focus:border-purple-600"
                />
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Press Esc to cancel</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBlockRoomModal(false)}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBlockRoom}
                  className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold text-xs shadow-xs cursor-pointer"
                >
                  Confirm Room Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 9. ROOM SWAP / SHIFT WIZARD (F7)
       * ========================================================================= */}
      {showRoomSwapModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-blue-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-blue-200" />
                <div>
                  <h3 className="text-base font-bold">Room Swap & Guest Transfer (F7)</h3>
                  <p className="text-xs text-blue-100">
                    Reassign {selectedBooking.guestName} to another room
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRoomSwapModal(false)}
                className="p-1 rounded-lg hover:bg-blue-700 text-blue-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Current Room</span>
                  <span className="font-bold text-slate-900 text-sm">
                    Room {selectedBooking.roomNo} ({selectedBooking.roomType})
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Booking ID</span>
                  <span className="font-bold text-blue-700 font-mono">
                    {selectedBooking.bookingNo || selectedBooking.id}
                  </span>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Destination Room *</label>
                <MoliaanSelect
                  value={swapForm.targetRoomNo}
                  onChange={(val) => setSwapForm({ ...swapForm, targetRoomNo: val })}
                  options={HOTEL_ROOMS_CATALOG.filter((r) => r.roomNo !== selectedBooking.roomNo).map(
                    (r) => ({
                      value: r.roomNo,
                      label: `Room ${r.roomNo} - ${r.type} (₹${r.defaultRate}) [${r.floorName}]`
                    })
                  )}
                  className="w-full"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Reason for Room Shift</label>
                <MoliaanSelect
                  value={swapForm.reason}
                  onChange={(val) => setSwapForm({ ...swapForm, reason: val })}
                  options={[
                    'Guest Upgrade (Executive/Suite)',
                    'AC / Maintenance Issue in Current Room',
                    'Noise Complaint / Quiet Room Request',
                    'Extended Stay Reassignment',
                    'Guest Preference / Adjoining Room'
                  ]}
                  className="w-full"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Transfer Notes & HK Alert</label>
                <textarea
                  value={swapForm.notes}
                  onChange={(e) => setSwapForm({ ...swapForm, notes: e.target.value })}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 text-xs focus:bg-white focus:border-blue-600"
                />
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Press Esc to cancel</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRoomSwapModal(false)}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRoomSwap}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-xs cursor-pointer"
                >
                  Execute Room Shift
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 10. TAPE CHART STATUS COLOR MAP & LEGEND MODAL
       * ========================================================================= */}
      {showLegendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-base font-bold">Tape Chart Color Map & Status Standards</h3>
                  <p className="text-xs text-slate-400">Enterprise Moliaan ERP Reservation Status Matrix</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLegendModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(STATUS_CONFIG).map(([key, item]) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={key}
                      className="border border-slate-200 rounded-xl p-3 flex flex-col justify-between gap-2 hover:bg-slate-50/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-7 h-7 rounded-lg ${item.bg} text-white flex items-center justify-center shadow-2xs`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="font-bold text-slate-900 text-xs">{key}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.pillBg} ${item.pillText}`}
                        >
                          Badge
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{item.description}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter(key);
                          setShowLegendModal(false);
                          triggerNotice(`Filtered tape chart to show: ${key}`);
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-800 text-left pt-1 border-t border-slate-100 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Filter matrix by this state</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Press Esc to close</span>
              <button
                type="button"
                onClick={() => setShowLegendModal(false)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold text-xs shadow-xs cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 11. NIGHT AUDIT DATE ROLLOVER CONFIRMATION MODAL (F12)
       * ========================================================================= */}
      {showNightAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="bg-amber-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Moon className="w-5 h-5 text-amber-200" />
                <div>
                  <h3 className="text-base font-bold">Run Night Audit & Date Rollover (F12)</h3>
                  <p className="text-xs text-amber-100">Daily financial closure & calendar advance</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNightAuditModal(false)}
                className="p-1 rounded-lg hover:bg-amber-700 text-amber-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">
                Are you sure you want to execute Night Audit closure for{' '}
                <span className="font-bold underline text-amber-800">18 Sep 2026</span>?
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2 text-[11px] text-amber-950">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Post room tariffs & daily taxes across 14 in-house folios</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Mark unconfirmed arrivals as No-Show / Tentative</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Advance tape chart primary day to 19 Sep 2026 (Fri)</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Press Esc to cancel</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowNightAuditModal(false)}
                  className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteNightAudit}
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs shadow-xs cursor-pointer"
                >
                  Execute Night Audit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * 12. ADVANCE / PAST CALENDAR DATE PICKER MODAL
       * ========================================================================= */}
      {showDatePicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-md w-full p-5 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Jump to Calendar Date</h3>
                  <p className="text-[11px] text-slate-400 font-medium">Select any past or advance booking date</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDatePicker(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Direct Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Timeline Starting Date:</label>
              <input
                type="date"
                value={pickerDateValue}
                onChange={(e) => setPickerDateValue(e.target.value)}
                className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all cursor-pointer"
              />
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Quick Presets</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const today = new Date();
                    handleSelectSpecificDate(today);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-left font-semibold text-slate-700 transition-all cursor-pointer"
                >
                  <div className="font-bold">Today</div>
                  <div className="text-[10px] text-slate-400">Current active date</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const d = new Date();
                    d.setDate(d.getDate() + 7);
                    handleSelectSpecificDate(d);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-left font-semibold text-slate-700 transition-all cursor-pointer"
                >
                  <div className="font-bold">+7 Days</div>
                  <div className="text-[10px] text-slate-400">Next week view</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const d = new Date();
                    d.setMonth(d.getMonth() + 1);
                    d.setDate(1);
                    handleSelectSpecificDate(d);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 text-left font-semibold text-slate-700 transition-all cursor-pointer"
                >
                  <div className="font-bold">Next Month</div>
                  <div className="text-[10px] text-slate-400">Advance bookings</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSelectSpecificDate(new Date('2026-09-18T00:00:00'));
                  }}
                  className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/80 hover:border-amber-300 text-left font-semibold text-amber-900 transition-all cursor-pointer"
                >
                  <div className="font-bold">18 Sep 2026</div>
                  <div className="text-[10px] text-amber-700">Sample Reservations</div>
                </button>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDatePicker(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pickerDateValue) {
                    handleSelectSpecificDate(new Date(`${pickerDateValue}T00:00:00`));
                  }
                }}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Jump to Date</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      )}

      {/* 100% Feature-Complete Mobile App Shell (< 1024px) */}
      {isMobileScreen && (
        <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-slate-100 text-slate-900 select-none">
          <React.Suspense fallback={null}>
            <MobileReservationsApp
              reservationsData={reservationsData}
              setReservationsData={setReservationsData}
              selectedBookingId={selectedBookingId}
              setSelectedBookingId={setSelectedBookingId}
              notify={notify}
            />
          </React.Suspense>
        </div>
      )}
    </>
  );
}
