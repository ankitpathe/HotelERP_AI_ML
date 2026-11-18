import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHotel } from '../../../Context/HotelContext';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import {
  ArrowLeft,
  Calendar,
  Users,
  Search,
  Check,
  CheckCircle2,
  CalendarCheck,
  Sparkles,
  Bed,
  BedDouble,
  X,
  FileText,
  CreditCard,
  Phone,
  Mail,
  Award,
  ArrowRight,
  Save,
  Wind,
  Wifi,
  Tv,
  Coffee,
  UserPlus,
  Upload,
  Trash2,
  Eye,
  ShieldCheck,
  UtensilsCrossed,
  Car,
  Plus,
  Minus,
  RotateCcw,
  AlertCircle,
  AlertTriangle,
  Clock,
  Cake,
  Shirt,
  MapPin,
  Building2,
  ChevronRight,
  ChevronDown,
  Filter,
  Bell,
  QrCode,
  RefreshCw,
  Printer,
  Receipt,
  Banknote,
  User,
  Layers,
  Info,
  Bookmark,
  Camera,
  UserCheck,
  Briefcase
} from 'lucide-react';
import { useSpatialNavigation } from '../../../Hooks/useSpatialNavigation';
import { handleFormKeyDown, scrollElementIntoSafeView, useFormEnterNavigation } from '../../../Utils/formNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';
import Step6ReviewConfirm from './Step6ReviewConfirm';
import BookingConfirmedSuccessView from './BookingConfirmedSuccessView';
import ReservationWizardHero from './ReservationWizardHero';



/* =========================================================================
 * STATIC CATALOG & REFERENCE CONSTANTS
 * ========================================================================= */
const STEP_DEFINITIONS = [
  { id: 1, label: 'Stay & Rooms', sublabel: 'Dates & Room Selection' },
  { id: 2, label: 'Tariff & Preferences', sublabel: 'Rate & Meal Plan' },
  { id: 3, label: 'Guest Details', sublabel: 'Contact & ID Proof' },
  { id: 4, label: 'Extra Services', sublabel: 'Add-ons & Amenities' },
  { id: 5, label: 'Payment & Advance', sublabel: 'Advance & Guarantee' },
  { id: 6, label: 'Review & Confirm', sublabel: 'Complete Booking' }
];

const getStepTitle = (step) => STEP_DEFINITIONS[step - 1]?.label || '';

const INITIAL_ROOMS = [
  {
    number: '101',
    type: 'Deluxe',
    floor: '1st Floor',
    description: 'Well furnished AC room with king bed',
    bedType: 'King Bed',
    maxOccupancy: 2,
    rate: 2500,
    status: 'Available',
    category: 'Deluxe',
    thumbnail: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=200&auto=format&fit=crop&q=80'
  },
  {
    number: '102',
    type: 'Deluxe',
    floor: '1st Floor',
    description: 'City view room with modern amenities',
    bedType: 'King Bed',
    maxOccupancy: 2,
    rate: 2500,
    status: 'Available',
    category: 'Deluxe',
    thumbnail: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200&auto=format&fit=crop&q=80'
  },
  {
    number: '103',
    type: 'Executive',
    floor: '1st Floor',
    description: 'Spacious room with dedicated work desk',
    bedType: 'King Bed',
    maxOccupancy: 2,
    rate: 3500,
    status: 'Available',
    category: 'Executive',
    thumbnail: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=200&auto=format&fit=crop&q=80'
  },
  {
    number: '104',
    type: 'Suite',
    floor: '1st Floor',
    description: 'Premium suite with separate lounge & sofa',
    bedType: 'King Bed',
    maxOccupancy: 4,
    rate: 5000,
    status: 'Available',
    category: 'Suite',
    thumbnail: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&auto=format&fit=crop&q=80'
  },
  {
    number: '105',
    type: 'Family Room',
    floor: '1st Floor',
    description: 'Spacious family room with two queen beds',
    bedType: '2 Queen Beds',
    maxOccupancy: 4,
    rate: 4000,
    status: 'Available',
    category: 'Family Room',
    thumbnail: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=200&auto=format&fit=crop&q=80'
  }
];

const RATE_PLANS = [
  {
    id: 'bar',
    name: 'Standard Daily / 24-Hr Tariff',
    tag: 'Standard (24h Stay)',
    discount: 0,
    desc: 'Regular daily rack rate for full 24-hour / overnight stay with standard cancellation.'
  },
  {
    id: 'dayuse',
    name: 'Day-Use / Short Stay (10-12 Hrs)',
    tag: 'Transit (50% Off)',
    discount: 50,
    desc: 'Special short-stay concession for day guests & transit travelers staying up to 10-12 hours.'
  },
  {
    id: 'walkin',
    name: 'Front Desk Walk-in Special',
    tag: '5% Desk Special',
    discount: 5,
    desc: 'Instant walk-in front desk concession applied for immediate check-in.'
  },
  {
    id: 'advance',
    name: 'Advance Booking Rate',
    tag: 'Save 15%',
    discount: 15,
    desc: 'Special non-refundable discounted tariff for early confirmed bookings.'
  },
  {
    id: 'corporate',
    name: 'Corporate Tariff',
    tag: '10% Discount',
    discount: 10,
    desc: 'Special negotiated corporate rate for company business travelers.'
  }
];

const CORPORATE_COMPANIES = [
  {
    id: 'CORP-01',
    name: 'Moliaan Techno Services Pvt. Ltd.',
    gst: '23AAMCM1234K1Z6',
    pan: 'AAMCM1234K',
    address: '123, IT Park, Chhindwara, Madhya Pradesh - 480001',
    contactPerson: 'Sonu Pal',
    mobile: '+91 97558 99499',
    email: 'accounts@moliaan.com',
    status: 'Active',
    creditLimit: 100000,
    outstanding: 32500,
    paymentTerms: '30 Days Net'
  },
  {
    id: 'CORP-02',
    name: 'Tata Consultancy Services Ltd.',
    gst: '27AABCT2042K1Z9',
    pan: 'AABCT2042K',
    address: 'TCS Infopark, Hinjewadi Phase 3, Pune, MH - 411057',
    contactPerson: 'Priya Nambiar',
    mobile: '+91 98221 55600',
    email: 'travel.desk@tcs.com',
    status: 'Active',
    creditLimit: 250000,
    outstanding: 84000,
    paymentTerms: '45 Days Net'
  },
  {
    id: 'CORP-03',
    name: 'Reliance Industries Limited',
    gst: '24AAACR5055K1Z1',
    pan: 'AAACR5055K',
    address: 'Maker Chambers IV, Nariman Point, Mumbai, MH - 400021',
    contactPerson: 'Aditya Singhania',
    mobile: '+91 91672 33410',
    email: 'hospitality.desk@ril.com',
    status: 'Active',
    creditLimit: 500000,
    outstanding: 112000,
    paymentTerms: '30 Days Net'
  },
  {
    id: 'CORP-04',
    name: 'Infosys Limited',
    gst: '29AAACI4398K1ZT',
    pan: 'AAACI4398K',
    address: 'Electronics City, Hosur Road, Bengaluru, KA - 560100',
    contactPerson: 'Kavita Rao',
    mobile: '+91 98450 12345',
    email: 'travel@infosys.com',
    status: 'Active',
    creditLimit: 400000,
    outstanding: 65000,
    paymentTerms: '30 Days Net'
  }
];

const getGstinState = (gstin = '') => {
  if (!gstin || gstin.length < 2) return null;
  const code = gstin.substring(0, 2);
  const stateMap = {
    '01': 'Jammu & Kashmir',
    '02': 'Himachal Pradesh',
    '03': 'Punjab',
    '07': 'Delhi',
    '08': 'Rajasthan',
    '09': 'Uttar Pradesh',
    '19': 'West Bengal',
    '23': 'Madhya Pradesh',
    '24': 'Gujarat',
    '27': 'Maharashtra',
    '29': 'Karnataka',
    '33': 'Tamil Nadu',
    '36': 'Telangana'
  };
  return stateMap[code] ? `State Code: ${code} (${stateMap[code]})` : `State Code: ${code}`;
};

const QUICK_FILTER_KEYS = ['All Rooms', 'Deluxe', 'Executive', 'Suite', 'Family Room'];

// Master Database of Guest Profiles (for Search Modal A)
const MOCK_GUEST_DATABASE = [
  {
    id: 'GST-901',
    initials: 'NV',
    title: 'Ms.',
    firstName: 'Neha',
    lastName: 'Verma',
    mobile: '+91 98765 43211',
    email: 'neha.verma@email.com',
    gender: 'Female',
    dob: '24-11-1992',
    idType: 'Passport',
    idNumber: 'P8829104',
    address: '45, Park Street, Kolkata, West Bengal - 700016',
    nationality: 'Indian',
    vipStatus: true,
    company: 'Tata Consultancy Services',
    roomPreference: 'High floor, corner room',
    bedPreference: 'King Bed',
    specialNotes: 'Frequent corporate guest. Prefers express checkout.',
    previousStays: [
      { id: 1, bookingNo: 'BK-8901', checkIn: '12-08-2026', checkOut: '14-08-2026', nights: 2, roomType: 'Deluxe Room', roomNo: '102', guests: 2, amount: 5600, status: 'Checked Out' },
      { id: 2, bookingNo: 'BK-8420', checkIn: '05-06-2026', checkOut: '08-06-2026', nights: 3, roomType: 'Executive Room', roomNo: '204', guests: 2, amount: 11760, status: 'Checked Out' },
      { id: 3, bookingNo: 'BK-7910', checkIn: '18-03-2026', checkOut: '19-03-2026', nights: 1, roomType: 'Deluxe Room', roomNo: '101', guests: 1, amount: 2800, status: 'Checked Out' },
      { id: 4, bookingNo: 'BK-7201', checkIn: '10-01-2026', checkOut: '12-01-2026', nights: 2, roomType: 'Suite Room', roomNo: '301', guests: 2, amount: 11200, status: 'Checked Out' },
      { id: 5, bookingNo: 'BK-6502', checkIn: '15-11-2025', checkOut: '17-11-2025', nights: 2, roomType: 'Deluxe Room', roomNo: '105', guests: 2, amount: 5600, status: 'Checked Out' }
    ]
  },
  {
    id: 'GST-902',
    initials: 'VR',
    title: 'Mr.',
    firstName: 'Vikramaditya',
    lastName: 'Roy',
    mobile: '+91 98231 44510',
    email: 'v.roy@hospitality.com',
    gender: 'Male',
    dob: '15-08-1990',
    idType: 'Aadhaar Card',
    idNumber: '4821 9920 1142',
    address: '123, Civil Line, Chhindwara, Madhya Pradesh - 480001',
    nationality: 'Indian',
    vipStatus: true,
    company: 'Moliaan Techno Services',
    roomPreference: 'Quiet room away from elevator',
    bedPreference: 'King Bed',
    specialNotes: 'Prefers non-smoking floor and extra mineral water.',
    previousStays: [
      { id: 1, bookingNo: 'BK-8750', checkIn: '01-08-2026', checkOut: '03-08-2026', nights: 2, roomType: 'Deluxe Room', roomNo: '101', guests: 2, amount: 5600, status: 'Checked Out' },
      { id: 2, bookingNo: 'BK-8100', checkIn: '14-04-2026', checkOut: '16-04-2026', nights: 2, roomType: 'Deluxe Room', roomNo: '101', guests: 2, amount: 5600, status: 'Checked Out' }
    ]
  },
  {
    id: 'GST-903',
    initials: 'AS',
    title: 'Mr.',
    firstName: 'Amit',
    lastName: 'Sharma',
    mobile: '+91 98221 44100',
    email: 'amit.sharma@techcorp.in',
    gender: 'Male',
    dob: '02-04-1988',
    idType: 'Driving License',
    idNumber: 'MP28-2018-9941',
    address: '502, Shivalik Heights, Pune, Maharashtra - 411038',
    nationality: 'Indian',
    vipStatus: false,
    company: 'TechCorp Solutions',
    roomPreference: 'High floor with city view',
    bedPreference: 'King Bed',
    specialNotes: 'Late check-in expected around 10 PM.',
    previousStays: [
      { id: 1, bookingNo: 'BK-7890', checkIn: '10-02-2026', checkOut: '12-02-2026', nights: 2, roomType: 'Executive Room', roomNo: '203', guests: 1, amount: 7840, status: 'Checked Out' }
    ]
  }
];

// Add-ons & Services Catalog
const ADDONS_CATALOG = [
  // -------------------------------------------------------------------------
  // 9 DISTINCT OTHER SERVICES CARDS (1:1 Reference Design Specification)
  // -------------------------------------------------------------------------
  {
    id: 'srv-extrabed',
    category: 'Other Services',
    name: 'Extra Bed / Mattress',
    description: 'Extra comfortable rollaway bed with pillow and fresh linen',
    rate: 500,
    unit: 'night',
    badgeType: 'vector',
    icon: Bed
  },
  {
    id: 'srv-laundry',
    category: 'Other Services',
    name: 'Laundry & Ironing',
    description: 'Same-day washing, ironing, and steam pressing',
    rate: 150,
    unit: 'kg',
    badgeType: 'image',
    image: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=300&auto=format&fit=crop&q=80',
    icon: Shirt
  },
  {
    id: 'srv-earlycheckin',
    category: 'Other Services',
    name: 'Early Check-in (9 AM)',
    description: 'Early room access from 9:00 AM onwards (subject to availability)',
    rate: 500,
    unit: 'stay',
    badgeType: 'vector',
    icon: Clock
  },
  {
    id: 'srv-latecheckout',
    category: 'Other Services',
    name: 'Late Check-out (2 PM)',
    description: 'Extended room access up to 2:00 PM on departure day',
    rate: 500,
    unit: 'stay',
    badgeType: 'vector',
    icon: Clock
  },
  {
    id: 'srv-station-pickup',
    category: 'Other Services',
    name: 'Station / Airport Pickup',
    description: 'AC cab pickup or drop from Railway Station or Airport',
    rate: 800,
    unit: 'trip',
    badgeType: 'image',
    image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=300&auto=format&fit=crop&q=80',
    icon: Car
  },
  {
    id: 'srv-breakfast-pack',
    category: 'Other Services',
    name: 'Buffet Breakfast',
    description: 'Unlimited hot breakfast buffet with live eggs and beverage counters',
    rate: 250,
    unit: 'person',
    badgeType: 'vector',
    icon: UtensilsCrossed
  },
  {
    id: 'srv-water-pack',
    category: 'Other Services',
    name: 'Mineral Water & Drinks',
    description: 'Packaged 1L mineral water bottles and cold beverages',
    rate: 50,
    unit: 'bottle',
    badgeType: 'vector',
    icon: Coffee
  },
  {
    id: 'srv-city-cab',
    category: 'Other Services',
    name: 'Local City Taxi on Call',
    description: 'Full day AC sedan cab for local city business & sightseeing',
    rate: 1200,
    unit: 'day',
    badgeType: 'image',
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=300&auto=format&fit=crop&q=80',
    icon: MapPin
  },
  {
    id: 'srv-wakeup',
    category: 'Other Services',
    name: 'Morning Tea & Wake-up Call',
    description: 'Morning wake-up telephone call with fresh hot tea (Complimentary)',
    rate: 0,
    unit: 'free',
    badgeType: 'vector',
    icon: Bell
  },

  // -------------------------------------------------------------------------
  // Food & Beverage Items
  // -------------------------------------------------------------------------
  { id: 'srv-fb-1', category: 'Food & Beverage', name: 'Buffet Breakfast', description: 'Lavish multi-cuisine buffet served from 07:00 to 10:30 AM', rate: 500, unit: 'person', badgeType: 'vector', icon: UtensilsCrossed },
  { id: 'srv-fb-2', category: 'Food & Beverage', name: 'Buffet Lunch', description: 'Executive buffet spread with desserts and live chaat counters', rate: 600, unit: 'person', badgeType: 'vector', icon: UtensilsCrossed },
  { id: 'srv-fb-3', category: 'Food & Beverage', name: 'Dinner Buffet', description: 'Grand dinner spread featuring chef special kebabs and curries', rate: 700, unit: 'person', badgeType: 'vector', icon: UtensilsCrossed },
  { id: 'srv-fb-4', category: 'Food & Beverage', name: 'Celebration Cake (500g)', description: 'Dutch chocolate truffle or Dutch butterscotch cake', rate: 750, unit: 'item', badgeType: 'vector', icon: Cake },
  { id: 'srv-fb-5', category: 'Food & Beverage', name: 'Royal Veg Thali', description: 'Complete platter with 2 subzis, dal tadka, 4 phulkas, jeera rice', rate: 250, unit: 'thali', badgeType: 'vector', icon: UtensilsCrossed },
  { id: 'srv-fb-6', category: 'Food & Beverage', name: 'Paneer Butter Masala', description: 'Cottage cheese simmered in rich creamy tomato cashew gravy', rate: 280, unit: 'portion', badgeType: 'vector', icon: UtensilsCrossed },
  { id: 'srv-fb-7', category: 'Food & Beverage', name: 'Masala Cutting Chai / Coffee', description: 'Brewed with cardamom, ginger, and buffalo milk', rate: 40, unit: 'cup', badgeType: 'vector', icon: Coffee },

  // -------------------------------------------------------------------------
  // Room Services
  // -------------------------------------------------------------------------
  { id: 'srv-rs-1', category: 'Room Services', name: 'Room Decoration', description: 'Fresh floral petals, scented candles, and luxury setup', rate: 1500, unit: 'room', badgeType: 'vector', icon: Award },
  { id: 'srv-rs-2', category: 'Room Services', name: 'Extra Rollaway Bed', description: 'Plush single mattress with luxury linen and pillows', rate: 800, unit: 'night', badgeType: 'vector', icon: BedDouble },

  // -------------------------------------------------------------------------
  // Transport
  // -------------------------------------------------------------------------
  { id: 'srv-tr-1', category: 'Transport', name: 'Airport Pickup & Drop', description: 'Chauffeur driven AC sedan transfer directly from airport terminal', rate: 800, unit: 'trip', badgeType: 'vector', icon: Car },
  { id: 'srv-tr-2', category: 'Transport', name: 'Local City Cab (8 Hrs / 80 Km)', description: 'Dedicated air-conditioned hatchback or sedan for local transit', rate: 1600, unit: 'day', badgeType: 'vector', icon: Car }
];

