import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import { handleFormKeyDown, scrollElementIntoSafeView } from '../../../Utils/formNavigation';
import {
  ArrowDown,
  ArrowUp,
  BedDouble,
  AlertCircle,
  Wallet,
  Plus,
  LogIn,
  LogOut,
  CheckCircle2,
  Key,
  Printer,
  Search,
  Filter,
  ShieldCheck,
  Crown,
  Building2,
  Phone,
  Mail,
  Clock,
  Calendar,
  CalendarRange,
  UserCheck,
  UtensilsCrossed,
  Sparkles,
  X,
  ChevronRight,
  ChevronDown,
  User,
  ArrowRightLeft,
  DollarSign,
  Receipt,
  CreditCard,
  FileText,
  UserPlus,
  CalendarPlus,
  LayoutGrid
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * STATIC INITIAL DATA FOR FRONT DESK OPERATIONS
 * ========================================================================= */
const INITIAL_ARRIVALS = [
  {
    id: 'BK-1082',
    guestName: 'Rahul Mehra',
    phone: '+91 98201 11223',
    email: 'rahul.mehra@gmail.com',
    roomAssigned: '102',
    roomType: 'Deluxe AC',
    floor: 'Ground Floor',
    housekeepingStatus: 'Ready / Clean',
    dates: '18 Sep - 21 Sep',
    nights: 3,
    pax: '2 Adults',
    tariffTotal: 7500,
    advancePaid: 7500,
    balanceDue: 0,
    status: 'Ready',
    actionType: 'INSTANT_CHECKIN',
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1085',
    guestName: 'Ananya Roy',
    phone: '+91 98110 44552',
    email: 'ananya.roy@outlook.com',
    roomAssigned: '204',
    roomType: 'Executive Suite',
    floor: 'First Floor',
    housekeepingStatus: 'Inspected',
    dates: '18 Sep - 20 Sep',
    nights: 2,
    pax: '1 Adult',
    tariffTotal: 10000,
    advancePaid: 5000,
    balanceDue: 5000,
    status: 'Ready',
    actionType: 'CHECKIN_COLLECT',
    vip: true,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1090',
    guestName: 'Sunil Patil',
    phone: '+91 94220 33118',
    email: 'sunil.patil@rediffmail.com',
    roomAssigned: 'Unassigned',
    roomType: 'Standard Twin',
    floor: 'Pending Floor Allocation',
    housekeepingStatus: 'Needs Room',
    dates: '18 Sep - 22 Sep',
    nights: 4,
    pax: '2 Adults',
    tariffTotal: 8800,
    advancePaid: 0,
    balanceDue: 8800,
    status: 'Needs Room',
    actionType: 'ASSIGN_CHECKIN',
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1094',
    guestName: 'TCS Tech (Corporate)',
    contactPerson: 'Amitabh Sen',
    phone: '+91 91672 90123',
    email: 'travel.desk@tcs.com',
    roomAssigned: '301, 302',
    roomType: '2 Deluxe',
    floor: 'Second Floor',
    housekeepingStatus: 'Ready / Clean',
    dates: '18 Sep - 19 Sep',
    nights: 1,
    pax: '3 Adults',
    tariffTotal: 6000,
    advancePaid: 'Direct Bill',
    balanceDue: 'Company Account',
    status: 'Ready',
    actionType: 'EXPRESS_CHECKIN',
    vip: false,
    corporate: true,
    company: 'Tata Consultancy Services (TCS)',
    gstin: '27AABCT2341M1Z8',
    idProof: 'Corporate PO Verified'
  },
  {
    id: 'BK-1098',
    guestName: 'Dr. Ritu Kapoor',
    phone: '+91 98301 22998',
    email: 'ritu.kapoor@aiims.edu',
    roomAssigned: '108',
    roomType: 'Executive Suite',
    floor: 'Ground Floor',
    housekeepingStatus: 'Ready / Clean',
    dates: '18 Sep - 21 Sep',
    nights: 3,
    pax: '2 Adults',
    tariffTotal: 16500,
    advancePaid: 16500,
    balanceDue: 0,
    status: 'Ready',
    actionType: 'INSTANT_CHECKIN',
    vip: true,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1101',
    guestName: 'L&T Infrastructure',
    contactPerson: 'Vikas Deshmukh',
    phone: '+91 99201 44882',
    email: 'vikas.deshmukh@larsentoubro.com',
    roomAssigned: '206',
    roomType: 'Deluxe King',
    floor: 'First Floor',
    housekeepingStatus: 'Ready / Clean',
    dates: '18 Sep - 22 Sep',
    nights: 4,
    pax: '1 Adult',
    tariffTotal: 14000,
    advancePaid: 'Direct Bill',
    balanceDue: 'Company Account',
    status: 'Ready',
    actionType: 'EXPRESS_CHECKIN',
    vip: false,
    corporate: true,
    company: 'Larsen & Toubro Ltd',
    gstin: '27AAACL0123F1Z1',
    idProof: 'Corporate ID Verified'
  },
  {
    id: 'BK-1105',
    guestName: 'Arjun & Sneha Mehra',
    phone: '+91 98711 33221',
    email: 'arjun.mehra@gmail.com',
    roomAssigned: '304',
    roomType: 'Deluxe King',
    floor: 'Second Floor',
    housekeepingStatus: 'Ready / Clean',
    dates: '18 Sep - 20 Sep',
    nights: 2,
    pax: '2 Adults, 1 Child',
    tariffTotal: 7600,
    advancePaid: 3800,
    balanceDue: 3800,
    status: 'Ready',
    actionType: 'CHECKIN_COLLECT',
    vip: false,
    corporate: false,
    idProof: 'Passport Verified'
  },
  {
    id: 'BK-1108',
    guestName: 'Priya Nambiar',
    phone: '+91 98450 11984',
    email: 'priya.nambiar@yahoo.co.in',
    roomAssigned: 'Unassigned',
    roomType: 'Deluxe Twin',
    floor: 'Pending Floor Allocation',
    housekeepingStatus: 'Needs Room',
    dates: '18 Sep - 20 Sep',
    nights: 2,
    pax: '1 Adult',
    tariffTotal: 5800,
    advancePaid: 0,
    balanceDue: 5800,
    status: 'Needs Room',
    actionType: 'ASSIGN_CHECKIN',
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1112',
    guestName: 'Harshvardhan Goenka',
    phone: '+91 98200 11990',
    email: 'hv.goenka@rpg.in',
    roomAssigned: '403',
    roomType: 'Executive Suite',
    floor: 'Third Floor',
    housekeepingStatus: 'Inspected',
    dates: '18 Sep - 23 Sep',
    nights: 5,
    pax: '2 Adults',
    tariffTotal: 31000,
    advancePaid: 31000,
    balanceDue: 0,
    status: 'Ready',
    actionType: 'INSTANT_CHECKIN',
    vip: true,
    corporate: false,
    idProof: 'Passport Verified'
  },
  {
    id: 'BK-1115',
    guestName: 'Infosys Consulting',
    contactPerson: 'Deepak Rao',
    phone: '+91 98199 55443',
    email: 'deepak_rao@infosys.com',
    roomAssigned: '210',
    roomType: 'Deluxe King',
    floor: 'First Floor',
    housekeepingStatus: 'Ready / Clean',
    dates: '18 Sep - 21 Sep',
    nights: 3,
    pax: '1 Adult',
    tariffTotal: 10500,
    advancePaid: 'Direct Bill',
    balanceDue: 'Company Account',
    status: 'Ready',
    actionType: 'EXPRESS_CHECKIN',
    vip: false,
    corporate: true,
    company: 'Infosys Limited',
    gstin: '29AAACI4321E1Z4',
    idProof: 'Corporate PO Verified'
  },
  {
    id: 'BK-1118',
    guestName: 'Siddharth Malhotra',
    phone: '+91 98221 66778',
    email: 'siddharth.m@gmail.com',
    roomAssigned: 'Unassigned',
    roomType: 'Standard Twin',
    floor: 'Pending Floor Allocation',
    housekeepingStatus: 'Needs Room',
    dates: '18 Sep - 20 Sep',
    nights: 2,
    pax: '2 Adults',
    tariffTotal: 5600,
    advancePaid: 2000,
    balanceDue: 3600,
    status: 'Needs Room',
    actionType: 'ASSIGN_CHECKIN',
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'BK-1120',
    guestName: 'Rohit & Pooja Varma',
    phone: '+91 99302 44119',
    email: 'rohit.varma@gmail.com',
    roomAssigned: 'Unassigned',
    roomType: 'Family Suite',
    floor: 'Pending Floor Allocation',
    housekeepingStatus: 'Needs Room',
    dates: '18 Sep - 22 Sep',
    nights: 4,
    pax: '2 Adults, 2 Kids',
    tariffTotal: 26000,
    advancePaid: 0,
    balanceDue: 26000,
    status: 'Needs Room',
    actionType: 'ASSIGN_CHECKIN',
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  }
];

const INITIAL_IN_HOUSE = [
  {
    id: 'INH-104',
    roomNumber: '104',
    guestName: 'Vikramaditya Roy',
    phone: '+91 98231 44510',
    email: 'vikram.roy@outlook.com',
    roomType: 'Executive Suite',
    floor: 'Ground Floor',
    checkInDate: '16 Oct 2026, 12:30 PM',
    expectedCheckout: '19 Oct 2026, 11:00 AM',
    folioBalance: 0,
    totalBill: 11000,
    paymentsReceived: 11000,
    keycardStatus: 'Active (Key #2)',
    keycardCount: 2,
    vip: true,
    corporate: false,
    idProof: 'Passport Verified',
    housekeepingStatus: 'Clean & Inspected'
  },
  {
    id: 'INH-202',
    roomNumber: '202',
    guestName: 'Rohan Mehra',
    phone: '+91 91672 90123',
    email: 'rohan.mehra@tcs.com',
    roomType: 'Executive Club',
    floor: 'First Floor',
    checkInDate: '15 Oct 2026, 04:00 PM',
    expectedCheckout: '19 Oct 2026, 11:00 AM',
    folioBalance: 'Direct Bill (PO-8821)',
    totalBill: 18000,
    paymentsReceived: 0,
    keycardStatus: 'Active (Key #1)',
    keycardCount: 1,
    vip: false,
    corporate: true,
    company: 'Tata Consultancy Services',
    gstin: '27AABCT2341M1Z8',
    idProof: 'Corporate ID Verified',
    housekeepingStatus: 'Clean & Inspected'
  },
  {
    id: 'INH-303',
    roomNumber: '303',
    guestName: 'Siddharth Jain',
    phone: '+91 99203 88124',
    email: 'sjain.investments@gmail.com',
    roomType: 'Super Deluxe',
    floor: 'Second Floor',
    checkInDate: '14 Oct 2026, 03:00 PM',
    expectedCheckout: '18 Oct 2026, 11:00 AM',
    folioBalance: 0,
    totalBill: 16800,
    paymentsReceived: 16800,
    keycardStatus: 'Active (Key #1)',
    keycardCount: 1,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified',
    housekeepingStatus: 'Clean & Inspected'
  },
  {
    id: 'INH-308',
    roomNumber: '308',
    guestName: 'Karan Johar',
    phone: '+91 98210 11223',
    email: 'karan@dharma.in',
    roomType: 'Deluxe King',
    floor: 'Second Floor',
    checkInDate: '16 Oct 2026, 06:00 PM',
    expectedCheckout: '18 Oct 2026, 11:00 AM',
    folioBalance: 0,
    totalBill: 7600,
    paymentsReceived: 7600,
    keycardStatus: 'Active (Key #2)',
    keycardCount: 2,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified',
    housekeepingStatus: 'Clean & Inspected'
  },
  {
    id: 'INH-404',
    roomNumber: '404',
    guestName: 'Gaurav Kapoor',
    phone: '+91 98765 43210',
    email: 'gaurav.k@infosys.com',
    roomType: 'Presidential Suite',
    floor: 'Third Floor',
    checkInDate: '15 Oct 2026, 01:00 PM',
    expectedCheckout: '18 Oct 2026, 11:00 AM',
    folioBalance: 8500,
    totalBill: 25500,
    paymentsReceived: 17000,
    keycardStatus: 'Re-issue Needed',
    keycardCount: 1,
    vip: false,
    corporate: true,
    company: 'Infosys Limited',
    gstin: '29AAACI4321E1Z4',
    idProof: 'Corporate ID Verified',
    housekeepingStatus: 'Clean & Inspected'
  },
  {
    id: 'INH-408',
    roomNumber: '408',
    guestName: 'Kabir Thapar',
    phone: '+91 99300 44556',
    email: 'kabir.thapar@gmail.com',
    roomType: 'Super Deluxe',
    floor: 'Third Floor',
    checkInDate: '16 Oct 2026, 05:00 PM',
    expectedCheckout: '19 Oct 2026, 11:00 AM',
    folioBalance: 8500,
    totalBill: 13500,
    paymentsReceived: 5000,
    keycardStatus: 'Active (Key #1)',
    keycardCount: 1,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified',
    housekeepingStatus: 'Clean & Inspected'
  }
];

const INITIAL_DEPARTURES = [
  {
    id: 'DEP-204',
    roomNumber: '204',
    guestName: 'Rajesh Agrawal',
    phone: '+91 98200 44321',
    email: 'rajesh.agrawal@gmail.com',
    roomType: 'Deluxe King',
    floor: 'First Floor',
    checkOutTime: '11:00 AM',
    totalStayBill: 7600,
    paymentsReceived: 6150,
    outstandingBalance: 1450,
    minibarVerified: true,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'DEP-108',
    roomNumber: '108',
    guestName: 'Col. Sanjeev Bakshi',
    phone: '+91 98101 22998',
    email: 'sanjeev.bakshi@army.nic.in',
    roomType: 'Executive Suite',
    floor: 'Ground Floor',
    checkOutTime: '11:30 AM',
    totalStayBill: 14200,
    paymentsReceived: 14200,
    outstandingBalance: 0,
    minibarVerified: true,
    vip: true,
    corporate: false,
    idProof: 'Defence ID Verified'
  },
  {
    id: 'DEP-310',
    roomNumber: '310',
    guestName: 'Meera Singhania',
    phone: '+91 98111 23456',
    email: 'meera.singhania@jkgroup.com',
    roomType: 'Presidential Suite',
    floor: 'Second Floor',
    checkOutTime: '12:00 PM',
    totalStayBill: 9800,
    paymentsReceived: 9800,
    outstandingBalance: 0,
    minibarVerified: true,
    vip: true,
    corporate: false,
    idProof: 'Passport Verified'
  },
  {
    id: 'DEP-115',
    roomNumber: '115',
    guestName: 'Anand Verma',
    phone: '+91 97112 33445',
    email: 'anand.verma@gmail.com',
    roomType: 'Standard Single',
    floor: 'Ground Floor',
    checkOutTime: '01:00 PM',
    totalStayBill: 8900,
    paymentsReceived: 6800,
    outstandingBalance: 2100,
    minibarVerified: false,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'DEP-208',
    roomNumber: '208',
    guestName: 'Dr. Sunita Deshmukh',
    phone: '+91 94220 88712',
    email: 'sunita.deshmukh@kghospital.com',
    roomType: 'Deluxe King',
    floor: 'First Floor',
    checkOutTime: '01:30 PM',
    totalStayBill: 3500,
    paymentsReceived: 0,
    outstandingBalance: 3500,
    minibarVerified: true,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'DEP-102',
    roomNumber: '102',
    guestName: 'Amit Verma',
    phone: '+91 98201 22340',
    email: 'amit.verma@techcorp.in',
    roomType: 'Deluxe King',
    floor: 'Ground Floor',
    checkOutTime: '02:00 PM',
    totalStayBill: 6400,
    paymentsReceived: 6400,
    outstandingBalance: 0,
    minibarVerified: true,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'DEP-214',
    roomNumber: '214',
    guestName: 'Varun & Neha Kapur',
    phone: '+91 98331 44550',
    email: 'varun.kapur@gmail.com',
    roomType: 'Executive Suite',
    floor: 'First Floor',
    checkOutTime: '02:30 PM',
    totalStayBill: 11600,
    paymentsReceived: 11600,
    outstandingBalance: 0,
    minibarVerified: true,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'DEP-305',
    roomNumber: '305',
    guestName: 'Amitabh Sen & Family',
    phone: '+91 98912 33451',
    email: 'amitabh.sen@tcs.com',
    roomType: 'Family Suite',
    floor: 'Second Floor',
    checkOutTime: '03:00 PM',
    totalStayBill: 19500,
    paymentsReceived: 15500,
    outstandingBalance: 4000,
    minibarVerified: false,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  },
  {
    id: 'DEP-415',
    roomNumber: '415',
    guestName: 'Rajeev Khandelwal',
    phone: '+91 98222 33110',
    email: 'rajeev.k@gmail.com',
    roomType: 'Super Deluxe',
    floor: 'Third Floor',
    checkOutTime: '03:30 PM',
    totalStayBill: 6200,
    paymentsReceived: 6200,
    outstandingBalance: 0,
    minibarVerified: true,
    vip: false,
    corporate: false,
    idProof: 'Aadhaar Verified'
  }
];

// Unified High-Contrast Focus Ring Token
const FOCUS_TOKEN = 'ring-2 ring-blue-500 ring-offset-1 border-blue-500 outline-none transition-all';

export const FrontDeskPage = () => {
  const navigate = useNavigate();
  const { notify, checkInGuest, checkOutGuest, roomSwap, rooms, roomFolioCharges = [] } = useHotelContext();

  // Active Workspace Tab: 'arrivals' | 'inhouse' | 'departures' | 'unassigned'
  const [activeTab, setActiveTab] = useState('arrivals');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('All'); // 'All' | 'Corporate' | 'VIP' | 'Due'
  const [showMoreActions, setShowMoreActions] = useState(false);

  const FILTER_TYPE_OPTIONS = useMemo(() => [
    { value: 'All', label: 'All Bookings' },
    { value: 'VIP', label: 'VIP Only' },
    { value: 'Corporate', label: 'Corporate Only' },
    { value: 'Due', label: 'Pending Balance Due' }
  ], []);

  // Master Lists State
  const [arrivalsList, setArrivalsList] = useState(INITIAL_ARRIVALS);
  const [inHouseList, setInHouseList] = useState(INITIAL_IN_HOUSE);
  const [departuresList, setDeparturesList] = useState(INITIAL_DEPARTURES);

  // -------------------------------------------------------------------------
  // 5-LEVEL VERTICAL KEYBOARD FOCUS ENGINE
  // Level 0: Top Hero Metric Cards (0 to 4)
  // Level 1: Operational Buttons (0 to 3)
  // Level 2: Queue Tabs & Search (0 to 4)
  // Level 3: Table Rows (0 to currentActiveList.length - 1) [DEFAULT ACTIVE]
  // Level 4: Bottom Folio Fast Actions (0 to 2)
  // -------------------------------------------------------------------------
  const [activeLevel, setActiveLevel] = useState(3);
  const [level0Idx, setLevel0Idx] = useState(0);
  const [level1Idx, setLevel1Idx] = useState(0);
  const [level2Idx, setLevel2Idx] = useState(0);
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);
  const [level4Idx, setLevel4Idx] = useState(0);

  // Modals Visibility
  const [showKeycardModal, setShowKeycardModal] = useState(false);
  const [keycardChoice, setKeycardChoice] = useState('1 Keycard (Primary)');
  const [showPostChargeModal, setShowPostChargeModal] = useState(false);
  const [showRoomSwapModal, setShowRoomSwapModal] = useState(false);
  const [showNightAuditModal, setShowNightAuditModal] = useState(false);
  const [showCollectPaymentModal, setShowCollectPaymentModal] = useState(false);
  const [showAssignRoomModal, setShowAssignRoomModal] = useState(false);
  const [showWalkInModal, setShowWalkInModal] = useState(false);

  // Active Item for Modal Operation
  const [activeModalItem, setActiveModalItem] = useState(null);

  // Form states for modals
  const [collectPaymentMode, setCollectPaymentMode] = useState('UPI');
  const [targetSwapRoom, setTargetSwapRoom] = useState('101');
  const [swapReason, setSwapReason] = useState('Guest Request (Quiet Room)');
  const [postChargeDept, setPostChargeDept] = useState('Restaurant (KOT)');
  const [postChargeAmount, setPostChargeAmount] = useState('1250');
  const [postChargeBillNo, setPostChargeBillNo] = useState('KOT-8821');
  const [postChargeNotes, setPostChargeNotes] = useState('Dinner Buffet for 2 Pax');
  const [assignedRoomChoice, setAssignedRoomChoice] = useState('103');

  // DOM Refs
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const level0Refs = useRef([]);
  const level1Refs = useRef([]);
  const level2Refs = useRef([]);
  const tableRowRefs = useRef([]);
  const level4Refs = useRef([]);
  const moreActionsRef = useRef(null);
  const modalPrimaryBtnRef = useRef(null);
  const modalContainerRef = useRef(null);
  const previousActiveElementRef = useRef(null);

  // Close More Actions dropdown on outside click
  useEffect(() => {
    if (!showMoreActions) return;
    const handleClickOutside = (e) => {
      if (moreActionsRef.current && !moreActionsRef.current.contains(e.target)) {
        setShowMoreActions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMoreActions]);

  // Check if any modal is currently open
  const isAnyModalOpen =
    showKeycardModal ||
    showPostChargeModal ||
    showRoomSwapModal ||
    showNightAuditModal ||
    showCollectPaymentModal ||
    showAssignRoomModal ||
    showWalkInModal;

  const closeAllModals = useCallback(() => {
    setShowKeycardModal(false);
    setShowPostChargeModal(false);
    setShowRoomSwapModal(false);
    setShowNightAuditModal(false);
    setShowCollectPaymentModal(false);
    setShowAssignRoomModal(false);
    setShowWalkInModal(false);
    setActiveModalItem(null);
  }, []);

  // -------------------------------------------------------------------------
  // FILTERED TAB DATA PIPELINES
  // -------------------------------------------------------------------------
  const filteredArrivals = useMemo(() => {
    return arrivalsList.filter((item) => {
      if (quickFilter === 'Corporate' && !item.corporate) return false;
      if (quickFilter === 'VIP' && !item.vip) return false;
      if (quickFilter === 'Zero' && item.balanceDue !== 0) return false;
      if (quickFilter === 'Due' && item.balanceDue === 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.roomAssigned.toLowerCase().includes(q) ||
          item.roomType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [arrivalsList, quickFilter, searchQuery]);

  const filteredInHouse = useMemo(() => {
    return inHouseList.filter((item) => {
      if (quickFilter === 'Corporate' && !item.corporate) return false;
      if (quickFilter === 'VIP' && !item.vip) return false;
      if (quickFilter === 'Zero' && item.folioBalance !== 0) return false;
      if (quickFilter === 'Due' && item.folioBalance === 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          item.roomNumber.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.roomType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [inHouseList, quickFilter, searchQuery]);

  const filteredDepartures = useMemo(() => {
    return departuresList.filter((item) => {
      if (quickFilter === 'Corporate' && !item.corporate) return false;
      if (quickFilter === 'VIP' && !item.vip) return false;
      if (quickFilter === 'Zero' && item.outstandingBalance !== 0) return false;
      if (quickFilter === 'Due' && item.outstandingBalance === 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          item.roomNumber.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [departuresList, quickFilter, searchQuery]);

  const unassignedList = useMemo(() => {
    return arrivalsList.filter((item) => item.roomAssigned === 'Unassigned' || item.status === 'Needs Room');
  }, [arrivalsList]);

  // Current active list depending on selected tab
  const currentActiveList = useMemo(() => {
    if (activeTab === 'arrivals') return filteredArrivals;
    if (activeTab === 'inhouse') return filteredInHouse;
    if (activeTab === 'departures') return filteredDepartures;
    if (activeTab === 'unassigned') return unassignedList;
    return filteredArrivals;
  }, [activeTab, filteredArrivals, filteredInHouse, filteredDepartures, unassignedList]);

  // Active selected row object for the live bottom quick inspection drawer
  const selectedGuestItem = useMemo(() => {
    if (currentActiveList.length === 0) return null;
    return currentActiveList[selectedRowIndex] || currentActiveList[0];
  }, [currentActiveList, selectedRowIndex]);

  // Available clean rooms for swap and room assignment
  const readyAvailableRooms = useMemo(() => {
    if (!rooms) return ['101', '103', '105', '201', '204', '302', '401', '407'];
    return rooms.filter((r) => r.status === 'Available').map((r) => r.id);
  }, [rooms]);

  // Reset row index safely when switching tabs or filters
  useEffect(() => {
    setSelectedRowIndex(0);
  }, [activeTab, quickFilter, searchQuery]);

  // -------------------------------------------------------------------------
  // OPERATIONAL ACTION HANDLERS
  // -------------------------------------------------------------------------
  const handleInstantCheckIn = useCallback(
    (item) => {
      checkInGuest(item.id, item.roomAssigned, {
        guestName: item.guestName,
        phone: item.phone
      });

      // Move from arrivals to in-house
      setArrivalsList((prev) => prev.filter((a) => a.id !== item.id));
      setInHouseList((prev) => [
        {
          id: `INH-${item.roomAssigned}`,
          roomNumber: item.roomAssigned,
          guestName: item.guestName,
          phone: item.phone,
          email: item.email,
          roomType: item.roomType,
          floor: item.floor,
          checkInDate: 'Today, Just Now',
          expectedCheckout: '21 Sep 2026, 11:00 AM',
          folioBalance: item.balanceDue,
          totalBill: item.tariffTotal,
          paymentsReceived: item.advancePaid === 'Direct Bill' ? 0 : item.advancePaid,
          keycardStatus: 'Active (Key #1)',
          keycardCount: 1,
          vip: item.vip,
          corporate: item.corporate,
          company: item.company,
          gstin: item.gstin,
          idProof: item.idProof,
          housekeepingStatus: 'Clean & Inspected'
        },
        ...prev
      ]);

      notify(`Guest ${item.guestName} checked in to Room ${item.roomAssigned}! Room status set to Occupied.`, 'success');
    },
    [checkInGuest, notify]
  );

  const handleWalkInClick = useCallback(() => {
    setActiveLevel(1);
    setLevel1Idx(0);
    setShowWalkInModal(true);
  }, []);

  const handleOpenCollectModal = (item) => {
    setActiveModalItem(item);
    setShowCollectPaymentModal(true);
  };

  const handleCompleteCollectAndCheckIn = () => {
    if (!activeModalItem) return;
    handleInstantCheckIn(activeModalItem);
    setShowCollectPaymentModal(false);
    setActiveModalItem(null);
  };

  const handleOpenAssignModal = (item) => {
    setActiveModalItem(item);
    setAssignedRoomChoice(readyAvailableRooms[0] || '101');
    setShowAssignRoomModal(true);
  };

  const handleCompleteAssignAndCheckIn = () => {
    if (!activeModalItem) return;
    const updated = {
      ...activeModalItem,
      roomAssigned: assignedRoomChoice,
      housekeepingStatus: 'Ready / Clean',
      status: 'Ready'
    };
    handleInstantCheckIn(updated);
    setShowAssignRoomModal(false);
    setActiveModalItem(null);
  };

  const handleExpressCheckout = useCallback(
    (item) => {
      checkOutGuest(item.id, item.roomNumber);

      // Remove from departures and in-house
      setDeparturesList((prev) => prev.filter((d) => d.id !== item.id));
      setInHouseList((prev) => prev.filter((inh) => inh.roomNumber !== item.roomNumber));

      notify(
        `Folio settled! Guest ${item.guestName} checked out of Room ${item.roomNumber}. Room marked Dirty for Housekeeping turnover.`,
        'success'
      );
    },
    [checkOutGuest, notify]
  );

  const handleExecuteRoomSwap = () => {
    if (!activeModalItem) return;
    const fromRoom = activeModalItem.roomNumber || activeModalItem.roomAssigned;
    roomSwap(fromRoom, targetSwapRoom, swapReason);

    // Update in-house list
    setInHouseList((prev) =>
      prev.map((inh) => (inh.roomNumber === fromRoom ? { ...inh, roomNumber: targetSwapRoom } : inh))
    );

    setShowRoomSwapModal(false);
    setActiveModalItem(null);
  };

  const handleExecutePostCharge = () => {
    notify(
      `Charge of ₹ ${Number(postChargeAmount).toLocaleString('en-IN')} posted to Room ${
        selectedGuestItem?.roomNumber || selectedGuestItem?.roomAssigned || '102'
      } (${postChargeDept} - ${postChargeBillNo})`,
      'success'
    );
    setShowPostChargeModal(false);
  };

  const handleExecuteKeycardIssue = () => {
    notify(
      `RFID Keycard successfully encoded for Room ${
        selectedGuestItem?.roomNumber || selectedGuestItem?.roomAssigned || '102'
      } (${selectedGuestItem?.guestName}). Keycard active!`,
      'success'
    );
    setShowKeycardModal(false);
  };

  const handleExecuteNightAudit = () => {
    notify(
      'Night Audit Complete! Business date rolled to 18 Oct 2026. Daily room charges & GST posted to all 42 in-house folios.',
      'success'
    );
    setShowNightAuditModal(false);
  };

  const handleExportArrivalsCSV = useCallback(() => {
    const headers = 'Booking ID,Guest Name,Phone,Room,Room Type,Dates,Nights,Pax,Tariff,Advance,Balance';
    const rows = arrivalsList.map(
      (r) =>
        `"${r.id}","${r.guestName}","${r.phone}","${r.roomAssigned}","${r.roomType}","${r.dates}",${r.nights},"${r.pax}",${r.tariffTotal},${r.advancePaid},${r.balanceDue}`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `arrivals_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify("Exported today's arrivals to CSV", 'success');
  }, [arrivalsList, notify]);

  const handlePrintShiftSummary = useCallback(() => {
    window.print();
    notify('Printing Desk Handover / Shift Summary...', 'info');
  }, [notify]);

  // Helper to scroll active element safely into view
  const autoScrollActiveElement = useCallback((level, index) => {
    let el = null;
    if (level === 0) el = level0Refs.current[index];
    else if (level === 1) el = level1Refs.current[index];
    else if (level === 2) el = level2Refs.current[index];
    else if (level === 3) el = tableRowRefs.current[index];
    else if (level === 4) el = level4Refs.current[index];

    if (el) {
      scrollElementIntoSafeView(el, 90);
    }
  }, []);

  // -------------------------------------------------------------------------
  // AUTO-FOCUS PRIMARY BUTTON INSIDE MODAL ON OPEN
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isAnyModalOpen) return;

    previousActiveElementRef.current = document.activeElement;

    const timer = setTimeout(() => {
      if (modalPrimaryBtnRef.current) {
        modalPrimaryBtnRef.current.focus();
      } else if (modalContainerRef.current) {
        const firstFocusable = modalContainerRef.current.querySelector(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
      }
    }, 50);

    return () => {
      clearTimeout(timer);
      if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === 'function') {
        previousActiveElementRef.current.focus();
      }
    };
  }, [isAnyModalOpen]);

  // -------------------------------------------------------------------------
  // DEDICATED MODAL KEYDOWN LISTENER (STRICT FOCUS TRAP & ESCAPE HANDLING)
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isAnyModalOpen) return;

    const handleModalKeyDown = (e) => {
      // Escape: Close all open modals immediately
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeAllModals();
        return;
      }

      // Focus trap inside modal on Tab / Shift + Tab
      if (e.key === 'Tab' && modalContainerRef.current) {
        const focusables = modalContainerRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const firstEl = focusables[0];
        const lastEl = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstEl) {
            e.preventDefault();
            lastEl.focus();
          }
        } else {
          if (document.activeElement === lastEl) {
            e.preventDefault();
            firstEl.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleModalKeyDown, true);
    return () => window.removeEventListener('keydown', handleModalKeyDown, true);
  }, [isAnyModalOpen, closeAllModals]);

  // -------------------------------------------------------------------------
  // COMPLETE 5-LEVEL VERTICAL KEYBOARD NAVIGATION FLOW
  // -------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Guard clause: Freeze background table completely when any modal is open
      if (isAnyModalOpen) return;

      const activeEl = document.activeElement;
      const isInput =
        activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'SELECT' || activeEl.tagName === 'TEXTAREA');

      // Intercept Function Keys directly to avoid browser default conflicts
      const isFunctionKey = /^F(1[0-2]|[1-9])$/.test(e.key);
      if (isFunctionKey) {
        e.preventDefault();
      }

      // 2. Direct Hotkeys Matrix
      if (e.key === 'F2') {
        e.preventDefault();
        navigate('/new-reservation');
        return;
      }

      if (e.key === 'F4') {
        e.preventDefault();
        if (activeTab === 'arrivals' && selectedGuestItem) {
          if (selectedGuestItem.actionType === 'CHECKIN_COLLECT') {
            handleOpenCollectModal(selectedGuestItem);
          } else if (selectedGuestItem.actionType === 'ASSIGN_CHECKIN') {
            handleOpenAssignModal(selectedGuestItem);
          } else {
            handleInstantCheckIn(selectedGuestItem);
          }
        } else {
          setShowWalkInModal(true);
        }
        return;
      }

      if (e.key === 'F5') {
        e.preventDefault();
        setActiveLevel(2);
        setLevel2Idx(4); // Search input
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (e.key === 'F7') {
        e.preventDefault();
        if (selectedGuestItem) {
          setActiveModalItem(selectedGuestItem);
          setShowRoomSwapModal(true);
        } else {
          notify('Please select an in-house room to swap', 'warning');
        }
        return;
      }

      if (e.key === 'F9') {
        e.preventDefault();
        setShowPostChargeModal(true);
        return;
      }

      if (e.key === 'F10') {
        e.preventDefault();
        if (activeTab === 'departures' && selectedGuestItem) {
          handleExpressCheckout(selectedGuestItem);
        } else if (activeTab === 'inhouse' && selectedGuestItem) {
          handleExpressCheckout({
            id: selectedGuestItem.id,
            roomNumber: selectedGuestItem.roomNumber,
            guestName: selectedGuestItem.guestName
          });
        } else {
          notify('Select an in-house stay or expected departure to express check-out', 'info');
        }
        return;
      }

      if (e.key === 'F12') {
        e.preventDefault();
        setShowNightAuditModal(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setShowKeycardModal(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        window.print();
        notify('Printing Folio Statement...', 'info');
        return;
      }

      // Quick Tab Switch via Ctrl + 1/2/3/4
      if (e.ctrlKey && !e.altKey && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const tabKeys = ['arrivals', 'inhouse', 'departures', 'unassigned'];
        const tabIdx = Number(e.key) - 1;
        setActiveTab(tabKeys[tabIdx]);
        setActiveLevel(2);
        setLevel2Idx(tabIdx);
        return;
      }

      // 3. ArrowDown: Seamless Step-by-Step Transition Through Vertical Hierarchy
      if (e.key === 'ArrowDown') {
        if (isInput && activeLevel === 2) {
          // If in search input, ArrowDown moves to first table row
          e.preventDefault();
          activeEl.blur();
          setActiveLevel(3);
          setSelectedRowIndex(0);
          autoScrollActiveElement(3, 0);
          return;
        }

        if (!isInput) {
          e.preventDefault();

          if (activeLevel === 1) {
            setActiveLevel(2);
            autoScrollActiveElement(2, level2Idx);
          } else if (activeLevel === 2) {
            setActiveLevel(3);
            setSelectedRowIndex(0);
            autoScrollActiveElement(3, 0);
          } else if (activeLevel === 3) {
            if (selectedRowIndex < currentActiveList.length - 1) {
              const nextIdx = selectedRowIndex + 1;
              setSelectedRowIndex(nextIdx);
              autoScrollActiveElement(3, nextIdx);
            } else {
              // Last table row reached -> move to Level 4 (Bottom Folio Actions)
              setActiveLevel(4);
              setLevel4Idx(0);
              autoScrollActiveElement(4, 0);
            }
          } else if (activeLevel === 4) {
            // Level 4 bottom boundary: stay or feedback
            autoScrollActiveElement(4, level4Idx);
          }
          return;
        }
      }

      // 4. ArrowUp: Reverse Clean Vertical Transition Back Up to Header
      if (e.key === 'ArrowUp') {
        if (!isInput) {
          e.preventDefault();

          if (activeLevel === 4) {
            setActiveLevel(3);
            const lastRowIdx = Math.max(0, currentActiveList.length - 1);
            setSelectedRowIndex(lastRowIdx);
            autoScrollActiveElement(3, lastRowIdx);
          } else if (activeLevel === 3) {
            if (selectedRowIndex > 0) {
              const prevIdx = selectedRowIndex - 1;
              setSelectedRowIndex(prevIdx);
              autoScrollActiveElement(3, prevIdx);
            } else {
              // Row 0 reached -> move up into Level 2 (Tabs & Search)
              setActiveLevel(2);
              setLevel2Idx(0);
              autoScrollActiveElement(2, 0);
            }
          } else if (activeLevel === 2) {
            setActiveLevel(1);
            autoScrollActiveElement(1, level1Idx);
          } else if (activeLevel === 1) {
            autoScrollActiveElement(1, level1Idx);
          }
          return;
        }
      }

      // 5. ArrowLeft / ArrowRight: Horizontal Sibling Traversal within Active Level
      if (!isInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;

        if (activeLevel === 1) {
          const next = (level1Idx + delta + 4) % 4;
          setLevel1Idx(next);
          autoScrollActiveElement(1, next);
        } else if (activeLevel === 2) {
          const next = (level2Idx + delta + 5) % 5;
          setLevel2Idx(next);
          if (next === 4) {
            searchInputRef.current?.focus();
          } else {
            const tabs = ['arrivals', 'inhouse', 'departures', 'unassigned'];
            setActiveTab(tabs[next]);
          }
          autoScrollActiveElement(2, next);
        } else if (activeLevel === 4) {
          const next = (level4Idx + delta + 3) % 3;
          setLevel4Idx(next);
          autoScrollActiveElement(4, next);
        }
        return;
      }

      // 6. Enter on Active Element
      if (!isInput && e.key === 'Enter') {
        e.preventDefault();

        if (activeLevel === 1) {
          if (level1Idx === 0) setShowWalkInModal(true);
          else if (level1Idx === 1) navigate('/new-reservation');
          else if (level1Idx === 2) navigate('/rooms');
          else if (level1Idx === 3) setShowMoreActions(prev => !prev);
        } else if (activeLevel === 2) {
          if (level2Idx < 4) {
            const tabs = ['arrivals', 'inhouse', 'departures', 'unassigned'];
            setActiveTab(tabs[level2Idx]);
          } else {
            searchInputRef.current?.focus();
          }
        } else if (activeLevel === 3) {
          // Trigger primary action on the active table row
          if (!selectedGuestItem) return;

          if (activeTab === 'arrivals') {
            if (selectedGuestItem.actionType === 'CHECKIN_COLLECT') {
              handleOpenCollectModal(selectedGuestItem);
            } else if (selectedGuestItem.actionType === 'ASSIGN_CHECKIN') {
              handleOpenAssignModal(selectedGuestItem);
            } else {
              handleInstantCheckIn(selectedGuestItem);
            }
          } else if (activeTab === 'departures') {
            handleExpressCheckout(selectedGuestItem);
          } else if (activeTab === 'unassigned') {
            handleOpenAssignModal(selectedGuestItem);
          } else if (activeTab === 'inhouse') {
            setShowKeycardModal(true);
          }
        } else if (activeLevel === 4) {
          if (level4Idx === 0) setShowKeycardModal(true);
          else if (level4Idx === 1) setShowPostChargeModal(true);
          else if (level4Idx === 2) {
            window.print();
            notify('Printing Folio Statement...', 'info');
          }
        }
        return;
      }

      // 7. Escape: Clear search or blur
      if (e.key === 'Escape') {
        if (showMoreActions) {
          e.preventDefault();
          setShowMoreActions(false);
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
        } else if (isInput) {
          activeEl.blur();
          setActiveLevel(3);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [
    isAnyModalOpen,
    activeLevel,
    level0Idx,
    level1Idx,
    level2Idx,
    selectedRowIndex,
    level4Idx,
    currentActiveList,
    selectedGuestItem,
    searchQuery,
    activeTab,
    navigate,
    notify,
    handleInstantCheckIn,
    handleExpressCheckout,
    autoScrollActiveElement
  ]);

  return (
    <div
      ref={containerRef}
      className="-m-5 h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f8fafc] p-3 gap-2 font-sans select-none"
    >
      {/* =========================================================================
       * 1. OPERATIONAL CONTROL HEADER & QUICK ACTIONS (LEVEL 1)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        {/* Left: Title & Shift Metrics */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs shrink-0">
            <Building2 className="w-4 h-4 stroke-[2.3]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">
                Front Desk Operations
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Desk
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1 font-medium">
              <span>Shift Cash &amp; Digital:</span>
              <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                ₹ 84,500
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500">In-House: <strong className="text-slate-800 font-mono">42/60</strong> (70%)</span>
            </div>
          </div>
        </div>

        {/* Right: Operational Action Buttons (Level 1 items 0 to 3) */}
        <div className="flex items-center gap-2 select-none">
          {/* 1. Walk-In Guest CTA (F4) */}
          <button
            type="button"
            ref={(el) => (level1Refs.current[0] = el)}
            onClick={handleWalkInClick}
            className={`bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
              activeLevel === 1 && level1Idx === 0 ? `${FOCUS_TOKEN} bg-emerald-700 ring-offset-2` : ''
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Walk-In Guest</span>
            <kbd className="bg-white/20 border border-white/30 text-[10px] font-bold text-white px-1.5 py-0.2 rounded shadow-2xs">
              F4
            </kbd>
          </button>

          {/* 2. New Booking CTA (F2) */}
          <button
            type="button"
            ref={(el) => (level1Refs.current[1] = el)}
            onClick={() => {
              setActiveLevel(1);
              setLevel1Idx(1);
              navigate('/new-reservation');
            }}
            className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
              activeLevel === 1 && level1Idx === 1 ? `${FOCUS_TOKEN} bg-blue-700 ring-offset-2` : ''
            }`}
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>+ New Booking</span>
            <kbd className="bg-white/20 border border-white/30 text-[10px] font-bold text-white px-1.5 py-0.2 rounded shadow-2xs">
              F2
            </kbd>
          </button>

          {/* 3. Dedicated Room Rack Button (Alt+4) */}
          <button
            type="button"
            ref={(el) => (level1Refs.current[2] = el)}
            onClick={() => {
              setActiveLevel(1);
              setLevel1Idx(2);
              navigate('/front-desk');
            }}
            className={`bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/90 font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
              activeLevel === 1 && level1Idx === 2
                ? `${FOCUS_TOKEN} bg-purple-100 border-purple-400 text-purple-900 ring-offset-2`
                : ''
            }`}
            title="Open Room Rack Matrix (Alt+4)"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-purple-600" />
            <span>Room Rack</span>
            <kbd className="bg-white border border-purple-200 text-[10px] font-bold text-purple-700 px-1.5 py-0.2 rounded shadow-2xs">
              Alt+4
            </kbd>
          </button>

          {/* 4. Dedicated Tape Chart Button (Alt+3) */}
          <button
            type="button"
            onClick={() => {
              if (props?.onBackToTapeChart) {
                props.onBackToTapeChart();
              } else {
                navigate('/reservations');
              }
            }}
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/90 font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95 whitespace-nowrap"
            title="Switch to Tape Chart Gantt Matrix (Alt+3)"
          >
            <CalendarRange className="w-3.5 h-3.5 text-blue-600" />
            <span>Tape Chart</span>
            <kbd className="bg-white border border-blue-200 text-[10px] font-bold text-blue-700 px-1.5 py-0.2 rounded shadow-2xs">
              Alt+3
            </kbd>
          </button>

          {/* 4. Consolidated More Actions Dropdown */}
          <div className="relative" ref={moreActionsRef}>
            <button
              type="button"
              ref={(el) => (level1Refs.current[3] = el)}
              onClick={() => {
                setActiveLevel(1);
                setLevel1Idx(3);
                setShowMoreActions((prev) => !prev);
              }}
              className={`bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer whitespace-nowrap ${
                activeLevel === 1 && level1Idx === 3
                  ? `${FOCUS_TOKEN} bg-slate-100 text-slate-900 border-blue-500`
                  : showMoreActions
                  ? 'bg-slate-100 text-slate-900 border-slate-300'
                  : ''
              }`}
            >
              <span>More Desk Actions</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showMoreActions ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {showMoreActions && (
              <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-30 animate-in fade-in slide-in-from-top-1 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreActions(false);
                    if (selectedGuestItem) {
                      setActiveModalItem(selectedGuestItem);
                      setShowRoomSwapModal(true);
                    } else {
                      notify('Select an in-house room to swap', 'warning');
                    }
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-slate-500" />
                    <span>Room Swap / Shift</span>
                  </div>
                  <ShortcutBadge size="xs" variant="default">F7</ShortcutBadge>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowMoreActions(false);
                    setShowNightAuditModal(true);
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Run Night Audit</span>
                  </div>
                  <ShortcutBadge size="xs" variant="default">F12</ShortcutBadge>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={() => {
                    setShowMoreActions(false);
                    handlePrintShiftSummary();
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Shift Handover Summary</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowMoreActions(false);
                    handleExportArrivalsCSV();
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export Today's Arrivals (CSV)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowMoreActions(false);
                    setShowKeycardModal(true);
                    notify('Opening Keycard Encoding Station', 'info');
                  }}
                  className="w-full px-3 py-2 text-xs text-left font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5 text-blue-500" />
                  <span>Bulk Keycard Encoding</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 2. QUEUE TABS & FAST SEARCH (LEVEL 2)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-2.5 shrink-0">
        {/* Left: 4 Segmented Capsule Tabs (Alt+1 to Alt+4) */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'arrivals', label: 'Expected Arrivals', count: arrivalsList.length, icon: LogIn, alt: 'Alt+1' },
            { id: 'inhouse', label: 'In-House Stays', count: inHouseList.length, icon: BedDouble, alt: 'Alt+2' },
            { id: 'departures', label: 'Expected Departures', count: departuresList.length, icon: LogOut, alt: 'Alt+3' },
            { id: 'unassigned', label: 'Unassigned Rooms', count: unassignedList.length, icon: AlertCircle, alt: 'Alt+4' }
          ].map((tab, idx) => {
            const isActive = activeTab === tab.id;
            const isFocused = activeLevel === 2 && level2Idx === idx;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                ref={(el) => (level2Refs.current[idx] = el)}
                onClick={() => {
                  setActiveLevel(2);
                  setLevel2Idx(idx);
                  setActiveTab(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  isFocused ? `${FOCUS_TOKEN} ring-offset-1` : ''
                } ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-blue-800 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
                <span className="text-[9px] opacity-70 font-mono ml-0.5">{tab.alt}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Fast Search + Filter Type MoliaanSelect */}
        <div className="flex items-center gap-2 flex-1 md:max-w-md justify-end">
          {/* Search Input (Level 2 Item 4) */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search Guest, Room, Mobile (F5)..."
              value={searchQuery}
              onFocus={() => {
                setActiveLevel(2);
                setLevel2Idx(4);
              }}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-8 pr-12 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all ${
                activeLevel === 2 && level2Idx === 4 ? FOCUS_TOKEN : 'focus:bg-white focus:ring-2 focus:ring-blue-500'
              }`}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
              <ShortcutBadge size="xs" variant="default">
                F5
              </ShortcutBadge>
            </div>
          </div>

          {/* Filter Type Custom MoliaanSelect */}
          <div className="w-44 shrink-0">
            <MoliaanSelect
              value={quickFilter}
              onChange={(val) => setQuickFilter(val)}
              options={FILTER_TYPE_OPTIONS}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 3. MAIN OPERATIONAL TABLE (LEVEL 3)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 w-full bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col">
        <div className="overflow-y-auto flex-1 min-h-0">
          {/* -------------------------------------------------------------------
           * TAB A: EXPECTED ARRIVALS QUEUE
           * ------------------------------------------------------------------- */}
          {activeTab === 'arrivals' && (
            <table className="w-full table-fixed border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-[3%] py-2.5 px-2 text-center whitespace-nowrap">Sel</th>
                <th className="w-[8%] py-2.5 px-2 whitespace-nowrap">Booking #</th>
                <th className="w-[16%] py-2.5 px-2 whitespace-nowrap">Guest Name</th>
                <th className="w-[9%] py-2.5 px-2 whitespace-nowrap">Room</th>
                <th className="w-[10%] py-2.5 px-2 whitespace-nowrap">Room Type</th>
                <th className="w-[10%] py-2.5 px-2 whitespace-nowrap">Dates / Nights</th>
                <th className="w-[4%] py-2.5 px-1.5 text-center whitespace-nowrap">Pax</th>
                <th className="w-[7.5%] py-2.5 px-2 text-right whitespace-nowrap">Tariff Total</th>
                <th className="w-[7.5%] py-2.5 px-2 text-right whitespace-nowrap">Advance</th>
                <th className="w-[8%] py-2.5 px-2 text-right whitespace-nowrap">Balance Due</th>
                <th className="w-[17%] py-2.5 px-2 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredArrivals.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-14 text-center text-slate-400">
                    No expected arrivals match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredArrivals.map((row, idx) => {
                  const isSelected = activeLevel === 3 && selectedRowIndex === idx;
                  return (
                    <tr
                      key={row.id}
                      ref={(el) => (tableRowRefs.current[idx] = el)}
                      onClick={() => {
                        setActiveLevel(3);
                        setSelectedRowIndex(idx);
                      }}
                      className={`cursor-pointer transition-all ${
                        isSelected
                          ? `${FOCUS_TOKEN} bg-blue-50/90 border-l-4 border-l-blue-600 z-10 shadow-xs`
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-2.5 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={selectedRowIndex === idx}
                          onChange={() => {
                            setActiveLevel(3);
                            setSelectedRowIndex(idx);
                          }}
                          className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>

                      {/* Booking # */}
                      <td className="py-2.5 px-2 font-mono font-bold text-slate-900 truncate">
                        {row.id}
                      </td>

                      {/* Guest Name */}
                      <td className="py-2.5 px-2 min-w-0">
                        <div className="font-bold text-slate-900 flex items-center gap-1 min-w-0">
                          <span className="truncate" title={row.guestName}>{row.guestName}</span>
                          {row.vip && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              <Crown className="w-2.5 h-2.5" /> VIP
                            </span>
                          )}
                          {row.corporate && (
                            <span className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              <Building2 className="w-2.5 h-2.5" /> B2B Ledger
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                          {row.phone}
                        </div>
                      </td>

                      {/* Room Assigned */}
                      <td className="py-2.5 px-2">
                        {row.roomAssigned === 'Unassigned' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                            <AlertCircle className="w-3 h-3 shrink-0" /> Needs Room
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="font-mono font-bold text-slate-900">
                              Room {row.roomAssigned}
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          </div>
                        )}
                      </td>

                      {/* Room Type */}
                      <td className="py-2.5 px-2 text-slate-600 truncate" title={row.roomType}>
                        {row.roomType}
                      </td>

                      {/* Dates / Nights */}
                      <td className="py-2.5 px-2 min-w-0">
                        <div className="font-medium text-slate-800 truncate">{row.dates}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">{row.nights} Nights</div>
                      </td>

                      {/* Pax */}
                      <td className="py-2.5 px-1.5 text-center text-slate-600 whitespace-nowrap">
                        {row.pax}
                      </td>

                      {/* Tariff Total */}
                      <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        ₹ {row.tariffTotal.toLocaleString('en-IN')}
                      </td>

                      {/* Advance Paid */}
                      <td className="py-2.5 px-2 text-right font-mono font-medium text-slate-700 whitespace-nowrap truncate">
                        {typeof row.advancePaid === 'number'
                          ? `₹ ${row.advancePaid.toLocaleString('en-IN')}`
                          : row.advancePaid}
                      </td>

                      {/* Balance Due */}
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        {row.balanceDue === 0 ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-mono">
                            ₹ 0 (Paid)
                          </span>
                        ) : typeof row.balanceDue === 'number' ? (
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 font-mono">
                            ₹ {row.balanceDue.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                            {row.balanceDue}
                          </span>
                        )}
                      </td>

                      {/* Standardized Action Button: Solid Emerald Check-In (Enter) OR Amber Assign Room & In */}
                      <td className="py-2.5 px-2 text-center">
                        {row.roomAssigned !== 'Unassigned' ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (row.actionType === 'CHECKIN_COLLECT') {
                                handleOpenCollectModal(row);
                              } else {
                                handleInstantCheckIn(row);
                              }
                            }}
                            className="w-full max-w-[145px] whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-1.5 rounded-lg text-xs shadow-2xs inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <LogIn className="w-3.5 h-3.5 shrink-0" />
                            <span>Check-In</span>
                            <ShortcutBadge variant="outline" size="xs" className="bg-white/20 text-white border-white/30 text-[9px] py-0 px-1">
                              Enter
                            </ShortcutBadge>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenAssignModal(row);
                            }}
                            className="w-full max-w-[155px] whitespace-nowrap bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2 py-1.5 rounded-lg text-xs shadow-2xs inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
                          >
                            <Key className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                            <span>Assign Room &amp; In</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {/* -------------------------------------------------------------------
         * TAB B: IN-HOUSE STAYS TABLE
         * ------------------------------------------------------------------- */}
        {activeTab === 'inhouse' && (
          <table className="w-full table-fixed border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-[8%] py-2.5 px-2 whitespace-nowrap">Room #</th>
                <th className="w-[18%] py-2.5 px-2 whitespace-nowrap">Guest Profile</th>
                <th className="w-[12%] py-2.5 px-2 whitespace-nowrap">Check-in Date</th>
                <th className="w-[12%] py-2.5 px-2 whitespace-nowrap">Expected Checkout</th>
                <th className="w-[11%] py-2.5 px-2 text-right whitespace-nowrap">Folio Balance</th>
                <th className="w-[12%] py-2.5 px-2 whitespace-nowrap">Keycard Status</th>
                <th className="w-[10%] py-2.5 px-2 text-center whitespace-nowrap">Post Service</th>
                <th className="w-[8%] py-2.5 px-2 text-center whitespace-nowrap">Room Swap</th>
                <th className="w-[9%] py-2.5 px-2 text-center whitespace-nowrap">Folio Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInHouse.map((row, idx) => {
                const isSelected = activeLevel === 3 && selectedRowIndex === idx;
                return (
                  <tr
                    key={row.id}
                    ref={(el) => (tableRowRefs.current[idx] = el)}
                    onClick={() => {
                      setActiveLevel(3);
                      setSelectedRowIndex(idx);
                    }}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? `${FOCUS_TOKEN} bg-blue-50/90 border-l-4 border-l-blue-600 z-10 shadow-xs`
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    {/* Room # */}
                    <td className="py-2.5 px-2">
                      <div className="font-mono font-black text-slate-900 text-sm whitespace-nowrap">
                        Room {row.roomNumber}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate" title={row.roomType}>{row.roomType}</div>
                    </td>

                    {/* Guest Profile */}
                    <td className="py-2.5 px-2 min-w-0">
                      <div className="font-bold text-slate-900 flex items-center gap-1 min-w-0">
                        <span className="truncate" title={row.guestName}>{row.guestName}</span>
                        {row.vip && (
                          <span className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                            VIP
                          </span>
                        )}
                        {row.corporate && (
                          <span className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700">
                            CORP
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">{row.phone}</div>
                    </td>

                    {/* Check-in Date */}
                    <td className="py-2.5 px-2 text-slate-700 truncate">{row.checkInDate}</td>

                    {/* Expected Checkout */}
                    <td className="py-2.5 px-2 text-slate-700 font-medium truncate">{row.expectedCheckout}</td>

                    {/* Folio Balance */}
                    <td className="py-2.5 px-2 text-right whitespace-nowrap">
                      {row.folioBalance === 0 ? (
                        <span className="font-mono font-bold text-emerald-700">₹ 0 (Paid)</span>
                      ) : typeof row.folioBalance === 'number' ? (
                        <span className="font-mono font-bold text-rose-700">
                          Due: ₹ {row.folioBalance.toLocaleString('en-IN')}
                        </span>
                      ) : (
                        <span className="font-medium text-indigo-700 text-[11px]">{row.folioBalance}</span>
                      )}
                    </td>

                    {/* Keycard Status */}
                    <td className="py-2.5 px-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                          row.keycardStatus.includes('Active')
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        <Key className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{row.keycardStatus}</span>
                      </span>
                    </td>

                    {/* Post Room Service (F9) */}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModalItem(row);
                          setShowPostChargeModal(true);
                        }}
                        className="w-full max-w-[105px] whitespace-nowrap py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors shadow-2xs inline-flex items-center justify-center"
                      >
                        + Post POS
                      </button>
                    </td>

                    {/* Room Swap */}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveModalItem(row);
                          setShowRoomSwapModal(true);
                        }}
                        className="w-full max-w-[85px] whitespace-nowrap py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors shadow-2xs inline-flex items-center justify-center"
                      >
                        Swap
                      </button>
                    </td>

                    {/* Folio Actions */}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.print();
                        }}
                        className="w-full max-w-[90px] py-1.5 px-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 border border-slate-200/80 transition-colors inline-flex items-center justify-center gap-1 text-xs font-semibold"
                        title="Print Folio"
                      >
                        <Printer className="w-3.5 h-3.5 shrink-0" />
                        <span>Print</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* -------------------------------------------------------------------
         * TAB C: EXPECTED DEPARTURES (EXPRESS CHECK-OUT DESK)
         * ------------------------------------------------------------------- */}
        {activeTab === 'departures' && (
          <table className="w-full table-fixed border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-[8%] py-2.5 px-2 whitespace-nowrap">Room #</th>
                <th className="w-[18%] py-2.5 px-2 whitespace-nowrap">Guest Name</th>
                <th className="w-[11%] py-2.5 px-2 text-right whitespace-nowrap">Total Stay Bill</th>
                <th className="w-[12%] py-2.5 px-2 text-right whitespace-nowrap">Payments Received</th>
                <th className="w-[13%] py-2.5 px-2 text-right whitespace-nowrap">Outstanding Balance</th>
                <th className="w-[18%] py-2.5 px-2 text-center whitespace-nowrap">Minibar / F&B Verified</th>
                <th className="w-[20%] py-2.5 px-2 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDepartures.map((row, idx) => {
                const isSelected = activeLevel === 3 && selectedRowIndex === idx;
                return (
                  <tr
                    key={row.id}
                    ref={(el) => (tableRowRefs.current[idx] = el)}
                    onClick={() => {
                      setActiveLevel(3);
                      setSelectedRowIndex(idx);
                    }}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? `${FOCUS_TOKEN} bg-blue-50/90 border-l-4 border-l-blue-600 z-10 shadow-xs`
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    {/* Room # */}
                    <td className="py-2.5 px-2 font-mono font-black text-slate-900 text-sm whitespace-nowrap">
                      Room {row.roomNumber}
                    </td>

                    {/* Guest Name */}
                    <td className="py-2.5 px-2 min-w-0">
                      <div className="font-bold text-slate-900 flex items-center gap-1 min-w-0">
                        <span className="truncate" title={row.guestName}>{row.guestName}</span>
                        {row.vip && (
                          <span className="shrink-0 inline-flex items-center px-1 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                            VIP
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">{row.phone}</div>
                    </td>

                    {/* Total Stay Bill */}
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      ₹ {row.totalStayBill.toLocaleString('en-IN')}
                    </td>

                    {/* Payments Received */}
                    <td className="py-2.5 px-2 text-right font-mono font-medium text-emerald-700 whitespace-nowrap">
                      ₹ {row.paymentsReceived.toLocaleString('en-IN')}
                    </td>

                    {/* Outstanding Balance */}
                    <td className="py-2.5 px-2 text-right font-mono whitespace-nowrap">
                      {row.outstandingBalance === 0 ? (
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[11px]">
                          ₹ 0 (Cleared)
                        </span>
                      ) : (
                        <span className="text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 text-[11px]">
                          ₹ {row.outstandingBalance.toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>

                    {/* Minibar / F&B Verified */}
                    <td className="py-2.5 px-2 text-center whitespace-nowrap">
                      {row.minibarVerified ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Pending Check
                        </span>
                      )}
                    </td>

                    {/* Action Button: Express Checkout */}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExpressCheckout(row);
                        }}
                        className="w-full max-w-[190px] whitespace-nowrap bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1.5 rounded-lg text-xs shadow-2xs inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>Express Check-Out</span>
                        <ShortcutBadge variant="outline" size="xs" className="bg-white/20 text-white border-white/30">
                          F10
                        </ShortcutBadge>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* -------------------------------------------------------------------
         * TAB D: UNASSIGNED ROOMS
         * ------------------------------------------------------------------- */}
        {activeTab === 'unassigned' && (
          <table className="w-full table-fixed border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-[9%] py-2.5 px-2 whitespace-nowrap">Booking #</th>
                <th className="w-[19%] py-2.5 px-2 whitespace-nowrap">Guest Name</th>
                <th className="w-[13%] py-2.5 px-2 whitespace-nowrap">Room Type Booked</th>
                <th className="w-[13%] py-2.5 px-2 whitespace-nowrap">Dates / Nights</th>
                <th className="w-[6%] py-2.5 px-1.5 text-center whitespace-nowrap">Pax</th>
                <th className="w-[10%] py-2.5 px-2 text-right whitespace-nowrap">Tariff Total</th>
                <th className="w-[13%] py-2.5 px-2 whitespace-nowrap">Status</th>
                <th className="w-[17%] py-2.5 px-2 text-center whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {unassignedList.map((row, idx) => {
                const isSelected = activeLevel === 3 && selectedRowIndex === idx;
                return (
                  <tr
                    key={row.id}
                    ref={(el) => (tableRowRefs.current[idx] = el)}
                    onClick={() => {
                      setActiveLevel(3);
                      setSelectedRowIndex(idx);
                    }}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? `${FOCUS_TOKEN} bg-blue-50/90 border-l-4 border-l-blue-600 z-10 shadow-xs`
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-2.5 px-2 font-mono font-bold text-slate-900 truncate">{row.id}</td>
                    <td className="py-2.5 px-2 min-w-0">
                      <div className="font-bold text-slate-900 truncate" title={row.guestName}>{row.guestName}</div>
                      <div className="text-[10px] text-slate-400 font-mono truncate">{row.phone}</div>
                    </td>
                    <td className="py-2.5 px-2 text-slate-700 font-medium truncate" title={row.roomType}>{row.roomType}</td>
                    <td className="py-2.5 px-2 text-slate-700 truncate">{row.dates} ({row.nights}N)</td>
                    <td className="py-2.5 px-1.5 text-slate-600 text-center whitespace-nowrap">{row.pax}</td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      ₹ {row.tariffTotal.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                        <AlertCircle className="w-3 h-3 shrink-0" /> Needs Allocation
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAssignModal(row);
                        }}
                        className="w-full max-w-[160px] whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white font-bold px-2 py-1.5 rounded-lg text-xs shadow-2xs inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
                      >
                        <Key className="w-3.5 h-3.5 shrink-0" />
                        <span>Assign & Check-In</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        </div>
      </div>

      {/* =========================================================================
       * 4. BOTTOM FULL-WIDTH EXECUTIVE "GUEST & FOLIO OVERVIEW" (LEVEL 4 - PINNED h-56)
       * ========================================================================= */}
      <div className="h-56 flex-shrink-0 w-full bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs flex flex-col justify-between overflow-hidden">
        {/* Pinned Sub-Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Receipt className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider leading-none">
                Live Folio Overview &amp; Fast Desk Actions
              </h3>
              <span className="text-[9px] text-slate-400 font-mono">
                Synchronized with Selected Row • ↑↓ navigate rows
              </span>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            FOLIO #FOL-2026-9042 • READY
          </span>
        </div>

        {selectedGuestItem ? (
          <div className="grid grid-cols-12 gap-3 pt-2 items-center flex-1 min-h-0">
            {/* Left Section (4 Cols / ~30%): Guest Profile Snapshot */}
            <div className="col-span-4 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 h-full flex flex-col justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-xs flex-shrink-0">
                  {selectedGuestItem.guestName.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-slate-900 text-xs truncate flex items-center gap-1.5">
                    <span className="truncate">{selectedGuestItem.guestName}</span>
                    {selectedGuestItem.vip && (
                      <span className="px-1 py-0.2 rounded text-[8px] font-bold bg-amber-100 text-amber-800 flex-shrink-0">
                        VIP
                      </span>
                    )}
                    {selectedGuestItem.corporate && (
                      <span className="px-1 py-0.2 rounded text-[8px] font-bold bg-indigo-50 text-indigo-700 flex-shrink-0">
                        CORP
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{selectedGuestItem.phone}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-200/60">
                <span className="text-slate-500 flex items-center gap-1 truncate max-w-[140px]">
                  <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{selectedGuestItem.email || 'guest@email.com'}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 flex-shrink-0">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  {selectedGuestItem.idProof || 'Aadhaar Verified'}
                </span>
              </div>

              <div className="p-1.5 rounded-md bg-white border border-slate-200/90 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="font-bold text-slate-900 text-xs">
                    {selectedGuestItem.roomNumber
                      ? `Room ${selectedGuestItem.roomNumber}`
                      : selectedGuestItem.roomAssigned === 'Unassigned'
                      ? 'Room Pending'
                      : `Room ${selectedGuestItem.roomAssigned}`}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 text-[10px] truncate max-w-[90px]">{selectedGuestItem.roomType}</span>
                </div>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {selectedGuestItem.housekeepingStatus || 'Clean & Inspected'}
                </span>
              </div>
            </div>

            {/* Middle Section (5 Cols / ~45%): Live Folio Financial Grid */}
            <div className="col-span-5 p-2.5 rounded-lg border border-slate-200/90 h-full flex flex-col justify-between">
              <div className="text-[10px] font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>Live Folio Breakdown</span>
                <span className="text-emerald-700 font-mono text-[10px]">GST 12% INCLUDED</span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-xs pt-1">
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-100">
                  <span className="text-[9px] uppercase text-slate-400 font-semibold block leading-tight">Room Tariff</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">₹ 5,000</span>
                </div>
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-100">
                  <span className="text-[9px] uppercase text-slate-400 font-semibold block leading-tight">F&amp;B / POS</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">
                    ₹ {(1240 + (roomFolioCharges || []).filter(c => c.roomNumber === (selectedGuestItem?.roomNumber || selectedGuestItem?.roomAssigned || '102')).reduce((sum, c) => sum + (c.amount || 0), 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-100">
                  <span className="text-[9px] uppercase text-slate-400 font-semibold block leading-tight">Laundry</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">₹ 350</span>
                </div>
                <div className="p-1.5 rounded-md bg-slate-50 border border-slate-100">
                  <span className="text-[9px] uppercase text-slate-400 font-semibold block leading-tight">GST 12%</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">₹ 790</span>
                </div>
              </div>

              {/* Total Outstanding Bar */}
              <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-700 block leading-tight">
                    Total Outstanding Balance
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Guarantee: {selectedGuestItem.corporate ? 'Corporate Billing' : 'UPI Pre-Auth / Card Hold'}
                  </span>
                </div>
                <div className="text-xl font-black text-blue-700 font-mono">
                  ₹ {(7380 + (roomFolioCharges || []).filter(c => c.roomNumber === (selectedGuestItem?.roomNumber || selectedGuestItem?.roomAssigned || '102')).reduce((sum, c) => sum + (c.amount || 0), 0)).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Right Section (3 Cols / ~25%): Desk Fast Actions Stack (Level 4) */}
            <div className="col-span-3 h-full flex flex-col justify-between">
              {/* Quick Keycard Issue (Level 4 item 0) */}
              <button
                type="button"
                ref={(el) => (level4Refs.current[0] = el)}
                onClick={() => {
                  setActiveLevel(4);
                  setLevel4Idx(0);
                  setShowKeycardModal(true);
                }}
                className={`w-full font-bold py-2 px-2.5 rounded-lg text-xs flex items-center justify-between shadow-2xs transition-all cursor-pointer whitespace-nowrap ${
                  activeLevel === 4 && level4Idx === 0
                    ? `${FOCUS_TOKEN} bg-blue-700 text-white ring-offset-2`
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5" />
                  <span>Keycard Issue</span>
                </div>
                <ShortcutBadge variant="outline" size="xs" className="bg-white/20 text-white border-white/30 text-[9px]">
                  Ctrl+K
                </ShortcutBadge>
              </button>

              {/* Post Room Charge / POS (Level 4 item 1) */}
              <button
                type="button"
                ref={(el) => (level4Refs.current[1] = el)}
                onClick={() => {
                  setActiveLevel(4);
                  setLevel4Idx(1);
                  setShowPostChargeModal(true);
                }}
                className={`w-full font-bold py-2 px-2.5 rounded-lg text-xs flex items-center justify-between transition-all cursor-pointer shadow-2xs whitespace-nowrap ${
                  activeLevel === 4 && level4Idx === 1
                    ? `${FOCUS_TOKEN} bg-slate-100 text-blue-700 border-blue-500`
                    : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-slate-500" />
                  <span>Post Room Charge</span>
                </div>
                <ShortcutBadge variant="default" size="xs">
                  F9
                </ShortcutBadge>
              </button>

              {/* Print Folio / Bill (Level 4 item 2) */}
              <button
                type="button"
                ref={(el) => (level4Refs.current[2] = el)}
                onClick={() => {
                  setActiveLevel(4);
                  setLevel4Idx(2);
                  window.print();
                  notify('Sending Folio to printer...', 'info');
                }}
                className={`w-full font-bold py-2 px-2.5 rounded-lg text-xs flex items-center justify-between transition-all cursor-pointer shadow-2xs whitespace-nowrap ${
                  activeLevel === 4 && level4Idx === 2
                    ? `${FOCUS_TOKEN} bg-slate-100 text-blue-700 border-blue-500`
                    : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Folio / Bill</span>
                </div>
                <ShortcutBadge variant="default" size="xs">
                  Ctrl+P
                </ShortcutBadge>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 text-xs">
            Select a guest row from the table above to inspect live folio ledger
          </div>
        )}
      </div>

      {/* =========================================================================
       * 6. BUILT-IN OPERATIONAL MODALS (ACCESSIBLE VIA HOTKEYS)
       * ========================================================================= */}

      {/* MODAL 1: QUICK KEYCARD ISSUE (Ctrl + K) */}
      {showKeycardModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Quick Keycard Issue</h3>
                  <p className="text-[11px] text-slate-500">RFID Encoder Station 01 (Online)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-700 block">Target Room</span>
                  <span className="text-base font-black text-blue-900 font-mono">
                    Room {selectedGuestItem?.roomNumber || selectedGuestItem?.roomAssigned || '102'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Guest Name</span>
                  <span className="font-bold text-slate-800">{selectedGuestItem?.guestName || 'Amit Verma'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Number of Keys to Issue</label>
                <MoliaanSelect
                  value={keycardChoice}
                  onChange={(val) => setKeycardChoice(val)}
                  options={['1 Keycard (Primary)', '2 Keycards (Guest + Companion)']}
                  size="md"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">RFID Token UID</label>
                <input
                  type="text"
                  readOnly
                  value="RFID-9042-MOL-KEY-01"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-100 font-mono text-slate-600 text-xs"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Valid from Check-in until 11:00 AM on Checkout date.</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={handleExecuteKeycardIssue}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Encode & Issue Keycard (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: POST ROOM CHARGE / POS (F9) */}
      {showPostChargeModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Post Room Charge / POS</h3>
                  <p className="text-[11px] text-slate-500">Post service bill directly to guest folio</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                <span className="font-bold text-slate-800">
                  Target: Room {selectedGuestItem?.roomNumber || selectedGuestItem?.roomAssigned || '102'}
                </span>
                <span className="font-medium text-slate-600">{selectedGuestItem?.guestName}</span>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Department / Service</label>
                <MoliaanSelect
                  value={postChargeDept}
                  onChange={(val) => setPostChargeDept(val)}
                  options={[
                    'Restaurant (KOT)',
                    'In-Room Dining',
                    'Laundry & Dry Cleaning',
                    'Minibar Consumption',
                    'Spa & Wellness',
                  ]}
                  size="md"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Bill / KOT Ref #</label>
                  <input
                    type="text"
                    value={postChargeBillNo}
                    onChange={(e) => setPostChargeBillNo(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Amount (₹)</label>
                  <input
                    type="number"
                    value={postChargeAmount}
                    onChange={(e) => setPostChargeAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Notes / Description</label>
                <input
                  type="text"
                  value={postChargeNotes}
                  onChange={(e) => setPostChargeNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={handleExecutePostCharge}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              >
                Post Charge to Folio (Enter)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ROOM SWAP / SHIFT (F7) */}
      {showRoomSwapModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <ArrowRightLeft className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Room Swap / Shift</h3>
                  <p className="text-[11px] text-slate-500">Reassign room and flag old room for turnover</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Room</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    Room {activeModalItem?.roomNumber || activeModalItem?.roomAssigned || '102'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Guest</span>
                  <span className="font-bold text-slate-900 truncate block">
                    {activeModalItem?.guestName || 'Guest'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Destination Available Room</label>
                <MoliaanSelect
                  value={targetSwapRoom}
                  onChange={(val) => setTargetSwapRoom(val)}
                  options={readyAvailableRooms.map((roomId) => ({
                    value: roomId,
                    label: `Room ${roomId} (Clean & Ready)`,
                  }))}
                  size="md"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Reason for Room Shift</label>
                <MoliaanSelect
                  value={swapReason}
                  onChange={(val) => setSwapReason(val)}
                  options={[
                    'Guest Request (Quiet Room)',
                    'AC / Electrical Maintenance Issue',
                    'Complimentary Upgrade',
                    'Extended Stay Room Optimization',
                  ]}
                  size="md"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  Old Room {activeModalItem?.roomNumber || activeModalItem?.roomAssigned} will be marked Dirty for
                  Housekeeping.
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={handleExecuteRoomSwap}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Execute Room Swap (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: NIGHT AUDIT (F12) */}
      {showNightAuditModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">End-of-Day Night Audit</h3>
                  <p className="text-[11px] text-slate-400">Business Date Roll & Financial Ledger Close</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-white flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-amber-400 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Business Date</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">17 Oct 2026</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-600 block">New Business Date</span>
                  <span className="font-mono font-bold text-blue-700 text-sm">18 Oct 2026</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
                  Night Audit Pre-flight Checks:
                </span>
                <div className="p-2.5 rounded-xl border border-slate-200 space-y-1.5 text-slate-700 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span>Pending Checkouts:</span>
                    <span className="font-bold text-emerald-700">0 Blocking (Cleared)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>In-House Rooms to Post Room Tariffs:</span>
                    <span className="font-bold text-blue-700 font-mono">42 Rooms</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Front Desk Cashier Drawer Verified:</span>
                    <span className="font-bold text-slate-900 font-mono">₹ 84,500</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Clicking confirm will freeze all today's cash entries, post midnight room charges & GST across 42
                active folios, and update the operational date.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={handleExecuteNightAudit}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-amber-400 focus:outline-none transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Run Night Audit & Roll Date (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: CHECK-IN & COLLECT PAYMENT */}
      {showCollectPaymentModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Check-In & Collect Payment</h3>
                  <p className="text-[11px] text-slate-500">Collect pending balance before issuing room key</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-rose-700 block">Balance to Collect</span>
                  <span className="text-xl font-black text-rose-900 font-mono">
                    ₹ {Number(activeModalItem?.balanceDue || 5000).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Room Assigned</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">
                    Room {activeModalItem?.roomAssigned}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Payment Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Card', 'Cash'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCollectPaymentMode(m)}
                      className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                        collectPaymentMode === m
                          ? 'bg-blue-50 border-blue-400 text-blue-700 ring-1 ring-blue-400'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={handleCompleteCollectAndCheckIn}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 focus:outline-none transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Collect & Check-In (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: ASSIGN ROOM & CHECK-IN */}
      {showAssignRoomModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shadow-xs">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Assign Room & Check-In</h3>
                  <p className="text-[11px] text-slate-500">Select clean ready room from inventory</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">{activeModalItem?.guestName}</div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    Needs Room Allocation
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                  <span>Type Booked: <strong className="text-slate-800">{activeModalItem?.roomType}</strong></span>
                  <span>•</span>
                  <span>Duration: <strong className="text-slate-800">{activeModalItem?.nights} Nights</strong></span>
                  <span>•</span>
                  <span>Tariff: <strong className="text-slate-800 font-mono">₹ {activeModalItem?.tariffTotal?.toLocaleString('en-IN')}</strong></span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 block">Allocate Available Room</label>
                  <button
                    type="button"
                    onClick={() => {
                      closeAllModals();
                      navigate('/rooms');
                    }}
                    className="text-[11px] font-semibold text-purple-600 hover:text-purple-800 flex items-center gap-1 cursor-pointer"
                  >
                    <LayoutGrid className="w-3 h-3" />
                    <span>View Room Rack (Alt+4)</span>
                  </button>
                </div>
                <MoliaanSelect
                  value={assignedRoomChoice}
                  onChange={(val) => setAssignedRoomChoice(val)}
                  options={readyAvailableRooms.map((roomId) => ({
                    value: roomId,
                    label: `Room ${roomId} • Clean & Inspected Ready`,
                  }))}
                  size="md"
                />
              </div>

              {/* Quick Pick Clean Room Chips */}
              <div className="space-y-1 pt-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Quick Pick Clean Room
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {readyAvailableRooms.slice(0, 6).map((roomId) => (
                    <button
                      key={roomId}
                      type="button"
                      onClick={() => setAssignedRoomChoice(roomId)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                        assignedRoomChoice === roomId
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      Room {roomId}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={handleCompleteAssignAndCheckIn}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Assign & Check-In (Enter)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: EXPRESS WALK-IN GUEST (F4) */}
      {showWalkInModal && (
        <div
          onClick={closeAllModals}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            ref={modalContainerRef}
            onClick={(e) => e.stopPropagation()}
            data-form-container="true"
            onKeyDown={handleFormKeyDown}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Express Walk-In Check-In</h3>
                  <p className="text-[11px] text-slate-500">Quick desk check-in without prior booking</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <p className="text-slate-600">
                To capture full KYC, ID proof upload, rate plan discounts, and dynamic billing guarantees:
              </p>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                <span className="font-bold block">Recommended:</span>
                <span className="text-[11px]">Use the 6-step New Reservation Wizard for complete folio accuracy.</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeAllModals}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none"
              >
                Cancel (Esc)
              </button>
              <button
                ref={modalPrimaryBtnRef}
                type="button"
                onClick={() => {
                  closeAllModals();
                  navigate('/new-reservation');
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              >
                <span>Launch Reservation Wizard (F2)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FrontDeskPage;
