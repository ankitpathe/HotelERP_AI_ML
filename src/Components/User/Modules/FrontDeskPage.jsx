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

export const FrontDeskPage = ({
  isModal = false,
  isModalView = false,
  isEmbedded = false,
  onClose = null,
  searchQuery: propSearchQuery = null,
  onSearchQueryChange = null,
  onFocusSearch = null,
  ...props
} = {}) => {
  const isEmbeddedMode = Boolean(isEmbedded || props.isEmbedded);
  const isModalMode = Boolean(!isEmbeddedMode && (isModal || isModalView || props.isModal || props.isModalView));
  const navigate = useNavigate();
  const { notify, checkInGuest, checkOutGuest, roomSwap, rooms, roomFolioCharges = [] } = useHotelContext();

  // Active Workspace Tab: 'arrivals' | 'inhouse' | 'departures' | 'unassigned'
  const [activeTab, setActiveTab] = useState('arrivals');

  // Search & Filter State (Unified with Top Hero Search)
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const searchQuery = propSearchQuery !== null && propSearchQuery !== undefined ? propSearchQuery : localSearchQuery;
  const setSearchQuery = onSearchQueryChange || setLocalSearchQuery;
  const [quickFilter, setQuickFilter] = useState('ALL'); // 'ALL' | 'DIRECT' | 'CORP' | 'OTA' | 'VIP' | 'Due'
  const arrivalsBookingTypeFilter = quickFilter;
  const setArrivalsBookingTypeFilter = setQuickFilter;
  const [showMoreActions, setShowMoreActions] = useState(false);

  const FILTER_TYPE_OPTIONS = useMemo(() => [
    { value: 'ALL', label: 'All Bookings' },
    { value: 'DIRECT', label: 'Direct Walk-In' },
    { value: 'CORP', label: 'Corporate Accounts' },
    { value: 'OTA', label: 'Online Channels (OTAs)' },
    { value: 'VIP', label: 'VIP Only' },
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
  // FILTERED TAB DATA PIPELINES (Bound to Unified Search & Category Filter)
  // -------------------------------------------------------------------------
  const matchFilter = useCallback((item) => {
    if (quickFilter === 'ALL' || quickFilter === 'All') return true;
    if (quickFilter === 'CORP' || quickFilter === 'Corporate') return Boolean(item.corporate);
    if (quickFilter === 'DIRECT') return !item.corporate && item.bookingSource !== 'OTA' && item.source !== 'OTA';
    if (quickFilter === 'OTA') return item.bookingSource === 'OTA' || item.source === 'OTA' || item.channel === 'OTA';
    if (quickFilter === 'VIP') return Boolean(item.vip);
    if (quickFilter === 'Due') {
      const bal = item.balanceDue ?? item.folioBalance ?? item.outstandingBalance ?? 0;
      return typeof bal === 'string' ? bal.toLowerCase().includes('due') || bal.toLowerCase().includes('bill') : bal > 0;
    }
    return true;
  }, [quickFilter]);

  const filteredArrivals = useMemo(() => {
    return arrivalsList.filter((item) => {
      if (!matchFilter(item)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          (item.phone && item.phone.toLowerCase().includes(q)) ||
          (item.roomAssigned && item.roomAssigned.toLowerCase().includes(q)) ||
          (item.roomType && item.roomType.toLowerCase().includes(q)) ||
          (item.email && item.email.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [arrivalsList, matchFilter, searchQuery]);

  const filteredInHouse = useMemo(() => {
    return inHouseList.filter((item) => {
      if (!matchFilter(item)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          (item.roomNumber && item.roomNumber.toLowerCase().includes(q)) ||
          (item.phone && item.phone.toLowerCase().includes(q)) ||
          (item.id && item.id.toLowerCase().includes(q)) ||
          (item.roomType && item.roomType.toLowerCase().includes(q)) ||
          (item.email && item.email.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [inHouseList, matchFilter, searchQuery]);

  const filteredDepartures = useMemo(() => {
    return departuresList.filter((item) => {
      if (!matchFilter(item)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          (item.roomNumber && item.roomNumber.toLowerCase().includes(q)) ||
          (item.phone && item.phone.toLowerCase().includes(q)) ||
          (item.id && item.id.toLowerCase().includes(q)) ||
          (item.roomType && item.roomType.toLowerCase().includes(q)) ||
          (item.email && item.email.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [departuresList, matchFilter, searchQuery]);

  const unassignedList = useMemo(() => {
    return arrivalsList.filter((item) => {
      const isUnassigned = item.roomAssigned === 'Unassigned' || item.status === 'Needs Room';
      if (!isUnassigned) return false;
      if (!matchFilter(item)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.guestName.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          (item.phone && item.phone.toLowerCase().includes(q)) ||
          (item.roomAssigned && item.roomAssigned.toLowerCase().includes(q)) ||
          (item.roomType && item.roomType.toLowerCase().includes(q)) ||
          (item.email && item.email.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [arrivalsList, matchFilter, searchQuery]);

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
        if (onFocusSearch) {
          onFocusSearch();
        }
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

      // Quick Tab Switch via Alt + 1/2/3/4 or Ctrl + 1/2/3/4
      if ((e.altKey || e.ctrlKey) && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        const tabKeys = ['arrivals', 'inhouse', 'departures', 'unassigned'];
        const tabIdx = Number(e.key) - 1;
        setActiveTab(tabKeys[tabIdx]);
        setActiveLevel(2);
        setLevel2Idx(tabIdx);
        return;
      }

      // 3. ArrowDown: Step-by-Step Transition Through Vertical Hierarchy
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

          if (activeLevel === 2) {
            setActiveLevel(3);
            setSelectedRowIndex(0);
            autoScrollActiveElement(3, 0);
          } else if (activeLevel === 3) {
            if (selectedRowIndex < currentActiveList.length - 1) {
              const nextIdx = selectedRowIndex + 1;
              setSelectedRowIndex(nextIdx);
              autoScrollActiveElement(3, nextIdx);
            }
          }
          return;
        }
      }

      // 4. ArrowUp: Reverse Transition Back Up to Header / Tabs
      if (e.key === 'ArrowUp') {
        if (!isInput) {
          e.preventDefault();

          if (activeLevel === 3) {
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
          }
          return;
        }
      }

      // 5. ArrowLeft / ArrowRight: Horizontal Sibling Traversal within Active Level
      if (!isInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;

        if (activeLevel === 2) {
          const next = (level2Idx + delta + 4) % 4;
          setLevel2Idx(next);
          const tabs = ['arrivals', 'inhouse', 'departures', 'unassigned'];
          setActiveTab(tabs[next]);
          autoScrollActiveElement(2, next);
        }
        return;
      }

      // 6. Enter on Active Element
      if (!isInput && e.key === 'Enter') {
        e.preventDefault();

        if (activeLevel === 2) {
          const tabs = ['arrivals', 'inhouse', 'departures', 'unassigned'];
          setActiveTab(tabs[level2Idx]);
        } else if (activeLevel === 3) {
          // Trigger primary action on the active table row
          if (!selectedGuestItem) return;

          if (activeTab === 'arrivals') {
            if (selectedGuestItem.roomAssigned === 'Unassigned') {
              handleOpenAssignModal(selectedGuestItem);
            } else if (selectedGuestItem.actionType === 'CHECKIN_COLLECT') {
              handleOpenCollectModal(selectedGuestItem);
            } else {
              handleInstantCheckIn(selectedGuestItem);
            }
          } else if (activeTab === 'departures') {
            handleExpressCheckout(selectedGuestItem);
          } else if (activeTab === 'unassigned') {
            handleOpenAssignModal(selectedGuestItem);
          } else if (activeTab === 'inhouse') {
            setActiveModalItem(selectedGuestItem);
            setShowPostChargeModal(true);
          }
        }
        return;
      }

      // 7. Escape: Clear search, blur, or close modal if rendered as modal
      if (e.key === 'Escape') {
        if (showMoreActions) {
          e.preventDefault();
          setShowMoreActions(false);
          return;
        }
        if (searchQuery) {
          e.preventDefault();
          setSearchQuery('');
          return;
        }
        if (isInput) {
          e.preventDefault();
          activeEl.blur();
          setActiveLevel(3);
          return;
        }
        if (isModal && onClose) {
          e.preventDefault();
          onClose();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [
    isAnyModalOpen,
    activeLevel,
    level2Idx,
    selectedRowIndex,
    isModal,
    onClose,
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
      className={`${
        isEmbeddedMode
          ? 'h-full w-full bg-transparent p-0 gap-2'
          : isModalMode
          ? 'h-full w-full bg-[#f8fafc] p-3 gap-2'
          : '-m-5 h-[calc(100vh-4rem)] bg-[#f8fafc] p-3 gap-2'
      } overflow-hidden flex flex-col justify-between font-sans select-none`}
    >
      {/* =========================================================================
       * 1. OPERATIONAL CONTROL HEADER & CLEAN SUMMARY (LEVEL 1)
       * ========================================================================= */}
      {!isEmbeddedMode && (
        <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
          {/* Left: Title & Shift Metrics */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs shrink-0">
              <Building2 className="w-4 h-4 stroke-[2.3]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">
                  Guest Arrivals &amp; Bookings
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Desk
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1 font-medium">
                <span>Daily in-house guests and arrivals roster</span>
                <span className="text-slate-300">•</span>
                <span>In-House: <strong className="text-slate-800 font-mono">42/60</strong> (70%)</span>
                <span className="text-slate-300">•</span>
                <span>Shift Cash: <strong className="text-slate-800 font-mono">₹ 84,500</strong></span>
              </div>
            </div>
          </div>

          {/* Right: Close button when rendered inside modal */}
          {isModalMode && (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
              <kbd className="bg-white border border-slate-300 text-[10px] font-bold text-slate-600 px-1.5 py-0.2 rounded shadow-2xs">
                Esc
              </kbd>
            </button>
          )}
        </div>
      )}

      {/* =========================================================================
       * 2. QUEUE TABS & FILTER STRIP (LEVEL 2)
       * ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-2.5 shrink-0">
        {/* Left: 4 Segmented Capsule Tabs (Alt+1 to Alt+4) */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'arrivals', label: 'Expected Arrivals', count: filteredArrivals.length, icon: LogIn, alt: 'Alt+1' },
            { id: 'inhouse', label: 'In-House Stays', count: filteredInHouse.length, icon: BedDouble, alt: 'Alt+2' },
            { id: 'departures', label: 'Expected Departures', count: filteredDepartures.length, icon: LogOut, alt: 'Alt+3' },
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

        {/* Right: Filter Type Custom MoliaanSelect (Without Duplicate Search Bar) */}
        <div className="w-40 shrink-0">
          <MoliaanSelect
            value={arrivalsBookingTypeFilter}
            onChange={setArrivalsBookingTypeFilter}
            options={FILTER_TYPE_OPTIONS}
            size="sm"
          />
        </div>
      </div>

      {/* =========================================================================
       * 3. MAIN OPERATIONAL TABLE (LEVEL 3)
       * ========================================================================= */}
      <div className="flex-1 min-h-0 w-full bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden flex flex-col">
        <div className="overflow-y-auto overflow-x-hidden flex-1 min-h-0 w-full">
          {/* -------------------------------------------------------------------
           * TAB A: EXPECTED ARRIVALS QUEUE
           * ------------------------------------------------------------------- */}
          {activeTab === 'arrivals' && (
            <table className="w-full table-fixed border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="w-[11%] py-2.5 px-3 whitespace-nowrap">ROOM #</th>
                  <th className="w-[18%] py-2.5 px-3 whitespace-nowrap">GUEST NAME &amp; PHONE</th>
                  <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECK-IN</th>
                  <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECKOUT</th>
                  <th className="w-[15%] py-2.5 px-3 whitespace-nowrap">ROOM BILL / BALANCE</th>
                  <th className="w-[10%] py-2.5 px-3 whitespace-nowrap">KEYCARD</th>
                  <th className="w-[22%] py-2.5 px-3 text-right whitespace-nowrap">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredArrivals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-400">
                      No expected arrivals match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredArrivals.map((row, idx) => {
                    const isSelected = activeLevel === 3 && selectedRowIndex === idx;
                    const isUnassigned = row.roomAssigned === 'Unassigned' || row.status === 'Needs Room';
                    const dates = (row.dates || '').split(' - ');
                    const checkInDate = dates[0] || row.dates || 'Today';
                    const checkOutDate = dates[1] || 'Upcoming';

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
                        {/* 1. ROOM # */}
                        <td className="py-2.5 px-3">
                          {isUnassigned ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                              <AlertCircle className="w-3 h-3 shrink-0" /> Needs Room
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span className="font-mono font-bold text-slate-900 text-xs">
                                Room {row.roomAssigned}
                              </span>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400 truncate mt-0.5" title={row.roomType}>
                            {row.roomType}
                          </div>
                        </td>

                        {/* 2. GUEST NAME & PHONE */}
                        <td className="py-2.5 px-3 min-w-0">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5 min-w-0">
                            <span className="truncate" title={row.guestName}>{row.guestName}</span>
                            {row.vip && (
                              <span className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                <Crown className="w-2.5 h-2.5" /> VIP
                              </span>
                            )}
                            {row.corporate && (
                              <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                CORP
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                            {row.phone}
                          </div>
                        </td>

                        {/* 3. CHECK-IN DATE & TIME */}
                        <td className="py-2.5 px-3 min-w-0">
                          <div className="font-medium text-slate-800 text-xs truncate">{checkInDate}</div>
                          <div className="text-[10px] text-slate-400 font-mono truncate">Expected 02:00 PM</div>
                        </td>

                        {/* 4. CHECKOUT DATE */}
                        <td className="py-2.5 px-3 min-w-0">
                          <div className="font-medium text-slate-800 text-xs truncate">{checkOutDate}</div>
                          <div className="text-[10px] text-slate-400 font-mono truncate">{row.nights} Nights • {row.pax}</div>
                        </td>

                        {/* 5. ROOM BILL / BALANCE */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-mono text-xs font-bold text-slate-900">
                            ₹ {row.tariffTotal?.toLocaleString('en-IN')}
                          </div>
                          <div className="mt-0.5">
                            {row.balanceDue === 0 ? (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 font-mono">
                                ₹ {typeof row.advancePaid === 'number' ? row.advancePaid.toLocaleString('en-IN') : row.advancePaid} Paid • ₹ 0 Due
                              </span>
                            ) : typeof row.balanceDue === 'number' ? (
                              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200 font-mono">
                                ₹ {typeof row.advancePaid === 'number' ? row.advancePaid.toLocaleString('en-IN') : 0} Paid • ₹ {row.balanceDue.toLocaleString('en-IN')} Due
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200">
                                {row.balanceDue}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 6. KEYCARD */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                            <Key className="w-2.5 h-2.5 shrink-0" />
                            <span>Not Issued</span>
                          </span>
                        </td>

                        {/* 7. ACTIONS */}
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {!isUnassigned ? (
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
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg text-xs shadow-2xs inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                              >
                                <LogIn className="w-3.5 h-3.5 shrink-0" />
                                <span>Check-In</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenAssignModal(row);
                                }}
                                className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-2.5 py-1 rounded-lg text-xs shadow-2xs inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                              >
                                <Key className="w-3.5 h-3.5 shrink-0" />
                                <span>Assign Room</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveModalItem(row);
                                setShowPostChargeModal(true);
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2 py-1 rounded-lg text-xs inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                              title="Add Food Bill"
                            >
                              <UtensilsCrossed className="w-3 h-3 text-slate-500" />
                              <span>+ Food</span>
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.print();
                                notify(`Printing Reservation Voucher for ${row.guestName}`, 'info');
                              }}
                              className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center justify-center cursor-pointer shrink-0"
                              title="Print Bill"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          </div>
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
        {/* -------------------------------------------------------------------
         * TAB B: IN-HOUSE STAYS TABLE
         * ------------------------------------------------------------------- */}
        {activeTab === 'inhouse' && (
          <table className="w-full table-fixed border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-[11%] py-2.5 px-3 whitespace-nowrap">ROOM #</th>
                <th className="w-[18%] py-2.5 px-3 whitespace-nowrap">GUEST NAME &amp; PHONE</th>
                <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECK-IN</th>
                <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECKOUT</th>
                <th className="w-[15%] py-2.5 px-3 whitespace-nowrap">ROOM BILL / BALANCE</th>
                <th className="w-[10%] py-2.5 px-3 whitespace-nowrap">KEYCARD</th>
                <th className="w-[22%] py-2.5 px-3 text-right whitespace-nowrap">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInHouse.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    No in-house guests match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredInHouse.map((row, idx) => {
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
                      {/* 1. ROOM # */}
                      <td className="py-2.5 px-3">
                        <div className="font-mono font-black text-slate-900 text-xs whitespace-nowrap">
                          Room {row.roomNumber}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5" title={row.roomType}>
                          {row.roomType}
                        </div>
                      </td>

                      {/* 2. GUEST NAME & PHONE */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5 min-w-0">
                          <span className="truncate" title={row.guestName}>{row.guestName}</span>
                          {row.vip && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                              VIP
                            </span>
                          )}
                          {row.corporate && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700">
                              CORP
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                          {row.phone}
                        </div>
                      </td>

                      {/* 3. CHECK-IN DATE & TIME */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-medium text-slate-800 text-xs truncate">{row.checkInDate}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">Checked-In</div>
                      </td>

                      {/* 4. CHECKOUT DATE */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-medium text-slate-800 text-xs truncate">{row.expectedCheckout}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">Scheduled Departure</div>
                      </td>

                      {/* 5. ROOM BILL / BALANCE */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-bold text-slate-900">
                          ₹ {(row.totalBill || 11000).toLocaleString('en-IN')}
                        </div>
                        <div className="mt-0.5">
                          {row.folioBalance === 0 ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 font-mono">
                              ₹ {(row.paymentsReceived || row.totalBill || 11000).toLocaleString('en-IN')} Paid • ₹ 0 Due
                            </span>
                          ) : typeof row.folioBalance === 'number' ? (
                            <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200 font-mono">
                              ₹ {(row.paymentsReceived || 0).toLocaleString('en-IN')} Paid • ₹ {row.folioBalance.toLocaleString('en-IN')} Due
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200">
                              {row.folioBalance}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 6. KEYCARD */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                            (row.keycardStatus || '').includes('Active')
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          <Key className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{row.keycardStatus || 'Active Key'}</span>
                        </span>
                      </td>

                      {/* 7. ACTIONS */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModalItem(row);
                              setShowPostChargeModal(true);
                            }}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold px-2 py-1 rounded-lg text-xs inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                            title="Add Food Bill"
                          >
                            <UtensilsCrossed className="w-3 h-3 text-blue-600" />
                            <span>+ Food</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModalItem(row);
                              setShowRoomSwapModal(true);
                            }}
                            className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold px-2 py-1 rounded-lg text-xs inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                            title="Shift Room"
                          >
                            <ArrowRightLeft className="w-3 h-3 text-purple-600" />
                            <span>Shift Room</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.print();
                              notify(`Printing Room Bill for ${row.guestName}`, 'info');
                            }}
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center justify-center cursor-pointer shrink-0"
                            title="Print Bill"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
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
                <th className="w-[11%] py-2.5 px-3 whitespace-nowrap">ROOM #</th>
                <th className="w-[18%] py-2.5 px-3 whitespace-nowrap">GUEST NAME &amp; PHONE</th>
                <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECK-IN</th>
                <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECKOUT</th>
                <th className="w-[15%] py-2.5 px-3 whitespace-nowrap">ROOM BILL / BALANCE</th>
                <th className="w-[10%] py-2.5 px-3 whitespace-nowrap">KEYCARD</th>
                <th className="w-[22%] py-2.5 px-3 text-right whitespace-nowrap">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDepartures.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    No expected departures match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredDepartures.map((row, idx) => {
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
                      {/* 1. ROOM # */}
                      <td className="py-2.5 px-3">
                        <div className="font-mono font-black text-slate-900 text-xs whitespace-nowrap">
                          Room {row.roomNumber}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5" title={row.roomType}>
                          {row.roomType}
                        </div>
                      </td>

                      {/* 2. GUEST NAME & PHONE */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5 min-w-0">
                          <span className="truncate" title={row.guestName}>{row.guestName}</span>
                          {row.vip && (
                            <span className="shrink-0 inline-flex items-center px-1 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                              VIP
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                          {row.phone}
                        </div>
                      </td>

                      {/* 3. CHECK-IN DATE & TIME */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-medium text-slate-800 text-xs truncate">Check-in Completed</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">
                          Minibar: {row.minibarVerified ? 'Verified' : 'Pending Check'}
                        </div>
                      </td>

                      {/* 4. CHECKOUT DATE */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-medium text-slate-800 text-xs truncate">Today, {row.checkOutTime}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">Turnover Pending</div>
                      </td>

                      {/* 5. ROOM BILL / BALANCE */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-bold text-slate-900">
                          ₹ {row.totalStayBill?.toLocaleString('en-IN')}
                        </div>
                        <div className="mt-0.5">
                          {row.outstandingBalance === 0 ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 font-mono">
                              ₹ {row.paymentsReceived?.toLocaleString('en-IN')} Paid • ₹ 0 Due
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200 font-mono">
                              ₹ {row.paymentsReceived?.toLocaleString('en-IN')} Paid • ₹ {row.outstandingBalance?.toLocaleString('en-IN')} Due
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 6. KEYCARD */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Key className="w-2.5 h-2.5 shrink-0" />
                          <span>Card In-Hand</span>
                        </span>
                      </td>

                      {/* 7. ACTIONS */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExpressCheckout(row);
                            }}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded-lg text-xs shadow-2xs inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <LogOut className="w-3.5 h-3.5 shrink-0" />
                            <span>Check-Out</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModalItem(row);
                              setShowPostChargeModal(true);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2 py-1 rounded-lg text-xs inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                            title="Add Food Bill"
                          >
                            <UtensilsCrossed className="w-3 h-3 text-slate-500" />
                            <span>+ Food</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.print();
                              notify(`Printing Final Folio Bill for ${row.guestName}`, 'info');
                            }}
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center justify-center cursor-pointer shrink-0"
                            title="Print Bill"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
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
                <th className="w-[11%] py-2.5 px-3 whitespace-nowrap">ROOM #</th>
                <th className="w-[18%] py-2.5 px-3 whitespace-nowrap">GUEST NAME &amp; PHONE</th>
                <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECK-IN</th>
                <th className="w-[12%] py-2.5 px-3 whitespace-nowrap">CHECKOUT</th>
                <th className="w-[15%] py-2.5 px-3 whitespace-nowrap">ROOM BILL / BALANCE</th>
                <th className="w-[10%] py-2.5 px-3 whitespace-nowrap">KEYCARD</th>
                <th className="w-[22%] py-2.5 px-3 text-right whitespace-nowrap">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {unassignedList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    All bookings have rooms assigned. No pending allocations.
                  </td>
                </tr>
              ) : (
                unassignedList.map((row, idx) => {
                  const isSelected = activeLevel === 3 && selectedRowIndex === idx;
                  const dates = (row.dates || '').split(' - ');
                  const checkInDate = dates[0] || row.dates || 'Upcoming';
                  const checkOutDate = dates[1] || 'Upcoming';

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
                      {/* 1. ROOM # */}
                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                          <AlertCircle className="w-3 h-3 shrink-0" /> Needs Allocation
                        </span>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5" title={row.roomType}>
                          {row.roomType}
                        </div>
                      </td>

                      {/* 2. GUEST NAME & PHONE */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-bold text-slate-900 truncate" title={row.guestName}>
                          {row.guestName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                          {row.phone}
                        </div>
                      </td>

                      {/* 3. CHECK-IN DATE & TIME */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-medium text-slate-800 text-xs truncate">{checkInDate}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">Booking #{row.id}</div>
                      </td>

                      {/* 4. CHECKOUT DATE */}
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="font-medium text-slate-800 text-xs truncate">{checkOutDate}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate">{row.nights} Nights • {row.pax}</div>
                      </td>

                      {/* 5. ROOM BILL / BALANCE */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-bold text-slate-900">
                          ₹ {row.tariffTotal?.toLocaleString('en-IN')}
                        </div>
                        <div className="mt-0.5">
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200 font-mono">
                            ₹ 0 Paid • ₹ {row.tariffTotal?.toLocaleString('en-IN')} Due
                          </span>
                        </div>
                      </td>

                      {/* 6. KEYCARD */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                          <Key className="w-2.5 h-2.5 shrink-0" />
                          <span>Pending Room</span>
                        </span>
                      </td>

                      {/* 7. ACTIONS */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenAssignModal(row);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-2.5 py-1 rounded-lg text-xs shadow-2xs inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <Key className="w-3.5 h-3.5 shrink-0" />
                            <span>Assign Room</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.print();
                              notify(`Printing Booking Voucher for ${row.guestName}`, 'info');
                            }}
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center justify-center cursor-pointer shrink-0"
                            title="Print Bill"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
        </div>
      </div>

      {/* =========================================================================
       * 4. BOTTOM KEYBOARD SHORTCUTS & STATUS STRIP
       * ========================================================================= */}
      {!isEmbeddedMode && (
        <div className="bg-white border border-slate-200/90 rounded-xl px-4 py-2 text-[11px] text-slate-500 flex items-center justify-between shrink-0 shadow-2xs font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] text-slate-700 font-bold">↑↓</kbd> Navigate Rows
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] text-slate-700 font-bold">Alt+1..4</kbd> Switch Tabs
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] text-slate-700 font-bold">F5</kbd> Search
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] text-slate-700 font-bold">Enter</kbd> Primary Action
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-[10px] text-slate-700 font-bold">Ctrl+P</kbd> Print Bill
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px]">
            <span>Selected: <strong className="text-slate-700 font-bold">{selectedGuestItem ? `${selectedGuestItem.guestName} (${selectedGuestItem.roomNumber ? 'Room ' + selectedGuestItem.roomNumber : selectedGuestItem.roomAssigned ? 'Room ' + selectedGuestItem.roomAssigned : selectedGuestItem.id})` : 'None'}</strong></span>
          </div>
        </div>
      )}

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