export const NewReservationModule = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addNewBooking, notify, updateRoomStatus, hotelInfo } = useHotel();
  const containerRef = useRef(null);

  // Read initial category from location state or default to WALK_IN
  const initialCategory = location.state?.bookingCategory || 'WALK_IN';
  const [bookingCategory, setBookingCategory] = useState(initialCategory);

  // Helper date generators for default walk-in dates
  const getTodayFormatted = () => {
    const d = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
  };

  const getTomorrowFormatted = (addDays = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + addDays);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
  };

  const toIsoDate = (formatted) => {
    if (!formatted) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) return formatted;
    const clean = formatted.split(' ')[0];
    const parts = clean.split('-');
    if (parts.length === 3) {
      if (parts[0].length === 2 && parts[2].length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      if (parts[0].length === 4 && parts[2].length === 2) {
        return `${parts[0]}-${parts[1]}-${parts[2]}`;
      }
    }
    return '';
  };

  const fromIsoDate = (iso) => {
    if (!iso) return '';
    const parts = iso.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      const dateObj = new Date(y, m - 1, d);
      if (!isNaN(dateObj.getTime())) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(d)}-${pad(m)}-${y} ${days[dateObj.getDay()]}`;
      }
    }
    return iso;
  };

  // Wizard active step (1 to 6)
  const [currentStep, setCurrentStep] = useState(1);
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // -------------------------------------------------------------------------
  // STEP 1 & 2 STATE: Dates, Rooms, Rates
  // -------------------------------------------------------------------------
  const [checkInDate, setCheckInDate] = useState(() => {
    if (location.state?.checkInDate) {
      try {
        const d = new Date(`${location.state.checkInDate}T00:00:00`);
        if (!isNaN(d.getTime())) {
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const pad = (n) => String(n).padStart(2, '0');
          return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
        }
      } catch (err) {}
      return location.state.checkInDate;
    }
    return initialCategory === 'WALK_IN' ? getTodayFormatted() : '18-09-2026 Thu';
  });
  const [checkOutDate, setCheckOutDate] = useState(() => {
    if (location.state?.checkInDate) {
      try {
        const d = new Date(`${location.state.checkInDate}T00:00:00`);
        if (!isNaN(d.getTime())) {
          d.setDate(d.getDate() + 1);
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const pad = (n) => String(n).padStart(2, '0');
          return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${days[d.getDay()]}`;
        }
      } catch (err) {}
    }
    return initialCategory === 'WALK_IN' ? getTomorrowFormatted(1) : '20-09-2026 Sat';
  });
  const [checkInTime, setCheckInTime] = useState('12:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('11:00 AM');
  const [nights, setNights] = useState(initialCategory === 'WALK_IN' ? 1 : 2);
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [roomCount, setRoomCount] = useState(initialCategory === 'GROUP' ? 3 : 1);
  const [specialRequest, setSpecialRequest] = useState('All Types');
  const [activePills, setActivePills] = useState({
    'All Rooms': true,
    Deluxe: false,
    Executive: false,
    Suite: false,
    'Family Room': false
  });
  const [roomValidationError, setRoomValidationError] = useState(false);
  const [selectedRooms, setSelectedRooms] = useState(() => {
    if (location.state?.prefilledRoomNo) {
      const match = INITIAL_ROOMS.find((r) => String(r.number) === String(location.state.prefilledRoomNo));
      if (match) return [match];
    }
    if (initialCategory === 'GROUP') {
      return INITIAL_ROOMS.slice(0, 3);
    }
    return []; // Empty by default for new reservation so user chooses room explicitly
  });
  const selectedRoomsRef = useRef(selectedRooms);
  selectedRoomsRef.current = selectedRooms;
  useEffect(() => {
    selectedRoomsRef.current = selectedRooms;
  }, [selectedRooms]);

  const [selectedRatePlanId, setSelectedRatePlanId] = useState(() => {
    if (initialCategory === 'WALK_IN') return 'walkin';
    if (initialCategory === 'CORPORATE') return 'corporate';
    return 'bar';
  });
  const [bedConfig, setBedConfig] = useState('King Size Bed');
  const [mealPlanChoice, setMealPlanChoice] = useState('EP - Room Only (European Plan)');
  const [customNightlyRate, setCustomNightlyRate] = useState('');
  const [extraBedCount, setExtraBedCount] = useState(0);
  const [roomRemarks, setRoomRemarks] = useState('');
  const [stayType, setStayType] = useState('STANDARD'); // 'STANDARD' (24-Hour/Overnight) | 'DAY_USE' (10-12 Hrs Transit)
  const [floorPreference, setFloorPreference] = useState('Any Available Floor');

  const handleSetStayType = useCallback((newType) => {
    setStayType(newType);
    if (newType === 'DAY_USE') {
      setCheckOutDate(checkInDate);
      setCheckOutTime('08:00 PM');
      setSelectedRatePlanId('dayuse');
      setCustomNightlyRate('');
    } else {
      setCheckOutDate(getTomorrowFormatted(1));
      setCheckOutTime(checkInTime || '11:00 AM');
      setSelectedRatePlanId('bar');
      setCustomNightlyRate('');
    }
  }, [checkInDate, checkInTime]);

  const handleCheckInDateChange = useCallback((newIso) => {
    if (!newIso) return;
    const formattedIn = fromIsoDate(newIso);
    setCheckInDate(formattedIn);

    if (stayType === 'DAY_USE') {
      setCheckOutDate(formattedIn);
    } else {
      const [y, m, d] = newIso.split('-').map(Number);
      const outDateObj = new Date(y, m - 1, d + (nights || 1));
      if (!isNaN(outDateObj.getTime())) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const pad = (n) => String(n).padStart(2, '0');
        const formattedOut = `${pad(outDateObj.getDate())}-${pad(outDateObj.getMonth() + 1)}-${outDateObj.getFullYear()} ${days[outDateObj.getDay()]}`;
        setCheckOutDate(formattedOut);
      }
    }
  }, [stayType, nights]);

  const handleCheckOutDateChange = useCallback((newIso) => {
    if (!newIso) return;
    const formattedOut = fromIsoDate(newIso);
    setCheckOutDate(formattedOut);

    const inIso = toIsoDate(checkInDate);
    if (inIso) {
      const inD = new Date(inIso);
      const outD = new Date(newIso);
      const diffMs = outD.getTime() - inD.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        setNights(diffDays);
      }
    }
  }, [checkInDate]);

  // -------------------------------------------------------------------------
  // CORPORATE BOOKING STATE (Flow B)
  // -------------------------------------------------------------------------
  const [selectedCorporateCompany, setSelectedCorporateCompany] = useState(CORPORATE_COMPANIES[0]);
  const [corporateData, setCorporateData] = useState({
    companyName: CORPORATE_COMPANIES[0].name,
    gstin: CORPORATE_COMPANIES[0].gst,
    pan: CORPORATE_COMPANIES[0].pan,
    address: CORPORATE_COMPANIES[0].address,
    contactPerson: CORPORATE_COMPANIES[0].contactPerson,
    officialEmail: CORPORATE_COMPANIES[0].email,
    contactMobile: CORPORATE_COMPANIES[0].mobile,
    employeeId: 'EMP-4482',
    designation: 'Senior Consultant',
    billingRouting: 'BTC' // 'BTC' (Bill to Company) | 'DESK' (Guest Pays at Desk)
  });

  // -------------------------------------------------------------------------
  // GROUP BOOKING STATE (Flow C)
  // -------------------------------------------------------------------------
  const [groupData, setGroupData] = useState({
    delegationName: 'Apex Technology Summit 2026',
    leaderTitle: 'Mr.',
    leaderFirstName: 'Priya',
    leaderLastName: 'Sharma',
    leaderMobile: '98112 99880',
    leaderEmail: 'priya.sharma@apexsummit.org',
    organizationName: 'Apex Tech Global',
    idProofType: 'Aadhaar Card',
    idProofNumber: '5541 8892 0019',
    isMasterFolio: true
  });
  const [roomingList, setRoomingList] = useState({});

  const handleSelectCategory = (cat) => {
    setBookingCategory(cat);
    setBookingType(cat);
    if (cat === 'WALK_IN') {
      setSelectedRatePlanId('walkin');
      setCheckInDate(getTodayFormatted());
      setCheckOutDate(getTomorrowFormatted(1));
      setNights(1);
      notify?.('Switched to Walk-In Guest mode (Desk Special Rate)', 'info');
    } else if (cat === 'CORPORATE') {
      setSelectedRatePlanId('corporate');
      notify?.('Switched to Corporate Booking mode (GSTIN & Negotiated Rate)', 'info');
    } else if (cat === 'GROUP') {
      setSelectedRatePlanId('bar');
      if (selectedRooms.length < 2) {
        setSelectedRooms(INITIAL_ROOMS.slice(0, 3));
        setRoomCount(3);
      }
      notify?.('Switched to Group Booking mode (Multi-Room & Master Folio)', 'info');
    }
  };

  const getRoomGuest = useCallback((roomNumber) => {
    return (
      roomingList[roomNumber] || {
        guestName: '',
        mobile: '',
        idProofType: 'Aadhaar Card',
        idProofNumber: ''
      }
    );
  }, [roomingList]);

  const updateRoomGuest = useCallback((roomNumber, field, value) => {
    setRoomingList((prev) => ({
      ...prev,
      [roomNumber]: {
        ...(prev[roomNumber] || {
          guestName: '',
          mobile: '',
          idProofType: 'Aadhaar Card',
          idProofNumber: ''
        }),
        [field]: value
      }
    }));
  }, []);

  const handleDuplicateLeader = useCallback(() => {
    const updated = {};
    selectedRooms.forEach((r, idx) => {
      updated[r.number] = {
        guestName:
          idx === 0
            ? `${groupData.leaderFirstName} ${groupData.leaderLastName}`.trim()
            : `${groupData.leaderLastName} Group Guest ${idx + 1}`,
        mobile: groupData.leaderMobile,
        idProofType: groupData.idProofType,
        idProofNumber: groupData.idProofNumber
      };
    });
    setRoomingList(updated);
    notify?.(`Duplicated Group Leader details across ${selectedRooms.length} room(s)`, 'success');
  }, [selectedRooms, groupData, notify]);

  const handleClearRoomingList = useCallback(() => {
    setRoomingList({});
    notify?.('Cleared rooming list entries', 'info');
  }, [notify]);

  // Filtered rooms list for Step 1
  const filteredRooms = useMemo(() => {
    return INITIAL_ROOMS.filter((room) => {
      if (activePills['All Rooms']) return true;
      const hasCategoryFilter = activePills.Deluxe || activePills.Executive || activePills.Suite || activePills['Family Room'];
      if (hasCategoryFilter) {
        if (activePills.Deluxe && room.category === 'Deluxe') return true;
        if (activePills.Executive && room.category === 'Executive') return true;
        if (activePills.Suite && room.category === 'Suite') return true;
        if (activePills['Family Room'] && room.category === 'Family Room') return true;
        return false;
      }
      return true;
    });
  }, [activePills]);

  // -------------------------------------------------------------------------
  // STEP 3 STATE: Primary Guest & Additional Guests
  // -------------------------------------------------------------------------
  const [bookingType, setBookingType] = useState(initialCategory);
  const [primaryGuest, setPrimaryGuest] = useState({
    title: 'Mr.',
    firstName: 'Ramesh',
    lastName: 'Verma',
    mobileCode: '+91',
    mobile: '98231 44510',
    email: 'v.roy@hospitality.com',
    idProofType: 'Aadhaar Card',
    idProofNumber: '4821 9920 1142',
    address: '123, Civil Line, Chhindwara, Madhya Pradesh - 480001',
    nationality: 'Indian',
    dob: '1990-08-15',
    gender: 'Male',
    specialRequests: '',
    vipStatus: true,
    company: 'Moliaan Techno Services'
  });

  const [additionalGuests, setAdditionalGuests] = useState([
    { id: 1, title: 'Mrs.', firstName: 'Meera', lastName: 'Verma', mobile: '+91 98231 44511', idProof: 'Aadhaar Card', idNumber: '4821 9920 1143', relationship: 'Spouse' }
  ]);

  // -------------------------------------------------------------------------
  // MODALS STATE: Search Guest & Add Guest
  // -------------------------------------------------------------------------
  const [showSearchGuestModal, setShowSearchGuestModal] = useState(false);
  const [searchGuestQuery, setSearchGuestQuery] = useState('neha verma');
  const [searchGuestTab, setSearchGuestTab] = useState('name'); // 'name' | 'mobile' | 'email' | 'id' | 'company'
  const [showActiveGuestsOnly, setShowActiveGuestsOnly] = useState(false);
  const [selectedSearchGuest, setSelectedSearchGuest] = useState(MOCK_GUEST_DATABASE[0]);

  const [showAddGuestModal, setShowAddGuestModal] = useState(false);
  const [newGuestForm, setNewGuestForm] = useState({
    title: 'Mr.',
    firstName: '',
    lastName: '',
    mobile: '+91 ',
    email: '',
    idProofType: 'Aadhaar Card',
    idProofNumber: '',
    nationality: 'Indian',
    dob: '1995-01-01',
    gender: 'Male',
    relationship: 'Friend',
    sameAddress: true,
    addAnother: false
  });

  // -------------------------------------------------------------------------
  // STEP 4 STATE: Add-on Services & F&B Cart
  // -------------------------------------------------------------------------
  const [addonsCategoryTab, setAddonsCategoryTab] = useState('Other Services');
  const [addonSearchQuery, setAddonSearchQuery] = useState('');
  const [selectedAddonsCart, setSelectedAddonsCart] = useState({});
  const [otherServicesSpecialRequest, setOtherServicesSpecialRequest] = useState('');
  const [focusedServiceCardIndex, setFocusedServiceCardIndex] = useState(0);
  const [imgErrors, setImgErrors] = useState({});
  const addonSearchInputRef = useRef(null);
  const serviceCardRefs = useRef({});
  const [specialPreferences, setSpecialPreferences] = useState({
    earlyCheckIn: true,
    lateCheckOut: false,
    highFloor: true,
    quietRoom: true,
    nearElevator: false,
    extraTowels: true,
    babyCot: false,
    wheelchair: false,
    notes: 'Please arrange room keycards prior to 11 AM.'
  });

  // -------------------------------------------------------------------------
  // STEP 5 STATE: Payment Settlement & Guarantee Engine
  // -------------------------------------------------------------------------
  const [paymentTab, setPaymentTab] = useState('upi'); // 'upi' | 'card' | 'cash' | 'company' | 'room'
  const [guaranteeStrategy, setGuaranteeStrategy] = useState('full'); // 'full' | 'partial' | 'preauth' | 'checkin'
  const [customAdvanceAmount, setCustomAdvanceAmount] = useState('');
  const [collectSecurityDeposit, setCollectSecurityDeposit] = useState(false);
  const [taxInvoiceTarget, setTaxInvoiceTarget] = useState('company'); // 'company' | 'individual'
  const [sendReceiptNotifications, setSendReceiptNotifications] = useState(true);

  // UPI Specific State
  const [upiUtr, setUpiUtr] = useState('429188291039');
  const [upiVpa, setUpiVpa] = useState('guest.pay@okhdfcbank');
  const [upiVerified, setUpiVerified] = useState(false);
  const [qrRefreshCount, setQrRefreshCount] = useState(0);

  // Card Specific State
  const [edcTerminal, setEdcTerminal] = useState('term-01');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 4092');
  const [cardHolder, setCardHolder] = useState('Amit Verma');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardAuthCode, setCardAuthCode] = useState('APPR-88219');
  const [cardNetwork, setCardNetwork] = useState('Visa Signature');
  const [cardLast4, setCardLast4] = useState('4092');

  // Cash Specific State
  const [cashTendered, setCashTendered] = useState('');

  // Bill to Company State
  const [corpPoNumber, setCorpPoNumber] = useState('PO-2026-MOL-089');
  const [corpApprover, setCorpApprover] = useState('Priya Sharma (Travel Manager)');

  // Post to Room State
  const [postRoomTarget, setPostRoomTarget] = useState('104');
  const [masterFolioPin, setMasterFolioPin] = useState('');

  // Multi-tender Split Payment State
  const [enableSplitTender, setEnableSplitTender] = useState(false);
  const [splitTenders, setSplitTenders] = useState([
    { id: 1, mode: 'UPI', amount: 5000 },
    { id: 2, mode: 'Cash', amount: 2616 }
  ]);

  // -------------------------------------------------------------------------
  // CONTAINER-SAFE SCROLLING HELPER
  // -------------------------------------------------------------------------
  const scrollElementIntoSafeView = useCallback((element) => {
    if (!element) return;
    const container = document.getElementById('main-scroll-container');
    if (!container) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    const rect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const topBuffer = 90; // clearance for sticky 64px header
    const bottomBuffer = 70; // clearance for sticky footer

    if (rect.top < containerRect.top + topBuffer) {
      container.scrollBy({
        top: rect.top - containerRect.top - topBuffer,
        behavior: 'smooth'
      });
    } else if (rect.bottom > containerRect.bottom - bottomBuffer) {
      container.scrollBy({
        top: rect.bottom - containerRect.bottom + bottomBuffer,
        behavior: 'smooth'
      });
    }
  }, []);

  // -------------------------------------------------------------------------
  // PRICING CALCULATIONS
  // -------------------------------------------------------------------------
  const currentRatePlan = RATE_PLANS.find((p) => p.id === selectedRatePlanId) || RATE_PLANS[0];
  const rateMultiplier = (100 - currentRatePlan.discount) / 100;

  const standardNightlyRate = useMemo(() => {
    if (selectedRooms.length === 0) return 0;
    const factor = stayType === 'DAY_USE' && selectedRatePlanId !== 'dayuse' ? 0.5 : rateMultiplier;
    return selectedRooms.reduce((acc, r) => acc + Math.round(r.rate * factor), 0);
  }, [selectedRooms, rateMultiplier, stayType, selectedRatePlanId]);

  const effectiveNightlyRate = useMemo(() => {
    if (customNightlyRate !== '' && !isNaN(Number(customNightlyRate)) && Number(customNightlyRate) >= 0) {
      return Number(customNightlyRate);
    }
    return standardNightlyRate;
  }, [customNightlyRate, standardNightlyRate]);

  const effectiveStayUnits = useMemo(() => {
    return stayType === 'DAY_USE' ? 1 : nights;
  }, [stayType, nights]);

  const roomCharges = useMemo(() => {
    if (selectedRooms.length === 0) return 0;
    const extraBedCharge = extraBedCount * 500 * effectiveStayUnits;
    return effectiveNightlyRate * effectiveStayUnits + extraBedCharge;
  }, [selectedRooms, effectiveNightlyRate, effectiveStayUnits, extraBedCount]);

  const roomTaxes = useMemo(() => {
    return Math.round(roomCharges * 0.12); // 12% GST
  }, [roomCharges]);

  // Add-ons Subtotal, Service Charge (10%), Taxes (12%), and Total Add-ons Amount
  const addonsSubtotal = useMemo(() => {
    return Object.entries(selectedAddonsCart).reduce((sum, [id, qty]) => {
      if (!qty || qty <= 0) return sum;
      const item = ADDONS_CATALOG.find((a) => a.id === id);
      return sum + (item ? item.rate * qty : 0);
    }, 0);
  }, [selectedAddonsCart]);

  const addonsServiceCharge = useMemo(() => {
    return Math.round(addonsSubtotal * 0.10); // 10% Service Charge
  }, [addonsSubtotal]);

  const addonsTaxes = useMemo(() => {
    return Math.round((addonsSubtotal + addonsServiceCharge) * 0.12); // 12% GST
  }, [addonsSubtotal, addonsServiceCharge]);

  const totalAddonsAmount = addonsSubtotal + addonsServiceCharge + addonsTaxes;
  const grandTotal = roomCharges + roomTaxes + totalAddonsAmount;

  // Base advance calculation
  const calculatedAdvanceAmount = useMemo(() => {
    if (guaranteeStrategy === 'full') return grandTotal;
    if (guaranteeStrategy === 'partial') {
      const val = Number(customAdvanceAmount);
      return isNaN(val) || val <= 0 ? Math.round(grandTotal / 2) : Math.min(grandTotal, val);
    }
    if (guaranteeStrategy === 'preauth') return grandTotal;
    if (guaranteeStrategy === 'checkin') return 0;
    return grandTotal;
  }, [guaranteeStrategy, grandTotal, customAdvanceAmount]);

  const securityDepositAmount = collectSecurityDeposit ? 2000 : 0;
  const totalSettlementNow = calculatedAdvanceAmount + securityDepositAmount;
  const balanceDueAtCheckout = Math.max(0, grandTotal - calculatedAdvanceAmount);

  // Cash return change calculation
  const cashReceivedValue = Number(cashTendered) || totalSettlementNow;
  const cashChangeToReturn = Math.max(0, cashReceivedValue - totalSettlementNow);
  const cashShortfall = Math.max(0, totalSettlementNow - cashReceivedValue);

  // Taxes breakdown (CGST 6% + SGST 6%)
  const totalGstTaxes = roomTaxes + addonsTaxes;
  const cgstAmount = Math.round(totalGstTaxes / 2);
  const sgstAmount = totalGstTaxes - cgstAmount;

  // -------------------------------------------------------------------------
  // STEP 4 ADD-ONS ACTIONS
  // -------------------------------------------------------------------------
  const handleToggleSelect = useCallback((addonId) => {
    setSelectedAddonsCart((prev) => {
      const currentQty = prev[addonId] || 0;
      if (currentQty > 0) {
        const copy = { ...prev };
        delete copy[addonId];
        notify('Service removed from booking', 'info');
        return copy;
      } else {
        const item = ADDONS_CATALOG.find((a) => a.id === addonId);
        notify(`Added ${item?.name || 'service'} to booking`, 'success');
        return { ...prev, [addonId]: 1 };
      }
    });
  }, [notify]);

  const handleUpdateAddonQty = useCallback((addonId, delta) => {
    setSelectedAddonsCart((prev) => {
      const currentQty = prev[addonId] || 0;
      const nextQty = Math.max(0, currentQty + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[addonId];
        notify('Service removed from booking', 'info');
        return copy;
      }
      return { ...prev, [addonId]: nextQty };
    });
  }, [notify]);

  const handleRemoveAddon = useCallback((addonId) => {
    setSelectedAddonsCart((prev) => {
      const copy = { ...prev };
      delete copy[addonId];
      return copy;
    });
    notify('Item removed from cart', 'info');
  }, [notify]);

  // Filtered Addons for Step 4
  const filteredAddons = useMemo(() => {
    return ADDONS_CATALOG.filter((item) => {
      if (addonsCategoryTab !== 'All Services' && item.category !== addonsCategoryTab) {
        return false;
      }
      if (addonSearchQuery.trim()) {
        const query = addonSearchQuery.toLowerCase();
        return item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query);
      }
      return true;
    });
  }, [addonsCategoryTab, addonSearchQuery]);

  // -------------------------------------------------------------------------
  // MODAL ACTIONS
  // -------------------------------------------------------------------------
  const handleSelectSearchedGuest = (guest) => {
    setPrimaryGuest({
      title: guest.title || 'Mr.',
      firstName: guest.firstName || '',
      lastName: guest.lastName || '',
      mobileCode: '+91',
      mobile: guest.mobile ? guest.mobile.replace('+91 ', '') : '',
      email: guest.email || '',
      idProofType: guest.idType || 'Aadhaar Card',
      idProofNumber: guest.idNumber || '',
      address: guest.address || '',
      nationality: guest.nationality || 'Indian',
      dob: guest.dob || '1990-08-15',
      gender: guest.gender || 'Male',
      specialRequests: guest.specialNotes || '',
      vipStatus: guest.vipStatus || false,
      company: guest.company || ''
    });
    setShowSearchGuestModal(false);
    notify(`Auto-filled guest profile for ${guest.firstName} ${guest.lastName}`, 'success');
  };

  const handleSaveNewGuest = (e) => {
    if (e) e.preventDefault();
    if (!newGuestForm.firstName.trim()) {
      notify('First name is required', 'warning');
      return;
    }
    const newGuest = {
      id: Date.now(),
      title: newGuestForm.title,
      firstName: newGuestForm.firstName,
      lastName: newGuestForm.lastName,
      mobile: newGuestForm.mobile,
      idProof: newGuestForm.idProofType,
      idNumber: newGuestForm.idProofNumber,
      relationship: newGuestForm.relationship
    };
    setAdditionalGuests((prev) => [...prev, newGuest]);
    notify(`Added guest: ${newGuest.title} ${newGuest.firstName} ${newGuest.lastName}`, 'success');

    if (newGuestForm.addAnother) {
      setNewGuestForm((prev) => ({
        ...prev,
        firstName: '',
        lastName: '',
        mobile: '+91 ',
        idProofNumber: ''
      }));
    } else {
      setShowAddGuestModal(false);
    }
  };

  // -------------------------------------------------------------------------
  // FINAL SUBMISSION ACTION & CONFIRMATION
  // -------------------------------------------------------------------------
  const handleConfirmReservation = useCallback(() => {
    const assignedRoomNumber = selectedRooms[0]?.number || '101';
    const computedGuestName =
      bookingCategory === 'GROUP'
        ? `${groupData.leaderTitle} ${groupData.leaderFirstName} ${groupData.leaderLastName} (${groupData.delegationName})`
        : `${primaryGuest.title} ${primaryGuest.firstName} ${primaryGuest.lastName}`;
    const computedPhone =
      bookingCategory === 'GROUP'
        ? groupData.leaderMobile
        : `${primaryGuest.mobileCode} ${primaryGuest.mobile}`;
    const computedEmail =
      bookingCategory === 'GROUP' ? groupData.leaderEmail : primaryGuest.email;
    const computedAddress =
      bookingCategory === 'CORPORATE'
        ? corporateData.address
        : primaryGuest.address || 'Indore, Madhya Pradesh';
    const computedSource =
      bookingCategory === 'CORPORATE'
        ? `Corporate: ${corporateData.companyName} (GST: ${corporateData.gstin})`
        : bookingCategory === 'GROUP'
        ? `Group: ${groupData.delegationName}`
        : 'Front Desk Walk-in';

    const nowTimestamp = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const bookingRefId = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
    const bookingPayload = {
      id: bookingRefId,
      bookingNumber: bookingRefId,
      bookingTimestamp: nowTimestamp,
      createdAt: nowTimestamp,
      bookingCreatedAt: nowTimestamp,
      bookingCategory,
      corporateData: bookingCategory === 'CORPORATE' ? corporateData : null,
      groupData: bookingCategory === 'GROUP' ? { ...groupData, roomingList } : null,
      guestName: computedGuestName,
      phone: computedPhone,
      email: computedEmail,
      address: computedAddress,
      idProof: `${primaryGuest.idProofType || 'Aadhaar Card'} (${primaryGuest.idProofNumber ? primaryGuest.idProofNumber.slice(-4) : 'XXXX'})`,
      additionalGuestsCount: `${additionalGuests.length} Extra Guests`,
      roomType: selectedRooms.map((r) => r.type).join(', ') || 'Deluxe',
      roomNumber: assignedRoomNumber,
      roomsList: selectedRooms.map((r) => r.number),
      checkInDate: checkInDate,
      checkInTime: checkInTime,
      checkOutDate: checkOutDate,
      checkOutTime: checkOutTime,
      checkIn: `${checkInDate} (${checkInTime})`,
      checkOut: `${checkOutDate} (${checkOutTime})`,
      nights: stayType === 'DAY_USE' ? 1 : nights,
      stayType: stayType === 'DAY_USE' ? 'Day-Use / Short Stay (10-12 Hrs)' : '24-Hour / Full Stay',
      adults,
      children: childrenCount,
      ratePlan: currentRatePlan.name,
      amountPaid: totalSettlementNow.toLocaleString('en-IN'),
      paymentMethod:
        bookingCategory === 'CORPORATE' && corporateData.billingRouting === 'BTC'
          ? 'Bill to Company (BTC)'
          : paymentTab.toUpperCase(),
      transactionId: paymentTab === 'cash' ? `CASH-${Date.now().toString().slice(-4)}` : (upiUtr || `TXN-${Date.now().toString().slice(-6)}`),
      paymentDate: nowTimestamp,
      mealPlan: mealPlanChoice,
      extraBed: extraBedCount > 0,
      remarks: [primaryGuest.specialRequests, roomRemarks].filter(Boolean).join(' | ') || 'Front desk reservation',
      roomCharges: roomCharges.toLocaleString('en-IN'),
      addonsTotal: totalAddonsAmount.toLocaleString('en-IN'),
      subtotal: (roomCharges + addonsSubtotal).toLocaleString('en-IN'),
      taxes: (roomTaxes + addonsTaxes).toLocaleString('en-IN'),
      totalBookingAmount: grandTotal.toLocaleString('en-IN'),
      balance: balanceDueAtCheckout.toLocaleString('en-IN'),
      source: computedSource,
      amount: grandTotal,
      advancePaid:
        bookingCategory === 'CORPORATE' && corporateData.billingRouting === 'BTC'
          ? 0
          : totalSettlementNow,
      balanceDue:
        bookingCategory === 'CORPORATE' && corporateData.billingRouting === 'BTC'
          ? grandTotal
          : balanceDueAtCheckout,
      status: 'Confirmed'
    };

    addNewBooking(bookingPayload);
    if (updateRoomStatus) {
      selectedRooms.forEach((rm) => {
        updateRoomStatus(rm.number, 'Reserved', {
          guest: computedGuestName,
          phone: computedPhone,
          checkIn: `${checkInDate} (${checkInTime})`,
          checkInDate: checkInDate,
          checkInTime: checkInTime,
          checkOut: `${checkOutDate} (${checkOutTime})`,
          checkOutDate: checkOutDate,
          checkOutTime: checkOutTime,
          bookingCreatedAt: nowTimestamp,
          createdAt: nowTimestamp,
          amount: grandTotal
        });
      });
    }

    try {
      const existingRes = JSON.parse(localStorage.getItem('moliaan_custom_reservations_v4') || '[]');
      const newCustomRes = {
        id: bookingRefId,
        bookingId: bookingRefId,
        guestName: computedGuestName,
        phone: computedPhone,
        roomNumber: assignedRoomNumber,
        roomType: selectedRooms[0]?.type || 'Deluxe',
        checkInDate,
        checkInTime,
        checkOutDate,
        checkOutTime,
        nights: stayType === 'DAY_USE' ? 1 : nights,
      stayType: stayType === 'DAY_USE' ? 'Day-Use / Short Stay (10-12 Hrs)' : '24-Hour / Full Stay',
        adults,
        children: childrenCount,
        totalAmount: grandTotal,
        amount: grandTotal,
        advancePaid: totalSettlementNow,
        balance: balanceDueAtCheckout,
        paymentStatus: totalSettlementNow >= grandTotal ? 'Paid' : totalSettlementNow > 0 ? 'Partial' : 'Pending',
        bookingSource: bookingCategory === 'CORPORATE' ? 'Corporate' : bookingCategory === 'GROUP' ? 'Group' : 'Direct Desk',
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('moliaan_custom_reservations_v4', JSON.stringify([newCustomRes, ...existingRes]));
      localStorage.setItem('moliaan_reservations', JSON.stringify([newCustomRes, ...existingRes]));

      const roomsSaved = localStorage.getItem('moliaan_hotel_rooms');
      if (roomsSaved) {
        const parsedRooms = JSON.parse(roomsSaved);
        const updatedRooms = parsedRooms.map((r) => {
          if (selectedRooms.some((sr) => String(sr.number) === String(r.roomNumber || r.roomNo || r.id))) {
            return {
              ...r,
              status: 'Reserved',
              guest: computedGuestName,
              phone: computedPhone,
              checkIn: `${checkInDate} (${checkInTime})`,
              checkOut: `${checkOutDate} (${checkOutTime})`,
              amount: grandTotal
            };
          }
          return r;
        });
        localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(updatedRooms));
      }
    } catch (e) {
      console.warn('LocalStorage reservation sync warning:', e);
    }

    setConfirmedBookingData(bookingPayload);
    setIsBookingSuccess(true);
    notify?.(`Booking Confirmed! Reservation ${bookingRefId} created and room blocked.`, 'success');
  }, [
    bookingCategory,
    corporateData,
    groupData,
    roomingList,
    primaryGuest,
    additionalGuests,
    selectedRooms,
    checkInDate,
    checkOutDate,
    checkInTime,
    checkOutTime,
    bookingType,
    grandTotal,
    roomCharges,
    totalAddonsAmount,
    addonsSubtotal,
    roomTaxes,
    addonsTaxes,
    totalSettlementNow,
    balanceDueAtCheckout,
    paymentTab,
    guaranteeStrategy,
    securityDepositAmount,
    taxInvoiceTarget,
    nights,
    adults,
    childrenCount,
    currentRatePlan,
    addNewBooking,
    updateRoomStatus,
    notify
  ]);

  const handleToggleRoom = useCallback((room) => {
    setSelectedRooms((prev) => {
      const exists = prev.some((r) => r.number === room.number);
      const next = exists ? prev.filter((r) => r.number !== room.number) : [...prev, room];
      if (next.length > 0) {
        setRoomValidationError(false);
      }
      return next;
    });
  }, []);

  const handleProceedFromStep1 = useCallback(() => {
    const currentRooms = selectedRoomsRef.current || [];
    if (currentRooms.length === 0) {
      setRoomValidationError(true);
      notify?.('⚠️ Please select at least one room to proceed', 'warning');
      const tableSection = document.getElementById('available-rooms-section');
      if (tableSection) {
        tableSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setTimeout(() => {
        const firstRoomRow = document.querySelector('[data-room-row="true"]');
        if (firstRoomRow) firstRoomRow.focus();
      }, 50);
      return false;
    }
    setRoomValidationError(false);
    setCurrentStep(2);
    notify?.('Step 2: Room Tariff & Preferences', 'info');
    return true;
  }, [notify]);

  const handleStartNewBooking = useCallback(() => {
    setIsBookingSuccess(false);
    setCurrentStep(1);
    notify?.('Starting fresh reservation wizard...', 'info');
  }, [notify]);

  const handleEditStep = useCallback((stepNum) => {
    setIsBookingSuccess(false);
    setCurrentStep(stepNum);
    notify?.(`Navigated to Step ${stepNum} to modify reservation`, 'info');
  }, [notify]);

  const handleProceedFromStep2 = useCallback(() => {
    setCurrentStep(3);
    notify?.('Step 3: Guest Details & Information', 'info');
    return true;
  }, [notify]);

  const handleProceedFromStep3 = useCallback(() => {
    if (!primaryGuest.firstName.trim()) {
      notify?.('⚠️ Please enter Guest First Name', 'warning');
      const el = document.getElementById('guest-firstname-input');
      if (el) { el.focus(); if (typeof el.select === 'function') el.select(); }
      return false;
    }
    if (!primaryGuest.mobile.trim()) {
      notify?.('⚠️ Please enter Guest Mobile Number', 'warning');
      const el = document.getElementById('guest-mobile-input');
      if (el) { el.focus(); if (typeof el.select === 'function') el.select(); }
      return false;
    }
    setCurrentStep(4);
    notify?.('Step 4: Add-on Services & Amenities', 'info');
    return true;
  }, [primaryGuest, notify]);

  // Automatic Smooth Focus on Step Transition & Initial Mount for 100% Mouse-Free Front Desk
  useEffect(() => {
    const focusCurrentStepInput = () => {
      if (currentStep === 1) {
        const el = document.getElementById('step1-checkin-date');
        if (el) el.focus();
      } else if (currentStep === 2) {
        const el = document.getElementById(stayType === 'DAY_USE' ? 'step2-stay-dayuse' : 'step2-stay-standard') || document.getElementById('step2-stay-standard') || document.getElementById('step2-nightly-rate');
        if (el) el.focus();
      } else if (currentStep === 3) {
        const el = document.getElementById('guest-mobile-input');
        if (el) { el.focus(); try { el.select(); } catch (_) {} }
      } else if (currentStep === 4) {
        const el = serviceCardRefs.current[0] || document.querySelector('#step-4-container [data-service-card="true"]');
        if (el) el.focus();
      } else if (currentStep === 5) {
        const el = document.getElementById('payment-advance-amount') || document.querySelector('#step-5-container input') || document.querySelector('#step-5-container button');
        if (el) { el.focus(); try { el.select(); } catch (_) {} }
      } else if (currentStep === 6) {
        const el = document.getElementById('btn-confirm-reservation');
        if (el) el.focus();
      }
    };

    focusCurrentStepInput();
    const timer1 = setTimeout(focusCurrentStepInput, 50);
    const timer2 = setTimeout(focusCurrentStepInput, 150);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [currentStep]);

  // Form Enter-to-Next Navigation is managed uniformly in handleKeyDown
  // to prevent duplicate keydown triggers across nested containers

  // -------------------------------------------------------------------------
  // GLOBAL KEYBOARD NAVIGATION
  // -------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Step 6 and Success view have their own dedicated spatial coordinate arrow navigation & hotkey engine
      if (currentStep === 6 || isBookingSuccess) return;

      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.getAttribute('data-moliaan-select') === 'true');

      // Modal Trap Handling
      if (showSearchGuestModal || showAddGuestModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowSearchGuestModal(false);
          setShowAddGuestModal(false);
          return;
        }
        if (showSearchGuestModal) {
          if (e.key === 'F3') {
            e.preventDefault();
            setShowSearchGuestModal(false);
            setShowAddGuestModal(true);
            return;
          }
          if (e.key === 'Enter') {
            if (isInput) {
              handleFormKeyDown(e);
              return;
            } else {
              e.preventDefault();
              if (selectedSearchGuest) handleSelectSearchedGuest(selectedSearchGuest);
              return;
            }
          }
        }
        if (showAddGuestModal) {
          if (e.key === 'F2' || (e.key === 'Enter' && e.ctrlKey)) {
            e.preventDefault();
            handleSaveNewGuest();
            return;
          }
          if (e.key === 'Enter' && isInput) {
            handleFormKeyDown(e);
            return;
          }
        }
        return;
      }

      // Step-specific hotkeys
      if (e.key === 'Escape') {
        e.preventDefault();
        if (currentStep > 1) {
          setCurrentStep((prev) => prev - 1);
        } else {
          navigate('/bookings');
        }
        return;
      }

      // Step 3 Specific Hotkeys
      if (currentStep === 3) {
        if (e.key === 'F3') {
          e.preventDefault();
          setShowAddGuestModal(true);
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          handleProceedFromStep3();
          return;
        }
        if (e.key === 'F5') {
          e.preventDefault();
          setShowSearchGuestModal(true);
          return;
        }
      }

      // Step 1 Specific Hotkeys
      if (currentStep === 1) {
        if (e.key === 'F4') {
          e.preventDefault();
          handleProceedFromStep1();
          return;
        }
      }

      // Step 2 Specific Hotkeys
      if (currentStep === 2) {
        if (e.key === 'F3' || e.key === 'Escape') {
          e.preventDefault();
          setCurrentStep(1);
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          handleProceedFromStep2();
          return;
        }
      }

      // Step 4 Specific Hotkeys & 3x3 Grid Keyboard Navigation
      if (currentStep === 4) {
        if (e.key === 'F3') {
          e.preventDefault();
          setCurrentStep(3);
          return;
        }
        if (e.key === 'F4' || e.key === 'F5') {
          e.preventDefault();
          setCurrentStep(5);
          notify?.('Step 5: Payment & Guarantee', 'info');
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setCurrentStep(3);
          return;
        }

        // Arrow keys navigation in the 3x3 grid when not typing in text fields
        if (!isInput && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault();
          const totalCards = filteredAddons.length;
          if (totalCards > 0) {
            let nextIndex = focusedServiceCardIndex;
            if (e.key === 'ArrowRight') {
              nextIndex = (focusedServiceCardIndex + 1) % totalCards;
            } else if (e.key === 'ArrowLeft') {
              nextIndex = (focusedServiceCardIndex - 1 + totalCards) % totalCards;
            } else if (e.key === 'ArrowDown') {
              nextIndex = focusedServiceCardIndex + 3 < totalCards ? focusedServiceCardIndex + 3 : focusedServiceCardIndex;
            } else if (e.key === 'ArrowUp') {
              nextIndex = focusedServiceCardIndex - 3 >= 0 ? focusedServiceCardIndex - 3 : focusedServiceCardIndex;
            }
            setFocusedServiceCardIndex(nextIndex);
            const targetEl = serviceCardRefs.current[nextIndex];
            if (targetEl) {
              targetEl.focus();
              scrollElementIntoSafeView(targetEl, 80);
            }
          }
          return;
        }

        // Space key: Toggle checkbox of focused card
        if (!isInput && e.key === ' ') {
          e.preventDefault();
          const targetItem = filteredAddons[focusedServiceCardIndex];
          if (targetItem) {
            handleToggleSelect(targetItem.id);
          }
          return;
        }

        // Enter key in Step 4: Advance to Step 5 (Payment & Settlement)
        // Does NOT add extra beds on Enter!
        if (e.key === 'Enter') {
          e.preventDefault();
          setCurrentStep(5);
          notify?.('Step 5: Payment & Settlement', 'info');
          return;
        }
      }

      // Step 5: Payment & Settlement Hotkeys & Tabs Traversal
      if (currentStep === 5) {
        if (e.key === 'F2') {
          e.preventDefault();
          setPaymentTab('upi');
          notify?.('Settlement mode: UPI / Dynamic QR (F2)', 'info');
          return;
        }
        if (e.key === 'F3') {
          e.preventDefault();
          setPaymentTab('card');
          notify?.('Settlement mode: Credit / Debit Card (F3)', 'info');
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          setPaymentTab('cash');
          notify?.('Settlement mode: Cash Payment (F4)', 'info');
          return;
        }
        if (e.key === 'F7') {
          e.preventDefault();
          setCurrentStep(6);
          notify?.('Step 6: Review Folio & Confirm Booking', 'info');
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setCurrentStep(4);
          return;
        }

        // ArrowLeft / ArrowRight switches payment mode tabs when not typing
        if (!isInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          const tabs = ['upi', 'card', 'cash', 'company', 'room'];
          const curIdx = tabs.indexOf(paymentTab);
          let nxtIdx = curIdx;
          if (e.key === 'ArrowRight') nxtIdx = (curIdx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') nxtIdx = (curIdx - 1 + tabs.length) % tabs.length;
          setPaymentTab(tabs[nxtIdx]);
          return;
        }

        // Ctrl + P: Print pro-forma receipt
        if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
          e.preventDefault();
          window.print();
          notify?.('Pro-forma advance receipt sent to printer', 'info');
          return;
        }
      }

      // Enter inside any form input moves to the next input or action button
      if (isInput && e.key === 'Enter') {
        if (activeEl.tagName === 'TEXTAREA' && e.shiftKey) return;
        if (currentStep === 1) {
          const stayInputIds = ['step1-checkin-date', 'step1-checkin-time', 'step1-checkout-date', 'step1-checkout-time'];
          const currentId = activeEl.id;
          const idx = stayInputIds.indexOf(currentId);
          if (idx >= 0 && idx < stayInputIds.length - 1) {
            e.preventDefault();
            const nextEl = document.getElementById(stayInputIds[idx + 1]);
            if (nextEl) {
              nextEl.focus();
              if (nextEl.type !== 'date' && typeof nextEl.select === 'function') {
                try { nextEl.select(); } catch (_) {}
              }
            }
            return;
          } else if (idx === stayInputIds.length - 1) {
            e.preventDefault();
            const nightsEl = document.getElementById('step1-nights-control');
            if (nightsEl) {
              nightsEl.focus();
            } else {
              const tableSection = document.getElementById('available-rooms-section');
              if (tableSection) tableSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
              const firstRoomRow = document.querySelector('[data-room-row="true"]');
              if (firstRoomRow) firstRoomRow.focus();
            }
            return;
          }
          e.preventDefault();
          handleProceedFromStep1();
          return;
        }

        if (currentStep === 2) {
          const currentId = activeEl?.id;
          if (currentId === 'step2-stay-standard' || currentId === 'step2-stay-dayuse') {
            e.preventDefault();
            const rateInput = document.getElementById('step2-nightly-rate');
            if (rateInput) {
              rateInput.focus();
              try { rateInput.select(); } catch (_) {}
            }
            return;
          }
          const step2Ids = ['step2-nightly-rate', 'step2-extra-bed', 'step2-meal-plan', 'step2-room-remarks', 'step2-continue-btn'];
          const idx = step2Ids.indexOf(currentId);
          if (idx >= 0 && idx < step2Ids.length - 1) {
            e.preventDefault();
            const nextEl = document.getElementById(step2Ids[idx + 1]);
            if (nextEl) {
              nextEl.focus();
              if (typeof nextEl.select === 'function') nextEl.select();
            }
            return;
          } else if (idx === step2Ids.length - 1 || currentId === 'step2-continue-btn') {
            e.preventDefault();
            handleProceedFromStep2();
            return;
          }
          e.preventDefault();
          handleProceedFromStep2();
          return;
        }

        if (currentStep === 3) {
          const guestInputIds = [
            'guest-mobile-input',
            'guest-email-input',
            'guest-title-select',
            'guest-firstname-input',
            'guest-lastname-input',
            'guest-idtype-select',
            'guest-idnumber-input',
            'guest-address-input',
            'guest-nationality-select',
            'guest-dob-input',
            'guest-gender-select',
            'step3-continue-btn'
          ];
          const currentId = activeEl.id;
          const idx = guestInputIds.indexOf(currentId);
          if (idx >= 0 && idx < guestInputIds.length - 1) {
            e.preventDefault();
            const nextEl = document.getElementById(guestInputIds[idx + 1]);
            if (nextEl) {
              nextEl.focus();
              if (nextEl.type !== 'date' && typeof nextEl.select === 'function') {
                try { nextEl.select(); } catch (_) {}
              }
            }
            return;
          } else if (idx === guestInputIds.length - 1 || currentId === 'step3-continue-btn') {
            e.preventDefault();
            handleProceedFromStep3();
            return;
          }
          e.preventDefault();
          handleProceedFromStep3();
          return;
        }

        if (currentStep === 4) {
          e.preventDefault();
          setCurrentStep(5);
          notify?.('Step 5: Payment & Settlement', 'info');
          return;
        }

        if (currentStep === 5) {
          if (activeEl?.id === 'payment-advance-amount') {
            e.preventDefault();
            const nextBtn = document.getElementById('step5-continue-btn');
            if (nextBtn) nextBtn.focus();
            return;
          }
          e.preventDefault();
          setCurrentStep(6);
          notify?.('Step 6: Review Folio & Confirm Booking', 'info');
          return;
        }

        handleFormKeyDown(e);
        return;
      }

      // Don't intercept normal typing in text fields
      if (isInput && e.key !== 'Tab' && e.key !== 'Escape') {
        return;
      }

      // Continue on Enter if outside inputs
      if (e.key === 'Enter' && !isInput) {
        if (activeEl?.tagName === 'BUTTON' || activeEl?.hasAttribute('data-room-row') || activeEl?.hasAttribute('data-service-card')) {
          return;
        }
        e.preventDefault();
        if (currentStep === 1) {
          handleProceedFromStep1();
        } else if (currentStep === 2) {
          handleProceedFromStep2();
        } else if (currentStep === 3) {
          handleProceedFromStep3();
        } else if (currentStep === 4) {
          setCurrentStep(5);
          notify?.('Step 5: Payment & Settlement', 'info');
        } else if (currentStep === 5) {
          setCurrentStep(6);
          notify?.('Step 6: Review Folio & Confirm Booking', 'info');
        } else if (currentStep === 6) {
          handleConfirmReservation();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showSearchGuestModal,
    showAddGuestModal,
    currentStep,
    selectedSearchGuest,
    handleConfirmReservation,
    navigate,
    notify,
    filteredAddons,
    focusedServiceCardIndex,
    handleToggleSelect,
    handleUpdateAddonQty,
    paymentTab,
    scrollElementIntoSafeView,
    handleProceedFromStep1,
    handleProceedFromStep2,
    handleProceedFromStep3,
    selectedRooms
  ]);

  return (
    <div ref={containerRef} className="space-y-5 pb-12">
      {/* =====================================================================
       * 1. TOP HEADER HERO (Clean, Perfectly Aligned Single-Row Header)
       * ===================================================================== */}
      <ReservationWizardHero
        bookingCategory={bookingCategory}
        onSelectCategory={handleSelectCategory}
        currentStep={currentStep}
        getStepTitle={getStepTitle}
        isBookingSuccess={isBookingSuccess}
        onBack={() => navigate('/bookings')}
      />

      {/* =====================================================================
       * STEPPER WIZARD BREADCRUMB (6 STEPS)
       * ===================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs overflow-x-auto no-scrollbar">
        <div className="flex items-center justify-between min-w-[760px] gap-2">
          {STEP_DEFINITIONS.map((step, idx) => {
            const isCompleted = isBookingSuccess || currentStep > step.id;
            const isActive = !isBookingSuccess && currentStep === step.id;

            // Contextual sublabel logic matching 1:1 luxury enterprise specification
            let dynamicSublabel = step.sublabel;
            const currentSelected = selectedRoomsRef.current || selectedRooms || [];
            const roomLabel = currentSelected.length > 0 ? `Room ${currentSelected[0].number} - ${currentSelected[0].type}` : 'No room selected';
            const datesLabel = `${(checkInDate || '').split(' ')[0]} - ${(checkOutDate || '').split(' ')[0]}, ${nights}N`;
            const addonsCount = Object.values(selectedAddonsCart || {}).filter((qty) => qty > 0).length;
            const addonsLabel = addonsCount > 0 ? `${addonsCount} Items, ₹${totalAddonsAmount.toLocaleString('en-IN')}` : 'Optional';

            if (step.id === 1 && (currentStep > 1 || currentStep === 6 || isBookingSuccess)) {
              dynamicSublabel = datesLabel;
            } else if (step.id === 2 && (currentStep > 2 || currentStep === 6 || isBookingSuccess)) {
              dynamicSublabel = roomLabel;
            } else if (step.id === 3 && (currentStep > 3 || currentStep === 6 || isBookingSuccess)) {
              dynamicSublabel = `${primaryGuest.fullName || 'Primary Guest'}, ${additionalGuests.length} Extra`;
            } else if (step.id === 4 && (currentStep > 4 || currentStep === 6 || isBookingSuccess)) {
              dynamicSublabel = addonsLabel;
            } else if (step.id === 5 && (currentStep > 5 || currentStep === 6 || isBookingSuccess)) {
              dynamicSublabel = `Paid ₹${totalSettlementNow.toLocaleString('en-IN')}`;
            } else if (step.id === 6 && isBookingSuccess) {
              dynamicSublabel = 'Booking Confirmed';
            }

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (isBookingSuccess) {
                      handleEditStep(step.id);
                    } else {
                      if (step.id > 1 && (!selectedRoomsRef.current || selectedRoomsRef.current.length === 0)) {
                        handleProceedFromStep1();
                        return;
                      }
                      setCurrentStep(step.id);
                    }
                  }}
                  className={`flex items-center gap-2.5 p-2 rounded-xl transition-all flex-1 text-left cursor-pointer ${
                    isActive
                      ? 'bg-blue-50/80 border border-blue-200 shadow-2xs'
                      : isCompleted
                      ? 'hover:bg-slate-50'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {step.id === 6 && isActive ? (
                    <div className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full text-xs shadow-sm flex items-center gap-1.5 flex-shrink-0">
                      <span>Step 6</span>
                    </div>
                  ) : (
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all flex-shrink-0 ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : isCompleted
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {isCompleted ? <Check className="w-4 h-4 stroke-[3] text-emerald-600" /> : step.id}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className={`text-xs font-bold leading-tight ${isActive ? 'text-blue-900' : 'text-slate-800'}`}>
                      {step.label}
                    </div>
                    <div className={`text-[10px] font-medium truncate ${isCompleted ? 'text-slate-600 font-semibold' : 'text-slate-400'}`}>
                      {dynamicSublabel}
                    </div>
                  </div>
                </button>

                {idx < STEP_DEFINITIONS.length - 1 && (
                  <div className={`w-8 h-0.5 rounded-full flex-shrink-0 ${isCompleted ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
       * MAIN STEP WORKSPACE (Booking Confirmed Success View | Step 6 Review & Confirm | Steps 1-5 Wizard)
       * ===================================================================== */}
      {isBookingSuccess ? (
        <BookingConfirmedSuccessView
          bookingData={confirmedBookingData || {}}
          onNewBooking={handleStartNewBooking}
          onEditStep={handleEditStep}
          notify={notify}
        />
      ) : currentStep === 6 ? (
        <Step6ReviewConfirm
          checkInDate={checkInDate}
          checkInTime={checkInTime}
          checkOutDate={checkOutDate}
          checkOutTime={checkOutTime}
          bookingCreatedAt={new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
          nights={nights}
          primaryGuest={
            bookingCategory === 'GROUP'
              ? {
                  ...primaryGuest,
                  title: groupData.leaderTitle,
                  firstName: groupData.leaderFirstName,
                  lastName: groupData.leaderLastName,
                  mobile: groupData.leaderMobile,
                  email: groupData.leaderEmail,
                  company: groupData.delegationName,
                  idProofType: groupData.idProofType,
                  idProofNumber: groupData.idProofNumber
                }
              : bookingCategory === 'CORPORATE'
              ? {
                  ...primaryGuest,
                  company: corporateData.companyName,
                  address: corporateData.address
                }
              : primaryGuest
          }
          additionalGuests={additionalGuests}
          selectedRooms={selectedRooms}
          currentRatePlan={currentRatePlan}
          selectedAddonsCart={selectedAddonsCart}
          roomCharges={roomCharges}
          roomTaxes={roomTaxes}
          addonsTotal={totalAddonsAmount}
          subtotal={roomCharges + addonsSubtotal}
          taxes={roomTaxes + addonsTaxes}
          grandTotal={grandTotal}
          totalSettlementNow={
            bookingCategory === 'CORPORATE' && corporateData.billingRouting === 'BTC'
              ? 0
              : totalSettlementNow
          }
          balanceDueAtCheckout={balanceDueAtCheckout}
          paymentTab={
            bookingCategory === 'CORPORATE' && corporateData.billingRouting === 'BTC'
              ? 'btc'
              : paymentTab
          }
          upiUtr="UPI1234567890"
          specialPreferences={specialPreferences}
          onNavigateStep={(stepNum) => {
            setCurrentStep(stepNum);
            notify?.(`Navigated to Step ${stepNum}`, 'info');
          }}
          onConfirmBooking={handleConfirmReservation}
          notify={notify}
          hotelInfo={hotelInfo}
        />
      ) : (
        <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* ===================================================================
         * LEFT COLUMN (~68% width on Step 5 / ~72% on other steps)
         * =================================================================== */}
        <div className={`w-full ${currentStep === 5 ? 'lg:w-[68%]' : 'lg:w-[72%]'} space-y-5`}>
          {/* -----------------------------------------------------------------
           * STEP 1: Stay Details & Room Selection
           * ----------------------------------------------------------------- */}
          {currentStep === 1 && (
            <div id="step-1-container" data-form-container="true" className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    {bookingCategory === 'GROUP' ? (
                      <>
                        <Users className="w-4 h-4 text-amber-600" />
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                          Group Delegation &amp; Multi-Room Allocation
                        </h2>
                      </>
                    ) : bookingCategory === 'CORPORATE' ? (
                      <>
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                          Corporate Stay Criteria &amp; Room Selection
                        </h2>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4 text-emerald-600" />
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                          Walk-In Stay Details &amp; Criteria
                        </h2>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">Real-Time Central Inventory</span>
                </div>

                {/* Group Delegation Banner & Batch Multi-Room Selectors */}
                {bookingCategory === 'GROUP' && (
                  <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1">
                        <label className="block text-[11px] font-bold text-amber-900 uppercase mb-1">
                          Delegation / Group Name *
                        </label>
                        <input
                          type="text"
                          value={groupData.delegationName}
                          onChange={(e) => setGroupData((prev) => ({ ...prev, delegationName: e.target.value }))}
                          placeholder="e.g. Apex Tech Summit 2026 / Sharma Wedding Delegation"
                          className="w-full p-2.5 bg-white rounded-xl border border-amber-300 text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-end pt-1">
                        <span className="text-[11px] font-bold text-amber-900">Batch Rooms:</span>
                        <button
                          type="button"
                          onClick={() => {
                            const roomsToSelect = filteredRooms.slice(0, 3);
                            setSelectedRooms(roomsToSelect);
                            setRoomCount(roomsToSelect.length);
                            notify?.(`Selected 3 rooms across available inventory`, 'info');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-bold shadow-2xs cursor-pointer transition-all"
                        >
                          Select 3 Rooms
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const roomsToSelect = filteredRooms.slice(0, 5);
                            setSelectedRooms(roomsToSelect);
                            setRoomCount(roomsToSelect.length);
                            notify?.(`Selected 5 rooms across available inventory`, 'info');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-bold shadow-2xs cursor-pointer transition-all"
                        >
                          Select 5 Rooms
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRooms(filteredRooms);
                            setRoomCount(filteredRooms.length);
                            notify?.(`Selected all ${filteredRooms.length} available rooms`, 'info');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-2xs cursor-pointer transition-all"
                        >
                          Select All ({filteredRooms.length})
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 items-end">
                  <div className="col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="step1-checkin-date" className="block text-[11px] font-bold text-slate-700 uppercase">
                        Check-in Date &amp; Time
                      </label>
                      <span className="text-[10px] font-bold font-mono text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                        {(checkInDate || '').split(' ')[1] || 'Today'}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="relative flex-1 min-w-0 rounded-xl border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-blue-600 focus-within:border-blue-600 focus-within:bg-blue-50/20 transition-all shadow-2xs">
                        <input
                          id="step1-checkin-date"
                          type="date"
                          value={toIsoDate(checkInDate)}
                          onClick={(e) => {
                            if (typeof e.target.showPicker === 'function') {
                              try { e.target.showPicker(); } catch (_) {}
                            }
                          }}
                          onChange={(e) => handleCheckInDateChange(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'ArrowRight') {
                              e.preventDefault();
                              const el = document.getElementById('step1-checkin-time');
                              if (el) { el.focus(); try { el.select(); } catch (_) {} }
                            }
                          }}
                          className="w-full p-2.5 rounded-xl font-semibold text-slate-900 text-xs bg-transparent cursor-pointer outline-none focus:outline-none"
                          title="Click to open calendar view"
                        />
                      </div>
                      <input
                        id="step1-checkin-time"
                        type="text"
                        value={checkInTime}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCheckInTime(val);
                          if (stayType === 'STANDARD') {
                            setCheckOutTime(val);
                          }
                        }}
                        placeholder="12:00 PM"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'ArrowRight') {
                            e.preventDefault();
                            const el = document.getElementById('step1-checkout-date');
                            if (el) el.focus();
                          } else if (e.key === 'ArrowLeft' && (e.target.selectionStart === 0 || e.altKey)) {
                            e.preventDefault();
                            const el = document.getElementById('step1-checkin-date');
                            if (el) el.focus();
                          }
                        }}
                        className="w-24 p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs text-center outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-blue-50/20 transition-all"
                        title="Check-In Time (e.g. 12:00 PM)"
                      />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="step1-checkout-date" className="block text-[11px] font-bold text-slate-700 uppercase">
                        Check-out Date &amp; Time
                      </label>
                      <span className="text-[10px] font-bold font-mono text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                        {(checkOutDate || '').split(' ')[1] || ''}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="relative flex-1 min-w-0 rounded-xl border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-blue-600 focus-within:border-blue-600 focus-within:bg-blue-50/20 transition-all shadow-2xs">
                        <input
                          id="step1-checkout-date"
                          type="date"
                          min={toIsoDate(checkInDate)}
                          value={toIsoDate(checkOutDate)}
                          onClick={(e) => {
                            if (typeof e.target.showPicker === 'function') {
                              try { e.target.showPicker(); } catch (_) {}
                            }
                          }}
                          onChange={(e) => handleCheckOutDateChange(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'ArrowRight') {
                              e.preventDefault();
                              const el = document.getElementById('step1-checkout-time');
                              if (el) { el.focus(); try { el.select(); } catch (_) {} }
                            } else if (e.key === 'ArrowLeft') {
                              e.preventDefault();
                              const el = document.getElementById('step1-checkin-time');
                              if (el) { el.focus(); try { el.select(); } catch (_) {} }
                            }
                          }}
                          className="w-full p-2.5 rounded-xl font-semibold text-slate-900 text-xs bg-transparent cursor-pointer outline-none focus:outline-none"
                          title="Click to open calendar view"
                        />
                      </div>
                      <input
                        id="step1-checkout-time"
                        type="text"
                        value={checkOutTime}
                        onChange={(e) => setCheckOutTime(e.target.value)}
                        placeholder="11:00 AM"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const el = document.getElementById('step1-nights-control');
                            if (el) {
                              el.focus();
                            } else {
                              const firstRoomRow = document.querySelector('[data-room-row="true"]');
                              if (firstRoomRow) firstRoomRow.focus();
                            }
                          } else if (e.key === 'ArrowLeft' && (e.target.selectionStart === 0 || e.altKey)) {
                            e.preventDefault();
                            const el = document.getElementById('step1-checkout-date');
                            if (el) el.focus();
                          } else if (e.key === 'ArrowRight' && (e.target.selectionStart === e.target.value.length || e.altKey)) {
                            e.preventDefault();
                            const el = document.getElementById('step1-nights-control');
                            if (el) el.focus();
                          } else if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            const tableSection = document.getElementById('available-rooms-section');
                            if (tableSection) tableSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            const firstRoomRow = document.querySelector('[data-room-row="true"]');
                            if (firstRoomRow) firstRoomRow.focus();
                          }
                        }}
                        className="w-24 p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs text-center outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-blue-50/20 transition-all"
                        title="Check-Out Time (e.g. 11:00 AM)"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Nights</label>
                    <div
                      id="step1-nights-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Nights"
                      aria-valuenow={nights}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          document.getElementById('step1-adults-control')?.focus();
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          document.getElementById('step1-checkout-time')?.focus();
                        } else if (e.key === 'ArrowUp' || e.key === '+') {
                          e.preventDefault();
                          setNights((prev) => prev + 1);
                        } else if (e.key === 'ArrowDown' || e.key === '-') {
                          e.preventDefault();
                          setNights((prev) => Math.max(1, prev - 1));
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          document.getElementById('step1-adults-control')?.focus();
                        }
                      }}
                      className="p-1.5 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Nights (Arrow keys to change / switch)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setNights((prev) => Math.max(1, prev - 1)); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{nights}N</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setNights((prev) => prev + 1); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Adults</label>
                    <div
                      id="step1-adults-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Adults"
                      aria-valuenow={adults}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          document.getElementById('step1-kids-control')?.focus();
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          document.getElementById('step1-nights-control')?.focus();
                        } else if (e.key === 'ArrowUp' || e.key === '+') {
                          e.preventDefault();
                          setAdults((prev) => prev + 1);
                        } else if (e.key === 'ArrowDown' || e.key === '-') {
                          e.preventDefault();
                          setAdults((prev) => Math.max(1, prev - 1));
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          document.getElementById('step1-kids-control')?.focus();
                        }
                      }}
                      className="p-1.5 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Adults (Arrow keys to change / switch)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setAdults((prev) => Math.max(1, prev - 1)); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{adults}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setAdults((prev) => prev + 1); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Kids</label>
                    <div
                      id="step1-kids-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Kids"
                      aria-valuenow={childrenCount}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          document.getElementById('step1-rooms-control')?.focus();
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          document.getElementById('step1-adults-control')?.focus();
                        } else if (e.key === 'ArrowUp' || e.key === '+') {
                          e.preventDefault();
                          setChildrenCount((prev) => prev + 1);
                        } else if (e.key === 'ArrowDown' || e.key === '-') {
                          e.preventDefault();
                          setChildrenCount((prev) => Math.max(0, prev - 1));
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          document.getElementById('step1-rooms-control')?.focus();
                        }
                      }}
                      className="p-1.5 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Kids (Arrow keys to change / switch)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setChildrenCount((prev) => Math.max(0, prev - 1)); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{childrenCount}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setChildrenCount((prev) => prev + 1); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Rooms</label>
                    <div
                      id="step1-rooms-control"
                      tabIndex={0}
                      role="spinbutton"
                      aria-label="Rooms"
                      aria-valuenow={roomCount}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          document.getElementById('step1-kids-control')?.focus();
                        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Enter') {
                          e.preventDefault();
                          const firstRoomRow = document.querySelector('[data-room-row="true"]');
                          if (firstRoomRow) {
                            firstRoomRow.focus();
                            firstRoomRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        } else if (e.key === 'ArrowUp' || e.key === '+') {
                          e.preventDefault();
                          setRoomCount((prev) => prev + 1);
                        } else if (e.key === 'ArrowDown' || e.key === '-') {
                          e.preventDefault();
                          setRoomCount((prev) => Math.max(1, prev - 1));
                        }
                      }}
                      className="p-1.5 rounded-xl border border-slate-300 bg-white flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      title="Rooms (Arrow keys to change / switch)"
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setRoomCount((prev) => Math.max(1, prev - 1)); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >-</button>
                      <span className="text-xs font-bold text-slate-900 font-mono">{roomCount}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => { e.stopPropagation(); setRoomCount((prev) => prev + 1); }}
                        className="w-6 h-6 rounded hover:bg-slate-100 text-slate-600 font-bold"
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Validation Warning Alert */}
              {roomValidationError && (
                <div className="p-3.5 bg-rose-50 border-2 border-rose-400 rounded-xl flex items-center justify-between text-rose-800 text-xs font-bold animate-pulse shadow-xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                    <span>⚠️ No room selected! Please select at least one room below to proceed.</span>
                  </div>
                  <span className="text-[10px] bg-rose-200 text-rose-900 px-2 py-0.5 rounded font-mono uppercase">
                    Required
                  </span>
                </div>
              )}

              {/* Available Rooms Table */}
              <div
                id="available-rooms-section"
                className={`bg-white border rounded-2xl p-5 shadow-xs space-y-3 transition-all ${
                  roomValidationError ? 'border-2 border-rose-400 ring-2 ring-rose-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between pb-2">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-blue-600" />
                    Available Rooms ({filteredRooms.length} Found)
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">Press Space to select multiple, or Enter to continue immediately</span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-3 text-center w-12">Select</th>
                        <th className="py-3 px-3">Room No.</th>
                        <th className="py-3 px-4">Room Type</th>
                        <th className="py-3 px-3">Bed Type</th>
                        <th className="py-3 px-3">Max Occupancy</th>
                        <th className="py-3 px-3">Rate (₹/Night)</th>
                        <th className="py-3 px-4">Total ({nights} Nights)</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRooms.map((room) => {
                        const isSelected = selectedRooms.some((r) => r.number === room.number);
                        const discountedNightly = Math.round(room.rate * rateMultiplier);
                        return (
                          <tr
                            key={room.number}
                            data-room-row="true"
                            tabIndex={0}
                            onClick={() => handleToggleRoom(room)}
                            onKeyDown={(e) => {
                              if (e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleToggleRoom(room);
                              } else if (e.key === 'Enter') {
                                e.preventDefault();
                                e.stopPropagation();
                                const isCurSelected = (selectedRoomsRef.current || selectedRooms || []).some((r) => r.number === room.number);
                                if (!isCurSelected) {
                                  const nextSelected = [...selectedRooms, room];
                                  setSelectedRooms(nextSelected);
                                  selectedRoomsRef.current = nextSelected;
                                }
                                handleProceedFromStep1();
                              } else if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                const nextRow = e.currentTarget.nextElementSibling;
                                if (nextRow) {
                                  nextRow.focus();
                                } else {
                                  document.getElementById('step1-continue-btn')?.focus();
                                }
                              } else if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                const prevRow = e.currentTarget.previousElementSibling;
                                if (prevRow) {
                                  prevRow.focus();
                                } else {
                                  const timeInput = document.getElementById('step1-rooms-control') || document.getElementById('step1-checkout-time');
                                  if (timeInput) timeInput.focus();
                                }
                              }
                            }}
                            className={`cursor-pointer transition-all outline-none focus:ring-2 focus:ring-blue-600 focus:bg-blue-50/80 ${
                              isSelected ? 'bg-blue-50/60 font-semibold' : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <td className="py-3 px-3 text-center">
                              <input type="checkbox" checked={isSelected} readOnly className="w-4 h-4 text-blue-600 rounded" />
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-blue-700">Room {room.number}</td>
                            <td className="py-3 px-4 font-bold text-slate-900">{room.type}</td>
                            <td className="py-3 px-3 text-slate-700">{room.bedType}</td>
                            <td className="py-3 px-3 text-slate-700">{room.maxOccupancy} Guests</td>
                            <td className="py-3 px-3 font-mono font-bold text-slate-900">₹{discountedNightly.toLocaleString('en-IN')}</td>
                            <td className="py-3 px-4 font-mono font-bold text-blue-700">₹{(discountedNightly * nights).toLocaleString('en-IN')}</td>
                            <td className="py-3 px-3 text-center">
                              <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[11px] px-2.5 py-0.5 rounded-full inline-block">
                                {room.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Selected Room(s) Panel */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Selected Room(s) ({selectedRooms.length})
                    </h3>
                  </div>
                  {selectedRooms.length === 0 ? (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                      Required
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      Total: ₹{(selectedRooms.reduce((sum, r) => sum + Math.round(r.rate * rateMultiplier), 0) * nights).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                {selectedRooms.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-xs py-5">
                    <BedDouble className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                    <p className="font-semibold text-slate-600">No room selected yet</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Click or press Space on any room above to select, or press Enter to advance directly</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {selectedRooms.map((room) => (
                      <div key={room.number} className="p-3 rounded-xl border border-blue-200 bg-blue-50/40 flex items-center justify-between gap-3 shadow-2xs">
                        <div>
                          <div className="text-xs font-bold text-slate-900">Room {room.number} – {room.type}</div>
                          <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                            {nights} {nights === 1 ? 'Night' : 'Nights'} • ₹{(Math.round(room.rate * rateMultiplier) * nights).toLocaleString('en-IN')}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedRooms((prev) => prev.filter((r) => r.number !== room.number))}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          title={`Remove Room ${room.number}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Step 1 Navigation Action Bar */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  id="step1-cancel-btn"
                  onClick={() => navigate('/bookings')}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Cancel / Back</span>
                  <ShortcutBadge variant="default" size="xs">Esc</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="step1-continue-btn"
                  data-submit-btn="true"
                  onClick={handleProceedFromStep1}
                  className={`font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                    selectedRooms.length > 0
                      ? 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
                      : 'bg-blue-600/80 hover:bg-blue-600 text-white'
                  }`}
                >
                  <span>Continue to Rate &amp; Preferences</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
           * STEP 2: Room Tariff & Preferences
           * ----------------------------------------------------------------- */}
          {currentStep === 2 && (
            <div id="step-2-container" data-form-container="true" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Room Tariff &amp; Preferences
                  </h3>
                  <p className="text-xs text-slate-500">Configure 24-hr overnight or short-stay transit tariff and meal inclusions</p>
                </div>
                <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full">
                  Step 2 of 6
                </span>
              </div>

              {/* Hotel Stay Policy Selector (24-Hour vs Day-Use Transit) */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">Hotel Stay &amp; Check-in Policy</span>
                    <span className="text-slate-500 text-[11px]">
                      {stayType === 'DAY_USE'
                        ? 'Day-use short transit stay (up to 10-12 hours on same day)'
                        : 'Standard 24-hour cycle / overnight stay'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs" role="radiogroup" aria-label="Hotel Stay and Check-in Policy">
                  <button
                    type="button"
                    id="step2-stay-standard"
                    tabIndex={0}
                    role="radio"
                    aria-checked={stayType === 'STANDARD'}
                    onClick={() => handleSetStayType('STANDARD')}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const other = document.getElementById('step2-stay-dayuse');
                        if (other) {
                          other.focus();
                          handleSetStayType('DAY_USE');
                        }
                      } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        const rateInput = document.getElementById('step2-nightly-rate');
                        if (rateInput) {
                          rateInput.focus();
                          try { rateInput.select(); } catch (_) {}
                        }
                      } else if (e.key === ' ' || e.code === 'Space') {
                        e.preventDefault();
                        handleSetStayType('STANDARD');
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                      stayType === 'STANDARD'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    24-Hour / Full Stay
                  </button>
                  <button
                    type="button"
                    id="step2-stay-dayuse"
                    tabIndex={0}
                    role="radio"
                    aria-checked={stayType === 'DAY_USE'}
                    onClick={() => handleSetStayType('DAY_USE')}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        const other = document.getElementById('step2-stay-standard');
                        if (other) {
                          other.focus();
                          handleSetStayType('STANDARD');
                        }
                      } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        const rateInput = document.getElementById('step2-nightly-rate');
                        if (rateInput) {
                          rateInput.focus();
                          try { rateInput.select(); } catch (_) {}
                        }
                      } else if (e.key === ' ' || e.code === 'Space') {
                        e.preventDefault();
                        handleSetStayType('DAY_USE');
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                      stayType === 'DAY_USE'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    Day-Use / Short Stay (10-12 Hrs)
                  </button>
                </div>
              </div>

              {/* Selected Rooms Summary Row */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-slate-600" />
                    <span className="font-bold text-slate-900">
                      {selectedRooms.map((r) => `Room ${r.number} (${r.type})`).join(', ') || 'No room selected'}
                    </span>
                  </div>
                  <div className="text-slate-500 font-mono text-[11px]">
                    {checkInDate} ({checkInTime}) → {checkOutDate} ({checkOutTime}) •{' '}
                    <strong className="text-slate-700">
                      {stayType === 'DAY_USE'
                        ? 'Day-Use Transit (10-12 Hrs)'
                        : `${nights} ${nights === 1 ? 'Stay Cycle (24 Hrs)' : 'Nights'}`}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg shadow-2xs text-[11px]">
                    Front Desk Direct Tariff
                  </span>
                </div>
              </div>

              {/* Primary Tariff & Preferences Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                {/* Column 1: Front Desk Tariff Adjustment */}
                <div className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <label htmlFor="step2-nightly-rate" className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Banknote className="w-4 h-4 text-emerald-600" />
                        Room Tariff (₹ / Stay Rate)
                      </label>
                      {customNightlyRate !== '' && Number(customNightlyRate) !== standardNightlyRate && (
                        <button
                          type="button"
                          onClick={() => setCustomNightlyRate('')}
                          className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset to Default (₹{standardNightlyRate.toLocaleString('en-IN')})
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">₹</span>
                      <input
                        id="step2-nightly-rate"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={customNightlyRate !== '' ? customNightlyRate : standardNightlyRate}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, '');
                          setCustomNightlyRate(val);
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            const policyBtn = document.getElementById(stayType === 'DAY_USE' ? 'step2-stay-dayuse' : 'step2-stay-standard');
                            if (policyBtn) policyBtn.focus();
                          }
                        }}
                        placeholder={standardNightlyRate.toString()}
                        className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-blue-600 focus:outline-none text-sm transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {stayType === 'DAY_USE'
                        ? `Day-use transit rate (up to 12 hrs): `
                        : `Standard rack/discounted rate: `}
                      <span className="font-mono font-semibold text-slate-700">₹{standardNightlyRate.toLocaleString('en-IN')}</span>. You can override with a negotiated rate.
                    </p>
                  </div>

                  {/* Extra Bed / Rollaway Mattress */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-800 flex items-center gap-1.5">
                        <Bed className="w-4 h-4 text-blue-600" />
                        Extra Bed / Rollaway Mattress
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">+₹500 per stay for extra guest comfort</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        id="step2-extra-bed"
                        onClick={() => setExtraBedCount((prev) => (prev > 0 ? 0 : 1))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 ${
                          extraBedCount > 0
                            ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {extraBedCount > 0 ? '✓ Extra Bed Added (+₹500/N)' : '+ Add Extra Bed'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Column 2: Meal Plan & Room Remarks */}
                <div className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <label htmlFor="step2-meal-plan" className="block font-bold text-slate-800 flex items-center gap-1.5">
                      <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                      Meal Plan Option
                    </label>
                    <MoliaanSelect
                      id="step2-meal-plan"
                      value={mealPlanChoice}
                      onChange={(val) => setMealPlanChoice(val)}
                      options={[
                        'EP - Room Only (European Plan)',
                        'CP - Room with Breakfast (Continental Plan)',
                        'MAP - Breakfast + Dinner (Modified Plan)',
                        'AP - All Meals Included (American Plan)'
                      ]}
                      size="md"
                    />
                    <p className="text-[11px] text-slate-500">Standard hospitality meal inclusion plan for daily dining.</p>
                  </div>

                  {/* Special Room Preferences / Remarks */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                    <label htmlFor="step2-room-remarks" className="block font-bold text-slate-800 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-slate-600" />
                      Room Remarks / Guest Preference (Optional)
                    </label>
                    <input
                      id="step2-room-remarks"
                      type="text"
                      value={roomRemarks}
                      onChange={(e) => setRoomRemarks(e.target.value)}
                      placeholder="e.g. Quiet room, High floor, Near elevator, Early check-in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-800 focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Live Room Tariff Calculation Summary */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Room Tariff</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      ₹{effectiveNightlyRate.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Duration / Policy</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {stayType === 'DAY_USE' ? 'Day-Use (10-12 Hrs)' : `${nights} ${nights === 1 ? 'Night' : 'Nights'}`}
                    </span>
                  </div>
                  {extraBedCount > 0 && (
                    <div>
                      <span className="text-slate-500 block text-[11px]">Extra Bed</span>
                      <span className="font-mono font-bold text-blue-700 text-sm">
                        +₹{(extraBedCount * 500 * effectiveStayUnits).toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-500 block text-[11px]">Est. GST (12%)</span>
                    <span className="font-mono font-bold text-slate-600 text-sm">
                      ₹{roomTaxes.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-slate-500 block text-[11px] uppercase tracking-wider font-semibold">Total Room Rent</span>
                  <span className="font-mono font-bold text-blue-700 text-base">
                    ₹{(roomCharges + roomTaxes).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Step 2 Navigation Action Bar */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  id="step2-prev-btn"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Previous</span>
                  <ShortcutBadge variant="default" size="xs">Esc / F3</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="step2-continue-btn"
                  data-submit-btn="true"
                  onClick={handleProceedFromStep2}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <span>Continue to Guest Details</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
           * STEP 3: GUEST DETAILS
           * ----------------------------------------------------------------- */}
          {currentStep === 3 && (
            <div id="step-3-container" data-form-container="true" className="space-y-5">
              {/* =============================================================
               * FLOW A: WALK-IN GUEST MODE (Desk Special Express Check-in)
               * ============================================================= */}
              {bookingCategory === 'WALK_IN' && (
                <>
                  {/* Walk-In Primary Guest Card */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-2xs">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            Walk-In Guest Information &amp; Details
                            <span className="text-emerald-700 font-mono text-[10px] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                              EXPRESS DESK FOLIO
                            </span>
                          </h2>
                          <p className="text-xs text-slate-500">Front desk guest information &amp; instant ID verification</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        id="guest-crm-search-btn"
                        onClick={() => setShowSearchGuestModal(true)}
                        className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-700 text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Search CRM Profile</span>
                        <kbd className="text-[10px] bg-white text-blue-800 px-1.5 py-0.2 rounded border border-blue-200 font-mono font-bold">F5</kbd>
                      </button>
                    </div>

                    {/* Mobile Number with CRM Auto-Lookup */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block font-bold text-slate-700 text-[11px] uppercase">
                            Mobile Number *
                          </label>
                          <span 
                            className="text-[10px] font-bold text-blue-600 hover:text-blue-800 cursor-pointer flex items-center gap-1"
                            onClick={() => setShowSearchGuestModal(true)}
                          >
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            Auto CRM Lookup [F5]
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MoliaanSelect
                            id="guest-mobile-code"
                            value={primaryGuest.mobileCode}
                            onChange={(val) => setPrimaryGuest({ ...primaryGuest, mobileCode: val })}
                            options={['+91', '+1', '+44', '+971']}
                            size="md"
                            className="w-24 shrink-0"
                          />
                          <input
                            id="guest-mobile-input"
                            type="tel"
                            required
                            placeholder="98231 44510"
                            value={primaryGuest.mobile}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPrimaryGuest((prev) => ({ ...prev, mobile: val }));
                              const match = MOCK_GUEST_DATABASE.find((g) => g.mobile.includes(val.trim()));
                              if (match && val.trim().length >= 6) {
                                setPrimaryGuest((prev) => ({
                                  ...prev,
                                  title: match.title,
                                  firstName: match.firstName,
                                  lastName: match.lastName,
                                  email: match.email,
                                  idProofType: match.idType,
                                  idProofNumber: match.idNumber,
                                  address: match.address,
                                  nationality: match.nationality
                                }));
                                notify?.(`CRM Profile loaded for ${match.firstName} ${match.lastName}`, 'success');
                              }
                            }}
                            className="flex-1 p-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Email ID</label>
                        <input
                          id="guest-email-input"
                          type="email"
                          placeholder="guest@example.com"
                          value={primaryGuest.email}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, email: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-medium text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    {/* Name: Title, First Name, Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Title</label>
                        <MoliaanSelect
                          id="guest-title-select"
                          nextFocusId="guest-firstname-input"
                          value={primaryGuest.title}
                          onChange={(val) => setPrimaryGuest({ ...primaryGuest, title: val })}
                          options={['Mr.', 'Ms.', 'Mrs.', 'Dr.']}
                          size="md"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">First Name *</label>
                        <input
                          id="guest-firstname-input"
                          type="text"
                          required
                          placeholder="e.g. Ramesh"
                          value={primaryGuest.firstName}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, firstName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Last Name *</label>
                        <input
                          id="guest-lastname-input"
                          type="text"
                          required
                          placeholder="e.g. Verma"
                          value={primaryGuest.lastName}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, lastName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    {/* ID Proof Type, Number, Camera/Upload Scan */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-end">
                      <div className="md:col-span-4">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Govt ID Proof Type *</label>
                        <MoliaanSelect
                          id="guest-idtype-select"
                          nextFocusId="guest-idnumber-input"
                          value={primaryGuest.idProofType}
                          onChange={(val) => setPrimaryGuest({ ...primaryGuest, idProofType: val })}
                          options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                          size="md"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">ID Proof Number *</label>
                        <input
                          id="guest-idnumber-input"
                          type="text"
                          placeholder="e.g. 4821 9920 1142"
                          value={primaryGuest.idProofNumber}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, idProofNumber: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <button
                          type="button"
                          id="guest-camera-btn"
                          onClick={() => notify('Document camera scanner & uploader activated (Max 2MB)', 'info')}
                          className="w-full p-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-1"
                        >
                          <Camera className="w-4 h-4 text-emerald-700" />
                          <span>Photo / ID Camera Scan</span>
                        </button>
                      </div>
                    </div>

                    {/* Address Textarea */}
                    <div className="text-xs">
                      <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Residential Address</label>
                      <textarea
                        id="guest-address-input"
                        rows={2}
                        value={primaryGuest.address}
                        onChange={(e) => setPrimaryGuest({ ...primaryGuest, address: e.target.value })}
                        placeholder="Street address, City, State & PIN code..."
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-medium text-xs resize-none outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    {/* Nationality, DOB, Gender */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Nationality</label>
                        <MoliaanSelect
                          id="guest-nationality-select"
                          nextFocusId="guest-dob-input"
                          value={primaryGuest.nationality}
                          onChange={(val) => setPrimaryGuest({ ...primaryGuest, nationality: val })}
                          options={['Indian', 'American', 'British', 'Other']}
                          size="md"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Date of Birth</label>
                        <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-600">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <input
                            id="guest-dob-input"
                            type="date"
                            value={primaryGuest.dob}
                            onChange={(e) => setPrimaryGuest({ ...primaryGuest, dob: e.target.value })}
                            className="w-full text-xs font-semibold text-slate-800 bg-transparent outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Gender</label>
                        <MoliaanSelect
                          id="guest-gender-select"
                          nextFocusId="step3-continue-btn"
                          value={primaryGuest.gender}
                          onChange={(val) => setPrimaryGuest({ ...primaryGuest, gender: val })}
                          options={['Male', 'Female', 'Other']}
                          size="md"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Additional Guests (Optional) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-600" />
                          Additional Guests (Optional)
                        </h3>
                        <p className="text-xs text-slate-500">Record co-occupants and companions for this room booking</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAddGuestModal(true)}
                        className="border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Guest</span>
                        <ShortcutBadge variant="primary" size="xs">F3</ShortcutBadge>
                      </button>
                    </div>

                    {additionalGuests.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                        No additional guests registered yet. Press <strong className="text-slate-700 font-bold">F3</strong> or click <strong className="text-blue-600">+ Add Guest</strong>.
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="py-2.5 px-3 text-center w-10">#</th>
                              <th className="py-2.5 px-3">Title</th>
                              <th className="py-2.5 px-3">First Name</th>
                              <th className="py-2.5 px-3">Last Name</th>
                              <th className="py-2.5 px-3">Mobile Number</th>
                              <th className="py-2.5 px-3">ID Proof</th>
                              <th className="py-2.5 px-3">ID Number</th>
                              <th className="py-2.5 px-3 text-center w-12">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {additionalGuests.map((g, idx) => (
                              <tr key={g.id} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">{idx + 1}</td>
                                <td className="py-2.5 px-3 font-semibold text-slate-700">{g.title}</td>
                                <td className="py-2.5 px-3 font-bold text-slate-900">{g.firstName}</td>
                                <td className="py-2.5 px-3 font-bold text-slate-900">{g.lastName}</td>
                                <td className="py-2.5 px-3 font-mono text-slate-700">{g.mobile}</td>
                                <td className="py-2.5 px-3 text-slate-600">{g.idProof}</td>
                                <td className="py-2.5 px-3 font-mono text-slate-800">{g.idNumber}</td>
                                <td className="py-2.5 px-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => setAdditionalGuests((prev) => prev.filter((item) => item.id !== g.id))}
                                    className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    title="Remove Guest"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* =============================================================
               * FLOW B: CORPORATE BOOKING MODE (GSTIN & Company Ledger)
               * ============================================================= */}
              {bookingCategory === 'CORPORATE' && (
                <>
                  {/* Card 1: Mandatory Company & GST Details */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            Company &amp; GSTIN Profile
                            <span className="text-blue-700 font-mono text-[10px] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                              MANDATORY FOR CORPORATE BILLING
                            </span>
                          </h2>
                          <p className="text-xs text-slate-500">B2B Tax invoice details, verified company GSTIN &amp; corporate ledger</p>
                        </div>
                      </div>

                      {/* Verified Contract Pill */}
                      <div className="px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Corporate Tariff Contract Verified (10% Off)</span>
                      </div>
                    </div>

                    {/* Company Preset Selector */}
                    <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-2">
                      <label className="block font-bold text-blue-900 text-[11px] uppercase">
                        Select Registered Corporate Client Account
                      </label>
                      <MoliaanSelect
                        value={corporateData.companyName}
                        onChange={(val) => {
                          const found = CORPORATE_COMPANIES.find((c) => c.name === val);
                          if (found) {
                            setSelectedCorporateCompany(found);
                            setCorporateData((prev) => ({
                              ...prev,
                              companyName: found.name,
                              gstin: found.gst,
                              pan: found.pan,
                              address: found.address,
                              contactPerson: found.contactPerson,
                              officialEmail: found.email,
                              contactMobile: found.mobile
                            }));
                            notify?.(`Loaded corporate profile for ${found.name}`, 'info');
                          } else {
                            setCorporateData((prev) => ({ ...prev, companyName: val }));
                          }
                        }}
                        options={[
                          ...CORPORATE_COMPANIES.map((c) => c.name),
                          'Custom Corporate Client'
                        ]}
                        size="md"
                      />
                    </div>

                    {/* Company Name & GSTIN Number */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                      <div className="md:col-span-6">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Registered Company Legal Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={corporateData.companyName}
                          onChange={(e) => setCorporateData({ ...corporateData, companyName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="md:col-span-6">
                        <div className="flex items-center justify-between mb-1">
                          <label className="font-bold text-slate-700 text-[11px] uppercase">
                            Company GSTIN Number *
                          </label>
                          {getGstinState(corporateData.gstin) && (
                            <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded">
                              {getGstinState(corporateData.gstin)}
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          maxLength={15}
                          required
                          placeholder="e.g. 27AABCT2042K1Z9"
                          value={corporateData.gstin}
                          onChange={(e) => setCorporateData({ ...corporateData, gstin: e.target.value.toUpperCase() })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Billing Address */}
                    <div className="text-xs">
                      <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                        Corporate Billing Registered Address *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={corporateData.address}
                        onChange={(e) => setCorporateData({ ...corporateData, address: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 font-medium text-xs resize-none outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Contact Person Name, Official Email, Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Accounts Contact Person
                        </label>
                        <input
                          type="text"
                          value={corporateData.contactPerson}
                          onChange={(e) => setCorporateData({ ...corporateData, contactPerson: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Official Billing Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={corporateData.officialEmail}
                          onChange={(e) => setCorporateData({ ...corporateData, officialEmail: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Contact Phone / Mobile
                        </label>
                        <input
                          type="tel"
                          value={corporateData.contactMobile}
                          onChange={(e) => setCorporateData({ ...corporateData, contactMobile: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Credit Limit & Terms Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs bg-slate-50/70 p-3 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span className="font-bold text-slate-800">Approved Credit Terms:</span>
                        <span className="font-mono font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
                          {selectedCorporateCompany.paymentTerms || '30 Days Net'}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Sanctioned Credit Limit: <strong className="text-slate-900 font-mono font-bold">₹{(selectedCorporateCompany.creditLimit || 250000).toLocaleString('en-IN')}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Primary Guest (Employee Details) */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="pb-3 border-b border-slate-100">
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-blue-600" />
                        Primary Guest (Employee Details)
                      </h3>
                      <p className="text-xs text-slate-500">Corporate traveler employee identification &amp; stay credentials</p>
                    </div>

                    {/* Employee Name, Employee ID, Designation */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Title</label>
                        <MoliaanSelect
                          value={primaryGuest.title}
                          onChange={(val) => setPrimaryGuest({ ...primaryGuest, title: val })}
                          options={['Mr.', 'Ms.', 'Mrs.', 'Dr.']}
                          size="md"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Employee First Name *</label>
                        <input
                          type="text"
                          required
                          value={primaryGuest.firstName}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, firstName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Employee Last Name *</label>
                        <input
                          type="text"
                          required
                          value={primaryGuest.lastName}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, lastName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Employee ID / Staff Code *
                        </label>
                        <input
                          type="text"
                          value={corporateData.employeeId}
                          onChange={(e) => setCorporateData({ ...corporateData, employeeId: e.target.value })}
                          placeholder="e.g. EMP-9082"
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Designation / Role
                        </label>
                        <input
                          type="text"
                          value={corporateData.designation}
                          onChange={(e) => setCorporateData({ ...corporateData, designation: e.target.value })}
                          placeholder="e.g. Senior Project Manager"
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Mobile & Email */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Employee Mobile *</label>
                        <div className="flex items-center gap-2">
                          <MoliaanSelect
                            value={primaryGuest.mobileCode}
                            onChange={(val) => setPrimaryGuest({ ...primaryGuest, mobileCode: val })}
                            options={['+91', '+1', '+44', '+971']}
                            size="md"
                            className="w-24 shrink-0"
                          />
                          <input
                            type="tel"
                            required
                            value={primaryGuest.mobile}
                            onChange={(e) => setPrimaryGuest({ ...primaryGuest, mobile: e.target.value })}
                            className="flex-1 p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Employee Official Email</label>
                        <input
                          type="email"
                          value={primaryGuest.email}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, email: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* ID Proof Type & Number */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-end">
                      <div className="md:col-span-4">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Govt ID Proof Type</label>
                        <MoliaanSelect
                          value={primaryGuest.idProofType}
                          onChange={(val) => setPrimaryGuest({ ...primaryGuest, idProofType: val })}
                          options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                          size="md"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">ID Proof Number</label>
                        <input
                          type="text"
                          value={primaryGuest.idProofNumber}
                          onChange={(e) => setPrimaryGuest({ ...primaryGuest, idProofNumber: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <button
                          type="button"
                          onClick={() => notify('Document camera scanner & uploader activated (Max 2MB)', 'info')}
                          className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
                        >
                          <Camera className="w-4 h-4 text-blue-600" />
                          <span>Scan / Upload ID</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Billing Routing & Settlement Mode */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="pb-3 border-b border-slate-100">
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        Billing Routing &amp; Settlement Mode
                      </h3>
                      <p className="text-xs text-slate-500">Choose invoice posting destination and payment liability</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Option 1: BTC */}
                      <div
                        onClick={() => setCorporateData({ ...corporateData, billingRouting: 'BTC' })}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          corporateData.billingRouting === 'BTC'
                            ? 'bg-blue-50/70 border-blue-600 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              checked={corporateData.billingRouting === 'BTC'}
                              readOnly
                              className="w-4 h-4 text-blue-600"
                            />
                            <span className="font-bold text-xs text-slate-900">
                              Direct Bill to Company (BTC)
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            ACCOUNTS LEDGER
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 pl-6 leading-relaxed">
                          Room tariff and standard tax charges route directly to <strong>{corporateData.companyName}</strong> ledger. Billed on monthly cycle with 30/45-day credit term.
                        </p>
                      </div>

                      {/* Option 2: Guest Direct Settlement */}
                      <div
                        onClick={() => setCorporateData({ ...corporateData, billingRouting: 'DESK' })}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          corporateData.billingRouting === 'DESK'
                            ? 'bg-blue-50/70 border-blue-600 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              checked={corporateData.billingRouting === 'DESK'}
                              readOnly
                              className="w-4 h-4 text-blue-600"
                            />
                            <span className="font-bold text-xs text-slate-900">
                              Guest Pays at Desk (Direct)
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                            DIRECT SETTLEMENT
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 pl-6 leading-relaxed">
                          Corporate negotiated discount applies, but the traveler personally settles the folio bill at checkout via Credit Card, Cash, or UPI.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* =============================================================
               * FLOW C: GROUP BOOKING MODE (Rooming List & Master Folio)
               * ============================================================= */}
              {bookingCategory === 'GROUP' && (
                <>
                  {/* Card 1: Group Coordinator & Leader Profile */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            Group Coordinator &amp; Leader Profile
                            <span className="text-amber-700 font-mono text-[10px] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
                              MASTER DELEGATION
                            </span>
                          </h2>
                          <p className="text-xs text-slate-500">Contact information of primary group tour lead / event organizer</p>
                        </div>
                      </div>

                      <div className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs font-bold shadow-2xs">
                        Total Allocated: {selectedRooms.length} Room(s)
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Delegation / Group Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={groupData.delegationName}
                          onChange={(e) => setGroupData({ ...groupData, delegationName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">
                          Organization / Family Sponsoring
                        </label>
                        <input
                          type="text"
                          value={groupData.organizationName}
                          onChange={(e) => setGroupData({ ...groupData, organizationName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {/* Leader Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Title</label>
                        <MoliaanSelect
                          value={groupData.leaderTitle}
                          onChange={(val) => setGroupData({ ...groupData, leaderTitle: val })}
                          options={['Mr.', 'Ms.', 'Mrs.', 'Dr.']}
                          size="md"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Leader First Name *</label>
                        <input
                          type="text"
                          required
                          value={groupData.leaderFirstName}
                          onChange={(e) => setGroupData({ ...groupData, leaderFirstName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Leader Last Name *</label>
                        <input
                          type="text"
                          required
                          value={groupData.leaderLastName}
                          onChange={(e) => setGroupData({ ...groupData, leaderLastName: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {/* Leader Mobile, Email & ID */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Leader Mobile *</label>
                        <input
                          type="tel"
                          required
                          value={groupData.leaderMobile}
                          onChange={(e) => setGroupData({ ...groupData, leaderMobile: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Leader Official Email</label>
                        <input
                          type="email"
                          value={groupData.leaderEmail}
                          onChange={(e) => setGroupData({ ...groupData, leaderEmail: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Leader Govt ID Proof</label>
                        <input
                          type="text"
                          placeholder="Aadhaar 5541 8892 0019"
                          value={groupData.idProofNumber}
                          onChange={(e) => setGroupData({ ...groupData, idProofNumber: e.target.value })}
                          className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 text-xs outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Master Folio Billing Structure */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="pb-3 border-b border-slate-100">
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-amber-600" />
                        Master Folio Billing Structure
                      </h3>
                      <p className="text-xs text-slate-500">Configure how room tariffs and incidental orders across all rooms are invoiced</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Option 1: Master Folio */}
                      <div
                        onClick={() => setGroupData({ ...groupData, isMasterFolio: true })}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          groupData.isMasterFolio
                            ? 'bg-amber-50/70 border-amber-600 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              checked={groupData.isMasterFolio}
                              readOnly
                              className="w-4 h-4 text-amber-600"
                            />
                            <span className="font-bold text-xs text-slate-900">
                              Consolidate into Single Master Bill (Master Folio)
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            RECOMMENDED
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 pl-6 leading-relaxed">
                          All {selectedRooms.length} rooms, dining charges, and add-on services are merged into a single Master Folio settled by the Group Coordinator.
                        </p>
                      </div>

                      {/* Option 2: Split Individual Folios */}
                      <div
                        onClick={() => setGroupData({ ...groupData, isMasterFolio: false })}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          !groupData.isMasterFolio
                            ? 'bg-amber-50/70 border-amber-600 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              checked={!groupData.isMasterFolio}
                              readOnly
                              className="w-4 h-4 text-amber-600"
                            />
                            <span className="font-bold text-xs text-slate-900">
                              Individual Room Bills (Split Billing)
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            SPLIT FOLIO
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 pl-6 leading-relaxed">
                          Each room maintains an independent folio. Room occupants settle their respective tariff and dining orders independently upon checkout.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Rooming List Allocation Table */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <BedDouble className="w-4 h-4 text-amber-600" />
                          Rooming List Allocation Details ({selectedRooms.length} Rooms)
                        </h3>
                        <p className="text-xs text-slate-500">Assign individual occupant names and ID proofs per allocated room</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDuplicateLeader}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Duplicate Group Leader Details to All Rooms</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleClearRoomingList}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-all"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3 text-center w-12">#</th>
                            <th className="py-2.5 px-3 w-40">Allocated Room</th>
                            <th className="py-2.5 px-3">Occupant Full Name *</th>
                            <th className="py-2.5 px-3 w-44">Mobile Number</th>
                            <th className="py-2.5 px-3 w-40">ID Proof Type</th>
                            <th className="py-2.5 px-3 w-48">ID Proof Number</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedRooms.map((room, idx) => {
                            const guest = getRoomGuest(room.number);
                            return (
                              <tr key={room.number} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-bold text-slate-900 font-mono">Room {room.number}</div>
                                  <div className="text-[10px] text-slate-500">{room.type}</div>
                                </td>
                                <td className="py-2 px-3">
                                  <input
                                    type="text"
                                    placeholder={`Guest name for Room ${room.number}`}
                                    value={guest.guestName}
                                    onChange={(e) => updateRoomGuest(room.number, 'guestName', e.target.value)}
                                    className="w-full p-2 rounded-lg border border-slate-200 font-semibold text-slate-900 text-xs outline-none focus:border-amber-500"
                                  />
                                </td>
                                <td className="py-2 px-3">
                                  <input
                                    type="tel"
                                    placeholder="Mobile number"
                                    value={guest.mobile}
                                    onChange={(e) => updateRoomGuest(room.number, 'mobile', e.target.value)}
                                    className="w-full p-2 rounded-lg border border-slate-200 font-mono font-semibold text-slate-800 text-xs outline-none focus:border-amber-500"
                                  />
                                </td>
                                <td className="py-2 px-3">
                                  <MoliaanSelect
                                    value={guest.idProofType}
                                    onChange={(val) => updateRoomGuest(room.number, 'idProofType', val)}
                                    options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                                    size="sm"
                                  />
                                </td>
                                <td className="py-2 px-3">
                                  <input
                                    type="text"
                                    placeholder="ID Number"
                                    value={guest.idProofNumber}
                                    onChange={(e) => updateRoomGuest(room.number, 'idProofNumber', e.target.value)}
                                    className="w-full p-2 rounded-lg border border-slate-200 font-mono text-slate-800 text-xs outline-none focus:border-amber-500"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* Special Requests (Shared for All Flows) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 uppercase text-[11px]">Special Requests &amp; Guest Notes</label>
                  <span className="text-[10px] font-mono text-slate-400">{primaryGuest.specialRequests.length}/500</span>
                </div>
                <textarea
                  id="guest-special-requests-input"
                  rows={3}
                  maxLength={500}
                  value={primaryGuest.specialRequests}
                  onChange={(e) => setPrimaryGuest({ ...primaryGuest, specialRequests: e.target.value })}
                  placeholder="e.g. Quiet room away from elevator, extra towels, early check-in preference, corporate billing note..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 resize-none outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 text-xs"
                />
              </div>

              {/* Step 3 Navigation Action Bar */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  id="step3-previous-btn"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Previous</span>
                  <ShortcutBadge variant="default" size="xs">Esc</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="step3-continue-btn"
                  data-submit-btn="true"
                  onClick={handleProceedFromStep3}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <span>Continue to Add-ons</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
           * STEP 4: ADD-ON SERVICES & FOOD/BEVERAGE (3x3 Grid Specification)
           * ----------------------------------------------------------------- */}
          {currentStep === 4 && (
            <div id="step-4-container" data-form-container="true" className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                {/* Header & Filter Category Tab Bar + Search Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Add-on Services & Amenities
                    </h2>
                    <p className="text-xs text-slate-500">Attach dining, transfers, wellness and guest preferences to the booking</p>
                  </div>

                  {/* Clean Search Bar with F5 Keycap Tag */}
                  <div className="relative w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                    <input
                      ref={addonSearchInputRef}
                      type="text"
                      placeholder="Search service... (F5)"
                      value={addonSearchQuery}
                      onChange={(e) => setAddonSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-11 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <kbd className="absolute right-2 top-1.5 text-[10px] font-mono font-bold bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-500 pointer-events-none">
                      F5
                    </kbd>
                  </div>
                </div>

                {/* Category Tabs: [All Services], [Food & Beverage], [Room Services], [Transport], [Other Services] */}
                <div className="flex flex-wrap items-center gap-2">
                  {['All Services', 'Food & Beverage', 'Room Services', 'Transport', 'Other Services'].map((cat) => {
                    const isActive = addonsCategoryTab === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setAddonsCategoryTab(cat);
                          setFocusedServiceCardIndex(0);
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* 3x3 Responsive Service Cards Grid (9 Distinct Services) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 pt-1">
                  {filteredAddons.map((item, idx) => {
                    const Icon = item.icon || Sparkles;
                    const qty = selectedAddonsCart[item.id] || 0;
                    const isSelected = qty > 0;
                    const isFocused = focusedServiceCardIndex === idx;

                    return (
                      <div
                        key={item.id}
                        id={`addon-card-${item.id}`}
                        data-service-card="true"
                        tabIndex={0}
                        ref={(el) => (serviceCardRefs.current[idx] = el)}
                        onClick={(e) => {
                          if (e.detail !== 0) {
                            handleToggleSelect(item.id);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleToggleSelect(item.id);
                          } else if (e.key === '+' || e.key === '=') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleUpdateAddonQty(item.id, 1);
                          } else if (e.key === '-' || e.key === '_') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleUpdateAddonQty(item.id, -1);
                          } else if (e.key === 'Enter') {
                            e.preventDefault();
                            e.stopPropagation();
                            setCurrentStep(5);
                            notify?.('Step 5: Payment & Settlement', 'info');
                          }
                        }}
                        onFocus={() => setFocusedServiceCardIndex(idx)}
                        className={`bg-white border rounded-xl p-3.5 hover:border-blue-400 transition-all flex flex-col justify-between min-h-[160px] cursor-pointer relative group ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/20 shadow-xs ring-1 ring-blue-500/30'
                            : 'border-slate-200/90 shadow-2xs hover:shadow-xs'
                        } ${
                          isFocused
                            ? 'ring-2 ring-blue-600 ring-offset-2 border-blue-600 outline-none'
                            : 'outline-none'
                        }`}
                      >
                        <div>
                          <div className="flex items-start gap-3">
                            {/* Selection Checkbox */}
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleToggleSelect(item.id);
                              }}
                              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer mt-0.5 flex-shrink-0"
                            />

                            {/* 64x64 Thumbnail Image or Blue Vector Badge Container */}
                            {item.badgeType === 'vector' || imgErrors[item.id] ? (
                              <div className="w-16 h-16 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 border border-blue-100 shadow-2xs">
                                <Icon className="w-7 h-7 stroke-[1.8]" />
                              </div>
                            ) : (
                              <img
                                src={item.image}
                                alt={item.name}
                                onError={() => setImgErrors((prev) => ({ ...prev, [item.id]: true }))}
                                className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-slate-200 shadow-2xs"
                              />
                            )}

                            {/* Service Name & Description */}
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-bold text-slate-900 tracking-tight leading-snug group-hover:text-blue-700 transition-colors">
                                {item.name}
                              </h4>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Bottom Row: Rate & Add / Stepper Action */}
                        <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                          <div className="text-xs">
                            <span className="font-extrabold text-sm text-slate-900 font-mono">
                              {item.rate === 0 ? '₹ 0' : `₹ ${item.rate.toLocaleString('en-IN')}`}
                            </span>
                            {item.unit && (
                              <span className="text-slate-500 font-normal ml-1">
                                / {item.unit}
                              </span>
                            )}
                          </div>

                          {isSelected ? (
                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleUpdateAddonQty(item.id, -1)}
                                className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
                              >
                                -
                              </button>
                              <span className="font-mono font-bold text-xs text-blue-700 w-5 text-center">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateAddonQty(item.id, 1)}
                                className="w-6 h-6 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateAddonQty(item.id, 1);
                              }}
                              className="bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-semibold text-xs px-3 py-1.5 rounded-lg border border-blue-200 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>Add</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Special Requests & Stay Preferences (Collapsible Optional Card) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
                  Stay Preferences & Amenity Requests
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  {[
                    { key: 'earlyCheckIn', label: 'Early Check-in (09 AM)' },
                    { key: 'lateCheckOut', label: 'Late Check-out (03 PM)' },
                    { key: 'highFloor', label: 'High Floor Room' },
                    { key: 'quietRoom', label: 'Quiet Room' },
                    { key: 'nearElevator', label: 'Near Elevator' },
                    { key: 'extraTowels', label: 'Extra Towels & Linen' },
                    { key: 'babyCot', label: 'Baby Cot Required' },
                    { key: 'wheelchair', label: 'Wheelchair Assistance' }
                  ].map((pref) => (
                    <label key={pref.key} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={specialPreferences[pref.key]}
                        onChange={(e) => setSpecialPreferences({ ...specialPreferences, [pref.key]: e.target.checked })}
                        className="w-3.5 h-3.5 text-blue-600 rounded"
                      />
                      <span className="text-[11px] font-medium text-slate-800">{pref.label}</span>
                    </label>
                  ))}
                </div>

                <div className="pt-2 text-xs">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Additional Notes for Front Desk</label>
                  <textarea
                    rows={2}
                    value={specialPreferences.notes}
                    onChange={(e) => setSpecialPreferences({ ...specialPreferences, notes: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 text-xs resize-none outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Step 4 Navigation Actions */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  id="step4-previous-btn"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Previous</span>
                  <ShortcutBadge variant="default" size="xs">F3 / Esc</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="step4-continue-btn"
                  data-submit-btn="true"
                  onClick={() => {
                    setCurrentStep(5);
                    notify?.('Step 5: Payment & Settlement', 'info');
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <span>Continue to Payment</span>
                  <ShortcutBadge variant="primary" size="xs">F4 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* -----------------------------------------------------------------
           * STEP 5: PAYMENT SETTLEMENT & GUARANTEE WORKSPACE (EXECUTIVE SAAS)
           * ----------------------------------------------------------------- */}
          {currentStep === 5 && (
            <div id="step-5-container" data-form-container="true" className="space-y-5 animate-in fade-in duration-150">
              {/* Card 1: Bill & Folio Summary Card with Payment Mode Selector Tabs */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        Payment & Guarantee Mode
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        FOLIO ID: #FOL-2026-9042
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Select settlement channel and deposit strategy for Room {selectedRooms[0]?.number || '101'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">Gross Payable:</span>
                    <span className="font-mono font-black text-sm text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                      ₹{grandTotal.toLocaleString('en-IN')}.00
                    </span>
                  </div>
                </div>

                {/* Payment Mode Selector Tabs (Horizontal Card Pills with active blue ring) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1">
                  {[
                    { id: 'upi', label: 'UPI / Dynamic QR', sub: 'Instant Bharat QR', hotkey: 'F2', icon: QrCode },
                    { id: 'card', label: 'Credit / Debit Card', sub: 'EDC Swipe / Reader', hotkey: 'F3', icon: CreditCard },
                    { id: 'cash', label: 'Cash Payment', sub: 'Cash Drawer Calc', hotkey: 'F4', icon: Banknote },
                    { id: 'company', label: 'Bill to Company', sub: 'Corporate Credit', hotkey: null, icon: Building2 },
                    { id: 'room', label: 'Post to Room', sub: 'Master Folio Link', hotkey: null, icon: Layers }
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = paymentTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        id={`payment-tab-${tab.id}`}
                        type="button"
                        onClick={() => setPaymentTab(tab.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[78px] relative outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 ${
                          isActive
                            ? 'bg-blue-50/90 border-2 border-blue-600 text-blue-900 shadow-xs ring-2 ring-blue-500/20'
                            : 'bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <TabIcon className={`w-4 h-4 ${isActive ? 'text-blue-700' : 'text-slate-500'}`} />
                          {tab.hotkey && (
                            <kbd className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded border ${
                              isActive ? 'bg-blue-200 text-blue-900 border-blue-300' : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}>
                              {tab.hotkey}
                            </kbd>
                          )}
                        </div>
                        <div className="mt-2">
                          <div className={`text-xs font-bold leading-tight ${isActive ? 'text-blue-950 font-black' : 'text-slate-800'}`}>
                            {tab.label}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">{tab.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Payment Detail Panels (Based on Active Tab) */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  {/* TAB 1: UPI / DYNAMIC QR */}
                  {paymentTab === 'upi' && (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/90 flex flex-col md:flex-row items-stretch gap-6 animate-in fade-in duration-100">
                      {/* Left: Instant Generated Bharat QR */}
                      <div className="w-full md:w-56 flex flex-col items-center justify-center p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs text-center flex-shrink-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          <span>Dynamic Bharat QR</span>
                        </div>

                        {/* QR Box with animated scan border */}
                        <div className="relative p-2.5 bg-white rounded-lg border-2 border-dashed border-blue-400/80 shadow-inner group">
                          {/* SVG QR Code Pattern with UPI Badge */}
                          <svg className="w-36 h-36 mx-auto text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                            <path d="M5,5 h30 v30 h-30 z M10,10 v20 h20 v-20 z M15,15 h10 v10 h-10 z" />
                            <path d="M65,5 h30 v30 h-30 z M70,10 v20 h20 v-20 z M75,15 h10 v10 h-10 z" />
                            <path d="M5,65 h30 v30 h-30 z M10,70 v20 h20 v-20 z M15,75 h10 v10 h-10 z" />
                            <rect x="42" y="8" width="6" height="6" />
                            <rect x="52" y="12" width="6" height="6" />
                            <rect x="42" y="24" width="6" height="12" />
                            <rect x="52" y="28" width="6" height="6" />
                            <rect x="12" y="42" width="8" height="6" />
                            <rect x="24" y="42" width="6" height="8" />
                            <rect x="36" y="42" width="10" height="6" />
                            <rect x="52" y="42" width="8" height="8" />
                            <rect x="68" y="42" width="8" height="6" />
                            <rect x="82" y="42" width="6" height="8" />
                            <rect x="42" y="54" width="6" height="8" />
                            <rect x="54" y="54" width="8" height="6" />
                            <rect x="42" y="68" width="6" height="12" />
                            <rect x="54" y="68" width="8" height="8" />
                            <rect x="42" y="86" width="12" height="6" />
                            <rect x="68" y="68" width="12" height="6" />
                            <rect x="68" y="82" width="6" height="10" />
                            <rect x="82" y="74" width="10" height="8" />
                          </svg>

                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="bg-white px-2 py-0.5 rounded-full border border-blue-600 shadow-sm text-[9px] font-black text-blue-700 tracking-wider">
                              UPI • PAY
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 text-xs">
                          <div className="font-extrabold text-blue-900 font-mono text-sm">
                            ₹{totalSettlementNow.toLocaleString('en-IN')}.00
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono truncate max-w-[170px]">
                            moliaan.hospitality@icici
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setQrRefreshCount((c) => c + 1);
                            notify('Generated refreshed dynamic UPI QR Token', 'info');
                          }}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Refresh QR</span>
                        </button>
                      </div>

                      {/* Right: UPI Transaction ID / UTR Input & Verification */}
                      <div className="flex-1 space-y-3 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between pb-1 border-b border-slate-200/80">
                            <span className="text-xs font-bold text-slate-800">Direct Gateway Verification</span>
                            {upiVerified ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300">
                                <CheckCircle2 className="w-3 h-3" /> UTR Verified & Linked
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-slate-400">Awaiting UTR Entry</span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                                UPI Transaction ID / UTR (12 Digits)
                              </label>
                              <input
                                type="text"
                                maxLength={16}
                                value={upiUtr}
                                onChange={(e) => setUpiUtr(e.target.value)}
                                placeholder="e.g. 429188291039"
                                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                                Payer VPA / Mobile (Optional)
                              </label>
                              <input
                                type="text"
                                value={upiVpa}
                                onChange={(e) => setUpiVpa(e.target.value)}
                                placeholder="e.g. guest@okhdfcbank"
                                className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                            </div>
                          </div>

                          <div className="p-2.5 rounded-lg bg-blue-50/60 border border-blue-200/70 text-xs text-blue-900 flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div className="text-[11px] leading-relaxed">
                              Guest can scan using <strong>PhonePe, Google Pay, Paytm, CRED or BHIM</strong>. Once completed, verify UTR to auto-generate advance receipt token.
                            </div>
                          </div>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setUpiVerified(true);
                              notify(`UTR #${upiUtr} verified against ICICI Merchant Node!`, 'success');
                            }}
                            className={`w-full font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer ${
                              upiVerified
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{upiVerified ? 'Payment Verified & Captured ✓' : 'Verify Payment (Enter)'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: CREDIT / DEBIT CARD */}
                  {paymentTab === 'card' && (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/90 space-y-3.5 animate-in fade-in duration-100">
                      {/* Top: Terminal Selector */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-slate-200/80">
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-bold text-slate-700 uppercase">EDC Terminal:</label>
                          <MoliaanSelect
                            value={edcTerminal}
                            onChange={(val) => setEdcTerminal(val)}
                            options={[
                              { value: 'term-01', label: 'Terminal 01 – Front Desk Reception (Verifone V240m)' },
                              { value: 'term-02', label: 'Terminal 02 – Lobby Desk (Pax A920 Pro)' },
                              { value: 'term-03', label: 'Terminal 03 – Executive Lounge Wireless' },
                            ]}
                            size="sm"
                            className="w-80"
                          />
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          Online • Bluetooth Paired
                        </span>
                      </div>

                      {/* Card Details Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Card Number (Masked)</label>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4532 •••• •••• 4092"
                            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Card Network</label>
                          <MoliaanSelect
                            value={cardNetwork}
                            onChange={(val) => setCardNetwork(val)}
                            options={[
                              'Visa Signature',
                              'Mastercard World',
                              'RuPay Platinum',
                              'Amex Corporate',
                            ]}
                            size="md"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Cardholder Name</label>
                          <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            placeholder="Name as on card"
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM / YY"
                            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Approval / Auth Code</label>
                          <input
                            type="text"
                            value={cardAuthCode}
                            onChange={(e) => setCardAuthCode(e.target.value)}
                            placeholder="e.g. APPR-88219"
                            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-500 font-mono">Last 4 Digits: {cardLast4}</span>
                        <button
                          type="button"
                          onClick={() => notify(`Amount ₹${totalSettlementNow.toLocaleString('en-IN')} pushed to EDC Terminal 01! Please swipe/insert card.`, 'success')}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Push Amount to EDC Terminal</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: CASH PAYMENT */}
                  {paymentTab === 'cash' && (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/90 space-y-4 animate-in fade-in duration-100">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Cash Tendered Input */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                            Total Cash Received from Guest (Tendered)
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-base font-bold text-slate-400">₹</span>
                            <input
                              type="number"
                              value={cashTendered}
                              onChange={(e) => setCashTendered(e.target.value)}
                              placeholder={totalSettlementNow.toString()}
                              className="w-full pl-8 pr-4 py-2 rounded-xl border border-slate-300 text-lg font-mono font-black text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>

                          {/* Quick Denomination Pills */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Quick Add:</span>
                            {[
                              { label: '+₹500', add: 500 },
                              { label: '+₹200', add: 200 },
                              { label: '+₹100', add: 100 }
                            ].map((pill) => (
                              <button
                                key={pill.label}
                                type="button"
                                onClick={() => {
                                  const current = Number(cashTendered) || totalSettlementNow;
                                  setCashTendered((current + pill.add).toString());
                                }}
                                className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs"
                              >
                                {pill.label}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setCashTendered(totalSettlementNow.toString())}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                            >
                              Exact Amount
                            </button>
                          </div>
                        </div>

                        {/* Calculated Change / Shortfall Box */}
                        <div className="flex flex-col justify-center">
                          {cashChangeToReturn > 0 ? (
                            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                                Change to Return to Guest:
                              </span>
                              <div className="text-2xl font-black font-mono text-emerald-700">
                                ₹{cashChangeToReturn.toLocaleString('en-IN')}.00
                              </div>
                              <span className="text-[10px] text-emerald-600 block">
                                Please dispense exact currency notes from cash drawer.
                              </span>
                            </div>
                          ) : cashShortfall > 0 ? (
                            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                                Pending Cash Shortfall:
                              </span>
                              <div className="text-2xl font-black font-mono text-amber-700">
                                ₹{cashShortfall.toLocaleString('en-IN')}.00
                              </div>
                              <span className="text-[10px] text-amber-600 block">
                                Amount tendered is less than payable advance.
                              </span>
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 space-y-1">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 block">
                                Exact Cash Match:
                              </span>
                              <div className="text-xl font-black font-mono text-blue-700">
                                ₹{totalSettlementNow.toLocaleString('en-IN')}.00
                              </div>
                              <span className="text-[10px] text-blue-600 block">
                                Zero balance return required. Safe to proceed.
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
                        <span>Cashier Register: <strong>Desk Drawer 01</strong></span>
                        <span>Duty Cashier: <strong>Sonu Pal (Logged in)</strong></span>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: BILL TO COMPANY */}
                  {paymentTab === 'company' && (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/90 space-y-3 animate-in fade-in duration-100">
                      <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            {primaryGuest.company || 'Moliaan Techno Services Pvt. Ltd.'}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">GSTIN: 23AAMCM1234K1Z6 • PAN: AAMCM1234K</div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-emerald-700 uppercase block">Available Credit</span>
                          <span className="text-sm font-mono font-black text-emerald-700">₹67,500.00</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Corporate Account ID</label>
                          <input
                            type="text"
                            defaultValue="CORP-01"
                            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 bg-slate-50"
                            readOnly
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">PO / Voucher Reference</label>
                          <input
                            type="text"
                            value={corpPoNumber}
                            onChange={(e) => setCorpPoNumber(e.target.value)}
                            placeholder="e.g. PO-2026-MOL-089"
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Approved By (Travel Desk)</label>
                          <input
                            type="text"
                            value={corpApprover}
                            onChange={(e) => setCorpApprover(e.target.value)}
                            placeholder="e.g. Priya Sharma"
                            className="w-full p-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        Invoice will be issued under Corporate Ledger with Net 30 Days credit period and uploaded to the GST e-Invoice portal on checkout.
                      </p>
                    </div>
                  )}

                  {/* TAB 5: POST TO ROOM */}
                  {paymentTab === 'room' && (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/90 space-y-3 animate-in fade-in duration-100">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Target Master Room / Host Folio</label>
                          <MoliaanSelect
                            value={postRoomTarget}
                            onChange={(val) => setPostRoomTarget(val)}
                            options={[
                              { value: '104', label: 'Room 104 – Vikramaditya Roy (Folio #FOL-2026-8812)' },
                              { value: '201', label: 'Room 201 – Sunil Mehta (Group Host)' },
                              { value: '301', label: 'Room 301 – Executive Suite Corporate Host' },
                            ]}
                            size="md"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Master Authorization PIN</label>
                          <input
                            type="password"
                            maxLength={4}
                            value={masterFolioPin}
                            onChange={(e) => setMasterFolioPin(e.target.value)}
                            placeholder="•••• (4-digit Master PIN)"
                            className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
                        <span>Master Folio Status: <strong>Pre-Approved for Incidental Charges up to ₹25,000</strong></span>
                        <span className="font-bold text-emerald-700">Verified ✓</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Card 2: Advance & Billing Guarantee Strategy */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Advance & Billing Guarantee Strategy
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">Policy: Moliaan Standard Stay Terms</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {/* Option 1: Full Payment (100%) */}
                  <label
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      guaranteeStrategy === 'full'
                        ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 shadow-2xs font-bold'
                        : 'bg-white border-slate-200/90 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Full Payment (100%)</span>
                      <input
                        type="radio"
                        name="guaranteeStrategy"
                        checked={guaranteeStrategy === 'full'}
                        onChange={() => setGuaranteeStrategy('full')}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                    <div className="mt-2">
                      <div className="font-mono text-sm font-extrabold text-blue-900">
                        ₹{grandTotal.toLocaleString('en-IN')}.00
                      </div>
                      <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                        Clear full booking advance. Zero room charge balance at checkout.
                      </p>
                    </div>
                  </label>

                  {/* Option 2: Partial Advance (Custom Amount) */}
                  <label
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      guaranteeStrategy === 'partial'
                        ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 shadow-2xs font-bold'
                        : 'bg-white border-slate-200/90 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Partial Advance (Custom Deposit)</span>
                      <input
                        type="radio"
                        name="guaranteeStrategy"
                        checked={guaranteeStrategy === 'partial'}
                        onChange={() => setGuaranteeStrategy('partial')}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-400">₹</span>
                        <input
                          id="payment-advance-amount"
                          type="number"
                          value={customAdvanceAmount}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGuaranteeStrategy('partial');
                          }}
                          onChange={(e) => {
                            setCustomAdvanceAmount(e.target.value);
                            setGuaranteeStrategy('partial');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const nextBtn = document.getElementById('step5-continue-btn');
                              if (nextBtn) nextBtn.focus();
                            }
                          }}
                          placeholder={Math.round(grandTotal / 2).toString()}
                          className="w-32 py-1 px-2 rounded-lg border border-slate-300 font-mono text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                        Prefilled with 50%. Remaining balance assigned to post-stay folio.
                      </p>
                    </div>
                  </label>

                  {/* Option 3: Credit Card Pre-Authorization / Hold */}
                  <label
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      guaranteeStrategy === 'preauth'
                        ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 shadow-2xs font-bold'
                        : 'bg-white border-slate-200/90 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Credit Card Pre-Authorization</span>
                      <input
                        type="radio"
                        name="guaranteeStrategy"
                        checked={guaranteeStrategy === 'preauth'}
                        onChange={() => setGuaranteeStrategy('preauth')}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                    <div className="mt-2">
                      <div className="font-mono text-sm font-extrabold text-blue-900">
                        ₹{grandTotal.toLocaleString('en-IN')}.00 (Hold)
                      </div>
                      <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                        Block guarantee amount without immediate settlement until checkout.
                      </p>
                    </div>
                  </label>

                  {/* Option 4: Pay at Check-in (Zero Advance Guarantee) */}
                  <label
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                      guaranteeStrategy === 'checkin'
                        ? 'bg-blue-50/80 border-2 border-blue-600 text-blue-900 shadow-2xs font-bold'
                        : 'bg-white border-slate-200/90 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Pay at Check-in (Zero Advance)</span>
                      <input
                        type="radio"
                        name="guaranteeStrategy"
                        checked={guaranteeStrategy === 'checkin'}
                        onChange={() => setGuaranteeStrategy('checkin')}
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                    </div>
                    <div className="mt-2">
                      <div className="font-mono text-sm font-extrabold text-slate-700">₹ 0.00 Advance</div>
                      <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                        Requires Corporate Guarantee Letter or Duty Manager Override PIN.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Card 3: Split Payment / Multi-Tender Support */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="split-tender-toggle"
                      checked={enableSplitTender}
                      onChange={(e) => setEnableSplitTender(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                    />
                    <label htmlFor="split-tender-toggle" className="text-xs font-bold text-slate-900 cursor-pointer">
                      Split Settlement / Multi-Tender Mode
                    </label>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Multiple Payment Instruments</span>
                </div>

                {enableSplitTender && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100 animate-in fade-in duration-100">
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Distribute total advance across multiple tenders (e.g. UPI + Cash):
                    </p>
                    <div className="space-y-2">
                      {splitTenders.map((tender, index) => (
                        <div key={tender.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                          <span className="font-bold text-slate-700">Tender {index + 1}:</span>
                          <MoliaanSelect
                            value={tender.mode}
                            onChange={(val) => {
                              const updated = [...splitTenders];
                              updated[index].mode = val;
                              setSplitTenders(updated);
                            }}
                            options={[
                              { value: 'UPI', label: 'UPI / Dynamic QR' },
                              { value: 'Card', label: 'Credit / Debit Card' },
                              { value: 'Cash', label: 'Cash Currency' },
                            ]}
                            size="sm"
                            className="w-44"
                          />
                          <div className="flex items-center gap-1 font-mono">
                            <span>₹</span>
                            <input
                              type="number"
                              value={tender.amount}
                              onChange={(e) => {
                                const updated = [...splitTenders];
                                updated[index].amount = Number(e.target.value);
                                setSplitTenders(updated);
                              }}
                              className="w-24 p-1 rounded-md border border-slate-300 font-bold text-slate-900"
                            />
                          </div>
                          {splitTenders.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setSplitTenders(splitTenders.filter((t) => t.id !== tender.id))}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSplitTenders([...splitTenders, { id: Date.now(), mode: 'Cash', amount: 0 }])}
                      className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Split Tender</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Step 5 Navigation Action Bar */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  id="step5-previous-btn"
                  onClick={() => setCurrentStep(4)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Previous: Add-ons</span>
                  <ShortcutBadge variant="default" size="xs">F3 / Esc</ShortcutBadge>
                </button>

                <button
                  type="button"
                  id="step5-continue-btn"
                  data-submit-btn="true"
                  onClick={() => {
                    setCurrentStep(6);
                    notify?.('Step 6: Review Folio & Confirm Booking', 'info');
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer active:scale-95 outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  <span>Review Booking Bill</span>
                  <ShortcutBadge variant="primary" size="xs">F7 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===================================================================
         * RIGHT COLUMN (~32% width on Step 5 / ~28% on other steps - Sticky Summary Panel)
         * =================================================================== */}
        <aside className={`w-full ${currentStep === 5 ? 'lg:w-[32%]' : 'lg:w-[28%]'} lg:sticky lg:top-4 flex-shrink-0 space-y-4`}>
          {currentStep === 5 ? (
            <>
              {/* Executive Folio Statement Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Grand Folio Breakdown
                      </h3>
                      <span className="text-[10px] text-slate-500 font-mono">FOLIO: #FOL-2026-9042</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {selectedRooms[0]?.type || 'Deluxe'} - {selectedRooms[0]?.number || '101'}
                  </span>
                </div>

                {/* Stay Metadata summary */}
                <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Stay Period</span>
                    <span className="font-bold text-slate-800">{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Occupancy</span>
                    <span className="font-bold text-slate-800">{adults} Adults, {childrenCount} Kids</span>
                  </div>
                </div>

                {/* Line Items Breakdown */}
                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Room Charges ({nights} {nights === 1 ? 'night' : 'nights'}):</span>
                    <span className="font-mono font-bold text-slate-900">₹ {roomCharges.toLocaleString('en-IN')}</span>
                  </div>
                  {addonsSubtotal > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Add-ons & Services ({Object.keys(selectedAddonsCart).length} items):</span>
                      <span className="font-mono font-bold text-slate-900">₹ {addonsSubtotal.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {addonsServiceCharge > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Add-ons Service Charge (10%):</span>
                      <span className="font-mono font-medium text-slate-700">₹ {addonsServiceCharge.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-600">
                    <span>CGST (6%):</span>
                    <span className="font-mono font-medium text-slate-700">₹ {cgstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>SGST (6%):</span>
                    <span className="font-mono font-medium text-slate-700">₹ {sgstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span>Luxury Tax / Cess:</span>
                    <span className="font-mono">₹ 0.00</span>
                  </div>

                  {/* Subtotal (Gross Folio) */}
                  <div className="pt-2.5 border-t border-slate-200 flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-slate-700 block">Subtotal (Gross Folio)</span>
                      <span className="text-[10px] text-slate-400">(All taxes included)</span>
                    </div>
                    <div className="text-[18px] font-black text-slate-900 font-mono">
                      ₹ {grandTotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Refundable Security Deposit Checkbox */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/80 space-y-1.5 transition-all">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={collectSecurityDeposit}
                      onChange={(e) => setCollectSecurityDeposit(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          Collect Security Deposit
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-900">
                          ₹ 2,000
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                        Held against incidental room charges; refunded upon inspection at check-out.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Settlement Tracking Dynamic Block */}
                <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700">Advance Paid Now:</span>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-mono">
                        {paymentTab}
                      </span>
                    </div>
                    <span className="font-mono font-black text-blue-700 text-sm">
                      ₹ {totalSettlementNow.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {collectSecurityDeposit && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-blue-100/70 pt-1.5">
                      <span>Includes Refundable Deposit:</span>
                      <span className="font-mono font-medium text-slate-700">₹ 2,000</span>
                    </div>
                  )}

                  {/* Balance Due at Check-out */}
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold block">Balance Due at Check-out</span>
                      <span className="text-[10px] text-rose-600">Settled prior to key drop</span>
                    </div>
                    <div className="font-mono font-black text-base text-rose-700">
                      ₹ {balanceDueAtCheckout.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Invoice & Billing Configuration Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-600" />
                    Tax Invoice & Receipt
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    GST Ready
                  </span>
                </div>

                {/* Tax Invoice Target Radio Pills */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Tax Invoice Billed To
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTaxInvoiceTarget('company')}
                      className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        taxInvoiceTarget === 'company'
                          ? 'bg-blue-50 border-blue-400 text-blue-700 ring-1 ring-blue-400 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Company GSTIN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaxInvoiceTarget('individual')}
                      className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        taxInvoiceTarget === 'individual'
                          ? 'bg-blue-50 border-blue-400 text-blue-700 ring-1 ring-blue-400 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Individual B2C</span>
                    </button>
                  </div>
                </div>

                {taxInvoiceTarget === 'company' && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{primaryGuest.company || 'Acme Technologies Corp'}</span>
                      <span className="font-mono text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">ACTIVE</span>
                    </div>
                    <div className="font-mono text-slate-500 text-[10px]">GSTIN: 27AABCA1234F1Z8</div>
                  </div>
                )}

                {/* Receipt & Notifications Toggle */}
                <div className="pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sendReceiptNotifications}
                      onChange={(e) => setSendReceiptNotifications(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-xs text-slate-700 font-medium">
                      Send instant e-Receipt via WhatsApp & Email
                    </span>
                  </label>
                </div>
              </div>

              {/* Action Buttons: Review & Complete / Print Pro-forma */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(6);
                    notify('Step 6: Review Folio & Confirm Booking', 'info');
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all text-sm cursor-pointer group"
                >
                  <span>Review Booking Bill</span>
                  <ShortcutBadge variant="outline" size="xs" className="bg-white/20 text-white border-white/30">F7 / Enter</ShortcutBadge>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    notify('Printing Pro-forma Advance Receipt...', 'info');
                  }}
                  className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all text-xs cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Pro-forma / Advance Receipt</span>
                  <ShortcutBadge variant="default" size="xs">Ctrl + P</ShortcutBadge>
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Top: Booking Summary Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    Booking Summary
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                    REF: NEW-RES
                  </span>
                </div>

                {/* Room & Stay Dates */}
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-blue-900">
                      {selectedRooms.length > 0 ? (
                        selectedRooms.map((r) => `Room ${r.number} – ${r.type}`).join(', ')
                      ) : (
                        <span className="text-slate-400 font-normal italic">No room selected yet</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">{nights} Nights • {adults} Adults, {childrenCount} Kids</div>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 text-[11px]">
                    <span>Check-in:</span>
                    <span className="font-bold text-slate-900">{checkInDate}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 text-[11px]">
                    <span>Check-out:</span>
                    <span className="font-bold text-slate-900">{checkOutDate}</span>
                  </div>
                </div>

                {/* Financial Breakdown */}
                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Room Charges:</span>
                    <span className="font-mono font-bold text-slate-900">₹{roomCharges.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Room Taxes (GST 12%):</span>
                    <span className="font-mono font-medium text-slate-700">₹{roomTaxes.toLocaleString('en-IN')}</span>
                  </div>
                  {totalAddonsAmount > 0 && (
                    <>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Add-on Services:</span>
                        <span className="font-mono font-medium text-slate-700">₹{addonsSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Add-ons GST (12%):</span>
                        <span className="font-mono font-medium text-slate-700">₹{addonsTaxes.toLocaleString('en-IN')}</span>
                      </div>
                    </>
                  )}

                  {/* Total Amount */}
                  <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Amount</span>
                      <span className="text-[10px] text-slate-400">(Inclusive of taxes)</span>
                    </div>
                    <div className="text-[22px] font-black text-blue-600 font-mono">
                      ₹{grandTotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Free Cancellation Alert */}
                <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-3 text-xs flex items-start gap-2.5">
                  <CalendarCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Free Cancellation</strong>
                    <span className="text-[11px] leading-snug">Cancel up to 24 hours before check-in.</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Bottom Card: Guest History & Search (Visible on Step 3) */}
          {currentStep === 3 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Guest History
                </h3>
                <span className="text-[10px] font-mono text-slate-400">CRM Lookup</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Check if guest has stayed with Moliaan before to import profile, preferences, and tax details.
              </p>
              <button
                type="button"
                onClick={() => setShowSearchGuestModal(true)}
                className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Guest – Previous Stays</span>
                <ShortcutBadge variant="primary" size="xs">F5</ShortcutBadge>
              </button>
            </div>
          )}

          {/* Step 4: Dedicated Right Sticky Panel (Selected Add-ons & Bill Calculation) */}
          {currentStep === 4 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  Selected Add-ons ({Object.keys(selectedAddonsCart).length})
                </h3>
                <span className="text-[10px] font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Cart Active
                </span>
              </div>

              {/* Empty state or Selected Add-ons List */}
              {Object.keys(selectedAddonsCart).length === 0 ? (
                <div className="py-7 px-4 text-center space-y-2.5 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                  <div className="w-12 h-12 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-2xs">
                    <svg className="w-6 h-6 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 4v2" />
                      <path d="M4 18h16" />
                      <path d="M20 18a8 8 0 1 0-16 0" />
                      <line x1="2" y1="20" x2="22" y2="20" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 text-xs">No other services selected</div>
                    <p className="text-[11px] text-slate-500 mt-0.5 max-w-[210px] mx-auto leading-normal">
                      Select services from the list to add to this booking.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {Object.entries(selectedAddonsCart).map(([id, qty]) => {
                    const item = ADDONS_CATALOG.find((a) => a.id === id);
                    if (!item) return null;
                    const lineTotal = item.rate * qty;
                    return (
                      <div
                        key={id}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs transition-all hover:bg-slate-100/70"
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="font-bold text-slate-900 truncate">{item.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {item.rate === 0 ? 'Free' : `₹${item.rate.toLocaleString('en-IN')}`} {qty > 1 ? `× ${qty}` : ''}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 text-xs">
                            {lineTotal === 0 ? '₹ 0' : `₹ ${lineTotal.toLocaleString('en-IN')}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAddon(id)}
                            className="w-6 h-6 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Special Requests (Optional) with 0/300 Counter */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Special Requests (Optional)
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {otherServicesSpecialRequest.length}/300
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Any special request for other services..."
                  value={otherServicesSpecialRequest}
                  onChange={(e) => setOtherServicesSpecialRequest(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all"
                />
              </div>

              {/* Estimated Add-ons Charges */}
              <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
                <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider mb-2">
                  Estimated Add-ons Charges
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Services Charge (10%):</span>
                  <span className="font-mono font-medium text-slate-800">
                    ₹ {addonsServiceCharge.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Taxes (GST 12%):</span>
                  <span className="font-mono font-medium text-slate-800">
                    ₹ {addonsTaxes.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-slate-200 flex items-baseline justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-slate-700 block">
                      Total Add-ons Amount
                    </span>
                    <span className="text-[10px] text-slate-400">(Inclusive of taxes)</span>
                  </div>
                  <div className="text-[20px] font-black text-slate-900 font-mono">
                    ₹ {totalAddonsAmount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
      )}

      {/* =====================================================================
       * MODAL A: "SEARCH GUEST – PREVIOUS STAYS" (image_603c1b.jpg)
       * ===================================================================== */}
      {showSearchGuestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div data-form-container="true" onKeyDown={handleFormKeyDown} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Search Guest – Previous Stays</h3>
                  <p className="text-[11px] text-slate-500">Search existing guest and view stay history</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSearchGuestModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Criteria Tabs */}
            <div className="px-5 pt-3 pb-2 border-b border-slate-100 flex items-center gap-2 flex-shrink-0 overflow-x-auto no-scrollbar">
              {[
                { key: 'name', label: 'Search by Name' },
                { key: 'mobile', label: 'Mobile Number' },
                { key: 'email', label: 'Email ID' },
                { key: 'id', label: 'ID Proof' },
                { key: 'company', label: 'Company' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSearchGuestTab(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    searchGuestTab === tab.key ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Bar Strip */}
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white flex-shrink-0">
              <div className="flex items-center gap-2 flex-1 min-w-[280px]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchGuestQuery}
                    onChange={(e) => setSearchGuestQuery(e.target.value)}
                    placeholder="Search guest name, phone, email..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 outline-none focus:border-blue-500"
                    autoFocus
                  />
                  {searchGuestQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchGuestQuery('')}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  data-submit-btn="true"
                  onClick={() => notify(`Searching for "${searchGuestQuery}"...`, 'info')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                  <ShortcutBadge variant="primary" size="xs">F5</ShortcutBadge>
                </button>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showActiveGuestsOnly}
                    onChange={(e) => setShowActiveGuestsOnly(e.target.checked)}
                    className="w-3.5 h-3.5 text-blue-600 rounded"
                  />
                  <span>Show active guests only</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setShowSearchGuestModal(false);
                    setShowAddGuestModal(true);
                  }}
                  className="border border-blue-600 text-blue-600 hover:bg-blue-50 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New Guest</span>
                  <ShortcutBadge variant="outline" size="xs">F3</ShortcutBadge>
                </button>
              </div>
            </div>

            {/* Modal Body: 2-Column Split View */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* Left Pane (Search Results - approx 35%) */}
              <div className="md:col-span-4 p-4 overflow-y-auto space-y-2.5 max-h-[50vh] md:max-h-none">
                <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider pb-1">
                  Matching Profiles ({MOCK_GUEST_DATABASE.length})
                </div>

                {MOCK_GUEST_DATABASE.map((guest) => {
                  const isSelected = selectedSearchGuest?.id === guest.id;
                  return (
                    <div
                      key={guest.id}
                      onClick={() => setSelectedSearchGuest(guest)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/50 shadow-2xs ring-1 ring-blue-500'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {guest.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{guest.title} {guest.firstName} {guest.lastName}</span>
                          {guest.vipStatus && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">VIP</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">{guest.mobile}</div>
                        <div className="text-[10px] text-slate-400 truncate">{guest.email}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Pane (Guest Profile & History - approx 65%) */}
              <div className="md:col-span-8 p-5 overflow-y-auto space-y-4 max-h-[50vh] md:max-h-none">
                {selectedSearchGuest && (
                  <>
                    {/* Guest Profile Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                          {selectedSearchGuest.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              {selectedSearchGuest.title} {selectedSearchGuest.firstName} {selectedSearchGuest.lastName}
                            </h4>
                            {selectedSearchGuest.vipStatus && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                VIP Guest
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">
                            {selectedSearchGuest.mobile} • {selectedSearchGuest.email}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {selectedSearchGuest.gender} • DOB: {selectedSearchGuest.dob} • {selectedSearchGuest.address}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => notify('Guest editor initialized (F4)', 'info')}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs"
                      >
                        Edit Guest (F4)
                      </button>
                    </div>

                    {/* Previous Stays Table (5 rows) */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                        <span>Previous Stays ({selectedSearchGuest.previousStays.length} Stays)</span>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold">100% On-time Settlement</span>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="py-2 px-2 text-center w-8">#</th>
                              <th className="py-2 px-2.5">Booking No.</th>
                              <th className="py-2 px-2.5">Check-in</th>
                              <th className="py-2 px-2.5">Check-out</th>
                              <th className="py-2 px-2 text-center">Nights</th>
                              <th className="py-2 px-2.5">Room Type</th>
                              <th className="py-2 px-2 text-center">Room</th>
                              <th className="py-2 px-2.5 text-right">Total Amount</th>
                              <th className="py-2 px-2 text-center">Status</th>
                              <th className="py-2 px-2 text-center">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedSearchGuest.previousStays.map((stay, idx) => (
                              <tr key={stay.id} className="hover:bg-slate-50/70">
                                <td className="py-2 px-2 text-center font-mono text-slate-400">{idx + 1}</td>
                                <td className="py-2 px-2.5 font-mono font-bold text-blue-700">{stay.bookingNo}</td>
                                <td className="py-2 px-2.5">{stay.checkIn}</td>
                                <td className="py-2 px-2.5">{stay.checkOut}</td>
                                <td className="py-2 px-2 text-center font-mono">{stay.nights}N</td>
                                <td className="py-2 px-2.5">{stay.roomType}</td>
                                <td className="py-2 px-2 text-center font-mono font-bold text-slate-800">{stay.roomNo}</td>
                                <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">₹{stay.amount.toLocaleString('en-IN')}</td>
                                <td className="py-2 px-2 text-center">
                                  <span className="px-2 py-0.2 rounded-full text-[9px] font-bold uppercase bg-slate-100 text-slate-700">
                                    {stay.status}
                                  </span>
                                </td>
                                <td className="py-2 px-2 text-center">
                                  <button type="button" className="text-blue-600 hover:underline font-bold text-[11px]">View</button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Preferences & Notes Footer */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div><strong className="text-slate-700 font-semibold">Room Preference:</strong> <span className="text-slate-600">{selectedSearchGuest.roomPreference}</span></div>
                      <div><strong className="text-slate-700 font-semibold">Bed Type:</strong> <span className="text-slate-600">{selectedSearchGuest.bedPreference}</span></div>
                      <div><strong className="text-slate-700 font-semibold">CRM Notes:</strong> <span className="text-slate-600">{selectedSearchGuest.specialNotes}</span></div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowSearchGuestModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel (Esc)
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectedSearchGuest) handleSelectSearchedGuest(selectedSearchGuest);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-2"
              >
                <span>Select Guest & Auto-fill</span>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-700 text-white">Enter ↵</kbd>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL B: "ADD GUEST" (image_603c22.jpg)
       * ===================================================================== */}
      {showAddGuestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Add Guest</h3>
                  <p className="text-[11px] text-slate-500">Enter companion or additional guest details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGuestModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSaveNewGuest} data-form-container="true" onKeyDown={handleFormKeyDown} className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              {/* Row 1: Title, First Name, Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Title</label>
                  <MoliaanSelect
                    value={newGuestForm.title}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, title: val })}
                    options={['Mr.', 'Ms.', 'Mrs.', 'Master']}
                    size="md"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="First Name"
                    value={newGuestForm.firstName}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, firstName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                    autoFocus
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={newGuestForm.lastName}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, lastName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
              </div>

              {/* Row 2: Mobile Number, Email ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={newGuestForm.mobile}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, mobile: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Email ID</label>
                  <input
                    type="email"
                    placeholder="companion@email.com"
                    value={newGuestForm.email}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Row 3: ID Proof Type, Number, Upload Button */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">ID Proof Type</label>
                  <MoliaanSelect
                    value={newGuestForm.idProofType}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, idProofType: val })}
                    options={['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License']}
                    size="md"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">ID Proof Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 4821 9920 1143"
                    value={newGuestForm.idProofNumber}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, idProofNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div className="sm:col-span-4">
                  <button
                    type="button"
                    onClick={() => notify('Document uploader triggered', 'info')}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5 text-blue-600" />
                    <span>Upload Document</span>
                  </button>
                </div>
              </div>

              {/* Row 4: Nationality, DOB, Gender, Relationship */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Nationality</label>
                  <MoliaanSelect
                    value={newGuestForm.nationality}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, nationality: val })}
                    options={['Indian', 'American', 'British', 'Other']}
                    size="md"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={newGuestForm.dob}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, dob: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Gender</label>
                  <MoliaanSelect
                    value={newGuestForm.gender}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, gender: val })}
                    options={['Male', 'Female', 'Other']}
                    size="md"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Relationship</label>
                  <MoliaanSelect
                    value={newGuestForm.relationship}
                    onChange={(val) => setNewGuestForm({ ...newGuestForm, relationship: val })}
                    options={['Friend', 'Spouse', 'Child', 'Colleague', 'Other']}
                    size="md"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={newGuestForm.sameAddress}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, sameAddress: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Same address as primary guest ({primaryGuest.address})</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={newGuestForm.addAnother}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, addAnother: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-blue-900">Add another guest after save</span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddGuestModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel (Esc)
                </button>

                <button
                  type="submit"
                  data-submit-btn="true"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm flex items-center gap-2"
                >
                  <span>Save Guest</span>
                  <ShortcutBadge variant="primary" size="xs">F2 / ↵</ShortcutBadge>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewReservationModule;
