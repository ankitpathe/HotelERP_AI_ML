import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import Sidebar from '../Pages/Sidebar';
import { safeSetItem } from '../../../Utils/safeStorage';
import {
  LayoutDashboard,
  UserCheck,
  Menu,
  Utensils,
  UtensilsCrossed,
  Bed,
  BedDouble,
  ShoppingBag,
  ChefHat,
  List,
  ListOrdered,
  MoreHorizontal,
  Plus,
  Minus,
  Trash2,
  Search,
  Clock,
  Printer,
  Receipt,
  CreditCard,
  QrCode,
  Banknote,
  CheckCircle2,
  PauseCircle,
  Check,
  Save,
  X,
  RotateCcw,
  Bike,
  User,
  Edit2,
  Phone,
  MapPin,
  Star,
  Calendar,
  Hourglass,
  Send,
  Eye,
  DoorOpen,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  AlertCircle,
  FileText,
  Timer,
  Camera,
  Building,
  Building2,
  KeyRound,
  ArrowRightLeft,
  Package,
  Navigation,
  Loader2,
  RefreshCw,
  Copy,
  ShieldCheck
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';
import MobileRestaurantPOSApp from '../Mobile/MobileRestaurantPOSApp';
import SmartMenuOCRModal from '../../Common/SmartMenuOCRModal';
import { deductStockForOrder, reverseOrderStockDeduction } from '../../../Services/stockTransactionService.js';
import {
  addOrMergeDraftItem,
  createLineId,
  deriveOrderStatusFromItems,
  getTableProgressSummary,
  isDraftItem,
  KOT_TICKETS_STORAGE_KEY,
  LIVE_ORDERS_STORAGE_KEY,
  mergeTableItemsPreservingKots,
  normalizeItemStatus,
  normalizeOrderItems,
  POS_TABLES_STORAGE_KEY,
  reassignTicketsForTableMove,
  reconcileItemsWithTickets,
  ROOM_ORDERS_STORAGE_KEY
} from '../../../Services/posKotSyncService.js';

const POS_DEDUCTED_TRACKER_KEY = 'moliaan_pos_deducted_orders_v1';

const loadDeductedTracker = () => {
  try {
    const raw = sessionStorage.getItem(POS_DEDUCTED_TRACKER_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveDeductedTracker = (tracker) => {
  try {
    sessionStorage.setItem(POS_DEDUCTED_TRACKER_KEY, JSON.stringify(tracker));
  } catch {}
};

// Default Hotel Origin Coordinates (Chhindwara Railway Station / Center)
const HOTEL_ORIGIN = {
  name: 'ABC Grand Hotel',
  lat: 22.0574,
  lon: 78.9382,
  address: 'Main Road, Chhindwara, MP'
};
const HOTEL_LOCATION = HOTEL_ORIGIN;

// Mock Saved Customer Database (with Real Road Coordinates & Distances)
const SAVED_CUSTOMERS = [
  { id: 'C1', name: 'Priya Sharma', phone: '9876543210', address: 'Bus Stand, Chhindwara', landmark: 'Near Bus Stand', lat: 22.0520, lon: 78.9410 }, // ~1.2 km (₹20)
  { id: 'C2', name: 'Rajesh Agrawal', phone: '9827011223', address: 'Parasia Road, Near VIP Gate, Chhindwara', landmark: 'VIP Gate', lat: 22.0780, lon: 78.9240 }, // ~4.6 km (₹50)
  { id: 'C3', name: 'Sunil Verma', phone: '9425188990', address: 'Chandan Nagar, Ring Road, Chhindwara', landmark: 'Ring Road', lat: 22.0310, lon: 78.9610 }, // ~6.8 km (₹75)
  { id: 'C4', name: 'Amit Jain', phone: '9179044556', address: 'Khajri Chowk, Chhindwara', landmark: 'Khajri Chowk', lat: 22.0620, lon: 78.9550 } // ~2.4 km (₹35)
];
const MOCK_DELIVERY_CUSTOMERS = SAVED_CUSTOMERS;


/* =========================================================================
 * 1. 12 RESTAURANT TABLES (T1 to T12)
 * ========================================================================= */
const INITIAL_TABLES = [
  { id: 'T1', name: 'Table 1', capacity: '2 Seater', status: 'Available', startedAt: null, steward: 'Suresh', notes: '', items: [] },
  {
    id: 'T2',
    name: 'Table 2',
    capacity: '4 Seater',
    guests: 5,
    status: 'Occupied',
    startedAt: '18 Sep 2026 03:45 PM',
    steward: 'Ramesh',
    notes: 'Near garden window, requested prompt water refill',
    linkedGuestRoom: '101',
    items: [
      { code: '001', name: 'Masala Dosa', portion: 'Standard', rate: 120, qty: 2 },
      { code: '005', name: 'Tea', portion: 'Standard', rate: 20, qty: 2 },
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
      { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 2 }
    ]
  },
  { id: 'T3', name: 'Table 3', capacity: '2 Seater', status: 'Available', startedAt: null, steward: 'Amit', notes: '', items: [] },
  {
    id: 'T4',
    name: 'Table 4',
    capacity: '2 Seater',
    status: 'Occupied',
    startedAt: '18 Sep 2026 04:10 PM',
    steward: 'Ramesh',
    notes: 'Corner couple table',
    items: [
      { code: '003', name: 'Poha', portion: 'Standard', rate: 70, qty: 2 },
      { code: '006', name: 'Coffee', portion: 'Standard', rate: 40, qty: 2 }
    ]
  },
  { id: 'T5', name: 'Table 5', capacity: '4 Seater', status: 'Available', startedAt: null, steward: 'Suresh', notes: '', items: [] },
  { id: 'T6', name: 'Table 6', capacity: '4 Seater', status: 'Available', startedAt: null, steward: 'Vikram', notes: '', items: [] },
  { id: 'T7', name: 'Table 7', capacity: '6 Seater', status: 'Available', startedAt: null, steward: 'Amit', notes: '', items: [] },
  {
    id: 'T8',
    name: 'Table 8',
    capacity: '4 Seater',
    status: 'Occupied',
    startedAt: '18 Sep 2026 03:55 PM',
    steward: 'Vikram',
    notes: 'Family with kids',
    items: [
      { code: '105', name: 'Chicken Biryani', portion: 'Full', rate: 300, qty: 2 },
      { code: '201', name: 'French Fries', portion: 'Standard', rate: 110, qty: 2 }
    ]
  },
  { id: 'T9', name: 'Table 9', capacity: '2 Seater', status: 'Available', startedAt: null, steward: 'Suresh', notes: '', items: [] },
  { id: 'T10', name: 'Table 10', capacity: '4 Seater', status: 'Available', startedAt: null, steward: 'Ramesh', notes: '', items: [] },
  {
    id: 'T11',
    name: 'Table 11',
    capacity: '4 Seater',
    status: 'Occupied',
    startedAt: '18 Sep 2026 04:02 PM',
    steward: 'Amit',
    notes: 'Corporate dining',
    items: [
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 2 },
      { code: '102', name: 'Dal Tadka', portion: 'Full', rate: 170, qty: 1 },
      { code: '103', name: 'Jeera Rice', portion: 'Full', rate: 140, qty: 2 },
      { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 4 }
    ]
  },
  { id: 'T12', name: 'Table 12', capacity: '6 Seater', status: 'Available', startedAt: null, steward: 'Vikram', notes: '', items: [] }
];

/* =========================================================================
 * 1.1 IN-ROOM DINING (ROOM SERVICE) 18 ROOMS MATRIX
 * 11 Occupied, 7 Vacant (Rooms 101 to 306 across 3 Floors)
 * ========================================================================= */
const RUNNERS = [
  'Mahesh (Runner)',
  'Deepak (Runner)',
  'Suresh (Runner)',
  'Ramesh (Runner)'
];

const INITIAL_ROOMS_DATA = [
  // Floor 1 (Rooms 101 - 106)
  {
    id: '101',
    floor: '1st Floor',
    type: 'Deluxe',
    status: 'Occupied',
    guest: 'Amit Verma',
    bookingId: 'BKG-20260918-0042',
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '102',
    floor: '1st Floor',
    type: 'Super Deluxe',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '103',
    floor: '1st Floor',
    type: 'Deluxe',
    status: 'Occupied',
    guest: 'Priya Sharma',
    bookingId: 'BKG-20260918-0051',
    runningBill: 0,
    runner: 'Deepak (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '104',
    floor: '1st Floor',
    type: 'Executive Suite',
    status: 'Occupied',
    guest: 'Vikramaditya Roy',
    bookingId: 'BKG-20260918-0038',
    runningBill: 890,
    runner: 'Suresh (Runner)',
    items: [],
    instructions: 'Deliver after 5 PM'
  },
  {
    id: '105',
    floor: '1st Floor',
    type: 'Deluxe',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '106',
    floor: '1st Floor',
    type: 'Standard Twin',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },

  // Floor 2 (Rooms 201 - 206)
  {
    id: '201',
    floor: '2nd Floor',
    type: 'Executive Suite',
    status: 'Occupied',
    guest: 'Rohan Mehra',
    bookingId: 'BKG-20260918-0027',
    runningBill: 650,
    runner: 'Deepak (Runner)',
    items: [],
    instructions: 'Do not disturb before 12'
  },
  {
    id: '202',
    floor: '2nd Floor',
    type: 'Deluxe',
    status: 'Occupied',
    guest: 'Kavita Chawla',
    bookingId: 'BKG-20260918-0062',
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: 'Deliver with sanitized cutlery'
  },
  {
    id: '203',
    floor: '2nd Floor',
    type: 'Super Deluxe',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Suresh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '204',
    floor: '2nd Floor',
    type: 'Deluxe King',
    status: 'Occupied',
    guest: 'Rajesh Agrawal',
    bookingId: 'BKG-20260918-0019',
    runningBill: 340,
    runner: 'Ramesh (Runner)',
    items: [],
    instructions: 'Call room phone before knock'
  },
  {
    id: '205',
    floor: '2nd Floor',
    type: 'Standard Twin',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '206',
    floor: '2nd Floor',
    type: 'Executive Club',
    status: 'Occupied',
    guest: 'Dr. Sunita Deshmukh',
    bookingId: 'BKG-20260918-0033',
    runningBill: 580,
    runner: 'Deepak (Runner)',
    items: [],
    instructions: 'Less oil in food'
  },

  // Floor 3 (Rooms 301 - 306)
  {
    id: '301',
    floor: '3rd Floor',
    type: 'Deluxe King',
    status: 'Occupied',
    guest: 'Karan Johar',
    bookingId: 'BKG-20260918-0071',
    runningBill: 250,
    runner: 'Suresh (Runner)',
    items: [],
    instructions: 'Extra napkins'
  },
  {
    id: '302',
    floor: '3rd Floor',
    type: 'Super Deluxe',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '303',
    floor: '3rd Floor',
    type: 'Family Suite',
    status: 'Occupied',
    guest: 'Amitabh Sen',
    bookingId: 'BKG-20260918-0044',
    runningBill: 1120,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: 'Kids cutlery needed'
  },
  {
    id: '304',
    floor: '3rd Floor',
    type: 'Deluxe King',
    status: 'Vacant',
    guest: null,
    bookingId: null,
    runningBill: 0,
    runner: 'Mahesh (Runner)',
    items: [],
    instructions: ''
  },
  {
    id: '305',
    floor: '3rd Floor',
    type: 'Presidential Suite',
    status: 'Occupied',
    guest: 'Meera Singhania',
    bookingId: 'BKG-20260918-0012',
    runningBill: 1450,
    runner: 'Deepak (Runner)',
    items: [],
    instructions: 'VIP delivery - steward in formal attire'
  },
  {
    id: '306',
    floor: '3rd Floor',
    type: 'Super Deluxe',
    status: 'Occupied',
    guest: 'Siddharth Jain',
    bookingId: 'BKG-20260918-0085',
    runningBill: 310,
    runner: 'Ramesh (Runner)',
    items: [],
    instructions: 'Warm water bottle'
  }
];

/* =========================================================================
 * 2. VISUAL FOOD CATALOG WITH ACCURATE DISH PHOTOGRAPHY
 * ========================================================================= */
const FOOD_CATALOG = [
  // Breakfast
  {
    code: '001',
    name: 'Masala Dosa',
    category: 'Breakfast',
    isVeg: true,
    hasPortions: false,
    rate: 120,
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '002',
    name: 'Idli Sambar',
    category: 'Breakfast',
    isVeg: true,
    hasPortions: false,
    rate: 90,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '003',
    name: 'Poha',
    category: 'Breakfast',
    isVeg: true,
    hasPortions: false,
    rate: 70,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '004',
    name: 'Aloo Paratha',
    category: 'Breakfast',
    isVeg: true,
    hasPortions: false,
    rate: 90,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '005',
    name: 'Tea',
    category: 'Beverages',
    isVeg: true,
    hasPortions: false,
    rate: 20,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '006',
    name: 'Coffee',
    category: 'Beverages',
    isVeg: true,
    hasPortions: false,
    rate: 40,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80'
  },

  // Main Course
  {
    code: '100',
    name: 'Veg Thali',
    category: 'Main Course',
    isVeg: true,
    hasPortions: false,
    rate: 260,
    image: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '101',
    name: 'Paneer Butter Masala',
    category: 'Main Course',
    isVeg: true,
    hasPortions: true,
    halfRate: 150,
    rate: 220,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '102',
    name: 'Dal Tadka',
    category: 'Main Course',
    isVeg: true,
    hasPortions: true,
    halfRate: 110,
    rate: 170,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '103',
    name: 'Jeera Rice',
    category: 'Main Course',
    isVeg: true,
    hasPortions: true,
    halfRate: 90,
    rate: 140,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '104',
    name: 'Chicken Curry',
    category: 'Main Course',
    isVeg: false,
    hasPortions: true,
    halfRate: 180,
    rate: 280,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '105',
    name: 'Chicken Biryani',
    category: 'Main Course',
    isVeg: false,
    hasPortions: true,
    halfRate: 190,
    rate: 300,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '107',
    name: 'Butter Naan',
    category: 'Main Course',
    isVeg: true,
    hasPortions: false,
    rate: 50,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '108',
    name: 'Tandoori Roti',
    category: 'Main Course',
    isVeg: true,
    hasPortions: false,
    rate: 25,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80'
  },

  // Chinese & Fast Food
  {
    code: '201',
    name: 'French Fries',
    category: 'Chinese',
    isVeg: true,
    hasPortions: false,
    rate: 110,
    image: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '202',
    name: 'Veg Burger',
    category: 'Chinese',
    isVeg: true,
    hasPortions: false,
    rate: 120,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '203',
    name: 'Chicken Burger',
    category: 'Chinese',
    isVeg: false,
    hasPortions: false,
    rate: 160,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '204',
    name: 'Pasta',
    category: 'Chinese',
    isVeg: true,
    hasPortions: false,
    rate: 180,
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '205',
    name: 'Manchurian',
    category: 'Chinese',
    isVeg: true,
    hasPortions: true,
    halfRate: 120,
    rate: 190,
    image: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=300&q=80'
  },

  {
    code: '109',
    name: 'Kadai Paneer',
    category: 'Main Course',
    isVeg: true,
    hasPortions: true,
    halfRate: 160,
    rate: 240,
    tags: ['Popular', 'Dal & Curries', 'Takeaway Special'],
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '110',
    name: 'Mix Veg',
    category: 'Main Course',
    isVeg: true,
    hasPortions: true,
    halfRate: 130,
    rate: 190,
    tags: ['Dal & Curries'],
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '111',
    name: 'Veg Biryani',
    category: 'Main Course',
    isVeg: true,
    hasPortions: true,
    halfRate: 140,
    rate: 220,
    tags: ['Popular', 'Rice & Biryani', 'Combos'],
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80'
  },
  {
    code: '206',
    name: 'Paneer Tikka',
    category: 'Tandoor',
    isVeg: true,
    hasPortions: true,
    halfRate: 140,
    rate: 230,
    tags: ['Popular', 'Tandoor', 'Snacks'],
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=300&q=80'
  },

  // Desserts
  {
    code: '301',
    name: 'Gulab Jamun',
    category: 'Desserts',
    isVeg: true,
    hasPortions: false,
    rate: 40,
    image: 'https://images.unsplash.com/photo-1605197143973-231a44c777e4?auto=format&fit=crop&w=300&q=80'
  }
];

const CATEGORIES = ['All Items', 'Breakfast', 'Main Course', 'Chinese', 'Beverages', 'Tandoor', 'Desserts'];

const TAKEAWAY_CATEGORIES = [
  'All Items',
  '⭐ Popular Items',
  '☕ Breakfast',
  '🍲 Main Course',
  '🍚 Rice & Biryani',
  '🫓 Rotis & Breads',
  '🥘 Dal & Curries',
  '🥢 Chinese',
  '🍢 Tandoor',
  '🥤 Beverages',
  '🍨 Desserts',
  '🍟 Snacks',
  '🍱 Combos',
  '🛍️ Takeaway Special'
];

const TAKEAWAY_SUBCATS = [
  'All Items',
  'Breakfast',
  'Main Course',
  'Chinese',
  'South Indian',
  'North Indian',
  'Beverages',
  'Desserts'
];

const TAKEAWAY_INITIAL_CART = [
  { code: '109', name: 'Kadai Paneer', portion: 'Half', rate: 160, qty: 2 },
  { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 4 },
  { code: '103', name: 'Jeera Rice', portion: 'Full', rate: 140, qty: 1 },
  { code: '301', name: 'Gulab Jamun', portion: 'Standard', rate: 40, qty: 1 }
];

const DELIVERY_CATEGORIES = [
  'All Items',
  '⭐ Popular Items',
  '☕ Breakfast',
  '🍲 Main Course',
  '🍚 Rice & Biryani',
  '🫓 Rotis & Breads',
  '🥘 Dal & Curries',
  '🥢 Chinese',
  '🍢 Tandoor',
  '🥤 Beverages',
  '🍨 Desserts',
  '🍟 Snacks',
  '🍱 Combos',
  '🛵 Delivery Special'
];

const DELIVERY_INITIAL_CART = [
  { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
  { code: '102', name: 'Dal Tadka', portion: 'Full', rate: 170, qty: 1 },
  { code: '103', name: 'Jeera Rice', portion: 'Full', rate: 140, qty: 1 },
  { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 3 }
];

// Using SAVED_CUSTOMERS database above

/* =========================================================================
 * WEB AUDIO API ENTERPRISE ALERT SYNTHESIZER
 * ========================================================================= */
const playEnterpriseAlert = (type = 'order_alert') => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'order_alert') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === 'complete') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16); // G5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(349.23, ctx.currentTime); // F4
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.25);
    }
  } catch (err) {
    console.debug('Audio error:', err);
  }
};

const getStatusBadgeClasses = (status) => {
  switch (status) {
    case 'New':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Preparing':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Ready':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Out for Delivery':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'Served':
      return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-600 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getTypeIcon = (type) => {
  switch (type) {
    case 'Dine-in':
      return Utensils;
    case 'Room Service':
      return Bed;
    case 'Takeaway':
      return ShoppingBag;
    case 'Delivery':
      return Bike;
    default:
      return Utensils;
  }
};

/* =========================================================================
 * INITIAL LIVE ORDERS DATASET (12 Active Orders + 20 Completed)
 * ========================================================================= */
const INITIAL_LIVE_ORDERS = [
  // 1. Dine-in New
  {
    id: 'ORD-00124',
    type: 'Dine-in',
    target: 'Table T2',
    tableId: 'T2',
    customer: 'Ramesh Gupta',
    phone: '9811223344',
    status: 'New',
    time: '18 Sep 2026 04:12 PM',
    expectedTime: '04:40 PM',
    steward: 'Suresh',
    kotId: 'KOT-9024',
    itemsCount: 3,
    notes: 'Serve water immediately, make naan extra crisp.',
    items: [
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, rate: 220, amount: 220, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80' },
      { code: '107', name: 'Butter Naan', portion: 'Standard', qty: 2, rate: 50, amount: 100, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80' },
      { code: '103', name: 'Jeera Rice', portion: 'Full', qty: 1, rate: 140, amount: 140, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 460,
    serviceCharge: 23,
    taxes: 24,
    grandTotal: 507,
    customerDetails: { email: 'ramesh.gupta@delhi.org', address: 'Floor 1, Restaurant Main Hall', loyalty: 'Silver Member', stays: 4, preferences: 'Crisp naan, corner seating' },
    timeline: [
      { step: 'Order Placed', time: '04:12 PM', desc: 'Taken by Steward Suresh at Table T2', done: true },
      { step: 'KOT Fired', time: '04:13 PM', desc: 'Dispatched to Main Hot Kitchen', done: false },
      { step: 'Kitchen Cooking', time: '04:16 PM', desc: 'Chef acceptance pending', done: false }
    ]
  },

  // 2. Delivery New
  {
    id: 'ORD-00123',
    type: 'Delivery',
    target: 'New Colony (3.5 km)',
    address: '12, New Colony, Near Bus Stand, Chhindwara - 480001',
    customer: 'Priya Sharma',
    phone: '9876543210',
    status: 'New',
    time: '18 Sep 2026 04:08 PM',
    expectedTime: '04:38 PM',
    steward: 'Rider Deepak (Assigned)',
    kotId: 'KOT-9023',
    itemsCount: 4,
    notes: 'Please make less spicy. Include extra green chutney.',
    items: [
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, rate: 220, amount: 220, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80' },
      { code: '102', name: 'Dal Tadka', portion: 'Full', qty: 1, rate: 170, amount: 170, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80' },
      { code: '103', name: 'Jeera Rice', portion: 'Full', qty: 1, rate: 140, amount: 140, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80' },
      { code: '107', name: 'Butter Naan', portion: 'Standard', qty: 3, rate: 50, amount: 150, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 680,
    serviceCharge: 0,
    deliveryCharge: 40,
    taxes: 36,
    grandTotal: 756,
    customerDetails: { email: 'priya.sharma91@gmail.com', address: '12, New Colony, Near Bus Stand, Chhindwara - 480001', loyalty: 'Gold VIP Member', stays: 8, preferences: 'Contactless delivery, call before arrival' },
    timeline: [
      { step: 'Order Placed', time: '04:08 PM', desc: 'Received online delivery terminal', done: true },
      { step: 'KOT Fired', time: '04:09 PM', desc: 'Dispatched to Main Kitchen', done: true },
      { step: 'Rider Assigned', time: '04:10 PM', desc: 'Deepak assigned for 3.5 km delivery', done: true },
      { step: 'Kitchen Prep', time: '04:14 PM', desc: 'Packaging in progress', done: false }
    ]
  },

  // 3. Room Service Preparing (Selected Primary Order from Reference)
  {
    id: 'ORD-00122',
    type: 'Room Service',
    target: 'Room 101',
    roomNo: '101',
    customer: 'Amit Verma',
    phone: '9820145678',
    status: 'Preparing',
    time: '18 Sep 2026 04:05 PM',
    expectedTime: '04:35 PM',
    steward: 'Mahesh (Runner)',
    kotId: 'KOT-9021',
    itemsCount: 5,
    notes: 'Less spicy, no onion, extra chutney.',
    items: [
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, rate: 220, amount: 220, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80' },
      { code: '109', name: 'Kadai Paneer', portion: 'Half', qty: 1, rate: 160, amount: 160, image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80' },
      { code: '103', name: 'Jeera Rice', portion: 'Full', qty: 1, rate: 120, amount: 120, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80' },
      { code: '108', name: 'Tandoori Roti', portion: 'Regular', qty: 2, rate: 30, amount: 60, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' },
      { code: '001', name: 'Masala Dosa', portion: 'Full', qty: 1, rate: 60, amount: 60, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 620,
    serviceCharge: 31,
    taxes: 33,
    grandTotal: 684,
    customerDetails: { email: 'amit.verma@corpmail.com', address: 'Suite 101, Moliaan Luxury Wing', loyalty: 'Gold VIP Member', stays: 14, preferences: 'Prefers quiet corner room, extra warm water, less spicy food' },
    timeline: [
      { step: 'Order Placed', time: '04:05 PM', desc: 'Placed via In-Room Dining Ext 101', done: true },
      { step: 'KOT Fired', time: '04:06 PM', desc: 'Sent to Main Hot Kitchen & Tandoor', done: true },
      { step: 'Preparing in Kitchen', time: '04:08 PM', desc: 'Chef Ranveer accepted & cooking', done: true },
      { step: 'Quality & Tray Check', time: '04:28 PM', desc: 'Plating on royal silver tray with cloche', done: false },
      { step: 'Room Service Dispatch', time: '04:32 PM', desc: 'Runner Mahesh delivering to Room 101', done: false },
      { step: 'Room Bill Settle & Closed', time: '04:40 PM', desc: 'Bill added to guest room bill', done: false }
    ]
  },

  // 4. Dine-in Preparing
  {
    id: 'ORD-00121',
    type: 'Dine-in',
    target: 'Table T4',
    tableId: 'T4',
    customer: 'Suresh Menon',
    phone: '9822334455',
    status: 'Preparing',
    time: '18 Sep 2026 03:55 PM',
    expectedTime: '04:25 PM',
    steward: 'Ramesh',
    kotId: 'KOT-9018',
    itemsCount: 2,
    notes: 'Couple anniversary dinner - complimentary pastry requested.',
    items: [
      { code: '001', name: 'Masala Dosa', portion: 'Standard', qty: 2, rate: 120, amount: 240, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' },
      { code: '006', name: 'Filter Coffee', portion: 'Standard', qty: 2, rate: 50, amount: 100, image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 340,
    serviceCharge: 17,
    taxes: 18,
    grandTotal: 375,
    customerDetails: { email: 'suresh.menon@kerala.com', address: 'Table T4, Garden Window View', loyalty: 'Regular Guest', stays: 3, preferences: 'South Indian filter coffee, medium sweet' },
    timeline: [
      { step: 'Order Placed', time: '03:55 PM', desc: 'Order received at counter', done: true },
      { step: 'KOT Dispatched', time: '03:56 PM', desc: 'Tandoor & South Indian station', done: true },
      { step: 'Preparing', time: '04:00 PM', desc: 'Cooking on tawa', done: true }
    ]
  },

  // 5. Takeaway Preparing
  {
    id: 'ORD-00120',
    type: 'Takeaway',
    target: 'Parcel #8821',
    customer: 'Kavita Patel',
    phone: '9833445566',
    status: 'Preparing',
    time: '18 Sep 2026 03:50 PM',
    expectedTime: '04:15 PM',
    steward: 'Cashier Manoj',
    kotId: 'KOT-9015',
    itemsCount: 4,
    notes: 'Pack curries in spill-proof microwaveable containers.',
    items: [
      { code: '109', name: 'Kadai Paneer', portion: 'Half', qty: 2, rate: 160, amount: 320, image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80' },
      { code: '107', name: 'Butter Naan', portion: 'Standard', qty: 4, rate: 50, amount: 200, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80' },
      { code: '103', name: 'Jeera Rice', portion: 'Full', qty: 1, rate: 140, amount: 140, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80' },
      { code: '301', name: 'Gulab Jamun', portion: 'Standard', qty: 2, rate: 40, amount: 80, image: 'https://images.unsplash.com/photo-1593701461250-d7b22dfd3a77?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 740,
    serviceCharge: 0,
    taxes: 37,
    grandTotal: 777,
    customerDetails: { email: 'kavita.patel@ahmedabad.in', address: 'Counter Pickup (Parcel #8821)', loyalty: 'Gold Member', stays: 5, preferences: 'Spill-proof foil wrap, extra napkins' },
    timeline: [
      { step: 'Order Placed', time: '03:50 PM', desc: 'Takeaway parcel booked at register', done: true },
      { step: 'KOT Fired', time: '03:51 PM', desc: 'Sent to Main Kitchen & Bakery', done: true },
      { step: 'Preparing & Packing', time: '03:54 PM', desc: 'Curries packed, breads in oven', done: true }
    ]
  },

  // 6. Room Service Ready
  {
    id: 'ORD-00119',
    type: 'Room Service',
    target: 'Room 204',
    roomNo: '204',
    customer: 'Sunil Kapoor',
    phone: '9844556677',
    status: 'Ready',
    time: '18 Sep 2026 03:45 PM',
    expectedTime: '04:10 PM',
    steward: 'Deepak (Runner)',
    kotId: 'KOT-9012',
    itemsCount: 3,
    notes: 'Deliver on hot plate warmer tray.',
    items: [
      { code: '102', name: 'Dal Makhani', portion: 'Full', qty: 1, rate: 190, amount: 190, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80' },
      { code: '107', name: 'Garlic Naan', portion: 'Standard', qty: 3, rate: 60, amount: 180, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80' },
      { code: '103', name: 'Jeera Rice', portion: 'Full', qty: 1, rate: 140, amount: 140, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 510,
    serviceCharge: 25,
    taxes: 27,
    grandTotal: 562,
    customerDetails: { email: 'sunil.kapoor@deluxecorp.com', address: 'Room 204, 2nd Floor Deluxe', loyalty: 'Platinum VIP', stays: 22, preferences: 'Prefers Deepak as dedicated room runner' },
    timeline: [
      { step: 'Order Placed', time: '03:45 PM', desc: 'Received via IRD', done: true },
      { step: 'KOT Fired', time: '03:46 PM', desc: 'Hot Kitchen accepted', done: true },
      { step: 'Food Prepared', time: '04:02 PM', desc: 'Plated on heated cloche', done: true },
      { step: 'Ready for Service', time: '04:04 PM', desc: 'Waiting at dispatch station', done: true }
    ]
  },

  // 7. Takeaway Ready
  {
    id: 'ORD-00118',
    type: 'Takeaway',
    target: 'Parcel #8819',
    customer: 'Manish Shah',
    phone: '9855667788',
    status: 'Ready',
    time: '18 Sep 2026 03:40 PM',
    expectedTime: '04:00 PM',
    steward: 'Cashier Manoj',
    kotId: 'KOT-9009',
    itemsCount: 2,
    notes: 'Customer waiting at reception lobby.',
    items: [
      { code: '105', name: 'Veg Dum Biryani', portion: 'Full', qty: 1, rate: 220, amount: 220, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80' },
      { code: '301', name: 'Gulab Jamun', portion: 'Standard', qty: 2, rate: 40, amount: 80, image: 'https://images.unsplash.com/photo-1593701461250-d7b22dfd3a77?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 300,
    serviceCharge: 0,
    taxes: 15,
    grandTotal: 315,
    customerDetails: { email: 'm.shah@gujaratfinance.com', address: 'Parcel Delivery Window', loyalty: 'Member', stays: 2, preferences: 'Eco-friendly bag' },
    timeline: [
      { step: 'Order Placed', time: '03:40 PM', desc: 'Placed at counter', done: true },
      { step: 'Biryani Plated', time: '03:55 PM', desc: 'Packed with burani raita and salan', done: true },
      { step: 'Ready for Pickup', time: '03:58 PM', desc: 'Token #8819 called at lobby', done: true }
    ]
  },

  // 8. Delivery Out for Delivery
  {
    id: 'ORD-00117',
    type: 'Delivery',
    target: 'Civil Lines (4.2 km)',
    address: '45, Civil Lines, Behind Collectorate, Chhindwara - 480001',
    customer: 'Rajesh Agrawal',
    phone: '9823012345',
    status: 'Out for Delivery',
    time: '18 Sep 2026 03:30 PM',
    expectedTime: '04:00 PM',
    steward: 'Rider Santosh',
    kotId: 'KOT-9005',
    itemsCount: 3,
    notes: 'Behind Collectorate bungalow - call on gate arrival.',
    items: [
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, rate: 220, amount: 220, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80' },
      { code: '102', name: 'Dal Tadka', portion: 'Full', qty: 1, rate: 170, amount: 170, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80' },
      { code: '108', name: 'Tandoori Roti', portion: 'Standard', qty: 4, rate: 30, amount: 120, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 510,
    serviceCharge: 0,
    deliveryCharge: 40,
    taxes: 28,
    grandTotal: 578,
    customerDetails: { email: 'rajesh.agrawal@mpgov.in', address: '45, Civil Lines, Behind Collectorate, Chhindwara - 480001', loyalty: 'Gold VIP Member', stays: 11, preferences: 'High VIP priority delivery' },
    timeline: [
      { step: 'Order Placed', time: '03:30 PM', desc: 'Received online', done: true },
      { step: 'Prepared & Packed', time: '03:48 PM', desc: 'Quality seal applied', done: true },
      { step: 'Dispatched with Rider', time: '03:52 PM', desc: 'Santosh on electric scooter (ETA 12m)', done: true }
    ]
  },

  // 9. Dine-in Served
  {
    id: 'ORD-00116',
    type: 'Dine-in',
    target: 'Table T1',
    tableId: 'T1',
    customer: 'Vikas Jain',
    phone: '9866778899',
    status: 'Served',
    time: '18 Sep 2026 03:25 PM',
    expectedTime: '03:50 PM',
    steward: 'Suresh',
    kotId: 'KOT-9002',
    itemsCount: 3,
    notes: 'Guests enjoying meal - prompt water refill.',
    items: [
      { code: '001', name: 'Masala Dosa', portion: 'Standard', qty: 1, rate: 120, amount: 120, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' },
      { code: '002', name: 'Idli Sambar', portion: 'Standard', qty: 1, rate: 80, amount: 80, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' },
      { code: '006', name: 'Cold Coffee', portion: 'Standard', qty: 2, rate: 70, amount: 140, image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 340,
    serviceCharge: 17,
    taxes: 18,
    grandTotal: 375,
    customerDetails: { email: 'vikas.jain@indoretextiles.com', address: 'Table T1, 2-Seater Entrance', loyalty: 'Member', stays: 1, preferences: 'Extra coconut chutney' },
    timeline: [
      { step: 'Order Placed', time: '03:25 PM', desc: 'Order entered', done: true },
      { step: 'Served to Table', time: '03:42 PM', desc: 'Served by Suresh', done: true }
    ]
  },

  // 10. Dine-in Served
  {
    id: 'ORD-00115',
    type: 'Dine-in',
    target: 'Table T5',
    tableId: 'T5',
    customer: 'Meenakshi Rao',
    phone: '9877889900',
    status: 'Served',
    time: '18 Sep 2026 03:15 PM',
    expectedTime: '03:40 PM',
    steward: 'Suresh',
    kotId: 'KOT-8998',
    itemsCount: 2,
    notes: 'Kids meal served with cutlery.',
    items: [
      { code: '201', name: 'Veg Hakka Noodles', portion: 'Full', qty: 1, rate: 160, amount: 160, image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=300&q=80' },
      { code: '202', name: 'Veg Manchurian Dry', portion: 'Full', qty: 1, rate: 150, amount: 150, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 310,
    serviceCharge: 16,
    taxes: 16,
    grandTotal: 342,
    customerDetails: { email: 'meenakshi.rao@bengaluru.in', address: 'Table T5, Center Family Section', loyalty: 'Regular', stays: 3, preferences: 'Mild spices for kids' },
    timeline: [
      { step: 'Order Placed', time: '03:15 PM', desc: 'Order entered', done: true },
      { step: 'Served to Table', time: '03:32 PM', desc: 'Served by Suresh', done: true }
    ]
  },

  // 11. Takeaway Served
  {
    id: 'ORD-00114',
    type: 'Takeaway',
    target: 'Parcel #8810',
    customer: 'Ananya Sen',
    phone: '9888990011',
    status: 'Served',
    time: '18 Sep 2026 03:10 PM',
    expectedTime: '03:30 PM',
    steward: 'Cashier Manoj',
    kotId: 'KOT-8994',
    itemsCount: 1,
    notes: 'Express takeaway parcel.',
    items: [
      { code: '004', name: 'Chole Bhature Special', portion: 'Standard', qty: 1, rate: 150, amount: 150, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 150,
    serviceCharge: 0,
    taxes: 8,
    grandTotal: 158,
    customerDetails: { email: 'ananya.sen@kolkata.org', address: 'Parcel Counter', loyalty: 'Guest', stays: 1, preferences: 'Pickle packet' },
    timeline: [
      { step: 'Order Placed', time: '03:10 PM', desc: 'Counter parcel booking', done: true },
      { step: 'Handed to Guest', time: '03:22 PM', desc: 'Handed over by Manoj', done: true }
    ]
  },

  // 12. Delivery Cancelled
  {
    id: 'ORD-00113',
    type: 'Delivery',
    target: 'Gandhi Chowk (2.1 km)',
    address: 'Shop 4, Gandhi Chowk, Main Market, Chhindwara - 480002',
    customer: 'Vikramaditya Roy',
    phone: '9898981122',
    status: 'Cancelled',
    time: '18 Sep 2026 02:45 PM',
    expectedTime: '03:15 PM',
    steward: 'Support Desk',
    kotId: 'KOT-8990',
    itemsCount: 3,
    notes: 'Customer cancelled due to emergency travel.',
    items: [
      { code: '102', name: 'Dal Tadka', portion: 'Full', qty: 1, rate: 170, amount: 170, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80' },
      { code: '103', name: 'Jeera Rice', portion: 'Full', qty: 1, rate: 140, amount: 140, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=300&q=80' },
      { code: '108', name: 'Tandoori Roti', portion: 'Standard', qty: 3, rate: 30, amount: 90, image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80' }
    ],
    itemsTotal: 400,
    serviceCharge: 0,
    deliveryCharge: 30,
    taxes: 21,
    grandTotal: 451,
    customerDetails: { email: 'vikram.roy@chowkmarket.in', address: 'Shop 4, Gandhi Chowk, Chhindwara', loyalty: 'Member', stays: 3, preferences: 'Standard delivery' },
    timeline: [
      { step: 'Order Placed', time: '02:45 PM', desc: 'Placed via phone', done: true },
      { step: 'Cancelled by Customer', time: '02:52 PM', desc: 'Cancelled before kitchen dispatch', done: true }
    ]
  },

  // 13-32. Historical Completed Orders (20 Completed records)
  ...Array.from({ length: 20 }, (_, idx) => {
    const num = 112 - idx;
    const types = ['Dine-in', 'Room Service', 'Takeaway', 'Delivery'];
    const type = types[idx % 4];
    const target = type === 'Dine-in' ? `Table T${(idx % 8) + 1}` : type === 'Room Service' ? `Room ${101 + idx}` : type === 'Takeaway' ? `Parcel #${8800 + idx}` : `Colony Sector ${idx + 1}`;
    const customers = ['Rohit Malhotra', 'Pooja Hegde', 'Deepak Verma', 'Sneha Kulkarni', 'Aditya Joshi', 'Nidhi Agarwal', 'Gaurav Bhatia', 'Tanvi Mathur', 'Arjun Rampal', 'Simran Kaur'];
    const cust = customers[idx % customers.length];
    const total = 320 + (idx * 25);
    return {
      id: `ORD-00${num < 100 ? '0' + num : num}`,
      type,
      target,
      customer: cust,
      phone: `98${idx}001122`,
      status: 'Completed',
      time: `18 Sep 2026 ${String(1 + (idx % 3)).padStart(2, '0')}:${String((idx * 7) % 60).padStart(2, '0')} PM`,
      expectedTime: `18 Sep 2026 ${String(1 + (idx % 3)).padStart(2, '0')}:${String((idx * 7 + 25) % 60).padStart(2, '0')} PM`,
      steward: 'Settled by Cashier',
      kotId: `KOT-${8980 - idx}`,
      itemsCount: 2 + (idx % 3),
      notes: 'Successfully settled & receipt handed to guest.',
      items: [
        { code: '101', name: 'Paneer Butter Masala', portion: 'Full', qty: 1, rate: 220, amount: 220, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80' },
        { code: '107', name: 'Butter Naan', portion: 'Standard', qty: 2, rate: 50, amount: 100, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80' }
      ],
      itemsTotal: total,
      serviceCharge: Math.round(total * 0.05),
      taxes: Math.round(total * 0.05),
      grandTotal: total + Math.round(total * 0.1),
      customerDetails: { email: `${cust.toLowerCase().replace(' ', '.')}@domain.com`, address: target, loyalty: 'Verified Guest', stays: idx + 1, preferences: 'Regular guest' },
      timeline: [
        { step: 'Order Placed', time: '01:10 PM', desc: 'Placed at terminal', done: true },
        { step: 'Served & Closed', time: '01:45 PM', desc: 'Settled via UPI / Cash', done: true }
      ]
    };
  })
];

/* =========================================================================
 * 3-ZONE SPATIAL ARCHITECTURE CONSTANTS
 * ========================================================================= */
export const ZONE_TABLES = 'ZONE_TABLES';
export const ZONE_MENU = 'ZONE_MENU';
export const ZONE_CART = 'ZONE_CART';

export const RestaurantPOSModule = () => {
  const navigate = useNavigate();
  const { notify, hotelInfo, postRoomCharge, fireKOTTicket, kotOrders = [], rooms = [], setRooms } = useHotelContext();

  const showToast = useCallback((msg, type = 'info') => {
    notify?.(msg, type);
  }, [notify]);

  // Tables State with localStorage persistence & KOT status reconciliation
  const [tables, setTables] = useState(() => {
    let latestTickets = [];
    try {
      const rawTickets = localStorage.getItem(KOT_TICKETS_STORAGE_KEY);
      latestTickets = rawTickets ? JSON.parse(rawTickets) : [];
    } catch {}
    try {
      const saved = localStorage.getItem(POS_TABLES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(t => {
            let baseItems = Array.isArray(t.items) ? t.items : [];
            if (t.id === 'T2' && (t.status === 'Occupied' || t.status === 'Running' || t.status === 'Served') && baseItems.length === 0) {
              baseItems = [
                { code: '001', name: 'Masala Dosa', portion: 'Standard', rate: 120, qty: 2 },
                { code: '005', name: 'Tea', portion: 'Standard', rate: 20, qty: 2 },
                { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
                { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 2 }
              ];
            }
            const reconciled = reconcileItemsWithTickets(baseItems, latestTickets);
            const normalizedTableStatus = t.status === 'Served' || t.status === 'Running'
              ? (reconciled.length > 0 ? 'Occupied' : 'Available')
              : t.status;
            return {
              ...t,
              status: normalizedTableStatus,
              items: reconciled
            };
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
    const normalizedInitial = INITIAL_TABLES.map(t => ({
      ...t,
      items: normalizeOrderItems(t.items || [])
    }));
    try {
      safeSetItem(POS_TABLES_STORAGE_KEY, normalizedInitial);
    } catch {}
    return normalizedInitial;
  });

  const firstAvailableIdxOnInit = tables.findIndex(t => t.status === 'Available');
  const defaultTableIdxOnInit = firstAvailableIdxOnInit >= 0 ? firstAvailableIdxOnInit : 0;
  const defaultTableOnInit = tables[defaultTableIdxOnInit] || tables[0];

  // 3-Zone Spatial Architecture State (100% Mouse-Free Engine — defaults to first Available table)
  const [activeZone, setActiveZone] = useState(ZONE_TABLES); // 'ZONE_TABLES' | 'ZONE_MENU' | 'ZONE_CART'
  const [focusedTableIndex, setFocusedTableIndex] = useState(() => defaultTableIdxOnInit);
  const [focusedItemIndex, setFocusedItemIndex] = useState(0);
  const [focusedCartIndex, setFocusedCartIndex] = useState(-1);
  const initialTableFocusRef = useRef(defaultTableIdxOnInit);

  // Dropdown and modal states
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isOrderModeDropdownOpen, setIsOrderModeDropdownOpen] = useState(false);
  const [highlightedModeIndex, setHighlightedModeIndex] = useState(0);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isOrdersDrawerOpen, setIsOrdersDrawerOpen] = useState(false);
  const [activeDrawerTab, setActiveDrawerTab] = useState('HELD'); // 'RUNNING' | 'HELD'
  const [highlightedOrderIndex, setHighlightedOrderIndex] = useState(0);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isKotModalOpen, setIsKotModalOpen] = useState(false);
  const [orderMode, setOrderMode] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_order_mode');
      if (['dine-in', 'room-service', 'takeaway', 'delivery', 'orders'].includes(saved)) return saved;
    } catch (e) {}
    return 'dine-in';
  });
  const [activeOrderMode, setActiveOrderMode] = useState(() => {
    if (orderMode === 'room-service') return 'ROOM_SERVICE';
    if (orderMode === 'takeaway') return 'TAKEAWAY';
    if (orderMode === 'delivery') return 'DELIVERY';
    return 'DINE_IN';
  });
  const moreMenuRef = useRef(null);
  const orderModeDropdownRef = useRef(null);

  // Service Mode State: 'DINE_IN' | 'ROOM_SERVICE' | 'TAKEAWAY' | 'DELIVERY'
  const [serviceMode, setServiceMode] = useState(() => {
    if (orderMode === 'room-service') return 'ROOM_SERVICE';
    if (orderMode === 'takeaway') return 'TAKEAWAY';
    if (orderMode === 'delivery') return 'DELIVERY';
    return 'DINE_IN';
  });
  const [isServiceChargeEnabled, setIsServiceChargeEnabled] = useState(true);
  const [roomServiceSurchargePercent, setRoomServiceSurchargePercent] = useState(15);
  const [takeawayPackagingCharge, setTakeawayPackagingCharge] = useState(30);
  // Takeaway packaging fee toggle: cashier can enable/disable per bill (default ON)
  const [isPackagingFeeEnabled, setIsPackagingFeeEnabled] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_pos_order_mode', orderMode);
    } catch (e) {}
  }, [orderMode]);
  const isDelivery = orderMode === 'delivery';
  const isTakeaway = orderMode === 'takeaway';
  const isParcelOrDelivery = isTakeaway || isDelivery;

  const [selectedTableId, setSelectedTableId] = useState(() => defaultTableOnInit?.id || 'T1');
  const [tableFilter, setTableFilter] = useState('All'); // 'All' | 'Available' | 'Occupied'
  const [tableNotes, setTableNotes] = useState(() => (defaultTableOnInit?.status === 'Available' ? '' : (defaultTableOnInit?.notes || '')));

  // Per-table guest details (name + phone) + waiter assignment
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [tableWaiter, setTableWaiter] = useState(() => defaultTableOnInit?.steward || 'Unassigned');
  const guestNameInputRef = useRef(null);
  const guestPhoneInputRef = useRef(null);

  // Staff list for waiter dropdown (live sync with Staff Directory localStorage)
  const [staffSyncTick, setStaffSyncTick] = useState(0);
  useEffect(() => {
    const syncStaff = () => setStaffSyncTick(t => t + 1);
    window.addEventListener('storage', syncStaff);
    window.addEventListener('focus', syncStaff);
    return () => {
      window.removeEventListener('storage', syncStaff);
      window.removeEventListener('focus', syncStaff);
    };
  }, []);

  const posStaffList = useMemo(() => {
    const hardcoded = ['Unassigned', 'Ramesh', 'Suresh', 'Amit', 'Neha', 'Vikram'];
    try {
      const raw = localStorage.getItem('moliaan_staff_directory_v2') || localStorage.getItem('moliaan_staff_directory');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const names = parsed
            .filter(s => {
              if (s.isActive === false) return false;
              const dept = (s.department || '').toLowerCase();
              const role = (s.role || '').toLowerCase();
              return !s.department ||
                dept.includes('restaurant') ||
                dept.includes('dining') ||
                dept.includes('f&b') ||
                role.includes('restaurant') ||
                role.includes('pos') ||
                role.includes('waiter') ||
                role.includes('steward') ||
                role.includes('captain') ||
                role.includes('server');
            })
            .map(s => s.name)
            .filter(Boolean);
          if (names.length > 0) return ['Unassigned', ...Array.from(new Set(names))];
        }
      }
    } catch (e) {}
    return hardcoded;
  }, [staffSyncTick]);

  // Move Table (Table Transfer) State (Task 2)
  const [isMoveTableModalOpen, setIsMoveTableModalOpen] = useState(false);
  const [targetMoveTableId, setTargetMoveTableId] = useState('');

  // Rooms State for In-Room Dining (Room Service)
  const [roomsList, setRoomsList] = useState(() => {
    try {
      const qrOrders = JSON.parse(localStorage.getItem('moliaan_room_service_orders') || '{}');
      const mapped = INITIAL_ROOMS_DATA.map(r => {
        const incoming = qrOrders[r.id];
        if (incoming && Array.isArray(incoming.items) && incoming.items.length > 0) {
          const bill = incoming.items.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0);
          return {
            ...r,
            status: 'Occupied',
            items: incoming.items,
            runningBill: bill,
            instructions: incoming.instructions || r.instructions,
            guest: incoming.guestName || r.guest || 'QR Guest'
          };
        }
        return r;
      });
      const existingIds = new Set(mapped.map(r => r.id));
      Object.entries(qrOrders).forEach(([rid, incoming]) => {
        if (!existingIds.has(rid) && incoming && Array.isArray(incoming.items) && incoming.items.length > 0) {
          const bill = incoming.items.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0);
          mapped.push({
            id: rid,
            floor: 'QR Order',
            type: 'Room',
            status: 'Occupied',
            guest: incoming.guestName || 'QR Guest',
            bookingId: incoming.orderId || `QR-${rid}`,
            runningBill: bill,
            runner: 'Mahesh (Runner)',
            items: incoming.items,
            instructions: incoming.instructions || ''
          });
        }
      });
      return mapped;
    } catch (e) {
      return INITIAL_ROOMS_DATA;
    }
  });
  const [selectedRoomId, setSelectedRoomId] = useState(() => {
    try {
      return localStorage.getItem('moliaan_pos_selected_room') || '101';
    } catch (e) {
      return '101';
    }
  });
  useEffect(() => {
    try {
      if (selectedRoomId) localStorage.setItem('moliaan_pos_selected_room', selectedRoomId);
    } catch (e) {}
  }, [selectedRoomId]);
  const [roomFilter, setRoomFilter] = useState('All'); // 'All' | 'Occupied' | 'Vacant'
  const [selectedRunner, setSelectedRunner] = useState('Mahesh (Runner)');
  const [deliveryInstructions, setDeliveryInstructions] = useState('Ring bell, deliver on tray with warm water...');

  // Customer Details for Takeaway Mode
  const [customerType, setCustomerType] = useState('walkin'); // 'walkin' | 'member'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [takeawayTimer, setTakeawayTimer] = useState(12 * 60 + 35);
  const [takeawayToken, setTakeawayToken] = useState('TK-104');

  // Customer Details & Route for Delivery Mode (Direct, Phone Call, Zomato, Swiggy)
  const [deliveryChannel, setDeliveryChannel] = useState('DIRECT'); // 'DIRECT' | 'PHONE' | 'ZOMATO' | 'SWIGGY'
  const [deliveryExternalOrderId, setDeliveryExternalOrderId] = useState('');
  const [deliveryRider, setDeliveryRider] = useState('Deepak (Rider)');
  const [savedDeliveryCustomers, setSavedDeliveryCustomers] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('moliaan_pos_delivery_customers') || '[]');
      if (Array.isArray(stored) && stored.length > 0) {
        const seenPhones = new Set(stored.map(c => c.phone));
        return [...stored, ...SAVED_CUSTOMERS.filter(c => !seenPhones.has(c.phone))];
      }
    } catch (e) {}
    return SAVED_CUSTOMERS;
  });
  const [deliveryCustomerName, setDeliveryCustomerName] = useState(SAVED_CUSTOMERS[0].name);
  const [deliveryCustomerPhone, setDeliveryCustomerPhone] = useState(SAVED_CUSTOMERS[0].phone);
  const [deliveryAddress, setDeliveryAddress] = useState(SAVED_CUSTOMERS[0].address);
  const [deliveryLandmark, setDeliveryLandmark] = useState(SAVED_CUSTOMERS[0].landmark);
  const [deliveryType, setDeliveryType] = useState('home'); // 'home' | 'pickup'
  const [deliveryTiming, setDeliveryTiming] = useState('asap'); // 'asap' | 'schedule'
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState(1.2); // Initial distance for Priya Sharma
  const [deliveryCharge, setDeliveryCharge] = useState(20);
  const [deliveryEstimatedMins, setDeliveryEstimatedMins] = useState(12);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [routeResolved, setRouteResolved] = useState(true);
  const routeDebounceRef = useRef(null);
  const [deliveryOrderId, setDeliveryOrderId] = useState('DEL-104');
  const [deliveryPaymentStatus, setDeliveryPaymentStatus] = useState('ONLINE_PAID'); // 'ONLINE_PAID' | 'COD'
  const [deliveryTxnRef, setDeliveryTxnRef] = useState('UPI-9842104');

  // Dynamic Slab-Based Delivery Fee Engine
  // 0 - 2.0 km: ₹20 | 2.1 - 4.0 km: ₹35 | 4.1 - 6.0 km: ₹50 | 6.1 - 8.0 km: ₹75 | Above 8 km: ₹75 + (km - 8) * ₹12
  const calculateDeliveryChargeByDistance = useCallback((km) => {
    const d = Number(km) || 0;
    if (d <= 2.0) return 20;
    if (d <= 4.0) return 35;
    if (d <= 6.0) return 50;
    if (d <= 8.0) return 75;
    return Math.round(75 + (d - 8) * 12);
  }, []);

  const handleSelectDistance = useCallback((km) => {
    setDeliveryDistanceKm(km);
    setDeliveryCharge(calculateDeliveryChargeByDistance(km));
  }, [calculateDeliveryChargeByDistance]);

  // Live Road Route & Distance Fetcher via OSRM + Nominatim + Haversine Fallback
  const fetchLiveRoute = useCallback(async (destLat, destLon, fallbackAddress = '') => {
    setIsCalculatingRoute(true);

    // 1. If road coordinates available, query OSRM driving engine
    if (destLat && destLon) {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${HOTEL_ORIGIN.lon},${HOTEL_ORIGIN.lat};${destLon},${destLat}?overview=simplified&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const km = parseFloat((route.distance / 1000).toFixed(1));
          const mins = Math.max(8, Math.round(route.duration / 60));

          setDeliveryDistanceKm(km);
          setDeliveryEstimatedMins(mins);
          setDeliveryCharge(calculateDeliveryChargeByDistance(km));
          setIsCalculatingRoute(false);
          setRouteResolved(true);
          return;
        }
      } catch (err) {
        console.warn("OSRM routing fallback active:", err);
      }

      // Offline coordinate fallback: Haversine with 1.3x road winding factor
      const dLat = (destLat - HOTEL_ORIGIN.lat) * (Math.PI / 180);
      const dLon = (destLon - HOTEL_ORIGIN.lon) * (Math.PI / 180);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(HOTEL_ORIGIN.lat * (Math.PI / 180)) * Math.cos(destLat * (Math.PI / 180)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const fallbackKm = parseFloat((6371 * c * 1.3).toFixed(1));

      const finalKm = Math.max(0.8, fallbackKm);
      const finalMins = Math.max(10, Math.round(finalKm * 3.5));

      setDeliveryDistanceKm(finalKm);
      setDeliveryEstimatedMins(finalMins);
      setDeliveryCharge(calculateDeliveryChargeByDistance(finalKm));
      setIsCalculatingRoute(false);
      setRouteResolved(true);
      return;
    }

    // 2. If only address string provided, geocode via Nominatim OSM then route
    if (fallbackAddress && fallbackAddress.trim().length >= 4) {
      try {
        const cleanAddress = fallbackAddress.replace(/^(near|opp|opposite|behind|beside)\s+/i, '').trim();
        const query = `${cleanAddress}, India`;
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
        );
        const geoData = await geoRes.json();
        if (geoData && geoData.length > 0) {
          const lat = parseFloat(geoData[0].lat);
          const lon = parseFloat(geoData[0].lon);
          await fetchLiveRoute(lat, lon);
          return;
        }
      } catch (err) {
        console.warn("Geocoding failed:", err);
      }
    }

    setIsCalculatingRoute(false);
  }, [calculateDeliveryChargeByDistance]);

  const calculateAutoDistance = useCallback((addressText) => {
    return fetchLiveRoute(null, null, addressText);
  }, [fetchLiveRoute]);

  const handleDeliveryAddressChange = useCallback((val) => {
    setDeliveryAddress(val);
    if (routeDebounceRef.current) clearTimeout(routeDebounceRef.current);
    routeDebounceRef.current = setTimeout(() => {
      fetchLiveRoute(null, null, val);
    }, 700);
  }, [fetchLiveRoute]);

  // Customer switch handler - IMMEDIATELY triggers route recalculation (no stale 3.5 km)
  const handleSelectCustomer = useCallback((cust) => {
    setDeliveryCustomerName(cust.name);
    setDeliveryCustomerPhone(cust.phone);
    setDeliveryAddress(cust.address);
    setDeliveryLandmark(cust.landmark || '');
    setShowCustomerSearchModal(false);
    setCustomerSearchQuery('');
    notify?.(`Customer selected: ${cust.name} (${cust.phone})`, 'success');

    // Immediately trigger route calculation for selected customer
    fetchLiveRoute(cust.lat, cust.lon, cust.address);
  }, [fetchLiveRoute, notify]);

  const handleSelectDeliveryChannel = useCallback((channel) => {
    setDeliveryChannel(channel);
    if (channel === 'ZOMATO' || channel === 'SWIGGY') {
      const prefix = channel === 'ZOMATO' ? 'ZOM' : 'SWG';
      setDeliveryOrderId(prev => (!prev || /^(DEL|CALL|ZOM|SWG)-\d+$/i.test(prev) ? `${prefix}-104` : prev));
      setDeliveryPaymentStatus('ONLINE_PAID');
      setDeliveryTxnRef(`${channel}-PREPAID`);
      setDeliveryCharge(0);
    } else if (channel === 'PHONE') {
      setDeliveryOrderId(prev => (!prev || /^(DEL|CALL|ZOM|SWG)-\d+$/i.test(prev) ? 'CALL-104' : prev));
      setDeliveryCharge(prev => (prev === 0 ? calculateDeliveryChargeByDistance(deliveryDistanceKm) : prev));
    } else {
      setDeliveryOrderId(prev => (!prev || /^(DEL|CALL|ZOM|SWG)-\d+$/i.test(prev) ? 'DEL-104' : prev));
      setDeliveryCharge(prev => (prev === 0 ? calculateDeliveryChargeByDistance(deliveryDistanceKm) : prev));
    }
  }, [calculateDeliveryChargeByDistance, deliveryDistanceKm]);

  const handleDeliveryPhoneChange = useCallback((val) => {
    const cleaned = val.replace(/[^\d+\-\s]/g, '').slice(0, 15);
    setDeliveryCustomerPhone(cleaned);
    const digits = cleaned.replace(/\D/g, '');
    if (digits.length === 10) {
      const matched = savedDeliveryCustomers.find(c => (c.phone || '').replace(/\D/g, '').slice(-10) === digits);
      if (matched) {
        setDeliveryCustomerName(matched.name);
        setDeliveryAddress(matched.address);
        setDeliveryLandmark(matched.landmark || '');
        fetchLiveRoute(matched.lat, matched.lon, matched.address);
        notify?.(`Caller matched: ${matched.name} (${matched.phone})`, 'success');
      }
    }
  }, [savedDeliveryCustomers, fetchLiveRoute, notify]);

  const saveDeliveryCustomerIfNew = useCallback(() => {
    if (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') return;
    const digits = (deliveryCustomerPhone || '').replace(/\D/g, '').slice(-10);
    if (digits.length < 10 || !deliveryCustomerName?.trim() || !deliveryAddress?.trim()) return;
    setSavedDeliveryCustomers(prev => {
      const exists = prev.some(c => (c.phone || '').replace(/\D/g, '').slice(-10) === digits);
      const entry = {
        id: `C-${digits.slice(-4)}`,
        name: deliveryCustomerName.trim(),
        phone: digits,
        address: deliveryAddress.trim(),
        landmark: (deliveryLandmark || '').trim()
      };
      const updated = exists
        ? prev.map(c => ((c.phone || '').replace(/\D/g, '').slice(-10) === digits ? { ...c, ...entry } : c))
        : [entry, ...prev];
      try {
        localStorage.setItem('moliaan_pos_delivery_customers', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, [deliveryChannel, deliveryCustomerPhone, deliveryCustomerName, deliveryAddress, deliveryLandmark]);

  const [isEditingDeliveryCharge, setIsEditingDeliveryCharge] = useState(false);
  const [showCustomerSearchModal, setShowCustomerSearchModal] = useState(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [deliveryTimer, setDeliveryTimer] = useState(15 * 60 + 42);

  useEffect(() => {
    const timer = setInterval(() => {
      setTakeawayTimer(prev => prev + 1);
      setDeliveryTimer(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Listen for incoming Zomato / Swiggy webhook bridge events
  useEffect(() => {
    const handleIncomingAggregator = (e) => {
      const payload = e?.detail;
      if (!payload) return;
      const ch = String(payload.channel || '').toUpperCase() === 'SWIGGY' ? 'SWIGGY' : 'ZOMATO';
      setOrderMode('delivery');
      setServiceMode('DELIVERY');
      setActiveOrderMode('DELIVERY');
      setDeliveryChannel(ch);
      setDeliveryExternalOrderId(payload.externalOrderId || `${ch === 'ZOMATO' ? 'ZOM' : 'SWG'}-${Math.floor(1000 + Math.random() * 9000)}`);
      setDeliveryCustomerName(payload.customerName || `${ch === 'ZOMATO' ? 'Zomato' : 'Swiggy'} Guest`);
      setDeliveryCustomerPhone(payload.customerPhone || '');
      setDeliveryAddress(payload.address || '');
      setDeliveryPaymentStatus('ONLINE_PAID');
      setDeliveryTxnRef(`${ch}-PREPAID`);
      setDeliveryCharge(0);
      if (Array.isArray(payload.items) && payload.items.length > 0) {
        setCartItems(payload.items);
      }
      notify?.(`🔔 Incoming ${ch === 'ZOMATO' ? 'Zomato' : 'Swiggy'} Order #${payload.externalOrderId || ''} loaded!`, 'success');
    };
    window.addEventListener('moliaan_incoming_aggregator_order', handleIncomingAggregator);
    return () => window.removeEventListener('moliaan_incoming_aggregator_order', handleIncomingAggregator);
  }, [notify]);

  // Food Catalog Search & Filter (Connected to Page-Aware Central Top Header Search)
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('moliaan_pos_search') || '';
    } catch (e) {
      return '';
    }
  });

  useEffect(() => {
    const handlePosSearch = (e) => {
      setSearchQuery(e.detail || '');
    };
    window.addEventListener('moliaan:pos-search', handlePosSearch);
    return () => window.removeEventListener('moliaan:pos-search', handlePosSearch);
  }, []);

  const [selectedPortions, setSelectedPortions] = useState({}); // { [code]: 'H' | 'F' }
  const [restoredDraftBadge, setRestoredDraftBadge] = useState(false);

  // Active Order Items for Current Table or Room (Available tables always initialize with a fresh empty cart)
  const [cartItems, setCartItems] = useState(() => {
    if (!defaultTableOnInit || defaultTableOnInit.status === 'Available') {
      return [];
    }
    const baseItems = normalizeOrderItems(defaultTableOnInit.items || []);
    try {
      const draftsRaw = sessionStorage.getItem('moliaan_pos_unsaved_drafts');
      if (draftsRaw) {
        const drafts = JSON.parse(draftsRaw);
        const targetDraft = drafts[defaultTableOnInit.id];
        if (targetDraft?.items && Array.isArray(targetDraft.items) && targetDraft.items.length > 0) {
          const draftOnly = normalizeOrderItems(targetDraft.items).filter(isDraftItem);
          if (draftOnly.length > 0) {
            return mergeTableItemsPreservingKots(baseItems, draftOnly);
          }
        }
      }
    } catch (e) {}
    return baseItems;
  });
  const [specialInstructions, setSpecialInstructions] = useState('e.g. less spicy, no onion, extra chutney...');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Sync DOM focus onto the initial default Available table once on mount
  useEffect(() => {
    const idx = initialTableFocusRef.current;
    const attempt = () => {
      document.getElementById(`pos-table-${idx}`)?.focus?.({ preventScroll: true });
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(attempt);
    } else {
      setTimeout(attempt, 0);
    }
  }, []);

  // Auto-save ONLY unsent Draft items to sessionStorage so live KDS updates are never overwritten by stale drafts
  useEffect(() => {
    if (orderMode !== 'dine-in') return;
    try {
      const drafts = JSON.parse(sessionStorage.getItem('moliaan_pos_unsaved_drafts') || '{}');
      const draftOnly = (cartItems || []).filter(isDraftItem);
      if (draftOnly.length > 0) {
        drafts[selectedTableId] = {
          items: draftOnly,
          notes: tableNotes,
          updatedAt: Date.now()
        };
      } else {
        delete drafts[selectedTableId];
      }
      sessionStorage.setItem('moliaan_pos_unsaved_drafts', JSON.stringify(drafts));
    } catch (e) {
      console.warn('Failed to auto-save POS draft', e);
    }
  }, [cartItems, tableNotes, selectedTableId, orderMode]);

  // Persist per-table guest details (name, phone, waiter) to localStorage
  useEffect(() => {
    if (!selectedTableId || orderMode !== 'dine-in') return;
    try {
      const raw = localStorage.getItem('moliaan_pos_guest_details');
      const map = raw ? JSON.parse(raw) : {};
      map[selectedTableId] = { name: guestName, phone: guestPhone, waiter: tableWaiter };
      localStorage.setItem('moliaan_pos_guest_details', JSON.stringify(map));
    } catch (e) {}
  }, [guestName, guestPhone, tableWaiter, selectedTableId, orderMode]);

  // Multi-tab & KDS live synchronization of moliaan_pos_tables, moliaan_kitchen_kot_tickets & menu
  useEffect(() => {
    const syncTablesFromStorage = () => {
      try {
        const rawTables = localStorage.getItem(POS_TABLES_STORAGE_KEY);
        if (!rawTables) return;
        const parsedTables = JSON.parse(rawTables);
        if (!Array.isArray(parsedTables) || parsedTables.length === 0) return;

        let latestTickets = [];
        try {
          const rawTickets = localStorage.getItem(KOT_TICKETS_STORAGE_KEY);
          latestTickets = rawTickets ? JSON.parse(rawTickets) : [];
        } catch {}

        const reconciledTables = parsedTables.map((t) => {
          const items = reconcileItemsWithTickets(t.items || [], latestTickets);
          const nextStatus = (t.status === 'Served' || t.status === 'Running')
            ? (items.length > 0 ? 'Occupied' : 'Available')
            : t.status;
          return { ...t, status: nextStatus, items };
        });

        setTables(reconciledTables);

        if (orderMode === 'dine-in') {
          const currentTable = reconciledTables.find(t => t.id === selectedTableId);
          if (currentTable) {
            setCartItems(prev => {
              const localDrafts = (prev || []).filter(isDraftItem);
              if (currentTable.status === 'Available' && localDrafts.length > 0) {
                return prev;
              }
              return mergeTableItemsPreservingKots(currentTable.items || [], localDrafts);
            });
          }
        }
      } catch (err) {
        console.warn('Storage sync error:', err);
      }
    };

    const handleStorage = (e) => {
      if (!e.key || e.key === POS_TABLES_STORAGE_KEY || e.key === KOT_TICKETS_STORAGE_KEY) {
        syncTablesFromStorage();
      }
      if ((e.key === 'moliaan_pos_menu_master' || e.key === 'moliaan_pos_menu_items') && e.newValue) {
        try {
          const freshMenu = JSON.parse(e.newValue);
          if (Array.isArray(freshMenu)) {
            setCustomMenuItems(freshMenu);
          }
        } catch (err) {
          console.warn('Menu storage sync error:', err);
        }
      }
    };

    const handleTablesCustomUpdate = () => {
      syncTablesFromStorage();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('moliaan_pos_tables_updated', handleTablesCustomUpdate);
    window.addEventListener('moliaan_kot_created', handleTablesCustomUpdate);
    window.addEventListener('focus', syncTablesFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('moliaan_pos_tables_updated', handleTablesCustomUpdate);
      window.removeEventListener('moliaan_kot_created', handleTablesCustomUpdate);
      window.removeEventListener('focus', syncTablesFromStorage);
    };
  }, [selectedTableId, orderMode]);

  // Sync incoming QR Room Service Orders (moliaan_room_service_orders) & live KDS status
  useEffect(() => {
    const syncRoomOrders = () => {
      try {
        const qrOrders = JSON.parse(localStorage.getItem(ROOM_ORDERS_STORAGE_KEY) || '{}');
        let latestTickets = [];
        try {
          latestTickets = JSON.parse(localStorage.getItem(KOT_TICKETS_STORAGE_KEY) || '[]');
        } catch {}

        setRoomsList(prev => {
          const updated = prev.map(r => {
            const incoming = qrOrders[r.id];
            if (incoming && Array.isArray(incoming.items) && incoming.items.length > 0) {
              const reconciled = reconcileItemsWithTickets(incoming.items, latestTickets);
              const bill = reconciled.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0);
              return {
                ...r,
                status: 'Occupied',
                items: reconciled,
                runningBill: bill,
                instructions: incoming.instructions || r.instructions,
                guest: incoming.guestName || r.guest || 'QR Guest'
              };
            }
            return {
              ...r,
              items: reconcileItemsWithTickets(r.items || [], latestTickets)
            };
          });
          const existingIds = new Set(updated.map(r => r.id));
          Object.entries(qrOrders).forEach(([rid, incoming]) => {
            if (!existingIds.has(rid) && incoming && Array.isArray(incoming.items) && incoming.items.length > 0) {
              const reconciled = reconcileItemsWithTickets(incoming.items, latestTickets);
              const bill = reconciled.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0);
              updated.push({
                id: rid,
                floor: 'QR Order',
                type: 'Room',
                status: 'Occupied',
                guest: incoming.guestName || 'QR Guest',
                bookingId: incoming.orderId || `QR-${rid}`,
                runningBill: bill,
                runner: 'Mahesh (Runner)',
                items: reconciled,
                instructions: incoming.instructions || ''
              });
            }
          });
          return updated;
        });
        const activeIncoming = qrOrders[selectedRoomId];
        if (orderMode === 'room-service' && activeIncoming && Array.isArray(activeIncoming.items) && activeIncoming.items.length > 0) {
          const reconciled = reconcileItemsWithTickets(activeIncoming.items, latestTickets);
          setCartItems(prev => mergeTableItemsPreservingKots(reconciled, (prev || []).filter(isDraftItem)));
          if (activeIncoming.instructions) setDeliveryInstructions(activeIncoming.instructions);
        }
      } catch (e) {}
    };

    syncRoomOrders();

    const handleRoomOrderEvent = (e) => {
      syncRoomOrders();
      const rid = e?.detail?.roomId;
      if (rid) notify?.(`📱 New QR Room Service order received for Room ${rid}!`, 'success');
    };

    window.addEventListener('storage', syncRoomOrders);
    window.addEventListener('focus', syncRoomOrders);
    window.addEventListener('moliaan_room_order_created', handleRoomOrderEvent);
    window.addEventListener('moliaan_room_order_updated', syncRoomOrders);
    return () => {
      window.removeEventListener('storage', syncRoomOrders);
      window.removeEventListener('focus', syncRoomOrders);
      window.removeEventListener('moliaan_room_order_created', handleRoomOrderEvent);
      window.removeEventListener('moliaan_room_order_updated', syncRoomOrders);
    };
  }, [selectedRoomId, orderMode, notify]);

  // Live Timer for Active Table (00:42:15)
  const [elapsedSeconds, setElapsedSeconds] = useState(42 * 60 + 15);
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSec) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  // Held Orders Memory with localStorage persistence
  const [heldOrders, setHeldOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('moliaan_pos_held_orders')) || [];
    } catch {
      return [];
    }
  });

  // Modals
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [showBillPrintModal, setShowBillPrintModal] = useState(false);
  const [showHeldOrdersModal, setShowHeldOrdersModal] = useState(false);
  const [showOrdersListModal, setShowOrdersListModal] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [isPostToRoomModalOpen, setIsPostToRoomModalOpen] = useState(false);
  const [postToRoomTargetId, setPostToRoomTargetId] = useState('');
  const [isRoomDropdownOpen, setIsRoomDropdownOpen] = useState(false);
  const [highlightedRoomIndex, setHighlightedRoomIndex] = useState(0);
  const [isVerifiedBySignOff, setIsVerifiedBySignOff] = useState(true);
  const [stewardFolioNote, setStewardFolioNote] = useState('Guest requested bill transfer at table');

  // Refs for Add Food Bill to Room Modal Focus & Tab Traversal
  const postRoomSelectTriggerRef = useRef(null);
  const postRoomCheckboxRef = useRef(null);
  const postRoomCancelButtonRef = useRef(null);
  const postRoomConfirmButtonRef = useRef(null);
  const postRoomDropdownListRef = useRef(null);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [tenderCash, setTenderCash] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [upiCopied, setUpiCopied] = useState(false);
  const [cardNetwork, setCardNetwork] = useState('Visa / MC');
  const [cardLast4, setCardLast4] = useState('');
  const [cardAuthCode, setCardAuthCode] = useState('');
  const [cardTerminal, setCardTerminal] = useState('Pine Labs #1');
  const [settleRoomId, setSettleRoomId] = useState('');
  const [printOnSettle, setPrintOnSettle] = useState(true);
  const [settleError, setSettleError] = useState('');

  // Live Orders Management Console State
  const [ordersList, setOrdersList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LIVE_ORDERS_STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (e) {}
    return INITIAL_LIVE_ORDERS;
  });
  useEffect(() => {
    try {
      localStorage.setItem(LIVE_ORDERS_STORAGE_KEY, JSON.stringify(ordersList));
    } catch (e) {}
  }, [ordersList]);
  useEffect(() => {
    const syncLiveOrders = (e) => {
      try {
        if (Array.isArray(e?.detail)) {
          setOrdersList(e.detail);
          return;
        }
        const saved = JSON.parse(localStorage.getItem(LIVE_ORDERS_STORAGE_KEY) || 'null');
        if (Array.isArray(saved) && saved.length > 0) setOrdersList(saved);
      } catch {}
    };
    const onStorage = (e) => {
      if (!e.key || e.key === LIVE_ORDERS_STORAGE_KEY) syncLiveOrders();
    };
    window.addEventListener('moliaan_live_orders_updated', syncLiveOrders);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('moliaan_live_orders_updated', syncLiveOrders);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  const [selectedOrderId, setSelectedOrderId] = useState('ORD-00122');
  const [orderSourceFilter, setOrderSourceFilter] = useState('All'); // 'All' | 'Dine-in' | 'Room Service' | 'Takeaway' | 'Delivery'
  const [orderLifecycleFilter, setOrderLifecycleFilter] = useState('All'); // 'All' | 'New' | 'Preparing' | 'Ready' | 'Served' | 'Out for Delivery' | 'Completed' | 'Cancelled'
  const [orderDateFilter, setOrderDateFilter] = useState('Today'); // 'Today' | 'Yesterday' | 'This Week' | 'All Dates'
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [ordersCurrentPage, setOrdersCurrentPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(10);
  const [inspectorTab, setInspectorTab] = useState('Order Details'); // 'Order Details' | 'Customer' | 'KOT' | 'Timeline'
  const [showInspectorOptions, setShowInspectorOptions] = useState(false);

  const sourceCounts = useMemo(() => {
    const active = ordersList.filter(o => o.status !== 'Completed' && o.status !== 'Cancelled');
    return {
      All: active.length,
      'Dine-in': active.filter(o => o.type === 'Dine-in').length,
      'Room Service': active.filter(o => o.type === 'Room Service').length,
      'Takeaway': active.filter(o => o.type === 'Takeaway').length,
      'Delivery': active.filter(o => o.type === 'Delivery').length
    };
  }, [ordersList]);

  const lifecycleCounts = useMemo(() => {
    return {
      All: ordersList.length,
      New: ordersList.filter(o => o.status === 'New').length,
      Preparing: ordersList.filter(o => o.status === 'Preparing').length,
      Ready: ordersList.filter(o => o.status === 'Ready').length,
      Served: ordersList.filter(o => o.status === 'Served').length,
      'Out for Delivery': ordersList.filter(o => o.status === 'Out for Delivery').length,
      Completed: ordersList.filter(o => o.status === 'Completed').length,
      Cancelled: ordersList.filter(o => o.status === 'Cancelled').length
    };
  }, [ordersList]);

  const filteredOrders = useMemo(() => {
    return ordersList.filter(order => {
      if (orderSourceFilter !== 'All' && order.type !== orderSourceFilter) {
        return false;
      }
      if (orderLifecycleFilter !== 'All' && order.status !== orderLifecycleFilter) {
        return false;
      }
      if (orderSearchQuery.trim()) {
        const q = orderSearchQuery.toLowerCase();
        const matchesId = order.id.toLowerCase().includes(q);
        const matchesTarget = (order.target || '').toLowerCase().includes(q);
        const matchesCustomer = (order.customer || '').toLowerCase().includes(q);
        const matchesPhone = (order.phone || '').includes(q);
        const matchesChannel = (order.channel || '').toLowerCase().includes(q);
        const matchesExtId = (order.externalOrderId || '').toLowerCase().includes(q);
        const matchesItems = (order.items || []).some(it => it.name.toLowerCase().includes(q));
        if (!matchesId && !matchesTarget && !matchesCustomer && !matchesPhone && !matchesChannel && !matchesExtId && !matchesItems) {
          return false;
        }
      }
      return true;
    });
  }, [ordersList, orderSourceFilter, orderLifecycleFilter, orderSearchQuery]);

  const totalOrders = filteredOrders.length;
  const totalPages = Math.max(1, Math.ceil(totalOrders / ordersPerPage));
  const paginatedOrders = useMemo(() => {
    const start = (ordersCurrentPage - 1) * ordersPerPage;
    return filteredOrders.slice(start, start + ordersPerPage);
  }, [filteredOrders, ordersCurrentPage, ordersPerPage]);

  const selectedLiveOrder = useMemo(() => {
    return ordersList.find(o => o.id === selectedOrderId) || filteredOrders[0] || ordersList[0];
  }, [ordersList, selectedOrderId, filteredOrders]);

  const handleMarkLiveOrderReady = useCallback((orderId) => {
    setOrdersList(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Ready' } : o));
    playEnterpriseAlert('order_alert');
    notify?.(`Order #${orderId} marked as Ready! Chime alert played.`, 'success');
  }, [notify]);

  const handleCompleteLiveOrder = useCallback((orderId) => {
    const order = ordersList.find(o => o.id === orderId);
    setOrdersList(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Completed' } : o));
    playEnterpriseAlert('complete');
    if (order && order.type === 'Dine-in' && order.tableId) {
      setTables(prev => prev.map(t => t.id === order.tableId ? { ...t, status: 'Available', startedAt: null, items: [] } : t));
    }
    notify?.(`✓ Order #${orderId} marked as Completed & revenue recorded!`, 'success');
  }, [ordersList, notify]);

  const handleCancelLiveOrder = useCallback((orderId) => {
    setOrdersList(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Cancelled' } : o));
    try {
      reverseOrderStockDeduction({ orderId, user: 'POS Cashier' });
    } catch (e) {}
    playEnterpriseAlert('alert');
    notify?.(`Order #${orderId} cancelled & recipe raw materials reversed into stock.`, 'info');
  }, [notify]);

  const handleSendLiveOrderToGuest = useCallback((orderId) => {
    const order = ordersList.find(o => o.id === orderId);
    const nextStatus = order?.type === 'Delivery' ? 'Out for Delivery' : 'Served';
    setOrdersList(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
    playEnterpriseAlert('order_alert');
    notify?.(`Order #${orderId} marked as ${nextStatus}!`, 'success');
  }, [ordersList, notify]);

  const handlePrintLiveOrderKOT = useCallback((order) => {
    if (!order) return;
    notify?.(`Printing KOT / Receipt for Order #${order.id}...`, 'info');
    setShowBillPrintModal(true);
  }, [notify]);

  // Active Table Entity
  const selectedTable = useMemo(() => {
    return tables.find(t => t.id === selectedTableId) || tables[0];
  }, [tables, selectedTableId]);

  // Helper to get guest count for a table (manual override or capacity fallback)
  const getTableGuests = useCallback((table) => {
    if (!table) return 2;
    if (table.guests !== undefined && table.guests !== null && table.guests !== '') {
      return Number(table.guests);
    }
    if (table.capacity) {
      const match = String(table.capacity).match(/\d+/);
      if (match) return Number(match[0]);
    }
    return 2;
  }, []);

  // Update guest count manually for active table
  const handleUpdateTableGuests = useCallback((newCount) => {
    const val = Math.max(1, Math.min(50, Number(newCount) || 1));
    setTables(prevTables => {
      const updated = prevTables.map(t => {
        if (t.id === selectedTableId) {
          return { ...t, guests: val };
        }
        return t;
      });
      try {
        safeSetItem('moliaan_pos_tables', updated);
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, [selectedTableId]);

  // Active Room Entity
  const selectedRoom = useMemo(() => {
    return roomsList.find(r => r.id === selectedRoomId) || roomsList[0];
  }, [roomsList, selectedRoomId]);

  // Filtered Tables
  const filteredTables = useMemo(() => {
    if (tableFilter === 'Available') return tables.filter(t => t.status === 'Available');
    if (tableFilter === 'Occupied') return tables.filter(t => t.status === 'Occupied' || t.status === 'Served');
    return tables;
  }, [tables, tableFilter]);

  // Counts for Floor Tabs
  const tableCounts = useMemo(() => {
    const all = tables.length;
    const available = tables.filter(t => t.status === 'Available').length;
    const occupied = tables.filter(t => t.status === 'Occupied' || t.status === 'Served').length;
    return { all, available, occupied };
  }, [tables]);

  // Filtered Rooms
  const filteredRooms = useMemo(() => {
    if (roomFilter === 'Occupied') return roomsList.filter(r => r.status === 'Occupied');
    if (roomFilter === 'Vacant') return roomsList.filter(r => r.status === 'Vacant');
    return roomsList;
  }, [roomsList, roomFilter]);

  // Counts for Room Filter Tabs: All (18) | Occupied (11) | Vacant (7)
  const roomCounts = useMemo(() => {
    const all = roomsList.length;
    const occupied = roomsList.filter(r => r.status === 'Occupied').length;
    const vacant = roomsList.filter(r => r.status === 'Vacant').length;
    return { all, occupied, vacant };
  }, [roomsList]);

  // Smart Menu OCR Custom Items & Merged Catalog
  const [customMenuItems, setCustomMenuItems] = useState(() => {
    try {
      const master = localStorage.getItem('moliaan_pos_menu_master');
      if (master) {
        const parsed = JSON.parse(master);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const saved = localStorage.getItem('moliaan_pos_menu_items');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const mergedCatalog = useMemo(() => {
    const customList = Array.isArray(customMenuItems) ? customMenuItems : [];

    // Map existing default catalog items with possible overrides from customMenuItems
    const customByCode = new Map();
    const customByName = new Map();
    customList.forEach(item => {
      if (item.code) customByCode.set(String(item.code).toLowerCase(), item);
      if (item.name) customByName.set(String(item.name).trim().toLowerCase(), item);
    });

    const processedDefault = FOOD_CATALOG.map(dish => {
      const codeKey = String(dish.code).toLowerCase();
      const nameKey = String(dish.name).trim().toLowerCase();
      const override = customByCode.get(codeKey) || customByName.get(nameKey);
      if (!override) return dish;

      const hasPort = override.halfRate ? Number(override.halfRate) > 0 : dish.hasPortions;
      return {
        ...dish,
        name: override.name || dish.name,
        category: override.category || dish.category,
        isVeg: override.isVeg !== undefined ? override.isVeg : dish.isVeg,
        rate: Number(override.price || override.rate) || dish.rate,
        halfRate: override.halfRate ? Number(override.halfRate) : dish.halfRate,
        hasPortions: hasPort,
        station: override.station || dish.station,
        inStock: override.inStock !== false && override.isAvailable !== false,
        isAvailable: override.inStock !== false && override.isAvailable !== false,
        modifiers: override.modifiers || dish.modifiers || []
      };
    });

    // Add dishes from customList that do not exist in FOOD_CATALOG
    const existingCodes = new Set(FOOD_CATALOG.map(d => String(d.code).toLowerCase()));
    const existingNames = new Set(FOOD_CATALOG.map(d => String(d.name).trim().toLowerCase()));

    const newCustomItems = customList
      .filter(item => {
        const c = String(item.code || '').toLowerCase();
        const n = String(item.name || '').trim().toLowerCase();
        return !existingCodes.has(c) && !existingNames.has(n);
      })
      .map(item => ({
        code: item.code || String(Math.floor(Math.random() * 900) + 100),
        name: item.name,
        category: item.category || 'Main Course',
        isVeg: item.isVeg !== undefined ? item.isVeg : true,
        hasPortions: Boolean(item.halfRate && Number(item.halfRate) > 0),
        rate: Number(item.price || item.rate) || 150,
        halfRate: item.halfRate ? Number(item.halfRate) : Math.round(Number(item.price || item.rate || 150) * 0.65),
        station: item.station || 'Hot Kitchen',
        inStock: item.inStock !== false && item.isAvailable !== false,
        isAvailable: item.inStock !== false && item.isAvailable !== false,
        modifiers: item.modifiers || [],
        image: item.image || (item.isVeg
          ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'
          : 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=300&q=80'),
        tags: [item.category]
      }));

    return [...processedDefault, ...newCustomItems];
  }, [customMenuItems]);

  const handleCommitOcrItems = (importedItems) => {
    setCustomMenuItems(prev => {
      const updated = [...prev, ...importedItems];
      try {
        safeSetItem('moliaan_pos_menu_items', updated);
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
    notify?.(`Successfully imported ${importedItems.length} digital menu items! Available immediately for orders.`, 'success');
  };

  // Search-First Food Catalog Filtering (Matches Dish Name, Code, Category, or Regional/Culinary Tags)
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return mergedCatalog;

    return mergedCatalog.filter(item => {
      const name = (item.name || '').toLowerCase();
      const code = (item.code || '').toLowerCase();
      const cat = (item.category || '').toLowerCase();
      const tags = Array.isArray(item.tags) ? item.tags.map(t => String(t).toLowerCase()) : [];

      if (name.includes(q) || code.includes(q) || cat.includes(q) || tags.some(t => t.includes(q))) {
        return true;
      }

      if (('south indian'.includes(q) || q.includes('south')) && (name.includes('dosa') || name.includes('idli') || name.includes('sambar') || name.includes('coffee'))) {
        return true;
      }
      if (('north indian'.includes(q) || q.includes('north')) && (cat === 'main course' || cat === 'tandoor' || name.includes('paratha') || name.includes('naan') || name.includes('roti'))) {
        return true;
      }
      if (('breads & rice'.includes(q) || 'rotis & breads'.includes(q) || q.includes('bread') || q.includes('roti') || q.includes('rice')) && (name.includes('naan') || name.includes('roti') || name.includes('paratha') || name.includes('rice') || name.includes('biryani'))) {
        return true;
      }
      if (('snacks'.includes(q) || q.includes('snack')) && (name.includes('fries') || name.includes('burger') || name.includes('poha') || name.includes('manchurian') || name.includes('pasta') || name.includes('tikka'))) {
        return true;
      }
      if (('dal & curries'.includes(q) || q.includes('curry') || q.includes('curries')) && (name.includes('dal') || name.includes('curry') || name.includes('paneer') || name.includes('mix veg'))) {
        return true;
      }

      return false;
    });
  }, [mergedCatalog, searchQuery]);

  // Dynamic Billing Calculation Engine (Dine-In 5%, Room Service +15%, Takeaway ₹30, Delivery ₹30 + ₹40)
  const billCalculations = useMemo(() => {
    const itemsTotal = cartItems.reduce((acc, item) => {
      const rate = Number(item.price ?? item.rate ?? 0);
      return acc + (rate * (Number(item.qty) || 0));
    }, 0);

    const discPct = Math.min(100, Math.max(0, Number(discountPercent) || 0));
    const discountAmount = Math.round((itemsTotal * discPct) / 100);
    const discountedSubtotal = Math.max(0, itemsTotal - discountAmount);

    // 1. Service Specific Adjustments
    let roomServiceCharge = 0;
    let packagingCharge = 0;
    let deliveryFee = 0;
    let serviceChargeAmount = 0;

    const currentMode = serviceMode || (
      orderMode === 'room-service' ? 'ROOM_SERVICE' :
      orderMode === 'takeaway' ? 'TAKEAWAY' :
      orderMode === 'delivery' ? 'DELIVERY' : 'DINE_IN'
    );

    if (cartItems.length > 0) {
      if (currentMode === 'DINE_IN') {
        // 5% Dine-In Service Charge (default 5%, toggleable)
        serviceChargeAmount = isServiceChargeEnabled ? Math.round(discountedSubtotal * 0.05) : 0;
      } else if (currentMode === 'ROOM_SERVICE') {
        // Automatic Room Delivery Surcharge: +15% on Food Total (configurable)
        roomServiceCharge = Math.round(discountedSubtotal * (Number(roomServiceSurchargePercent || 15) / 100));
      } else if (currentMode === 'TAKEAWAY') {
        // Toggleable Packaging / Container Charge: Flat ₹30 (cashier can disable per bill)
        packagingCharge = isPackagingFeeEnabled ? Number(takeawayPackagingCharge || 30) : 0;
      } else if (currentMode === 'DELIVERY') {
        // Packaging Charge: Flat ₹30 + Distance-Based Dynamic Delivery Fee (₹0 for Zomato/Swiggy rider pickup)
        packagingCharge = 30;
        if (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') {
          deliveryFee = 0;
        } else {
          const autoFee = calculateDeliveryChargeByDistance(deliveryDistanceKm);
          deliveryFee = typeof deliveryCharge === 'number' ? deliveryCharge : autoFee;
        }
      }
    }

    // 2. GST Calculation (5% on Food + Service Charges)
    const taxableAmount = discountedSubtotal + roomServiceCharge + packagingCharge + serviceChargeAmount;
    const gstAmount = Math.round(taxableAmount * 0.05);

    // 3. Final Grand Total
    const grandTotal = taxableAmount + gstAmount + deliveryFee;

    return {
      itemsTotal,
      discountAmount,
      discountedSubtotal,
      taxableAmount,
      serviceChargeAmount,
      roomServiceCharge,
      packagingCharge,
      deliveryFee,
      gstAmount,
      grandTotal,
      // Backward-compatible aliases for existing elements:
      serviceCharge: serviceChargeAmount,
      trayCharge: roomServiceCharge,
      deliveryCharge: deliveryFee,
      taxes: gstAmount
    };
  }, [
    cartItems,
    serviceMode,
    orderMode,
    discountPercent,
    isServiceChargeEnabled,
    roomServiceSurchargePercent,
    takeawayPackagingCharge,
    isPackagingFeeEnabled,
    deliveryChannel,
    deliveryCharge,
    deliveryDistanceKm,
    calculateDeliveryChargeByDistance
  ]);

  const calculations = billCalculations;

  const recordDeliveryLiveOrder = useCallback((status = 'New', kotNo = '') => {
    const channelLabel = deliveryChannel === 'ZOMATO' ? 'Zomato' : deliveryChannel === 'SWIGGY' ? 'Swiggy' : deliveryChannel === 'PHONE' ? 'Phone Call' : 'Direct';
    const activeDelId = (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') && deliveryExternalOrderId?.trim()
      ? deliveryExternalOrderId.trim()
      : (deliveryOrderId || 'DEL-104');
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const nowDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const orderId = `ORD-${activeDelId}`;

    const entry = {
      id: orderId,
      type: 'Delivery',
      channel: channelLabel,
      externalOrderId: activeDelId,
      target: deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY'
        ? `${channelLabel} #${activeDelId}`
        : `${channelLabel}${deliveryLandmark ? ` (${deliveryLandmark})` : ''}`,
      address: deliveryAddress || (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY' ? `${channelLabel} Masked Address` : ''),
      customer: deliveryCustomerName?.trim() || `${channelLabel} Guest`,
      phone: deliveryCustomerPhone?.trim() || (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY' ? 'Masked' : ''),
      status,
      time: `${nowDate} ${nowTime}`,
      expectedTime: new Date(Date.now() + (deliveryEstimatedMins || 25) * 60000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      steward: deliveryChannel === 'ZOMATO' ? 'Zomato Rider' : deliveryChannel === 'SWIGGY' ? 'Swiggy Rider' : (deliveryRider || 'Deepak (Rider)'),
      kotId: kotNo || `KOT-${Math.floor(1000 + Math.random() * 9000)}`,
      itemsCount: cartItems.reduce((sum, i) => sum + (Number(i.qty) || 1), 0),
      notes: specialInstructions !== 'e.g. less spicy, no onion, extra chutney...' ? specialInstructions : '',
      items: cartItems.map(i => ({ ...i, amount: (Number(i.qty) || 1) * Number(i.rate || 0) })),
      itemsTotal: calculations.itemsTotal,
      serviceCharge: 0,
      deliveryCharge: calculations.deliveryFee,
      taxes: calculations.gstAmount,
      grandTotal: calculations.grandTotal,
      timeline: [
        { step: `Order via ${channelLabel}`, time: nowTime, desc: `Order #${activeDelId} received`, done: true },
        { step: 'KOT Fired', time: nowTime, desc: 'Dispatched to Main Kitchen', done: true },
        { step: status === 'Completed' ? 'Settled & Closed' : 'Kitchen Prep', time: nowTime, desc: status === 'Completed' ? 'Completed' : 'In progress', done: status === 'Completed' }
      ]
    };

    setOrdersList(prev => {
      const idx = prev.findIndex(o => o.id === orderId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...prev[idx], ...entry };
        return next;
      }
      return [entry, ...prev];
    });
  }, [deliveryChannel, deliveryExternalOrderId, deliveryOrderId, deliveryLandmark, deliveryAddress, deliveryCustomerName, deliveryCustomerPhone, deliveryEstimatedMins, deliveryRider, cartItems, specialInstructions, calculations]);

  // Centralized Service Validation Engine & Operational Guardrails
  const validateOrderDispatch = useCallback((action = 'KOT') => {
    // 1. Universal Cart Check
    if (!cartItems || cartItems.length === 0) {
      notify?.("Validation Error: Cart is completely empty. Add food items first.", 'error');
      return false;
    }

    // 2. Dine-In Operational Guard
    if (orderMode === 'dine-in') {
      if (!selectedTableId || !selectedTable) {
        notify?.("Operational Guard: Select a floor table before proceeding.", 'error');
        return false;
      }
    }

    // 3. Room Service Operational Guard
    if (orderMode === 'room-service') {
      if (!selectedRoomId) {
        notify?.("Operational Guard: Enter or select a valid room number.", 'error');
        return false;
      }
      const activeRoom = roomsList.find(r => r.id === selectedRoomId) || selectedRoom;
      if (!activeRoom || activeRoom.status !== 'Occupied') {
        notify?.(`Restricted: Room ${selectedRoomId} is vacant or checked out. Cannot dispatch room service to vacant rooms.`, 'error');
        return false;
      }
    }

    // 4. Takeaway Operational Guard
    if (orderMode === 'takeaway') {
      if (!customerName?.trim() && !takeawayToken) {
        notify?.("Operational Guard: Takeaway order requires customer name or token number.", 'error');
        return false;
      }
    }

    // 5. Home Delivery Operational Guard
    if (orderMode === 'delivery') {
      if (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') {
        const extId = (deliveryExternalOrderId || deliveryOrderId || '').trim();
        if (!extId) {
          notify?.(`Operational Guard: Enter ${deliveryChannel === 'ZOMATO' ? 'Zomato' : 'Swiggy'} Order ID before dispatching.`, 'error');
          return false;
        }
      } else {
        const phoneDigits = (deliveryCustomerPhone || '').replace(/\D/g, '');
        if (phoneDigits.length < 10) {
          notify?.("Operational Guard: Valid 10-digit customer phone number required for delivery dispatch.", 'error');
          return false;
        }
        if (!deliveryAddress?.trim()) {
          notify?.("Operational Guard: Complete delivery address required for rider navigation.", 'error');
          return false;
        }
      }
    }

    return true;
  }, [cartItems, orderMode, selectedTableId, selectedTable, selectedRoomId, selectedRoom, roomsList, customerName, takeawayToken, deliveryChannel, deliveryExternalOrderId, deliveryOrderId, deliveryCustomerPhone, deliveryAddress, notify]);

  // Tender Cash Change Math
  const cashChange = useMemo(() => {
    const tendered = parseFloat(tenderCash) || 0;
    return Math.max(0, tendered - calculations.grandTotal);
  }, [tenderCash, calculations.grandTotal]);

  // Active KOT Count for Header Badge
  const activeKotCount = useMemo(() => {
    return kotOrders.length > 0 ? kotOrders.length : 14;
  }, [kotOrders]);

  /* =========================================================================
   * OPERATIONS: CART, TABLE, ROOM & TAKEAWAY ACTIONS
   * ========================================================================= */
  const handleSelectTable = useCallback((table) => {
    setSelectedTableId(table.id);
    setTableNotes(table.notes || '');

    // Available tables must show empty order state
    if (table.status === 'Available') {
      setRestoredDraftBadge(false);
      setDiscountPercent(0);
      setCartItems([]);
      setGuestName('');
      setGuestPhone('');
      setTableWaiter('Unassigned');
      return;
    }

    // Restore per-table guest details from localStorage
    try {
      const guestMap = JSON.parse(localStorage.getItem('moliaan_pos_guest_details') || '{}');
      const details = guestMap[table.id] || {};
      setGuestName(details.name || '');
      setGuestPhone(details.phone || '');
      setTableWaiter(details.waiter || table.steward || 'Unassigned');
    } catch (e) {
      setGuestName('');
      setGuestPhone('');
      setTableWaiter(table.steward || 'Unassigned');
    }

    let latestTickets = [];
    try {
      latestTickets = JSON.parse(localStorage.getItem(KOT_TICKETS_STORAGE_KEY) || '[]');
    } catch {}

    let baseItems = table.items && table.items.length > 0
      ? reconcileItemsWithTickets(table.items, latestTickets)
      : [];

    if (baseItems.length === 0 && table.id === 'T2') {
      baseItems = normalizeOrderItems([
        { code: '001', name: 'Masala Dosa', portion: 'Standard', rate: 120, qty: 2 },
        { code: '005', name: 'Tea', portion: 'Standard', rate: 20, qty: 2 },
        { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
        { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 2 }
      ]);
    }

    // Merge only unsent Draft items from sessionStorage onto the live reconciled table items
    try {
      const draftsRaw = sessionStorage.getItem('moliaan_pos_unsaved_drafts');
      if (draftsRaw) {
        const drafts = JSON.parse(draftsRaw);
        const draftEntry = drafts[table.id];
        const draftOnly = normalizeOrderItems(draftEntry?.items || []).filter(isDraftItem);
        if (draftOnly.length > 0) {
          setCartItems(mergeTableItemsPreservingKots(baseItems, draftOnly));
          setTableNotes(draftEntry.notes || table.notes || '');
          setRestoredDraftBadge(true);
          return;
        }
      }
    } catch (e) {}

    setRestoredDraftBadge(false);
    setCartItems(baseItems);
  }, []);

  const handleSelectRoom = useCallback((room) => {
    if (room.status === 'Vacant') {
      notify?.(`Room ${room.id} is empty right now — no guest is checked in yet.`, 'error');
      return;
    }
    setSelectedRoomId(room.id);
    setDiscountPercent(0);
    setSelectedRunner(room.runner || 'Mahesh (Runner)');
    setDeliveryInstructions(room.instructions || '');
    let latestTickets = [];
    try {
      latestTickets = JSON.parse(localStorage.getItem(KOT_TICKETS_STORAGE_KEY) || '[]');
    } catch {}
    if (room.items && room.items.length > 0) {
      setCartItems(reconcileItemsWithTickets(room.items, latestTickets));
    } else {
      setCartItems([]);
    }
    notify?.(`Selected Room ${room.id} (${room.guest}) — ready for order`, 'info');
  }, [notify]);

  const handleSwitchOrderMode = useCallback((newMode) => {
    const rawMode = String(newMode || '').trim();
    let sMode = 'DINE_IN';
    let lMode = 'dine-in';

    if (rawMode === 'room-service' || rawMode === 'ROOM_SERVICE') {
      sMode = 'ROOM_SERVICE';
      lMode = 'room-service';
    } else if (rawMode === 'takeaway' || rawMode === 'TAKEAWAY') {
      sMode = 'TAKEAWAY';
      lMode = 'takeaway';
    } else if (rawMode === 'delivery' || rawMode === 'DELIVERY') {
      sMode = 'DELIVERY';
      lMode = 'delivery';
    } else if (rawMode === 'orders') {
      lMode = 'orders';
    } else {
      sMode = 'DINE_IN';
      lMode = 'dine-in';
    }

    setServiceMode(sMode);
    setActiveOrderMode(sMode);
    setOrderMode(lMode);
    setIsOrderModeDropdownOpen(false);
    setTableFilter('All');
    if (lMode === 'orders') {
      notify?.('📋 Switched to Live Orders Management Console', 'info');
      return;
    }
    if (lMode === 'delivery') {
      setCartItems([]);
      setDiscountPercent(0);
      setRestoredDraftBadge(false);
      setActiveCategory('All Items');
      setSpecialInstructions('e.g. less spicy, no onion, extra chutney...');
      setActiveZone(ZONE_MENU);
      setFocusedItemIndex(0);
      requestAnimationFrame(() => document.getElementById('pos-dish-0')?.focus?.({ preventScroll: true }));
      notify?.('🛵 Switched to Home Delivery mode — fresh order cart ready', 'info');
    } else if (lMode === 'takeaway') {
      setCartItems([]);
      setDiscountPercent(0);
      setRestoredDraftBadge(false);
      setActiveCategory('All Items');
      setSpecialInstructions('e.g. less spicy, no onion, extra chutney...');
      setActiveZone(ZONE_MENU);
      setFocusedItemIndex(0);
      requestAnimationFrame(() => document.getElementById('pos-dish-0')?.focus?.({ preventScroll: true }));
      notify?.('🛍️ Switched to Takeaway / Parcel mode — fresh order cart ready', 'info');
    } else if (lMode === 'room-service') {
      const r = roomsList.find(rm => rm.id === selectedRoomId) || roomsList.find(rm => rm.status === 'Occupied') || roomsList[0];
      const rIdx = Math.max(0, roomsList.findIndex(rm => rm.id === r?.id));
      if (r) {
        setSelectedRoomId(r.id);
        setCartItems(r.items || []);
        setDiscountPercent(0);
        setDeliveryInstructions(r.instructions || '');
        if (r.runner) setSelectedRunner(r.runner);
      }
      setActiveCategory('All Items');
      setActiveZone(ZONE_TABLES);
      setFocusedTableIndex(rIdx);
      requestAnimationFrame(() => document.getElementById(`pos-table-${rIdx}`)?.focus?.({ preventScroll: true }));
      notify?.('🛎️ Switched to In-Room Dining (Room Service) mode', 'info');
    } else {
      const t = tables.find(tbl => tbl.id === selectedTableId) || tables.find(tbl => tbl.status === 'Available') || tables[0];
      const tIdx = Math.max(0, tables.findIndex(tbl => tbl.id === t?.id));
      if (t) {
        setSelectedTableId(t.id);
        setTableNotes(t.notes || '');
        setCartItems(t.status === 'Available' ? [] : normalizeOrderItems(t.items || []));
      } else {
        setCartItems([]);
      }
      setSpecialInstructions('e.g. less spicy, no onion, extra chutney...');
      setActiveCategory('All Items');
      setActiveZone(ZONE_TABLES);
      setFocusedTableIndex(tIdx);
      requestAnimationFrame(() => document.getElementById(`pos-table-${tIdx}`)?.focus?.({ preventScroll: true }));
      notify?.('🍽️ Switched to Restaurant Dine-In mode', 'info');
    }
  }, [roomsList, selectedRoomId, tables, selectedTableId, notify]);

  // Persistent Order Deduction Delta Guard (prevents double-deduction across KOT, Save Order & Pay & Print)
  const deductedOrderTrackerRef = useRef(loadDeductedTracker());

  const getCurrentOrderSessionKey = useCallback(() => {
    if (orderMode === 'room-service') return `room-service::${selectedRoomId || '101'}`;
    if (orderMode === 'takeaway') return `takeaway::${takeawayToken || 'COUNTER'}`;
    if (orderMode === 'delivery') return `delivery::${deliveryOrderId || 'DEL-104'}`;
    return `dine-in::${selectedTableId || 'T1'}`;
  }, [orderMode, selectedRoomId, takeawayToken, deliveryOrderId, selectedTableId]);

  const clearOrderDeductionTracker = useCallback((sessionKeyOverride = null) => {
    const key = sessionKeyOverride || getCurrentOrderSessionKey();
    const next = { ...(deductedOrderTrackerRef.current || {}) };
    if (next[key]) {
      delete next[key];
      deductedOrderTrackerRef.current = next;
      saveDeductedTracker(next);
    }
  }, [getCurrentOrderSessionKey]);

  const syncPosOrderDeduction = useCallback((triggerAction = 'POS Order', options = {}) => {
    const itemsToCheck = options.items || cartItems || [];
    if (!Array.isArray(itemsToCheck) || itemsToCheck.length === 0) {
      if (options.clearTrackerAfter) clearOrderDeductionTracker(options.sessionKey);
      return { success: true, deductedItems: [], alreadyDeducted: false };
    }

    const sessionKey = options.sessionKey || getCurrentOrderSessionKey();
    const tracker = { ...(deductedOrderTrackerRef.current || loadDeductedTracker()) };
    const existingEntry = tracker[sessionKey] || {
      orderId: `ORD-${String(selectedTableId || selectedRoomId || 'POS').replace(/\s+/g, '')}-${Date.now().toString().slice(-4)}`,
      deductedQuantities: {}
    };

    const aggregatedMap = new Map();
    for (const it of itemsToCheck) {
      const codeOrName = String(it.code || it.id || it.name || '').trim().toLowerCase();
      const portionNorm = String(it.portion || 'Standard').trim().toLowerCase();
      const itemKey = `${codeOrName}::${portionNorm}`;
      const prev = aggregatedMap.get(itemKey);
      if (prev) {
        prev.qty += Number(it.qty) || 1;
      } else {
        aggregatedMap.set(itemKey, {
          itemKey,
          code: it.code || it.id,
          name: it.name,
          qty: Number(it.qty) || 1,
          portion: it.portion || 'Standard',
          rate: Number(it.rate ?? it.price ?? 0)
        });
      }
    }

    const deltaItems = [];
    const nextDeductedQuantities = { ...(existingEntry.deductedQuantities || {}) };

    for (const [itemKey, aggItem] of aggregatedMap.entries()) {
      const alreadyQty = Number(nextDeductedQuantities[itemKey] || 0);
      const deltaQty = aggItem.qty - alreadyQty;
      if (deltaQty > 0) {
        deltaItems.push({
          code: aggItem.code,
          name: aggItem.name,
          qty: deltaQty,
          portion: aggItem.portion,
          rate: aggItem.rate
        });
        nextDeductedQuantities[itemKey] = aggItem.qty;
      }
    }

    let deductionRes = { success: true, deductedItems: [], alreadyDeducted: deltaItems.length === 0 };

    if (deltaItems.length > 0) {
      const isRoom = orderMode === 'room-service';
      const isTakeawayMode = orderMode === 'takeaway';
      const isDeliveryMode = orderMode === 'delivery';
      const pax = isRoom ? 1 : (isTakeawayMode || isDeliveryMode ? 1 : getTableGuests(selectedTable));

      let targetDisplay = `${selectedTable?.name || `Table ${selectedTableId}`} (${pax} Pax)`;
      let stewardLabel = selectedTable?.steward || 'Ramesh';

      if (isRoom) {
        targetDisplay = selectedRoom?.guest ? `Room ${selectedRoomId} (${selectedRoom.guest})` : `Room ${selectedRoomId}`;
        stewardLabel = selectedRunner || 'Runner';
      } else if (isTakeawayMode) {
        targetDisplay = customerName ? `Takeaway #${takeawayToken || 'TK-104'} (${customerName})` : `Takeaway #${takeawayToken || 'TK-104'}`;
        stewardLabel = 'Takeaway Counter';
      } else if (isDeliveryMode) {
        targetDisplay = deliveryCustomerName ? `Delivery #${deliveryOrderId || 'DEL-104'} (${deliveryCustomerName})` : `Delivery #${deliveryOrderId || 'DEL-104'}`;
        stewardLabel = 'Delivery Dispatch';
      }

      try {
        deductionRes = deductStockForOrder({
          orderId: existingEntry.orderId,
          kotId: options.kotId || existingEntry.orderId,
          target: targetDisplay,
          pax,
          orderMode,
          triggerAction,
          orderItems: deltaItems,
          user: stewardLabel,
          allowOverride: true,
          overrideReason: `${triggerAction} for ${targetDisplay}`
        });

        if (deductionRes?.success) {
          tracker[sessionKey] = {
            orderId: existingEntry.orderId,
            deductedQuantities: nextDeductedQuantities,
            updatedAt: Date.now()
          };
          deductedOrderTrackerRef.current = tracker;
          saveDeductedTracker(tracker);
        }
      } catch (err) {
        console.warn(`Failed to auto-deduct stock during ${triggerAction}:`, err);
      }
    }

    if (options.clearTrackerAfter) {
      clearOrderDeductionTracker(sessionKey);
    }

    return deductionRes;
  }, [
    cartItems,
    orderMode,
    selectedTableId,
    selectedTable,
    selectedRoomId,
    selectedRoom,
    selectedRunner,
    takeawayToken,
    customerName,
    deliveryOrderId,
    deliveryCustomerName,
    getTableGuests,
    getCurrentOrderSessionKey,
    clearOrderDeductionTracker
  ]);

  // Delivery Action: Confirm & Send Order (F8)
  const handleConfirmDelivery = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('Delivery order is empty. Add dishes first.', 'error');
      return;
    }
    if (!deliveryCustomerName.trim() || !deliveryCustomerPhone.trim()) {
      notify?.('Customer Name and Phone Number are required.', 'error');
      return;
    }
    if (!deliveryAddress.trim() && deliveryType === 'home') {
      notify?.('Delivery Address is required for Home Delivery.', 'error');
      return;
    }

    const kotNo = `DEL-${Math.floor(1000 + Math.random() * 9000)}`;
    syncPosOrderDeduction('Delivery Confirm', { kotId: kotNo, clearTrackerAfter: true });
    if (fireKOTTicket) {
      fireKOTTicket({
        id: kotNo,
        skipStockDeduction: true,
        orderType: 'Home Delivery',
        destination: `${deliveryCustomerName} (${deliveryAddress.slice(0, 30)}...)`,
        steward: 'Rider Assigned (Deepak)',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now(),
        status: 'Pending',
        station: 'Main Hot Kitchen',
        items: cartItems.map(it => ({
          name: it.name,
          portion: it.portion,
          qty: it.qty,
          isVeg: it.isVeg ?? true,
          note: specialInstructions || '',
          done: false
        }))
      });
    }

    notify?.(`🛵 Delivery Order #${kotNo} confirmed & sent! Rider assigned for ${deliveryCustomerName}. Total: ₹${calculations.grandTotal}`, 'success');
    setCartItems([]);
  }, [cartItems, deliveryCustomerName, deliveryCustomerPhone, deliveryAddress, deliveryType, calculations.grandTotal, fireKOTTicket, specialInstructions, syncPosOrderDeduction, notify]);

  // Delivery Action: Hold Delivery Order (F7)
  const handleHoldDelivery = useCallback(() => {
    if (!cartItems || cartItems.length === 0) {
      if (heldOrders && heldOrders.length > 0) {
        setIsOrdersDrawerOpen(true);
        setActiveDrawerTab('HELD');
        setHighlightedOrderIndex(0);
        showToast('Viewing held orders queue (Alt+O).');
      } else {
        showToast('Order is empty. No active items to hold.', 'error');
      }
      return;
    }

    const holdTicket = {
      id: `HOLD-DEL-${Date.now().toString().slice(-4)}`,
      orderMode: 'delivery',
      table: `Delivery (${deliveryCustomerName || 'Customer'})`,
      target: `Delivery (${deliveryCustomerName || 'Customer'})`,
      targetId: deliveryCustomerPhone || 'Delivery',
      targetName: `Delivery - ${deliveryCustomerName}`,
      steward: 'Delivery Staff',
      items: [...cartItems],
      subtotal: calculations.itemsTotal,
      grandTotal: calculations.grandTotal,
      total: calculations.grandTotal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      meta: {
        name: deliveryCustomerName,
        phone: deliveryCustomerPhone,
        address: deliveryAddress,
        landmark: deliveryLandmark,
        type: deliveryType,
        timing: deliveryTiming,
        charge: deliveryCharge
      }
    };

    const updated = [holdTicket, ...heldOrders];
    setHeldOrders(updated);
    try {
      safeSetItem('moliaan_pos_held_orders', updated);
    } catch (e) {
      console.error(e);
    }
    setCartItems([]);
    showToast(`Delivery order for ${deliveryCustomerName} held safely! (Ticket ${holdTicket.id}).`, 'success');
  }, [cartItems, heldOrders, deliveryCustomerName, deliveryCustomerPhone, deliveryAddress, deliveryLandmark, deliveryType, deliveryTiming, deliveryCharge, calculations, showToast]);

  // Delivery Action: Clear Order
  const handleClearDelivery = useCallback(() => {
    setCartItems([]);
    notify?.('Delivery order cleared.', 'info');
  }, [notify]);

  // Takeaway Action: Confirm Takeaway Order (F8)
  const handleConfirmTakeaway = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('Takeaway order is empty. Add dishes first.', 'error');
      return;
    }

    const kotNo = `TKW-${Math.floor(1000 + Math.random() * 9000)}`;
    syncPosOrderDeduction('Takeaway Confirm', { kotId: kotNo, clearTrackerAfter: true });
    if (fireKOTTicket) {
      fireKOTTicket({
        id: kotNo,
        skipStockDeduction: true,
        orderType: 'Takeaway',
        destination: `Parcel #${kotNo.slice(-4)} (${customerName})`,
        steward: 'Cashier Manoj',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now(),
        status: 'Pending',
        station: 'Main Hot Kitchen',
        items: cartItems.map(it => ({
          name: it.name,
          portion: it.portion,
          qty: it.qty,
          isVeg: it.isVeg ?? true,
          note: specialInstructions !== 'e.g. less spicy, no onion, extra chutney...' ? specialInstructions : '',
          done: false
        }))
      });
    }

    notify?.(`✅ Takeaway Order #${kotNo} confirmed for ${customerName}! Total: ₹${calculations.grandTotal}`, 'success');
    setCartItems([]);
  }, [cartItems, customerName, calculations.grandTotal, fireKOTTicket, specialInstructions, syncPosOrderDeduction, notify]);

  // Takeaway Action: Hold Takeaway Order (F7)
  const handleHoldTakeaway = useCallback(() => {
    if (!cartItems || cartItems.length === 0) {
      if (heldOrders && heldOrders.length > 0) {
        setIsOrdersDrawerOpen(true);
        setActiveDrawerTab('HELD');
        setHighlightedOrderIndex(0);
        showToast('Viewing held orders queue (Alt+O).');
      } else {
        showToast('Order is empty. No active items to hold.', 'error');
      }
      return;
    }

    const holdTicket = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      orderMode: 'takeaway',
      table: `Takeaway (${customerName || 'Walk-in'})`,
      target: `Takeaway (${customerName || 'Walk-in'})`,
      targetId: customerPhone || 'Walk-in',
      targetName: `Takeaway - ${customerName}`,
      steward: 'Staff',
      items: [...cartItems],
      subtotal: calculations.itemsTotal,
      grandTotal: calculations.grandTotal,
      total: calculations.grandTotal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [holdTicket, ...heldOrders];
    setHeldOrders(updated);
    try {
      safeSetItem('moliaan_pos_held_orders', updated);
    } catch (e) {
      console.error(e);
    }
    setCartItems([]);
    showToast(`Takeaway order for ${customerName} held safely! (Ticket ${holdTicket.id}).`, 'success');
  }, [cartItems, heldOrders, customerName, customerPhone, calculations, showToast]);

  // Takeaway Action: Clear Takeaway Order
  const handleClearTakeaway = useCallback(() => {
    setCartItems([]);
    notify?.('Takeaway order cleared.', 'info');
  }, [notify]);

  const handleClearTable = useCallback(() => {
    setTables(prev => {
      const updated = prev.map(t => {
        if (t.id === selectedTableId) {
          return {
            ...t,
            status: 'Available',
            startedAt: null,
            notes: '',
            items: [],
            activeOrderId: null
          };
        }
        return t;
      });
      try {
        safeSetItem(POS_TABLES_STORAGE_KEY, updated);
      } catch (e) {}
      return updated;
    });
    clearOrderDeductionTracker(`dine-in::${selectedTableId}`);
    setCartItems([]);
    setTableNotes('');
    setGuestName('');
    setGuestPhone('');
    setTableWaiter('Unassigned');
    // Clear unsaved drafts & guest details map
    try {
      const drafts = JSON.parse(sessionStorage.getItem('moliaan_pos_unsaved_drafts') || '{}');
      delete drafts[selectedTableId];
      sessionStorage.setItem('moliaan_pos_unsaved_drafts', JSON.stringify(drafts));
    } catch {}
    try {
      const guestMap = JSON.parse(localStorage.getItem('moliaan_pos_guest_details') || '{}');
      delete guestMap[selectedTableId];
      localStorage.setItem('moliaan_pos_guest_details', JSON.stringify(guestMap));
    } catch (e) {}
    notify?.(`Table ${selectedTableId} cleared and marked Available!`, 'success');
  }, [selectedTableId, clearOrderDeductionTracker, notify]);

  const handleClearRoom = useCallback(() => {
    setRoomsList(prev => prev.map(r => r.id === selectedRoomId ? { ...r, items: [], runningBill: 0, instructions: '' } : r));
    try {
      const qrOrders = JSON.parse(localStorage.getItem(ROOM_ORDERS_STORAGE_KEY) || '{}');
      delete qrOrders[selectedRoomId];
      localStorage.setItem(ROOM_ORDERS_STORAGE_KEY, JSON.stringify(qrOrders));
    } catch (e) {}
    clearOrderDeductionTracker(`room-service::${selectedRoomId}`);
    setCartItems([]);
    setDiscountPercent(0);
    setDeliveryInstructions('');
    notify?.(`Room ${selectedRoomId} order cleared — ready for a fresh order!`, 'success');
  }, [selectedRoomId, clearOrderDeductionTracker, notify]);

  // Target Tables Available for Table Transfer (Task 2)
  const availableTargetTables = useMemo(() => {
    return tables
      .filter(t => t.status === 'Available' && t.id !== selectedTableId)
      .map(t => ({
        value: t.id,
        label: `${t.name || `Table ${t.id}`} (${t.capacity || '4 Seater'})`,
        sublabel: `Steward: ${t.steward || 'Staff'} • Clean & Ready`
      }));
  }, [tables, selectedTableId]);

  const handleOpenMoveTableModal = useCallback(() => {
    if (orderMode !== 'dine-in') {
      notify?.('Table transfer is only applicable for Dine-In orders.', 'warning');
      return;
    }
    const available = tables.filter(t => t.status === 'Available' && t.id !== selectedTableId);
    if (available.length === 0) {
      notify?.('No available tables found to transfer this order.', 'warning');
      return;
    }
    setTargetMoveTableId(available[0].id);
    setIsMoveTableModalOpen(true);
  }, [orderMode, tables, selectedTableId, notify]);

  const handleConfirmMoveTable = useCallback(() => {
    if (!targetMoveTableId) {
      notify?.('Please select an available destination table.', 'warning');
      return;
    }
    const sourceTable = tables.find(t => t.id === selectedTableId);
    const targetTable = tables.find(t => t.id === targetMoveTableId);
    if (!targetTable) {
      notify?.('Destination table not found.', 'error');
      return;
    }

    const itemsToMove = normalizeOrderItems(cartItems.length > 0 ? cartItems : (sourceTable?.items || []));
    const stewardToMove = sourceTable?.steward || 'Ramesh';
    const startedAtToMove = sourceTable?.startedAt || '18 Sep 2026 03:45 PM';
    const notesToMove = tableNotes || sourceTable?.notes || '';
    const activeOrderIdToMove = sourceTable?.activeOrderId || null;

    const updatedTables = tables.map(t => {
      if (t.id === selectedTableId) {
        return {
          ...t,
          status: 'Available',
          startedAt: null,
          items: [],
          notes: '',
          activeOrderId: null
        };
      }
      if (t.id === targetMoveTableId) {
        return {
          ...t,
          status: 'Occupied',
          startedAt: startedAtToMove,
          steward: stewardToMove,
          items: itemsToMove,
          notes: notesToMove,
          activeOrderId: activeOrderIdToMove
        };
      }
      return t;
    });

    setTables(updatedTables);
    try {
      safeSetItem(POS_TABLES_STORAGE_KEY, updatedTables);
    } catch (err) {
      console.error('Failed to sync tables to localStorage', err);
    }

    // Reassign any KOT tickets belonging to the moved items so KDS & POS stay synced
    const kotIdsToMove = Array.from(new Set(itemsToMove.map(i => i.kotId).filter(Boolean)));
    reassignTicketsForTableMove(kotIdsToMove, targetMoveTableId, targetTable.name || `Table ${targetMoveTableId}`);

    // Transfer deduction tracking state with the moved table
    const tracker = { ...(deductedOrderTrackerRef.current || loadDeductedTracker()) };
    if (tracker[`dine-in::${selectedTableId}`]) {
      tracker[`dine-in::${targetMoveTableId}`] = tracker[`dine-in::${selectedTableId}`];
      delete tracker[`dine-in::${selectedTableId}`];
      deductedOrderTrackerRef.current = tracker;
      saveDeductedTracker(tracker);
    }

    setSelectedTableId(targetMoveTableId);
    setCartItems(itemsToMove);
    setTableNotes(notesToMove);
    setIsMoveTableModalOpen(false);

    notify?.(`Running order transferred to ${targetTable.name || `Table ${targetMoveTableId}`}! Table ${selectedTableId} marked Available.`, 'success');
  }, [targetMoveTableId, selectedTableId, tables, cartItems, tableNotes, notify]);

  const handleAddToCart = useCallback((dish, explicitPortion = null) => {
    if (dish.inStock === false || dish.isAvailable === false) {
      notify?.(`"${dish.name}" is currently 86 (Out of Stock)!`, 'error');
      return;
    }
    const isHalf = explicitPortion === 'H' || selectedPortions[dish.code] === 'H';
    const portion = dish.hasPortions ? (isHalf ? 'Half' : 'Full') : 'Standard';
    const rate = dish.hasPortions ? (isHalf ? dish.halfRate : dish.rate) : dish.rate;

    setCartItems(prev => addOrMergeDraftItem(prev, {
      code: dish.code,
      name: dish.name,
      portion,
      rate,
      qty: 1,
      isVeg: dish.isVeg
    }));

    notify?.(`Added "${dish.name} (${portion})" to order`, 'success');
  }, [selectedPortions, notify]);

  const handleUpdateQty = useCallback((code, portion, delta, lineId = null) => {
    let feedbackMsg = null;
    let feedbackType = 'info';

    setCartItems(prev => {
      const normalized = normalizeOrderItems(prev);
      let idx = lineId ? normalized.findIndex(i => i.lineId === lineId) : -1;
      if (idx < 0) {
        idx = normalized.findIndex(i => isDraftItem(i) && i.code === code && i.portion === portion);
      }
      if (idx < 0) {
        for (let k = normalized.length - 1; k >= 0; k--) {
          if (normalized[k].code === code && normalized[k].portion === portion) {
            idx = k;
            break;
          }
        }
      }
      if (idx < 0) return normalized;

      const target = normalized[idx];
      if (!isDraftItem(target)) {
        if (delta > 0) {
          feedbackMsg = `Added ${delta}× ${target.name} to new KOT draft`;
          feedbackType = 'success';
          return addOrMergeDraftItem(normalized, { ...target, qty: delta });
        }
        feedbackMsg = `${target.name} is already ${target.status} (${target.kotId}). Cancel from Kitchen KOT if needed.`;
        feedbackType = 'warning';
        return normalized;
      }

      const newQty = target.qty + delta;
      if (newQty <= 0) {
        return normalized.filter((_, i) => i !== idx);
      }
      const next = [...normalized];
      next[idx] = { ...target, qty: newQty };
      return next;
    });

    if (feedbackMsg) {
      notify?.(feedbackMsg, feedbackType);
    }
  }, [notify]);

  const handleRemoveItem = useCallback((code, portion, lineId = null) => {
    let blockedMsg = null;
    setCartItems(prev => {
      const normalized = normalizeOrderItems(prev);
      let idx = lineId ? normalized.findIndex(i => i.lineId === lineId) : -1;
      if (idx < 0) {
        idx = normalized.findIndex(i => isDraftItem(i) && i.code === code && i.portion === portion);
      }
      if (idx < 0) {
        for (let k = normalized.length - 1; k >= 0; k--) {
          if (normalized[k].code === code && normalized[k].portion === portion) {
            idx = k;
            break;
          }
        }
      }
      if (idx < 0) return normalized;

      const target = normalized[idx];
      if (!isDraftItem(target)) {
        blockedMsg = `${target.name} is already ${target.status} (${target.kotId}) and cannot be deleted directly.`;
        return normalized;
      }
      return normalized.filter((_, i) => i !== idx);
    });
    if (blockedMsg) {
      notify?.(blockedMsg, 'warning');
    }
  }, [notify]);

  // Hold Order Handler (F3 / Alt+O) - Context-Aware Matrix
  const handleHoldOrder = useCallback(() => {
    if (!cartItems || cartItems.length === 0) {
      if (heldOrders && heldOrders.length > 0) {
        setIsOrdersDrawerOpen(true);
        setActiveDrawerTab('HELD');
        setHighlightedOrderIndex(0);
        showToast('Viewing held orders queue (Alt+O).');
      } else {
        showToast('Cart is empty. Nothing to hold.', 'error');
      }
      return;
    }

    // Takeaway Guard: Block without Token/Customer Name
    if (orderMode === 'takeaway' && !customerName?.trim() && !takeawayToken) {
      notify?.("Operational Guard: Takeaway order requires token number or customer name to hold.", 'error');
      return;
    }

    const isRoom = orderMode === 'room-service';
    const isTakeawayMode = orderMode === 'takeaway';
    const isDeliveryMode = orderMode === 'delivery';

    let tableIdentifier = `Table ${selectedTableId || 'T1'}`;
    if (isRoom) {
      tableIdentifier = `Room ${selectedRoomId || selectedRoom?.id || '101'}`;
    } else if (isTakeawayMode) {
      tableIdentifier = `Takeaway #${takeawayToken || 'TK-101'} (${customerName || 'Walk-in'})`;
    } else if (isDeliveryMode) {
      tableIdentifier = `Delivery #${deliveryOrderId || 'DEL-104'} (${deliveryCustomerName || 'Customer'})`;
    }

    const activeSteward = isRoom
      ? selectedRunner
      : isDeliveryMode
      ? 'Delivery Rider'
      : (selectedTable?.steward || 'Staff');

    const cartSubtotal = calculations.itemsTotal;
    const cartGrandTotal = calculations.grandTotal;

    const newHeldOrder = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      orderMode,
      table: tableIdentifier,
      target: tableIdentifier,
      targetId: isRoom ? (selectedRoomId || selectedRoom?.id) : selectedTableId,
      targetName: tableIdentifier,
      steward: activeSteward || 'Staff',
      items: [...cartItems],
      subtotal: cartSubtotal,
      grandTotal: cartGrandTotal,
      total: cartGrandTotal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedHeld = [newHeldOrder, ...heldOrders];
    setHeldOrders(updatedHeld);
    try {
      safeSetItem('moliaan_pos_held_orders', updatedHeld);
    } catch (e) {
      console.error(e);
    }

    // Clear current active cart
    setCartItems([]);
    notify?.(`✓ Order held in active queue (${tableIdentifier})`, 'success');
  }, [
    cartItems,
    heldOrders,
    orderMode,
    customerName,
    takeawayToken,
    selectedTableId,
    selectedTable,
    selectedRoomId,
    selectedRoom,
    selectedRunner,
    deliveryCustomerName,
    calculations.itemsTotal,
    calculations.grandTotal,
    showToast,
    notify
  ]);

  // Resume Held Order Handler
  const handleResumeOrder = useCallback((orderToResume) => {
    if (!orderToResume) return;

    setCartItems(orderToResume.items || []);

    if (orderToResume.table && String(orderToResume.table).startsWith('T')) {
      setOrderMode('dine-in');
      setSelectedTableId(orderToResume.table);
    } else if (orderToResume.targetId && String(orderToResume.targetId).startsWith('T')) {
      setOrderMode('dine-in');
      setSelectedTableId(orderToResume.targetId);
    } else if (orderToResume.orderMode === 'room-service' || String(orderToResume.table).startsWith('Room')) {
      setOrderMode('room-service');
      const roomNum = orderToResume.targetId || String(orderToResume.table).replace('Room ', '').trim();
      setSelectedRoomId(roomNum);
    } else if (orderToResume.orderMode === 'takeaway' || String(orderToResume.table).startsWith('Takeaway')) {
      setOrderMode('takeaway');
    } else if (orderToResume.orderMode === 'delivery' || String(orderToResume.table).startsWith('Delivery')) {
      setOrderMode('delivery');
    }

    // Remove from held orders
    const filtered = heldOrders.filter(o => o.id !== orderToResume.id);
    setHeldOrders(filtered);
    try {
      safeSetItem('moliaan_pos_held_orders', filtered);
    } catch (e) {
      console.error(e);
    }

    setIsOrdersDrawerOpen(false);
    showToast(`Resumed Order #${orderToResume.id} into active cart.`, 'success');
  }, [heldOrders, showToast]);

  // Discard Held Order Handler
  const handleDiscardHeldOrder = useCallback((orderId, e) => {
    e?.stopPropagation();
    const filtered = heldOrders.filter(o => o.id !== orderId);
    setHeldOrders(filtered);
    try {
      safeSetItem('moliaan_pos_held_orders', filtered);
    } catch (e) {
      console.error(e);
    }
    showToast(`Discarded held order #${orderId}`, 'info');
  }, [heldOrders, showToast]);

  // Resume / Switch to Running Order Handler
  const handleResumeRunningOrder = useCallback((order) => {
    if (!order) return;
    if (order.items && order.items.length > 0) {
      setCartItems(order.items);
    }
    if (order.type === 'Room Service' || (order.target && String(order.target).startsWith('Room'))) {
      setOrderMode('room-service');
      const roomId = order.roomId || String(order.target).replace('Room ', '').trim();
      setSelectedRoomId(roomId);
    } else if (order.type === 'Takeaway' || String(order.target).includes('Takeaway')) {
      setOrderMode('takeaway');
    } else if (order.type === 'Delivery' || String(order.target).includes('Delivery')) {
      setOrderMode('delivery');
    } else {
      setOrderMode('dine-in');
      const tableId = order.tableId || order.targetId || (order.target?.startsWith('Table ') ? order.target.replace('Table ', '').trim() : null);
      if (tableId) setSelectedTableId(tableId);
    }
    setIsOrdersDrawerOpen(false);
    showToast(`Loaded order ${order.id} (${order.target}) into active cart.`, 'info');
  }, [showToast]);

  // Auto-scroll active card in Orders Drawer into safe view
  useEffect(() => {
    if (isOrdersDrawerOpen) {
      const el = document.getElementById(`drawer-order-item-${highlightedOrderIndex}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isOrdersDrawerOpen, highlightedOrderIndex, activeDrawerTab]);

  // Atomic Table Commit preserving KOT-fired item rounds & keeping running table status as 'Occupied'
  const commitTableWithItemMerge = useCallback((targetTableId, localCart, notes, extraFields = {}) => {
    let freshTables = tables;
    try {
      const stored = localStorage.getItem(POS_TABLES_STORAGE_KEY);
      if (stored) freshTables = JSON.parse(stored);
    } catch (e) {
      console.warn('Failed to re-read moliaan_pos_tables', e);
    }

    const targetTable = freshTables.find(t => t.id === targetTableId) || {};
    const finalMergedItems = mergeTableItemsPreservingKots(targetTable.items || [], localCart || []);
    const nowTime = Date.now();
    const nextVer = (targetTable.version || 0) + 1;

    const updatedTables = freshTables.map(t => {
      if (t.id === targetTableId) {
        return {
          ...t,
          status: 'Occupied',
          startedAt: t.startedAt || new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
          steward: (tableWaiter && tableWaiter !== 'Unassigned') ? tableWaiter : (t.steward || 'Staff'),
          items: finalMergedItems,
          notes: notes || t.notes || '',
          updatedAt: nowTime,
          version: nextVer,
          ...extraFields
        };
      }
      return t;
    });

    try {
      safeSetItem(POS_TABLES_STORAGE_KEY, updatedTables);
      window.dispatchEvent(new CustomEvent('moliaan_pos_tables_updated', { detail: updatedTables }));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error('Error saving merged tables:', e);
    }

    // Clear unsaved draft for this table since changes are now safely committed
    try {
      const drafts = JSON.parse(sessionStorage.getItem('moliaan_pos_unsaved_drafts') || '{}');
      delete drafts[targetTableId];
      sessionStorage.setItem('moliaan_pos_unsaved_drafts', JSON.stringify(drafts));
    } catch (e) {}

    setTables(updatedTables);
    setCartItems(finalMergedItems);
    setRestoredDraftBadge(false);
    return finalMergedItems;
  }, [tables, tableWaiter]);

  // Upserts running Dine-In order into Live Orders Console & Running Drawer
  const upsertDineInLiveOrder = useCallback((tableId, committedItems, orderIdOverride = null, explicitStatus = null) => {
    if (!tableId || !Array.isArray(committedItems) || committedItems.length === 0) return null;
    const tbl = tables.find(t => t.id === tableId);
    const activeOrderId = orderIdOverride || tbl?.activeOrderId || `ORD-${tableId}-${Date.now().toString().slice(-4)}`;
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const nowDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const kotIds = Array.from(new Set(committedItems.map(i => i.kotId).filter(Boolean)));
    const itemsTotal = committedItems.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0);
    const serviceCharge = isServiceChargeEnabled ? Math.round(itemsTotal * 0.05) : 0;
    const taxes = Math.round((itemsTotal + serviceCharge) * 0.05);
    const grandTotal = itemsTotal + serviceCharge + taxes;
    const derivedStatus = explicitStatus || deriveOrderStatusFromItems(committedItems, 'New');

    setOrdersList(prev => {
      const idx = prev.findIndex(o => o.id === activeOrderId);
      const prevEntry = idx >= 0 ? prev[idx] : null;
      const entry = {
        ...(prevEntry || {}),
        id: activeOrderId,
        type: 'Dine-in',
        target: `Table ${tableId}`,
        tableId,
        customer: guestName?.trim() || prevEntry?.customer || `Table ${tableId} Guest`,
        phone: guestPhone?.trim() || prevEntry?.phone || '',
        status: derivedStatus,
        time: prevEntry?.time || `${nowDate} ${nowTime}`,
        expectedTime: prevEntry?.expectedTime || new Date(Date.now() + 20 * 60000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        steward: (tableWaiter && tableWaiter !== 'Unassigned') ? tableWaiter : (tbl?.steward || 'Ramesh'),
        kotId: kotIds[kotIds.length - 1] || prevEntry?.kotId || '',
        kotIds,
        itemsCount: committedItems.reduce((s, i) => s + (Number(i.qty) || 1), 0),
        notes: tableNotes || prevEntry?.notes || '',
        items: committedItems.map(i => ({ ...i, amount: (Number(i.qty) || 1) * Number(i.rate || 0) })),
        itemsTotal,
        serviceCharge,
        taxes,
        grandTotal,
        total: grandTotal
      };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });
    return activeOrderId;
  }, [tables, isServiceChargeEnabled, guestName, guestPhone, tableWaiter, tableNotes]);

  // Bottom Action: KOT (F4) - Delta KOT Dispatch (sends ONLY unsent Draft items to Kitchen; preserves Served items)
  const lastKotFireTsRef = useRef(0);
  const handleKOT = useCallback(() => {
    const nowTs = Date.now();
    if (nowTs - lastKotFireTsRef.current < 700) return;
    // Enforce Validation Matrix before dispatching to Kitchen
    if (!validateOrderDispatch('KOT')) return;

    const isRoom = orderMode === 'room-service';
    const isTakeawayMode = orderMode === 'takeaway';
    const isDeliveryMode = orderMode === 'delivery';

    const normalizedCart = normalizeOrderItems(cartItems);
    const itemsToDispatch = (isTakeawayMode || isDeliveryMode)
      ? normalizedCart
      : normalizedCart.filter(isDraftItem);

    if (itemsToDispatch.length === 0) {
      notify?.(
        isRoom
          ? `All items for Room ${selectedRoomId} are already sent to Kitchen. Add new dishes to fire another KOT.`
          : `All items on Table ${selectedTableId} are already sent to Kitchen. Add new dishes to fire another KOT.`,
        'info'
      );
      return;
    }

    lastKotFireTsRef.current = nowTs;
    const kotNo = `KOT-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const noteText = isRoom
      ? deliveryInstructions
      : (specialInstructions !== 'e.g. less spicy, no onion, extra chutney...' ? specialInstructions : '');

    // Stamp ONLY the newly dispatched Draft items with kotId / kotItemId / status: 'New'
    const dispatchIdSet = new Set(itemsToDispatch.map(i => i.lineId));
    const stampedItems = normalizedCart.map((it, idx) => {
      if (!dispatchIdSet.has(it.lineId)) return it;
      const kotItemId = `${kotNo}-item-${idx}`;
      return {
        ...it,
        kotId: kotNo,
        kotItemId,
        status: 'New',
        sentAt: nowTime
      };
    });
    const dispatchedWithIds = stampedItems.filter(it => dispatchIdSet.has(it.lineId));

    let destinationLabel = `Table ${selectedTable?.id || selectedTableId} (${selectedTable?.capacity || 'Floor'})`;
    let stewardLabel = (tableWaiter && tableWaiter !== 'Unassigned') ? tableWaiter : (selectedTable?.steward || 'Ramesh');

    if (isRoom) {
      destinationLabel = `Room ${selectedRoom?.id || selectedRoomId} (${selectedRoom?.type || 'Guest Room'})`;
      stewardLabel = selectedRunner || 'Runner';
    } else if (isTakeawayMode) {
      destinationLabel = `Takeaway Token #${takeawayToken || 'TK-101'}`;
      stewardLabel = 'Takeaway Counter';
    } else if (isDeliveryMode) {
      const channelLabel = deliveryChannel === 'ZOMATO' ? 'Zomato' : deliveryChannel === 'SWIGGY' ? 'Swiggy' : deliveryChannel === 'PHONE' ? 'Phone Call' : 'Home Delivery';
      const activeDelId = (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') && deliveryExternalOrderId?.trim()
        ? deliveryExternalOrderId.trim()
        : (deliveryOrderId || 'DEL-104');
      destinationLabel = `${channelLabel} #${activeDelId}${deliveryCustomerName ? ` - ${deliveryCustomerName}` : ''}`;
      stewardLabel = deliveryChannel === 'ZOMATO' ? 'Zomato Rider' : deliveryChannel === 'SWIGGY' ? 'Swiggy Rider' : (deliveryRider || 'Delivery Dispatch');
      saveDeliveryCustomerIfNew();
      recordDeliveryLiveOrder('New', kotNo);
    }

    const activeOrderNo = (!isRoom && !isTakeawayMode && !isDeliveryMode)
      ? (selectedTable?.activeOrderId || `ORD-${selectedTableId}-${Date.now().toString().slice(-4)}`)
      : `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

    const ticketPayload = {
      id: kotNo,
      skipStockDeduction: true,
      orderNo: activeOrderNo,
      orderType: isRoom ? 'Room Delivery' : (isTakeawayMode ? 'Takeaway' : (isDeliveryMode ? 'Delivery' : 'Dine-in')),
      table: isRoom ? `Room ${selectedRoomId}` : (isTakeawayMode ? 'Counter' : (/^T/i.test(String(selectedTableId || '1')) ? String(selectedTableId) : `T${selectedTableId || '1'}`)),
      destination: destinationLabel,
      steward: stewardLabel,
      timestamp: nowTime,
      orderTime: nowTime,
      createdAt: Date.now(),
      status: 'New',
      station: 'Main Hot Kitchen',
      guestCount: isRoom ? 1 : getTableGuests(selectedTable),
      guestName: isRoom ? (selectedRoom?.guest || '') : (guestName?.trim() || ''),
      guestPhone: isRoom ? '' : (guestPhone?.trim() || ''),
      specialNote: noteText,
      instructions: noteText,
      items: dispatchedWithIds.map(it => ({
        id: it.kotItemId,
        kotItemId: it.kotItemId,
        name: it.name,
        portion: it.portion || 'Full',
        qty: it.qty,
        isVeg: typeof it.isVeg === 'boolean' ? it.isVeg : !/\b(chicken|mutton|fish|prawn|prawns|egg|eggs|lamb|keema|meat|seafood|omelette|crab|non-veg|non veg)\b/i.test(it.name || ''),
        note: it.notes || noteText || '',
        status: 'New',
        done: false
      }))
    };

    if (fireKOTTicket) {
      fireKOTTicket(ticketPayload);
    } else {
      try {
        const rawTickets = localStorage.getItem(KOT_TICKETS_STORAGE_KEY);
        const existing = rawTickets ? JSON.parse(rawTickets) : [];
        if (!existing.some(t => t.id === kotNo)) {
          safeSetItem(KOT_TICKETS_STORAGE_KEY, [ticketPayload, ...existing]);
          window.dispatchEvent(new CustomEvent('moliaan_kot_created', { detail: ticketPayload }));
        }
      } catch (e) {
        console.warn('Failed to sync to moliaan_kitchen_kot_tickets', e);
      }
    }

    // Auto-deduct kitchen stock only for delta items (never double-deducted)
    const deductionRes = syncPosOrderDeduction('Send to Kitchen (F4)', { kotId: kotNo, items: stampedItems });
    const deductedCount = deductionRes?.deductedItems?.length || 0;
    const stockNote = deductedCount > 0 ? ` (${deductedCount} ingredients deducted from stock)` : '';
    const itemCount = dispatchedWithIds.reduce((s, i) => s + (Number(i.qty) || 1), 0);

    if (isRoom) {
      setCartItems(stampedItems);
      setRoomsList(prev => prev.map(r => (
        r.id === selectedRoomId
          ? {
              ...r,
              items: stampedItems,
              runningBill: stampedItems.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0),
              instructions: deliveryInstructions
            }
          : r
      )));
      try {
        const qrOrders = JSON.parse(localStorage.getItem(ROOM_ORDERS_STORAGE_KEY) || '{}');
        qrOrders[selectedRoomId] = {
          ...(qrOrders[selectedRoomId] || {}),
          orderId: qrOrders[selectedRoomId]?.orderId || activeOrderNo,
          roomId: selectedRoomId,
          guestName: selectedRoom?.guest || 'In-House Guest',
          items: stampedItems,
          instructions: deliveryInstructions,
          updatedAt: Date.now()
        };
        safeSetItem(ROOM_ORDERS_STORAGE_KEY, qrOrders);
      } catch {}
      notify?.(`🔥 ${kotNo} dispatched (${itemCount} item${itemCount > 1 ? 's' : ''}) for Room ${selectedRoomId}!${stockNote}`, 'success');
    } else if (isTakeawayMode) {
      notify?.(`🔥 ${kotNo} dispatched for Takeaway Token #${takeawayToken || 'TK-101'}!${stockNote}`, 'success');
    } else if (isDeliveryMode) {
      notify?.(`🔥 ${kotNo} dispatched for Home Delivery to ${deliveryCustomerName || 'Customer'}!${stockNote}`, 'success');
    } else {
      const committed = commitTableWithItemMerge(selectedTableId, stampedItems, tableNotes, { activeOrderId: activeOrderNo });
      upsertDineInLiveOrder(selectedTableId, committed, activeOrderNo);
      notify?.(`🔥 ${kotNo} sent (${itemCount} new item${itemCount > 1 ? 's' : ''}) for Table ${selectedTableId}!${stockNote}`, 'success');
    }
  }, [
    validateOrderDispatch,
    cartItems,
    fireKOTTicket,
    orderMode,
    selectedRoom,
    selectedRoomId,
    selectedRunner,
    deliveryInstructions,
    selectedTable,
    selectedTableId,
    specialInstructions,
    tableNotes,
    takeawayToken,
    deliveryChannel,
    deliveryExternalOrderId,
    deliveryOrderId,
    deliveryCustomerName,
    deliveryRider,
    saveDeliveryCustomerIfNew,
    recordDeliveryLiveOrder,
    commitTableWithItemMerge,
    upsertDineInLiveOrder,
    syncPosOrderDeduction,
    getTableGuests,
    notify,
    guestName,
    guestPhone,
    tableWaiter
  ]);

  // Bottom Action: Bill / Print (F5) - Context-Aware
  const handleBillPrint = useCallback(() => {
    if (!cartItems || cartItems.length === 0) {
      notify?.('No active order items to print bill. Add food items first.', 'error');
      return;
    }
    setShowBillPrintModal(true);
  }, [cartItems, notify]);

  // Bottom Action: Save Order (F6) - Context-Aware Save Matrix + Live BOM Deduction
  const handleSaveOrder = useCallback(() => {
    if (!cartItems || cartItems.length === 0) {
      notify?.('Cannot save empty order. Add items first.', 'error');
      return;
    }

    const deductionRes = syncPosOrderDeduction('Save Order (F6)');
    const deductedCount = deductionRes?.deductedItems?.length || 0;
    const stockNote = deductedCount > 0 ? ` (${deductedCount} ingredients deducted)` : '';

    if (orderMode === 'dine-in') {
      const committed = commitTableWithItemMerge(selectedTableId, cartItems, tableNotes);
      const activeId = upsertDineInLiveOrder(selectedTableId, committed);
      if (activeId && !selectedTable?.activeOrderId) {
        setTables(prev => {
          const next = prev.map(t => (t.id === selectedTableId ? { ...t, activeOrderId: activeId } : t));
          try { safeSetItem(POS_TABLES_STORAGE_KEY, next); } catch {}
          return next;
        });
      }
      notify?.(`✓ Order saved successfully to Table ${selectedTableId}!${stockNote}`, 'success');
    } else if (orderMode === 'room-service') {
      const normalizedRoomItems = normalizeOrderItems(cartItems);
      setRoomsList(prev => prev.map(r => {
        if (r.id === selectedRoomId) {
          return {
            ...r,
            items: normalizedRoomItems,
            runningBill: normalizedRoomItems.reduce((s, it) => s + (Number(it.rate) || 0) * (Number(it.qty) || 1), 0),
            instructions: deliveryInstructions
          };
        }
        return r;
      }));
      try {
        const qrOrders = JSON.parse(localStorage.getItem(ROOM_ORDERS_STORAGE_KEY) || '{}');
        qrOrders[selectedRoomId] = {
          ...(qrOrders[selectedRoomId] || {}),
          orderId: qrOrders[selectedRoomId]?.orderId || `RM-${selectedRoomId}`,
          roomId: selectedRoomId,
          guestName: selectedRoom?.guest || 'In-House Guest',
          items: normalizedRoomItems,
          instructions: deliveryInstructions,
          updatedAt: Date.now()
        };
        safeSetItem(ROOM_ORDERS_STORAGE_KEY, qrOrders);
      } catch {}
      notify?.(`✓ Order saved to Room ${selectedRoomId} folio queue!${stockNote}`, 'success');
    } else if (orderMode === 'takeaway') {
      const token = takeawayToken || `TK-${Math.floor(100 + Math.random() * 900)}`;
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const fullTimeStr = `${dateStr} ${timeStr}`;
      const newOrder = {
        id: token,
        type: 'Takeaway',
        target: `Token #${token}`,
        customer: customerName?.trim() || 'Walk-in Guest',
        phone: customerPhone?.trim() || '-',
        status: 'New',
        time: fullTimeStr,
        expectedTime: new Date(now.getTime() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        steward: 'Counter',
        kotId: `KOT-${Math.floor(1000 + Math.random() * 9000)}`,
        itemsCount: cartItems.reduce((s, it) => s + (it.qty || 1), 0),
        notes: specialInstructions || '',
        items: cartItems.map(it => ({ ...it, amount: (Number(it.rate) || 0) * (Number(it.qty) || 1) })),
        itemsTotal: calculations.subtotal,
        serviceCharge: 0,
        taxes: calculations.taxAmount,
        grandTotal: calculations.grandTotal,
        timeline: [
          { step: 'Token Generated', time: timeStr, desc: `Takeaway Token #${token} created`, done: true }
        ]
      };
      setOrdersList(prev => [newOrder, ...prev.filter(o => o.id !== token)]);
      setSelectedOrderId(token);
      setTakeawayToken(token);
      notify?.(`✓ Takeaway order saved! Token #${token} added to Orders.${stockNote}`, 'success');
    } else if (orderMode === 'delivery') {
      notify?.(`✓ Delivery Order #${deliveryOrderId || 'DEL-104'} queued for dispatch! Assigned Rider: Deepak (${deliveryDistanceKm} km).${stockNote}`, 'success');
    }
  }, [cartItems, orderMode, selectedTableId, tableNotes, selectedRoomId, deliveryInstructions, takeawayToken, deliveryOrderId, deliveryDistanceKm, commitTableWithItemMerge, syncPosOrderDeduction, notify]);

  // Toolbar Action Aliases
  const handleHoldBill = handleHoldOrder;
  const handleSendKOT = handleKOT;
  const handleSendToKitchen = handleKOT;
  const handlePrintPreBill = handleBillPrint;
  const handlePrintBill = handleBillPrint;
  const handleSaveRunningOrder = handleSaveOrder;

  // Helper to retrieve live outstanding folio balance for in-house rooms
  const getRoomFolioBalance = useCallback((roomNumber) => {
    try {
      const sourceRooms = (rooms && rooms.length > 0) ? rooms : JSON.parse(localStorage.getItem('moliaan_hotel_rooms') || '[]');
      const target = (sourceRooms || []).find(r => String(r.roomNumber || r.id) === String(roomNumber));
      if (target) {
        if (typeof target.folio === 'object' && target.folio !== null) {
          const bal = target.folio.outstandingBalance ?? target.folio.balance ?? target.balance;
          if (typeof bal === 'number') return bal;
        }
        if (typeof target.balance === 'number') {
          return target.balance;
        }
        if (typeof target.folio === 'number') {
          return target.folio;
        }
      }
    } catch (e) {
      console.warn('Error fetching room folio balance:', e);
    }
    const fallbackMap = {
      '102': 7500,
      '104': 12400,
      '112': 5800,
      '202': 9200,
    };
    return fallbackMap[String(roomNumber)] || 7500;
  }, [rooms]);

  // Occupied Rooms Options for Enhanced MoliaanSelect Folio Posting
  const occupiedRoomSelectOptions = useMemo(() => {
    const inHouseStatuses = ['occupied', 'staying', 'in-house', 'checked-in'];
    let liveOccupied = [];
    try {
      const sourceRooms = (rooms && rooms.length > 0) ? rooms : JSON.parse(localStorage.getItem('moliaan_hotel_rooms') || '[]');
      if (sourceRooms && sourceRooms.length > 0) {
        liveOccupied = sourceRooms
          .filter(r => {
            const st = String(r.status || '').toLowerCase();
            const guestName = r.guest || r.guestName;
            return inHouseStatuses.includes(st) && guestName && guestName.trim() !== '';
          })
          .map(r => {
            const rmNum = String(r.roomNumber || r.id);
            const guestName = r.guest || r.guestName;
            const bal = getRoomFolioBalance(rmNum);
            return {
              value: rmNum,
              label: `Room ${rmNum} — ${guestName} • ${r.type || 'Standard'} • Current Room Bill: ₹ ${bal.toLocaleString('en-IN')}`,
              guest: guestName,
              type: r.type || 'Standard',
              currentBalance: bal
            };
          });
      }
    } catch (e) {
      console.warn('Error reading occupied rooms for POS:', e);
    }

    // If liveOccupied rooms exist from Front Desk / localStorage, return ONLY those active staying rooms!
    if (liveOccupied.length > 0) {
      return liveOccupied;
    }

    // Fallback strictly to initial active occupied rooms (excluding vacant rooms)
    return INITIAL_ROOMS_DATA
      .filter(r => inHouseStatuses.includes(String(r.status || '').toLowerCase()) && r.guest)
      .map(r => ({
        value: String(r.id),
        label: `Room ${r.id} — ${r.guest} • ${r.type || 'Standard'} • Current Room Bill: ₹ ${(r.runningBill || 450).toLocaleString('en-IN')}`,
        guest: r.guest,
        type: r.type || 'Standard',
        currentBalance: r.runningBill || 450
      }));
  }, [rooms, getRoomFolioBalance]);

  // Selected Occupied Room's Balance for Live Projection
  const selectedOccupiedRoomBalance = useMemo(() => {
    if (!postToRoomTargetId) return 0;
    const sel = occupiedRoomSelectOptions.find(o => o.value === postToRoomTargetId);
    return sel?.currentBalance ?? (getRoomFolioBalance(postToRoomTargetId) || 0);
  }, [occupiedRoomSelectOptions, postToRoomTargetId, getRoomFolioBalance]);

  // Open Post to Room Bill Modal (F7 / Ctrl+M) - Strict Context-Aware Guard (Enabled in Dine-In & Room Service)
  const handleOpenPostToRoomModal = useCallback(() => {
    // 1. Prohibit External Orders (Takeaway & Delivery)
    if (orderMode === 'delivery' || orderMode === 'takeaway') {
      notify?.("Action Prohibited: External takeaway/delivery cannot be billed to hotel rooms.", 'error');
      return;
    }

    // 2. Room Service Vacancy Guard
    if (orderMode === 'room-service') {
      const activeRoom = roomsList.find(r => r.id === selectedRoomId) || selectedRoom;
      if (!activeRoom || activeRoom.status !== 'Occupied') {
        notify?.(`Restricted: Room ${selectedRoomId} is vacant or checked out. Cannot post bill to vacant rooms.`, 'error');
        return;
      }
    }

    // 3. Cart Check
    if (!cartItems || cartItems.length === 0) {
      notify?.('Cannot add empty order to Room Bill. Add food items first.', 'error');
      return;
    }

    // Pre-select target room if linked, or default to first occupied room
    const targetRoom = orderMode === 'room-service'
      ? selectedRoomId
      : (selectedTable?.assignedRoom || selectedTable?.roomNo || selectedTable?.roomNumber || selectedTable?.linkedGuestRoom);

    if (targetRoom && occupiedRoomSelectOptions.some(o => String(o.value) === String(targetRoom))) {
      setPostToRoomTargetId(String(targetRoom));
    } else if (occupiedRoomSelectOptions.length > 0) {
      setPostToRoomTargetId(String(occupiedRoomSelectOptions[0].value));
    } else {
      setPostToRoomTargetId('');
    }

    setIsPostToRoomModalOpen(true);
  }, [orderMode, selectedTable, selectedRoomId, selectedRoom, roomsList, cartItems, occupiedRoomSelectOptions, notify]);

  // Safe early aliases for room posting actions
  const handleOpenPostRoomModal = handleOpenPostToRoomModal;
  const handlePostToRoom = handleOpenPostToRoomModal;

  // Confirm and Charge to Room Bill
  const handleConfirmPostToRoomFolio = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('Cannot add empty order to Room Bill. Add items first.', 'error');
      setIsPostToRoomModalOpen(false);
      return;
    }

    if (!postToRoomTargetId) {
      notify?.('Please select an in-house guest room before confirming.', 'error');
      return;
    }

    const selectedOption = occupiedRoomSelectOptions.find(o => o.value === postToRoomTargetId);
    if (!selectedOption) {
      notify?.('Selected room is invalid or no longer occupied.', 'error');
      return;
    }

    const targetRoomNumber = selectedOption.value;
    const targetGuestName = selectedOption.guest || 'In-House Guest';
    const billNo = `POS-${Math.floor(1000 + Math.random() * 9000)}`;
    const grandTotal = calculations.grandTotal;
    const currentTable = selectedTableId || 'T2';
    const itemNamesSummary = cartItems.map(i => `${i.qty}x ${i.name}`).slice(0, 3).join(', ') + (cartItems.length > 3 ? '...' : '');
    const ledgerDesc = `Food Bill Transfer — Table ${currentTable} (${itemNamesSummary})`;

    // 1. Update localStorage ('moliaan_hotel_rooms') & rooms state
    try {
      const raw = localStorage.getItem('moliaan_hotel_rooms');
      let roomsData = raw ? JSON.parse(raw) : (rooms && rooms.length > 0 ? rooms : []);

      roomsData = roomsData.map(rm => {
        const rmNum = String(rm.roomNumber || rm.id);
        if (rmNum === targetRoomNumber) {
          const currentFolio = typeof rm.folio === 'object' && rm.folio !== null ? rm.folio : {
            total: (typeof rm.folio === 'number' ? rm.folio : 0),
            roomCharges: (typeof rm.folio === 'number' ? rm.folio : 0),
            foodAndBeverageTotal: 0,
            outstandingBalance: rm.balance || 0,
            balance: rm.balance || 0,
            ledger: []
          };

          const newFnbTotal = (currentFolio.foodAndBeverageTotal || 0) + grandTotal;
          const newOutstanding = (currentFolio.outstandingBalance || 0) + grandTotal;
          const newBalance = (rm.balance || 0) + grandTotal;

          const ledgerEntry = {
            id: `FNB-${Date.now()}`,
            type: 'F&B POS',
            desc: ledgerDesc,
            amount: grandTotal,
            stewardNote: stewardFolioNote,
            verified: isVerifiedBySignOff,
            timestamp: new Date().toISOString()
          };

          const existingLedger = Array.isArray(rm.ledger) ? rm.ledger : (Array.isArray(currentFolio.ledger) ? currentFolio.ledger : []);

          return {
            ...rm,
            balance: newBalance,
            folio: {
              ...currentFolio,
              foodAndBeverageTotal: newFnbTotal,
              outstandingBalance: newOutstanding,
              balance: newBalance,
              total: (currentFolio.total || 0) + grandTotal,
              ledger: [...existingLedger, ledgerEntry]
            },
            ledger: [...existingLedger, ledgerEntry]
          };
        }
        return rm;
      });

      safeSetItem('moliaan_hotel_rooms', roomsData);
      if (setRooms) {
        setRooms(roomsData);
      }
    } catch (err) {
      console.warn('Error updating moliaan_hotel_rooms for POS folio charge:', err);
    }

    // 2. Call postRoomCharge from useHotelContext()
    if (postRoomCharge) {
      postRoomCharge(
        targetRoomNumber,
        grandTotal,
        billNo,
        cartItems,
        targetGuestName
      );
    }

    // Deduct any undeducted ingredients before posting to room folio & clearing table
    syncPosOrderDeduction('Add to Room (F7)', { kotId: billNo, clearTrackerAfter: true });

    // 3. Mark Table as Available / Cleared & complete active live order
    const settledTableOrderId = selectedTable?.activeOrderId;
    setTables(prev => {
      const updated = prev.map(t => {
        if (t.id === currentTable) {
          return {
            ...t,
            status: 'Available',
            startedAt: null,
            items: [],
            notes: '',
            activeOrderId: null
          };
        }
        return t;
      });
      try {
        safeSetItem(POS_TABLES_STORAGE_KEY, updated);
      } catch (e) {}
      return updated;
    });
    if (settledTableOrderId) {
      setOrdersList(prev => prev.map(o => (o.id === settledTableOrderId ? { ...o, status: 'Completed' } : o)));
    }
    try {
      const drafts = JSON.parse(sessionStorage.getItem('moliaan_pos_unsaved_drafts') || '{}');
      delete drafts[currentTable];
      sessionStorage.setItem('moliaan_pos_unsaved_drafts', JSON.stringify(drafts));
    } catch {}
    if (orderMode === 'room-service') {
      try {
        const qrOrders = JSON.parse(localStorage.getItem(ROOM_ORDERS_STORAGE_KEY) || '{}');
        delete qrOrders[selectedRoomId];
        safeSetItem(ROOM_ORDERS_STORAGE_KEY, qrOrders);
      } catch {}
    }

    // Clear saved table order (if supported)
    if (typeof window.setTableOrders === 'function') {
      window.setTableOrders(prev => {
        const updated = { ...prev };
        delete updated[currentTable];
        return updated;
      });
    }

    // Also update room service running bill if in room-service mode
    setRoomsList(prev => prev.map(r => {
      if (r.id === targetRoomNumber) {
        return {
          ...r,
          runningBill: (r.runningBill || 0) + grandTotal,
          items: []
        };
      }
      return r;
    }));

    // 4. Reset active POS cart
    setCartItems([]);
    setIsPostToRoomModalOpen(false);

    // 5. Display success toast
    notify?.(`✓ ₹ ${grandTotal} successfully posted to Room ${targetRoomNumber} (${targetGuestName}). Bill will be settled at checkout.`, 'success');
  }, [cartItems, occupiedRoomSelectOptions, postToRoomTargetId, calculations.grandTotal, selectedTableId, rooms, setRooms, postRoomCharge, stewardFolioNote, isVerifiedBySignOff, syncPosOrderDeduction, notify]);

  // Selected Room Option for the Post to Room modal
  const selectedRoomOption = useMemo(() => {
    return occupiedRoomSelectOptions.find(o => String(o.value) === String(postToRoomTargetId)) || null;
  }, [occupiedRoomSelectOptions, postToRoomTargetId]);

  // Rule 1: FOCUS TRAP & AUTO-FOCUS - Focus selector immediately on modal open
  useEffect(() => {
    if (isPostToRoomModalOpen) {
      setIsRoomDropdownOpen(false);
      setHighlightedRoomIndex(0);
      const timer = setTimeout(() => {
        postRoomSelectTriggerRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isPostToRoomModalOpen]);

  // Dedicated Modal Keydown Controller for Post to Room
  const handlePostToRoomModalKeyDown = useCallback((e) => {
    // 1. ESC: Close dropdown if open, else close modal
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (isRoomDropdownOpen) {
        setIsRoomDropdownOpen(false);
        postRoomSelectTriggerRef.current?.focus();
      } else {
        setIsPostToRoomModalOpen(false);
      }
      return;
    }

    // 2. Dropdown open hone par Arrow Navigation & Selection
    if (isRoomDropdownOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedRoomIndex((prev) => {
          const next = prev < occupiedRoomSelectOptions.length - 1 ? prev + 1 : 0;
          setTimeout(() => {
            const el = document.getElementById(`room-opt-${next}`);
            el?.scrollIntoView({ block: 'nearest' });
          }, 0);
          return next;
        });
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedRoomIndex((prev) => {
          const next = prev > 0 ? prev - 1 : occupiedRoomSelectOptions.length - 1;
          setTimeout(() => {
            const el = document.getElementById(`room-opt-${next}`);
            el?.scrollIntoView({ block: 'nearest' });
          }, 0);
          return next;
        });
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        const chosen = occupiedRoomSelectOptions[highlightedRoomIndex];
        if (chosen) {
          setPostToRoomTargetId(chosen.value);
          setIsRoomDropdownOpen(false);
          postRoomSelectTriggerRef.current?.focus();
        }
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        setIsRoomDropdownOpen(false);
        postRoomCheckboxRef.current?.focus();
        return;
      }

      return;
    }

    // 3. When dropdown is closed and selector is focused:
    if (document.activeElement === postRoomSelectTriggerRef.current) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ' || (!postToRoomTargetId && e.key === 'Enter')) {
        e.preventDefault();
        e.stopPropagation();
        const currIdx = occupiedRoomSelectOptions.findIndex(o => String(o.value) === String(postToRoomTargetId));
        setHighlightedRoomIndex(currIdx >= 0 ? currIdx : 0);
        setIsRoomDropdownOpen(true);
        return;
      }
    }

    // 4. Tab Traversal (Cycle: Select -> Checkbox -> Cancel -> Confirm)
    if (e.key === 'Tab') {
      const active = document.activeElement;
      if (e.shiftKey) {
        // Reverse Tab
        if (active === postRoomSelectTriggerRef.current) {
          e.preventDefault();
          postRoomConfirmButtonRef.current?.focus();
        } else if (active === postRoomCheckboxRef.current) {
          e.preventDefault();
          postRoomSelectTriggerRef.current?.focus();
        } else if (active === postRoomCancelButtonRef.current) {
          e.preventDefault();
          postRoomCheckboxRef.current?.focus();
        } else if (active === postRoomConfirmButtonRef.current) {
          e.preventDefault();
          postRoomCancelButtonRef.current?.focus();
        }
      } else {
        // Forward Tab
        if (active === postRoomSelectTriggerRef.current) {
          e.preventDefault();
          postRoomCheckboxRef.current?.focus();
        } else if (active === postRoomCheckboxRef.current) {
          e.preventDefault();
          postRoomCancelButtonRef.current?.focus();
        } else if (active === postRoomCancelButtonRef.current) {
          e.preventDefault();
          postRoomConfirmButtonRef.current?.focus();
        } else if (active === postRoomConfirmButtonRef.current) {
          e.preventDefault();
          postRoomSelectTriggerRef.current?.focus();
        }
      }
      return;
    }

    // 5. When room is selected and Enter is pressed, confirm transfer
    if (e.key === 'Enter' && !isRoomDropdownOpen) {
      if (document.activeElement === postRoomCancelButtonRef.current) {
        e.preventDefault();
        setIsPostToRoomModalOpen(false);
        return;
      }

      if (postToRoomTargetId) {
        e.preventDefault();
        e.stopPropagation();
        handleConfirmPostToRoomFolio();
      } else {
        e.preventDefault();
        notify?.('Please select an in-house guest room before confirming.', 'warning');
        setIsRoomDropdownOpen(true);
      }
    }
  }, [
    isRoomDropdownOpen,
    highlightedRoomIndex,
    occupiedRoomSelectOptions,
    postToRoomTargetId,
    handleConfirmPostToRoomFolio,
    notify
  ]);

  // Bottom Action: Post to Room Folio (F7) - In Room Service Mode
  const handlePostToRoomFolio = useCallback(() => {
    handleOpenPostToRoomModal();
  }, [handleOpenPostToRoomModal]);

  // Bottom Action: Pay & Print (F8) - Smart Settlement Handler
  const handlePayAndPrint = useCallback(() => {
    if (!validateOrderDispatch('SETTLE')) return;

    if (orderMode === 'delivery') {
      const channelLabel = deliveryChannel === 'ZOMATO' ? 'Zomato' : deliveryChannel === 'SWIGGY' ? 'Swiggy' : deliveryChannel === 'PHONE' ? 'Phone Call' : 'Delivery';
      const activeDelId = (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') && deliveryExternalOrderId?.trim()
        ? deliveryExternalOrderId.trim()
        : (deliveryOrderId || 'DEL-104');
      saveDeliveryCustomerIfNew();
      if (deliveryPaymentStatus === 'ONLINE_PAID') {
        const invId = `INV-POS-${Date.now().toString().slice(-5)}`;
        const nowStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        syncPosOrderDeduction('Pay & Print (F8)', { kotId: invId, clearTrackerAfter: true });
        try {
          const existingInvoices = JSON.parse(localStorage.getItem('moliaan_sales_invoices') || '[]');
          const invoiceEntry = {
            id: invId,
            invoiceNo: invId,
            guestName: deliveryCustomerName?.trim() || `${channelLabel} Guest`,
            customerName: deliveryCustomerName?.trim() || `${channelLabel} Guest`,
            guestPhone: deliveryCustomerPhone?.trim() || '',
            source: `${channelLabel} #${activeDelId}`,
            sourceType: 'Restaurant POS',
            channel: channelLabel,
            baseAmount: Math.round(calculations.grandTotal / 1.05),
            gst: Math.round(calculations.grandTotal - (calculations.grandTotal / 1.05)),
            totalAmount: calculations.grandTotal,
            paymentMode: deliveryTxnRef || 'Online Prepaid',
            status: 'Paid',
            timestamp: nowStr,
            items: (cartItems || []).map(i => {
              const unitPrice = Number(i.rate ?? i.price ?? 0);
              return { name: i.name, qty: i.qty, price: unitPrice, amount: (Number(i.qty) || 1) * unitPrice };
            }),
            notes: `${channelLabel} Prepaid (${deliveryTxnRef || 'Online'})`
          };
          localStorage.setItem('moliaan_sales_invoices', JSON.stringify([invoiceEntry, ...existingInvoices]));
          window.dispatchEvent(new Event('storage'));
        } catch (e) {}
        recordDeliveryLiveOrder('Completed', invId);
        notify?.(`✓ ${channelLabel} Order #${activeDelId} settled via Online Prepaid (${deliveryTxnRef}). Closed successfully!`, 'success');
        setCartItems([]);
        return;
      } else {
        // Cash on delivery - prompt confirmation before closing
        setPaymentMode('Cash');
        setTenderCash(String(calculations.grandTotal || 0));
        setSettleError('');
        setShowSettleModal(true);
        return;
      }
    }

    setTenderCash(String(calculations.grandTotal || 0));
    setUpiRef('');
    setCardLast4('');
    setCardAuthCode('');
    setSettleError('');
    if (orderMode === 'room-service' && selectedRoomId) {
      setSettleRoomId(String(selectedRoomId));
    } else if (occupiedRoomSelectOptions.length > 0) {
      setSettleRoomId(String(occupiedRoomSelectOptions[0].value));
    } else {
      setSettleRoomId('');
    }
    setShowSettleModal(true);
  }, [validateOrderDispatch, orderMode, deliveryChannel, deliveryExternalOrderId, deliveryPaymentStatus, deliveryOrderId, deliveryTxnRef, syncPosOrderDeduction, saveDeliveryCustomerIfNew, notify, calculations.grandTotal, selectedRoomId, occupiedRoomSelectOptions]);

  // Toolbar Action Aliases (F7, F8)
  const handleOpenSettleDrawer = handlePayAndPrint;
  const handleSettleAndPrint = handlePayAndPrint;

  const printSettledThermalReceipt = useCallback((receiptData) => {
    try {
      const existingFrame = document.getElementById('moliaan-pos-print-frame');
      if (existingFrame) existingFrame.remove();
      const iframe = document.createElement('iframe');
      iframe.id = 'moliaan-pos-print-frame';
      iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:80mm;height:297mm;border:none;z-index:-9999;opacity:0.01;pointer-events:none;';
      document.body.appendChild(iframe);
      const doc = iframe.contentWindow.document;
      const itemsHtml = (receiptData.items || [])
        .map(it => `<div style="display:flex;justify-content:space-between;margin:2px 0;"><span>${it.qty}x ${it.name}</span><span>₹${it.amount}</span></div>`)
        .join('');
      const paymentMetaHtml = receiptData.paymentMode === 'Cash'
        ? `<div style="display:flex;justify-content:space-between;"><span>Cash Tendered:</span><span>₹${receiptData.cashTendered}</span></div>
           <div style="display:flex;justify-content:space-between;"><span>Change Returned:</span><span>₹${receiptData.changeDue}</span></div>`
        : receiptData.paymentMode === 'UPI' && receiptData.upiRef
        ? `<div style="display:flex;justify-content:space-between;"><span>UPI Ref / UTR:</span><span>${receiptData.upiRef}</span></div>`
        : receiptData.paymentMode === 'Card'
        ? `<div style="display:flex;justify-content:space-between;"><span>Card:</span><span>${receiptData.cardNetwork}${receiptData.cardLast4 ? ` •••• ${receiptData.cardLast4}` : ''}</span></div>`
        : receiptData.paymentMode === 'Room' && receiptData.roomNumber
        ? `<div style="display:flex;justify-content:space-between;"><span>Posted To:</span><span>Room ${receiptData.roomNumber}</span></div>`
        : '';

      doc.open();
      doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
        @page{size:80mm auto;margin:4mm;}
        *{box-sizing:border-box;margin:0;padding:0;font-family:monospace;}
        body{font-size:11px;line-height:1.4;color:#000;background:#fff;padding:6px;}
        .center{text-align:center;}
        .divider{border-top:1px dashed #333;margin:6px 0;}
        .bold{font-weight:bold;}
      </style></head><body>
        <div class="center">
          <div class="bold" style="font-size:13px;">MOLIAAN HOTEL & RESTAURANT</div>
          <div style="font-size:10px;">${receiptData.paymentMode === 'Room' ? 'ROOM FOLIO CHARGE SLIP' : 'TAX INVOICE · PAID'}</div>
          <div style="font-size:10px;">${receiptData.invoiceNo} · ${receiptData.timestamp}</div>
          <div style="font-size:10px;">${receiptData.source} · ${receiptData.guestName}</div>
        </div>
        <div class="divider"></div>
        ${itemsHtml}
        <div class="divider"></div>
        <div style="display:flex;justify-content:space-between;"><span>Items Total:</span><span>₹${receiptData.itemsTotal}</span></div>
        ${receiptData.discountAmount > 0 ? `<div style="display:flex;justify-content:space-between;"><span>Discount:</span><span>-₹${receiptData.discountAmount}</span></div>` : ''}
        ${receiptData.serviceChargeAmount > 0 ? `<div style="display:flex;justify-content:space-between;"><span>Service Charge:</span><span>₹${receiptData.serviceChargeAmount}</span></div>` : ''}
        <div style="display:flex;justify-content:space-between;"><span>GST (5%):</span><span>₹${receiptData.taxes}</span></div>
        <div class="divider"></div>
        <div class="bold" style="display:flex;justify-content:space-between;font-size:13px;"><span>GRAND TOTAL:</span><span>₹${receiptData.totalAmount}</span></div>
        <div style="display:flex;justify-content:space-between;margin-top:4px;"><span>Payment Mode:</span><span class="bold">${receiptData.paymentMode}</span></div>
        ${paymentMetaHtml}
        <div class="divider"></div>
        <div class="center" style="font-size:10px;">Thank you for dining with us!</div>
      </body></html>`);
      doc.close();
      setTimeout(() => {
        try {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        } catch (err) {}
        setTimeout(() => { try { iframe.remove(); } catch (e) {} }, 1500);
      }, 150);
    } catch (err) {
      console.warn('Thermal print skipped:', err);
    }
  }, []);

  const handleCompleteSettlement = useCallback(() => {
    setSettleError('');
    const activeMode = paymentMode || 'Cash';

    // Validate per payment mode
    if (activeMode === 'Cash') {
      const tendered = parseFloat(tenderCash);
      if (tenderCash !== '' && (Number.isNaN(tendered) || tendered < calculations.grandTotal)) {
        setSettleError(`Insufficient cash tendered. Minimum required is ₹ ${calculations.grandTotal}.`);
        return;
      }
    } else if (activeMode === 'Card') {
      if (cardLast4.trim() && !/^\d{4}$/.test(cardLast4.trim())) {
        setSettleError('Card last 4 digits must be exactly 4 numbers (e.g. 4821).');
        return;
      }
    } else if (activeMode === 'Room') {
      if (!settleRoomId) {
        setSettleError('Please select an occupied room to post this bill to.');
        return;
      }
      const roomOpt = occupiedRoomSelectOptions.find(o => String(o.value) === String(settleRoomId));
      if (!roomOpt) {
        setSettleError('Selected room is no longer occupied. Please choose another room.');
        return;
      }
    }

    const invId = `INV-POS-${Date.now().toString().slice(-5)}`;
    const nowStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const targetSource = orderMode === 'room-service' ? `Room ${selectedRoomId}` : (orderMode === 'delivery' ? `Delivery (${deliveryCustomerName || 'Deepak Rider'})` : `Table ${selectedTableId || 'T1'}`);
    const customer = orderMode === 'room-service' ? `Room ${selectedRoomId} Guest` : (orderMode === 'delivery' ? (deliveryCustomerName || 'Delivery Guest') : (guestName?.trim() ? guestName.trim() : `Table ${selectedTableId} Guest`));
    const tenderedFinal = activeMode === 'Cash' ? (parseFloat(tenderCash) || calculations.grandTotal) : calculations.grandTotal;
    const changeFinal = activeMode === 'Cash' ? Math.max(0, tenderedFinal - calculations.grandTotal) : 0;

    // Deduct any undeducted ingredients/spices via delta guard (never double-deducts if KOT or Save already deducted)
    const deductionRes = syncPosOrderDeduction('Pay & Print (F8)', { kotId: invId, clearTrackerAfter: true });
    const deductedCount = deductionRes?.deductedItems?.length || 0;
    const stockNote = deductedCount > 0 ? ` (${deductedCount} ingredients deducted from stock)` : '';

    // If Room mode is selected inside Pay & Print modal, post charge to the Room Folio
    if (activeMode === 'Room') {
      const selectedOption = occupiedRoomSelectOptions.find(o => String(o.value) === String(settleRoomId));
      const targetRoomNumber = selectedOption.value;
      const targetGuestName = selectedOption.guest || 'In-House Guest';
      const itemNamesSummary = cartItems.map(i => `${i.qty}x ${i.name}`).slice(0, 3).join(', ') + (cartItems.length > 3 ? '...' : '');
      const ledgerDesc = `Food Bill Transfer — ${targetSource} (${itemNamesSummary})`;

      try {
        const raw = localStorage.getItem('moliaan_hotel_rooms');
        let roomsData = raw ? JSON.parse(raw) : (rooms && rooms.length > 0 ? rooms : []);
        roomsData = roomsData.map(rm => {
          const rmNum = String(rm.roomNumber || rm.id);
          if (rmNum === String(targetRoomNumber)) {
            const currentFolio = typeof rm.folio === 'object' && rm.folio !== null ? rm.folio : {
              total: (typeof rm.folio === 'number' ? rm.folio : 0),
              roomCharges: (typeof rm.folio === 'number' ? rm.folio : 0),
              foodAndBeverageTotal: 0,
              outstandingBalance: rm.balance || 0,
              balance: rm.balance || 0,
              ledger: []
            };
            const ledgerEntry = {
              id: `FNB-${Date.now()}`,
              type: 'F&B POS',
              desc: ledgerDesc,
              amount: calculations.grandTotal,
              stewardNote: stewardFolioNote,
              verified: true,
              timestamp: new Date().toISOString()
            };
            const existingLedger = Array.isArray(rm.ledger) ? rm.ledger : (Array.isArray(currentFolio.ledger) ? currentFolio.ledger : []);
            const newBalance = (rm.balance || 0) + calculations.grandTotal;
            return {
              ...rm,
              balance: newBalance,
              folio: {
                ...currentFolio,
                foodAndBeverageTotal: (currentFolio.foodAndBeverageTotal || 0) + calculations.grandTotal,
                outstandingBalance: (currentFolio.outstandingBalance || 0) + calculations.grandTotal,
                balance: newBalance,
                total: (currentFolio.total || 0) + calculations.grandTotal,
                ledger: [...existingLedger, ledgerEntry]
              },
              ledger: [...existingLedger, ledgerEntry]
            };
          }
          return rm;
        });
        safeSetItem('moliaan_hotel_rooms', roomsData);
        if (setRooms) setRooms(roomsData);
      } catch (err) {
        console.warn('Error updating moliaan_hotel_rooms from Pay & Print Room tab:', err);
      }

      if (postRoomCharge) {
        postRoomCharge(targetRoomNumber, calculations.grandTotal, invId, cartItems, targetGuestName);
      }
      setRoomsList(prev => prev.map(r => (r.id === targetRoomNumber ? { ...r, runningBill: (r.runningBill || 0) + calculations.grandTotal, items: [] } : r)));
    }

    const paymentNote = activeMode === 'UPI' && upiRef.trim()
      ? `Settled via UPI (UTR: ${upiRef.trim()})`
      : activeMode === 'Card'
      ? `Settled via ${cardNetwork}${cardLast4.trim() ? ` •••• ${cardLast4.trim()}` : ''}${cardAuthCode.trim() ? ` (Auth: ${cardAuthCode.trim()})` : ''}`
      : activeMode === 'Room'
      ? `Posted to Room ${settleRoomId} Folio`
      : `Settled via Cash (Tendered: ₹${tenderedFinal}, Change: ₹${changeFinal})`;

    const invoiceItems = (cartItems || []).map(i => {
      const unitPrice = Number(i.rate ?? i.price ?? 0);
      return { name: i.name, qty: i.qty, price: unitPrice, amount: (Number(i.qty) || 1) * unitPrice };
    });

    const invoiceEntry = {
      id: invId,
      invoiceNo: invId,
      guestName: customer,
      customerName: customer,
      guestPhone: guestPhone?.trim() || '',
      source: targetSource,
      sourceType: 'Restaurant POS',
      baseAmount: Math.round(calculations.grandTotal / 1.05),
      gst: Math.round(calculations.grandTotal - (calculations.grandTotal / 1.05)),
      totalAmount: calculations.grandTotal,
      paymentMode: activeMode,
      paymentDetails: {
        cashTendered: activeMode === 'Cash' ? tenderedFinal : undefined,
        changeDue: activeMode === 'Cash' ? changeFinal : undefined,
        upiRef: activeMode === 'UPI' ? upiRef.trim() : undefined,
        cardNetwork: activeMode === 'Card' ? cardNetwork : undefined,
        cardLast4: activeMode === 'Card' ? cardLast4.trim() : undefined,
        cardAuthCode: activeMode === 'Card' ? cardAuthCode.trim() : undefined,
        cardTerminal: activeMode === 'Card' ? cardTerminal : undefined,
        roomNumber: activeMode === 'Room' ? settleRoomId : undefined
      },
      status: activeMode === 'Room' ? 'Posted to Room' : 'Paid',
      timestamp: nowStr,
      items: invoiceItems,
      notes: paymentNote
    };
    try {
      const existingInvoices = JSON.parse(localStorage.getItem('moliaan_sales_invoices') || '[]');
      localStorage.setItem('moliaan_sales_invoices', JSON.stringify([invoiceEntry, ...existingInvoices]));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn('Failed saving POS invoice', e);
    }

    if (printOnSettle) {
      printSettledThermalReceipt({
        invoiceNo: invId,
        timestamp: nowStr,
        source: targetSource,
        guestName: customer,
        items: invoiceItems,
        itemsTotal: calculations.itemsTotal,
        discountAmount: calculations.discountAmount || 0,
        serviceChargeAmount: calculations.serviceChargeAmount || 0,
        taxes: calculations.taxes || calculations.gstAmount || 0,
        totalAmount: calculations.grandTotal,
        paymentMode: activeMode,
        cashTendered: tenderedFinal,
        changeDue: changeFinal,
        upiRef: upiRef.trim(),
        cardNetwork,
        cardLast4: cardLast4.trim(),
        roomNumber: settleRoomId
      });
    }

    if (orderMode === 'room-service') {
      setRoomsList(prev => prev.map(r => {
        if (r.id === selectedRoomId) {
          return {
            ...r,
            items: []
          };
        }
        return r;
      }));
      try {
        const qrOrders = JSON.parse(localStorage.getItem(ROOM_ORDERS_STORAGE_KEY) || '{}');
        delete qrOrders[selectedRoomId];
        safeSetItem(ROOM_ORDERS_STORAGE_KEY, qrOrders);
      } catch {}
      notify?.(
        activeMode === 'Room'
          ? `✓ ₹${calculations.grandTotal} posted to Room ${settleRoomId} folio!${stockNote}`
          : `Direct payment of ₹${calculations.grandTotal} settled at Room ${selectedRoomId} door via ${activeMode}!${stockNote}`,
        'success'
      );
    } else if (orderMode === 'delivery') {
      const channelLabel = deliveryChannel === 'ZOMATO' ? 'Zomato' : deliveryChannel === 'SWIGGY' ? 'Swiggy' : deliveryChannel === 'PHONE' ? 'Phone Call' : 'Home Delivery';
      const activeDelId = (deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') && deliveryExternalOrderId?.trim()
        ? deliveryExternalOrderId.trim()
        : (deliveryOrderId || 'DEL-104');
      saveDeliveryCustomerIfNew();
      recordDeliveryLiveOrder('Completed', invId);
      notify?.(`✓ ${channelLabel} ${activeMode} of ₹${calculations.grandTotal} collected from ${deliveryRider || 'Rider'}. Order #${activeDelId} settled & closed!${stockNote}`, 'success');
    } else {
      const settledOrderId = selectedTable?.activeOrderId;
      setTables(prev => {
        const updated = prev.map(t => {
          if (t.id === selectedTableId) {
            return {
              ...t,
              status: 'Available',
              startedAt: null,
              items: [],
              notes: '',
              activeOrderId: null
            };
          }
          return t;
        });
        try {
          safeSetItem(POS_TABLES_STORAGE_KEY, updated);
        } catch (e) {}
        return updated;
      });
      if (settledOrderId) {
        setOrdersList(prev => prev.map(o => (o.id === settledOrderId ? { ...o, status: 'Completed' } : o)));
      }
      try {
        const drafts = JSON.parse(sessionStorage.getItem('moliaan_pos_unsaved_drafts') || '{}');
        delete drafts[selectedTableId];
        sessionStorage.setItem('moliaan_pos_unsaved_drafts', JSON.stringify(drafts));
      } catch {}
      notify?.(
        activeMode === 'Room'
          ? `✓ ₹${calculations.grandTotal} posted to Room ${settleRoomId} folio. Table ${selectedTableId} is now Available.${stockNote}`
          : `Payment of ₹${calculations.grandTotal} settled via ${activeMode}! Table ${selectedTableId} is now Available.${stockNote}`,
        'success'
      );
    }

    setShowSettleModal(false);
    setCartItems([]);
  }, [
    orderMode,
    selectedRoomId,
    selectedTableId,
    calculations,
    cartItems,
    paymentMode,
    tenderCash,
    upiRef,
    cardNetwork,
    cardLast4,
    cardAuthCode,
    cardTerminal,
    settleRoomId,
    occupiedRoomSelectOptions,
    printOnSettle,
    printSettledThermalReceipt,
    deliveryOrderId,
    deliveryCustomerName,
    deliveryChannel,
    deliveryExternalOrderId,
    deliveryRider,
    guestName,
    guestPhone,
    rooms,
    setRooms,
    postRoomCharge,
    stewardFolioNote,
    syncPosOrderDeduction,
    saveDeliveryCustomerIfNew,
    recordDeliveryLiveOrder,
    notify
  ]);

  // Top Action: New Order (F2)
  const handleNewOrder = useCallback(() => {
    setCartItems([]);
    setDiscountPercent(0);
    setTableNotes('');
    setDeliveryInstructions('');
    setSpecialInstructions('');
    setStewardFolioNote('');

    if (orderMode === 'room-service') {
      const firstOccupied = roomsList.find(r => r.status === 'Occupied');
      if (firstOccupied) {
        setSelectedRoomId(firstOccupied.id);
        notify?.(`New Room Service ticket ready for Room ${firstOccupied.id}!`, 'info');
      } else if (roomsList && roomsList.length > 0) {
        setSelectedRoomId(roomsList[0].id);
        notify?.(`New Room Service ticket ready for Room ${roomsList[0].id}!`, 'info');
      }
    } else if (orderMode === 'delivery') {
      setDeliveryCustomerName('');
      setDeliveryCustomerPhone('');
      setDeliveryAddress('');
      setDeliveryLandmark('');
      setDeliveryExternalOrderId('');
      notify?.('Ready for New Delivery Order!', 'info');
    } else if (orderMode === 'takeaway') {
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      notify?.('Ready for New Takeaway Order!', 'info');
    } else {
      const available = tables.find(t => t.status === 'Available');
      if (available) {
        setSelectedTableId(available.id);
        notify?.(`Ready for New Order on Table ${available.id}!`, 'success');
      } else if (tables && tables.length > 0) {
        setSelectedTableId(tables[0].id);
        notify?.(`Ready for New Order on Table ${tables[0].id}!`, 'success');
      } else {
        notify?.('Ready for New Order', 'success');
      }
    }

    setTimeout(() => {
      const input = document.getElementById('top-pos-search-input') || document.getElementById('food-search-input') || document.getElementById('pos-food-search');
      input?.focus();
    }, 50);
  }, [orderMode, roomsList, tables, notify]);

  // Enterprise Segmented Order Modes & Header Utility Bindings
  const handleCreateNewOrder = handleNewOrder;

  // Synchronize activeOrderMode with orderMode
  useEffect(() => {
    if (orderMode !== 'orders') {
      const mapped = orderMode.toUpperCase().replace('-', '_');
      if (activeOrderMode !== mapped) {
        setActiveOrderMode(mapped);
      }
    }
  }, [orderMode, activeOrderMode]);

  // Clamp focusedItemIndex when filteredCatalog changes (e.g. search filtering)
  useEffect(() => {
    if (filteredCatalog.length === 0 || focusedItemIndex >= filteredCatalog.length) {
      setFocusedItemIndex(0);
    }
  }, [filteredCatalog.length, focusedItemIndex]);

  // Close dropdown on outside click or Esc
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreOpen(false);
      }
      if (orderModeDropdownRef.current && !orderModeDropdownRef.current.contains(e.target)) {
        setIsOrderModeDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMoreOpen(false);
        setIsOrderModeDropdownOpen(false);
        setIsOrdersDrawerOpen(false);
        setIsKotModalOpen(false);
        setIsUploadModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Active Order entity context for bottom action toolbar
  const activeOrder = useMemo(() => {
    if (orderMode === 'room-service') {
      return {
        id: selectedRoomId,
        type: 'room',
        name: `Room ${selectedRoomId}`,
        guest: selectedRoom?.guest || 'Guest',
        items: cartItems,
        total: calculations.grandTotal
      };
    }
    return {
      id: selectedTableId,
      type: 'table',
      name: selectedTable?.name || `Table ${selectedTableId}`,
      steward: selectedTable?.steward || 'Ramesh',
      items: cartItems,
      total: calculations.grandTotal
    };
  }, [orderMode, selectedRoomId, selectedRoom, selectedTableId, selectedTable, cartItems, calculations.grandTotal]);

  // Dedicated Bottom Action Toolbar Global Function Keys Controller (F2 - F12, Alt+O, Alt+T, Alt+M)
  useEffect(() => {
    const handleToolbarKeys = (e) => {
      // Restaurant POS Service Mode Switchers: F9 (Dine-In), F10 (Room Service), F11 (Takeaway), F12 (Home Delivery)
      if (e.key === 'F9') {
        e.preventDefault();
        handleSwitchOrderMode('dine-in');
        return;
      }
      if (e.key === 'F10') {
        e.preventDefault();
        handleSwitchOrderMode('room-service');
        return;
      }
      if (e.key === 'F11') {
        e.preventDefault();
        handleSwitchOrderMode('takeaway');
        return;
      }
      if (e.key === 'F12') {
        e.preventDefault();
        handleSwitchOrderMode('delivery');
        return;
      }

      // Order Modes "More" Dropdown Toggle (Alt+M) & Scan Menu AI (Alt+Shift+M)
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        setIsOrderModeDropdownOpen(false);
        setIsUploadModalOpen(true);
        return;
      }
      if (e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        if (isPostToRoomModalOpen || isMoveTableModalOpen || showSettleModal || showBillPrintModal || showHeldOrdersModal || showOrdersListModal || showCustomerSearchModal) {
          return;
        }
        setIsOrdersDrawerOpen(false);
        if (!isOrderModeDropdownOpen) {
          const modeIds = ['DINE_IN', 'ROOM_SERVICE', 'TAKEAWAY', 'DELIVERY'];
          const idx = Math.max(0, modeIds.indexOf(activeOrderMode));
          setHighlightedModeIndex(idx);
          setIsOrderModeDropdownOpen(true);
          document.getElementById('pos-more-mode-trigger')?.focus?.({ preventScroll: true });
        } else {
          setIsOrderModeDropdownOpen(false);
        }
        return;
      }

      // Food Search Hotkey (F2) - Focuses Central Search in Header
      if (e.key === 'F2') {
        e.preventDefault();
        setIsOrderModeDropdownOpen(false);
        const searchEl = document.getElementById('top-pos-search-input') || document.getElementById('food-search-input') || document.getElementById('pos-food-search');
        searchEl?.focus();
        searchEl?.select?.();
        return;
      }

      // Billing Actions (F3 - F8)
      if (['F3', 'F4', 'F5', 'F6', 'F7', 'F8'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.altKey && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        setIsOrderModeDropdownOpen(false);
        setIsOrdersDrawerOpen(prev => !prev);
        setHighlightedOrderIndex(0);
        return;
      }
      // If any modal or drawer is open, prevent browser defaults (e.g. F5 reload, F3 search) but avoid re-triggering actions
      if (isPostToRoomModalOpen || isMoveTableModalOpen || showSettleModal || showBillPrintModal || showHeldOrdersModal || showOrdersListModal || showCustomerSearchModal || isOrdersDrawerOpen) {
        return;
      }

      if (e.altKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        setIsOrderModeDropdownOpen(false);
        handleOpenMoveTableModal();
        return;
      }

      // Guest Name Focus (Alt+G)
      if (e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        guestNameInputRef.current?.focus();
        return;
      }

      if (e.key === 'F3') {
        setIsOrderModeDropdownOpen(false);
        handleHoldOrder();
      }
      if (e.key === 'F4') {
        setIsOrderModeDropdownOpen(false);
        handleSendKOT();
      }
      if (e.key === 'F5') {
        setIsOrderModeDropdownOpen(false);
        handlePrintPreBill();
      }
      if (e.key === 'F6') {
        setIsOrderModeDropdownOpen(false);
        handleSaveRunningOrder();
      }
      if (e.key === 'F7') {
        setIsOrderModeDropdownOpen(false);
        if (orderMode === 'delivery' || orderMode === 'takeaway') {
          notify?.("Restricted Action: 'Add Bill to Room' is only valid for In-House Room Service or Dine-In guests with an active room reservation.", 'error');
        } else {
          handleOpenPostRoomModal();
        }
      }
      if (e.key === 'F8') {
        setIsOrderModeDropdownOpen(false);
        handleOpenSettleDrawer();
      }
    };
    window.addEventListener('keydown', handleToolbarKeys);
    return () => window.removeEventListener('keydown', handleToolbarKeys);
  }, [
    activeOrder,
    activeOrderMode,
    cartItems,
    orderMode,
    isPostToRoomModalOpen,
    isMoveTableModalOpen,
    handleOpenMoveTableModal,
    showSettleModal,
    showBillPrintModal,
    showHeldOrdersModal,
    showOrdersListModal,
    showCustomerSearchModal,
    isOrdersDrawerOpen,
    isOrderModeDropdownOpen,
    handleHoldOrder,
    handleSendKOT,
    handlePrintPreBill,
    handleSaveRunningOrder,
    handleOpenPostRoomModal,
    handleOpenSettleDrawer,
    handleSwitchOrderMode,
    notify,
    guestNameInputRef
  ]);

  // Auto-scroll active card into safe view
  useEffect(() => {
    if (activeZone === ZONE_TABLES) {
      const el = document.getElementById(`pos-table-${focusedTableIndex}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    } else if (activeZone === ZONE_MENU) {
      const el = document.getElementById(`pos-dish-${focusedItemIndex}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    } else if (activeZone === ZONE_CART && focusedCartIndex >= 0) {
      const el = document.getElementById(`pos-cart-${focusedCartIndex}`) || document.getElementById(`pos-cart-del-${focusedCartIndex}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [activeZone, focusedTableIndex, focusedItemIndex, focusedCartIndex]);

  /* =========================================================================
   * ROBUST 2D SPATIAL ARROW KEY ENGINE (FAIL-SAFE REGISTRY)
   * ========================================================================= */
  const focusElement = useCallback((target) => {
    if (!target) return false;
    target.focus();
    scrollElementIntoSafeView(target, 40);
    return true;
  }, []);

  const findAndFocus = useCallback((zone, row, col) => {
    // 1. Try exact match
    let el = document.querySelector(`[data-pos-zone="${zone}"][data-pos-row="${row}"][data-pos-col="${col}"]`);
    if (el) return focusElement(el);

    // 2. Try same zone and row, closest col
    const sameRow = Array.from(document.querySelectorAll(`[data-pos-zone="${zone}"][data-pos-row="${row}"]`));
    if (sameRow.length > 0) {
      el = sameRow[Math.min(col, sameRow.length - 1)];
      return focusElement(el);
    }

    // 3. Try any item in that zone
    const anyInZone = Array.from(document.querySelectorAll(`[data-pos-zone="${zone}"]`));
    if (anyInZone.length > 0) {
      return focusElement(anyInZone[0]);
    }

    return false;
  }, [focusElement]);

  useEffect(() => {
    const focusCardByZone = (zone, index) => {
      const attempt = () => {
        let target = null;
        if (zone === ZONE_TABLES) {
          target = document.getElementById(`pos-table-${index}`);
        } else if (zone === ZONE_MENU) {
          target = document.getElementById(`pos-dish-${index}`);
        } else if (zone === ZONE_CART && index >= 0) {
          target = document.getElementById(`pos-cart-${index}`) || document.getElementById(`pos-cart-del-${index}`);
        }
        target?.focus?.({ preventScroll: true });
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(attempt);
      } else {
        setTimeout(attempt, 0);
      }
    };

    const handleSpatialKeyDown = (e) => {
      // If Orders Drawer is open, delegate exclusively to its controller
      if (isOrdersDrawerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsOrdersDrawerOpen(false);
          return;
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          setActiveDrawerTab(prev => (prev === 'HELD' ? 'RUNNING' : 'HELD'));
          setHighlightedOrderIndex(0);
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setActiveDrawerTab('HELD');
          setHighlightedOrderIndex(0);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setActiveDrawerTab('RUNNING');
          setHighlightedOrderIndex(0);
          return;
        }
        const currentList = activeDrawerTab === 'HELD' ? heldOrders : ordersList;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (currentList.length > 0) {
            setHighlightedOrderIndex(prev => Math.min(prev + 1, currentList.length - 1));
          }
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (currentList.length > 0) {
            setHighlightedOrderIndex(prev => Math.max(prev - 1, 0));
          }
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          if (activeDrawerTab === 'HELD') {
            const orderToResume = heldOrders[highlightedOrderIndex];
            if (orderToResume) {
              handleResumeOrder(orderToResume);
            }
          } else {
            const runningOrder = ordersList[highlightedOrderIndex];
            if (runningOrder) {
              handleResumeRunningOrder(runningOrder);
            }
          }
          return;
        }
        return;
      }

      // Rule 1 & 2: If Post to Room Modal is open, delegate exclusively to its controller
      if (isPostToRoomModalOpen) {
        handlePostToRoomModalKeyDown(e);
        return;
      }

      if (isMoveTableModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsMoveTableModalOpen(false);
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          handleConfirmMoveTable();
        }
        return;
      }

      const isModalOpen = showSettleModal || showBillPrintModal || showHeldOrdersModal || showOrdersListModal || showCustomerSearchModal || isOrdersDrawerOpen;
      const activeEl = document.activeElement;
      const isInput = activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA';
      const isSearchInput = activeEl?.id === 'top-pos-search-input' || activeEl?.id === 'food-search-input' || activeEl?.id === 'pos-food-search';

      if (e.key === 'Escape') {
        if (isModalOpen) {
          e.preventDefault();
          setShowSettleModal(false);
          setShowBillPrintModal(false);
          setShowHeldOrdersModal(false);
          setShowOrdersListModal(false);
          setShowMoreActions(false);
          setShowCustomerSearchModal(false);
          setShowInspectorOptions(false);
          setIsOrdersDrawerOpen(false);
          setIsOrderModeDropdownOpen(false);
          return;
        }
        if (isOrderModeDropdownOpen) {
          e.preventDefault();
          setIsOrderModeDropdownOpen(false);
          const fallbackZone = isParcelOrDelivery ? ZONE_MENU : activeZone;
          const fallbackIdx = fallbackZone === ZONE_TABLES ? focusedTableIndex : fallbackZone === ZONE_CART ? focusedCartIndex : focusedItemIndex;
          focusCardByZone(fallbackZone, fallbackIdx);
          return;
        }
        if (orderMode === 'orders') {
          e.preventDefault();
          handleSwitchOrderMode('dine-in');
          return;
        }
        e.preventDefault();
        if (isInput) {
          activeEl.blur();
        }
        if (isSearchInput || searchQuery || orderSearchQuery || activeCategory !== 'All Items') {
          setSearchQuery('');
          setOrderSearchQuery('');
          setActiveCategory('All Items');
          try {
            sessionStorage.removeItem('moliaan_pos_search');
            window.dispatchEvent(new CustomEvent('moliaan:pos-search', { detail: '' }));
          } catch (err) {}
          setActiveZone(ZONE_MENU);
          setFocusedItemIndex(0);
          focusCardByZone(ZONE_MENU, 0);
          return;
        }
        if (activeZone === ZONE_MENU && !isParcelOrDelivery) {
          const tableItemsCount = orderMode === 'room-service' ? filteredRooms.length : filteredTables.length;
          const safeTableIdx = tableItemsCount > 0 ? Math.min(Math.max(0, focusedTableIndex), tableItemsCount - 1) : 0;
          setActiveZone(ZONE_TABLES);
          setFocusedTableIndex(safeTableIdx);
          focusCardByZone(ZONE_TABLES, safeTableIdx);
          return;
        }
        if (activeZone === ZONE_CART) {
          const safeMenuIdx = filteredCatalog.length > 0 ? Math.min(Math.max(0, focusedItemIndex), filteredCatalog.length - 1) : 0;
          setActiveZone(ZONE_MENU);
          setFocusedItemIndex(safeMenuIdx);
          focusCardByZone(ZONE_MENU, safeMenuIdx);
          return;
        }
        return;
      }

      if (showSettleModal && e.key === 'Enter') {
        if (activeEl?.dataset?.settleCancel === 'true') return;
        e.preventDefault();
        handleCompleteSettlement();
        return;
      }

      if (isModalOpen) return;

      if (isOrderModeDropdownOpen) {
        const modeKeys = ['dine-in', 'room-service', 'takeaway', 'delivery'];
        const modeIds = ['DINE_IN', 'ROOM_SERVICE', 'TAKEAWAY', 'DELIVERY'];
        if (e.key === 'ArrowDown' || e.key === 'Tab') {
          e.preventDefault();
          setHighlightedModeIndex(prev => (prev + 1) % modeKeys.length);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedModeIndex(prev => (prev - 1 + modeKeys.length) % modeKeys.length);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const safeIdx = Math.max(0, Math.min(highlightedModeIndex, modeKeys.length - 1));
          const targetModeKey = modeKeys[safeIdx];
          setActiveOrderMode(modeIds[safeIdx]);
          handleSwitchOrderMode(targetModeKey);
          const nextZone = (targetModeKey === 'takeaway' || targetModeKey === 'delivery') ? ZONE_MENU : activeZone;
          const nextIdx = nextZone === ZONE_TABLES ? focusedTableIndex : nextZone === ZONE_CART ? focusedCartIndex : focusedItemIndex;
          focusCardByZone(nextZone, nextIdx);
          return;
        }
        return;
      }

      // Function Keys owned here (F2/F9-F12/Alt+T/Alt+O handled by handleToolbarKeys)
      if (e.key === 'F1') {
        e.preventDefault();
        if (orderMode === 'orders') {
          document.getElementById('orders-search-input')?.focus();
        } else if (orderMode === 'delivery') {
          setShowCustomerSearchModal(true);
        }
        return;
      }
      if (e.ctrlKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        handleOpenPostToRoomModal();
        return;
      }

      // =========================================================================
      // 100% MOUSE-FREE 2D SPATIAL ENGINE (Tables <-> Menu <-> Cart)
      // =========================================================================

      // If user is currently typing in an input/textarea
      if (isInput) {
        if (isSearchInput && (e.key === 'ArrowDown' || e.key === 'Enter')) {
          e.preventDefault();
          activeEl.blur();
          setActiveZone(ZONE_MENU);
          setFocusedItemIndex(0);
          focusCardByZone(ZONE_MENU, 0);
        }
        return;
      }

      // Slash '/' focuses the top POS dish/category search bar immediately
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const searchEl = document.getElementById('top-pos-search-input') || document.getElementById('food-search-input') || document.getElementById('pos-food-search');
        if (searchEl) {
          searchEl.focus();
          searchEl.select?.();
        }
        return;
      }

      // 1. Tab / Shift+Tab (Zone Cycling with real DOM focus)
      if (e.key === 'Tab') {
        e.preventDefault();
        const safeMenuIdx = filteredCatalog.length > 0 ? Math.min(Math.max(0, focusedItemIndex), filteredCatalog.length - 1) : 0;
        const tableItemsCount = orderMode === 'room-service' ? filteredRooms.length : filteredTables.length;
        const safeTableIdx = tableItemsCount > 0 ? Math.min(Math.max(0, focusedTableIndex), tableItemsCount - 1) : 0;
        const nextCartIdx = cartItems.length > 0 ? (focusedCartIndex >= 0 ? Math.min(focusedCartIndex, cartItems.length - 1) : 0) : -1;

        if (isParcelOrDelivery) {
          if (activeZone === ZONE_MENU) {
            setActiveZone(ZONE_CART);
            setFocusedCartIndex(nextCartIdx);
            if (nextCartIdx >= 0) focusCardByZone(ZONE_CART, nextCartIdx);
          } else {
            setActiveZone(ZONE_MENU);
            setFocusedItemIndex(safeMenuIdx);
            focusCardByZone(ZONE_MENU, safeMenuIdx);
          }
          return;
        }

        if (e.shiftKey) {
          // Reverse: CART -> MENU -> TABLES -> CART
          if (activeZone === ZONE_CART) {
            setActiveZone(ZONE_MENU);
            setFocusedItemIndex(safeMenuIdx);
            focusCardByZone(ZONE_MENU, safeMenuIdx);
          } else if (activeZone === ZONE_MENU) {
            setActiveZone(ZONE_TABLES);
            setFocusedTableIndex(safeTableIdx);
            focusCardByZone(ZONE_TABLES, safeTableIdx);
          } else {
            setActiveZone(ZONE_CART);
            setFocusedCartIndex(nextCartIdx);
            if (nextCartIdx >= 0) focusCardByZone(ZONE_CART, nextCartIdx);
          }
        } else {
          // Forward: TABLES -> MENU -> CART -> TABLES
          if (activeZone === ZONE_TABLES) {
            setActiveZone(ZONE_MENU);
            setFocusedItemIndex(safeMenuIdx);
            focusCardByZone(ZONE_MENU, safeMenuIdx);
          } else if (activeZone === ZONE_MENU) {
            setActiveZone(ZONE_CART);
            setFocusedCartIndex(nextCartIdx);
            if (nextCartIdx >= 0) focusCardByZone(ZONE_CART, nextCartIdx);
          } else {
            setActiveZone(ZONE_TABLES);
            setFocusedTableIndex(safeTableIdx);
            focusCardByZone(ZONE_TABLES, safeTableIdx);
          }
        }
        return;
      }

      // 2. Enter / Space: Select Table or Add Dish (let standalone buttons activate normally)
      if (e.key === 'Enter' || e.key === ' ') {
        const isStandaloneButton = (activeEl?.tagName === 'BUTTON' || activeEl?.tagName === 'SELECT' || activeEl?.tagName === 'A') &&
          !activeEl?.closest?.('[data-pos-zone="menu"], [data-pos-zone="tables"], [data-pos-zone="cart"]');
        if (isStandaloneButton) {
          return;
        }

        if (activeZone === ZONE_TABLES && !isParcelOrDelivery) {
          e.preventDefault();
          if (orderMode === 'room-service') {
            const room = filteredRooms[focusedTableIndex];
            if (room) {
              if (room.status === 'Vacant') {
                notify?.('Room is vacant. Only occupied rooms can receive room service.', 'error');
              } else {
                handleSelectRoom(room);
                if (e.key === 'Enter' && filteredCatalog.length > 0) {
                  setActiveZone(ZONE_MENU);
                  setFocusedItemIndex(0);
                  focusCardByZone(ZONE_MENU, 0);
                }
              }
            }
          } else {
            const table = filteredTables[focusedTableIndex];
            if (table) {
              handleSelectTable(table);
              const statusLabel = table.status === 'Occupied' ? 'Running' : table.status;
              notify?.(`Selected Table ${table.id} (${statusLabel})`, 'info');
              if (e.key === 'Enter') {
                // Focus Guest Name input first so the cashier can enter customer details
                requestAnimationFrame(() => {
                  const guestInput = document.getElementById('pos-guest-name-input');
                  if (guestInput) {
                    guestInput.focus({ preventScroll: true });
                  } else if (filteredCatalog.length > 0) {
                    setActiveZone(ZONE_MENU);
                    setFocusedItemIndex(0);
                    focusCardByZone(ZONE_MENU, 0);
                  }
                });
              }
            }
          }
          return;
        }

        if (activeZone === ZONE_MENU) {
          e.preventDefault();
          const dish = filteredCatalog[focusedItemIndex];
          if (dish) {
            const portionKey = dish.hasPortions ? (selectedPortions[dish.code] === 'H' ? 'H' : 'F') : null;
            handleAddToCart(dish, portionKey);
          }
          return;
        }
      }

      // 3. Portion Switching Keys in Menu (H = Half, F = Full)
      if (activeZone === ZONE_MENU) {
        const dish = filteredCatalog[focusedItemIndex];
        if (dish && dish.hasPortions) {
          if (e.key === 'h' || e.key === 'H') {
            e.preventDefault();
            setSelectedPortions(prev => ({ ...prev, [dish.code]: 'H' }));
            notify?.(`${dish.name}: Half portion selected (Press Enter to add)`, 'info');
            return;
          }
          if (e.key === 'f' || e.key === 'F') {
            e.preventDefault();
            setSelectedPortions(prev => ({ ...prev, [dish.code]: 'F' }));
            notify?.(`${dish.name}: Full portion selected (Press Enter to add)`, 'info');
            return;
          }
        }
      }

      // 4. Global + / - Cart Quantity Adjustments (active cart item or last cart item) & Cart Delete
      if (orderMode !== 'orders' && cartItems.length > 0) {
        const targetCartIdx = activeZone === ZONE_CART && focusedCartIndex >= 0
          ? Math.min(focusedCartIndex, cartItems.length - 1)
          : cartItems.length - 1;
        const targetItem = cartItems[targetCartIdx];
        if (targetItem) {
          if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
            e.preventDefault();
            handleUpdateQty(targetItem.code, targetItem.portion, 1);
            return;
          }
          if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
            e.preventDefault();
            handleUpdateQty(targetItem.code, targetItem.portion, -1);
            return;
          }
          if (activeZone === ZONE_CART && (e.key === 'Delete' || e.key === 'Backspace' || e.key === 'd' || e.key === 'D')) {
            e.preventDefault();
            const nextIdx = Math.max(0, Math.min(targetCartIdx, cartItems.length - 2));
            handleRemoveItem(targetItem.code, targetItem.portion);
            setFocusedCartIndex(cartItems.length > 1 ? nextIdx : -1);
            if (cartItems.length > 1) {
              focusCardByZone(ZONE_CART, nextIdx);
            } else {
              setActiveZone(ZONE_MENU);
              focusCardByZone(ZONE_MENU, focusedItemIndex);
            }
            return;
          }
        }
      }

      // 5. 2D Spatial Arrow Traversal Across Zones
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();

        // If in orders console, keep orders-table / inspector navigation
        if (orderMode === 'orders') {
          const currentZone = activeEl?.getAttribute('data-pos-zone');
          const currentRow = parseInt(activeEl?.getAttribute('data-pos-row') || '0', 10);
          if (currentZone === 'orders-table') {
            const maxOrderRow = Math.max(0, paginatedOrders.length - 1);
            if (e.key === 'ArrowUp') {
              if (currentRow > 0) {
                const prevOrder = paginatedOrders[currentRow - 1];
                if (prevOrder) {
                  setSelectedOrderId(prevOrder.id);
                  findAndFocus('orders-table', currentRow - 1, 0);
                }
              }
            } else if (e.key === 'ArrowDown') {
              if (currentRow < maxOrderRow) {
                const nextOrder = paginatedOrders[currentRow + 1];
                if (nextOrder) {
                  setSelectedOrderId(nextOrder.id);
                  findAndFocus('orders-table', currentRow + 1, 0);
                }
              }
            } else if (e.key === 'ArrowRight') {
              findAndFocus('inspector-action', 0, 1);
            }
          }
          return;
        }

        const tableItemsCount = orderMode === 'room-service' ? filteredRooms.length : filteredTables.length;
        const menuItemsCount = filteredCatalog.length;
        const menuCols = 5;

        // ---------- ZONE_TABLES ----------
        if (activeZone === ZONE_TABLES && !isParcelOrDelivery) {
          const col = focusedTableIndex % 3;

          if (e.key === 'ArrowRight') {
            if (col < 2 && focusedTableIndex + 1 < tableItemsCount) {
              const nextIdx = focusedTableIndex + 1;
              setFocusedTableIndex(nextIdx);
              focusCardByZone(ZONE_TABLES, nextIdx);
            } else if (menuItemsCount > 0) {
              const nextIdx = Math.min(Math.max(0, focusedItemIndex), menuItemsCount - 1);
              setActiveZone(ZONE_MENU);
              setFocusedItemIndex(nextIdx);
              focusCardByZone(ZONE_MENU, nextIdx);
            }
          } else if (e.key === 'ArrowLeft') {
            if (col > 0) {
              const nextIdx = focusedTableIndex - 1;
              setFocusedTableIndex(nextIdx);
              focusCardByZone(ZONE_TABLES, nextIdx);
            }
          } else if (e.key === 'ArrowDown') {
            if (focusedTableIndex + 3 < tableItemsCount) {
              const nextIdx = focusedTableIndex + 3;
              setFocusedTableIndex(nextIdx);
              focusCardByZone(ZONE_TABLES, nextIdx);
            } else if (focusedTableIndex < tableItemsCount - 1) {
              const nextIdx = tableItemsCount - 1;
              setFocusedTableIndex(nextIdx);
              focusCardByZone(ZONE_TABLES, nextIdx);
            }
          } else if (e.key === 'ArrowUp') {
            if (focusedTableIndex - 3 >= 0) {
              const nextIdx = focusedTableIndex - 3;
              setFocusedTableIndex(nextIdx);
              focusCardByZone(ZONE_TABLES, nextIdx);
            }
          }
          return;
        }

        // ---------- ZONE_MENU ----------
        if (activeZone === ZONE_MENU || (activeZone === ZONE_TABLES && isParcelOrDelivery)) {
          if (menuItemsCount === 0) return;
          const safeCurrent = Math.min(Math.max(0, focusedItemIndex), menuItemsCount - 1);
          const col = safeCurrent % menuCols;

          if (e.key === 'ArrowLeft') {
            if (col > 0) {
              const nextIdx = safeCurrent - 1;
              setFocusedItemIndex(nextIdx);
              focusCardByZone(ZONE_MENU, nextIdx);
            } else if (!isParcelOrDelivery && tableItemsCount > 0) {
              const nextTableIdx = Math.min(Math.max(0, focusedTableIndex), tableItemsCount - 1);
              setActiveZone(ZONE_TABLES);
              setFocusedTableIndex(nextTableIdx);
              focusCardByZone(ZONE_TABLES, nextTableIdx);
            }
          } else if (e.key === 'ArrowRight') {
            if (col < menuCols - 1 && safeCurrent + 1 < menuItemsCount) {
              const nextIdx = safeCurrent + 1;
              setFocusedItemIndex(nextIdx);
              focusCardByZone(ZONE_MENU, nextIdx);
            } else {
              const nextCartIdx = cartItems.length > 0 ? (focusedCartIndex >= 0 ? Math.min(focusedCartIndex, cartItems.length - 1) : 0) : -1;
              setActiveZone(ZONE_CART);
              setFocusedCartIndex(nextCartIdx);
              if (nextCartIdx >= 0) focusCardByZone(ZONE_CART, nextCartIdx);
            }
          } else if (e.key === 'ArrowDown') {
            if (safeCurrent + menuCols < menuItemsCount) {
              const nextIdx = safeCurrent + menuCols;
              setFocusedItemIndex(nextIdx);
              focusCardByZone(ZONE_MENU, nextIdx);
            } else if (safeCurrent < menuItemsCount - 1) {
              const nextIdx = menuItemsCount - 1;
              setFocusedItemIndex(nextIdx);
              focusCardByZone(ZONE_MENU, nextIdx);
            }
          } else if (e.key === 'ArrowUp') {
            if (safeCurrent - menuCols >= 0) {
              const nextIdx = safeCurrent - menuCols;
              setFocusedItemIndex(nextIdx);
              focusCardByZone(ZONE_MENU, nextIdx);
            }
          }
          return;
        }

        // ---------- ZONE_CART ----------
        if (activeZone === ZONE_CART) {
          if (e.key === 'ArrowLeft') {
            if (menuItemsCount > 0) {
              const nextMenuIdx = Math.min(Math.max(0, focusedItemIndex), menuItemsCount - 1);
              setActiveZone(ZONE_MENU);
              setFocusedItemIndex(nextMenuIdx);
              focusCardByZone(ZONE_MENU, nextMenuIdx);
            }
          } else if (e.key === 'ArrowDown') {
            if (cartItems.length > 0) {
              const nextIdx = Math.min(cartItems.length - 1, (focusedCartIndex < 0 ? 0 : focusedCartIndex) + 1);
              setFocusedCartIndex(nextIdx);
              focusCardByZone(ZONE_CART, nextIdx);
            }
          } else if (e.key === 'ArrowUp') {
            if (cartItems.length > 0) {
              const nextIdx = Math.max(0, (focusedCartIndex < 0 ? 0 : focusedCartIndex) - 1);
              setFocusedCartIndex(nextIdx);
              focusCardByZone(ZONE_CART, nextIdx);
            }
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleSpatialKeyDown);
    return () => window.removeEventListener('keydown', handleSpatialKeyDown);
  }, [
    filteredCatalog,
    filteredRooms,
    filteredTables,
    cartItems,
    searchQuery,
    activeCategory,
    orderMode,
    isDelivery,
    isTakeaway,
    isParcelOrDelivery,
    deliveryCustomerName,
    customerName,
    selectedRoomId,
    selectedTableId,
    roomsList,
    tables,
    showSettleModal,
    showBillPrintModal,
    showHeldOrdersModal,
    showOrdersListModal,
    showCustomerSearchModal,
    isOrdersDrawerOpen,
    isOrderModeDropdownOpen,
    highlightedModeIndex,
    activeDrawerTab,
    highlightedOrderIndex,
    heldOrders,
    ordersList,
    handleResumeOrder,
    handleResumeRunningOrder,
    isPostToRoomModalOpen,
    isMoveTableModalOpen,
    handleOpenMoveTableModal,
    handleConfirmMoveTable,
    handlePostToRoomModalKeyDown,
    handleOpenPostToRoomModal,
    handleConfirmPostToRoomFolio,
    findAndFocus,
    handleNewOrder,
    handleHoldOrder,
    handleHoldTakeaway,
    handleHoldDelivery,
    handleConfirmTakeaway,
    handleConfirmDelivery,
    handleKOT,
    handleBillPrint,
    handleSaveOrder,
    handlePostToRoomFolio,
    handleSwitchOrderMode,
    handleSettleAndPrint,
    handleAddToCart,
    handleSelectTable,
    handleSelectRoom,
    handleUpdateQty,
    handleRemoveItem,
    selectedPortions,
    paginatedOrders,
    selectedOrderId,
    selectedLiveOrder,
    handlePrintLiveOrderKOT,
    orderSearchQuery,
    notify,
    activeZone,
    focusedTableIndex,
    focusedItemIndex,
    focusedCartIndex
  ]);

  const POS_ORDER_MODES = [
    { id: 'DINE_IN', modeKey: 'dine-in', label: 'Dine-In', icon: UtensilsCrossed, shortcut: 'F9' },
    { id: 'ROOM_SERVICE', modeKey: 'room-service', label: 'Room Service', icon: BedDouble, shortcut: 'F10' },
    { id: 'TAKEAWAY', modeKey: 'takeaway', label: 'Takeaway', icon: ShoppingBag, shortcut: 'F11' },
    { id: 'DELIVERY', modeKey: 'delivery', label: 'Home Delivery', icon: Bike, shortcut: 'F12' }
  ];

  const renderPosHeaderControls = (compact = false) => {
    const currentModeItem = POS_ORDER_MODES.find(m => m.id === activeOrderMode) || POS_ORDER_MODES[0];
    const CurrentModeIcon = currentModeItem.icon;

    return (
      <div className={compact ? 'grid grid-cols-2 gap-2 w-full' : 'flex items-center gap-2 shrink-0'}>
        {/* 1. Order Modes "More" Dropdown (Alt+M) */}
        <div ref={orderModeDropdownRef} className="relative">
          <button
            id="pos-more-mode-trigger"
            type="button"
            data-pos-zone="header"
            data-pos-row="0"
            data-pos-col={0}
            tabIndex={0}
            onClick={() => {
              if (!isOrderModeDropdownOpen) {
                const activeIdx = Math.max(0, POS_ORDER_MODES.findIndex(m => m.id === activeOrderMode));
                setHighlightedModeIndex(activeIdx);
              }
              setIsOrderModeDropdownOpen(prev => !prev);
            }}
            className={`${compact ? 'w-full h-8 px-2.5 rounded-lg justify-between' : 'h-9 px-3 rounded-xl'} bg-slate-100 hover:bg-slate-200/75 border border-slate-200 text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs outline-none focus:ring-2 focus:ring-blue-600`}
            title="Order Modes (Alt+M) — Dine-In F9, Room Service F10, Takeaway F11, Home Delivery F12"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <CurrentModeIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="whitespace-nowrap">More</span>
            </span>
            <span className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] font-mono text-slate-400 font-normal">
                Alt+M
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isOrderModeDropdownOpen ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {isOrderModeDropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Order Modes
              </div>
              {POS_ORDER_MODES.map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = activeOrderMode === tab.id;
                const isHighlighted = highlightedModeIndex === idx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onMouseEnter={() => setHighlightedModeIndex(idx)}
                    onClick={() => {
                      setActiveOrderMode(tab.id);
                      handleSwitchOrderMode(tab.modeKey);
                    }}
                    className={`w-full px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : isHighlighted
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span>{tab.label}</span>
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                      isActive
                        ? 'bg-white text-blue-700 border-blue-200 font-semibold'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {tab.shortcut}
                    </span>
                  </button>
                );
              })}
              <div className="mt-1 pt-1 px-3 border-t border-slate-100 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>↑↓ Select · ↵ Open</span>
                <span>Esc Close</span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Held & Running Orders Drawer Trigger (Alt+O) */}
        <button
          type="button"
          data-pos-zone="header"
          data-pos-row="0"
          data-pos-col={4}
          tabIndex={0}
          onClick={() => {
            setIsOrderModeDropdownOpen(false);
            setIsOrdersDrawerOpen(true);
            setActiveDrawerTab('HELD');
          }}
          className={`${compact ? 'w-full h-8 px-2.5 rounded-lg justify-between' : 'h-9 px-3.5 rounded-xl'} border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0 outline-none focus:ring-2 focus:ring-blue-600`}
          title="View Held & Running Orders (Alt+O)"
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <ListOrdered className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Orders</span>
          </span>
          <span className="text-[10px] font-mono text-slate-400 font-normal shrink-0">
            Alt+O
          </span>
        </button>
      </div>
    );
  };

  return (
    <>
      {/* 1. Native Mobile App (< 1024px) - Touch-Optimized with Zero Collisions */}
      <div className="lg:hidden w-full max-w-full overflow-x-hidden min-h-screen bg-slate-50 text-slate-900 select-none pb-20">
        <MobileRestaurantPOSApp />
      </div>

      {/* 2. Desktop Workstation (>= 1024px) */}
      <div className="hidden lg:flex w-full max-w-full h-[calc(100vh-3.5rem)] max-h-[calc(100vh-3.5rem)] overflow-hidden flex-col justify-between bg-[#f8fafc] text-slate-800 select-none">
      {/* Slim Header ONLY for Live Orders Console; POS Grid starts flush at top with zero left whitespace */}
      {orderMode === 'orders' && (
        <header className="w-full bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-3 shrink-0 shadow-2xs select-none z-30">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <ListOrdered className="w-4 h-4 text-blue-600" />
            <span>Live Orders Console</span>
          </div>
          {renderPosHeaderControls(false)}
        </header>
      )}

      {/* =========================================================================
       * 2. MAIN WORKSPACE (Zero Vertical Scroll)
       * ========================================================================= */}
      <div className={`flex-1 min-h-0 flex flex-col justify-between ${orderMode === 'orders' ? 'p-2.5 md:p-3 gap-2.5' : 'p-0 gap-0'} lg:overflow-hidden`}>
        {orderMode === 'orders' ? (
        /* =======================================================================
         * LIVE ORDERS MANAGEMENT CONSOLE (2-PANEL LAYOUT: 60% Left, 40% Right)
         * ======================================================================= */
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-2.5 lg:overflow-hidden">
          {/* =====================================================================
           * LEFT PANEL (~60%): ORDER REGISTRY & MULTI-LEVEL FILTERS
           * ===================================================================== */}
          <div className="w-full lg:w-[60%] bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs flex flex-col justify-between h-auto lg:h-full lg:overflow-hidden min-w-0 flex-shrink-0">
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Level 1 Source Filters (Top horizontal row) */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-shrink-0 gap-2">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                  {[
                    { id: 'All', label: `All Orders (${sourceCounts.All})` },
                    { id: 'Dine-in', label: `Dine-in (${sourceCounts['Dine-in']})` },
                    { id: 'Room Service', label: `Room Service (${sourceCounts['Room Service']})` },
                    { id: 'Takeaway', label: `Takeaway (${sourceCounts.Takeaway})` },
                    { id: 'Delivery', label: `Delivery (${sourceCounts.Delivery})` }
                  ].map(src => {
                    const isActive = orderSourceFilter === src.id;
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => {
                          setOrderSourceFilter(src.id);
                          setOrdersCurrentPage(1);
                        }}
                        className={`text-xs px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap cursor-pointer transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-2xs font-bold'
                            : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {src.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {/* Date Dropdown */}
                  <MoliaanSelect
                    value={orderDateFilter}
                    onChange={(val) => setOrderDateFilter(val)}
                    options={[
                      { value: 'Today', label: 'Today (18 Sep)' },
                      { value: 'Yesterday', label: 'Yesterday' },
                      { value: 'This Week', label: 'This Week' },
                      { value: 'All Dates', label: 'All Dates' },
                    ]}
                    size="sm"
                    className="w-36"
                  />

                  {/* Search input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2 pointer-events-none" />
                    <input
                      id="orders-search-input"
                      type="text"
                      value={orderSearchQuery}
                      onChange={(e) => {
                        setOrderSearchQuery(e.target.value);
                        setOrdersCurrentPage(1);
                      }}
                      placeholder="Search order no, table, guest..."
                      className="w-44 text-[11px] pl-6 pr-6 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-800 placeholder:text-slate-400"
                    />
                    {orderSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setOrderSearchQuery('')}
                        className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Level 2 Lifecycle Filters (Sub-row pills) */}
              <div className="flex items-center gap-1.5 py-1.5 border-b border-slate-100 flex-shrink-0 overflow-x-auto no-scrollbar">
                {[
                  { id: 'All', label: 'All', count: lifecycleCounts.All },
                  { id: 'New', label: 'New', count: lifecycleCounts.New },
                  { id: 'Preparing', label: 'Preparing', count: lifecycleCounts.Preparing },
                  { id: 'Ready', label: 'Ready', count: lifecycleCounts.Ready },
                  { id: 'Served', label: 'Served', count: lifecycleCounts.Served },
                  { id: 'Out for Delivery', label: 'Out for Delivery', count: lifecycleCounts['Out for Delivery'] },
                  { id: 'Completed', label: 'Completed', count: lifecycleCounts.Completed },
                  { id: 'Cancelled', label: 'Cancelled', count: lifecycleCounts.Cancelled }
                ].map(lc => {
                  const isActive = orderLifecycleFilter === lc.id;
                  return (
                    <button
                      key={lc.id}
                      type="button"
                      onClick={() => {
                        setOrderLifecycleFilter(lc.id);
                        setOrdersCurrentPage(1);
                      }}
                      className={`text-[11px] px-2 py-0.5 rounded-full font-semibold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1 ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-2xs font-bold'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      <span>{lc.label}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {lc.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Orders Table */}
              <div className="flex-1 min-h-0 overflow-y-auto mt-1 space-y-1 pr-1">
                {/* Table Header */}
                <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-slate-400 py-1.5 border-b border-slate-100 px-2 sticky top-0 bg-white z-10">
                  <span className="col-span-2">Order No.</span>
                  <span className="col-span-2">Type</span>
                  <span className="col-span-2">Table / Room</span>
                  <span className="col-span-2">Customer</span>
                  <span className="col-span-1 text-center">Items</span>
                  <span className="col-span-1 text-right">Amount</span>
                  <span className="col-span-1 text-center">Status</span>
                  <span className="col-span-1 text-right">Action</span>
                </div>

                {paginatedOrders.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 space-y-1">
                    <List className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold">No orders matching current filters.</p>
                    <p className="text-[11px] text-slate-400">Try selecting another filter or clearing search.</p>
                  </div>
                ) : (
                  paginatedOrders.map((order, idx) => {
                    const isSelected = order.id === selectedOrderId;
                    const TypeIcon = getTypeIcon(order.type);
                    return (
                      <div
                        key={order.id}
                        tabIndex={0}
                        data-pos-zone="orders-table"
                        data-pos-row={idx}
                        onClick={() => setSelectedOrderId(order.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') setSelectedOrderId(order.id);
                        }}
                        className={`grid grid-cols-12 items-center px-2 py-2 rounded-xl text-xs transition-all cursor-pointer outline-none border ${
                          isSelected
                            ? 'border-l-4 border-l-blue-600 border-blue-200 bg-blue-50/50 shadow-2xs font-medium'
                            : 'border-l-4 border-l-transparent border-slate-100 hover:bg-slate-50/80 bg-white'
                        } focus:ring-2 focus:ring-blue-600`}
                      >
                        {/* Order No & Time */}
                        <div className="col-span-2 min-w-0 pr-1">
                          <span className="font-bold font-mono text-[11px] text-slate-900 truncate block">
                            {order.id}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono block truncate" title={order.time}>
                            {order.time}
                          </span>
                        </div>

                        {/* Type */}
                        <div className="col-span-2 flex items-center gap-1 min-w-0 pr-1">
                          <TypeIcon className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                          <span className="text-[11px] text-slate-700 truncate font-semibold">
                            {order.type}
                          </span>
                          {order.channel && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border shrink-0 ${
                              order.channel === 'Zomato'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : order.channel === 'Swiggy'
                                ? 'bg-orange-50 text-orange-700 border-orange-200'
                                : order.channel === 'Phone Call'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}>
                              {order.channel}
                            </span>
                          )}
                        </div>

                        {/* Table / Room */}
                        <div className="col-span-2 min-w-0 pr-1">
                          <span className="text-[11px] font-bold text-slate-800 truncate block">
                            {order.target}
                          </span>
                        </div>

                        {/* Customer */}
                        <div className="col-span-2 min-w-0 pr-1">
                          <p className="text-[11px] font-semibold text-slate-800 truncate leading-tight">
                            {order.customer}
                          </p>
                          <p className="text-[9px] text-slate-400 font-mono truncate">
                            {order.phone}
                          </p>
                        </div>

                        {/* Items */}
                        <div className="col-span-1 text-center">
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-full">
                            {order.itemsCount || (order.items || []).length}
                          </span>
                        </div>

                        {/* Amount */}
                        <div className="col-span-1 text-right font-mono font-bold text-slate-900 text-[11px]">
                          ₹{order.grandTotal}
                        </div>

                        {/* Status */}
                        <div className="col-span-1 text-center">
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold border whitespace-nowrap ${getStatusBadgeClasses(order.status)}`}>
                            {order.status}
                          </span>
                        </div>

                        {/* Action */}
                        <div className="col-span-1 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrderId(order.id);
                            }}
                            className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="Inspect order details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bottom Pagination & Stats */}
            <div className="border-t border-slate-100 pt-2 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
              <div className="font-medium text-slate-600 text-[11px]">
                Showing {filteredOrders.length === 0 ? 0 : (ordersCurrentPage - 1) * ordersPerPage + 1}–{Math.min(ordersCurrentPage * ordersPerPage, filteredOrders.length)} of {filteredOrders.length} orders
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={ordersCurrentPage <= 1}
                    onClick={() => setOrdersCurrentPage(prev => Math.max(1, prev - 1))}
                    className="w-6 h-6 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>

                  {Array.from({ length: totalPages }, (_, pIdx) => pIdx + 1).slice(0, 4).map(page => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setOrdersCurrentPage(page)}
                      className={`w-6 h-6 rounded-md text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors ${
                        ordersCurrentPage === page
                          ? 'bg-blue-600 text-white font-bold shadow-2xs'
                          : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={ordersCurrentPage >= totalPages}
                    onClick={() => setOrdersCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className="w-6 h-6 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <MoliaanSelect
                  value={ordersPerPage}
                  onChange={(val) => {
                    setOrdersPerPage(Number(val));
                    setOrdersCurrentPage(1);
                  }}
                  options={[
                    { value: 5, label: '5 / page' },
                    { value: 10, label: '10 / page' },
                    { value: 20, label: '20 / page' },
                  ]}
                  size="sm"
                  className="w-24"
                />
              </div>
            </div>
          </div>

          {/* =====================================================================
           * RIGHT PANEL (~40%): ACTIVE ORDER INSPECTOR & OPERATIONS DECK
           * ===================================================================== */}
          <div className="w-full lg:w-[40%] bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs flex flex-col justify-between h-auto lg:h-full lg:overflow-hidden min-w-0 flex-shrink-0">
            {/* Inspector Header */}
            <div className="pb-2 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-base font-bold text-slate-900 tracking-tight truncate">
                  Order # {selectedLiveOrder.id}
                </h2>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border whitespace-nowrap ${getStatusBadgeClasses(selectedLiveOrder.status)}`}>
                  {selectedLiveOrder.status}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handlePrintLiveOrderKOT(selectedLiveOrder)}
                  className="bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print KOT (F5)</span>
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowInspectorOptions(!showInspectorOptions)}
                    className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {showInspectorOptions && (
                    <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-30 space-y-0.5 text-xs animate-in fade-in duration-100">
                      <button
                        type="button"
                        onClick={() => {
                          notify?.(`Re-printed Kitchen ticket for ${selectedLiveOrder.id}`, 'info');
                          setShowInspectorOptions(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-slate-500" />
                        <span>Re-print KOT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSwitchOrderMode('dine-in');
                          setShowInspectorOptions(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Utensils className="w-3.5 h-3.5 text-slate-500" />
                        <span>Go to POS Terminal</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Inspector Sub-tabs */}
            <div className="flex items-center gap-1 bg-slate-100/80 p-0.5 rounded-xl border border-slate-200/70 my-1 flex-shrink-0">
              {['Order Details', 'Customer', 'KOT', 'Timeline'].map(tab => (
                <button
                  key={tab}
                  type="button"
                  data-pos-zone="inspector-tab"
                  tabIndex={0}
                  onClick={() => setInspectorTab(tab)}
                  className={`flex-1 py-1 px-2 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer ${
                    inspectorTab === tab
                      ? 'bg-blue-600 text-white shadow-2xs font-bold'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Content Body Based on Active Tab */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 py-1 pr-1">
              {inspectorTab === 'Order Details' && (
                <>
                  {/* Metadata 6-Box Grid */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2 flex flex-col justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <Bed className="w-3 h-3 text-blue-600" />
                        Order Type
                      </span>
                      <span className="font-bold text-xs text-slate-900 mt-1 truncate">
                        {selectedLiveOrder.type}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2 flex flex-col justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <DoorOpen className="w-3 h-3 text-blue-600" />
                        {selectedLiveOrder.type === 'Room Service' ? 'Room No.' : selectedLiveOrder.type === 'Dine-in' ? 'Table No.' : 'Destination'}
                      </span>
                      <span className="font-bold text-xs text-slate-900 mt-1 truncate">
                        {selectedLiveOrder.target}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2 flex flex-col justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <User className="w-3 h-3 text-blue-600" />
                        Guest Name
                      </span>
                      <span className="font-bold text-xs text-slate-900 mt-1 truncate">
                        {selectedLiveOrder.customer}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2 flex flex-col justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        Order Time
                      </span>
                      <span className="font-semibold font-mono text-[11px] text-slate-800 mt-1 truncate">
                        {selectedLiveOrder.time}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2 flex flex-col justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        Expected Time
                      </span>
                      <span className="font-semibold font-mono text-[11px] text-amber-700 mt-1 truncate">
                        {selectedLiveOrder.expectedTime}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2 flex flex-col justify-between">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase flex items-center gap-1">
                        <Hourglass className="w-3 h-3 text-emerald-600" />
                        Status
                      </span>
                      <span className="font-bold text-xs text-slate-900 mt-1 truncate">
                        {selectedLiveOrder.status}
                      </span>
                    </div>
                  </div>

                  {/* Itemized Dish List with Photos & Portions */}
                  <div className="bg-white border border-slate-200/90 rounded-xl p-2 space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                      <span className="font-bold text-xs text-slate-800">
                        Ordered Dishes ({selectedLiveOrder.items?.length || 0})
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        KOT: {selectedLiveOrder.kotId}
                      </span>
                    </div>

                    <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
                      <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-slate-400 pb-1 px-1">
                        <span className="col-span-1">#</span>
                        <span className="col-span-5">Item</span>
                        <span className="col-span-2 text-center">Portion</span>
                        <span className="col-span-1 text-center">Qty</span>
                        <span className="col-span-1 text-right">Rate</span>
                        <span className="col-span-2 text-right">Amount</span>
                      </div>

                      {(selectedLiveOrder.items || []).map((it, dIdx) => (
                        <div
                          key={dIdx}
                          className="grid grid-cols-12 items-center p-1 rounded-lg text-xs bg-slate-50/70 border border-slate-100 hover:bg-slate-100 transition-colors"
                        >
                          <span className="col-span-1 font-mono text-slate-400 text-[10px]">
                            {dIdx + 1}
                          </span>

                          <div className="col-span-5 flex items-center gap-1.5 min-w-0 pr-1">
                            <img
                              src={it.image || 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80'}
                              alt={it.name}
                              className="w-7 h-7 rounded-md object-cover border border-slate-200 flex-shrink-0"
                            />
                            <span className="font-semibold text-slate-800 truncate text-[11px] leading-tight">
                              {it.name}
                            </span>
                          </div>

                          <div className="col-span-2 text-center">
                            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-semibold">
                              {it.portion || 'Standard'}
                            </span>
                          </div>

                          <span className="col-span-1 text-center font-bold font-mono text-slate-800 text-[11px]">
                            {it.qty}
                          </span>

                          <span className="col-span-1 text-right font-mono text-slate-600 text-[11px]">
                            ₹{it.rate}
                          </span>

                          <span className="col-span-2 text-right font-bold font-mono text-slate-900 text-[11px]">
                            ₹{it.amount || (it.qty * it.rate)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Special Instructions Box */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs flex items-center gap-2 text-slate-700">
                    <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <p className="text-[11px] font-medium leading-tight">
                      <span className="font-bold text-slate-900">Special Instructions (For Kitchen): </span>
                      {selectedLiveOrder.notes || 'No special notes.'}
                    </p>
                  </div>

                  {/* Real-time Calculation Ledger */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-600">
                      <span>Items Total:</span>
                      <span className="font-mono font-semibold">₹ {selectedLiveOrder.itemsTotal || 620}</span>
                    </div>

                    <div className="flex justify-between text-slate-600">
                      <span>Service Charge (5%):</span>
                      <span className="font-mono font-semibold">₹ {selectedLiveOrder.serviceCharge || 31}</span>
                    </div>

                    <div className="flex justify-between text-slate-600">
                      <span>Taxes (GST 5%):</span>
                      <span className="font-mono font-semibold">₹ {selectedLiveOrder.taxes || 33}</span>
                    </div>

                    <div className="pt-1 border-t border-slate-200 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-800">Grand Total:</span>
                      <span className="text-2xl font-black text-blue-900 tracking-tight">
                        ₹ {selectedLiveOrder.grandTotal || 684}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {inspectorTab === 'Customer' && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm shadow-2xs">
                      {selectedLiveOrder.customer.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{selectedLiveOrder.customer}</h3>
                      <p className="text-[11px] text-slate-500 font-mono">{selectedLiveOrder.phone}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Email</span>
                      <span className="font-medium text-slate-800 truncate block mt-0.5">
                        {selectedLiveOrder.customerDetails?.email || 'guest@example.com'}
                      </span>
                    </div>

                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Loyalty Tier</span>
                      <span className="font-bold text-amber-700 block mt-0.5">
                        {selectedLiveOrder.customerDetails?.loyalty || 'Gold VIP Member'}
                      </span>
                    </div>

                    <div className="col-span-2 bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Delivery / Room Address</span>
                      <span className="font-medium text-slate-800 block mt-0.5">
                        {selectedLiveOrder.customerDetails?.address || selectedLiveOrder.target}
                      </span>
                    </div>

                    <div className="col-span-2 bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Guest Preferences</span>
                      <span className="font-medium text-slate-700 block mt-0.5">
                        {selectedLiveOrder.customerDetails?.preferences || 'Prefers medium spicy, warm water service.'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {inspectorTab === 'KOT' && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Ticket {selectedLiveOrder.kotId}</h3>
                      <p className="text-[11px] text-slate-500">Station: Main Hot Kitchen & Tandoor</p>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      Active Prep
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Steward / Runner:</span>
                      <span className="font-semibold text-slate-800">{selectedLiveOrder.steward}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Dispatched Time:</span>
                      <span className="font-mono font-semibold text-slate-800">{selectedLiveOrder.time}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Kitchen Notes:</span>
                      <span className="font-semibold text-slate-800">{selectedLiveOrder.notes}</span>
                    </div>
                  </div>
                </div>
              )}

              {inspectorTab === 'Timeline' && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
                  <h3 className="font-bold text-slate-900 text-xs pb-1 border-b border-slate-200">
                    Order Lifecycle Timeline
                  </h3>
                  <div className="space-y-2 relative pl-4 before:content-[''] before:absolute before:left-1.5 before:top-1.5 before:bottom-1.5 before:w-0.5 before:bg-slate-200">
                    {(selectedLiveOrder.timeline || [
                      { step: 'Order Placed', time: selectedLiveOrder.time, desc: 'Received at terminal', done: true },
                      { step: 'KOT Fired', time: '04:06 PM', desc: 'Dispatched to Kitchen', done: true },
                      { step: 'Kitchen Prep', time: '04:08 PM', desc: 'Cooking in progress', done: selectedLiveOrder.status !== 'New' },
                      { step: 'Ready for Service', time: selectedLiveOrder.expectedTime, desc: 'Quality inspection complete', done: ['Ready', 'Served', 'Completed'].includes(selectedLiveOrder.status) },
                      { step: 'Order Completed', time: '04:45 PM', desc: 'Closed & settled', done: selectedLiveOrder.status === 'Completed' }
                    ]).map((tItem, tIdx) => (
                      <div key={tIdx} className="relative">
                        <span className={`w-2.5 h-2.5 rounded-full absolute -left-3.5 top-1 ${
                          tItem.done ? 'bg-blue-600 ring-4 ring-blue-100' : 'bg-slate-300'
                        }`} />
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] text-slate-800">{tItem.step}</span>
                          <span className="font-mono text-[10px] text-slate-400">{tItem.time}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">{tItem.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4 Operational Action Buttons (Bottom Bar) */}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-4 gap-1.5 flex-shrink-0">
              <button
                type="button"
                data-pos-zone="inspector-action"
                data-pos-col="0"
                tabIndex={0}
                onClick={() => handleCancelLiveOrder(selectedLiveOrder.id)}
                className="text-rose-600 hover:bg-rose-50 border border-rose-200 px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-rose-500 active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span className="truncate">Cancel Order</span>
              </button>

              <button
                type="button"
                data-pos-zone="inspector-action"
                data-pos-col="1"
                tabIndex={0}
                onClick={() => handleMarkLiveOrderReady(selectedLiveOrder.id)}
                className="text-blue-700 hover:bg-blue-50 border border-blue-300 px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 active:scale-95"
              >
                <ChefHat className="w-3.5 h-3.5 text-blue-600" />
                <span className="truncate">Mark as Ready</span>
              </button>

              <button
                type="button"
                data-pos-zone="inspector-action"
                data-pos-col="2"
                tabIndex={0}
                onClick={() => handleSendLiveOrderToGuest(selectedLiveOrder.id)}
                className="text-blue-700 hover:bg-blue-50 border border-blue-300 px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 active:scale-95"
              >
                <Send className="w-3.5 h-3.5 text-blue-600" />
                <span className="truncate">Send to Guest</span>
              </button>

              <button
                type="button"
                data-pos-zone="inspector-action"
                data-pos-col="3"
                tabIndex={0}
                onClick={() => handleCompleteLiveOrder(selectedLiveOrder.id)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-2 rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer outline-none focus:ring-2 focus:ring-emerald-600 active:scale-98"
              >
                <Check className="w-3.5 h-3.5" />
                <span className="truncate">✓ Complete Order</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* =======================================================================
         * HIGH-DENSITY ENTERPRISE 3-PANEL WORKSTATION (Toast POS / Petpooja Standard)
         * ======================================================================= */
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden border-b border-slate-200 bg-white">
        {isParcelOrDelivery ? (
          /* -----------------------------------------------------------------------
           * PANEL 1 (PARCEL / DELIVERY): ORDERED ITEMS LIST (w-72 lg:w-[316px] shrink-0)
           * ----------------------------------------------------------------------- */
          <div className="w-72 lg:w-[316px] shrink-0 h-full flex flex-col border-r border-slate-200 bg-slate-50/70 p-2.5 overflow-hidden justify-between">
            {/* Header: "Order Items" with total count and "Clear All" */}
            <div className="pb-2 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-slate-900 tracking-tight">Order Items</span>
                <span className="px-1.5 py-0.2 bg-blue-50 text-blue-700 font-mono text-[10px] font-bold rounded-full border border-blue-200">
                  {cartItems.reduce((acc, item) => acc + item.qty, 0)}
                </span>
              </div>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCartItems([]);
                    notify?.('Cleared all items from order.', 'info');
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* List Body */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 py-2 pr-0.5 no-scrollbar">
              {cartItems.length === 0 ? (
                <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center p-4">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 mb-2 shadow-2xs">
                    <Utensils className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-slate-700">No items added</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Select from menu to add dishes.</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={`${item.code}-${item.portion}`}
                    className="p-1.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl flex items-center justify-between gap-1.5 transition-all text-xs shadow-2xs"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 truncate leading-tight text-[11px]">{item.name}</h4>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                        {item.portion && item.portion !== 'Standard' && (
                          <span className="font-semibold px-1 py-0.2 bg-slate-100 border border-slate-200 rounded text-slate-600 text-[9px]">
                            {item.portion}
                          </span>
                        )}
                        <span className="font-mono">₹{item.rate}</span>
                      </div>
                    </div>

                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-2xs shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(item.code, item.portion, -1)}
                        className="w-4 h-4 flex items-center justify-center text-slate-600 hover:bg-slate-200 rounded cursor-pointer"
                        title="Decrease"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="w-4 text-center text-xs font-mono font-bold text-slate-900">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(item.code, item.portion, 1)}
                        className="w-4 h-4 flex items-center justify-center text-slate-600 hover:bg-slate-200 rounded cursor-pointer"
                        title="Increase"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-bold font-mono text-slate-900 w-10 text-right text-[11px]">
                        ₹{item.rate * item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.code, item.portion)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer of Left Panel: Food Subtotal */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs flex-shrink-0 bg-white p-2 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="font-bold text-slate-600">Subtotal:</span>
              <span className="font-mono font-black text-sm text-slate-900">
                ₹ {calculations.itemTotal}
              </span>
            </div>
          </div>
        ) : (
          /* -----------------------------------------------------------------------
           * PANEL 1: CLASSIC TABLE MATRIX (w-72 lg:w-[316px] shrink-0)
           * ----------------------------------------------------------------------- */
          <div className="w-72 lg:w-[316px] shrink-0 h-full flex flex-col border-r border-slate-200 bg-slate-50/70 p-2.5 overflow-hidden">
            {/* Top Table / Room Header */}
            <div className="pb-2 border-b border-slate-200 flex-shrink-0">
              <div className={`flex items-center justify-between ${orderMode === 'room-service' ? 'mb-1.5' : ''}`}>
                <span className="font-bold text-xs text-slate-900 tracking-tight flex items-center gap-1.5">
                  {orderMode === 'room-service' ? (
                    <BedDouble className="w-3.5 h-3.5 text-blue-600" />
                  ) : (
                    <LayoutDashboard className="w-3.5 h-3.5 text-blue-600" />
                  )}
                  <span>{orderMode === 'room-service' ? 'Hotel Rooms' : 'Dining Tables'}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {orderMode === 'room-service' && (
                    <button
                      type="button"
                      onClick={() => navigate('/settings/restaurant-pos', { state: { tab: 'ROOM_QR' } })}
                      className="text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 rounded flex items-center gap-1 cursor-pointer transition-colors"
                      title="Open QR codes for all rooms so guests can scan and order food"
                    >
                      <QrCode className="w-3 h-3" />
                      <span>Room QRs</span>
                    </button>
                  )}
                  <span className="text-[10px] font-mono font-bold text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-2xs">
                    {orderMode === 'room-service' ? `${roomsList.length} Rooms` : `${tables.length} Tables`}
                  </span>
                </div>
              </div>

              {/* Room Service Filter Tabs (Table Matrix stays filter-free for direct 12-table visibility) */}
              {orderMode === 'room-service' && (
                <div className="flex items-center gap-1">
                  {[
                    { id: 'All', label: `All (${roomCounts.all})` },
                    { id: 'Occupied', label: `Checked-In (${roomCounts.occupied})` },
                    { id: 'Vacant', label: `Empty (${roomCounts.vacant})` }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRoomFilter(tab.id)}
                      className={`flex-1 text-center py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        roomFilter === tab.id
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-white hover:bg-slate-200/70 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dense 3-Column Grid: Tables / Rooms (Directly below header) */}
            <div className={`grid grid-cols-3 gap-2 overflow-y-auto content-start py-2 pr-0.5 no-scrollbar shrink-0 ${orderMode === 'room-service' ? 'max-h-[250px]' : ''}`}>
              {orderMode === 'room-service' ? (
                filteredRooms.map((room, rIdx) => {
                  const isSelected = room.id === selectedRoomId;
                  const isOccupied = room.status === 'Occupied';
                  const isFocused = activeZone === ZONE_TABLES && focusedTableIndex === rIdx;
                  const row = Math.floor(rIdx / 3);
                  const col = rIdx % 3;

                  return (
                    <div
                      key={room.id}
                      id={`pos-table-${rIdx}`}
                      data-pos-zone="tables"
                      data-pos-row={row}
                      data-pos-col={col}
                      data-room-id={room.id}
                      tabIndex={isOccupied ? 0 : -1}
                      title={!isOccupied ? `Room ${room.id} is empty (no guest checked in)` : `Room ${room.id} - ${room.guest}`}
                      onClick={() => {
                        setActiveZone(ZONE_TABLES);
                        setFocusedTableIndex(rIdx);
                        if (!isOccupied) {
                          notify?.(`Room ${room.id} is empty right now — no guest is checked in yet.`, 'error');
                          return;
                        }
                        handleSelectRoom(room);
                      }}
                      className={`h-[52px] rounded-lg flex flex-col justify-between p-2 transition-all outline-none ${
                        !isOccupied
                          ? 'border border-slate-200 bg-slate-50 text-slate-700 cursor-not-allowed'
                          : isFocused
                          ? 'border-indigo-600 ring-2 ring-indigo-600 ring-offset-1 shadow-xs z-10 cursor-pointer'
                          : isSelected
                          ? 'border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-400 shadow-2xs cursor-pointer font-bold'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900 cursor-pointer shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full gap-1 min-w-0">
                        <span className={`font-bold text-[11px] leading-tight truncate ${isOccupied ? 'text-indigo-950' : 'text-slate-700'}`}>
                          Room {room.id}
                        </span>
                        {room.items && room.items.length > 0 ? (
                          <span
                            title={`${room.items.reduce((s, it) => s + (it.qty || 1), 0)} item(s) in order`}
                            className="px-1 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[9px] font-black leading-none shrink-0"
                          >
                            {room.items.reduce((s, it) => s + (it.qty || 1), 0)}×
                          </span>
                        ) : (
                          isOccupied && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center justify-between w-full min-w-0">
                        <span className={`text-[10px] font-medium leading-none truncate ${isOccupied ? 'text-indigo-700' : 'text-slate-500'}`}>
                          {isOccupied ? (room.guest || 'In-House') : 'Empty Room'}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                filteredTables.map((table, tIdx) => {
                  const isSelected = table.id === selectedTableId;
                  const isAvailable = table.status === 'Available';
                  const isBilled = table.status === 'Billed' || table.isBilled;
                  const isFocused = activeZone === ZONE_TABLES && focusedTableIndex === tIdx;
                  const row = Math.floor(tIdx / 3);
                  const col = tIdx % 3;
                  const guestCount = `${getTableGuests(table)}P`;
                  const tableProgress = getTableProgressSummary(table.items || []);

                  return (
                    <div
                      key={table.id}
                      id={`pos-table-${tIdx}`}
                      data-pos-zone="tables"
                      data-pos-row={row}
                      data-pos-col={col}
                      tabIndex={0}
                      onClick={() => {
                        setActiveZone(ZONE_TABLES);
                        setFocusedTableIndex(tIdx);
                        handleSelectTable(table);
                      }}
                      className={`h-[56px] p-2 rounded-lg flex flex-col justify-between cursor-pointer transition-all outline-none ${
                        isFocused
                          ? 'ring-2 ring-indigo-600 ring-offset-1 z-10 shadow-xs'
                          : isSelected
                          ? 'ring-2 ring-indigo-600/80 ring-offset-1 shadow-2xs'
                          : ''
                      } ${
                        isAvailable
                          ? 'border border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                          : isBilled
                          ? 'border border-amber-300 bg-amber-50/70 text-amber-900'
                          : 'border border-emerald-300 bg-emerald-50 hover:border-emerald-400 text-emerald-900'
                      }`}
                    >
                      {/* Top Row: Table Name + Guest Badge */}
                      <div className="flex items-center justify-between w-full gap-1">
                        <span className={`font-bold text-xs leading-none whitespace-nowrap ${
                          isAvailable ? 'text-slate-800' : isBilled ? 'text-amber-950' : 'text-emerald-950'
                        }`}>
                          {table.name || table.code || table.id}
                        </span>
                        {!isAvailable && (
                          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none ${
                            isBilled ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                          }`}>
                            {guestCount}
                          </span>
                        )}
                      </div>

                      {/* Bottom Status: Always stays Running until settled + item progress chip */}
                      <div className="flex items-center justify-between w-full gap-1">
                        <span className={`text-[10px] font-medium leading-none ${
                          isAvailable
                            ? 'text-slate-500'
                            : isBilled
                            ? 'text-amber-700 font-semibold'
                            : 'text-emerald-700 font-semibold'
                        }`}>
                          {isAvailable ? 'Available' : isBilled ? 'Billed' : 'Running'}
                        </span>
                        {isBilled ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        ) : !isAvailable && tableProgress.hasItems ? (
                          <span
                            title={`${tableProgress.servedQty} Served · ${tableProgress.kitchenQty} In Kitchen · ${tableProgress.draftQty} Unsent`}
                            className={`px-1 py-0.2 rounded text-[8px] font-mono font-bold leading-tight ${
                              tableProgress.allServed
                                ? 'bg-teal-100 text-teal-800 border border-teal-300'
                                : tableProgress.servedQty > 0
                                ? 'bg-sky-100 text-sky-800 border border-sky-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}
                          >
                            {tableProgress.allServed
                              ? `${tableProgress.servedQty}/${tableProgress.totalQty}✓`
                              : tableProgress.servedQty > 0
                              ? `${tableProgress.servedQty}✓·${tableProgress.totalQty - tableProgress.servedQty}`
                              : tableProgress.kitchenQty > 0
                              ? `${tableProgress.kitchenQty}K`
                              : `${tableProgress.draftQty}D`}
                          </span>
                        ) : !isAvailable ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Dedicated Full-Height Info Card: Eliminates Bottom Whitespace */}
            {orderMode === 'room-service' ? (
              <div className="flex-1 min-h-[165px] flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-3 shadow-2xs mt-1.5 gap-2 overflow-y-auto no-scrollbar">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-bold text-sm text-slate-900 font-mono whitespace-nowrap">Room {selectedRoomId}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-700 font-semibold truncate">{selectedRoom.guest || 'In-House Guest'}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-slate-500 mr-1">Bill:</span>
                      <span className="font-mono font-black text-base text-blue-700">
                        ₹ {calculations.grandTotal || selectedRoom.runningBill || 0}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <span className="text-[11px] text-slate-500 shrink-0">Runner:</span>
                      <select
                        value={selectedRunner}
                        onChange={(e) => setSelectedRunner(e.target.value)}
                        className="flex-1 min-w-0 text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500 text-slate-800 font-medium cursor-pointer"
                        title="Assign Room Service Runner"
                      >
                        {Array.from(new Set(['Mahesh (Runner)', ...posStaffList.filter(n => n !== 'Unassigned')])).map(name => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => findAndFocus('tables', 0, 0)}
                      className="h-7 px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <ArrowRightLeft className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>Change Room</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearRoom}
                      className="h-7 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1"
                      title="Clear current room order and start fresh"
                    >
                      <Trash2 className="w-3 h-3 text-rose-600 shrink-0" />
                      <span>Clear Order</span>
                    </button>
                  </div>
                </div>
                <div className="flex-1 flex flex-col min-h-[60px]">
                  <label className="text-[11px] font-medium text-slate-500 mb-1">Delivery Note</label>
                  <textarea
                    rows={2}
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    placeholder="Instructions: Ring bell, warm water..."
                    className="flex-1 w-full min-h-[54px] text-xs leading-relaxed px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500 text-slate-800 placeholder:text-slate-400 font-medium resize-none"
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs mt-1.5 gap-2.5 overflow-y-auto no-scrollbar">
                <div className="space-y-2.5">
                  {/* Header Row: Table Number, Status & Bill Total */}
                  <div className="pb-2 border-b border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-slate-900 font-mono">
                          Table {selectedTable.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          selectedTable.status === 'Available'
                            ? 'bg-slate-100 text-slate-600'
                            : selectedTable.status === 'Billed'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {selectedTable.status === 'Available' ? 'Available' : selectedTable.status === 'Billed' ? 'Billed' : 'Running'}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] text-slate-500 mr-1.5">Bill:</span>
                        <span className="font-mono font-black text-base text-blue-700">
                          ₹ {calculations.grandTotal || (selectedTable.items && selectedTable.items.reduce((acc, it) => acc + (it.rate * it.qty), 0)) || (selectedTable.status === 'Occupied' ? 662 : 0)}
                        </span>
                      </div>
                    </div>
                    {cartItems.length > 0 && (() => {
                      const summary = getTableProgressSummary(cartItems);
                      return (
                        <div className="flex items-center gap-1 flex-wrap text-[10px] font-semibold">
                          {summary.servedQty > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                              {summary.servedQty} Served
                            </span>
                          )}
                          {summary.readyQty > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {summary.readyQty} Ready
                            </span>
                          )}
                          {(summary.newQty + summary.preparingQty) > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                              {summary.newQty + summary.preparingQty} In Kitchen
                            </span>
                          )}
                          {summary.draftQty > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                              {summary.draftQty} Unsent
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Guest Name + Mobile Inputs */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-slate-100">
                    <input
                      ref={guestNameInputRef}
                      id="pos-guest-name-input"
                      type="text"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); guestPhoneInputRef.current?.focus(); } }}
                      placeholder="Guest Name (e.g. Mahesh)"
                      className="col-span-2 text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500 text-slate-800 placeholder:text-slate-400 font-medium"
                    />
                    <input
                      ref={guestPhoneInputRef}
                      id="pos-guest-phone-input"
                      type="tel"
                      maxLength={10}
                      value={guestPhone}
                      onChange={e => setGuestPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          setActiveZone(ZONE_MENU);
                          setFocusedItemIndex(0);
                          document.getElementById('pos-dish-0')?.focus({ preventScroll: true });
                        }
                      }}
                      placeholder="Mobile (+91)"
                      className="col-span-2 text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500 text-slate-800 placeholder:text-slate-400 font-medium font-mono"
                    />
                  </div>

                  {/* Waiter Dropdown + Running Time */}
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={tableWaiter}
                      onChange={e => setTableWaiter(e.target.value)}
                      className="flex-1 text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500 text-slate-800 font-medium cursor-pointer"
                      title="Assign Waiter"
                    >
                      {posStaffList.map(name => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1 font-mono text-xs text-amber-700 font-semibold shrink-0">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>{selectedTable.startedAt ? '24m Running' : 'Ready'}</span>
                    </div>
                  </div>

                  {/* Guests Stepper Row */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                    <span className="text-[11px] font-medium text-slate-500">Guests</span>
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-2xs shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateTableGuests(getTableGuests(selectedTable) - 1)}
                        className="w-6 h-6 flex items-center justify-center text-slate-700 hover:bg-white hover:text-slate-900 rounded cursor-pointer font-bold text-xs"
                        title="Decrease guest count"
                      >
                        -
                      </button>
                      <span className="font-mono font-bold text-xs px-2.5 text-slate-900 min-w-[32px] text-center">
                        {getTableGuests(selectedTable)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateTableGuests(getTableGuests(selectedTable) + 1)}
                        className="w-6 h-6 flex items-center justify-center text-slate-700 hover:bg-white hover:text-slate-900 rounded cursor-pointer font-bold text-xs"
                        title="Increase guest count"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons: Change Table (Alt+T) & Clear Table */}
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handleOpenMoveTableModal}
                      className="h-8 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 cursor-pointer transition-colors shadow-2xs"
                      title="Transfer running food order to another table (Alt+T)"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Change Table</span>
                      <span className="text-[10px] font-mono font-bold text-blue-600 ml-0.5">Alt+T</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearTable}
                      className="h-8 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer transition-colors shadow-2xs"
                      title="Clear Table"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Clear Table</span>
                    </button>
                  </div>
                </div>

                {/* Guest Note filling remaining card height cleanly */}
                <div className="flex-1 flex flex-col min-h-[56px] pt-1 border-t border-slate-100">
                  <label className="text-[11px] font-medium text-slate-500 mb-1">Guest Note</label>
                  <textarea
                    value={tableNotes}
                    onChange={(e) => setTableNotes(e.target.value)}
                    placeholder="Near garden window, requested prompt water refill..."
                    className="flex-1 w-full min-h-[48px] text-xs px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500 text-slate-800 placeholder:text-slate-400 font-medium resize-none"
                    title={tableNotes}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* =======================================================================
         * PANEL 2: CENTER PANEL (CATALOG & FOOD ITEMS GRID - Search-First, flex-1)
         * ======================================================================= */}
        <div className="flex-1 h-full flex flex-col bg-white border-r border-slate-200 overflow-hidden">
          {/* Scrollable Items Grid (Starts directly at top; filtered via top search bar / or F2) */}
          <div className="flex-1 p-2.5 overflow-y-auto no-scrollbar">
            {filteredCatalog.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 text-slate-500">
                <Search className="w-7 h-7 text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-700">
                  {searchQuery
                    ? `No dishes or categories match "${searchQuery}"`
                    : 'No dishes available in the menu'}
                </p>
                {searchQuery && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Press <span className="font-mono font-semibold text-slate-600">Esc</span> to clear search and return to menu
                  </p>
                )}
              </div>
            ) : (
            <div className="grid grid-cols-5 gap-2 auto-rows-fr pb-4">
              {filteredCatalog.map((dish, dIdx) => {
                const isHalf = selectedPortions[dish.code] === 'H';
                const isFocused = activeZone === ZONE_MENU && focusedItemIndex === dIdx;
                const isOutOfStock = dish.inStock === false || dish.isAvailable === false;

                return (
                  <div
                    key={dish.code}
                    id={`pos-dish-${dIdx}`}
                    data-pos-zone="menu"
                    data-dish-index={dIdx}
                    tabIndex={0}
                    onClick={() => {
                      setActiveZone(ZONE_MENU);
                      setFocusedItemIndex(dIdx);
                      if (!isOutOfStock) {
                        handleAddToCart(dish, isHalf ? 'H' : 'F');
                      }
                    }}
                    className={`group relative bg-white border ${
                      isFocused
                        ? 'border-blue-600 ring-2 ring-blue-600/80 shadow-md z-10'
                        : 'border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-xs'
                    } rounded-lg overflow-hidden transition-all cursor-pointer flex flex-col p-2 select-none h-full`}
                  >
                    {/* 1. Food Image on Top */}
                    <div className="relative h-14 w-full rounded-md bg-slate-100 overflow-hidden shrink-0">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';
                        }}
                        className={`h-full w-full object-cover transition-transform duration-200 ${
                          isOutOfStock ? 'grayscale opacity-60' : 'group-hover:scale-105'
                        }`}
                      />

                      {/* Veg / Non-Veg Indicator Dot */}
                      <div className={`absolute top-1 left-1 w-3 h-3 bg-white/95 backdrop-blur-xs border ${
                        dish.isVeg ? 'border-emerald-600' : 'border-rose-700'
                      } flex items-center justify-center rounded-xs shadow-2xs z-10`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${dish.isVeg ? 'bg-emerald-600' : 'bg-rose-700'}`} />
                      </div>

                      {/* 86 Out of Stock Overlay */}
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[1px] flex flex-col items-center justify-center p-1 text-center z-20">
                          <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-mono font-bold text-[9px] tracking-wide uppercase">
                            Unavailable
                          </span>
                        </div>
                      )}

                      {/* Focused indicator hint */}
                      {isFocused && !isOutOfStock && (
                        <div className="absolute bottom-1 right-1 bg-blue-600 text-white text-[9px] font-mono px-1 rounded shadow-2xs opacity-90 pointer-events-none">
                          ↵
                        </div>
                      )}
                    </div>

                    {/* 2. Dish Name Directly Under Image (Uniform h-8 container so 1 or 2 lines align price row identically) */}
                    <div className="h-8 flex items-center mt-1.5 overflow-hidden">
                      <h4
                        className="text-xs font-semibold text-slate-800 line-clamp-2 leading-tight"
                        title={dish.name}
                      >
                        {dish.name}
                      </h4>
                    </div>

                    {/* 3. Price Line Directly Under Name in Exact Same Vertical Position on Every Card */}
                    <div className="h-6 flex items-center w-full mt-1.5">
                      {dish.hasPortions ? (
                        <div className="flex items-center gap-1 w-full h-full text-[10px] font-mono">
                          {/* Half Price Button - Light Neutral */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPortions(prev => ({ ...prev, [dish.code]: 'H' }));
                            }}
                            className={`h-full flex-1 px-1 rounded text-center flex items-center justify-center transition-colors cursor-pointer ${
                              isHalf
                                ? 'bg-slate-200 text-slate-900 font-bold border border-slate-400'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200/80 font-medium'
                            }`}
                            title="Half Portion (Press H)"
                          >
                            H: ₹{dish.halfRate}
                          </button>

                          {/* Full Price Button - Moliaan Brand Blue */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPortions(prev => ({ ...prev, [dish.code]: 'F' }));
                            }}
                            className={`h-full flex-1 px-1 rounded text-center flex items-center justify-center transition-colors cursor-pointer ${
                              !isHalf
                                ? 'bg-blue-600 text-white font-bold shadow-2xs'
                                : 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
                            }`}
                            title="Full Portion (Press F)"
                          >
                            F: ₹{dish.rate}
                          </button>
                        </div>
                      ) : (
                        /* Single Price Display - Identical Brand Blue Pill Style and Position as Full Price */
                        <div className="w-full h-full px-2 rounded text-[11px] font-mono font-bold flex items-center justify-center bg-blue-600 text-white shadow-2xs">
                          ₹{dish.rate}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        </div>

        {/* =======================================================================
         * PANEL 3: RIGHT PANEL (CONTROLS BAR + ORDER SUMMARY & CART - w-72 lg:w-[316px] shrink-0)
         * ======================================================================= */}
        <div className="w-72 lg:w-[316px] shrink-0 h-full flex flex-col bg-slate-50/90 overflow-visible relative">
          {/* Top Action Bar docked inside Right Panel so Left/Center boxes start flush at top */}
          <div className="px-2.5 py-1.5 bg-white border-b border-slate-200 shrink-0 relative z-30">
            {renderPosHeaderControls(true)}
          </div>

          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {isDelivery ? (
            /* Delivery Mode Panel */
            <>
              {/* Delivery Header Strip */}
              <div className="p-3 border-b border-slate-200 bg-white flex-shrink-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <Bike className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-black text-xs text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                        #{((deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') && deliveryExternalOrderId?.trim()) ? deliveryExternalOrderId.trim() : (deliveryOrderId || 'DEL-104')}
                      </span>
                      <span className={`text-[9px] font-bold border px-1.5 py-0.2 rounded-full ${
                        deliveryChannel === 'ZOMATO'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : deliveryChannel === 'SWIGGY'
                          ? 'bg-orange-50 text-orange-700 border-orange-200'
                          : deliveryChannel === 'PHONE'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {deliveryChannel === 'ZOMATO' ? 'Zomato' : deliveryChannel === 'SWIGGY' ? 'Swiggy' : deliveryChannel === 'PHONE' ? 'Phone Call' : 'Home Delivery'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                    <Clock className="w-3 h-3 text-rose-500" />
                    <span>{formatTimer(deliveryTimer)}</span>
                  </div>
                </div>

                {/* Delivery Order Source Selector: Direct, Phone Call, Zomato, Swiggy */}
                <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
                  {[
                    { id: 'DIRECT', label: 'Direct', activeClass: 'bg-blue-600 text-white shadow-2xs' },
                    { id: 'PHONE', label: 'Phone Call', activeClass: 'bg-indigo-600 text-white shadow-2xs' },
                    { id: 'ZOMATO', label: 'Zomato', activeClass: 'bg-rose-600 text-white shadow-2xs' },
                    { id: 'SWIGGY', label: 'Swiggy', activeClass: 'bg-orange-500 text-white shadow-2xs' }
                  ].map(ch => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectDeliveryChannel(ch.id)}
                      className={`py-1 px-1 rounded-md text-[10px] font-bold transition-all cursor-pointer truncate ${
                        deliveryChannel === ch.id
                          ? ch.activeClass
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>

                {/* 2-Tab Payment Mode Selector */}
                <div className="space-y-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setDeliveryPaymentStatus('ONLINE_PAID')}
                      className={`py-1 px-2 rounded-md text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        deliveryPaymentStatus === 'ONLINE_PAID'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${deliveryPaymentStatus === 'ONLINE_PAID' ? 'bg-white' : 'bg-emerald-500'}`} />
                      <span>ONLINE / PREPAID</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryPaymentStatus('COD')}
                      className={`py-1 px-2 rounded-md text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        deliveryPaymentStatus === 'COD'
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${deliveryPaymentStatus === 'COD' ? 'bg-white' : 'bg-amber-500'}`} />
                      <span>CASH ON DELIVERY (COD)</span>
                    </button>
                  </div>

                  {deliveryPaymentStatus === 'ONLINE_PAID' ? (
                    <div className="flex items-center justify-between gap-1.5 px-2 py-0.5 bg-emerald-50/90 border border-emerald-200 rounded-lg text-[10px]">
                      <div className="flex items-center gap-1 text-emerald-800 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>PAID (Prepaid UPI)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500 font-medium">Ref:</span>
                        <input
                          type="text"
                          value={deliveryTxnRef}
                          onChange={(e) => setDeliveryTxnRef(e.target.value)}
                          className="w-24 px-1 py-0.2 bg-white border border-emerald-300 rounded text-emerald-900 font-mono text-[9px] font-bold outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="UPI-Ref"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between px-2 py-0.5 bg-amber-50/90 border border-amber-200 rounded-lg text-[10px]">
                      <div className="flex items-center gap-1 text-amber-900 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>COLLECT CASH FROM RIDER</span>
                      </div>
                      <span className="font-mono font-black text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-300 text-[10px]">
                        DUE: ₹{calculations.grandTotal}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Customer / Aggregator Details Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-2.5 flex-shrink-0 m-3 my-1 space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    {deliveryChannel === 'PHONE' ? (
                      <Phone className="w-3.5 h-3.5 text-indigo-600" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-blue-600" />
                    )}
                    <span>
                      {deliveryChannel === 'ZOMATO'
                        ? 'Zomato Order Details'
                        : deliveryChannel === 'SWIGGY'
                        ? 'Swiggy Order Details'
                        : deliveryChannel === 'PHONE'
                        ? 'Phone Call Order'
                        : 'Customer Details'}
                    </span>
                  </div>
                  {(deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') ? (
                    <button
                      type="button"
                      onClick={() => {
                        const ch = deliveryChannel;
                        const sampleId = `${ch === 'ZOMATO' ? 'ZOM' : 'SWG'}-${Math.floor(1000 + Math.random() * 9000)}`;
                        window.dispatchEvent(new CustomEvent('moliaan_incoming_aggregator_order', {
                          detail: {
                            channel: ch,
                            externalOrderId: sampleId,
                            customerName: ch === 'ZOMATO' ? 'Aarav (Zomato)' : 'Neha (Swiggy)',
                            items: [
                              { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
                              { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 2 }
                            ]
                          }
                        }));
                      }}
                      className={`text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-2xs ${
                        deliveryChannel === 'ZOMATO' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-orange-500 hover:bg-orange-600'
                      }`}
                    >
                      <span>Test Incoming</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowCustomerSearchModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-2xs"
                    >
                      <Search className="w-2.5 h-2.5" />
                      <span>Select (F1)</span>
                    </button>
                  )}
                </div>

                {deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY' ? (
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    <input
                      type="text"
                      value={deliveryExternalOrderId}
                      onChange={(e) => setDeliveryExternalOrderId(e.target.value)}
                      placeholder={`${deliveryChannel === 'ZOMATO' ? 'Zomato' : 'Swiggy'} Order ID (e.g. #4821)`}
                      className="col-span-2 w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-mono font-semibold"
                    />
                    <input
                      type="text"
                      value={deliveryCustomerName}
                      onChange={(e) => setDeliveryCustomerName(e.target.value)}
                      placeholder="Customer Name (optional)"
                      className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <input
                      type="text"
                      value={deliveryCustomerPhone}
                      onChange={(e) => handleDeliveryPhoneChange(e.target.value)}
                      placeholder="Phone / PIN (optional)"
                      className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    <input
                      type="text"
                      value={deliveryCustomerPhone}
                      onChange={(e) => handleDeliveryPhoneChange(e.target.value)}
                      placeholder="Phone (10-digit auto-lookup)"
                      className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-mono font-medium"
                    />
                    <input
                      type="text"
                      value={deliveryCustomerName}
                      onChange={(e) => setDeliveryCustomerName(e.target.value)}
                      placeholder="Caller / Guest Name"
                      className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => handleDeliveryAddressChange(e.target.value)}
                      placeholder="Delivery Address"
                      className="col-span-2 w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <input
                      type="text"
                      value={deliveryLandmark}
                      onChange={(e) => setDeliveryLandmark(e.target.value)}
                      placeholder="Landmark / Call Note"
                      className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                    <select
                      value={deliveryRider}
                      onChange={(e) => setDeliveryRider(e.target.value)}
                      className="w-full text-[11px] px-1.5 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-700"
                    >
                      <option value="Deepak (Rider)">Deepak (Rider)</option>
                      <option value="Suresh (Rider)">Suresh (Rider)</option>
                      <option value="Vikram (Rider)">Vikram (Rider)</option>
                      <option value="Self Pickup">Self Pickup</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Cart items list in Delivery mode */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 divide-y divide-slate-100 no-scrollbar">
                {cartItems.map((item, cIdx) => (
                  <div
                    key={`${item.code}-${item.portion}`}
                    className="p-2.5 rounded-xl bg-white hover:bg-slate-50/90 border border-slate-200/80 shadow-2xs flex items-center justify-between gap-2 text-xs transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 truncate leading-tight text-xs">{item.name}</h4>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5">
                        {item.portion && item.portion !== 'Standard' && (
                          <span className="font-bold px-1.5 py-0.2 bg-blue-50 border border-blue-200 rounded text-blue-700 font-mono text-[9px]">
                            {item.portion}
                          </span>
                        )}
                        <span className="font-mono text-slate-600">₹{item.rate}</span>
                      </div>
                    </div>
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-2xs shrink-0">
                      <button type="button" onClick={() => handleUpdateQty(item.code, item.portion, -1)} className="w-5 h-5 flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 rounded cursor-pointer transition-colors">
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-mono font-bold text-slate-900">{item.qty}</span>
                      <button type="button" onClick={() => handleUpdateQty(item.code, item.portion, 1)} className="w-5 h-5 flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 rounded cursor-pointer transition-colors">
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-bold font-mono text-slate-900 w-12 text-right text-xs">₹{item.rate * item.qty}</span>
                      <button type="button" onClick={() => handleRemoveItem(item.code, item.portion)} className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer" title="Remove item">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sticky Billing Footer (Delivery) */}
              <div className="shrink-0 bg-slate-50/90 border-t border-slate-200 p-3.5 rounded-b-xl shadow-xs space-y-2.5">
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Cooking notes: Less spicy, extra sauce..."
                  className="h-8 text-xs bg-white border border-slate-200 rounded-lg px-2.5 w-full outline-none focus:border-blue-500 font-medium placeholder:text-slate-400 shadow-2xs"
                />

                <div className="space-y-1.5 text-xs bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Food Items Total:</span>
                    <span className="font-mono font-semibold text-slate-900">₹ {calculations.itemsTotal}</span>
                  </div>
                  <div className="flex justify-between items-center text-purple-700 font-medium">
                    <span className="flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-purple-600" />
                      <span>Packaging:</span>
                    </span>
                    <span className="font-mono font-bold">+ ₹ {calculations.packagingCharge}</span>
                  </div>
                  {deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY' ? (
                    <div className="flex justify-between items-center text-slate-700 bg-slate-50 px-2 py-0.5 rounded font-semibold border border-slate-200">
                      <span className="flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-slate-500" />
                        <span>{deliveryChannel === 'ZOMATO' ? 'Zomato Rider Pickup:' : 'Swiggy Rider Pickup:'}</span>
                      </span>
                      <span className="font-mono font-bold text-slate-600">₹ 0</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-semibold border border-emerald-100">
                      <span className="flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Doorstep Delivery:</span>
                      </span>
                      {isEditingDeliveryCharge ? (
                        <input
                          type="number"
                          min="0"
                          autoFocus
                          value={deliveryCharge}
                          onChange={(e) => setDeliveryCharge(Math.max(0, Number(e.target.value) || 0))}
                          onBlur={() => setIsEditingDeliveryCharge(false)}
                          onKeyDown={(e) => { if (e.key === 'Enter') setIsEditingDeliveryCharge(false); }}
                          className="w-16 px-1 py-0.2 bg-white border border-emerald-400 rounded text-right font-mono font-bold text-emerald-900 outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsEditingDeliveryCharge(true)}
                          title="Click to edit delivery fee"
                          className="font-mono font-bold hover:underline cursor-pointer"
                        >
                          + ₹ {calculations.deliveryFee}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex justify-between items-center text-slate-600">
                    <span>GST (5%):</span>
                    <span className="font-mono font-semibold text-slate-900">+ ₹ {calculations.gstAmount}</span>
                  </div>
                  <div className="flex items-center justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                    <span className="text-sm font-bold text-slate-800">Grand Total:</span>
                    <span className="text-xl font-black text-blue-900 tracking-tight font-mono">
                      ₹ {calculations.grandTotal}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Standard Order Panel (Dine-in, Room Service, Takeaway) */
            <>
              {/* Header Strip: Active Table badge + Running Order Timer */}
              {isTakeaway ? (
                <div className="p-3 border-b border-slate-200 bg-white space-y-2 shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-blue-600" />
                      <h3 className="font-bold text-xs text-slate-900">
                        Takeaway Order
                      </h3>
                      <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.2 rounded-full">
                        #{takeawayToken}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimer(takeawayTimer)}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Guest Name (optional)"
                      className="h-7 px-2 text-[11px] bg-slate-50 border border-slate-200 rounded-md outline-none focus:bg-white focus:border-blue-500"
                    />
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone No. (optional)"
                      className="h-7 px-2 text-[11px] bg-slate-50 border border-slate-200 rounded-md outline-none focus:bg-white focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>
              ) : orderMode === 'room-service' ? (
                <div className="p-3 border-b border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <h3 className="font-bold text-xs text-slate-900 whitespace-nowrap">
                      Order - Room {selectedRoom.id}
                    </h3>
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                      IRD
                    </span>
                    {cartItems.length > 0 && (() => {
                      const summary = getTableProgressSummary(cartItems);
                      if (summary.servedQty === 0) return null;
                      return (
                        <span className="px-1.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[9px] font-bold leading-none whitespace-nowrap">
                          {summary.servedQty}/{summary.totalQty} Served
                        </span>
                      );
                    })()}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-700 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-200 min-w-0 shadow-2xs">
                    <Bed className="w-3 h-3 text-blue-600 shrink-0" />
                    <span className="truncate">{selectedRoom.guest}</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-bold text-xs text-slate-900">
                      Order - {selectedTable.id}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      selectedTable.status === 'Available'
                        ? 'bg-slate-100 text-slate-600 border border-slate-200'
                        : selectedTable.status === 'Billed'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {selectedTable.status === 'Available' ? 'Available' : selectedTable.status === 'Billed' ? 'Billed' : `Running (${getTableGuests(selectedTable)}P)`}
                    </span>
                    {cartItems.length > 0 && (() => {
                      const summary = getTableProgressSummary(cartItems);
                      if (summary.servedQty === 0) return null;
                      return (
                        <span className="px-1.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[9px] font-bold leading-none">
                          {summary.servedQty}/{summary.totalQty} Served
                        </span>
                      );
                    })()}
                    {restoredDraftBadge && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-medium leading-none">
                        Draft
                      </span>
                    )}
                    {(selectedTable?.assignedRoom || selectedTable?.linkedGuestRoom) && (
                      <span className="px-1.5 py-0.2 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-[10px] flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-indigo-600" />
                        <span>Room {selectedTable.assignedRoom || selectedTable.linkedGuestRoom}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100 shrink-0">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimer(elapsedSeconds)}</span>
                  </div>
                </div>
              )}

              {/* Linked In-House Room Folio Banner */}
              {orderMode === 'dine-in' && (selectedTable?.assignedRoom || selectedTable?.linkedGuestRoom) && (
                <div className="mx-3 my-1 p-2 bg-indigo-50/90 border border-indigo-200 rounded-xl flex items-center justify-between text-xs shadow-2xs shrink-0">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="font-bold text-indigo-950 text-[11px]">Linked: Room {selectedTable.assignedRoom || selectedTable.linkedGuestRoom}</span>
                    <span className="text-[10px] text-indigo-700 font-medium font-sans">
                      ({selectedTable.guestName || 'In-House Guest'})
                    </span>
                  </div>
                  <span className="text-[9px] font-mono font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded border border-indigo-200">
                    Folio Bill
                  </span>
                </div>
              )}

              {/* Middle: Cart items list */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 divide-y divide-slate-100 no-scrollbar">
                {cartItems.length === 0 ? (
                  <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center p-4">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 mb-2 shadow-2xs">
                      <Utensils className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-700">No items in order</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Select from food catalog to add dishes.</p>
                  </div>
                ) : (
                  cartItems.map((item, cIdx) => {
                    const isFocused = activeZone === ZONE_CART && focusedCartIndex === cIdx;
                    const itemStatus = normalizeItemStatus(item.status, Boolean(item.kotId));
                    const isDraft = isDraftItem(item);
                    const showStatusBadge = orderMode === 'dine-in' || orderMode === 'room-service';
                    const statusBadgeConfig =
                      itemStatus === 'Served'
                        ? { label: '✓ Served', cls: 'bg-teal-50 text-teal-700 border-teal-200' }
                        : itemStatus === 'Ready'
                        ? { label: 'Ready', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                        : itemStatus === 'Preparing'
                        ? { label: 'Cooking', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
                        : itemStatus === 'New'
                        ? { label: 'Sent', cls: 'bg-blue-50 text-blue-700 border-blue-200' }
                        : { label: 'Unsent', cls: 'bg-slate-100 text-slate-600 border-slate-200' };

                    return (
                      <div
                        key={item.lineId || `${item.code}-${item.portion}-${cIdx}`}
                        id={`pos-cart-${cIdx}`}
                        data-pos-zone="cart"
                        data-pos-row={cIdx}
                        data-item-status={itemStatus}
                        tabIndex={0}
                        onClick={() => {
                          setActiveZone(ZONE_CART);
                          setFocusedCartIndex(cIdx);
                        }}
                        className={`p-2.5 rounded-xl border shadow-2xs flex items-center justify-between gap-2 text-xs transition-all ${
                          isFocused
                            ? 'ring-2 ring-blue-500 bg-blue-50/60 border-blue-400'
                            : itemStatus === 'Served' && showStatusBadge
                            ? 'bg-teal-50/25 border-teal-200/80 hover:bg-teal-50/40'
                            : 'bg-white border-slate-200/80 hover:bg-slate-50/90'
                        }`}
                      >
                        {/* Item Name, Portion & Kitchen/Served Status */}
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-slate-900 truncate leading-tight text-xs">{item.name}</h4>
                          <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-500 mt-0.5">
                            {item.portion && item.portion !== 'Standard' && (
                              <span className="font-bold px-1.5 py-0.2 bg-blue-50 border border-blue-200 rounded text-blue-700 font-mono text-[9px]">
                                {item.portion}
                              </span>
                            )}
                            <span className="font-mono text-slate-600">₹{item.rate}</span>
                            {showStatusBadge && (
                              <span className={`font-bold px-1.5 py-0.2 border rounded text-[9px] leading-tight ${statusBadgeConfig.cls}`}>
                                {statusBadgeConfig.label}
                              </span>
                            )}
                            {showStatusBadge && item.kotId && (
                              <span className="font-mono text-[9px] text-slate-400">
                                {item.kotId}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Stepper [- Qty +] */}
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-2xs shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateQty(item.code, item.portion, -1, item.lineId);
                            }}
                            disabled={!isDraft}
                            className={`w-5 h-5 flex items-center justify-center rounded transition-colors ${
                              isDraft
                                ? 'text-slate-600 hover:bg-white hover:text-slate-900 cursor-pointer'
                                : 'text-slate-300 cursor-not-allowed opacity-50'
                            }`}
                            title={isDraft ? 'Decrease' : `Sent in ${item.kotId} (${itemStatus})`}
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-mono font-bold text-slate-900">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateQty(item.code, item.portion, 1, item.lineId);
                            }}
                            className="w-5 h-5 flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 rounded cursor-pointer transition-colors"
                            title={isDraft ? 'Increase' : 'Order 1 more (adds to new KOT draft)'}
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>

                        {/* Line Total & Remove */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-bold font-mono text-slate-900 w-12 text-right text-xs">
                            ₹{item.rate * item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveItem(item.code, item.portion, item.lineId);
                            }}
                            disabled={!isDraft}
                            className={`p-1 rounded-md transition-colors ${
                              isDraft
                                ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                                : 'text-slate-300 cursor-not-allowed opacity-50'
                            }`}
                            title={isDraft ? 'Remove item' : `Sent in ${item.kotId} (${itemStatus})`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Bottom: Cohesive, elevated bottom summary card */}
              <div className="shrink-0 bg-slate-50/90 border-t border-slate-200 p-3.5 rounded-b-xl shadow-xs space-y-2.5">
                {/* Compact Note Input */}
                <input
                  type="text"
                  value={orderMode === 'room-service' ? deliveryInstructions : specialInstructions}
                  onChange={(e) => {
                    if (orderMode === 'room-service') {
                      setDeliveryInstructions(e.target.value);
                    } else {
                      setSpecialInstructions(e.target.value);
                    }
                  }}
                  placeholder="Cooking notes: less spicy, no onion, extra chutney..."
                  className="h-8 text-xs bg-white border border-slate-200 rounded-lg px-2.5 w-full outline-none focus:border-blue-500 font-medium placeholder:text-slate-400 shadow-2xs"
                />

                {/* Itemized Financial Breakdown */}
                <div className="space-y-1.5 text-xs bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-mono font-semibold text-slate-900">₹ {calculations.itemsTotal}</span>
                  </div>

                  <div className="flex justify-between items-center text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <span>Discount %:</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(e.target.value)}
                        className="w-10 h-5 px-1 text-center font-mono font-bold bg-slate-100 border border-slate-200 rounded outline-none text-[11px] focus:bg-white focus:border-blue-500"
                      />
                    </div>
                    <span className="font-mono font-semibold text-rose-600">
                      - ₹ {calculations.discountAmount}
                    </span>
                  </div>

                  {/* 1. Dine-In Service Charge (5%) */}
                  {(serviceMode === 'DINE_IN' || orderMode === 'dine-in') && (
                    <div className="flex justify-between items-center text-blue-700 font-medium">
                      <div className="flex items-center gap-1.5">
                        <span>Service Charge (5%):</span>
                        <button
                          type="button"
                          onClick={() => setIsServiceChargeEnabled(!isServiceChargeEnabled)}
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold transition-all cursor-pointer ${
                            isServiceChargeEnabled
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                              : 'bg-slate-200 text-slate-500 line-through'
                          }`}
                          title="Toggle 5% Service Charge"
                        >
                          {isServiceChargeEnabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      <span className="font-mono font-bold">+ ₹ {calculations.serviceChargeAmount}</span>
                    </div>
                  )}

                  {/* 2. Room Service Surcharge (+15%) */}
                  {(serviceMode === 'ROOM_SERVICE' || orderMode === 'room-service') && (
                    <div className="flex justify-between items-center text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-semibold border border-amber-200/60">
                      <span className="flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-amber-700" />
                        <span>Room Service (15%):</span>
                      </span>
                      <span className="font-mono font-bold">+ ₹ {calculations.roomServiceCharge}</span>
                    </div>
                  )}

                  {/* 3. Takeaway Packaging Fee (₹30, toggleable by cashier) */}
                  {(serviceMode === 'TAKEAWAY' || orderMode === 'takeaway') && (
                    <div className="flex justify-between items-center text-purple-700 font-medium bg-purple-50 px-2 py-0.5 rounded border border-purple-200/60">
                      <span className="flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-purple-600" />
                        <span>Packaging Fee (₹{takeawayPackagingCharge}):</span>
                        <button
                          type="button"
                          onClick={() => setIsPackagingFeeEnabled(prev => !prev)}
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold transition-all cursor-pointer ${
                            isPackagingFeeEnabled
                              ? 'bg-purple-600 text-white hover:bg-purple-700'
                              : 'bg-slate-200 text-slate-500 line-through hover:bg-slate-300'
                          }`}
                          title="Toggle Packaging Fee"
                        >
                          {isPackagingFeeEnabled ? 'ON' : 'OFF'}
                        </button>
                      </span>
                      <span className={`font-mono font-bold ${isPackagingFeeEnabled ? '' : 'line-through text-slate-400'}`}>
                        + ₹ {isPackagingFeeEnabled ? calculations.packagingCharge : 0}
                      </span>
                    </div>
                  )}

                  {/* 2b. Taxable Amount Clarity Row */}
                  {(calculations.serviceChargeAmount > 0 || calculations.packagingCharge > 0 || calculations.roomServiceCharge > 0) && (
                    <div className="flex justify-between items-center text-slate-500 text-[10px] bg-slate-50 px-2 py-0.5 rounded border border-slate-200/60 font-mono">
                      <span className="flex items-center gap-1">
                        <span>Taxable Base (incl. surcharges):</span>
                      </span>
                      <span className="font-semibold text-slate-700">₹ {calculations.taxableAmount}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-600">
                    <span>Taxes (GST 5%):</span>
                    <span className="font-mono font-semibold text-slate-900">+ ₹ {calculations.taxes}</span>
                  </div>

                  {/* Highlighted Solid Grand Total Row */}
                  <div className="flex items-center justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                    <span className="text-sm font-bold text-slate-800">Grand Total:</span>
                    <span className="text-xl font-black text-blue-900 tracking-tight font-mono">
                      ₹ {calculations.grandTotal}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
          </div>
        </div>
      </div>
      )}

      {/* =========================================================================
       * 3. BOTTOM FIXED ACTION DOCK: 6 Buttons Always Visible Without Scrolling
       * ========================================================================= */}
      {orderMode !== 'orders' && (
        <footer className="w-full bg-white border-t border-slate-200 px-4 py-2 shrink-0 mb-0 z-20 select-none">
          <div className="flex items-center justify-between gap-3 w-full">
            {/* Cluster 1: Routine Operations (Hold, Kitchen, Print, Save) */}
            <div className="flex-1 grid grid-cols-4 gap-2 min-w-0">
              {/* 1. Hold Bill (F3) - Amber */}
              <button
                type="button"
                data-pos-zone="footer"
                data-pos-col="0"
                tabIndex={0}
                onClick={handleHoldBill}
                className="h-10 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-semibold px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs whitespace-nowrap"
                title={
                  orderMode === 'takeaway'
                    ? 'Put this takeaway order on hold for now (F3)'
                    : orderMode === 'room-service'
                    ? 'Save this room order on hold and come back later (F3)'
                    : orderMode === 'delivery'
                    ? 'Put this delivery order on hold for now (F3)'
                    : 'Put this table order on hold for now (F3)'
                }
              >
                <PauseCircle className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="truncate">
                  {orderMode === 'takeaway' ? 'Hold Token' : orderMode === 'room-service' ? 'Hold Room' : orderMode === 'delivery' ? 'Hold Delivery' : 'Hold Bill'}
                </span>
                <span className="text-[10px] font-mono text-amber-100 font-bold ml-0.5">F3</span>
              </button>

              {/* 2. Send to Kitchen (F4) - Moliaan Brand Blue */}
              <button
                type="button"
                data-pos-zone="footer"
                data-pos-col="1"
                tabIndex={0}
                onClick={handleSendToKitchen}
                className="h-10 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-blue-600 shadow-2xs whitespace-nowrap"
                title="Send these items to the kitchen screen so they start cooking (F4)"
              >
                <ChefHat className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="truncate">Send to Kitchen</span>
                <span className="text-[10px] font-mono text-blue-100 font-bold ml-0.5">F4</span>
              </button>

              {/* 3. Print Bill (F5) - Neutral Grey */}
              <button
                type="button"
                data-pos-zone="footer"
                data-pos-col="2"
                tabIndex={0}
                onClick={handlePrintBill}
                className="h-10 bg-slate-700 hover:bg-slate-800 active:bg-slate-900 text-white font-semibold px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-slate-700 shadow-2xs whitespace-nowrap"
                title="Print a rough bill for the guest to check before paying (F5)"
              >
                <Printer className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="truncate">Print Bill</span>
                <span className="text-[10px] font-mono text-slate-300 font-bold ml-0.5">F5</span>
              </button>

              {/* 4. Save Order (F6) - Emerald Green */}
              <button
                type="button"
                data-pos-zone="footer"
                data-pos-col="3"
                tabIndex={0}
                onClick={handleSaveRunningOrder}
                className="h-10 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-emerald-600 shadow-2xs whitespace-nowrap"
                title={
                  orderMode === 'takeaway'
                    ? 'Save takeaway order and get a token number (F6)'
                    : orderMode === 'room-service'
                    ? 'Save this order to the room without taking payment yet (F6)'
                    : orderMode === 'delivery'
                    ? 'Save this delivery order without taking payment yet (F6)'
                    : 'Save changes to this table order (F6)'
                }
              >
                <Check className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="truncate">
                  {orderMode === 'takeaway'
                    ? 'Generate Token'
                    : orderMode === 'room-service'
                    ? 'Save to Room'
                    : orderMode === 'delivery'
                    ? 'Save Delivery'
                    : 'Save Order'}
                </span>
                <span className="text-[10px] font-mono text-emerald-100 font-bold ml-0.5">F6</span>
              </button>
            </div>

            {/* Subtle Divider */}
            <div className="h-6 w-px bg-slate-200 shrink-0 hidden md:block" />

            {/* Cluster 2: Settlement Actions (Add to Room & Pay & Print) */}
            <div className="grid grid-cols-2 gap-2 shrink-0 w-72 lg:w-80">
              {/* 5. Add to Room (F7) - Purple */}
              {(() => {
                const isProhibited = orderMode === 'delivery' || orderMode === 'takeaway';
                const linkedRoom = selectedTable?.assignedRoom || selectedTable?.roomNo || selectedTable?.roomNumber || selectedTable?.linkedGuestRoom;

                if (isProhibited) {
                  return (
                    <button
                      type="button"
                      data-pos-zone="footer"
                      data-pos-col="4"
                      disabled
                      tabIndex={-1}
                      className="h-10 bg-slate-100 border border-slate-200 text-slate-400 font-medium px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 opacity-50 pointer-events-none cursor-not-allowed whitespace-nowrap outline-none"
                      title="Not applicable for Delivery / Takeaway"
                    >
                      <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">Add to Room</span>
                      <span className="text-[10px] font-mono text-slate-400 font-normal ml-0.5">F7</span>
                    </button>
                  );
                }

                return (
                  <button
                    type="button"
                    data-pos-zone="footer"
                    data-pos-col="4"
                    tabIndex={0}
                    onClick={handleOpenPostRoomModal}
                    className="h-10 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-purple-600 shadow-2xs whitespace-nowrap"
                    title={
                      orderMode === 'dine-in'
                        ? linkedRoom
                          ? `Add this food bill to Room ${linkedRoom} checkout bill (F7)`
                          : 'Pick a hotel room and add this bill to their checkout (F7)'
                        : `Add this food bill to Room ${selectedRoomId} checkout bill (pay at checkout) (F7)`
                    }
                  >
                    <Building2 className="w-3.5 h-3.5 shrink-0 text-white" />
                    <span className="truncate">
                      {orderMode === 'dine-in' && linkedRoom ? `Room ${linkedRoom}` : 'Add to Room'}
                    </span>
                    <span className="text-[10px] font-mono text-purple-100 font-bold ml-0.5">F7</span>
                  </button>
                );
              })()}

              {/* 6. Pay & Print (F8) - Strong Red */}
              <button
                type="button"
                data-pos-zone="footer"
                data-pos-col="5"
                tabIndex={0}
                onClick={handlePayAndPrint}
                className="h-10 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-[0.98] outline-none focus:ring-2 focus:ring-red-600 whitespace-nowrap"
                title={
                  orderMode === 'delivery'
                    ? (deliveryPaymentStatus === 'ONLINE_PAID' ? 'Mark online paid order as done (F8)' : 'Collect cash on delivery and close order (F8)')
                    : 'Take payment right now and print the final bill (F8)'
                }
              >
                <Receipt className="w-4 h-4 shrink-0 text-white" />
                <span className="truncate">
                  {orderMode === 'delivery'
                    ? (deliveryPaymentStatus === 'ONLINE_PAID' ? 'Settle & Close' : 'Settle COD')
                    : 'Pay & Print'}
                </span>
                <span className="text-[10px] font-mono text-red-100 font-bold ml-0.5">F8</span>
              </button>
            </div>
          </div>
        </footer>
      )}
      </div>

      {/* =========================================================================
       * MODAL 1: SETTLE & PRINT BILL (F8)
       * ========================================================================= */}
      {showSettleModal && (() => {
        const tenderedNum = parseFloat(tenderCash);
        const isCashShort = paymentMode === 'Cash' && tenderCash !== '' && !Number.isNaN(tenderedNum) && tenderedNum < calculations.grandTotal;
        const cashShortBy = isCashShort ? Math.max(0, calculations.grandTotal - tenderedNum) : 0;
        const quickDenominations = [
          calculations.grandTotal,
          ...[500, 1000, 2000].filter(v => v > calculations.grandTotal)
        ].slice(0, 4);
        const selectedSettleRoom = occupiedRoomSelectOptions.find(o => String(o.value) === String(settleRoomId)) || null;
        const currentRoomBal = selectedSettleRoom ? Number(getRoomFolioBalance ? getRoomFolioBalance(selectedSettleRoom.value) : (selectedSettleRoom.balance || 0)) : 0;

        return (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSettleModal(false);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-lg w-full overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/60">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 border border-blue-200/60 flex items-center justify-center shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-tight">
                    {orderMode === 'room-service'
                      ? `Direct Settle · Room ${selectedRoom.id} (${selectedRoom.guest})`
                      : orderMode === 'takeaway'
                      ? `Pay & Print Bill · Takeaway (${customerName || 'Walk-in'})`
                      : orderMode === 'delivery'
                      ? `Pay & Print Bill · Delivery #${deliveryOrderId || 'DEL-104'}`
                      : `Pay & Print Bill · Table ${selectedTable.id}`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Grand Total: <span className="font-semibold text-slate-700">₹ {calculations.grandTotal}</span> · {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} · Mode: {orderMode === 'room-service' ? 'In-Room Dining' : orderMode === 'takeaway' ? 'Takeaway' : orderMode === 'delivery' ? 'Delivery' : 'Dine-In'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSettleModal(false)}
                aria-label="Close payment modal"
                className="text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 p-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Total Payable Summary Banner */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white p-4 rounded-xl border border-slate-800 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Total Payable</p>
                  <p className="text-3xl font-black text-amber-400 tabular-nums mt-0.5 leading-none">
                    ₹ {calculations.grandTotal}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-300 space-y-1 tabular-nums">
                  <p>
                    <span className="text-slate-400">Items:</span>{' '}
                    <span className="font-semibold text-white">₹ {calculations.itemsTotal}</span>
                  </p>
                  {calculations.discountAmount > 0 && (
                    <p className="text-emerald-400">
                      Discount ({discountPercent}%): -₹ {calculations.discountAmount}
                    </p>
                  )}
                  <p>
                    <span className="text-slate-400">
                      {orderMode === 'room-service'
                        ? 'Surcharge & Tax:'
                        : orderMode === 'delivery'
                        ? 'Packing, Delivery & Tax:'
                        : orderMode === 'takeaway'
                        ? 'Packing & Tax:'
                        : 'Tax & Service:'}
                    </span>{' '}
                    <span className="font-semibold text-white">
                      ₹ {orderMode === 'room-service'
                        ? calculations.roomServiceCharge + calculations.gstAmount
                        : orderMode === 'delivery'
                        ? calculations.packagingCharge + calculations.deliveryFee + calculations.gstAmount
                        : orderMode === 'takeaway'
                        ? calculations.packagingCharge + calculations.gstAmount
                        : calculations.serviceChargeAmount + calculations.gstAmount}
                    </span>
                  </p>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { id: 'Cash', label: 'Cash', icon: Banknote },
                  { id: 'UPI', label: 'UPI', icon: QrCode },
                  { id: 'Card', label: 'Card', icon: CreditCard },
                  { id: 'Room', label: 'Room', icon: Bed }
                ].map(mode => {
                  const isActive = paymentMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setPaymentMode(mode.id);
                        setSettleError('');
                      }}
                      className={`py-2.5 px-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/90 text-blue-700 font-bold ring-2 ring-blue-600/15 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 font-medium hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <mode.icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                      <span className="text-xs">{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: CASH TENDER */}
              {paymentMode === 'Cash' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">Cash Tendered (₹)</span>
                      <span className="text-[11px] font-medium text-slate-400">Quick select</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {quickDenominations.map((amt, idx) => {
                        const isSelected = Number(tenderCash) === amt;
                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => {
                              setTenderCash(String(amt));
                              setSettleError('');
                            }}
                            className={`text-xs font-semibold font-mono py-2 px-2 rounded-lg border text-center transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100/70'
                            }`}
                          >
                            {idx === 0 ? `Exact ₹${amt}` : `₹${amt}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-sm font-mono font-bold text-slate-400 select-none">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={tenderCash}
                      onChange={(e) => {
                        setTenderCash(e.target.value);
                        if (settleError) setSettleError('');
                      }}
                      placeholder={`Enter cash amount (Min: ₹${calculations.grandTotal})`}
                      className={`w-full text-sm font-mono font-bold pl-8 pr-16 py-2.5 bg-white border rounded-xl outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                        isCashShort
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20 text-rose-700'
                          : 'border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-slate-900'
                      }`}
                    />
                    {tenderCash !== '' && (
                      <button
                        type="button"
                        onClick={() => setTenderCash('')}
                        className="absolute right-2.5 text-[11px] font-semibold text-slate-400 hover:text-slate-700 px-1.5 py-0.5 rounded cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/80">
                    {isCashShort ? (
                      <>
                        <span className="text-rose-600 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Shortfall:
                        </span>
                        <span className="font-bold font-mono text-rose-600 text-sm">
                          Short by ₹ {cashShortBy}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-slate-600 font-medium">Change Due:</span>
                        <div className="flex items-center gap-2">
                          {cashChange === 0 && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              Exact Amount
                            </span>
                          )}
                          <span className="font-bold font-mono text-emerald-700 text-sm">
                            ₹ {cashChange}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: UPI QR & UTR */}
              {paymentMode === 'UPI' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl flex items-start gap-4">
                  <div className="bg-white border border-slate-200 p-2 rounded-xl shadow-2xs shrink-0 flex flex-col items-center gap-1">
                    {/* Crisp deterministic 15x15 QR matrix SVG */}
                    <svg viewBox="0 0 15 15" className="w-20 h-20 text-slate-900" shapeRendering="crispEdges">
                      <rect width="15" height="15" fill="white" />
                      {/* Top-left finder */}
                      <path d="M0,0 h5 v5 h-5 z M1,1 v3 h3 v-3 z M2,2 h1 v1 h-1 z" fill="currentColor" fillRule="evenodd" />
                      {/* Top-right finder */}
                      <path d="M10,0 h5 v5 h-5 z M11,1 v3 h3 v-3 z M12,2 h1 v1 h-1 z" fill="currentColor" fillRule="evenodd" />
                      {/* Bottom-left finder */}
                      <path d="M0,10 h5 v5 h-5 z M1,11 v3 h3 v-3 z M2,12 h1 v1 h-1 z" fill="currentColor" fillRule="evenodd" />
                      {/* Deterministic data modules */}
                      {Array.from({ length: 15 * 15 }).map((_, idx) => {
                        const r = Math.floor(idx / 15);
                        const c = idx % 15;
                        const inFinder = (r < 6 && c < 6) || (r < 6 && c > 8) || (r > 8 && c < 6);
                        if (inFinder) return null;
                        const seed = (r * 31 + c * 17 + Number(calculations.grandTotal || 0)) % 7;
                        if (seed === 0 || seed === 2 || seed === 5) {
                          return <rect key={idx} x={c} y={r} width="1" height="1" fill="currentColor" />;
                        }
                        return null;
                      })}
                    </svg>
                    <span className="text-[9px] font-bold tracking-wider uppercase text-slate-500">Scan to Pay</span>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">Moliaan Hotel UPI</p>
                        <p className="text-[11px] font-mono text-slate-500 truncate">moliaan.hotel@icici</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          try { navigator.clipboard?.writeText('moliaan.hotel@icici'); } catch (e) {}
                          setUpiCopied(true);
                          setTimeout(() => setUpiCopied(false), 1800);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {upiCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{upiCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between bg-blue-50/70 border border-blue-200/70 rounded-lg px-2.5 py-1.5">
                      <span className="text-[11px] font-medium text-blue-800">Payable Amount</span>
                      <span className="text-xs font-mono font-bold text-blue-700">₹ {calculations.grandTotal}</span>
                    </div>

                    <div>
                      <input
                        type="text"
                        value={upiRef}
                        onChange={(e) => setUpiRef(e.target.value)}
                        placeholder="UPI Ref / UTR No. (optional, e.g. 432819...)"
                        className="w-full text-xs font-mono px-2.5 py-2 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: CARD PAYMENT */}
              {paymentMode === 'Card' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-700">Card Network</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {['Visa / MC', 'RuPay', 'Amex', 'Debit'].map(net => (
                        <button
                          key={net}
                          type="button"
                          onClick={() => setCardNetwork(net)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                            cardNetwork === net
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {net}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Last 4 Digits</label>
                      <input
                        type="text"
                        maxLength={4}
                        value={cardLast4}
                        onChange={(e) => {
                          setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4));
                          if (settleError) setSettleError('');
                        }}
                        placeholder="e.g. 4821"
                        className="w-full text-xs font-mono font-bold px-2.5 py-2 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Auth / Slip Code</label>
                      <input
                        type="text"
                        value={cardAuthCode}
                        onChange={(e) => setCardAuthCode(e.target.value)}
                        placeholder="e.g. 649201"
                        className="w-full text-xs font-mono px-2.5 py-2 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">EDC Terminal</label>
                      <select
                        value={cardTerminal}
                        onChange={(e) => setCardTerminal(e.target.value)}
                        className="w-full text-xs font-medium px-2 py-2 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none cursor-pointer"
                      >
                        <option value="Pine Labs #1">Pine Labs #1</option>
                        <option value="HDFC EDC">HDFC EDC</option>
                        <option value="Razorpay POS">Razorpay POS</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: POST TO ROOM FOLIO */}
              {paymentMode === 'Room' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Charge to In-House Room Folio</span>
                    <span className="text-[11px] font-semibold text-blue-600">
                      {occupiedRoomSelectOptions.length} occupied {occupiedRoomSelectOptions.length === 1 ? 'room' : 'rooms'}
                    </span>
                  </div>

                  {occupiedRoomSelectOptions.length === 0 ? (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>No checked-in / occupied rooms found. Check in a guest first to post to a room folio.</span>
                    </div>
                  ) : (
                    <>
                      <select
                        value={settleRoomId}
                        onChange={(e) => {
                          setSettleRoomId(e.target.value);
                          if (settleError) setSettleError('');
                        }}
                        className="w-full text-xs font-semibold px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none cursor-pointer"
                      >
                        {occupiedRoomSelectOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label || `Room ${opt.value} — ${opt.guest || 'Guest'}`}
                          </option>
                        ))}
                      </select>

                      {selectedSettleRoom && (
                        <div className="grid grid-cols-3 gap-2 bg-white border border-slate-200 rounded-lg p-2.5 text-xs">
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-semibold">Guest</p>
                            <p className="font-bold text-slate-800 truncate">{selectedSettleRoom.guest || 'In-House Guest'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-semibold">Current Folio</p>
                            <p className="font-mono font-bold text-slate-700">₹ {currentRoomBal}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-slate-400 uppercase font-semibold">New Balance</p>
                            <p className="font-mono font-bold text-blue-700">₹ {currentRoomBal + calculations.grandTotal}</p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Validation Error Banner */}
              {settleError && (
                <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{settleError}</span>
                </div>
              )}

              {/* Print Receipt Toggle */}
              <label className="flex items-center justify-between text-xs text-slate-600 px-1 cursor-pointer select-none">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={printOnSettle}
                    onChange={(e) => setPrintOnSettle(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="font-medium">Print 80mm thermal receipt on confirmation</span>
                </span>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Auto-syncs stock & ledger
                </span>
              </label>

              {/* Footer Actions */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  data-settle-cancel="true"
                  onClick={() => setShowSettleModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 transition-colors cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSettlement}
                  disabled={isCashShort || (paymentMode === 'Room' && occupiedRoomSelectOptions.length === 0)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold flex-1 flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{paymentMode === 'Room' ? 'Post to Room & Print (Enter)' : 'Confirm Pay & Print (Enter)'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* =========================================================================
       * MODAL 2: BILL / PRINT PREVIEW (F5) - NATIVE 80MM THERMAL RECEIPT
       * ========================================================================= */}
      {showBillPrintModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #printable-pos-bill, #printable-pos-bill * {
                  visibility: visible !important;
                }
                #printable-pos-bill {
                  position: fixed !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 80mm !important;
                  margin: 0 !important;
                  padding: 8px !important;
                  background: white !important;
                  color: black !important;
                  box-shadow: none !important;
                  border: none !important;
                  z-index: 999999 !important;
                }
              }
            `}</style>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {isDelivery ? 'Delivery Dispatch Slip (80mm)' : 'Guest Invoice Check'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {orderMode === 'room-service'
                      ? `Room ${selectedRoom.id} (IRD Receipt)`
                      : isTakeaway
                      ? `Takeaway Order - ${customerName} (${customerPhone || 'Walk-in'})`
                      : isDelivery
                      ? `#${deliveryOrderId || 'DEL-104'} • ${deliveryCustomerName} (${deliveryCustomerPhone})`
                      : `Table ${selectedTable.id}${guestName?.trim() ? ` · ${guestName.trim()}` : ''} Receipt`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBillPrintModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div id="printable-pos-bill" className="bg-[#fffef0] border border-dashed border-slate-300 p-4 font-mono text-xs text-slate-800 space-y-2 rounded shadow-inner">
              <div className="text-center pb-2 border-b border-dashed border-slate-300">
                <p className="font-bold text-sm">MOLIAAN HOTEL & RESTAURANT</p>
                <p className="text-[10px] text-slate-500 uppercase">
                  {orderMode === 'room-service'
                    ? 'IN-ROOM DINING (IRD) TAX INVOICE'
                    : isTakeaway
                    ? 'TAKEAWAY / PARCEL TAX INVOICE'
                    : isDelivery
                    ? `${deliveryChannel === 'ZOMATO' ? 'ZOMATO' : deliveryChannel === 'SWIGGY' ? 'SWIGGY' : deliveryChannel === 'PHONE' ? 'PHONE CALL' : 'HOME'} DELIVERY TAX INVOICE & DISPATCH SLIP`
                    : 'TAX INVOICE / GUEST CHECK'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {orderMode === 'room-service'
                    ? `ROOM: ${selectedRoom.id} (${selectedRoom.guest}) · RUNNER: ${selectedRunner}`
                    : isTakeaway
                    ? `CUSTOMER: ${customerName} (${customerPhone || 'Walk-in'}) · CASHIER: Manoj`
                    : isDelivery
                    ? `ORDER: #${((deliveryChannel === 'ZOMATO' || deliveryChannel === 'SWIGGY') && deliveryExternalOrderId?.trim()) ? deliveryExternalOrderId.trim() : (deliveryOrderId || 'DEL-104')} • ${deliveryChannel === 'ZOMATO' ? 'Zomato Rider Pickup' : deliveryChannel === 'SWIGGY' ? 'Swiggy Rider Pickup' : `RIDER: ${deliveryRider || 'Deepak (Rider)'}`}`
                    : `TABLE: ${selectedTable.id} · WAITER: ${tableWaiter || selectedTable.steward || 'Staff'}${guestName?.trim() ? ` · GUEST: ${guestName.trim()}${guestPhone ? ` (${guestPhone})` : ''}` : ''}`}
                </p>
                {isDelivery && (
                  <div className="text-[10px] space-y-0.5 mt-1.5 pt-1.5 border-t border-dashed border-slate-300 text-left">
                    <p><span className="font-bold">SOURCE:</span> {deliveryChannel === 'ZOMATO' ? 'Zomato' : deliveryChannel === 'SWIGGY' ? 'Swiggy' : deliveryChannel === 'PHONE' ? 'Phone Call Order' : 'Direct Home Delivery'}</p>
                    {(deliveryCustomerName || deliveryCustomerPhone) && (
                      <p><span className="font-bold">CUSTOMER:</span> {deliveryCustomerName || 'Guest'} {deliveryCustomerPhone ? `(${deliveryCustomerPhone})` : ''}</p>
                    )}
                    {deliveryAddress && (
                      <p className="leading-tight"><span className="font-bold">ADDRESS:</span> {deliveryAddress}{deliveryLandmark ? ` (${deliveryLandmark})` : ''}</p>
                    )}
                    {deliveryChannel !== 'ZOMATO' && deliveryChannel !== 'SWIGGY' && (
                      <p><span className="font-bold">ROUTE:</span> ~{deliveryDistanceKm} km • ETA: ~{deliveryEstimatedMins} mins</p>
                    )}
                    <p className="font-bold pt-0.5">
                      {deliveryPaymentStatus === 'ONLINE_PAID' ? (
                        <span className="text-emerald-700">PAYMENT: PREPAID ONLINE ({deliveryTxnRef})</span>
                      ) : (
                        <span className="text-amber-800">PAYMENT: CASH ON DELIVERY (COLLECT: ₹{calculations.grandTotal})</span>
                      )}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1 py-1">
                {cartItems.map((it, idx) => (
                  <div key={it.lineId || idx} className="flex justify-between text-xs">
                    <span>{it.qty}x {it.name}{it.portion && it.portion !== 'Standard' ? ` (${it.portion})` : ''}</span>
                    <span>₹{it.qty * it.rate}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-dashed border-slate-300 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Items Total:</span>
                  <span>₹{calculations.itemsTotal}</span>
                </div>
                {calculations.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount ({discountPercent}%):</span>
                    <span>-₹{calculations.discountAmount}</span>
                  </div>
                )}
                {calculations.serviceChargeAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Service Charge (5%):</span>
                    <span>₹{calculations.serviceChargeAmount}</span>
                  </div>
                )}
                {calculations.roomServiceCharge > 0 && (
                  <div className="flex justify-between">
                    <span>Room Delivery Surcharge (+15%):</span>
                    <span>₹{calculations.roomServiceCharge}</span>
                  </div>
                )}
                {calculations.packagingCharge > 0 && (
                  <div className="flex justify-between">
                    <span>Food Packaging Fee:</span>
                    <span>₹{calculations.packagingCharge}</span>
                  </div>
                )}
                {calculations.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Doorstep Delivery Fee:</span>
                    <span>₹{calculations.deliveryFee}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST (5%):</span>
                  <span>₹{calculations.taxes}</span>
                </div>
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-dashed border-slate-300">
                  <span>GRAND TOTAL:</span>
                  <span>₹{calculations.grandTotal}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBillPrintModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={() => {
                  // Try iframe injection first (bypasses popup blockers & SPA print quirks)
                  const receiptEl = document.getElementById('printable-pos-bill');
                  if (receiptEl) {
                    try {
                      const existingFrame = document.getElementById('moliaan-pos-print-frame');
                      if (existingFrame) existingFrame.remove();
                      const iframe = document.createElement('iframe');
                      iframe.id = 'moliaan-pos-print-frame';
                      iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:80mm;height:297mm;border:none;z-index:-9999;opacity:0.01;pointer-events:none;';
                      document.body.appendChild(iframe);
                      const doc = iframe.contentWindow.document;
                      doc.open();
                      doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
                        @page{size:80mm auto;margin:4mm;}
                        *{box-sizing:border-box;margin:0;padding:0;font-family:monospace;}
                        body{font-size:11px;line-height:1.4;color:#000;background:#fff;padding:6px;}
                      </style></head><body>${receiptEl.innerHTML}</body></html>`);
                      doc.close();
                      iframe.contentWindow.focus();
                      iframe.contentWindow.print();
                      setTimeout(() => { try { iframe.remove(); } catch(e) {} }, 90000);
                    } catch (err) {
                      // Fallback to direct window.print() if iframe blocked
                      window.print();
                    }
                  } else {
                    // Fallback: direct window.print() using @media print CSS isolation
                    window.print();
                  }
                  notify?.(
                    isDelivery
                      ? `ℹ Thermal Print Sent to Receipt Printer for #${deliveryOrderId || 'DEL-104'}`
                      : 'ℹ Thermal Print Sent to Receipt Printer',
                    'info'
                  );
                  setShowBillPrintModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Thermal Slip (80mm)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * LEGACY MODALS 3 & 4 REPLACED BY UNIFIED RUNNING & HELD ORDERS DRAWER (Alt+O)
       * ========================================================================= */}
            {/* =========================================================================
       * MODAL 5: CUSTOMER SEARCH & SELECTION MODAL (F1 in Delivery Mode)
       * ========================================================================= */}
      {showCustomerSearchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Search Customer Database</h3>
                  <p className="text-xs text-slate-500">Quick lookup by Name, Phone, or Street Address (F1)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomerSearchModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                autoFocus
                value={customerSearchQuery}
                onChange={(e) => setCustomerSearchQuery(e.target.value)}
                placeholder="Search by customer name, phone number or landmark..."
                className="w-full text-xs pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-800"
              />
              {customerSearchQuery && (
                <button
                  type="button"
                  onClick={() => setCustomerSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Customer List */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {savedDeliveryCustomers.filter(c => {
                if (!customerSearchQuery.trim()) return true;
                const q = customerSearchQuery.toLowerCase();
                return (
                  c.name.toLowerCase().includes(q) ||
                  c.phone.includes(q) ||
                  c.address.toLowerCase().includes(q) ||
                  c.landmark.toLowerCase().includes(q)
                );
              }).length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  No customers found matching "{customerSearchQuery}".
                </div>
              ) : (
                savedDeliveryCustomers.filter(c => {
                  if (!customerSearchQuery.trim()) return true;
                  const q = customerSearchQuery.toLowerCase();
                  return (
                    c.name.toLowerCase().includes(q) ||
                    c.phone.includes(q) ||
                    c.address.toLowerCase().includes(q) ||
                    c.landmark.toLowerCase().includes(q)
                  );
                }).map((cust, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 hover:bg-blue-50/50 border border-slate-200 rounded-xl flex items-center justify-between transition-colors cursor-pointer group"
                    onClick={() => handleSelectCustomer(cust)}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 group-hover:text-blue-700">{cust.name}</span>
                        <span className="text-[10px] font-mono font-medium text-slate-500 bg-white border border-slate-200 px-1.5 py-0.2 rounded">
                          {cust.phone}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 truncate max-w-sm">
                        {cust.address}
                      </p>
                      <p className="text-[10px] text-amber-600 font-medium">
                        ★ Landmark: {cust.landmark}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="bg-blue-600 group-hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs transition-colors flex-shrink-0"
                    >
                      Select
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-400">
                Press <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono text-slate-600">Esc</kbd> to cancel
              </span>
              <button
                type="button"
                onClick={() => setShowCustomerSearchModal(false)}
                className="py-1.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * SLIDE-OVER DRAWER: RUNNING & HELD ORDERS QUEUE (Alt+O)
       * ========================================================================= */}
      {isOrdersDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden select-none">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsOrdersDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md md:max-w-lg bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200 h-full">
              {/* Drawer Header */}
              <div className="px-5 py-3.5 border-b border-slate-200/90 flex items-center justify-between bg-slate-50/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
                    <ListOrdered className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">Running & Held Orders</h3>
                      <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded">
                        Alt+O
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">Inspect live floor orders and resume parked held bills</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOrdersDrawerOpen(false);
                      handleSwitchOrderMode('orders');
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-blue-600 hover:bg-blue-50 border border-blue-200 transition-colors cursor-pointer"
                    title="Switch to full 2-panel Live Orders Console"
                  >
                    Full Console
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOrdersDrawerOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Close Drawer (Esc)"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-Tab Selector: HELD vs RUNNING */}
              <div className="p-3 bg-slate-100/70 border-b border-slate-200">
                <div className="grid grid-cols-2 gap-2 bg-slate-200/60 p-1 rounded-xl">
                  {/* Tab 1: Held Orders */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDrawerTab('HELD');
                      setHighlightedOrderIndex(0);
                    }}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      activeDrawerTab === 'HELD'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <PauseCircle className={`w-3.5 h-3.5 ${activeDrawerTab === 'HELD' ? 'text-amber-600' : 'text-slate-400'}`} />
                    <span>Held Orders</span>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                      activeDrawerTab === 'HELD' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {heldOrders.length}
                    </span>
                    <kbd className="hidden sm:inline font-mono text-[9px] text-slate-400 bg-slate-100 px-1 rounded">
                      Tab
                    </kbd>
                  </button>

                  {/* Tab 2: Running Orders */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDrawerTab('RUNNING');
                      setHighlightedOrderIndex(0);
                    }}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      activeDrawerTab === 'RUNNING'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Clock className={`w-3.5 h-3.5 ${activeDrawerTab === 'RUNNING' ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>Running Orders</span>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                      activeDrawerTab === 'RUNNING' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {ordersList.length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Drawer Content Area with Internal Scroll */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                {activeDrawerTab === 'HELD' ? (
                  // HELD ORDERS TAB CONTENT
                  heldOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3 border border-amber-200">
                        <PauseCircle className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">No Held Orders in Memory</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-xs">
                        Press <kbd className="font-mono bg-slate-100 border border-slate-200 px-1 py-0.5 rounded font-bold text-slate-700">F3</kbd> in active cart to temporarily park an order and serve another customer.
                      </p>
                    </div>
                  ) : (
                    heldOrders.map((order, idx) => {
                      const isHighlighted = idx === highlightedOrderIndex;
                      const itemsPreview = (order.items || [])
                        .map(i => `${i.qty}x ${i.name}`)
                        .join(', ') || 'Assorted meals';

                      return (
                        <div
                          key={order.id}
                          id={`drawer-order-item-${idx}`}
                          onClick={() => setHighlightedOrderIndex(idx)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer space-y-2 ${
                            isHighlighted
                              ? 'bg-blue-50/50 border-blue-400 ring-2 ring-blue-500/20 shadow-xs'
                              : 'bg-white hover:bg-slate-50/80 border-slate-200 shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                {order.id}
                              </span>
                              <span className="text-xs font-bold text-slate-800">
                                {order.table || order.targetName || 'Counter / Takeaway'}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {order.timestamp || order.time || 'Recent'}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-600 line-clamp-2 bg-slate-50/70 p-2 rounded-lg border border-slate-100">
                            <span className="font-semibold text-slate-700">Items: </span>
                            {itemsPreview}
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                            <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                              <span>Steward: <strong className="text-slate-700">{order.steward || 'Staff'}</strong></span>
                              <span>•</span>
                              <span>{order.items?.length || 0} items</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-black font-mono text-sm text-slate-900">
                                ₹ {order.grandTotal || order.total || order.subtotal || 0}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDiscardHeldOrder(order.id, e);
                                }}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Discard held order"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleResumeOrder(order);
                                }}
                                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                              >
                                <span>Resume</span>
                                <kbd className="hidden sm:inline font-mono text-[9px] bg-blue-700 px-1 py-0.2 rounded text-blue-100">
                                  Enter
                                </kbd>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )
                ) : (
                  // RUNNING ORDERS TAB CONTENT
                  ordersList.slice(0, 15).map((order, idx) => {
                    const isHighlighted = idx === highlightedOrderIndex;
                    const statusColors = {
                      Preparing: 'bg-amber-50 text-amber-700 border-amber-200',
                      Ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      'Out for Delivery': 'bg-purple-50 text-purple-700 border-purple-200',
                      Served: 'bg-blue-50 text-blue-700 border-blue-200',
                      New: 'bg-sky-50 text-sky-700 border-sky-200'
                    };

                    return (
                      <div
                        key={order.id}
                        id={`drawer-order-item-${idx}`}
                        onClick={() => setHighlightedOrderIndex(idx)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isHighlighted
                            ? 'bg-blue-50/50 border-blue-400 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-white hover:bg-slate-50/80 border-slate-200 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                              {order.id}
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              {order.target}
                            </span>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColors[order.status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-600 line-clamp-1 bg-slate-50/70 p-1.5 rounded-lg border border-slate-100">
                          {order.itemsSummary || order.items?.map(i => `${i.qty}x ${i.name}`).join(', ') || 'Assorted meals'}
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                          <div className="flex items-center gap-2 text-slate-400 text-[10px]">
                            <Clock className="w-3 h-3" />
                            <span>{order.time}</span>
                            <span>•</span>
                            <span className="font-medium text-slate-600">{order.guest || order.steward}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold font-mono text-slate-900">₹ {order.total}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleResumeRunningOrder(order);
                              }}
                              className="px-2.5 py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-semibold text-xs rounded-lg transition-all border border-blue-200 cursor-pointer"
                            >
                              Open in POS
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Drawer Footer with Keyboard Navigation Hints */}
              <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between select-none">
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                  <span><kbd className="bg-white border border-slate-300 px-1 py-0.2 rounded font-bold text-slate-700">↑↓</kbd> Move</span>
                  <span><kbd className="bg-white border border-slate-300 px-1 py-0.2 rounded font-bold text-slate-700">Tab</kbd> Tab</span>
                  <span><kbd className="bg-white border border-slate-300 px-1 py-0.2 rounded font-bold text-slate-700">Enter</kbd> Resume</span>
                  <span><kbd className="bg-white border border-slate-300 px-1 py-0.2 rounded font-bold text-slate-700">Esc</kbd> Close</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOrdersDrawerOpen(false)}
                  className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                >
                  Close (Esc)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* =========================================================================
       * MODAL: LIVE KITCHEN ORDER TICKETS (KOT)
       * ========================================================================= */}
      {isKotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full p-5 space-y-4 max-h-[85vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shadow-2xs">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">Live Kitchen Order Tickets (KOT)</h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                      {activeKotCount || 14} Tickets Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">Real-time ticket dispatch across kitchen cooking stations</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsKotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tickets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto flex-1 pr-1 py-1">
              {[
                { id: 'KOT-9024', target: 'Table T2 (4 Pax)', time: '04:13 PM', station: 'Main Hot Kitchen', items: ['2x Masala Dosa', '1x Paneer Butter Masala (Full)', '2x Butter Naan'], status: 'Preparing', note: 'Less spicy, no onion in curry' },
                { id: 'KOT-9023', target: 'Room 101 (Mr. Roy)', time: '04:09 PM', station: 'Tandoor & Starters', items: ['1x Chicken Tikka (6 Pcs)', '2x Roomali Roti', '1x Dal Makhani'], status: 'Cooking', note: 'Deliver on warm covered tray' },
                { id: 'KOT-9021', target: 'Takeaway #122', time: '04:06 PM', station: 'South Indian & Fast Food', items: ['3x Special Masala Dosa', '2x Filter Coffee'], status: 'Ready to Pack', note: 'Pack sambar in separate pouch' },
                { id: 'KOT-9018', target: 'Table T5 (2 Pax)', time: '03:56 PM', station: 'Main Hot Kitchen', items: ['1x Veg Biryani (Handi)', '1x Mixed Raita', '2x Sweet Lassi'], status: 'Preparing', note: 'Standard preparation' },
                { id: 'KOT-9015', target: 'Delivery #987', time: '03:51 PM', station: 'Bakery & Dessert', items: ['2x Gulab Jamun (Hot)', '1x Rasmalai (2 Pcs)'], status: 'Ready for Dispatch', note: 'Seal in insulated containers' },
                { id: 'KOT-9012', target: 'Table T1 (Window)', time: '03:46 PM', station: 'Tandoor & Starters', items: ['1x Paneer Tikka Angara', '2x Garlic Naan'], status: 'Preparing', note: 'Extra green chutney' }
              ].map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-3.5 bg-slate-50/80 hover:bg-white border border-slate-200/90 rounded-xl space-y-2.5 transition-all shadow-2xs hover:shadow-xs group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-xs text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                        {ticket.id}
                      </span>
                      <span className="font-bold text-xs text-slate-800">{ticket.target}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{ticket.time}</span>
                  </div>

                  <div className="space-y-1 bg-white p-2 rounded-lg border border-slate-100">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Station: <span className="text-slate-700">{ticket.station}</span>
                    </div>
                    <ul className="text-xs space-y-0.5 text-slate-800 font-medium">
                      {ticket.items.map((item, i) => (
                        <li key={i} className="flex items-center justify-between">
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {ticket.note && (
                      <div className="text-[10px] italic text-amber-700 bg-amber-50/80 px-1.5 py-0.5 rounded border border-amber-200/60 mt-1">
                        Note: {ticket.note}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      ticket.status.includes('Ready')
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {ticket.status}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => notify?.(`Printed duplicate ticket for ${ticket.id}`, 'info')}
                        className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                        title="Print Duplicate KOT"
                      >
                        <Printer className="w-3 h-3 text-slate-500" />
                        <span>Print</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => notify?.(`${ticket.id} marked as Ready! Notification sent to floor steward.`, 'success')}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark Ready</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between flex-shrink-0">
              <span className="text-xs text-slate-500">
                Kitchen stations connected: <span className="font-semibold text-slate-800">Hot Kitchen, Tandoor, South Indian, Pantry</span>
              </span>
              <button
                type="button"
                onClick={() => setIsKotModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL: ADD FOOD BILL TO ROOM (F7 / Ctrl+M)
       * ========================================================================= */}
      {isPostToRoomModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              if (isRoomDropdownOpen) {
                setIsRoomDropdownOpen(false);
              } else {
                setIsPostToRoomModalOpen(false);
              }
            }
          }}
          onKeyDown={handlePostToRoomModalKeyDown}
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* 1. Header: Clear Purpose */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                  <Building2 className="w-4 h-4"/>
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Add Food Bill to Room</h3>
                  <p className="text-[11px] text-slate-300">Guest will pay this dining bill during Room Checkout</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsPostToRoomModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 rounded-lg transition-all cursor-pointer"
              >
                Cancel (Esc)
              </button>
            </div>

            {/* 2. Body: Simple & Non-Scrolling */}
            <div className="p-4 space-y-3 bg-slate-50/50">
              
              {/* Table & Order Info Strip */}
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Dining Table</span>
                  <span className="font-bold text-slate-800 truncate block">{selectedTable?.name || `Table ${selectedTableId}`}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Order ID</span>
                  <span className="font-bold text-slate-800 font-mono block">#ORD-{String(selectedTableId || '9021').replace('T', '902')}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Waiter / Server</span>
                  <span className="font-bold text-slate-800 truncate block">{selectedTable?.steward || 'Amit'}</span>
                </div>
              </div>

              {/* Custom MoliaanSelect Keyboard-Wired Room Selector */}
              <div className="relative">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Select Guest Room (In-House) *
                </label>
                
                <button
                  ref={postRoomSelectTriggerRef}
                  type="button"
                  tabIndex={0}
                  onClick={() => setIsRoomDropdownOpen((prev) => !prev)}
                  className={`w-full bg-white border font-medium flex items-center justify-between gap-1.5 transition-all shadow-2xs outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-9 px-3 py-1.5 text-xs rounded-xl cursor-pointer ${
                    isRoomDropdownOpen
                      ? 'border-blue-600 ring-2 ring-blue-100'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  aria-haspopup="listbox"
                  aria-expanded={isRoomDropdownOpen}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Bed className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {selectedRoomOption ? (
                      <span className="truncate font-semibold text-slate-800">
                        {selectedRoomOption.label}
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal">
                        -- Select Guest Room (In-House) --
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                      isRoomDropdownOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {isRoomDropdownOpen && (
                  <div 
                    ref={postRoomDropdownListRef}
                    className="absolute top-full left-0 right-0 mt-1 z-50 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden py-1 max-h-52 overflow-y-auto"
                    role="listbox"
                  >
                    {occupiedRoomSelectOptions.map((opt, idx) => {
                      const isSelected = String(opt.value) === String(postToRoomTargetId);
                      const isHighlighted = idx === highlightedRoomIndex;
                      return (
                        <div
                          key={opt.value}
                          id={`room-opt-${idx}`}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setPostToRoomTargetId(opt.value);
                            setIsRoomDropdownOpen(false);
                            postRoomSelectTriggerRef.current?.focus();
                          }}
                          onMouseEnter={() => setHighlightedRoomIndex(idx)}
                          className={`px-3 py-2 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                            isHighlighted
                              ? 'bg-blue-50 text-blue-900 font-bold'
                              : isSelected
                              ? 'bg-slate-50 text-slate-900 font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-blue-600' : 'bg-emerald-500'}`} />
                            <span className="truncate">{opt.label}</span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 ml-2" />}
                        </div>
                      );
                    })}
                  </div>
                )}

                {!postToRoomTargetId && !isRoomDropdownOpen && (
                  <p className="text-[11px] text-amber-600 font-medium mt-1">
                    * Please choose a guest room from the list to continue
                  </p>
                )}
              </div>

              {/* Plain Checkbox for Verification */}
              <label 
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer text-xs select-none focus-within:ring-2 focus-within:ring-emerald-500"
              >
                <input
                  ref={postRoomCheckboxRef}
                  type="checkbox"
                  tabIndex={0}
                  checked={isVerifiedBySignOff}
                  onChange={(e) => setIsVerifiedBySignOff(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-emerald-300 focus:ring-0 cursor-pointer outline-none"
                />
                <span className="font-semibold text-emerald-900">
                  Room Key Checked (Guest Approved)
                </span>
              </label>

              {/* Bill & Food Summary Card */}
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-400 text-[11px] font-bold uppercase border-b border-slate-100 pb-1">
                  <span>Items Ordered</span>
                  <span>Price</span>
                </div>
                
                <div className="flex justify-between font-medium text-slate-800">
                  <span className="truncate pr-2">
                    {cartItems.length > 0
                      ? cartItems.map(i => `${i.name} x${i.qty}`).join(', ')
                      : 'Paneer Butter Masala x1'}
                  </span>
                  <span className="shrink-0 font-mono">₹ {calculations.itemsTotal.toLocaleString('en-IN')}</span>
                </div>
                
                {calculations.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600 text-[11px]">
                    <span>Discount ({discountPercent}%):</span>
                    <span className="font-mono">- ₹ {calculations.discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-500 text-[11px] pt-1">
                  <span>Taxes (5% GST) & Service</span>
                  <span className="font-mono">₹ {(calculations.taxes + calculations.serviceCharge).toLocaleString('en-IN')}</span>
                </div>

                <div className="flex justify-between font-bold text-slate-900 text-sm pt-1.5 border-t border-slate-100">
                  <span>Current Food Bill:</span>
                  <span className="text-blue-600 font-mono font-bold">₹ {calculations.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Final Updated Room Total Strip */}
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-blue-700 font-bold uppercase block">Total Room Bill at Checkout</span>
                  <span className="text-[11px] text-slate-600">
                    {postToRoomTargetId 
                      ? `Old Room Bill (₹ ${selectedOccupiedRoomBalance.toLocaleString('en-IN')}) + Current Food Bill (₹ ${calculations.grandTotal.toLocaleString('en-IN')})` 
                      : `Select a room to calculate updated checkout balance (+ ₹ ${calculations.grandTotal.toLocaleString('en-IN')})`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-base font-extrabold text-blue-900 font-mono">
                    {postToRoomTargetId 
                      ? `₹ ${(Number(selectedOccupiedRoomBalance || 0) + Number(calculations.grandTotal || 0)).toLocaleString('en-IN')}`
                      : `₹ ${calculations.grandTotal.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

            </div>

            {/* 3. Action Buttons (100% Mouse-Free) */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between gap-3 select-none">
              <button
                ref={postRoomCancelButtonRef}
                type="button"
                tabIndex={0}
                onClick={() => setIsPostToRoomModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer transition-all outline-none focus:ring-2 focus:ring-slate-400"
              >
                Cancel (Esc)
              </button>

              <button
                ref={postRoomConfirmButtonRef}
                type="button"
                tabIndex={0}
                disabled={!postToRoomTargetId}
                onClick={handleConfirmPostToRoomFolio}
                className={`flex-1 py-2.5 px-4 rounded-xl text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 outline-none focus:ring-2 focus:ring-emerald-500 ${
                  !postToRoomTargetId
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-60 shadow-none'
                    : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg active:scale-95 cursor-pointer'
                }`}
                title={!postToRoomTargetId ? "Please choose an in-house room first" : "Confirm transfer (Enter)"}
              >
                <span>Confirm & Add to Room (Enter)</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
       * MOVE TABLE MODAL — TRANSFER RUNNING FOOD ORDER (Alt+T)
       * ========================================================================= */}
      {isMoveTableModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 select-none"
          onClick={() => setIsMoveTableModalOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              setIsMoveTableModalOpen(false);
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              handleConfirmMoveTable();
            }
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col justify-between max-h-[90vh] animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                  <ArrowRightLeft className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>Change Table — Transfer Running Food Order</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold border border-indigo-200">
                      Alt+T
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Reallocate seated guests and their running food ticket
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMoveTableModalOpen(false)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3.5 overflow-y-auto">
              {/* Current Source Summary Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Current Table (Source)
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      {selectedTable.name || `Table ${selectedTable.id}`} ({selectedTable.capacity || '4 Seater'})
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      • {cartItems.reduce((acc, i) => acc + (i.qty || 1), 0)} Items
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold font-mono text-slate-900">
                      ₹ {calculations.grandTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Steward: {selectedTable.steward || 'Ramesh'}</span>
                  <span>Started: {selectedTable.startedAt || 'Active'}</span>
                </div>
              </div>

              {/* Target Table Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Destination Available Table <span className="text-rose-500">*</span>
                </label>
                {availableTargetTables.length > 0 ? (
                  <MoliaanSelect
                    value={targetMoveTableId}
                    onChange={(val) => setTargetMoveTableId(val)}
                    options={availableTargetTables}
                    placeholder="-- Choose Available Table --"
                    className="w-full"
                  />
                ) : (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                    No available clean tables currently found. Clear or settle an occupied table first.
                  </div>
                )}
              </div>

              {/* Notice */}
              <div className="p-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl text-[11px] text-blue-900">
                <span>
                  All active items, KOT status, and steward assignment will move cleanly to <strong>{targetMoveTableId ? `Table ${targetMoveTableId}` : 'the destination table'}</strong>. Table <strong>{selectedTable.id}</strong> will automatically be reset to <strong>Available</strong>.
                </span>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setIsMoveTableModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="button"
                disabled={!targetMoveTableId || availableTargetTables.length === 0}
                onClick={handleConfirmMoveTable}
                className="flex-1 ml-3 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>Confirm Transfer to New Table (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Menu OCR / Photo Upload to Digital Menu Slide-over Modal */}
      <SmartMenuOCRModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onCommit={handleCommitOcrItems}
      />
      </div>
    </>
  );
};

export default RestaurantPOSModule;
