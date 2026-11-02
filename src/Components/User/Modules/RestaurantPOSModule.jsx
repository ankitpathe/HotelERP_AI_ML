import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import Sidebar from '../Pages/Sidebar';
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
  ArrowRightLeft
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';
import MobileRestaurantPOSApp from '../Mobile/MobileRestaurantPOSApp';
import SmartMenuOCRModal from '../../Common/SmartMenuOCRModal';

/* =========================================================================
 * 1. 12 RESTAURANT TABLES (T1 to T12)
 * ========================================================================= */
const INITIAL_TABLES = [
  { id: 'T1', name: 'Table 1', capacity: '2 Seater', status: 'Available', startedAt: null, steward: 'Suresh', notes: '', items: [] },
  {
    id: 'T2',
    name: 'Table 2',
    capacity: '4 Seater',
    status: 'Occupied',
    startedAt: '18 Sep 2026 03:45 PM',
    steward: 'Ramesh',
    notes: 'Near garden window, requested prompt water refill',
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
    runningBill: 450,
    runner: 'Mahesh (Runner)',
    items: [
      { code: '006', name: 'Coffee', portion: 'Standard', rate: 40, qty: 2 },
      { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
      { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 3 }
    ],
    instructions: 'Ring bell, deliver on tray with warm water...'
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
    runningBill: 120,
    runner: 'Deepak (Runner)',
    items: [
      { code: '005', name: 'Tea', portion: 'Standard', rate: 20, qty: 2 },
      { code: '003', name: 'Poha', portion: 'Standard', rate: 70, qty: 1 }
    ],
    instructions: 'Extra sugar sachets please'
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

const MOCK_DELIVERY_CUSTOMERS = [
  { name: 'Priya Sharma', phone: '9876543210', address: '12, New Colony, Near Bus Stand, Chhindwara - 480001', landmark: 'Near SBI Bank' },
  { name: 'Rajesh Agrawal', phone: '9823012345', address: '45, Civil Lines, Behind Collectorate, Chhindwara - 480001', landmark: 'Behind Collectorate' },
  { name: 'Vikramaditya Roy', phone: '9898981122', address: 'Shop 4, Gandhi Chowk, Main Market, Chhindwara - 480002', landmark: 'Opposite Clock Tower' },
  { name: 'Dr. Sunita Deshmukh', phone: '9425167890', address: '108, VIP Road, Near District Hospital, Chhindwara - 480001', landmark: 'Near District Hospital' }
];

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

  // 3-Zone Spatial Architecture State (100% Mouse-Free Engine)
  const [activeZone, setActiveZone] = useState('ZONE_MENU'); // 'ZONE_TABLES' | 'ZONE_MENU' | 'ZONE_CART'
  const [focusedTableIndex, setFocusedTableIndex] = useState(0);
  const [focusedItemIndex, setFocusedItemIndex] = useState(0);
  const [focusedCartIndex, setFocusedCartIndex] = useState(-1);

  // Dropdown and modal states
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isOrdersDrawerOpen, setIsOrdersDrawerOpen] = useState(false);
  const [activeDrawerTab, setActiveDrawerTab] = useState('HELD'); // 'RUNNING' | 'HELD'
  const [highlightedOrderIndex, setHighlightedOrderIndex] = useState(0);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isKotModalOpen, setIsKotModalOpen] = useState(false);
  const [activeOrderMode, setActiveOrderMode] = useState('DINE_IN');
  const moreMenuRef = useRef(null);

  // Service Mode State: 'DINE_IN' | 'ROOM_SERVICE' | 'TAKEAWAY' | 'DELIVERY'
  const [serviceMode, setServiceMode] = useState('DINE_IN');
  const [isServiceChargeEnabled, setIsServiceChargeEnabled] = useState(true);
  const [roomServiceSurchargePercent, setRoomServiceSurchargePercent] = useState(15);
  const [takeawayPackagingCharge, setTakeawayPackagingCharge] = useState(30);

  // Mode Selection: 'dine-in' | 'room-service' | 'takeaway' | 'delivery' (default: 'dine-in')
  const [orderMode, setOrderMode] = useState('dine-in');
  const isDelivery = orderMode === 'delivery';
  const isTakeaway = orderMode === 'takeaway';
  const isParcelOrDelivery = isTakeaway || isDelivery;

  // Tables State with localStorage persistence
  const [tables, setTables] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_pos_tables');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TABLES;
  });
  const [selectedTableId, setSelectedTableId] = useState('T2');
  const [tableFilter, setTableFilter] = useState('All'); // 'All' | 'Available' | 'Occupied'
  const [tableNotes, setTableNotes] = useState('Near garden window, requested prompt water refill');

  // Move Table (Table Transfer) State (Task 2)
  const [isMoveTableModalOpen, setIsMoveTableModalOpen] = useState(false);
  const [targetMoveTableId, setTargetMoveTableId] = useState('');

  // Rooms State for In-Room Dining (Room Service)
  const [roomsList, setRoomsList] = useState(INITIAL_ROOMS_DATA);
  const [selectedRoomId, setSelectedRoomId] = useState('101');
  const [roomFilter, setRoomFilter] = useState('All'); // 'All' | 'Occupied' | 'Vacant'
  const [selectedRunner, setSelectedRunner] = useState('Mahesh (Runner)');
  const [deliveryInstructions, setDeliveryInstructions] = useState('Ring bell, deliver on tray with warm water...');

  // Customer Details for Takeaway Mode
  const [customerType, setCustomerType] = useState('walkin'); // 'walkin' | 'member'
  const [customerName, setCustomerName] = useState('Rahul Kumar');
  const [customerPhone, setCustomerPhone] = useState('9876543210');
  const [customerAddress, setCustomerAddress] = useState('');
  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [takeawayTimer, setTakeawayTimer] = useState(12 * 60 + 35);

  // Customer Details & Route for Delivery Mode
  const [deliveryCustomerName, setDeliveryCustomerName] = useState('Priya Sharma');
  const [deliveryCustomerPhone, setDeliveryCustomerPhone] = useState('9876543210');
  const [deliveryAddress, setDeliveryAddress] = useState('12, New Colony, Near Bus Stand, Chhindwara - 480001');
  const [deliveryLandmark, setDeliveryLandmark] = useState('Near SBI Bank');
  const [deliveryType, setDeliveryType] = useState('home'); // 'home' | 'pickup'
  const [deliveryTiming, setDeliveryTiming] = useState('asap'); // 'asap' | 'schedule'
  const [deliveryCharge, setDeliveryCharge] = useState(40);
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

  // Food Catalog Search & Filter
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPortions, setSelectedPortions] = useState({}); // { [code]: 'H' | 'F' }

  // Active Order Items for Current Table or Room
  const [cartItems, setCartItems] = useState([
    { code: '001', name: 'Masala Dosa', portion: 'Standard', rate: 120, qty: 2 },
    { code: '005', name: 'Tea', portion: 'Standard', rate: 20, qty: 2 },
    { code: '101', name: 'Paneer Butter Masala', portion: 'Full', rate: 220, qty: 1 },
    { code: '107', name: 'Butter Naan', portion: 'Standard', rate: 50, qty: 2 }
  ]);
  const [specialInstructions, setSpecialInstructions] = useState('e.g. less spicy, no onion, extra chutney...');
  const [discountPercent, setDiscountPercent] = useState(0);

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

  // Live Orders Management Console State
  const [ordersList, setOrdersList] = useState(INITIAL_LIVE_ORDERS);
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
        const matchesItems = (order.items || []).some(it => it.name.toLowerCase().includes(q));
        if (!matchesId && !matchesTarget && !matchesCustomer && !matchesPhone && !matchesItems) {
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
    playEnterpriseAlert('alert');
    notify?.(`Order #${orderId} has been cancelled.`, 'info');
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

  // Active Room Entity
  const selectedRoom = useMemo(() => {
    return roomsList.find(r => r.id === selectedRoomId) || roomsList[0];
  }, [roomsList, selectedRoomId]);

  // Filtered Tables
  const filteredTables = useMemo(() => {
    if (tableFilter === 'Available') return tables.filter(t => t.status === 'Available');
    if (tableFilter === 'Occupied') return tables.filter(t => t.status === 'Occupied');
    return tables;
  }, [tables, tableFilter]);

  // Counts for Floor Tabs
  const tableCounts = useMemo(() => {
    const all = tables.length;
    const available = tables.filter(t => t.status === 'Available').length;
    const occupied = tables.filter(t => t.status === 'Occupied').length;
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
      const saved = localStorage.getItem('moliaan_pos_menu_items');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const mergedCatalog = useMemo(() => {
    if (!customMenuItems || customMenuItems.length === 0) return FOOD_CATALOG;
    const customFormatted = customMenuItems.map(item => ({
      code: item.code || String(Math.floor(Math.random() * 900) + 100),
      name: item.name,
      category: item.category,
      isVeg: item.isVeg !== undefined ? item.isVeg : true,
      hasPortions: false,
      rate: Number(item.price) || 150,
      image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80',
      tags: [item.category]
    }));
    return [...FOOD_CATALOG, ...customFormatted];
  }, [customMenuItems]);

  const handleCommitOcrItems = (importedItems) => {
    setCustomMenuItems(prev => {
      const updated = [...prev, ...importedItems];
      try {
        localStorage.setItem('moliaan_pos_menu_items', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
    notify?.(`Successfully imported ${importedItems.length} digital menu items! Available immediately for orders.`, 'success');
  };

  // Filtered Food Catalog (Supporting 14 Takeaway Categories & Subcategories)
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedCatalog.filter(item => {
      let matchCat = true;
      if (activeCategory !== 'All Items') {
        if (activeCategory === '⭐ Popular Items' || activeCategory === 'Popular') {
          matchCat = item.isPopular || (item.tags && item.tags.includes('Popular'));
        } else if (activeCategory === '☕ Breakfast' || activeCategory === 'Breakfast') {
          matchCat = item.category === 'Breakfast';
        } else if (activeCategory === '🍲 Main Course' || activeCategory === 'Main Course') {
          matchCat = item.category === 'Main Course';
        } else if (activeCategory === '🍚 Rice & Biryani' || activeCategory === 'Rice & Biryani') {
          matchCat = item.name.includes('Rice') || item.name.includes('Biryani') || (item.tags && item.tags.includes('Rice & Biryani'));
        } else if (activeCategory === '🫓 Rotis & Breads' || activeCategory === 'Rotis & Breads') {
          matchCat = item.name.includes('Naan') || item.name.includes('Roti') || item.name.includes('Paratha');
        } else if (activeCategory === '🥘 Dal & Curries' || activeCategory === 'Dal & Curries') {
          matchCat = item.name.includes('Dal') || item.name.includes('Curry') || item.name.includes('Paneer') || (item.tags && item.tags.includes('Dal & Curries'));
        } else if (activeCategory === '🥢 Chinese' || activeCategory === 'Chinese') {
          matchCat = item.category === 'Chinese';
        } else if (activeCategory === '🍢 Tandoor' || activeCategory === 'Tandoor') {
          matchCat = item.category === 'Tandoor' || item.name.includes('Tandoori') || item.name.includes('Tikka') || (item.tags && item.tags.includes('Tandoor'));
        } else if (activeCategory === '🥤 Beverages' || activeCategory === 'Beverages') {
          matchCat = item.category === 'Beverages';
        } else if (activeCategory === '🍨 Desserts' || activeCategory === 'Desserts') {
          matchCat = item.category === 'Desserts';
        } else if (activeCategory === '🍟 Snacks' || activeCategory === 'Snacks') {
          matchCat = item.name.includes('Fries') || item.name.includes('Burger') || item.name.includes('Poha') || (item.tags && item.tags.includes('Snacks'));
        } else if (activeCategory === '🍱 Combos' || activeCategory === 'Combos') {
          matchCat = item.name.includes('Thali') || item.name.includes('Biryani') || (item.tags && item.tags.includes('Combos'));
        } else if (activeCategory === '🛍️ Takeaway Special' || activeCategory === 'Takeaway Special') {
          matchCat = item.hasPortions || (item.tags && item.tags.includes('Takeaway Special'));
        } else if (activeCategory === '🛵 Delivery Special' || activeCategory === 'Delivery Special') {
          matchCat = item.hasPortions || (item.tags && item.tags.includes('Delivery')) || (item.tags && item.tags.includes('Takeaway Special')) || item.category === 'Main Course';
        } else if (activeCategory === 'South Indian') {
          matchCat = item.name.includes('Dosa') || item.name.includes('Idli');
        } else if (activeCategory === 'North Indian') {
          matchCat = item.category === 'Main Course';
        } else {
          matchCat = item.category === activeCategory || (item.tags && item.tags.includes(activeCategory));
        }
      }
      const matchQuery = !q || item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [activeCategory, searchQuery]);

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
        // Automatic Packaging / Container Charge: Flat ₹30
        packagingCharge = Number(takeawayPackagingCharge || 30);
      } else if (currentMode === 'DELIVERY') {
        // Packaging Charge: Flat ₹30 + Distance Delivery Fee: Flat ₹40
        packagingCharge = 30;
        deliveryFee = typeof deliveryCharge === 'number' ? deliveryCharge : 40;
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
    deliveryCharge
  ]);

  const calculations = billCalculations;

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
    if (table.items && table.items.length > 0) {
      setCartItems(table.items);
    } else {
      setCartItems([]);
    }
  }, []);

  const handleSelectRoom = useCallback((room) => {
    if (room.status === 'Vacant') {
      notify?.(`Room ${room.id} is Vacant. Room service orders require an occupied room with checked-in guest.`, 'error');
      return;
    }
    setSelectedRoomId(room.id);
    if (room.runner) setSelectedRunner(room.runner);
    if (room.instructions) setDeliveryInstructions(room.instructions);
    if (room.items && room.items.length > 0) {
      setCartItems(room.items);
    } else {
      setCartItems([]);
    }
    notify?.(`Selected Room ${room.id} (${room.guest}) for Room Service`, 'info');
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
    if (newMode === 'orders') {
      notify?.('📋 Switched to Live Orders Management Console', 'info');
      return;
    }
    if (newMode === 'delivery') {
      if (cartItems.length === 0 || cartItems === INITIAL_TABLES[1].items || cartItems === TAKEAWAY_INITIAL_CART) {
        setCartItems(DELIVERY_INITIAL_CART);
      }
      setActiveCategory('All Items');
      setSpecialInstructions('Please make less spicy. Include extra chutney.');
      notify?.('🛵 Switched to Home Delivery mode', 'info');
    } else if (newMode === 'takeaway') {
      if (cartItems.length === 0 || cartItems === INITIAL_TABLES[1].items || cartItems === DELIVERY_INITIAL_CART) {
        setCartItems(TAKEAWAY_INITIAL_CART);
      }
      setActiveCategory('All Items');
      notify?.('🛍️ Switched to Takeaway / Parcel Order mode', 'info');
    } else if (newMode === 'room-service') {
      const r = roomsList.find(rm => rm.id === selectedRoomId) || roomsList[0];
      setCartItems(r.items || []);
      if (r.instructions) setDeliveryInstructions(r.instructions);
      if (r.runner) setSelectedRunner(r.runner);
      setActiveCategory('All Items');
      notify?.('🛎️ Switched to In-Room Dining (Room Service) mode', 'info');
    } else {
      const t = tables.find(tbl => tbl.id === selectedTableId) || tables[0];
      setCartItems(t.items || []);
      setSpecialInstructions('e.g. less spicy, no onion, extra chutney...');
      setActiveCategory('All Items');
      notify?.('🍽️ Switched to Restaurant Dine-In mode', 'info');
    }
  }, [cartItems, roomsList, selectedRoomId, tables, selectedTableId, notify]);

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
    if (fireKOTTicket) {
      fireKOTTicket({
        id: kotNo,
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
  }, [cartItems, deliveryCustomerName, deliveryCustomerPhone, deliveryAddress, deliveryType, calculations.grandTotal, fireKOTTicket, specialInstructions, notify]);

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
      localStorage.setItem('moliaan_pos_held_orders', JSON.stringify(updated));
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
    if (fireKOTTicket) {
      fireKOTTicket({
        id: kotNo,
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
  }, [cartItems, customerName, calculations.grandTotal, fireKOTTicket, specialInstructions, notify]);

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
      localStorage.setItem('moliaan_pos_held_orders', JSON.stringify(updated));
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
    setTables(prev => prev.map(t => {
      if (t.id === selectedTableId) {
        return {
          ...t,
          status: 'Available',
          startedAt: null,
          notes: '',
          items: []
        };
      }
      return t;
    }));
    setCartItems([]);
    setTableNotes('');
    notify?.(`Table ${selectedTableId} cleared and marked Available!`, 'success');
  }, [selectedTableId, notify]);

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

    const itemsToMove = cartItems.length > 0 ? cartItems : (sourceTable?.items || []);
    const stewardToMove = sourceTable?.steward || 'Ramesh';
    const startedAtToMove = sourceTable?.startedAt || '18 Sep 2026 03:45 PM';
    const notesToMove = tableNotes || sourceTable?.notes || '';

    const updatedTables = tables.map(t => {
      if (t.id === selectedTableId) {
        return {
          ...t,
          status: 'Available',
          startedAt: null,
          items: [],
          notes: ''
        };
      }
      if (t.id === targetMoveTableId) {
        return {
          ...t,
          status: 'Occupied',
          startedAt: startedAtToMove,
          steward: stewardToMove,
          items: itemsToMove,
          notes: notesToMove
        };
      }
      return t;
    });

    setTables(updatedTables);
    try {
      localStorage.setItem('moliaan_pos_tables', JSON.stringify(updatedTables));
    } catch (err) {
      console.error('Failed to sync tables to localStorage', err);
    }

    setSelectedTableId(targetMoveTableId);
    setCartItems(itemsToMove);
    setTableNotes(notesToMove);
    setIsMoveTableModalOpen(false);

    notify?.(`Running order transferred to ${targetTable.name || `Table ${targetMoveTableId}`}! Table ${selectedTableId} marked Available.`, 'success');
  }, [targetMoveTableId, selectedTableId, tables, cartItems, tableNotes, notify]);

  const handleAddToCart = useCallback((dish, explicitPortion = null) => {
    const isHalf = explicitPortion === 'H' || selectedPortions[dish.code] === 'H';
    const portion = dish.hasPortions ? (isHalf ? 'Half' : 'Full') : 'Standard';
    const rate = dish.hasPortions ? (isHalf ? dish.halfRate : dish.rate) : dish.rate;

    setCartItems(prev => {
      const idx = prev.findIndex(i => i.code === dish.code && i.portion === portion);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          code: dish.code,
          name: dish.name,
          portion,
          rate,
          qty: 1
        }
      ];
    });

    notify?.(`Added "${dish.name} (${portion})" to order`, 'success');
  }, [selectedPortions, notify]);

  const handleUpdateQty = useCallback((code, portion, delta) => {
    setCartItems(prev => {
      return prev
        .map(item => {
          if (item.code === code && item.portion === portion) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  }, []);

  const handleRemoveItem = useCallback((code, portion) => {
    setCartItems(prev => prev.filter(i => !(i.code === code && i.portion === portion)));
  }, []);

  // Hold Order Handler (F3 / Alt+O)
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

    const isRoom = orderMode === 'room-service';
    const isTakeawayMode = orderMode === 'takeaway';
    const isDeliveryMode = orderMode === 'delivery';

    let tableIdentifier = selectedTableId || 'Counter / Takeaway';
    if (isRoom) {
      tableIdentifier = `Room ${selectedRoomId || selectedRoom?.id || '101'}`;
    } else if (isTakeawayMode) {
      tableIdentifier = `Takeaway (${customerName || 'Walk-in'})`;
    } else if (isDeliveryMode) {
      tableIdentifier = `Delivery (${deliveryCustomerName || 'Customer'})`;
    }

    const activeSteward = isRoom
      ? selectedRunner
      : isDeliveryMode
      ? 'Delivery Staff'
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
      localStorage.setItem('moliaan_pos_held_orders', JSON.stringify(updatedHeld));
    } catch (e) {
      console.error(e);
    }

    // Clear current active cart so cashier can serve next customer
    setCartItems([]);
    showToast(`Order held as #${newHeldOrder.id}. View in Orders (Alt+O)`, 'success');
  }, [cartItems, heldOrders, orderMode, selectedRoomId, selectedRoom, selectedTableId, selectedTable, selectedRunner, customerName, deliveryCustomerName, calculations, showToast]);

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
      localStorage.setItem('moliaan_pos_held_orders', JSON.stringify(filtered));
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
      localStorage.setItem('moliaan_pos_held_orders', JSON.stringify(filtered));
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

  // Bottom Action: KOT (F4)
  const handleKOT = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('Cannot fire empty KOT. Add dishes to order first.', 'error');
      return;
    }

    const kotNo = `KOT-${Math.floor(1000 + Math.random() * 9000)}`;
    const isRoom = orderMode === 'room-service';
    const destinationLabel = isRoom
      ? `Room ${selectedRoom.id} (${selectedRoom.type})`
      : `Table ${selectedTable.id} (${selectedTable.capacity})`;
    const stewardLabel = isRoom
      ? selectedRunner
      : (selectedTable.steward || 'Ramesh');

    if (fireKOTTicket) {
      fireKOTTicket({
        id: kotNo,
        orderType: isRoom ? 'Room Delivery' : (orderMode === 'takeaway' ? 'Takeaway' : 'Dine-In'),
        destination: destinationLabel,
        steward: stewardLabel,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now(),
        status: 'Pending',
        station: 'Main Hot Kitchen',
        items: cartItems.map(it => ({
          name: it.name,
          portion: it.portion,
          qty: it.qty,
          isVeg: true,
          note: isRoom ? deliveryInstructions : (specialInstructions !== 'e.g. less spicy, no onion, extra chutney...' ? specialInstructions : ''),
          done: false
        }))
      });
    }

    if (isRoom) {
      setRoomsList(prev => prev.map(r => {
        if (r.id === selectedRoomId) {
          return {
            ...r,
            items: cartItems,
            instructions: deliveryInstructions
          };
        }
        return r;
      }));
      notify?.(`🔥 KOT ${kotNo} dispatched for ROOM SERVICE - Room ${selectedRoom.id}!`, 'success');
    } else {
      setTables(prev => {
        const updated = prev.map(t => {
          if (t.id === selectedTableId) {
            return {
              ...t,
              status: 'Occupied',
              startedAt: t.startedAt || new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
              items: cartItems,
              notes: tableNotes
            };
          }
          return t;
        });
        try {
          localStorage.setItem('moliaan_pos_tables', JSON.stringify(updated));
        } catch (e) {
          console.error('Error saving tables to localStorage:', e);
        }
        return updated;
      });
      notify?.(`🔥 ${kotNo} successfully dispatched to Kitchen Display!`, 'success');
    }
  }, [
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
    notify
  ]);

  // Bottom Action: Bill / Print (F5)
  const handleBillPrint = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('No active order items to print bill.', 'error');
      return;
    }
    setShowBillPrintModal(true);
  }, [cartItems, notify]);

  // Bottom Action: Save Order (F6) - Saves cart changes to active table in localStorage without closing table
  const handleSaveOrder = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('Cannot save empty order. Add items first.', 'error');
      return;
    }

    setTables(prev => {
      const updated = prev.map(t => {
        if (t.id === selectedTableId) {
          return {
            ...t,
            status: 'Occupied',
            startedAt: t.startedAt || new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
            items: cartItems,
            notes: tableNotes
          };
        }
        return t;
      });
      try {
        localStorage.setItem('moliaan_pos_tables', JSON.stringify(updated));
      } catch (e) {
        console.error('Error saving tables to localStorage:', e);
      }
      return updated;
    });

    notify?.(`✓ Order saved successfully for Table ${selectedTableId}!`, 'success');
  }, [cartItems, selectedTableId, tableNotes, notify]);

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
    const defaultOccupied = [
      { 
        value: '102', 
        label: `Room 102 — Amit Verma • Executive King • Current Room Bill: ₹ ${getRoomFolioBalance('102').toLocaleString('en-IN')}`, 
        guest: 'Amit Verma', 
        type: 'Executive King',
        currentBalance: getRoomFolioBalance('102')
      },
      { 
        value: '104', 
        label: `Room 104 — Vikramaditya Roy • Executive Suite • Current Room Bill: ₹ ${getRoomFolioBalance('104').toLocaleString('en-IN')}`, 
        guest: 'Vikramaditya Roy', 
        type: 'Executive Suite',
        currentBalance: getRoomFolioBalance('104')
      },
      { 
        value: '112', 
        label: `Room 112 — Kavita Chawla • Standard Twin • Current Room Bill: ₹ ${getRoomFolioBalance('112').toLocaleString('en-IN')}`, 
        guest: 'Kavita Chawla', 
        type: 'Standard Twin',
        currentBalance: getRoomFolioBalance('112')
      },
      { 
        value: '202', 
        label: `Room 202 — Rohan Mehra • Executive Club • Current Room Bill: ₹ ${getRoomFolioBalance('202').toLocaleString('en-IN')}`, 
        guest: 'Rohan Mehra', 
        type: 'Executive Club',
        currentBalance: getRoomFolioBalance('202')
      },
    ];

    let liveOccupied = [];
    try {
      const sourceRooms = (rooms && rooms.length > 0) ? rooms : JSON.parse(localStorage.getItem('moliaan_hotel_rooms') || '[]');
      liveOccupied = (sourceRooms || [])
        .filter(r => (String(r.status || '').toLowerCase() === 'occupied' || r.guest) && r.guest)
        .map(r => {
          const rmNum = String(r.roomNumber || r.id);
          const bal = getRoomFolioBalance(rmNum);
          return {
            value: rmNum,
            label: `Room ${rmNum} — ${r.guest} • ${r.type || 'Standard'} • Current Room Bill: ₹ ${bal.toLocaleString('en-IN')}`,
            guest: r.guest,
            type: r.type || 'Standard',
            currentBalance: bal
          };
        });
    } catch (e) {
      console.warn('Error reading occupied rooms for POS:', e);
    }

    const merged = [...defaultOccupied];
    liveOccupied.forEach(item => {
      const idx = merged.findIndex(m => m.value === item.value);
      if (idx >= 0) {
        merged[idx] = item;
      } else {
        merged.push(item);
      }
    });

    return merged;
  }, [rooms, getRoomFolioBalance]);

  // Selected Occupied Room's Balance for Live Projection
  const selectedOccupiedRoomBalance = useMemo(() => {
    if (!postToRoomTargetId) return 0;
    const sel = occupiedRoomSelectOptions.find(o => o.value === postToRoomTargetId);
    return sel?.currentBalance ?? (getRoomFolioBalance(postToRoomTargetId) || 0);
  }, [occupiedRoomSelectOptions, postToRoomTargetId, getRoomFolioBalance]);

  // Open Post to Room Bill Modal (F7 / Ctrl+M)
  const handleOpenPostToRoomModal = useCallback(() => {
    if (cartItems.length === 0) {
      notify?.('Cannot add empty order to Room Bill. Add food items first.', 'error');
      return;
    }

    // Force an initial unselected state unless table has an explicit assigned room or in active room-service mode
    const linkedRoom = selectedTable?.assignedRoom || 
                       selectedTable?.roomNo || 
                       selectedTable?.roomNumber || 
                       (orderMode === 'room-service' ? selectedRoomId : null);

    if (linkedRoom && occupiedRoomSelectOptions.some(o => String(o.value) === String(linkedRoom))) {
      setPostToRoomTargetId(String(linkedRoom));
    } else {
      setPostToRoomTargetId('');
    }

    setIsPostToRoomModalOpen(true);
  }, [cartItems, notify, selectedTable, orderMode, selectedRoomId, occupiedRoomSelectOptions]);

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

      localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(roomsData));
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

    // 3. Mark Table as Available / Cleared
    setTables(prev => prev.map(t => {
      if (t.id === currentTable) {
        return {
          ...t,
          status: 'Available',
          startedAt: null,
          items: [],
          notes: ''
        };
      }
      return t;
    }));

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
  }, [cartItems, occupiedRoomSelectOptions, postToRoomTargetId, calculations.grandTotal, selectedTableId, rooms, setRooms, postRoomCharge, stewardFolioNote, isVerifiedBySignOff, notify]);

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

  // Bottom Action: Pay & Print (F8)
  const handlePayAndPrint = useCallback(() => {
    if (cartItems.length === 0) {
      showToast('Order ledger is empty. Nothing to settle.', 'error');
      return;
    }
    setShowSettleModal(true);
  }, [cartItems, showToast]);

  // Toolbar Action Aliases (F7, F8)
  const handleOpenPostRoomModal = handleOpenPostToRoomModal;
  const handlePostToRoom = handleOpenPostToRoomModal;
  const handleOpenSettleDrawer = handlePayAndPrint;
  const handleSettleAndPrint = handlePayAndPrint;

  const handleCompleteSettlement = useCallback(() => {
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
      notify?.(`Direct payment of ₹${calculations.grandTotal} settled at Room ${selectedRoomId} door via ${paymentMode}!`, 'success');
    } else {
      setTables(prev => prev.map(t => {
        if (t.id === selectedTableId) {
          return {
            ...t,
            status: 'Available',
            startedAt: null,
            items: [],
            notes: ''
          };
        }
        return t;
      }));
      notify?.(`Payment of ₹${calculations.grandTotal} settled via ${paymentMode}! Table ${selectedTableId} is now Available.`, 'success');
    }

    setShowSettleModal(false);
    setCartItems([]);
  }, [orderMode, selectedRoomId, selectedTableId, calculations.grandTotal, paymentMode, notify]);

  // Top Action: New Order (F2)
  const handleNewOrder = useCallback(() => {
    if (orderMode === 'room-service') {
      const firstOccupied = roomsList.find(r => r.status === 'Occupied');
      if (firstOccupied) {
        setSelectedRoomId(firstOccupied.id);
        setCartItems([]);
        setDeliveryInstructions('');
        notify?.(`New Room Service ticket ready for Room ${firstOccupied.id}!`, 'info');
      }
    } else if (orderMode === 'delivery') {
      setCartItems([]);
      setDeliveryCustomerName('');
      setDeliveryCustomerPhone('');
      setDeliveryAddress('');
      setDeliveryLandmark('');
      notify?.('New Delivery order ticket ready! Enter customer details.', 'info');
    } else if (orderMode === 'takeaway') {
      setCartItems([]);
      setCustomerName('Rahul Kumar');
      setCustomerPhone('9876543210');
      setCustomerAddress('');
      notify?.('New Takeaway order ticket initialized!', 'info');
    } else {
      const available = tables.find(t => t.status === 'Available');
      if (available) {
        setSelectedTableId(available.id);
        setCartItems([]);
        setTableNotes('');
        notify?.(`New Order started on Table ${available.id}!`, 'info');
      } else {
        setCartItems([]);
        notify?.(`Order cleared for new ticket on Table ${selectedTableId}`, 'info');
      }
    }
  }, [orderMode, roomsList, tables, selectedTableId, notify]);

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

  // Close dropdown on outside click or Esc
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMoreOpen(false);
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

  // Dedicated Bottom Action Toolbar Global Function Keys Controller (F3 - F8, Alt+O)
  useEffect(() => {
    const handleToolbarKeys = (e) => {
      if (['F3', 'F4', 'F5', 'F6', 'F7', 'F8'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.altKey && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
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
        handleOpenMoveTableModal();
        return;
      }

      if (e.key === 'F3') handleHoldOrder();
      if (e.key === 'F4') handleSendKOT();
      if (e.key === 'F5') handlePrintPreBill();
      if (e.key === 'F6') handleSaveRunningOrder();
      if (e.key === 'F7') handleOpenPostRoomModal();
      if (e.key === 'F8') handleOpenSettleDrawer();
    };
    window.addEventListener('keydown', handleToolbarKeys);
    return () => window.removeEventListener('keydown', handleToolbarKeys);
  }, [
    activeOrder,
    cartItems,
    isPostToRoomModalOpen,
    isMoveTableModalOpen,
    handleOpenMoveTableModal,
    showSettleModal,
    showBillPrintModal,
    showHeldOrdersModal,
    showOrdersListModal,
    showCustomerSearchModal,
    handleHoldOrder,
    handleSendKOT,
    handlePrintPreBill,
    handleSaveRunningOrder,
    handleOpenPostRoomModal,
    handleOpenSettleDrawer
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
    const handleSpatialKeyDown = (e) => {
      // Global shortcut Alt+O toggles Orders Drawer
      if (e.altKey && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        setIsOrdersDrawerOpen(prev => !prev);
        setHighlightedOrderIndex(0);
        return;
      }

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
          return;
        }
        if (orderMode === 'orders') {
          e.preventDefault();
          handleSwitchOrderMode('dine-in');
          return;
        }
        if (searchQuery || orderSearchQuery) {
          e.preventDefault();
          setSearchQuery('');
          setOrderSearchQuery('');
          return;
        }
      }

      if (isModalOpen) return;

      // Function Keys
      if (e.key === 'F1') {
        e.preventDefault();
        if (orderMode === 'orders') {
          document.getElementById('orders-search-input')?.focus();
        } else if (orderMode === 'delivery') {
          setShowCustomerSearchModal(true);
        }
        return;
      }
      if (e.key === 'F2') {
        e.preventDefault();
        handleNewOrder();
        return;
      }
      if (e.ctrlKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        handleOpenPostToRoomModal();
        return;
      }
      if (e.altKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        handleOpenMoveTableModal();
        return;
      }
      if (e.ctrlKey && !e.altKey && e.key === '1') {
        e.preventDefault();
        handleSwitchOrderMode('dine-in');
        return;
      }
      if (e.ctrlKey && !e.altKey && e.key === '2') {
        e.preventDefault();
        handleSwitchOrderMode('room-service');
        return;
      }
      if (e.ctrlKey && !e.altKey && e.key === '3') {
        e.preventDefault();
        handleSwitchOrderMode('takeaway');
        return;
      }
      if (e.ctrlKey && !e.altKey && e.key === '4') {
        e.preventDefault();
        handleSwitchOrderMode('delivery');
        return;
      }

      // =========================================================================
      // 100% MOUSE-FREE 2D SPATIAL ENGINE (Tables <-> Menu <-> Cart)
      // =========================================================================

      // If user is currently typing in an input/textarea
      const activeEl = document.activeElement;
      const isInput = activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA';
      if (isInput) {
        if (activeEl?.id === 'pos-food-search' && e.key === 'ArrowDown') {
          e.preventDefault();
          activeEl.blur();
          setActiveZone(ZONE_MENU);
          setFocusedItemIndex(0);
        }
        return;
      }

      // 1. Tab / Shift+Tab (Zone Cycling)
      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) {
          // Reverse: CART -> MENU -> TABLES -> CART
          if (activeZone === ZONE_CART) {
            setActiveZone(ZONE_MENU);
          } else if (activeZone === ZONE_MENU) {
            setActiveZone(ZONE_TABLES);
          } else {
            setActiveZone(ZONE_CART);
            setFocusedCartIndex(prev => cartItems.length > 0 ? (prev >= 0 ? Math.min(prev, cartItems.length - 1) : 0) : -1);
          }
        } else {
          // Forward: TABLES -> MENU -> CART -> TABLES
          if (activeZone === ZONE_TABLES) {
            setActiveZone(ZONE_MENU);
          } else if (activeZone === ZONE_MENU) {
            setActiveZone(ZONE_CART);
            setFocusedCartIndex(prev => cartItems.length > 0 ? (prev >= 0 ? Math.min(prev, cartItems.length - 1) : 0) : -1);
          } else {
            setActiveZone(ZONE_TABLES);
          }
        }
        return;
      }

      // 2. Enter / Space: Select Table or Add Dish
      if (e.key === 'Enter' || e.key === ' ') {
        if (activeZone === ZONE_TABLES) {
          e.preventDefault();
          if (orderMode === 'room-service') {
            const room = filteredRooms[focusedTableIndex];
            if (room) {
              if (room.status === 'Vacant') {
                notify?.('Room is vacant. Only occupied rooms can receive room service.', 'error');
              } else {
                handleSelectRoom(room);
                notify?.(`Selected Room ${room.id} (${room.guest})`, 'info');
              }
            }
          } else {
            const table = filteredTables[focusedTableIndex];
            if (table) {
              handleSelectTable(table);
              notify?.(`Selected Table ${table.id} (${table.status})`, 'info');
            }
          }
          return;
        }

        if (activeZone === ZONE_MENU) {
          e.preventDefault();
          const dish = filteredCatalog[focusedItemIndex];
          if (dish) {
            const isHalf = selectedPortions[dish.code] === 'H';
            handleAddToCart(dish, isHalf ? 'H' : 'F');
            notify?.(`Added ${dish.name} (${isHalf ? 'Half' : 'Full'}) to order!`, 'success');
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

      // 4. Cart Quantity Adjustments (+, -, Delete, Backspace)
      if (activeZone === ZONE_CART && cartItems.length > 0) {
        const safeIdx = Math.max(0, Math.min(focusedCartIndex >= 0 ? focusedCartIndex : 0, cartItems.length - 1));
        const item = cartItems[safeIdx];
        if (item) {
          if (e.key === '+' || e.key === '=') {
            e.preventDefault();
            handleUpdateQty(item.code, item.portion, 1);
            return;
          }
          if (e.key === '-' || e.key === '_') {
            e.preventDefault();
            handleUpdateQty(item.code, item.portion, -1);
            return;
          }
          if (e.key === 'Delete' || e.key === 'Backspace' || e.key === 'd' || e.key === 'D') {
            e.preventDefault();
            handleRemoveItem(item.code, item.portion);
            setFocusedCartIndex(prev => Math.max(0, Math.min(prev, cartItems.length - 2)));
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
        const menuCols = isParcelOrDelivery ? 4 : 5;

        // ---------- ZONE_TABLES ----------
        if (activeZone === ZONE_TABLES) {
          const col = focusedTableIndex % 3;

          if (e.key === 'ArrowRight') {
            if (col < 2 && focusedTableIndex + 1 < tableItemsCount) {
              setFocusedTableIndex(i => i + 1);
            } else {
              // Leap to ZONE_MENU
              setActiveZone(ZONE_MENU);
              setFocusedItemIndex(prev => Math.min(prev, menuItemsCount - 1));
            }
          } else if (e.key === 'ArrowLeft') {
            if (col > 0) {
              setFocusedTableIndex(i => i - 1);
            }
          } else if (e.key === 'ArrowDown') {
            if (focusedTableIndex + 3 < tableItemsCount) {
              setFocusedTableIndex(i => i + 3);
            } else if (focusedTableIndex < tableItemsCount - 1) {
              setFocusedTableIndex(tableItemsCount - 1);
            }
          } else if (e.key === 'ArrowUp') {
            if (focusedTableIndex - 3 >= 0) {
              setFocusedTableIndex(i => i - 3);
            }
          }
          return;
        }

        // ---------- ZONE_MENU ----------
        if (activeZone === ZONE_MENU) {
          const col = focusedItemIndex % menuCols;

          if (e.key === 'ArrowLeft') {
            if (col > 0) {
              setFocusedItemIndex(i => i - 1);
            } else {
              // Leap to ZONE_TABLES
              setActiveZone(ZONE_TABLES);
              setFocusedTableIndex(prev => Math.min(prev, tableItemsCount - 1));
            }
          } else if (e.key === 'ArrowRight') {
            if (col < menuCols - 1 && focusedItemIndex + 1 < menuItemsCount) {
              setFocusedItemIndex(i => i + 1);
            } else {
              // Leap to ZONE_CART
              setActiveZone(ZONE_CART);
              setFocusedCartIndex(cartItems.length > 0 ? (focusedCartIndex >= 0 ? Math.min(focusedCartIndex, cartItems.length - 1) : 0) : -1);
            }
          } else if (e.key === 'ArrowDown') {
            if (focusedItemIndex + menuCols < menuItemsCount) {
              setFocusedItemIndex(i => i + menuCols);
            } else if (focusedItemIndex < menuItemsCount - 1) {
              setFocusedItemIndex(menuItemsCount - 1);
            }
          } else if (e.key === 'ArrowUp') {
            if (focusedItemIndex - menuCols >= 0) {
              setFocusedItemIndex(i => i - menuCols);
            }
          }
          return;
        }

        // ---------- ZONE_CART ----------
        if (activeZone === ZONE_CART) {
          if (e.key === 'ArrowLeft') {
            // Leap back to ZONE_MENU
            setActiveZone(ZONE_MENU);
            setFocusedItemIndex(prev => Math.min(prev, menuItemsCount - 1));
          } else if (e.key === 'ArrowDown') {
            if (cartItems.length > 0) {
              setFocusedCartIndex(i => Math.min(cartItems.length - 1, (i < 0 ? 0 : i) + 1));
            }
          } else if (e.key === 'ArrowUp') {
            if (cartItems.length > 0) {
              setFocusedCartIndex(i => Math.max(0, (i < 0 ? 0 : i) - 1));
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

  return (
    <>
      {/* 1. Native Mobile App (< 1024px) - Touch-Optimized with Zero Collisions */}
      <div className="lg:hidden w-full max-w-full overflow-x-hidden min-h-screen bg-slate-50 text-slate-900 select-none pb-20">
        <MobileRestaurantPOSApp />
      </div>

      {/* 2. Desktop Workstation (>= 1024px) - Unaltered Desktop Standard */}
      <div className="hidden lg:flex w-full max-w-full h-full flex-col justify-between bg-[#f8fafc] antialiased text-slate-800 overflow-hidden">
      {/* =========================================================================
       * 1. TOP HERO HEADER ROW (Unified Enterprise Segmented Toolbar - Responsive)
       * ========================================================================= */}
      <header className="relative z-30 w-full bg-white border-b border-slate-200/90 px-3 md:px-4 py-2.5 md:py-2 flex flex-col md:flex-row md:items-center justify-between gap-2.5 select-none min-h-[54px]">
        {/* Zone 1: Left Brand & Terminal Info (Compact & Responsive) */}
        <div className="flex items-center justify-between w-full md:w-auto shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs shrink-0">
              <UtensilsCrossed className="w-4 h-4"/>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xs md:text-sm font-bold text-slate-900 tracking-tight whitespace-nowrap leading-none">
                  Restaurant POS
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full whitespace-nowrap leading-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {selectedTableId || 'T-01'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium whitespace-nowrap leading-tight mt-0.5">
                Table {selectedTableId} • {activeOrderMode.replace('_', ' ')}
              </p>
            </div>
          </div>

          {/* Mobile Scan Menu Button */}
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="md:hidden h-8 px-2.5 bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 rounded-xl text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-violet-600"/>
            <span>Scan Menu</span>
          </button>
        </div>

        {/* Zone 2: Center Segmented Order Mode (Strict 2x2 Grid on Mobile, Equal h-9) */}
        <div className="grid grid-cols-2 lg:flex lg:items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 gap-1.5 w-full lg:w-auto shrink-0">
          {[
            { id: 'DINE_IN', label: 'Dine-In', icon: Utensils, shortcut: 'F4' },
            { id: 'ROOM_SERVICE', label: 'Room Service', icon: BedDouble, shortcut: 'F5' },
            { id: 'TAKEAWAY', label: 'Takeaway', icon: ShoppingBag, shortcut: 'F6' },
            { id: 'DELIVERY', label: 'Home Delivery', icon: Bike, shortcut: 'Ctrl+4' }
          ].map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeOrderMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-pos-zone="header"
                data-pos-row="0"
                data-pos-col={idx}
                tabIndex={0}
                onClick={() => {
                  setActiveOrderMode(tab.id);
                  handleSwitchOrderMode(tab.id.toLowerCase().replace('_', '-'));
                }}
                className={`h-9 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer shrink-0 outline-none focus:ring-2 focus:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-blue-600 shadow-xs border border-slate-200/80 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`w-4 h-4 md:w-3.5 md:h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className="whitespace-nowrap">{tab.label}</span>
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded leading-none hidden sm:inline-block ${
                  isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-400'
                }`}>
                  {tab.shortcut}
                </span>
              </button>
            );
          })}
        </div>

        {/* Zone 3: Right Action Buttons (Uniform h-8, Responsive Wrap) */}
        <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto shrink-0">
          {/* Orders Tracker */}
          <button
            type="button"
            data-pos-zone="header"
            data-pos-row="0"
            data-pos-col={4}
            tabIndex={0}
            onClick={() => {
              setIsOrdersDrawerOpen(true);
              setHighlightedOrderIndex(0);
            }}
            className={`h-8 px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0 outline-none focus:ring-2 focus:ring-blue-600 flex-1 sm:flex-initial justify-center ${
              isOrdersDrawerOpen
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
            }`}
            title="View Running & Held Orders (Alt+O)"
          >
            <ListOrdered className="w-3.5 h-3.5 text-slate-500"/>
            <span>Active & Held Orders</span>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-1.5 py-0.2 rounded-full border border-blue-200 leading-none">
              {heldOrders.length > 0 ? `${heldOrders.length} Held` : (sourceCounts.All || 11)}
            </span>
            <kbd className="hidden sm:inline-block font-mono text-[9px] bg-slate-100 border border-slate-200 px-1 rounded text-slate-500 font-bold">
              Alt+O
            </kbd>
          </button>

          {/* Scan Menu AI */}
          <button
            type="button"
            data-pos-zone="header"
            data-pos-row="0"
            data-pos-col={5}
            tabIndex={0}
            onClick={() => setIsUploadModalOpen(true)}
            className="hidden sm:flex h-8 px-2.5 rounded-xl border border-violet-200 bg-violet-50/70 hover:bg-violet-100/80 text-violet-700 text-xs font-semibold items-center gap-1 shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 outline-none focus:ring-2 focus:ring-violet-600"
            title="Upload printed menu (AI OCR)"
          >
            <Camera className="w-3.5 h-3.5 text-violet-600"/>
            <span>Scan Menu</span>
            <span className="bg-violet-200 text-violet-800 text-[9px] font-bold px-1 py-0.2 rounded uppercase leading-none">
              AI
            </span>
          </button>

          {/* Live KOT Orders */}
          <button
            type="button"
            data-pos-zone="header"
            data-pos-row="0"
            data-pos-col={6}
            tabIndex={0}
            onClick={() => setIsKotModalOpen(true)}
            className={`h-8 px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0 outline-none focus:ring-2 focus:ring-blue-600 flex-1 sm:flex-initial justify-center ${
              isKotModalOpen
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
            }`}
            title="Kitchen Order Tickets"
          >
            <ChefHat className="w-3.5 h-3.5 text-slate-500"/>
            <span>KOT</span>
            <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full leading-none animate-pulse">
              {activeKotCount || 14}
            </span>
          </button>

          {/* Primary New Order CTA */}
          <button
            type="button"
            data-pos-zone="header"
            data-pos-row="0"
            data-pos-col={7}
            tabIndex={0}
            onClick={handleCreateNewOrder}
            className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 outline-none focus:ring-2 focus:ring-blue-600 flex-1 sm:flex-initial justify-center"
          >
            <Plus className="w-3.5 h-3.5"/>
            <span>New Order</span>
            <kbd className="hidden sm:inline-block bg-white/20 border border-white/30 text-[10px] font-bold text-white px-1.5 py-0.2 rounded shadow-2xs leading-none">
              F2
            </kbd>
          </button>

          {/* Secondary More Menu */}
          <div className="relative shrink-0" ref={moreMenuRef}>
            <button
              type="button"
              data-pos-zone="header"
              data-pos-row="0"
              data-pos-col={8}
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                setIsMoreOpen(prev => !prev);
              }}
              className={`h-8 w-8 rounded-xl border transition-all cursor-pointer shadow-2xs flex items-center justify-center outline-none focus:ring-2 focus:ring-blue-600 ${
                isMoreOpen
                  ? 'bg-blue-50 border-blue-300 text-blue-700 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900'
              }`}
              title="More Actions"
              aria-label="More actions"
              aria-expanded={isMoreOpen}
            >
              <MoreHorizontal className="w-3.5 h-3.5"/>
            </button>
            {isMoreOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-slate-200/90 rounded-2xl shadow-xl p-1.5 z-50 space-y-1 text-xs animate-in fade-in zoom-in-95">
                <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Quick Workstation Tools
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsUploadModalOpen(true);
                    setIsMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-violet-50 text-violet-700 flex items-center gap-2 font-semibold cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Camera className="w-3.5 h-3.5 text-violet-600" />
                  <span className="flex-1">Scan Menu Card (AI OCR)</span>
                  <span className="bg-violet-200 text-violet-800 text-[9px] font-bold px-1 py-0.2 rounded uppercase">
                    AI
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOrdersDrawerOpen(true);
                    setActiveDrawerTab('HELD');
                    setHighlightedOrderIndex(0);
                    setIsMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-between cursor-pointer transition-colors whitespace-nowrap"
                >
                  <div className="flex items-center gap-2">
                    <PauseCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Held Orders Queue</span>
                  </div>
                  <kbd className="font-mono text-[10px] bg-slate-100 border border-slate-200 px-1 rounded text-slate-500 font-bold">
                    Alt+O
                  </kbd>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOrdersDrawerOpen(true);
                    setIsMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-blue-50 text-blue-700 flex items-center justify-between cursor-pointer transition-colors whitespace-nowrap"
                >
                  <div className="flex items-center gap-2">
                    <ListOrdered className="w-3.5 h-3.5 text-blue-600" />
                    <span>Active Orders Registry</span>
                  </div>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded-full">
                    {sourceCounts.All || 11}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsKotModalOpen(true);
                    setIsMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-50 text-rose-700 flex items-center justify-between cursor-pointer transition-colors whitespace-nowrap"
                >
                  <div className="flex items-center gap-2">
                    <ChefHat className="w-3.5 h-3.5 text-rose-600" />
                    <span>Live Kitchen Tickets</span>
                  </div>
                  <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded-full">
                    {activeKotCount || 14}
                  </span>
                </button>
                <div className="border-t border-slate-100 my-1"></div>
                <button
                  type="button"
                  onClick={() => {
                    handleClearTable();
                    setIsMoreOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-semibold cursor-pointer transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                  <span>Clear Active Table</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================================
       * 2. MAIN WORKSPACE (Zero Vertical Scroll)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 flex flex-col justify-between p-2.5 md:p-3 gap-2.5 lg:overflow-hidden">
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
                          <span className="text-[9px] text-slate-400 font-mono block">
                            {order.time.split(' ').slice(-2).join(' ')}
                          </span>
                        </div>

                        {/* Type */}
                        <div className="col-span-2 flex items-center gap-1 min-w-0 pr-1">
                          <TypeIcon className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                          <span className="text-[11px] text-slate-700 truncate font-semibold">
                            {order.type}
                          </span>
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
         * MAIN 3-COLUMN WORKSPACE (Dine-in, Room Service, Takeaway, Delivery)
         * ======================================================================= */
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 lg:overflow-hidden">
        {isParcelOrDelivery ? (
          /* -----------------------------------------------------------------------
           * PANEL 1: VERTICAL CATEGORY NAVIGATION SIDEBAR (~18% width)
           * ----------------------------------------------------------------------- */
          <div className="w-full lg:w-[18%] bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs flex flex-col justify-between h-auto lg:h-full max-h-60 lg:max-h-none lg:overflow-hidden flex-shrink-0">
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="pb-1.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                <span className="font-bold text-xs text-slate-900">Categories</span>
                <span className="text-[10px] font-semibold text-slate-400 font-mono">
                  {(isDelivery ? DELIVERY_CATEGORIES : TAKEAWAY_CATEGORIES).length} Items
                </span>
              </div>

              {/* Vertical Category Rail */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-1 py-1.5 pr-0.5">
                {(isDelivery ? DELIVERY_CATEGORIES : TAKEAWAY_CATEGORIES).map((cat, cIdx) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      data-pos-zone="categories"
                      data-pos-row={cIdx}
                      data-pos-col={0}
                      tabIndex={0}
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer outline-none ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs font-bold'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/70'
                      } focus:ring-2 focus:ring-blue-600`}
                    >
                      <span className="truncate">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions for Category Rail: Hold Order & Clear Order */}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={isDelivery ? handleHoldDelivery : handleHoldTakeaway}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-amber-500"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Hold Order (F3)</span>
              </button>

              <button
                type="button"
                onClick={isDelivery ? handleClearDelivery : handleClearTakeaway}
                className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-rose-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Order</span>
              </button>
            </div>
          </div>
        ) : (
          /* -----------------------------------------------------------------------
           * COLUMN 1: TABLES / ROOMS MATRIX & DEDICATED INFO PANEL (~22% width)
           * ----------------------------------------------------------------------- */
          <div className="w-full lg:w-[22%] flex flex-col gap-2 h-auto lg:h-full lg:overflow-hidden flex-shrink-0">
            {/* Tables or Rooms Matrix Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs flex-1 min-h-0 max-h-72 lg:max-h-none flex flex-col overflow-hidden">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 flex-shrink-0">
                <span className="font-bold text-xs text-slate-900">
                  {orderMode === 'room-service' ? 'Rooms' : 'Tables'}
                </span>
                <div className="flex items-center gap-1 text-[10px]">
                  {orderMode === 'room-service'
                    ? [
                        { id: 'All', label: `All (${roomCounts.all})` },
                        { id: 'Occupied', label: `Occupied (${roomCounts.occupied})` },
                        { id: 'Vacant', label: `Vacant (${roomCounts.vacant})` }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setRoomFilter(tab.id)}
                          className={`px-1.5 py-0.5 rounded font-semibold transition-all cursor-pointer ${
                            roomFilter === tab.id
                              ? 'bg-blue-600 text-white shadow-2xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))
                    : [
                        { id: 'All', label: `All (${tableCounts.all})` },
                        { id: 'Available', label: `Available (${tableCounts.available})` },
                        { id: 'Occupied', label: `Occupied (${tableCounts.occupied})` }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setTableFilter(tab.id)}
                          className={`px-1.5 py-0.5 rounded font-semibold transition-all cursor-pointer ${
                            tableFilter === tab.id
                              ? 'bg-blue-600 text-white shadow-2xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                </div>
              </div>

              {/* Dense 3-Column Grid: Rooms or Tables */}
              <div className="grid grid-cols-3 gap-1.5 overflow-y-auto flex-1 content-start pt-1.5 pr-0.5">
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
                        title={!isOccupied ? "Room is vacant" : `Room ${room.id} - ${room.guest}`}
                        onClick={() => {
                          setActiveZone(ZONE_TABLES);
                          setFocusedTableIndex(rIdx);
                          if (!isOccupied) {
                            notify?.('Room is vacant. Only occupied rooms can receive room service.', 'error');
                            return;
                          }
                          handleSelectRoom(room);
                        }}
                        className={`p-1.5 rounded-xl flex flex-col items-center justify-center text-center transition-all outline-none ${
                          !isOccupied
                            ? 'bg-slate-50 border border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                            : isFocused
                            ? 'ring-2 ring-blue-600 ring-offset-2 scale-[1.03] shadow-md z-10 font-bold bg-blue-50/90 cursor-pointer'
                            : isSelected
                            ? 'ring-2 ring-blue-600 border-blue-600 bg-blue-50/60 shadow-2xs font-bold cursor-pointer'
                            : 'bg-rose-50 border border-rose-200 text-rose-800 hover:border-rose-300 cursor-pointer'
                        } ${isOccupied ? 'focus:ring-2 focus:ring-blue-600 focus:ring-offset-1' : ''}`}
                      >
                        <span className="font-bold text-xs leading-tight">{room.id}</span>
                        <span className="text-[9px] truncate max-w-[90%] opacity-85 mt-0.5 leading-none">
                          {room.type}
                        </span>
                        <span
                          className={`text-[8px] px-1 py-0.2 rounded-full font-bold mt-1 ${
                            isOccupied
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {isOccupied ? 'Occupied' : 'Vacant'}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  filteredTables.map((table, tIdx) => {
                    const isSelected = table.id === selectedTableId;
                    const isAvailable = table.status === 'Available';
                    const isFocused = activeZone === ZONE_TABLES && focusedTableIndex === tIdx;
                    const row = Math.floor(tIdx / 3);
                    const col = tIdx % 3;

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
                        className={`p-1.5 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all outline-none ${
                          isFocused
                            ? 'ring-2 ring-blue-600 ring-offset-2 scale-[1.03] shadow-md z-10 font-bold bg-blue-50/90'
                            : isSelected
                            ? 'ring-2 ring-blue-500/80 border-blue-500 bg-blue-50/60 font-bold'
                            : isAvailable
                            ? 'bg-emerald-50/70 border border-emerald-200 text-emerald-800 hover:border-emerald-300'
                            : 'bg-rose-50 border border-rose-200 text-rose-800 hover:border-rose-300'
                        } focus:ring-2 focus:ring-blue-600 focus:ring-offset-1`}
                      >
                        <span className="font-bold text-xs leading-tight">{table.id}</span>
                        <span className="text-[9px] opacity-75 mt-0.5 leading-none">{table.capacity}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Dedicated Info Card: Room & Guest Info OR Table Info */}
            {orderMode === 'room-service' ? (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs space-y-1.5 flex-shrink-0">
                <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-bold text-xs text-slate-900">Room Info</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => findAndFocus('tables', 0, 0)}
                    className="text-blue-600 hover:text-blue-700 text-[11px] font-semibold cursor-pointer underline hover:no-underline"
                  >
                    Change Room
                  </button>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  {/* Target Room Number Input & Dropdown Selector */}
                  <div className="flex justify-between items-center text-slate-600 gap-1.5 p-1.5 bg-blue-50/70 border border-blue-200/80 rounded-xl">
                    <span className="font-bold text-blue-900 whitespace-nowrap flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-blue-600" />
                      <span>Target Room:</span>
                    </span>
                    <div className="flex items-center gap-1.5 flex-1 max-w-[210px] justify-end">
                      <input
                        type="text"
                        value={selectedRoomId}
                        onChange={(e) => {
                          const val = e.target.value.trim();
                          setSelectedRoomId(val);
                          const matched = roomsList.find(r => String(r.id) === val);
                          if (matched) handleSelectRoom(matched);
                        }}
                        placeholder="e.g. 204"
                        className="w-16 h-7 px-1.5 bg-white border border-blue-300 rounded-lg text-xs font-bold text-blue-700 text-center outline-none focus:ring-2 focus:ring-blue-500 font-mono shadow-2xs"
                        title="Enter target room number"
                      />
                      <div className="w-32">
                        <MoliaanSelect
                          value={String(selectedRoomId)}
                          onChange={(val) => {
                            setSelectedRoomId(val);
                            const matched = roomsList.find(r => String(r.id) === val);
                            if (matched) handleSelectRoom(matched);
                          }}
                          options={roomsList.map(r => ({
                            value: String(r.id),
                            label: `Room ${r.id} (${r.status === 'Occupied' ? r.guest : 'Vacant'})`
                          }))}
                          size="sm"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Room Delivery Surcharge:</span>
                    <span className="font-bold text-blue-700 font-mono bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded text-[10px]">
                      +15% on Food Total (Auto-Applied)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Primary Guest:</span>
                    <span className="font-bold text-slate-900">{selectedRoom.guest || 'In-House Guest'}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Room Bill / Booking ID:</span>
                    <span className="font-mono text-[10px] text-slate-700 font-semibold">{selectedRoom.bookingId}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Running IRD Bill:</span>
                    <span className="font-mono font-bold text-amber-700">₹ {selectedRoom.runningBill}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600 gap-2">
                    <span>Delivery Steward / Runner:</span>
                    <MoliaanSelect
                      value={selectedRunner}
                      onChange={(val) => setSelectedRunner(val)}
                      options={RUNNERS}
                      size="sm"
                      className="w-36"
                    />
                  </div>
                </div>

                {/* Delivery Instructions Box */}
                <div className="pt-1 border-t border-slate-100">
                  <input
                    type="text"
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    placeholder="e.g. Ring bell, deliver on tray with warm water..."
                    className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs space-y-2 flex-shrink-0">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-900">Table Info</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-bold text-[10px] ${
                        selectedTable.status === 'Occupied'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {selectedTable.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleOpenMoveTableModal}
                      className="text-indigo-600 hover:bg-indigo-50 text-[11px] px-2 py-0.5 rounded-lg border border-indigo-200 font-semibold cursor-pointer transition-colors flex items-center gap-1"
                      title="Transfer running food order to another table (Alt+T)"
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      <span>Change Table (Alt+T)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearTable}
                      className="text-rose-600 hover:bg-rose-50 text-[11px] px-2 py-0.5 rounded-lg border border-rose-200 font-semibold cursor-pointer transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Compact 2-Column Key-Value Card with Clean Borders */}
                <div className="grid grid-cols-2 gap-2 p-2 bg-slate-50/80 border border-slate-200 rounded-xl text-xs">
                  {/* Left Column: Selected Table (T2), Steward Name (Ramesh), Guests (3 Pax) */}
                  <div className="space-y-1.5 pr-2 border-r border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-[11px]">Table:</span>
                      <span className="font-bold text-slate-900">{selectedTable.id}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-[11px]">Steward:</span>
                      <span className="font-semibold text-slate-800 truncate max-w-[80px]">{selectedTable.steward || 'Ramesh'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-[11px]">Guests:</span>
                      <span className="font-medium text-slate-700">{selectedTable.capacity ? selectedTable.capacity.replace('Seater', 'Pax') : '3 Pax'}</span>
                    </div>
                  </div>

                  {/* Right Column: Running Time (24m elapsed), Current Running Bill (₹ 662) */}
                  <div className="space-y-1.5 pl-1 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 text-[11px]">Time:</span>
                      <span className="font-mono text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5 text-amber-600" />
                        <span>{selectedTable.startedAt ? '24m elapsed' : 'Active'}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Bill:</span>
                      <span className="font-black text-blue-700 text-xs">
                        ₹ {calculations.grandTotal || (selectedTable.items && selectedTable.items.reduce((acc, it) => acc + (it.rate * it.qty), 0)) || 662}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Table Notes Box */}
                <div className="pt-1">
                  <input
                    type="text"
                    value={tableNotes}
                    onChange={(e) => setTableNotes(e.target.value)}
                    placeholder="Enter table notes..."
                    className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 placeholder:text-slate-400 font-medium"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* -----------------------------------------------------------------------
         * COLUMN 2: VISUAL FOOD CATALOG WITH HIGH-RES IMAGES (~48% or ~50% width)
         * ----------------------------------------------------------------------- */}
        <div className={`w-full ${isDelivery ? 'lg:w-[48%]' : isTakeaway ? 'lg:w-[50%]' : 'lg:w-[48%]'} bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs flex flex-col gap-2 h-auto lg:h-full min-h-[420px] lg:min-h-0 lg:overflow-hidden min-w-0`}>
          {/* Category Pills & Search Strip (Single Row) */}
          {isParcelOrDelivery ? (
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 flex-shrink-0">
              <div className="relative w-48 flex-shrink-0">
                <input
                  id="pos-food-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search food item... (F3)"
                  className="w-full h-7 text-[11px] pl-6 pr-6 bg-slate-100 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder:text-slate-400"
                />
                <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2 pointer-events-none" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                    title="Clear Search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Subcategories Horizontal Bar */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 flex-1 justify-end">
                {TAKEAWAY_SUBCATS.map(subcat => (
                  <button
                    key={subcat}
                    type="button"
                    onClick={() => setActiveCategory(subcat)}
                    className={`text-[11px] px-2.5 py-1 rounded-full whitespace-nowrap font-semibold cursor-pointer transition-all ${
                      activeCategory === subcat
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    {subcat}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2 border-b border-slate-100 flex-shrink-0">
              {/* Category Wrapped Chip Container (Zero Cut / Scroll) */}
              <div className="flex flex-wrap gap-1.5 w-full md:flex-1 py-1">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`h-7 px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                      activeCategory === cat
                        ? 'bg-blue-600 text-white shadow-2xs font-bold'
                        : 'bg-slate-100 hover:bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Food Item Box */}
              <div className="flex items-center h-8 md:h-7 bg-white border border-slate-200 rounded-xl md:rounded-lg shadow-2xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all overflow-hidden w-full md:w-52 shrink-0">
                <div className="pl-2.5 pr-1.5 text-blue-600 flex items-center justify-center pointer-events-none">
                  <Search className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                </div>
                <input
                  id="pos-food-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search food item... (F3)"
                  className="w-full h-full bg-transparent text-xs md:text-[11px] text-slate-800 placeholder:text-slate-400 outline-none font-medium pr-1"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer mr-1"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="mr-2 text-[9px] font-mono text-slate-400 bg-slate-100 px-1 py-0.2 rounded border border-slate-200 pointer-events-none font-bold hidden sm:inline-block">
                    F3
                  </kbd>
                )}
              </div>
            </div>
          )}

          {/* Food Items Grid (4-Column in Takeaway & Delivery, 5-Column in Dine-in) */}
          <div className={`grid grid-cols-2 sm:grid-cols-3 ${isParcelOrDelivery ? 'lg:grid-cols-4 gap-2.5' : 'lg:grid-cols-5 gap-2'} overflow-y-auto flex-1 content-start p-2`}>
            {filteredCatalog.map((dish, dIdx) => {
              const isHalf = selectedPortions[dish.code] === 'H';
              const displayRate = dish.hasPortions ? (isHalf ? dish.halfRate : dish.rate) : dish.rate;
              const colsCount = isParcelOrDelivery ? 4 : 5;
              const row = Math.floor(dIdx / colsCount);
              const col = dIdx % colsCount;
              const isFocused = activeZone === ZONE_MENU && focusedItemIndex === dIdx;

              return (
                <div
                  key={dish.code}
                  id={`pos-dish-${dIdx}`}
                  data-pos-zone="menu"
                  data-pos-row={row}
                  data-pos-col={col}
                  data-dish-index={dIdx}
                  tabIndex={0}
                  onClick={() => {
                    setActiveZone(ZONE_MENU);
                    setFocusedItemIndex(dIdx);
                  }}
                  className={`relative border ${
                    isFocused
                      ? 'border-blue-500 ring-2 ring-blue-600 ring-offset-2 scale-[1.01] shadow-md z-10 bg-blue-50/20'
                      : 'border-slate-200/90 hover:border-blue-400 hover:shadow-sm bg-white'
                  } rounded-xl p-2 flex flex-col justify-between transition-all outline-none overflow-visible cursor-pointer`}
                >
                  {/* Food Image Thumbnail */}
                  <div className={`relative overflow-hidden rounded-md bg-slate-100 ${isParcelOrDelivery ? 'h-20' : 'h-16'} w-full flex-shrink-0`}>
                    <img
                      src={dish.image}
                      alt={dish.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';
                      }}
                      className="h-full w-full object-cover transform hover:scale-105 transition-transform duration-200"
                    />
                    {/* Veg / Non-Veg Indicator Dot */}
                    <div className={`absolute top-1 left-1 w-3 h-3 bg-white/95 backdrop-blur-xs border flex items-center justify-center rounded-xs shadow-2xs ${
                      dish.isVeg ? 'border-emerald-600' : 'border-rose-600'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${dish.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                    </div>
                  </div>

                  {/* Dish Name */}
                  <h4 className="text-xs font-semibold text-slate-800 line-clamp-1 leading-tight mt-1" title={dish.name}>
                    {dish.name}
                  </h4>

                  {/* Price & Portion Row (Line 1) */}
                  <div className="flex items-center justify-between mt-1 mb-1.5 min-h-[20px]">
                    <span className="font-bold text-xs text-slate-900">
                      ₹ {displayRate}
                    </span>

                    {dish.hasPortions ? (
                      <div className="flex items-center bg-slate-100 rounded p-0.5 gap-0.5 border border-slate-200">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPortions(prev => ({ ...prev, [dish.code]: 'H' }));
                          }}
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold cursor-pointer transition-all ${
                            isHalf ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          H
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPortions(prev => ({ ...prev, [dish.code]: 'F' }));
                          }}
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold cursor-pointer transition-all ${
                            !isHalf ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          F
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium">Std</span>
                    )}
                  </div>

                  {/* Dynamic Keyboard-Aware CTA Area (Line 2) */}
                  {isFocused ? (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(dish, isHalf ? 'H' : 'F');
                      }}
                      className="w-full py-1 bg-blue-600 text-white rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 shadow-xs animate-in fade-in duration-100 cursor-pointer"
                    >
                      <span>↵ Enter to Add</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(dish, isHalf ? 'H' : 'F');
                      }}
                      className="w-full py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>+ Add</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* -----------------------------------------------------------------------
         * COLUMN 3: ORDER SUMMARY LEDGER & REAL-TIME BILL (~34%, ~32% or ~30% width)
         * ----------------------------------------------------------------------- */}
        <div className={`w-full ${isDelivery ? 'lg:w-[34%]' : isTakeaway ? 'lg:w-[32%]' : 'lg:w-[30%]'} bg-white border border-slate-200/90 rounded-2xl p-2.5 shadow-xs flex flex-col justify-between h-auto lg:h-full lg:overflow-hidden min-w-0 flex-shrink-0`}>
          {isDelivery ? (
            /* =========================================================================
             * DELIVERY ORDER PANEL & LIVE ROUTE TERMINAL
             * ========================================================================= */
            <>
              {/* Delivery Header Strip */}
              <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Bike className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-xs text-slate-900 leading-none">
                        Delivery Order
                      </h3>
                      <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded-full">
                        Home Delivery
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimer(deliveryTimer)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMoreActions(!showMoreActions)}
                      className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                      title="More options"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Quick Order Mode Switcher Strip */}
                <div className="grid grid-cols-4 gap-1 bg-slate-100/80 p-0.5 rounded-lg text-[10px]">
                  {[
                    { id: 'dine-in', label: 'Dine-In' },
                    { id: 'room-service', label: 'Room Svc' },
                    { id: 'takeaway', label: 'Takeaway' },
                    { id: 'delivery', label: 'Delivery' }
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSwitchOrderMode(m.id)}
                      className={`py-0.5 px-1 rounded-md font-semibold text-center transition-all cursor-pointer truncate ${
                        orderMode === m.id
                          ? 'bg-blue-600 text-white shadow-2xs font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer & Address Details Card (with Integrated Route Map) */}
              <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-2 flex-shrink-0 my-1 space-y-1.5">
                {/* Section Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-800">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    <span>Customer Details</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowCustomerSearchModal(true)}
                      className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Search className="w-2.5 h-2.5" />
                      <span>Search (F1)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryCustomerName('');
                        setDeliveryCustomerPhone('');
                        setDeliveryAddress('');
                        setDeliveryLandmark('');
                        notify?.('Ready for new customer details.', 'info');
                      }}
                      className="text-slate-600 hover:text-slate-900 border border-slate-200 bg-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 cursor-pointer hover:bg-slate-50"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>New</span>
                    </button>
                  </div>
                </div>

                {/* Split Grid: Left ~60% Inputs, Right ~40% Route Map */}
                <div className="grid grid-cols-12 gap-1.5 items-stretch">
                  {/* Left Column (Inputs) */}
                  <div className="col-span-7 space-y-1">
                    {/* Name & Phone in 2 compact columns */}
                    <div className="grid grid-cols-2 gap-1">
                      <div className="relative">
                        <input
                          type="text"
                          value={deliveryCustomerName}
                          onChange={(e) => setDeliveryCustomerName(e.target.value)}
                          placeholder="Customer Name"
                          className="w-full text-[11px] px-2 py-1 pl-5 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-semibold text-slate-800"
                        />
                        <User className="w-2.5 h-2.5 text-slate-400 absolute left-1.5 top-2 pointer-events-none" />
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={deliveryCustomerPhone}
                          onChange={(e) => setDeliveryCustomerPhone(e.target.value)}
                          placeholder="Phone Number"
                          className="w-full text-[11px] px-2 py-1 pl-5 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-mono text-slate-800"
                        />
                        <Phone className="w-2.5 h-2.5 text-slate-400 absolute left-1.5 top-2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Street Address */}
                    <div className="relative">
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Delivery Street Address"
                        className="w-full text-[11px] px-2 py-1 pl-5 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                      />
                      <MapPin className="w-2.5 h-2.5 text-slate-400 absolute left-1.5 top-2 pointer-events-none" />
                    </div>

                    {/* Landmark */}
                    <div className="relative">
                      <input
                        type="text"
                        value={deliveryLandmark}
                        onChange={(e) => setDeliveryLandmark(e.target.value)}
                        placeholder="Landmark (e.g. Near SBI Bank)"
                        className="w-full text-[11px] px-2 py-1 pl-5 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                      />
                      <Star className="w-2.5 h-2.5 text-amber-500 absolute left-1.5 top-2 pointer-events-none" />
                    </div>

                    {/* Radio Options: Type (Home vs Pickup) & Timing (ASAP vs Schedule) */}
                    <div className="flex items-center justify-between text-[10px] font-medium text-slate-600 pt-0.5">
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="delivType"
                            value="home"
                            checked={deliveryType === 'home'}
                            onChange={() => setDeliveryType('home')}
                            className="text-blue-600 focus:ring-0 w-3 h-3"
                          />
                          <span>Home</span>
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="delivType"
                            value="pickup"
                            checked={deliveryType === 'pickup'}
                            onChange={() => setDeliveryType('pickup')}
                            className="text-blue-600 focus:ring-0 w-3 h-3"
                          />
                          <span>Pickup</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="delivTiming"
                            value="asap"
                            checked={deliveryTiming === 'asap'}
                            onChange={() => setDeliveryTiming('asap')}
                            className="text-blue-600 focus:ring-0 w-3 h-3"
                          />
                          <span>ASAP</span>
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="radio"
                            name="delivTiming"
                            value="schedule"
                            checked={deliveryTiming === 'schedule'}
                            onChange={() => setDeliveryTiming('schedule')}
                            className="text-blue-600 focus:ring-0 w-3 h-3"
                          />
                          <span>Later</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Right Column (~40% Route Map Vector Graphic) */}
                  <div className="col-span-5 bg-white border border-slate-200 rounded-xl p-1.5 relative overflow-hidden flex flex-col justify-between shadow-2xs">
                    {/* Vector Map Preview */}
                    <div className="relative w-full h-[76px] rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
                      <svg viewBox="0 0 200 80" className="w-full h-full object-cover">
                        {/* Background Map Blocks */}
                        <rect x="0" y="0" width="200" height="80" fill="#f8fafc" />
                        <rect x="8" y="6" width="50" height="26" rx="3" fill="#e2e8f0" opacity="0.6" />
                        <rect x="74" y="6" width="44" height="26" rx="3" fill="#e2e8f0" opacity="0.6" />
                        <rect x="134" y="6" width="58" height="26" rx="3" fill="#e2e8f0" opacity="0.6" />
                        <rect x="8" y="48" width="70" height="26" rx="3" fill="#e2e8f0" opacity="0.6" />
                        <rect x="96" y="48" width="96" height="26" rx="3" fill="#e2e8f0" opacity="0.6" />

                        {/* Road Grid Lines */}
                        <path d="M 0 38 L 200 38" stroke="#cbd5e1" strokeWidth="9" />
                        <path d="M 0 38 L 200 38" stroke="#f1f5f9" strokeWidth="5" />
                        <path d="M 66 0 L 66 80" stroke="#cbd5e1" strokeWidth="8" />
                        <path d="M 66 0 L 66 80" stroke="#f1f5f9" strokeWidth="5" />
                        <path d="M 126 0 L 126 80" stroke="#cbd5e1" strokeWidth="8" />
                        <path d="M 126 0 L 126 80" stroke="#f1f5f9" strokeWidth="5" />

                        {/* Dynamic Route Line from Hotel to Destination */}
                        <path
                          d="M 28 38 L 66 38 L 66 18 L 126 18 L 126 38 L 175 38"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Start Point (Hotel) */}
                        <circle cx="28" cy="38" r="5" fill="#1e293b" />
                        <circle cx="28" cy="38" r="2" fill="#f59e0b" />
                        <text x="28" y="30" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#0f172a">HOTEL</text>

                        {/* Rider in transit */}
                        <circle cx="96" cy="18" r="4.5" fill="#2563eb" />
                        <circle cx="96" cy="18" r="2" fill="#ffffff" />

                        {/* End Point (Destination with Ping) */}
                        <circle cx="175" cy="38" r="9" fill="#ef4444" opacity="0.25" className="animate-ping" />
                        <circle cx="175" cy="38" r="5.5" fill="#ef4444" />
                        <circle cx="175" cy="38" r="2" fill="#ffffff" />
                        <text x="175" y="30" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#ef4444">DEST</text>
                      </svg>
                    </div>

                    {/* ETA / Distance Badge */}
                    <div className="mt-1 flex items-center justify-between bg-slate-50 border border-slate-200/90 rounded-md px-1.5 py-0.5 text-[9px]">
                      <div className="flex items-center gap-1 text-slate-700 font-semibold truncate">
                        <Bike className="w-3 h-3 text-blue-600 flex-shrink-0" />
                        <span>~ 3.5 km</span>
                      </div>
                      <span className="font-bold text-emerald-700 font-mono">Est. 28m</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items Table (Delivery Mode) */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-1 my-1 pr-1">
                <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-slate-400 pb-1 border-b border-slate-100 px-1">
                  <span className="col-span-4">Item</span>
                  <span className="col-span-2 text-center">Portion</span>
                  <span className="col-span-2 text-center">Qty</span>
                  <span className="col-span-2 text-right">Rate</span>
                  <span className="col-span-2 text-right">Amt</span>
                </div>

                {cartItems.length === 0 ? (
                  <div className="text-center py-6">
                    <Bike className="w-7 h-7 text-slate-300 mx-auto mb-1" />
                    <p className="text-[11px] text-slate-400">
                      No dishes in delivery order.
                    </p>
                    <p className="text-[10px] text-slate-300">
                      Select items from food catalog to add.
                    </p>
                  </div>
                ) : (
                  cartItems.map((item, cIdx) => {
                    const isFocused = activeZone === ZONE_CART && focusedCartIndex === cIdx;
                    return (
                      <div
                        key={`${item.code}-${item.portion}`}
                        id={`pos-cart-del-${cIdx}`}
                        data-pos-zone="cart"
                        data-pos-row={cIdx}
                        tabIndex={0}
                        onClick={() => {
                          setActiveZone(ZONE_CART);
                          setFocusedCartIndex(cIdx);
                        }}
                        className={`grid grid-cols-12 items-center p-1 rounded-lg text-xs ${
                          isFocused
                            ? 'ring-2 ring-blue-500 ring-offset-1 bg-blue-100/70 border-blue-400 font-semibold shadow-xs'
                            : 'bg-slate-50/70 hover:bg-slate-100 border-transparent'
                        } border outline-none focus:ring-2 focus:ring-blue-600 transition-all cursor-pointer`}
                      >
                      <div className="col-span-4 min-w-0 pr-1">
                        <p className="font-semibold text-slate-800 truncate leading-tight text-[11px]">
                          {item.name}
                        </p>
                        {item.portion !== 'Standard' && (
                          <span className="text-[9px] text-blue-600 font-medium">
                            ({item.portion})
                          </span>
                        )}
                      </div>

                      <span className="col-span-2 text-center text-[10px] text-slate-600 font-medium">
                        {item.portion}
                      </span>

                      {/* Stepper [- 2 +] */}
                      <div className="col-span-2 flex items-center justify-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.code, item.portion, -1)}
                          className="w-4 h-4 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="w-4 text-center font-bold font-mono text-[11px] text-slate-800">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.code, item.portion, 1)}
                          className="w-4 h-4 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <span className="col-span-2 text-right font-mono text-[11px] text-slate-600">
                        ₹{item.rate}
                      </span>

                      <div className="col-span-2 flex items-center justify-end gap-1 text-right">
                        <span className="font-bold font-mono text-[11px] text-slate-900">
                          ₹{item.qty * item.rate}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.code, item.portion)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5"
                          title="Remove item"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    );
                  })
                )}
              </div>

              {/* Special Instructions / Kitchen Notes */}
              <div className="pt-1 border-t border-slate-100 flex-shrink-0">
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Special Instructions (For Kitchen): Please make less spicy. Include extra chutney."
                  className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              {/* Live Financial Calculations Ledger (Delivery Mode) */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-1 text-[11px] flex-shrink-0">
                <div className="flex justify-between text-slate-600">
                  <span>Items Total:</span>
                  <span className="font-mono font-semibold">₹ {calculations.itemsTotal}</span>
                </div>

                {/* Packaging Charge (Flat ₹30) */}
                <div className="flex justify-between items-center text-slate-600">
                  <span className="flex items-center gap-1">
                    <Package className="w-3 h-3 text-amber-600" />
                    <span>Packaging Charge:</span>
                  </span>
                  <span className="font-mono font-semibold">₹ {calculations.packagingCharge}</span>
                </div>

                {/* Delivery Charge Row with Edit & Presets */}
                <div className="flex justify-between items-center text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="flex items-center gap-1">
                      <Bike className="w-3 h-3 text-blue-600" />
                      <span>Delivery Charge:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditingDeliveryCharge(!isEditingDeliveryCharge)}
                      className="text-blue-600 hover:text-blue-800 p-0.5 cursor-pointer"
                      title="Edit delivery charge"
                    >
                      <Edit2 className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  {isEditingDeliveryCharge ? (
                    <div className="flex items-center gap-1">
                      {[0, 30, 40, 60].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setDeliveryCharge(amt);
                            setIsEditingDeliveryCharge(false);
                          }}
                          className={`text-[9px] px-1 py-0.2 rounded font-mono font-semibold border ${
                            Number(deliveryCharge) === amt ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {amt === 0 ? 'Free' : `₹${amt}`}
                        </button>
                      ))}
                      <input
                        type="number"
                        min="0"
                        value={deliveryCharge}
                        onChange={(e) => setDeliveryCharge(Math.max(0, Number(e.target.value) || 0))}
                        className="w-10 h-4 px-1 text-center font-mono font-bold bg-white border border-slate-200 rounded outline-none text-[10px]"
                      />
                    </div>
                  ) : (
                    <span className="font-mono font-semibold text-slate-800">
                      {Number(deliveryCharge) === 0 ? (
                        <span className="text-emerald-600 font-bold">FREE</span>
                      ) : (
                        `₹ ${deliveryCharge}`
                      )}
                    </span>
                  )}
                </div>

                {/* Discount % */}
                <div className="flex justify-between items-center text-slate-600">
                  <div className="flex items-center gap-1">
                    <span>Discount %:</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      className="w-8 h-4 px-1 text-center font-mono font-bold bg-white border border-slate-200 rounded outline-none text-[10px]"
                    />
                  </div>
                  <span className="font-mono font-semibold text-rose-600">
                    ₹ {calculations.discountAmount}
                  </span>
                </div>

                {/* Taxes (GST 5%) */}
                <div className="flex justify-between text-slate-600">
                  <span>Taxes (GST 5%):</span>
                  <span className="font-mono font-semibold">₹ {calculations.taxes}</span>
                </div>

                {/* Grand Total */}
                <div className="pt-1 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800">Grand Total:</span>
                  <span className="text-2xl font-black text-blue-900 tracking-tight">
                    ₹ {calculations.grandTotal}
                  </span>
                </div>
              </div>

              {/* Bottom Action Buttons (Delivery Mode) */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5 flex-shrink-0">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      notify?.(`✓ Delivery order for ${deliveryCustomerName} saved!`, 'success');
                    }}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-slate-400"
                  >
                    <Check className="w-3.5 h-3.5 text-slate-600" />
                    <span>Save Order (F6)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBillPrint}
                    className="bg-white hover:bg-slate-50 text-blue-600 border border-blue-400 font-semibold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span>Print Bill (F5)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleConfirmDelivery}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-98 outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <Bike className="w-4 h-4" />
                  <span>Confirm & Send Order (F8)</span>
                </button>
              </div>
            </>
          ) : (
            /* =========================================================================
             * STANDARD ORDER PANEL (Takeaway, Room Service, Dine-in)
             * ========================================================================= */
            <>
              {/* Header Strip */}
              {isTakeaway ? (
                <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                    <h3 className="font-bold text-xs text-slate-900">
                      Takeaway Order
                    </h3>
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded-full">
                      Parcel
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimer(takeawayTimer)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMoreActions(!showMoreActions)}
                      className="text-slate-500 hover:text-slate-800 p-0.5 cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : orderMode === 'room-service' ? (
                <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="font-bold text-xs text-slate-900 truncate">
                      Order - Room {selectedRoom.id}
                    </h3>
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded-full whitespace-nowrap">
                      Room Service (IRD)
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 whitespace-nowrap">
                    <Bed className="w-3 h-3 text-blue-600" />
                    <span>Guest: {selectedRoom.guest}</span>
                  </div>
                </div>
              ) : (
                <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
                  <h3 className="font-bold text-xs text-slate-900">
                    Order - {selectedTable.id}
                  </h3>
                  <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimer(elapsedSeconds)}</span>
                  </div>
                </div>
              )}

              {/* Customer Details Card (Only in Takeaway Mode) */}
              {isTakeaway && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-2 space-y-1.5 flex-shrink-0 text-xs my-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-700">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="customerType"
                          value="walkin"
                          checked={customerType === 'walkin'}
                          onChange={() => setCustomerType('walkin')}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Walk-in Customer</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="customerType"
                          value="member"
                          checked={customerType === 'member'}
                          onChange={() => setCustomerType('member')}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Existing Guest / Member</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingCustomer(!isEditingCustomer)}
                      className="text-blue-600 hover:text-blue-700 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>{isEditingCustomer ? 'Done' : 'Edit'}</span>
                    </button>
                  </div>

                  {isEditingCustomer ? (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Customer Name"
                        className="w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                      <input
                        type="text"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Phone Number"
                        className="w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="Address (Optional)"
                        className="col-span-2 w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] pt-0.5">
                      <div className="flex items-center gap-1.5 text-slate-800">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-bold">{customerName}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-600">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span className="font-mono">{customerPhone}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Active Order Items Table */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-1 my-1 pr-1">
                <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-slate-400 pb-1 border-b border-slate-100 px-1">
                  <span className={isTakeaway ? "col-span-4" : "col-span-5"}>Item</span>
                  {isTakeaway && <span className="col-span-2 text-center">Portion</span>}
                  <span className={isTakeaway ? "col-span-2 text-center" : "col-span-3 text-center"}>Qty</span>
                  <span className="col-span-2 text-right">Rate</span>
                  <span className="col-span-2 text-right">Amt</span>
                </div>

                {cartItems.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-6">
                    No items in order. Select from food catalog.
                  </p>
                ) : (
                  cartItems.map((item, cIdx) => {
                    const isFocused = activeZone === ZONE_CART && focusedCartIndex === cIdx;
                    return (
                      <div
                        key={`${item.code}-${item.portion}`}
                        id={`pos-cart-${cIdx}`}
                        data-pos-zone="cart"
                        data-pos-row={cIdx}
                        tabIndex={0}
                        onClick={() => {
                          setActiveZone(ZONE_CART);
                          setFocusedCartIndex(cIdx);
                        }}
                        className={`grid grid-cols-12 items-center p-1 rounded-lg text-xs ${
                          isFocused
                            ? 'ring-2 ring-blue-500 ring-offset-1 bg-blue-100/70 border-blue-400 font-semibold shadow-xs'
                            : 'bg-slate-50/70 hover:bg-slate-100 border-transparent'
                        } border outline-none focus:ring-2 focus:ring-blue-600 transition-all cursor-pointer`}
                      >
                      <div className={`${isTakeaway ? "col-span-4" : "col-span-5"} min-w-0 pr-1`}>
                        <p className="font-semibold text-slate-800 truncate leading-tight text-[11px]">
                          {item.name}
                        </p>
                        {!isTakeaway && item.portion !== 'Standard' && (
                          <span className="text-[9px] text-blue-600 font-medium">
                            ({item.portion})
                          </span>
                        )}
                      </div>

                      {isTakeaway && (
                        <span className="col-span-2 text-center text-[10px] text-slate-600 font-medium">
                          {item.portion}
                        </span>
                      )}

                      {/* Stepper [- 2 +] */}
                      <div className={`${isTakeaway ? "col-span-2" : "col-span-3"} flex items-center justify-center gap-0.5`}>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.code, item.portion, -1)}
                          className="w-4 h-4 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="w-4 text-center font-bold font-mono text-[11px] text-slate-800">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.code, item.portion, 1)}
                          className="w-4 h-4 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <span className="col-span-2 text-right font-mono text-[11px] text-slate-600">
                        ₹{item.rate}
                      </span>

                      <div className="col-span-2 flex items-center justify-end gap-1 text-right">
                        <span className="font-bold font-mono text-[11px] text-slate-900">
                          ₹{item.qty * item.rate}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.code, item.portion)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    );
                  })
                )}
              </div>

              {/* Special Instructions Box */}
              <div className="pt-1 border-t border-slate-100 flex-shrink-0">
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
                  placeholder={isTakeaway ? "Kitchen notes / instructions..." : orderMode === 'room-service' ? "e.g. Ring bell, deliver on tray with warm water..." : "e.g. less spicy, no onion, extra chutney..."}
                  className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              {/* Live Financial Calculations Ledger */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-1 text-[11px] flex-shrink-0">
                <div className="flex justify-between text-slate-600">
                  <span>Items Total:</span>
                  <span className="font-mono font-semibold">₹ {calculations.itemsTotal}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600">
                  <div className="flex items-center gap-1">
                    <span>Discount %:</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      className="w-8 h-4 px-1 text-center font-mono font-bold bg-white border border-slate-200 rounded outline-none text-[10px]"
                    />
                  </div>
                  <span className="font-mono font-semibold text-rose-600">
                    ₹ {calculations.discountAmount}
                  </span>
                </div>

                {/* 1. Dine-In 5% Service Charge (Toggleable) */}
                {(serviceMode === 'DINE_IN' || orderMode === 'dine-in') && (
                  <div className="flex justify-between items-center text-slate-600">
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
                    <span className="font-mono font-semibold">₹ {calculations.serviceChargeAmount}</span>
                  </div>
                )}

                {/* 2. Room Service Surcharge (+15% on Food Total) */}
                {(serviceMode === 'ROOM_SERVICE' || orderMode === 'room-service') && (
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-blue-600" />
                      <span>Room Delivery Surcharge (+15%):</span>
                    </span>
                    <span className="font-mono font-semibold text-blue-700">₹ {calculations.roomServiceCharge}</span>
                  </div>
                )}

                {/* 3. Takeaway Packaging Charge (Flat ₹30) */}
                {(serviceMode === 'TAKEAWAY' || orderMode === 'takeaway') && (
                  <div className="flex justify-between items-center text-slate-600">
                    <span className="flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-amber-600" />
                      <span>Packaging / Container:</span>
                    </span>
                    <span className="font-mono font-semibold">₹ {calculations.packagingCharge}</span>
                  </div>
                )}

                {/* 4. Home Delivery Packaging & Delivery Fee */}
                {(serviceMode === 'DELIVERY' || orderMode === 'delivery') && (
                  <>
                    <div className="flex justify-between items-center text-slate-600">
                      <span className="flex items-center gap-1">
                        <Package className="w-3.5 h-3.5 text-amber-600" />
                        <span>Packaging Charge:</span>
                      </span>
                      <span className="font-mono font-semibold">₹ {calculations.packagingCharge}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-600">
                      <span className="flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-blue-600" />
                        <span>Distance Delivery Fee:</span>
                      </span>
                      <span className="font-mono font-semibold">₹ {calculations.deliveryFee}</span>
                    </div>
                  </>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>Taxes (GST 5%):</span>
                  <span className="font-mono font-semibold">₹ {calculations.taxes}</span>
                </div>

                {/* Grand Total */}
                <div className="pt-1 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800">Grand Total:</span>
                  <span className="text-2xl font-black text-blue-900 tracking-tight">
                    ₹ {calculations.grandTotal}
                  </span>
                </div>
              </div>

              {/* Bottom Action Buttons (Delivery Mode) */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5 flex-shrink-0">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      notify?.(`✓ Delivery order for ${deliveryCustomerName} saved!`, 'success');
                    }}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-slate-400"
                  >
                    <Check className="w-3.5 h-3.5 text-slate-600" />
                    <span>Save Order (F6)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBillPrint}
                    className="bg-white hover:bg-slate-50 text-blue-600 border border-blue-400 font-semibold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span>Print Bill (F5)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleConfirmDelivery}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-98 outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <Bike className="w-4 h-4" />
                  <span>Confirm & Send Order (F8)</span>
                </button>
              </div>
            </>
          ) : (
            /* =========================================================================
             * STANDARD ORDER PANEL (Takeaway, Room Service, Dine-in)
             * ========================================================================= */
            <>
              {/* Header Strip */}
              {isTakeaway ? (
                <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                    <h3 className="font-bold text-xs text-slate-900">
                      Takeaway Order
                    </h3>
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded-full">
                      Parcel
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimer(takeawayTimer)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMoreActions(!showMoreActions)}
                      className="text-slate-500 hover:text-slate-800 p-0.5 cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : orderMode === 'room-service' ? (
                <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="font-bold text-xs text-slate-900 truncate">
                      Order - Room {selectedRoom.id}
                    </h3>
                    <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded-full whitespace-nowrap">
                      Room Service (IRD)
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 whitespace-nowrap">
                    <Bed className="w-3 h-3 text-blue-600" />
                    <span>Guest: {selectedRoom.guest}</span>
                  </div>
                </div>
              ) : (
                <div className="pb-1.5 border-b border-slate-100 flex-shrink-0 flex items-center justify-between">
                  <h3 className="font-bold text-xs text-slate-900">
                    Order - {selectedTable.id}
                  </h3>
                  <div className="flex items-center gap-1 text-rose-600 font-mono text-[11px] font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimer(elapsedSeconds)}</span>
                  </div>
                </div>
              )}

              {/* Customer Details Card (Only in Takeaway Mode) */}
              {isTakeaway && (
                <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-2 space-y-1.5 flex-shrink-0 text-xs my-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-700">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="customerType"
                          value="walkin"
                          checked={customerType === 'walkin'}
                          onChange={() => setCustomerType('walkin')}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Walk-in Customer</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="customerType"
                          value="member"
                          checked={customerType === 'member'}
                          onChange={() => setCustomerType('member')}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Existing Guest / Member</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingCustomer(!isEditingCustomer)}
                      className="text-blue-600 hover:text-blue-700 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>{isEditingCustomer ? 'Done' : 'Edit'}</span>
                    </button>
                  </div>

                  {isEditingCustomer ? (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Customer Name"
                        className="w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                      <input
                        type="text"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Phone Number"
                        className="w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="Address (Optional)"
                        className="col-span-2 w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] pt-0.5">
                      <div className="flex items-center gap-1.5 text-slate-800">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-bold">{customerName}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-600">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span className="font-mono">{customerPhone}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Active Order Items Table */}
              <div className="flex-1 min-h-0 overflow-y-auto space-y-1 my-1 pr-1">
                <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-slate-400 pb-1 border-b border-slate-100 px-1">
                  <span className={isTakeaway ? "col-span-4" : "col-span-5"}>Item</span>
                  {isTakeaway && <span className="col-span-2 text-center">Portion</span>}
                  <span className={isTakeaway ? "col-span-2 text-center" : "col-span-3 text-center"}>Qty</span>
                  <span className="col-span-2 text-right">Rate</span>
                  <span className="col-span-2 text-right">Amt</span>
                </div>

                {cartItems.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-6">
                    No items in order. Select from food catalog.
                  </p>
                ) : (
                  cartItems.map((item, cIdx) => {
                    const isFocused = activeZone === ZONE_CART && focusedCartIndex === cIdx;
                    return (
                      <div
                        key={`${item.code}-${item.portion}`}
                        id={`pos-cart-${cIdx}`}
                        data-pos-zone="cart"
                        data-pos-row={cIdx}
                        tabIndex={0}
                        onClick={() => {
                          setActiveZone(ZONE_CART);
                          setFocusedCartIndex(cIdx);
                        }}
                        className={`grid grid-cols-12 items-center p-1 rounded-lg text-xs ${
                          isFocused
                            ? 'ring-2 ring-blue-500 ring-offset-1 bg-blue-100/70 border-blue-400 font-semibold shadow-xs'
                            : 'bg-slate-50/70 hover:bg-slate-100 border-transparent'
                        } border outline-none focus:ring-2 focus:ring-blue-600 transition-all cursor-pointer`}
                      >
                      <div className={`${isTakeaway ? "col-span-4" : "col-span-5"} min-w-0 pr-1`}>
                        <p className="font-semibold text-slate-800 truncate leading-tight text-[11px]">
                          {item.name}
                        </p>
                        {!isTakeaway && item.portion !== 'Standard' && (
                          <span className="text-[9px] text-blue-600 font-medium">
                            ({item.portion})
                          </span>
                        )}
                      </div>

                      {isTakeaway && (
                        <span className="col-span-2 text-center text-[10px] text-slate-600 font-medium">
                          {item.portion}
                        </span>
                      )}

                      {/* Stepper [- 2 +] */}
                      <div className={`${isTakeaway ? "col-span-2" : "col-span-3"} flex items-center justify-center gap-0.5`}>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.code, item.portion, -1)}
                          className="w-4 h-4 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="w-4 text-center font-bold font-mono text-[11px] text-slate-800">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.code, item.portion, 1)}
                          className="w-4 h-4 bg-white border border-slate-200 rounded flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <span className="col-span-2 text-right font-mono text-[11px] text-slate-600">
                        ₹{item.rate}
                      </span>

                      <div className="col-span-2 flex items-center justify-end gap-1 text-right">
                        <span className="font-bold font-mono text-[11px] text-slate-900">
                          ₹{item.qty * item.rate}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.code, item.portion)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    );
                  })
                )}
              </div>

              {/* Special Instructions Box */}
              <div className="pt-1 border-t border-slate-100 flex-shrink-0">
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
                  placeholder={isTakeaway ? "Kitchen notes / instructions..." : orderMode === 'room-service' ? "e.g. Ring bell, deliver on tray with warm water..." : "e.g. less spicy, no onion, extra chutney..."}
                  className="w-full text-[11px] px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 text-slate-700"
                />
              </div>

              {/* Live Financial Calculations Ledger */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-1 text-[11px] flex-shrink-0">
                <div className="flex justify-between text-slate-600">
                  <span>Items Total:</span>
                  <span className="font-mono font-semibold">₹ {calculations.itemsTotal}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600">
                  <div className="flex items-center gap-1">
                    <span>Discount %:</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      className="w-8 h-4 px-1 text-center font-mono font-bold bg-white border border-slate-200 rounded outline-none text-[10px]"
                    />
                  </div>
                  <span className="font-mono font-semibold text-rose-600">
                    ₹ {calculations.discountAmount}
                  </span>
                </div>

                {!isTakeaway && (
                  orderMode === 'room-service' ? (
                    <div className="flex justify-between text-slate-600">
                      <span>Room Delivery / Tray Charge:</span>
                      <span className="font-mono font-semibold">₹ {calculations.trayCharge}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between text-slate-600">
                      <span>Service Charge (5%):</span>
                      <span className="font-mono font-semibold">₹ {calculations.serviceCharge}</span>
                    </div>
                  )
                )}

                <div className="flex justify-between text-slate-600">
                  <span>Taxes (GST 5%):</span>
                  <span className="font-mono font-semibold">₹ {calculations.taxes}</span>
                </div>

                <div className="pt-1 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-800">Grand Total:</span>
                  <span className={`text-2xl font-black ${isTakeaway ? 'text-blue-900' : 'text-blue-800'} tracking-tight`}>
                    ₹ {calculations.grandTotal}
                  </span>
                </div>
              </div>

              {/* Action Buttons for Dine-in and Room Service (Directly inside Cart Summary Card) */}
              {!isTakeaway && (
                <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-2 flex-shrink-0">
                  {/* Balanced 2-Column Action Buttons Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {/* [Hold Bill (F3)] */}
                    <button
                      type="button"
                      onClick={handleHoldOrder}
                      className="h-10 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs"
                    >
                      <PauseCircle className="w-4 h-4 text-amber-600 shrink-0"/>
                      <span className="truncate">Hold Bill (F3)</span>
                    </button>

                    {/* [Send to Kitchen (F4)] */}
                    <button
                      type="button"
                      onClick={handleSendKOT}
                      className="h-10 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    >
                      <Send className="w-4 h-4 text-sky-600 shrink-0"/>
                      <span className="truncate">Send to Kitchen (F4)</span>
                    </button>

                    {/* [Print Bill (F5)] */}
                    <button
                      type="button"
                      onClick={handlePrintPreBill}
                      className="h-10 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-slate-400 shadow-2xs"
                    >
                      <Printer className="w-4 h-4 text-slate-600 shrink-0"/>
                      <span className="truncate">Print Bill (F5)</span>
                    </button>

                    {/* [Save Order (F6)] */}
                    <button
                      type="button"
                      onClick={handleSaveRunningOrder}
                      className="h-10 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-teal-500 shadow-2xs"
                    >
                      <Save className="w-4 h-4 text-teal-600 shrink-0"/>
                      <span className="truncate">Save Order (F6)</span>
                    </button>

                    {/* [Change Table (Alt+T)] */}
                    <button
                      type="button"
                      onClick={handleOpenMoveTableModal}
                      className="h-10 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                    >
                      <ArrowRightLeft className="w-4 h-4 text-indigo-600 shrink-0"/>
                      <span className="truncate">Change Table (Alt+T)</span>
                    </button>

                    {/* [Add Bill to Room (F7)] */}
                    <button
                      type="button"
                      onClick={handleOpenPostRoomModal}
                      className="h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                    >
                      <Building2 className="w-4 h-4 text-white shrink-0"/>
                      <span className="truncate">Add Bill to Room (F7)</span>
                    </button>
                  </div>

                  {/* [Pay & Print (F8)] Full-Width Solid Green Button */}
                  <button
                    type="button"
                    onClick={handleOpenSettleDrawer}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0"/>
                    <span>Pay & Print (F8) — ₹{calculations.grandTotal}</span>
                  </button>
                </div>
              )}

              {/* Bottom Action Buttons for Takeaway (Directly inside Panel 3) */}
              {isTakeaway && (
                <div className="pt-2 border-t border-slate-100 flex flex-col gap-2 flex-shrink-0">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSaveOrder}
                      className="h-10 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <Check className="w-3.5 h-3.5 text-teal-600" />
                      <span>Save Order (F6)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleBillPrint}
                      className="h-10 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-slate-400"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-600" />
                      <span>Print Bill (F5)</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmTakeaway}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-98 outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm Takeaway Order (F8) — ₹{calculations.grandTotal}</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      )}

      {/* =========================================================================
       * 3. BOTTOM ACTION DOCK (Pinned to absolute bottom, Zero Margin & Zero Dead Space)
       * ========================================================================= */}
      {!isParcelOrDelivery && orderMode !== 'orders' && (
        <footer className="w-full bg-white border-t border-slate-200 px-4 py-2 shrink-0 mb-0 z-20 select-none">
          <div className="grid grid-cols-6 gap-2 w-full">
            {/* 1. Hold Bill (F3) */}
            <button
              type="button"
              data-pos-zone="footer"
              data-pos-col="0"
              tabIndex={0}
              onClick={handleHoldOrder}
              className="h-11 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-semibold px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-amber-500"
            >
              <PauseCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="truncate">Hold Bill (F3)</span>
            </button>

            {/* 2. Send to Kitchen (F4) */}
            <button
              type="button"
              data-pos-zone="footer"
              data-pos-col="1"
              tabIndex={0}
              onClick={handleSendKOT}
              className="h-11 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300 font-semibold px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-blue-600"
            >
              <ChefHat className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="truncate">Send to Kitchen (F4)</span>
            </button>

            {/* 3. Print Bill (F5) */}
            <button
              type="button"
              data-pos-zone="footer"
              data-pos-col="2"
              tabIndex={0}
              onClick={handlePrintPreBill}
              className="h-11 bg-white hover:bg-slate-50 text-blue-600 border border-blue-400 font-semibold px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-blue-600"
            >
              <Printer className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="truncate">Print Bill (F5)</span>
            </button>

            {/* 4. Save Order (F6) */}
            <button
              type="button"
              data-pos-zone="footer"
              data-pos-col="3"
              tabIndex={0}
              onClick={handleSaveRunningOrder}
              className="h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span className="truncate">Save Order (F6)</span>
            </button>

            {/* 5. Add Bill to Room (F7) */}
            <button
              type="button"
              data-pos-zone="footer"
              data-pos-col="4"
              tabIndex={0}
              onClick={handleOpenPostRoomModal}
              className="h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-indigo-600 whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Add Bill to Room (F7)</span>
            </button>

            {/* 6. Pay & Print (F8) */}
            <button
              type="button"
              data-pos-zone="footer"
              data-pos-col="5"
              tabIndex={0}
              onClick={handleOpenSettleDrawer}
              className="h-11 bg-rose-600 hover:bg-rose-700 text-white font-bold px-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 outline-none focus:ring-2 focus:ring-rose-600"
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span className="truncate">Pay & Print (F8)</span>
            </button>
          </div>
        </footer>
      )}
      </div>

      {/* =========================================================================
       * MODAL 1: SETTLE & PRINT BILL (F8)
       * ========================================================================= */}
      {showSettleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {orderMode === 'room-service'
                      ? `Direct Settle · Room ${selectedRoom.id} (${selectedRoom.guest})`
                      : `Pay & Print Bill · Table ${selectedTable.id}`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Grand Total: ₹ {calculations.grandTotal} · {cartItems.length} items · Mode: {orderMode === 'room-service' ? 'In-Room Dining (Door Settle)' : 'Dine-In'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSettleModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Total Banner */}
            <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Total Payable</p>
                <p className="text-2xl font-black text-amber-400">
                  ₹ {calculations.grandTotal}
                </p>
              </div>
              <div className="text-right text-xs text-slate-400">
                <p>Items: ₹ {calculations.itemsTotal}</p>
                <p>
                  {orderMode === 'room-service'
                    ? `Surcharge (+15%) & Tax: ₹ ${calculations.roomServiceCharge + calculations.gstAmount}`
                    : orderMode === 'delivery'
                    ? `Packing, Delivery & Tax: ₹ ${calculations.packagingCharge + calculations.deliveryFee + calculations.gstAmount}`
                    : orderMode === 'takeaway'
                    ? `Packing & Tax: ₹ ${calculations.packagingCharge + calculations.gstAmount}`
                    : `Tax & Service: ₹ ${calculations.serviceChargeAmount + calculations.gstAmount}`}
                </p>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'Cash', icon: Banknote },
                { id: 'UPI', icon: QrCode },
                { id: 'Card', icon: CreditCard },
                { id: 'Room', icon: Bed }
              ].map(mode => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPaymentMode(mode.id)}
                  className={`py-2 px-3 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    paymentMode === mode.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <mode.icon className="w-4 h-4" />
                  <span className="text-xs">{mode.id}</span>
                </button>
              ))}
            </div>

            {/* Cash Tender Calculation */}
            {paymentMode === 'Cash' && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Cash Tendered (₹)</span>
                  <div className="flex gap-1.5">
                    {[calculations.grandTotal, 700, 1000, 2000].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTenderCash(amt.toString())}
                        className="text-[10px] font-mono bg-white border border-slate-300 px-2 py-0.5 rounded text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  value={tenderCash}
                  onChange={(e) => setTenderCash(e.target.value)}
                  placeholder={`Enter cash amount (Min: ₹${calculations.grandTotal})`}
                  className="w-full text-sm font-mono font-bold px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
                  <span className="text-slate-500">Change Due:</span>
                  <span className="font-bold font-mono text-emerald-700 text-sm">
                    ₹ {cashChange}
                  </span>
                </div>
              </div>
            )}

            {/* UPI QR Preview */}
            {paymentMode === 'UPI' && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center gap-4">
                <div className="w-20 h-20 bg-white border border-slate-300 p-1.5 rounded-lg flex items-center justify-center">
                  <QrCode className="w-16 h-16 text-slate-900" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Scan & Pay via UPI</p>
                  <p className="text-[11px] text-slate-500">UPI ID: moliaan.hotel@icici</p>
                  <p className="text-xs font-mono font-bold text-blue-600 mt-1">
                    Amount: ₹ {calculations.grandTotal}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSettleModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Cancel (Esc)
              </button>
              <button
                type="button"
                onClick={handleCompleteSettlement}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Confirm Pay & Print (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: BILL / PRINT PREVIEW (F5)
       * ========================================================================= */}
      {showBillPrintModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {isDelivery ? 'Delivery Dispatch Slip' : 'Guest Invoice Check'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {orderMode === 'room-service'
                      ? `Room ${selectedRoom.id} (IRD Receipt)`
                      : isTakeaway
                      ? `Takeaway Order - ${customerName} (${customerPhone || 'Walk-in'})`
                      : isDelivery
                      ? `Delivery - ${deliveryCustomerName} (${deliveryCustomerPhone})`
                      : `Table ${selectedTable.id} Receipt`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBillPrintModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#fffef0] border border-dashed border-slate-300 p-4 font-mono text-xs text-slate-800 space-y-2 rounded shadow-inner">
              <div className="text-center pb-2 border-b border-dashed border-slate-300">
                <p className="font-bold text-sm">MOLIAAN HOTEL & RESTAURANT</p>
                <p className="text-[10px] text-slate-500">
                  {orderMode === 'room-service'
                    ? 'IN-ROOM DINING (IRD) TAX INVOICE'
                    : isTakeaway
                    ? 'TAKEAWAY / PARCEL TAX INVOICE'
                    : isDelivery
                    ? 'HOME DELIVERY TAX INVOICE & DISPATCH SLIP'
                    : 'TAX INVOICE / GUEST CHECK'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {orderMode === 'room-service'
                    ? `ROOM: ${selectedRoom.id} (${selectedRoom.guest}) · RUNNER: ${selectedRunner}`
                    : isTakeaway
                    ? `CUSTOMER: ${customerName} (${customerPhone || 'Walk-in'}) · CASHIER: Manoj`
                    : isDelivery
                    ? `CUST: ${deliveryCustomerName} (${deliveryCustomerPhone}) · RIDER: Deepak (Assigned)`
                    : `TABLE: ${selectedTable.id} · STEWARD: ${selectedTable.steward || 'Ramesh'}`}
                </p>
                {isDelivery && (
                  <p className="text-[9px] text-slate-500 mt-1">
                    ADDR: {deliveryAddress} | ETA: 28 mins (~3.5 km)
                  </p>
                )}
              </div>

              <div className="space-y-1 py-1">
                {cartItems.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span>{it.qty}x {it.name}</span>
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
                    <span>Packaging Charge:</span>
                    <span>₹{calculations.packagingCharge}</span>
                  </div>
                )}
                {calculations.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Delivery Fee:</span>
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
                  notify?.(
                    orderMode === 'room-service'
                      ? `Bill printed for Room ${selectedRoom.id}!`
                      : isTakeaway
                      ? `Takeaway Bill printed for ${customerName}!`
                      : isDelivery
                      ? `Delivery dispatch slip printed for ${deliveryCustomerName}!`
                      : `Bill printed for Table ${selectedTable.id}!`,
                    'success'
                  );
                  setShowBillPrintModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Bill</span>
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
              {MOCK_DELIVERY_CUSTOMERS.filter(c => {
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
                MOCK_DELIVERY_CUSTOMERS.filter(c => {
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
                    onClick={() => {
                      setDeliveryCustomerName(cust.name);
                      setDeliveryCustomerPhone(cust.phone);
                      setDeliveryAddress(cust.address);
                      setDeliveryLandmark(cust.landmark);
                      setShowCustomerSearchModal(false);
                      setCustomerSearchQuery('');
                      notify?.(`Customer loaded: ${cust.name} (${cust.phone})`, 'success');
                    }}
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
