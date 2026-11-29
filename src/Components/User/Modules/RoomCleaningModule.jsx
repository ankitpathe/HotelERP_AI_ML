import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import MobileHeroSection from '../../Common/MobileHeroSection';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  UserCheck,
  Check,
  X,
  User,
  RefreshCw,
  Plus,
  Wrench,
  Play,
  RotateCcw,
  Download,
  Printer,
  ShieldCheck,
  Search,
  Flame,
  Package,
  Lock
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';
import { getStoredInventory, saveStoredInventory } from '../../../Services/stockTransactionService.js';

/* =========================================================================
 * INITIAL AUTHENTIC ROOMS DATASET (Across All 5 Floors: Ground to 4th)
 * Strict PMS Semantic Statuses:
 * 'Clean' | 'Dirty' | 'In Progress' | 'Inspection' | 'Out of Order'
 * ========================================================================= */
const INITIAL_ROOMS_DATA = [
  // Ground Floor
  {
    roomNo: 'G01',
    roomType: 'Standard Garden Room',
    floor: 'Ground Floor',
    guest: 'Rajesh Mehra',
    checkinId: 'CHK-1019',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Dirty',
    assignedTo: 'Sunita Devi',
    priority: 'Urgent Checkout',
    lastCleaned: '17 Sep 03:30 PM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: 'G02',
    roomType: 'Standard Garden Room',
    floor: 'Ground Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Clean',
    assignedTo: 'Rameshwar',
    priority: 'Regular',
    lastCleaned: '18 Sep 09:15 AM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: 'G03',
    roomType: 'Executive Suite',
    floor: 'Ground Floor',
    guest: 'Ananya Roy',
    checkinId: 'CHK-1020',
    checkout: '19 Sep 2026 12:00 PM',
    status: 'In Progress',
    assignedTo: 'Pooja',
    priority: 'Regular',
    lastCleaned: '17 Sep 10:00 AM',
    startedAt: Date.now() - 18 * 60 * 1000,
    completedAt: null
  },

  // 1st Floor
  {
    roomNo: '101',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    guest: 'Rahul Mehta',
    checkinId: 'CHK-1023',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Dirty',
    assignedTo: 'Sunita Devi',
    priority: 'Urgent Checkout',
    lastCleaned: '17 Sep 02:30 PM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '102',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    guest: 'Priya Sharma',
    checkinId: 'CHK-1024',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Clean',
    assignedTo: 'Rameshwar',
    priority: 'Regular',
    lastCleaned: '18 Sep 10:15 AM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '103',
    roomType: 'Suite',
    floor: '1st Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Dirty',
    assignedTo: 'Sunita Devi',
    priority: 'Urgent Checkout',
    lastCleaned: '17 Sep 11:20 AM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '104',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    guest: 'Amit Verma',
    checkinId: 'CHK-1025',
    checkout: '19 Sep 2026 11:00 AM',
    status: 'In Progress',
    assignedTo: 'Pooja',
    priority: 'Regular',
    lastCleaned: '-',
    startedAt: Date.now() - 24 * 60 * 1000,
    completedAt: null
  },
  {
    roomNo: '105',
    roomType: 'Standard Room',
    floor: '1st Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Clean',
    assignedTo: 'Rameshwar',
    priority: 'Regular',
    lastCleaned: '18 Sep 09:45 AM',
    startedAt: null,
    completedAt: null
  },

  // 2nd Floor
  {
    roomNo: '201',
    roomType: 'Suite',
    floor: '2nd Floor',
    guest: 'Neha Gupta',
    checkinId: 'CHK-1026',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Inspection',
    assignedTo: 'Suresh',
    priority: 'VIP Arrival',
    lastCleaned: '18 Sep 12:10 PM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '202',
    roomType: 'Deluxe Room',
    floor: '2nd Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Dirty',
    assignedTo: 'Sunita Devi',
    priority: 'Regular',
    lastCleaned: '17 Sep 04:30 PM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '203',
    roomType: 'Standard Room',
    floor: '2nd Floor',
    guest: 'Vikram Singh',
    checkinId: 'CHK-1027',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Clean',
    assignedTo: 'Pooja',
    priority: 'Regular',
    lastCleaned: '18 Sep 11:05 AM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '204',
    roomType: 'Deluxe Room',
    floor: '2nd Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Out of Order',
    assignedTo: 'Rameshwar',
    priority: 'Urgent Checkout',
    lastCleaned: '16 Sep 05:00 PM',
    startedAt: null,
    completedAt: null,
    maintenanceReason: 'Bathroom tap leakage and shower pressure fix'
  },
  {
    roomNo: '205',
    roomType: 'Suite',
    floor: '2nd Floor',
    guest: 'Kavita Sharma',
    checkinId: 'CHK-1028',
    checkout: '19 Sep 2026 11:00 AM',
    status: 'Clean',
    assignedTo: 'Suresh',
    priority: 'Regular',
    lastCleaned: '18 Sep 10:50 AM',
    startedAt: null,
    completedAt: null
  },

  // 3rd Floor
  {
    roomNo: '301',
    roomType: 'Presidential Suite',
    floor: '3rd Floor',
    guest: 'Dr. Sunita Rao',
    checkinId: 'CHK-1029',
    checkout: '20 Sep 2026 12:00 PM',
    status: 'Clean',
    assignedTo: 'Anita',
    priority: 'Regular',
    lastCleaned: '18 Sep 08:30 AM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '302',
    roomType: 'Executive King',
    floor: '3rd Floor',
    guest: 'Deepak Verma',
    checkinId: 'CHK-1030',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Inspection',
    assignedTo: 'Deepak',
    priority: 'VIP Arrival',
    lastCleaned: '18 Sep 12:45 PM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '303',
    roomType: 'Executive King',
    floor: '3rd Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Dirty',
    assignedTo: 'Anita',
    priority: 'Urgent Checkout',
    lastCleaned: '17 Sep 06:10 PM',
    startedAt: null,
    completedAt: null
  },

  // 4th Floor
  {
    roomNo: '401',
    roomType: 'Penthouse Suite',
    floor: '4th Floor',
    guest: 'Kabir Singhania',
    checkinId: 'CHK-1031',
    checkout: '21 Sep 2026 12:00 PM',
    status: 'Dirty',
    assignedTo: 'Sunita Devi',
    priority: 'VIP Arrival',
    lastCleaned: '17 Sep 04:00 PM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '402',
    roomType: 'Presidential Suite',
    floor: '4th Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Clean',
    assignedTo: 'Rameshwar',
    priority: 'Regular',
    lastCleaned: '18 Sep 11:30 AM',
    startedAt: null,
    completedAt: null
  },
  {
    roomNo: '403',
    roomType: 'Penthouse Suite',
    floor: '4th Floor',
    guest: 'Vikramaditya Rao',
    checkinId: 'CHK-1032',
    checkout: '22 Sep 2026 11:00 AM',
    status: 'In Progress',
    assignedTo: 'Kavita',
    priority: 'VIP Arrival',
    lastCleaned: '18 Sep 01:15 PM',
    startedAt: Date.now() - 15 * 60 * 1000,
    completedAt: null
  }
];

const STAFF_MEMBERS = [
  'Sunita Devi',
  'Rameshwar',
  'Kavita',
  'Pooja',
  'Suresh',
  'Anita',
  'Deepak'
];

const PRIORITY_OPTIONS = [
  'Urgent Checkout',
  'VIP Arrival',
  'HIGH (Guest Out for Short Duration)',
  'Urgent / Guest Dissatisfaction',
  'Regular'
];

const FLOORS_LIST = [
  { label: 'All Floors', val: 'All Floors', keyHint: 'Alt+A' },
  { label: 'Ground', val: 'Ground Floor', keyHint: 'Alt+G' },
  { label: '1st', val: '1st Floor', keyHint: 'Alt+1' },
  { label: '2nd', val: '2nd Floor', keyHint: 'Alt+2' },
  { label: '3rd', val: '3rd Floor', keyHint: 'Alt+3' },
  { label: '4th', val: '4th Floor', keyHint: 'Alt+4' }
];

const MAINTENANCE_CATEGORY_MAP = {
  'Plumbing & Leakage': 'Plumbing',
  'Electrical & Lighting': 'Electrical',
  'Air Conditioning & HVAC': 'AC / Cooling',
  'Furniture & Bedding': 'Furniture',
  'Bathroom Fixtures': 'Plumbing',
  'Electronics & TV': 'Electronics & TV',
  'Lock & Keycard Door': 'Carpentry / Door'
};

const MAINTENANCE_PRIORITY_MAP = {
  'Urgent - Immediate Fix Required': 'Critical',
  'High Priority (Before Next Check-in)': 'High',
  'Medium Priority (Routine Maintenance)': 'Medium',
  'Low Priority': 'Low'
};

const IN_HOUSE_SECURITY_MSG =
  'Guest in-house (luggage & valuables inside). Surface cleaning, towel replacement, and bed make-up only. DO NOT TOUCH OR MOVE GUEST BELONGINGS.';

const hasActiveGuest = (room) => {
  const g = String(room?.guest ?? room?.guestName ?? '').trim();
  return g !== '' && g !== '-' && g.toLowerCase() !== 'vacant';
};

const formatCurrentStamp = () => {
  const now = new Date();
  const nowIso = now.toISOString();
  const nowTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  const nowDateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const shortDateStr = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return {
    nowIso,
    nowTimeStr,
    nowDateStr,
    nowFormatted: `${nowDateStr}, ${nowTimeStr}`,
    lastUpdatedLabel: `${nowTimeStr} • ${shortDateStr}`,
    shortDateTime: `${shortDateStr}, ${nowTimeStr}`
  };
};

const formatElapsedDuration = (startedAt) => {
  if (!startedAt) return null;
  const mins = Math.max(0, Math.floor((Date.now() - Number(startedAt)) / 60000));
  return mins < 1 ? 'Just started' : `${mins}m`;
};

const applyHkUpdatesToHotelRooms = (hotelRooms, stampedRooms, stamp) => {
  if (!Array.isArray(hotelRooms)) return hotelRooms;
  const hkByRoom = new Map(stampedRooms.map((r) => [String(r.roomNo || r.id), r]));

  return hotelRooms.map((hr) => {
    const matchHk = hkByRoom.get(String(hr.roomNumber || hr.id));
    if (!matchHk) return hr;

    const hkStatus = String(matchHk.status || '').toUpperCase();
    const updatedBy = matchHk.assignedTo ? `${matchHk.assignedTo} (Housekeeping)` : 'Housekeeping Attendant';
    const commonMeta = {
      housekeepingStatus: matchHk.status,
      updatedAt: matchHk.updatedAt || stamp.nowIso,
      statusUpdatedAt: matchHk.statusUpdatedAt || stamp.nowIso,
      lastUpdatedLabel: matchHk.lastUpdatedLabel || stamp.lastUpdatedLabel,
      updatedAtFormatted: matchHk.updatedAtFormatted || stamp.nowFormatted,
      lastStatusChange: stamp.nowFormatted,
      updatedBy
    };

    if (hkStatus === 'OUT OF ORDER') {
      return {
        ...hr,
        ...commonMeta,
        status: 'Maintenance',
        notes: matchHk.maintenanceReason || hr.notes || 'Marked Out of Order by Housekeeping'
      };
    }

    const isStayingGuest =
      matchHk.taskType === 'IN_HOUSE_DAILY_CLEAN' ||
      matchHk.isMakeUp ||
      hr.status === 'Occupied' ||
      hr.status === 'Staying' ||
      hr.cleaningState === 'make_up_requested' ||
      hr.cleaningState === 'make_up_in_progress';

    if (isStayingGuest && (hr.status === 'Occupied' || hr.status === 'Staying' || matchHk.taskType === 'IN_HOUSE_DAILY_CLEAN')) {
      let newCleaningState = hr.cleaningState;
      if (hkStatus === 'IN PROGRESS' || hkStatus === 'INSPECTION') {
        newCleaningState = 'make_up_in_progress';
      } else if (hkStatus === 'CLEAN' || hkStatus === 'READY' || hkStatus === 'INSPECTED') {
        newCleaningState = 'ready';
      } else if (hkStatus === 'DIRTY') {
        newCleaningState = 'make_up_requested';
      }
      return {
        ...hr,
        ...commonMeta,
        status: 'Occupied',
        cleaningState: newCleaningState,
        lastCleaned: matchHk.lastCleaned || hr.lastCleaned,
        notes:
          hkStatus === 'CLEAN'
            ? `Daily make-up completed by Housekeeping (Guest in-house) at ${matchHk.lastCleaned || stamp.shortDateTime}`
            : hr.notes
      };
    }

    let newStatus = hr.status;
    if (hkStatus === 'READY' || hkStatus === 'CLEAN' || hkStatus === 'INSPECTED') {
      if (hr.status === 'Dirty' || hr.status === 'Maintenance' || hr.status === 'Available') {
        newStatus = 'Available';
      }
      return {
        ...hr,
        ...commonMeta,
        status: newStatus,
        guestName: newStatus === 'Available' ? '' : hr.guestName,
        checkIn: newStatus === 'Available' ? null : hr.checkIn,
        checkOut: newStatus === 'Available' ? null : hr.checkOut,
        lastCleaned: matchHk.lastCleaned || hr.lastCleaned,
        notes: newStatus === 'Available' ? 'Cleaned and released by Housekeeping' : hr.notes
      };
    }

    if (hkStatus === 'DIRTY' || hkStatus === 'CLEANING') {
      if (hr.status === 'Available' || hr.status === 'Maintenance') {
        newStatus = 'Dirty';
      }
    }

    return {
      ...hr,
      ...commonMeta,
      status: newStatus
    };
  });
};

export const RoomCleaningModule = () => {
  const navigate = useNavigate();
  const { notify, updateRoomCleaning, setRooms: setContextHotelRooms } = useHotelContext?.() || {};

  // Load and merge rooms with Front Desk moliaan_hotel_rooms & moliaan_erp_room_cleaning
  const loadMergedRooms = useCallback(() => {
    try {
      let cleaningList = [];
      const saved = localStorage.getItem('moliaan_erp_room_cleaning');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cleaningList = [...parsed];
        }
      }
      if (cleaningList.length === 0) {
        cleaningList = [...INITIAL_ROOMS_DATA];
      } else {
        const seenRoomNos = new Set(cleaningList.map((c) => String(c.roomNo || c.id)));
        INITIAL_ROOMS_DATA.forEach((initRoom) => {
          if (!seenRoomNos.has(String(initRoom.roomNo))) {
            cleaningList.push({ ...initRoom });
          }
        });
      }

      // Check moliaan_hotel_rooms for any rooms marked Dirty, Maintenance, or In-House Make-Up on Front Desk
      const rawHotelRooms = localStorage.getItem('moliaan_hotel_rooms');
      if (rawHotelRooms) {
        const hotelRooms = JSON.parse(rawHotelRooms);
        hotelRooms.forEach((hr) => {
          const roomNum = String(hr.roomNumber || hr.id);
          const existing = cleaningList.find((c) => String(c.roomNo || c.id) === roomNum);

          // 1. In-House Guest Daily Make-Up Request Sync
          if (hr.cleaningState === 'make_up_requested' || hr.cleaningState === 'make_up_in_progress' || hr.housekeepingStatus === 'make_up_requested') {
            const guestName = hr.guest || hr.guestName || (roomNum === '102' ? 'Amit Verma' : 'In-House Guest');
            if (existing) {
              existing.status = hr.cleaningState === 'make_up_in_progress' ? 'In Progress' : 'Dirty';
              existing.taskType = 'IN_HOUSE_DAILY_CLEAN';
              existing.cleaningType = 'Daily Make-Up';
              existing.guest = guestName;
              existing.guestName = guestName;
              existing.priority = 'HIGH (Guest Out for Short Duration)';
              existing.securityInstruction = IN_HOUSE_SECURITY_MSG;
              existing.staffSecurityInstruction = IN_HOUSE_SECURITY_MSG;
              existing.badge = 'Daily Make-Up (In-House)';
              existing.isUrgentFrontDesk = true;
              existing.isMakeUp = true;
            } else {
              cleaningList.unshift({
                roomNo: roomNum,
                roomType: hr.type || 'Standard Room',
                floor: hr.floor || '1st Floor',
                guest: guestName,
                guestName: guestName,
                checkinId: hr.checkinId || `CHK-${roomNum}`,
                checkout: hr.checkOut || 'In-House',
                status: hr.cleaningState === 'make_up_in_progress' ? 'In Progress' : 'Dirty',
                taskType: 'IN_HOUSE_DAILY_CLEAN',
                cleaningType: 'Daily Make-Up',
                assignedTo: 'Sunita Devi',
                priority: 'HIGH (Guest Out for Short Duration)',
                securityInstruction: IN_HOUSE_SECURITY_MSG,
                staffSecurityInstruction: IN_HOUSE_SECURITY_MSG,
                badge: 'Daily Make-Up (In-House)',
                isUrgentFrontDesk: true,
                isMakeUp: true,
                requestedAt: hr.cleaningRequestedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
                lastCleaned: 'Make-Up Requested by Front Desk',
                startedAt: hr.cleaningState === 'make_up_in_progress' ? Date.now() : null,
                completedAt: null,
                notes: IN_HOUSE_SECURITY_MSG
              });
            }
          } else if (hr.status === 'Dirty') {
            if (existing) {
              existing.status = 'Dirty';
              existing.maintenanceReason = null;
              if (hr.notes && hr.notes.includes('Turnover requested on Front Desk')) {
                existing.isUrgentFrontDesk = true;
                existing.badge = 'Urgent Front Desk Request';
              }
            } else {
              cleaningList.unshift({
                roomNo: roomNum,
                roomType: hr.type || 'Standard Room',
                floor: hr.floor || '1st Floor',
                guest: '-',
                checkinId: null,
                checkout: '-',
                status: 'Dirty',
                assignedTo: 'Sunita Devi',
                priority: 'Urgent / Guest Dissatisfaction',
                badge: 'Urgent Front Desk Request',
                isUrgentFrontDesk: true,
                requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
                lastCleaned: 'Requested by Front Desk',
                startedAt: null,
                completedAt: null
              });
            }
          } else if (hr.status === 'Maintenance' && hr.housekeepingStatus === 'Out of Order' && existing) {
            existing.status = 'Out of Order';
          }
        });
      }

      // Always sort so that 'Urgent Front Desk Request' and 'IN_HOUSE_DAILY_CLEAN' tasks are positioned at the very top
      cleaningList.sort((a, b) => {
        const aUrgent = a.isUrgentFrontDesk || a.badge === 'Urgent Front Desk Request' || a.taskType === 'IN_HOUSE_DAILY_CLEAN';
        const bUrgent = b.isUrgentFrontDesk || b.badge === 'Urgent Front Desk Request' || b.taskType === 'IN_HOUSE_DAILY_CLEAN';
        if (aUrgent && !bUrgent) return -1;
        if (!aUrgent && bUrgent) return 1;
        return 0;
      });

      return cleaningList;
    } catch (e) {
      console.error(e);
      return INITIAL_ROOMS_DATA;
    }
  }, []);

  // Rooms Mutable State with localStorage persistence
  const [rooms, setRooms] = useState(() => loadMergedRooms());

  // Filters State
  const [floorFilter, setFloorFilter] = useState('All Floors');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Keyboard Focused Room Index
  const [focusedRoomIdx, setFocusedRoomIdx] = useState(0);

  // Modals State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showAmenitiesModal, setShowAmenitiesModal] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Manual Cleaning Task Form State
  const [manualTaskForm, setManualTaskForm] = useState({
    roomNo: '105',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    cleaningType: 'Deep Clean',
    priority: 'Urgent / Guest Dissatisfaction',
    assignedTo: 'Sunita Devi',
    notes: ''
  });

  // Active Selected Room
  const [selectedRoom, setSelectedRoom] = useState(rooms[0] || null);

  // Assign Attendant Form State
  const [assignForm, setAssignForm] = useState({
    staff: STAFF_MEMBERS[0],
    turnaround: '35 min (Standard Turnover)',
    priority: 'Urgent Checkout',
    notes: ''
  });

  // Inspection Checklist Form State & Inventory Sync Toggle
  const [inspectionChecks, setInspectionChecks] = useState({
    linen: true,
    bathroom: true,
    amenities: true,
    appliances: true,
    minibar: true
  });
  const [deductLinenStock, setDeductLinenStock] = useState(true);
  const [supervisorNotes, setSupervisorNotes] = useState('');

  // Maintenance Issue Form State (F9)
  const [maintenanceForm, setMaintenanceForm] = useState({
    category: 'Plumbing & Leakage',
    description: '',
    priority: 'Urgent - Immediate Fix Required',
    setOutOfOrder: true
  });

  // Amenities Quick-Log State
  const [amenitiesForm, setAmenitiesForm] = useState({
    towels: 2,
    soaps: 2,
    waterBottles: 2,
    minibarItems: 0,
    notes: ''
  });

  // Persist Helper (syncing moliaan_erp_room_cleaning, moliaan_housekeeping_tasks, and Front Desk moliaan_hotel_rooms)
  const persistRooms = useCallback((updated) => {
    const stamp = formatCurrentStamp();

    const stampedRooms = updated.map((r) => ({
      ...r,
      updatedAt: r.updatedAt || stamp.nowIso,
      statusUpdatedAt: stamp.nowIso,
      lastUpdatedLabel: stamp.lastUpdatedLabel,
      updatedAtFormatted: stamp.nowFormatted,
      lastStatusChange: stamp.nowFormatted
    }));

    setRooms(stampedRooms);
    try {
      localStorage.setItem('moliaan_erp_room_cleaning', JSON.stringify(stampedRooms));
      const tasks = stampedRooms.map((r) => ({
        id: `HK-${r.roomNo}`,
        roomNo: r.roomNo,
        status: r.status,
        assignedTo: r.assignedTo,
        priority: r.priority,
        startedAt: r.startedAt,
        completedAt: r.completedAt,
        lastCleaned: r.lastCleaned,
        floor: r.floor,
        updatedAt: r.updatedAt,
        statusUpdatedAt: r.statusUpdatedAt,
        lastUpdatedLabel: r.lastUpdatedLabel,
        updatedAtFormatted: r.updatedAtFormatted
      }));
      localStorage.setItem('moliaan_housekeeping_tasks', JSON.stringify(tasks));

      if (typeof setContextHotelRooms === 'function') {
        setContextHotelRooms((prev) => applyHkUpdatesToHotelRooms(prev, stampedRooms, stamp));
      } else {
        const rawHotelRooms = localStorage.getItem('moliaan_hotel_rooms');
        if (rawHotelRooms) {
          const hotelRooms = JSON.parse(rawHotelRooms);
          const updatedHotelRooms = applyHkUpdatesToHotelRooms(hotelRooms, stampedRooms, stamp);
          localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(updatedHotelRooms));
        }
      }

      try {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('moliaan:rooms-updated'));
      } catch (err) {}
    } catch (e) {
      console.error('Failed saving to localStorage', e);
    }
  }, [setContextHotelRooms]);

  // Listen to Storage events from Front Desk
  useEffect(() => {
    const handleStorage = () => {
      setRooms(loadMergedRooms());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [loadMergedRooms]);

  // KPI Calculations
  const metrics = useMemo(() => {
    const readyClean = rooms.filter((r) => r.status === 'Clean').length;
    const dirtyNeeded = rooms.filter((r) => r.status === 'Dirty').length;
    const inProgress = rooms.filter((r) => r.status === 'In Progress').length;
    const inspectionDue = rooms.filter((r) => r.status === 'Inspection').length;
    const outOfOrder = rooms.filter((r) => r.status === 'Out of Order').length;

    return {
      readyClean,
      dirtyNeeded,
      inProgress,
      inspectionDue,
      outOfOrder,
      totalRooms: rooms.length
    };
  }, [rooms]);

  // Filtered Rooms Feed
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      // Floor Filter
      if (floorFilter !== 'All Floors' && r.floor !== floorFilter) {
        return false;
      }
      // Status Filter
      if (statusFilter !== 'All' && r.status !== statusFilter) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNo = r.roomNo.toLowerCase().includes(q);
        const matchType = r.roomType.toLowerCase().includes(q);
        const matchGuest = (r.guest || '').toLowerCase().includes(q);
        const matchStaff = (r.assignedTo || '').toLowerCase().includes(q);
        if (!matchNo && !matchType && !matchGuest && !matchStaff) return false;
      }
      return true;
    });
  }, [rooms, floorFilter, statusFilter, searchQuery]);

  // Clamp focused index when filters change
  useEffect(() => {
    setFocusedRoomIdx(0);
  }, [floorFilter, statusFilter, searchQuery]);

  // Handlers for Room Action Buttons
  const handleStartCleaning = useCallback((room) => {
    setSelectedRoom(room);
    setAssignForm({
      staff: room.assignedTo || STAFF_MEMBERS[0],
      turnaround: room.turnaround || '35 min (Standard Turnover)',
      priority: room.priority || 'Urgent Checkout',
      notes: room.notes || ''
    });
    setShowAssignModal(true);
  }, []);

  const handleConfirmAssignAndStart = (e) => {
    if (e) e.preventDefault();
    if (!selectedRoom) return;

    const stamp = formatCurrentStamp();
    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: 'In Progress',
          assignedTo: assignForm.staff,
          assignedBy: 'Rahul Sharma (General Manager)',
          assignedAt: stamp.nowFormatted,
          turnaround: assignForm.turnaround,
          priority: assignForm.priority,
          notes: assignForm.notes.trim() || r.notes,
          startedAt: Date.now(),
          completedAt: null
        };
      }
      return r;
    });

    persistRooms(updated);
    notify?.(`Cleaning started for Room ${selectedRoom.roomNo}. Assigned to ${assignForm.staff}.`, 'info');
    setShowAssignModal(false);
  };

  const handleStartCleaningDirect = useCallback((room) => {
    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'In Progress',
          startedAt: Date.now(),
          completedAt: null
        };
      }
      return r;
    });
    persistRooms(updated);
    notify?.(`Cleaning started for Room ${room.roomNo}.`, 'info');
  }, [rooms, persistRooms, notify]);

  const handleReleaseToFrontDesk = useCallback((room) => {
    const stamp = formatCurrentStamp();
    const isMakeUp = room.taskType === 'IN_HOUSE_DAILY_CLEAN' || room.isMakeUp;
    const isOccupied = isMakeUp || hasActiveGuest(room);

    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'Clean',
          lastCleaned: stamp.shortDateTime,
          completedAt: Date.now(),
          startedAt: null,
          maintenanceReason: null,
          isUrgentFrontDesk: false,
          badge: isMakeUp ? 'Daily Make-Up Done' : null
        };
      }
      return r;
    });
    persistRooms(updated);
    updateRoomCleaning?.(room.roomNo, 'Clean');

    if (isOccupied) {
      notify?.(`Room ${room.roomNo} daily make-up completed and released to Front Desk. Room remains Occupied.`, 'success');
    } else {
      notify?.(`Room ${room.roomNo} marked Clean and released to Front Desk as Available.`, 'success');
    }
  }, [rooms, persistRooms, updateRoomCleaning, notify]);

  const handleSendToInspection = useCallback((room) => {
    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'Inspection',
          completedAt: Date.now()
        };
      }
      return r;
    });
    persistRooms(updated);
    notify?.(`Room ${room.roomNo} queued for supervisor inspection.`, 'info');
  }, [rooms, persistRooms, notify]);

  const handleReopenDirty = useCallback((room) => {
    const stamp = formatCurrentStamp();
    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'Dirty',
          requestedAt: stamp.shortDateTime,
          startedAt: null,
          completedAt: null,
          badge: r.taskType === 'IN_HOUSE_DAILY_CLEAN' ? 'Daily Make-Up (In-House)' : null
        };
      }
      return r;
    });
    persistRooms(updated);
    notify?.(`Room ${room.roomNo} moved back to Dirty queue.`, 'info');
  }, [rooms, persistRooms, notify]);

  const handleInlineAssignStaff = useCallback((roomNo, staffName) => {
    const stamp = formatCurrentStamp();
    const updated = rooms.map((r) => {
      if (r.roomNo === roomNo) {
        return {
          ...r,
          assignedTo: staffName,
          assignedBy: r.assignedBy || 'Rahul Sharma (General Manager)',
          assignedAt: r.assignedAt || stamp.nowFormatted
        };
      }
      return r;
    });
    persistRooms(updated);
    notify?.(
      staffName ? `Room ${roomNo} assigned to ${staffName}.` : `Room ${roomNo} marked Unassigned.`,
      'info'
    );
  }, [rooms, persistRooms, notify]);

  const handleManualTaskSubmit = (e) => {
    e.preventDefault();
    if (!manualTaskForm.roomNo.trim()) return;

    const cleanRoomNo = manualTaskForm.roomNo.trim();
    const stamp = formatCurrentStamp();
    const updated = [...rooms];
    const existingIdx = updated.findIndex((r) => String(r.roomNo) === cleanRoomNo);

    if (existingIdx >= 0) {
      updated[existingIdx] = {
        ...updated[existingIdx],
        taskId: updated[existingIdx].taskId || `HK-${cleanRoomNo}`,
        status: 'Dirty',
        cleaningType: manualTaskForm.cleaningType,
        priority: manualTaskForm.priority,
        assignedTo: manualTaskForm.assignedTo,
        assignedBy: 'Rahul Sharma (General Manager)',
        assignedAt: stamp.nowFormatted,
        roomType: manualTaskForm.roomType,
        floor: manualTaskForm.floor,
        badge: manualTaskForm.cleaningType || 'Manual Task',
        requestedAt: stamp.shortDateTime,
        startedAt: null,
        completedAt: null,
        maintenanceReason: null,
        notes: manualTaskForm.notes || `${manualTaskForm.cleaningType} Task`
      };
    } else {
      updated.unshift({
        id: `HK-${cleanRoomNo}`,
        taskId: `HK-${cleanRoomNo}`,
        roomNo: cleanRoomNo,
        roomType: manualTaskForm.roomType,
        floor: manualTaskForm.floor,
        guest: '-',
        checkinId: null,
        checkout: '-',
        status: 'Dirty',
        cleaningType: manualTaskForm.cleaningType,
        assignedTo: manualTaskForm.assignedTo,
        assignedBy: 'Rahul Sharma (General Manager)',
        assignedAt: stamp.nowFormatted,
        priority: manualTaskForm.priority,
        badge: manualTaskForm.cleaningType || 'Manual Task',
        isUrgentFrontDesk: false,
        requestedAt: stamp.shortDateTime,
        lastCleaned: 'Manual Dispatch',
        startedAt: null,
        completedAt: null,
        notes: manualTaskForm.notes || `${manualTaskForm.cleaningType} Task`
      });
    }

    persistRooms(updated);
    setIsManualModalOpen(false);
    notify?.(`Cleaning task created for Room ${cleanRoomNo}.`, 'success');
  };

  const handleOpenInspection = useCallback((room) => {
    setSelectedRoom(room);
    setInspectionChecks({
      linen: true,
      bathroom: true,
      amenities: true,
      appliances: true,
      minibar: true
    });
    setDeductLinenStock(true);
    setSupervisorNotes(room.supervisorNotes || '');
    setShowInspectionModal(true);
  }, []);

  // INVENTORY DEDUCTION ON INSPECTION PASS OR AMENITIES REPLENISH
  const deductHousekeepingStock = (customItems = null) => {
    try {
      const items = getStoredInventory();
      if (!Array.isArray(items) || items.length === 0) {
        return { updatedCount: 0, deductedNames: [] };
      }

      const buckets = customItems
        ? [
            { qty: Number(customItems.towels) || 0, match: (n) => n.includes('towel') },
            { qty: Number(customItems.soaps) || 0, match: (n) => n.includes('soap') || n.includes('toilet') || n.includes('amenit') },
            { qty: Number(customItems.waterBottles) || 0, match: (n) => n.includes('water') || n.includes('bottle') },
            { qty: Number(customItems.minibarItems) || 0, match: (n) => n.includes('minibar') || n.includes('beverage') || n.includes('coffee') || n.includes('snack') }
          ]
        : [
            { qty: 1, match: (n) => n.includes('bedsheet') || n.includes('bed sheet') || n.includes('linen') },
            { qty: 2, match: (n) => n.includes('towel') },
            { qty: 2, match: (n) => n.includes('soap') || n.includes('toilet') || n.includes('amenit') }
          ];

      const matchedIds = new Set();
      const deductedNames = [];
      const nextItems = items.map((item) => ({ ...item }));

      buckets.forEach((bucket) => {
        if (bucket.qty <= 0) return;
        const target = nextItems.find((item) => {
          if (matchedIds.has(String(item.id))) return false;
          const nameLower = `${item.name || ''} ${item.category || ''}`.toLowerCase();
          return bucket.match(nameLower);
        });
        if (target) {
          matchedIds.add(String(target.id));
          const updatedStock = Math.max(0, (parseFloat(target.currentStock) || 0) - bucket.qty);
          target.currentStock = updatedStock;
          const minStock = parseFloat(target.minStock) || 0;
          target.status = updatedStock <= 0 ? 'Out of Stock' : updatedStock <= minStock ? 'Low Stock' : 'In Stock';
          deductedNames.push(`${bucket.qty}x ${target.name}`);
        }
      });

      if (deductedNames.length > 0) {
        saveStoredInventory(nextItems);
      }

      return { updatedCount: deductedNames.length, deductedNames };
    } catch (e) {
      console.warn('Inventory sync error:', e);
      return { updatedCount: 0, deductedNames: [] };
    }
  };

  const allInspectionChecksPassed = Object.values(inspectionChecks).every(Boolean);

  const handlePassInspection = () => {
    if (!selectedRoom) return;
    if (!allInspectionChecksPassed) {
      notify?.('Complete all 5 checklist items or click Fail / Re-Clean.', 'warning');
      return;
    }

    const stamp = formatCurrentStamp();
    const isMakeUp = selectedRoom.taskType === 'IN_HOUSE_DAILY_CLEAN' || selectedRoom.isMakeUp;

    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: 'Clean',
          lastCleaned: stamp.shortDateTime,
          completedAt: Date.now(),
          startedAt: null,
          maintenanceReason: null,
          supervisorNotes: supervisorNotes.trim() || r.supervisorNotes || null,
          inspectedAt: stamp.nowFormatted,
          isUrgentFrontDesk: false,
          badge: isMakeUp ? 'Daily Make-Up Done' : null
        };
      }
      return r;
    });

    persistRooms(updated);
    updateRoomCleaning?.(selectedRoom.roomNo, 'Clean');

    if (deductLinenStock) {
      const { deductedNames } = deductHousekeepingStock();
      const stockMsg = deductedNames.length > 0 ? ` Stock deducted (${deductedNames.join(', ')}).` : '';
      notify?.(`Inspection passed for Room ${selectedRoom.roomNo}. Released to Front Desk.${stockMsg}`, 'success');
    } else {
      notify?.(`Inspection passed for Room ${selectedRoom.roomNo}. Certified ready for guest check-in.`, 'success');
    }

    setShowInspectionModal(false);
  };

  const handleFailInspection = () => {
    if (!selectedRoom) return;
    const stamp = formatCurrentStamp();
    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: 'Dirty',
          priority: 'Urgent Checkout',
          requestedAt: stamp.shortDateTime,
          supervisorNotes: supervisorNotes.trim() || 'Supervisor checklist deficiency',
          startedAt: null
        };
      }
      return r;
    });

    persistRooms(updated);
    notify?.(`Room ${selectedRoom.roomNo} flagged for re-cleaning: ${supervisorNotes || 'Supervisor checklist deficiency'}.`, 'warning');
    setShowInspectionModal(false);
  };

  const handleOpenMaintenance = useCallback((room = null) => {
    const target = room || selectedRoom || rooms[0];
    setSelectedRoom(target);
    setMaintenanceForm({
      category: 'Plumbing & Leakage',
      description: '',
      priority: 'Urgent - Immediate Fix Required',
      setOutOfOrder: true
    });
    setShowMaintenanceModal(true);
  }, [selectedRoom, rooms]);

  const handleConfirmMaintenance = (e) => {
    if (e) e.preventDefault();
    if (!selectedRoom) return;
    if (!maintenanceForm.description.trim()) {
      notify?.('Please enter issue description.', 'warning');
      return;
    }

    const stamp = formatCurrentStamp();
    const cleanDesc = maintenanceForm.description.trim();
    const reasonText = `${maintenanceForm.category}: ${cleanDesc}`;
    const ticketCode = `#MR-${Date.now().toString().slice(-6)}`;

    // Create real ticket in moliaan_erp_maintenance_requests for Maintenance & Notification bell
    try {
      const savedMaint = localStorage.getItem('moliaan_erp_maintenance_requests');
      const existingTickets = savedMaint ? JSON.parse(savedMaint) : [];
      const ticketList = Array.isArray(existingTickets) ? existingTickets : [];
      const newTicket = {
        id: Date.now(),
        code: ticketCode,
        date: stamp.nowDateStr,
        time: stamp.nowTimeStr,
        area: 'Guest Rooms',
        room: String(selectedRoom.roomNo),
        roomType: selectedRoom.roomType || 'Standard Room',
        floor: selectedRoom.floor || '1st Floor',
        requestType: MAINTENANCE_CATEGORY_MAP[maintenanceForm.category] || 'General Repair',
        assetType: MAINTENANCE_CATEGORY_MAP[maintenanceForm.category] || 'Room Fixture',
        brand: '',
        model: '',
        serialNo: '',
        title: `${maintenanceForm.category} — Room ${selectedRoom.roomNo}`,
        description: cleanDesc,
        priority: MAINTENANCE_PRIORITY_MAP[maintenanceForm.priority] || 'High',
        status: 'Pending',
        assignedTo: 'Amit Kumar',
        assignedRole: 'Maintenance Staff',
        avatar: 'AK',
        expectedDate: stamp.nowDateStr,
        expectedTime: stamp.nowTimeStr,
        photos: [],
        progressNotes: `Reported from Room Cleaning (${selectedRoom.assignedTo || 'Housekeeping'})`,
        completionNotes: '',
        resolutionDetails: '',
        timeTaken: '',
        partsUsed: []
      };
      localStorage.setItem('moliaan_erp_maintenance_requests', JSON.stringify([newTicket, ...ticketList]));
    } catch (err) {
      console.warn('Failed creating maintenance ticket', err);
    }

    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: maintenanceForm.setOutOfOrder ? 'Out of Order' : r.status,
          maintenanceReason: reasonText,
          maintenanceTicketCode: ticketCode
        };
      }
      return r;
    });

    persistRooms(updated);
    notify?.(
      `Ticket ${ticketCode} logged for Room ${selectedRoom.roomNo}${maintenanceForm.setOutOfOrder ? ' (Room blocked on Front Desk)' : ''}.`,
      'warning'
    );
    setShowMaintenanceModal(false);
  };

  const handleResolveMaintenance = useCallback((room) => {
    const stamp = formatCurrentStamp();

    // Mark open maintenance tickets for this room Completed
    try {
      const savedMaint = localStorage.getItem('moliaan_erp_maintenance_requests');
      if (savedMaint) {
        const parsed = JSON.parse(savedMaint);
        if (Array.isArray(parsed)) {
          const nextTickets = parsed.map((t) =>
            String(t.room) === String(room.roomNo) && t.status !== 'Completed'
              ? { ...t, status: 'Completed', completionNotes: 'Marked resolved from Room Cleaning.' }
              : t
          );
          localStorage.setItem('moliaan_erp_maintenance_requests', JSON.stringify(nextTickets));
        }
      }
    } catch (err) {
      console.warn('Failed updating maintenance tickets', err);
    }

    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'Clean',
          maintenanceReason: null,
          maintenanceTicketCode: null,
          lastCleaned: stamp.shortDateTime
        };
      }
      return r;
    });
    persistRooms(updated);
    notify?.(`Maintenance cleared: Room ${room.roomNo} repair completed and marked Clean.`, 'success');
  }, [rooms, persistRooms, notify]);

  // Amenities Quick Log
  const handleOpenAmenities = useCallback((room) => {
    setSelectedRoom(room);
    setAmenitiesForm({
      towels: 2,
      soaps: 2,
      waterBottles: 2,
      minibarItems: 0,
      notes: ''
    });
    setShowAmenitiesModal(true);
  }, []);

  const handleConfirmAmenities = (e) => {
    if (e) e.preventDefault();
    if (!selectedRoom) return;

    const stamp = formatCurrentStamp();
    const { deductedNames } = deductHousekeepingStock(amenitiesForm);
    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          lastAmenitiesNote: amenitiesForm.notes.trim() || `Towels:${amenitiesForm.towels}, Soaps:${amenitiesForm.soaps}, Water:${amenitiesForm.waterBottles}`,
          lastAmenitiesAt: stamp.shortDateTime
        };
      }
      return r;
    });
    persistRooms(updated);

    const summary = `+${amenitiesForm.towels} Towels, +${amenitiesForm.waterBottles} Water, +${amenitiesForm.soaps} Soaps${amenitiesForm.minibarItems > 0 ? `, +${amenitiesForm.minibarItems} Minibar` : ''}`;
    notify?.(
      `Amenities logged for Room ${selectedRoom.roomNo}: ${summary}${deductedNames.length > 0 ? ' (Stock synced)' : ''}.`,
      'success'
    );
    setShowAmenitiesModal(false);
  };

  const handleDispatchAllDirty = useCallback(() => {
    const dirtyRooms = rooms.filter((r) => r.status === 'Dirty');
    if (dirtyRooms.length === 0) {
      notify?.('All rooms are clean or already in progress.', 'info');
      return;
    }
    const updated = rooms.map((r) =>
      r.status === 'Dirty'
        ? { ...r, status: 'In Progress', assignedTo: r.assignedTo || STAFF_MEMBERS[0], startedAt: Date.now(), completedAt: null }
        : r
    );
    persistRooms(updated);
    notify?.(`Dispatched cleaning crew to ${dirtyRooms.length} dirty rooms.`, 'success');
  }, [rooms, persistRooms, notify]);

  // Export Report (F6)
  const handleExportReport = useCallback(() => {
    if (!rooms || rooms.length === 0) {
      notify?.('No room data to export.', 'warning');
      return;
    }

    const headers = ['Room No', 'Type', 'Floor', 'Status', 'Priority', 'Attendant', 'Occupancy', 'Checkout', 'Last Cleaned'];
    const rows = rooms.map((r) => [
      `"${r.roomNo}"`,
      `"${r.roomType}"`,
      `"${r.floor}"`,
      `"${r.status}"`,
      `"${r.priority}"`,
      `"${r.assignedTo || 'Unassigned'}"`,
      `"${r.guest || 'Vacant'}"`,
      `"${r.checkout || '-'}"`,
      `"${r.lastCleaned || '-'}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    link.setAttribute('href', url);
    link.setAttribute('download', `Housekeeping_Turnaround_Report_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify?.(`Housekeeping report exported successfully (${rooms.length} rooms).`, 'success');
  }, [rooms, notify]);

  // Print Duty Roster
  const handlePrintRoster = useCallback(() => {
    window.print();
  }, []);

  // Keyboard Navigation & Shortcuts
  useEffect(() => {
    const anyModalOpen =
      showAssignModal || showInspectionModal || showMaintenanceModal || showAmenitiesModal || isManualModalOpen;

    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const tagName = activeEl?.tagName;
      const isInput =
        activeEl &&
        (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || activeEl.isContentEditable);

      // Print: Ctrl+P or Cmd+P
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handlePrintRoster();
        return;
      }

      // Hotkey: F2 (Assign Staff)
      if (e.key === 'F2') {
        e.preventDefault();
        const currentRoom = filteredRooms[focusedRoomIdx] || rooms[0];
        if (currentRoom) handleStartCleaning(currentRoom);
        return;
      }

      // Hotkey: F4 (Dispatch All Dirty)
      if (e.key === 'F4') {
        e.preventDefault();
        handleDispatchAllDirty();
        return;
      }

      // Hotkey: F6 (Export Report)
      if (e.key === 'F6') {
        e.preventDefault();
        handleExportReport();
        return;
      }

      // Hotkey: F9 (Report Maintenance)
      if (e.key === 'F9') {
        e.preventDefault();
        const currentRoom = filteredRooms[focusedRoomIdx] || rooms[0];
        handleOpenMaintenance(currentRoom);
        return;
      }

      // Hotkey: Escape (Close any open modal or clear search)
      if (e.key === 'Escape') {
        if (showAssignModal) {
          setShowAssignModal(false);
          return;
        }
        if (showInspectionModal) {
          setShowInspectionModal(false);
          return;
        }
        if (showMaintenanceModal) {
          setShowMaintenanceModal(false);
          return;
        }
        if (showAmenitiesModal) {
          setShowAmenitiesModal(false);
          return;
        }
        if (isManualModalOpen) {
          setIsManualModalOpen(false);
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          return;
        }
      }

      // Allow interacting with form controls without triggering single-key navigation
      if (isInput) return;

      // Floor shortcuts: Alt+A, Alt+G, Alt+1, Alt+2, Alt+3, Alt+4
      if (e.altKey) {
        const keyLower = e.key.toLowerCase();
        const floorShortcutMap = {
          a: 'All Floors',
          g: 'Ground Floor',
          '1': '1st Floor',
          '2': '2nd Floor',
          '3': '3rd Floor',
          '4': '4th Floor'
        };
        if (floorShortcutMap[keyLower]) {
          e.preventDefault();
          setFloorFilter(floorShortcutMap[keyLower]);
          return;
        }
      }

      // Table Navigation: 1 row up/down
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedRoomIdx((prev) => Math.min(Math.max(0, filteredRooms.length - 1), prev + 1));
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedRoomIdx((prev) => Math.max(0, prev - 1));
        return;
      }

      // Enter: Trigger Primary Action on Focused Room
      if (e.key === 'Enter') {
        if (showInspectionModal) {
          e.preventDefault();
          handlePassInspection();
          return;
        }
        if (!anyModalOpen) {
          const currentRoom = filteredRooms[focusedRoomIdx];
          if (!currentRoom) return;
          e.preventDefault();
          if (currentRoom.status === 'Dirty') {
            handleStartCleaning(currentRoom);
          } else if (currentRoom.status === 'In Progress') {
            handleReleaseToFrontDesk(currentRoom);
          } else if (currentRoom.status === 'Inspection') {
            handleOpenInspection(currentRoom);
          } else if (currentRoom.status === 'Out of Order') {
            handleResolveMaintenance(currentRoom);
          }
          return;
        }
      }

      // Space: Quick Attendant Assign for focused room
      if (e.key === ' ' && !anyModalOpen) {
        e.preventDefault();
        const currentRoom = filteredRooms[focusedRoomIdx];
        if (currentRoom) handleStartCleaning(currentRoom);
        return;
      }

      // In inspection modal: R to fail / re-clean
      if (showInspectionModal && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleFailInspection();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    filteredRooms,
    focusedRoomIdx,
    rooms,
    showAssignModal,
    showInspectionModal,
    showMaintenanceModal,
    showAmenitiesModal,
    isManualModalOpen,
    searchQuery,
    handleStartCleaning,
    handleReleaseToFrontDesk,
    handleOpenInspection,
    handleOpenMaintenance,
    handleResolveMaintenance,
    handleDispatchAllDirty,
    handleExportReport,
    handlePrintRoster
  ]);

  const kpiCards = [
    {
      value: 'Clean',
      testId: 'status-filter-clean',
      label: 'Ready / Clean',
      sub: 'Front Desk available',
      count: metrics.readyClean,
      baseCls: 'bg-emerald-50/80 border-emerald-200 text-emerald-900 hover:bg-emerald-50',
      activeCls: 'bg-emerald-100 border-emerald-500 ring-2 ring-emerald-500/30',
      labelCls: 'text-emerald-800',
      countCls: 'text-emerald-950'
    },
    {
      value: 'Dirty',
      testId: 'status-filter-dirty',
      label: 'Needs Cleaning',
      sub: 'Turnover required',
      count: metrics.dirtyNeeded,
      baseCls: 'bg-amber-50/90 border-amber-300 text-amber-900 hover:bg-amber-100/70',
      activeCls: 'bg-amber-100 border-amber-500 ring-2 ring-amber-500/30',
      labelCls: 'text-amber-800',
      countCls: 'text-amber-950'
    },
    {
      value: 'In Progress',
      testId: 'status-filter-in-progress',
      label: 'In Progress',
      sub: 'Attendants working',
      count: metrics.inProgress,
      baseCls: 'bg-indigo-50/80 border-indigo-200 text-indigo-900 hover:bg-indigo-50',
      activeCls: 'bg-indigo-100 border-indigo-500 ring-2 ring-indigo-500/30',
      labelCls: 'text-indigo-800',
      countCls: 'text-indigo-950'
    },
    {
      value: 'Inspection',
      testId: 'status-filter-inspection',
      label: 'Inspection Due',
      sub: 'Supervisor check',
      count: metrics.inspectionDue,
      baseCls: 'bg-sky-50/80 border-sky-200 text-sky-900 hover:bg-sky-50',
      activeCls: 'bg-sky-100 border-sky-500 ring-2 ring-sky-500/30',
      labelCls: 'text-sky-800',
      countCls: 'text-sky-950'
    },
    {
      value: 'Out of Order',
      testId: 'status-filter-out-of-order',
      label: 'Out of Order',
      sub: 'Blocked / repair',
      count: metrics.outOfOrder,
      baseCls: 'bg-orange-50/80 border-orange-300 text-orange-900 hover:bg-orange-100/70',
      activeCls: 'bg-orange-100 border-orange-500 ring-2 ring-orange-500/30',
      labelCls: 'text-orange-800',
      countCls: 'text-orange-950'
    }
  ];

  const getAttendantOptions = (currentAssigned) => {
    if (!currentAssigned || STAFF_MEMBERS.includes(currentAssigned)) {
      return STAFF_MEMBERS;
    }
    return [currentAssigned, ...STAFF_MEMBERS];
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* =========================================================================
       * 1. DESKTOP WORKSTATION VIEW (>= 1024px)
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-full flex-1 overflow-hidden bg-[#f8fafc] select-none antialiased gap-2.5">
        {/* Desktop Header - Clean, Non-Clipping Action Bar */}
        <header className="min-h-14 py-2 flex flex-wrap items-center justify-between gap-2 px-4 bg-white border border-slate-200 rounded-xl shrink-0 z-20 shadow-2xs">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <h1 className="text-sm font-black text-slate-900 leading-none tracking-tight whitespace-nowrap">
                Room Cleaning &amp; Turnaround
              </h1>
              {metrics.dirtyNeeded > 0 ? (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-300 inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                  {metrics.dirtyNeeded} Need Cleaning
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  All Caught Up
                </span>
              )}
            </div>
          </div>

          {/* Right Action Buttons (Compact, Zero-Overflow, Keyboard Shortcuts in Tooltips & Footer) */}
          <div className="flex items-center flex-wrap gap-1.5 select-none">
            <button
              type="button"
              data-testid="btn-assign-staff"
              onClick={() => {
                const currentRoom = filteredRooms[focusedRoomIdx] || rooms[0];
                if (currentRoom) handleStartCleaning(currentRoom);
              }}
              className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              title="Assign Attendant to Selected Room (F2)"
            >
              <UserCheck className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>Assign Staff</span>
            </button>

            <button
              type="button"
              data-testid="btn-add-manual-task"
              onClick={() => setIsManualModalOpen(true)}
              className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              title="Add Manual Cleaning Task"
            >
              <Plus className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Add Task</span>
            </button>

            <button
              type="button"
              data-testid="btn-dispatch-all"
              onClick={handleDispatchAllDirty}
              className="h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              title="Start Cleaning for All Dirty Rooms (F4)"
            >
              <Play className="w-3.5 h-3.5 fill-white shrink-0" />
              <span>Dispatch Dirty{metrics.dirtyNeeded > 0 ? ` (${metrics.dirtyNeeded})` : ''}</span>
            </button>

            <button
              type="button"
              data-testid="btn-report-defect"
              onClick={() => {
                const currentRoom = filteredRooms[focusedRoomIdx] || rooms[0];
                handleOpenMaintenance(currentRoom);
              }}
              className="h-9 px-3 rounded-lg bg-orange-50 border border-orange-300 text-orange-800 hover:bg-orange-100 text-xs font-bold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              title="Report Defect / Maintenance Issue (F9)"
            >
              <Wrench className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span>Report Defect</span>
            </button>

            <button
              type="button"
              data-testid="btn-print-duty-roster"
              onClick={handlePrintRoster}
              className="h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              title="Print Housekeeping Duty Roster (Ctrl+P)"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>Print Duty Roster</span>
            </button>

            <button
              type="button"
              data-testid="btn-export-csv"
              onClick={handleExportReport}
              className="h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              title="Export CSV Report (F6)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Export CSV</span>
            </button>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-1 pb-2 gap-2.5">
          {/* 5 CLICKABLE KPI STATUS FILTER CARDS (Replaces duplicate status pills) */}
          <div className="grid grid-cols-5 gap-2.5 flex-shrink-0">
            {kpiCards.map((card) => {
              const isActive = statusFilter === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  data-testid={card.testId}
                  onClick={() => setStatusFilter((prev) => (prev === card.value ? 'All' : card.value))}
                  title={`Click to filter by ${card.label} (${isActive ? 'click again to show all' : 'filter'})`}
                  className={`h-14 px-3.5 py-2 rounded-xl border flex items-center justify-between text-left cursor-pointer transition-all shadow-2xs ${
                    isActive ? card.activeCls : card.baseCls
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 truncate ${card.labelCls}`}>
                      <span>{card.label}</span>
                      {isActive && (
                        <span className="text-[9px] px-1.5 py-0 rounded bg-white/90 border border-current font-extrabold">
                          Active
                        </span>
                      )}
                    </span>
                    <p className={`text-[10px] font-medium truncate mt-0.5 ${card.labelCls} opacity-80`}>{card.sub}</p>
                  </div>
                  <span className={`text-xl font-black font-mono tracking-tight ml-2 shrink-0 ${card.countCls}`}>
                    {card.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* CLEAN SINGLE-ROW FLOOR + ALL RESET + FULL SEARCH TOOLBAR */}
          <div className="bg-white rounded-xl border border-slate-200 px-3 py-2 shadow-2xs flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              {/* Floor Tabs (clean labels, shortcuts in tooltip) */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg shrink-0">
                {FLOORS_LIST.map((fl) => (
                  <button
                    key={fl.val}
                    type="button"
                    data-testid={`floor-tab-${fl.val.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setFloorFilter(fl.val)}
                    title={`${fl.label} (${fl.keyHint})`}
                    className={`whitespace-nowrap shrink-0 h-8 px-3 inline-flex items-center justify-center text-xs rounded-lg transition-all cursor-pointer ${
                      floorFilter === fl.val
                        ? 'bg-white text-blue-700 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900 font-medium'
                    }`}
                  >
                    {fl.label}
                  </button>
                ))}
              </div>

              {/* All Rooms Reset Pill */}
              <button
                type="button"
                data-testid="status-filter-all"
                onClick={() => setStatusFilter('All')}
                className={`whitespace-nowrap shrink-0 h-8 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer border ${
                  statusFilter === 'All'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>All Rooms</span>
                <span className="text-[10px] font-mono opacity-80">({rooms.length})</span>
              </button>

              {(floorFilter !== 'All Floors' || statusFilter !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setFloorFilter('All Floors');
                    setStatusFilter('All');
                    setSearchQuery('');
                  }}
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Right: Spacious Quick Search input */}
            <div className="relative w-72 min-w-[200px] h-8 shrink-0 flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search room #, guest, staff..."
                className="w-full h-8 rounded-lg border border-slate-200 bg-slate-50 text-xs pl-8 pr-7 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  title="Clear Search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* TURNAROUND OPERATIONS TABLE */}
          <div
            data-testid="room-cleaning-table-wrap"
            className="flex-1 overflow-y-auto overflow-x-auto min-h-0 bg-white rounded-xl border border-slate-200 shadow-2xs"
          >
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10 text-[10.5px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <tr>
                  <th className="py-2.5 px-2.5">Room &amp; Guest</th>
                  <th className="py-2.5 px-2">Floor</th>
                  <th className="py-2.5 px-2">Priority</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 px-2">Updated</th>
                  <th className="py-2.5 px-2">Attendant</th>
                  <th className="py-2.5 px-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No rooms match the active filters.
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map((room, index) => {
                    const isFocused = focusedRoomIdx === index;
                    const isUrgent = room.isUrgentFrontDesk || room.badge === 'Urgent Front Desk Request';
                    const isMakeUp = room.taskType === 'IN_HOUSE_DAILY_CLEAN';
                    const elapsed = room.status === 'In Progress' ? formatElapsedDuration(room.startedAt) : null;
                    const rowTimeDisplay = room.requestedAt || room.lastUpdatedLabel || room.lastCleaned || '—';

                    return (
                      <tr
                        key={room.roomNo}
                        id={`room-cleaning-row-${room.roomNo}`}
                        onClick={() => {
                          setSelectedRoom(room);
                          setFocusedRoomIdx(index);
                        }}
                        className={`transition-colors cursor-pointer ${
                          isMakeUp
                            ? 'bg-amber-50/40 hover:bg-amber-50/80 border-l-4 border-l-amber-500'
                            : isUrgent
                            ? 'bg-rose-50/40 hover:bg-rose-50/80 border-l-4 border-l-rose-500'
                            : room.status === 'Out of Order'
                            ? 'bg-orange-50/30 hover:bg-orange-50/60 border-l-4 border-l-orange-500'
                            : 'hover:bg-slate-50/80'
                        } ${isFocused ? 'ring-2 ring-inset ring-blue-500/60 bg-blue-50/40' : ''}`}
                      >
                        {/* 1. Room & Guest */}
                        <td className="py-2 px-2.5">
                          <div className="flex items-start gap-2">
                            <span className="font-mono font-bold text-slate-900 text-sm leading-5 min-w-[2rem]">
                              {room.roomNo}
                            </span>
                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-slate-800 text-xs">
                                  {room.roomType}
                                </span>
                                {hasActiveGuest(room) && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200 whitespace-nowrap">
                                    <User className="w-2.5 h-2.5 shrink-0" />
                                    {room.guest}
                                  </span>
                                )}
                              </div>

                              {isMakeUp ? (
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-300 whitespace-nowrap">
                                    <Sparkles className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                                    In-House Daily Clean
                                  </span>
                                  <span
                                    title={room.staffSecurityInstruction || IN_HOUSE_SECURITY_MSG}
                                    className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 whitespace-nowrap"
                                  >
                                    <Lock className="w-2.5 h-2.5 text-amber-700 shrink-0" />
                                    Surface clean only
                                  </span>
                                </div>
                              ) : room.status === 'Out of Order' && room.maintenanceReason ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-orange-800 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 w-fit">
                                  <Wrench className="w-2.5 h-2.5 text-orange-600 shrink-0" />
                                  <span className="truncate max-w-[190px]">{room.maintenanceReason}</span>
                                </span>
                              ) : isUrgent ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded border border-rose-300 w-fit whitespace-nowrap">
                                  <Flame className="w-2.5 h-2.5 fill-rose-600 text-rose-600 shrink-0" />
                                  Urgent Front Desk
                                </span>
                              ) : room.badge ? (
                                <span className="inline-flex items-center text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 w-fit whitespace-nowrap">
                                  {room.badge}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>

                        {/* 2. Floor */}
                        <td className="py-2 px-2 text-[11px] font-medium text-slate-600 whitespace-nowrap">
                          {room.floor === 'Ground Floor' ? 'Ground' : (room.floor || '1st Floor')}
                        </td>

                        {/* 3. Priority */}
                        <td className="py-2 px-2 whitespace-nowrap">
                          {isMakeUp || (room.priority && room.priority.toLowerCase().includes('high')) ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              <Flame className="w-3 h-3 text-amber-600 shrink-0" />
                              {isMakeUp ? 'High' : room.priority}
                            </span>
                          ) : room.priority && room.priority.toLowerCase().includes('urgent') ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                              Urgent
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                              {room.priority || 'Regular'}
                            </span>
                          )}
                        </td>

                        {/* 4. Status */}
                        <td className="py-2 px-2 whitespace-nowrap">
                          {room.status === 'Dirty' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              Dirty
                            </span>
                          ) : room.status === 'In Progress' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300">
                              <Clock className="w-3 h-3 animate-spin text-indigo-600 shrink-0" />
                              In Progress{elapsed ? ` · ${elapsed}` : ''}
                            </span>
                          ) : room.status === 'Inspection' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-900 border border-sky-300">
                              <ShieldCheck className="w-3 h-3 text-sky-600 shrink-0" />
                              Inspection
                            </span>
                          ) : room.status === 'Clean' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                              Clean
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-900 border border-orange-300">
                              <Wrench className="w-3 h-3 text-orange-600 shrink-0" />
                              Out of Order
                            </span>
                          )}
                        </td>

                        {/* 5. Updated / Requested */}
                        <td className="py-2 px-2 font-mono text-[10.5px] text-slate-500 whitespace-nowrap">
                          {rowTimeDisplay}
                        </td>

                        {/* 6. Attendant (Interactive dropdown) */}
                        <td className="py-2 px-2" onClick={(e) => e.stopPropagation()}>
                          <select
                            id={`assign-staff-select-${room.roomNo}`}
                            data-testid={`assign-staff-select-${room.roomNo}`}
                            value={room.assignedTo || ''}
                            onChange={(e) => handleInlineAssignStaff(room.roomNo, e.target.value)}
                            className="h-7 w-[108px] text-[11px] font-semibold rounded-lg border border-slate-200 bg-white px-1.5 py-0 text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none shadow-2xs cursor-pointer hover:border-slate-300 transition-all"
                          >
                            <option value="">Unassigned</option>
                            {getAttendantOptions(room.assignedTo).map((staff) => (
                              <option key={staff} value={staff}>
                                {staff}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* 7. Actions (1 Clear Primary Action per Status + Quick Utility Icons) */}
                        <td className="py-2 px-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            {room.status === 'Dirty' ? (
                              <button
                                type="button"
                                id={`btn-start-cleaning-${room.roomNo}`}
                                data-testid={`btn-start-cleaning-${room.roomNo}`}
                                onClick={() => handleStartCleaningDirect(room)}
                                className="h-7 px-2.5 text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg inline-flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                              >
                                <Play className="w-3 h-3 fill-white shrink-0" />
                                <span>Start Cleaning</span>
                              </button>
                            ) : room.status === 'In Progress' ? (
                              <>
                                <button
                                  type="button"
                                  id={`btn-release-room-${room.roomNo}`}
                                  data-testid={`btn-release-room-${room.roomNo}`}
                                  onClick={() => handleReleaseToFrontDesk(room)}
                                  className="h-7 px-2.5 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg inline-flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                                  title="Mark Clean & Release to Front Desk"
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                                  <span>Mark Clean</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSendToInspection(room)}
                                  className="h-7 w-6 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 inline-flex items-center justify-center cursor-pointer transition-all shrink-0"
                                  title="Send to Supervisor Inspection"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : room.status === 'Inspection' ? (
                              <button
                                type="button"
                                id={`btn-inspect-room-${room.roomNo}`}
                                data-testid={`btn-inspect-room-${room.roomNo}`}
                                onClick={() => handleOpenInspection(room)}
                                className="h-7 px-2.5 text-[11px] font-bold bg-sky-600 hover:bg-sky-700 text-white rounded-lg inline-flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                              >
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                <span>Audit &amp; Pass</span>
                              </button>
                            ) : room.status === 'Out of Order' ? (
                              <button
                                type="button"
                                id={`btn-resolve-maintenance-${room.roomNo}`}
                                data-testid={`btn-resolve-maintenance-${room.roomNo}`}
                                onClick={() => handleResolveMaintenance(room)}
                                className="h-7 px-2.5 text-[11px] font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-lg inline-flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Mark Fixed</span>
                              </button>
                            ) : (
                              <>
                                <span className="h-7 px-2 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg inline-flex items-center gap-1 whitespace-nowrap">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  <span>Ready</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleReopenDirty(room)}
                                  className="h-7 w-6 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-amber-700 hover:bg-amber-50 inline-flex items-center justify-center cursor-pointer transition-all shrink-0"
                                  title="Re-mark as Dirty"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            {/* Row Quick Actions: Assign, Log Amenities, Report Defect */}
                            <button
                              type="button"
                              onClick={() => handleStartCleaning(room)}
                              className="h-7 w-6 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer transition-all shrink-0"
                              title={`Assign Staff & Estimate (Room ${room.roomNo})`}
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenAmenities(room)}
                              className="h-7 w-6 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 inline-flex items-center justify-center cursor-pointer transition-all shrink-0"
                              title={`Log Amenities & Minibar (Room ${room.roomNo})`}
                            >
                              <Package className="w-3.5 h-3.5" />
                            </button>
                            {room.status !== 'Out of Order' && (
                              <button
                                type="button"
                                onClick={() => handleOpenMaintenance(room)}
                                className="h-7 w-6 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-orange-700 hover:bg-orange-50 inline-flex items-center justify-center cursor-pointer transition-all shrink-0"
                                title={`Report Defect (Room ${room.roomNo})`}
                              >
                                <Wrench className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Desktop Status Bar & Keyboard Guide */}
          <footer className="p-2 border-t border-slate-200 bg-slate-50/90 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
            <span>
              Showing <b className="text-slate-800">{filteredRooms.length}</b> of <b className="text-slate-800">{rooms.length}</b> total hotel rooms
              {statusFilter !== 'All' ? ` • Filtered: ${statusFilter}` : ''}
            </span>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">F2</kbd>
                <span>Assign</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-300 font-bold text-blue-800">F4</kbd>
                <span className="text-blue-800 font-bold">Dispatch All</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">F6</kbd>
                <span>Export</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-orange-50 border border-orange-300 font-bold text-orange-800">F9</kbd>
                <span className="text-orange-800 font-bold">Defect</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Ctrl+P</kbd>
                <span>Print</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Alt+Floor</kbd>
                <span>Floor</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">↑/↓</kbd>
                <span>Row</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Enter</kbd>
                <span>Action</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Esc</kbd>
                <span>Close</span>
              </span>
            </div>
          </footer>
        </main>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP HOUSEKEEPING VIEW (< 1024px)
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8fafc] text-slate-900 select-none pb-20">
        <MobileHeroSection
          title="Room Cleaning"
          subtitle={`${metrics.dirtyNeeded} Dirty • ${metrics.readyClean} Ready`}
          badgeText={`${metrics.dirtyNeeded} Dirty`}
          badgeColor="bg-amber-100 text-amber-900"
          icon={Sparkles}
          onBack={() => navigate('/dashboard')}
          actions={
            <div className="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                onClick={handleDispatchAllDirty}
                className="h-8 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Dispatch Dirty (F4)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const currentRoom = filteredRooms[0] || rooms[0];
                  handleOpenMaintenance(currentRoom);
                }}
                className="h-8 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs active:scale-98 transition-all"
              >
                <Wrench className="w-3.5 h-3.5 text-orange-600" />
                <span>Report Defect (F9)</span>
              </button>
            </div>
          }
        />

        {/* Mobile Content Body */}
        <div className="p-3 space-y-3">
          {/* Status KPI Summary Filter Cards */}
          <div className="grid grid-cols-2 gap-2">
            {kpiCards.map((card) => {
              const isActive = statusFilter === card.value;
              return (
                <button
                  key={card.value}
                  type="button"
                  onClick={() => setStatusFilter((prev) => (prev === card.value ? 'All' : card.value))}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isActive ? card.activeCls : card.baseCls
                  }`}
                >
                  <span className={`text-[10px] font-bold uppercase tracking-wider block font-mono ${card.labelCls}`}>
                    {card.label}
                  </span>
                  <p className={`text-base font-bold font-mono mt-0.5 ${card.countCls}`}>{card.count} Rooms</p>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                statusFilter === 'All'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-800 border-slate-200'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider block font-mono opacity-80">
                All Rooms
              </span>
              <p className="text-base font-bold font-mono mt-0.5">{rooms.length} Total</p>
            </button>
          </div>

          {/* Instant Search Bar */}
          <div className="relative flex items-center w-full h-8.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search room #, guest, staff..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Floor Switcher Strip */}
          <div className="overflow-x-auto no-scrollbar flex items-center gap-1.5 py-1">
            {FLOORS_LIST.map((fl) => (
              <button
                key={fl.val}
                type="button"
                onClick={() => setFloorFilter(fl.val)}
                className={`h-7 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  floorFilter === fl.val
                    ? 'bg-blue-600 text-white shadow-2xs font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {fl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Room Cards Feed */}
        <div className="flex flex-col space-y-3 w-full max-w-full overflow-x-hidden px-3">
          {filteredRooms.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
              <Sparkles className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-xs font-bold text-slate-700">No rooms matched your filters</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Try changing floor or status filters.</p>
            </div>
          ) : (
            filteredRooms.map((room) => {
              const barColor =
                room.status === 'Dirty'
                  ? 'bg-amber-500'
                  : room.status === 'In Progress'
                  ? 'bg-indigo-600'
                  : room.status === 'Inspection'
                  ? 'bg-sky-500'
                  : room.status === 'Clean'
                  ? 'bg-emerald-500'
                  : 'bg-orange-600';

              return (
                <div
                  key={room.roomNo}
                  className="relative bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-3 transition-all overflow-hidden"
                >
                  <div className={`w-1 absolute left-0 top-0 bottom-0 ${barColor}`} />

                  <div className="pl-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-base text-slate-900">
                            Room {room.roomNo}
                          </span>
                          {room.priority && room.priority !== 'Regular' && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-300">
                              {room.priority}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {room.roomType} • {room.floor}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shrink-0 ${
                          room.status === 'Dirty'
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : room.status === 'In Progress'
                            ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                            : room.status === 'Inspection'
                            ? 'bg-sky-100 text-sky-900 border-sky-300'
                            : room.status === 'Clean'
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : 'bg-orange-100 text-orange-900 border-orange-300'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${barColor}`} />
                        <span>{room.status}</span>
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 space-y-1 text-xs">
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="text-slate-500">Guest:</span>
                        <span className="font-bold text-slate-900 truncate">
                          {hasActiveGuest(room) ? room.guest : 'Vacant / Checked-Out'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span>Attendant:</span>
                        <span className="font-semibold text-slate-800">
                          {room.assignedTo || 'Unassigned'}
                        </span>
                      </div>
                    </div>

                    {room.taskType === 'IN_HOUSE_DAILY_CLEAN' && (
                      <div className="bg-amber-50 p-2 rounded-xl border border-amber-200 text-xs space-y-1">
                        <div className="flex items-center gap-1 font-bold text-amber-900 text-[11px]">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          <span>In-House Daily Clean</span>
                          <span className="ml-auto text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded font-mono font-bold">HIGH PRIORITY</span>
                        </div>
                        <p className="text-[10px] text-amber-800 leading-tight">
                          <b>Security:</b> Surface clean only · Do not touch or move guest belongings.
                        </p>
                      </div>
                    )}

                    {/* Action Button */}
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                      {room.status === 'Dirty' ? (
                        <button
                          type="button"
                          onClick={() => handleStartCleaningDirect(room)}
                          className="flex-1 h-8 bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>Start Cleaning</span>
                        </button>
                      ) : room.status === 'In Progress' ? (
                        <button
                          type="button"
                          onClick={() => handleReleaseToFrontDesk(room)}
                          className="flex-1 h-8 bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Mark Clean</span>
                        </button>
                      ) : room.status === 'Inspection' ? (
                        <button
                          type="button"
                          onClick={() => handleOpenInspection(room)}
                          className="flex-1 h-8 bg-sky-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Audit &amp; Pass</span>
                        </button>
                      ) : room.status === 'Out of Order' ? (
                        <button
                          type="button"
                          onClick={() => handleResolveMaintenance(room)}
                          className="flex-1 h-8 bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Fixed</span>
                        </button>
                      ) : (
                        <span className="flex-1 h-8 bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Ready</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenAmenities(room)}
                        className="h-8 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs flex items-center justify-center"
                        title="Log Amenities"
                      >
                        <Package className="w-3.5 h-3.5" />
                      </button>
                      {room.status !== 'Out of Order' && (
                        <button
                          type="button"
                          onClick={() => handleOpenMaintenance(room)}
                          className="h-8 px-2.5 rounded-xl border border-slate-200 bg-white text-orange-700 font-bold text-xs flex items-center justify-center"
                          title="Report Defect"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* =========================================================================
       * PRINTABLE HOUSEKEEPING DUTY ROSTER & FLOOR TURNOVER SHEET
       * Rendered strictly inside #printable-housekeeping-sheet for print preview
       * ========================================================================= */}
      <div id="printable-housekeeping-sheet" className="hidden">
        {/* Print Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-950 uppercase">
                Moliaan Grand Hotel &amp; Resort
              </h1>
              <p className="text-xs font-semibold text-slate-700">
                Daily Housekeeping Turnaround &amp; Attendant Duty Roster
              </p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                Station Road, Chhindwara, MP • Phone: +91 7162 245890 • GSTIN: 23AAACA1234D1Z8
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block border border-slate-800 px-2.5 py-1 text-xs font-mono font-black uppercase tracking-wider">
                Shift: Morning (07:00 - 15:30)
              </span>
              <p className="text-[10px] text-slate-600 font-mono mt-1">
                Printed: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Telemetry Summary Strip */}
        <div className="grid grid-cols-5 gap-2 border border-slate-300 p-2 rounded mb-4 text-xs font-mono text-center">
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-slate-500 block uppercase">Total Rooms</span>
            <b className="text-sm text-slate-900">{metrics.totalRooms}</b>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-slate-500 block uppercase">Ready / Clean</span>
            <b className="text-sm text-emerald-800">{metrics.readyClean}</b>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-slate-500 block uppercase">Dirty (Pending)</span>
            <b className="text-sm text-amber-800">{metrics.dirtyNeeded}</b>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-slate-500 block uppercase">In Progress</span>
            <b className="text-sm text-blue-800">{metrics.inProgress}</b>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block uppercase">Maintenance</span>
            <b className="text-sm text-orange-800">{metrics.outOfOrder}</b>
          </div>
        </div>

        {/* Table of Rooms */}
        <table className="w-full text-[11px] border-collapse mb-6">
          <thead>
            <tr className="border-b-2 border-slate-800 bg-slate-100 text-slate-900 text-left font-bold font-mono">
              <th className="py-1.5 px-2">Room</th>
              <th className="py-1.5 px-2">Floor &amp; Type</th>
              <th className="py-1.5 px-2">Status</th>
              <th className="py-1.5 px-2">Priority</th>
              <th className="py-1.5 px-2">Occupant / Checkout</th>
              <th className="py-1.5 px-2">Attendant</th>
              <th className="py-1.5 px-2">Linen Check</th>
              <th className="py-1.5 px-2">Supervisor Sign</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((r, idx) => (
              <tr key={r.roomNo} className={`border-b border-slate-200 ${idx % 2 === 1 ? 'bg-slate-50/50' : ''}`}>
                <td className="py-1.5 px-2 font-mono font-bold text-slate-950">{r.roomNo}</td>
                <td className="py-1.5 px-2 text-slate-700">{r.roomType} ({r.floor})</td>
                <td className="py-1.5 px-2 font-mono font-semibold">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] border ${
                    r.status === 'Clean' ? 'border-emerald-500 text-emerald-800' :
                    r.status === 'Dirty' ? 'border-amber-500 text-amber-800' :
                    r.status === 'In Progress' ? 'border-blue-500 text-blue-800' :
                    r.status === 'Inspection' ? 'border-sky-500 text-sky-800' : 'border-rose-500 text-rose-800'
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-1.5 px-2 font-mono text-[10px]">{r.priority || 'Regular'}</td>
                <td className="py-1.5 px-2 text-slate-800">
                  {r.guest && r.guest !== '-' ? r.guest : 'Vacant'} {r.checkout && r.checkout !== '-' ? `(${r.checkout})` : ''}
                </td>
                <td className="py-1.5 px-2 font-medium text-slate-900">{r.assignedTo || 'Unassigned'}</td>
                <td className="py-1.5 px-2 font-mono text-[10px] text-slate-500">[ ] Sheets [ ] Towels</td>
                <td className="py-1.5 px-2 font-mono text-[10px] text-slate-400">______________</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer & Signatures */}
        <div className="pt-6 border-t border-slate-300 grid grid-cols-3 gap-8 text-center text-xs">
          <div>
            <div className="border-b border-slate-400 h-10 mb-1" />
            <span className="font-bold text-slate-800 block">Duty Attendant</span>
            <span className="text-[10px] text-slate-500">Signature &amp; Shift End</span>
          </div>
          <div>
            <div className="border-b border-slate-400 h-10 mb-1" />
            <span className="font-bold text-slate-800 block">Floor Supervisor</span>
            <span className="text-[10px] text-slate-500">Audit &amp; Stock Verification</span>
          </div>
          <div>
            <div className="border-b border-slate-400 h-10 mb-1" />
            <span className="font-bold text-slate-800 block">Executive Housekeeper</span>
            <span className="text-[10px] text-slate-500">General Manager Sign-off</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * MODAL 1: SUPERVISOR INSPECTION & LINEN CONSUMPTION
       * ========================================================================= */}
      {showInspectionModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowInspectionModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-400 flex items-center justify-center font-bold flex-shrink-0">
                  <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Supervisor Inspection • Room {selectedRoom.roomNo}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selectedRoom.roomType} • Cleaned by {selectedRoom.assignedTo || 'Staff'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInspectionModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="bg-sky-50 border border-sky-200 p-2.5 rounded-xl flex items-center justify-between text-xs text-sky-950 font-medium">
                <span>Turnaround Status: <b className="font-bold">Inspection Due</b></span>
                <span className="font-mono text-[11px] text-sky-800">Room {selectedRoom.roomNo} ({selectedRoom.floor})</span>
              </div>

              {/* Interactive Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                  <span className="font-bold text-slate-800 text-xs">Housekeeping Quality Standards</span>
                  <button
                    type="button"
                    onClick={() =>
                      setInspectionChecks({
                        linen: true,
                        bathroom: true,
                        amenities: true,
                        appliances: true,
                        minibar: true
                      })
                    }
                    className="text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 px-2.5 py-0.5 rounded-lg border border-sky-200 cursor-pointer"
                  >
                    Check All
                  </button>
                </div>

                {[
                  { key: 'linen', label: 'Fresh Linen & Pillows Changed (Smooth duvet, clean pillowcases)' },
                  { key: 'bathroom', label: 'Bathroom Sanitized & Dry (Tiles, fixtures, clean mirrors)' },
                  { key: 'amenities', label: 'Amenities & Toiletries Replenished (Soap, shampoo, dental kit)' },
                  { key: 'appliances', label: 'AC, TV & Geyser Functional Check (Tested with remotes)' },
                  { key: 'minibar', label: 'Minibar Stock & Water Bottles Verified' }
                ].map((item) => (
                  <label
                    key={item.key}
                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={inspectionChecks[item.key]}
                      onChange={(e) =>
                        setInspectionChecks({ ...inspectionChecks, [item.key]: e.target.checked })
                      }
                      className="w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-slate-800">{item.label}</span>
                  </label>
                ))}
              </div>

              {/* Linen & Amenities Deduction Toggle */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
                <input
                  type="checkbox"
                  id="deduct-linen"
                  checked={deductLinenStock}
                  onChange={(e) => setDeductLinenStock(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-emerald-300 focus:ring-emerald-500 cursor-pointer mt-0.5"
                />
                <label htmlFor="deduct-linen" className="text-xs cursor-pointer">
                  <span className="font-bold text-emerald-950 block">
                    Auto-deduct Housekeeping Inventory &amp; Linen
                  </span>
                  <span className="text-[11px] text-emerald-700 block mt-0.5">
                    Automatically deducts 1 Bed Sheet, 2 Bath Towels, and 2 Toiletries/Soaps from Stock &amp; Inventory upon passing.
                  </span>
                </label>
              </div>

              {/* Supervisor Notes */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Supervisor Audit Notes</label>
                <textarea
                  value={supervisorNotes}
                  onChange={(e) => setSupervisorNotes(e.target.value)}
                  placeholder="e.g. Excellent setup, ready for VIP check-in at 2 PM"
                  className="w-full h-16 p-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 outline-none resize-none text-slate-800"
                />
              </div>

              {!allInspectionChecksPassed && (
                <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  Check all 5 standards above to pass, or click Fail / Re-Clean.
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleFailInspection}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold flex-1 cursor-pointer transition-all text-xs"
                >
                  Fail / Re-Clean (R)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowInspectionModal(false);
                    handleOpenMaintenance(selectedRoom);
                  }}
                  className="px-3 py-2 rounded-xl border border-orange-300 bg-orange-50 hover:bg-orange-100 text-orange-900 font-bold flex-1 cursor-pointer transition-all text-xs"
                >
                  Report Defect (F9)
                </button>
                <button
                  type="button"
                  disabled={!allInspectionChecksPassed}
                  onClick={handlePassInspection}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Pass &amp; Release (Enter)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: ASSIGN ATTENDANT & START CLEANING (F2)
       * ========================================================================= */}
      {showAssignModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowAssignModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Play className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Assign Attendant • Room {selectedRoom.roomNo}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selectedRoom.roomType} • {selectedRoom.floor}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAssignAndStart} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Staff Security Instruction Banner for In-House Room */}
              {selectedRoom?.staffSecurityInstruction && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-amber-950">
                    <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>In-House Guest Security Instruction</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-900 font-medium">
                    {selectedRoom.staffSecurityInstruction}
                  </p>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Housekeeping Staff <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={assignForm.staff}
                  onChange={(val) => setAssignForm({ ...assignForm, staff: val })}
                  options={STAFF_MEMBERS}
                  size="md"
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Turnaround Estimate</label>
                  <MoliaanSelect
                    value={assignForm.turnaround}
                    onChange={(val) => setAssignForm({ ...assignForm, turnaround: val })}
                    options={[
                      '20 min (Express Refresh)',
                      '35 min (Standard Turnover)',
                      '50 min (Deep Clean & Linen)',
                      '60 min (Full Sanitation)'
                    ]}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Turnover Priority</label>
                  <MoliaanSelect
                    value={assignForm.priority}
                    onChange={(val) => setAssignForm({ ...assignForm, priority: val })}
                    options={PRIORITY_OPTIONS}
                    size="md"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Special Attendant Notes</label>
                <input
                  type="text"
                  value={assignForm.notes}
                  onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                  placeholder="e.g. Extra pillow set, hypoallergenic linens requested"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                />
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Dispatch &amp; Start Timer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: REPORT DAMAGE / MAINTENANCE (F9)
       * ========================================================================= */}
      {showMaintenanceModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowMaintenanceModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Wrench className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Maintenance Alert • Room {selectedRoom.roomNo}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Flag repairs &amp; fixes for hotel engineering team
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMaintenanceModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmMaintenance} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Issue Category <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={maintenanceForm.category}
                  onChange={(val) => setMaintenanceForm({ ...maintenanceForm, category: val })}
                  options={[
                    'Plumbing & Leakage',
                    'Electrical & Lighting',
                    'Air Conditioning & HVAC',
                    'Furniture & Bedding',
                    'Bathroom Fixtures',
                    'Electronics & TV',
                    'Lock & Keycard Door'
                  ]}
                  size="md"
                  className="w-full"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Damage Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  autoFocus
                  value={maintenanceForm.description}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                  placeholder="e.g. Bathroom shower handle broken, water leaking onto floor"
                  className="w-full h-20 p-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none resize-none text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Repair Urgency</label>
                <MoliaanSelect
                  value={maintenanceForm.priority}
                  onChange={(val) => setMaintenanceForm({ ...maintenanceForm, priority: val })}
                  options={[
                    'Urgent - Immediate Fix Required',
                    'High Priority (Before Next Check-in)',
                    'Medium Priority (Routine Maintenance)',
                    'Low Priority'
                  ]}
                  size="md"
                  className="w-full"
                />
              </div>

              <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-bold text-orange-950 block">Take Room Out of Order</span>
                  <span className="text-[11px] text-orange-700">Prevents front desk from booking this room until fixed</span>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceForm.setOutOfOrder}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, setOutOfOrder: e.target.checked })}
                  className="w-4 h-4 text-orange-600 rounded border-orange-300 focus:ring-orange-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowMaintenanceModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  disabled={!maintenanceForm.description.trim()}
                  className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Submit Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: QUICK-LOG AMENITIES & MINIBAR REPLENISHMENT
       * ========================================================================= */}
      {showAmenitiesModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowAmenitiesModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Package className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Amenities Replenishment • Room {selectedRoom.roomNo}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selectedRoom.roomType} • {selectedRoom.floor}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAmenitiesModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAmenities} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                {/* Bath Towels */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 block mb-1">Fresh Bath Towels</span>
                  <div className="flex items-center justify-between mt-2">
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, towels: Math.max(0, prev.towels - 1) }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm font-black text-slate-900">{amenitiesForm.towels}</span>
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, towels: prev.towels + 1 }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Toiletries & Soaps */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 block mb-1">Soaps &amp; Shampoo Kits</span>
                  <div className="flex items-center justify-between mt-2">
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, soaps: Math.max(0, prev.soaps - 1) }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm font-black text-slate-900">{amenitiesForm.soaps}</span>
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, soaps: prev.soaps + 1 }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Bottled Water */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 block mb-1">Mineral Water (Bottles)</span>
                  <div className="flex items-center justify-between mt-2">
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, waterBottles: Math.max(0, prev.waterBottles - 1) }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm font-black text-slate-900">{amenitiesForm.waterBottles}</span>
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, waterBottles: prev.waterBottles + 1 }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Minibar Stock */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 block mb-1">Minibar Beverages / Snacks</span>
                  <div className="flex items-center justify-between mt-2">
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, minibarItems: Math.max(0, prev.minibarItems - 1) }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm font-black text-slate-900">{amenitiesForm.minibarItems}</span>
                    <button
                      type="button"
                      onClick={() => setAmenitiesForm((prev) => ({ ...prev, minibarItems: prev.minibarItems + 1 }))}
                      className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Replenishment Notes</label>
                <input
                  type="text"
                  value={amenitiesForm.notes}
                  onChange={(e) => setAmenitiesForm({ ...amenitiesForm, notes: e.target.value })}
                  placeholder="e.g. Added 2 complimentary glass water bottles and slippers"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                />
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAmenitiesModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Package className="w-4 h-4 stroke-[2.5]" />
                  <span>Save &amp; Deduct Stock</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MANUAL CLEANING TASK MODAL */}
      {isManualModalOpen && (
        <div
          id="manual-cleaning-modal"
          data-testid="manual-cleaning-modal"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setIsManualModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight">Create Manual Cleaning Task</h3>
                  <p className="text-[11px] text-slate-400">Dispatch an ad-hoc room turnover or deep clean</p>
                </div>
              </div>
              <button
                type="button"
                id="btn-close-manual-modal"
                data-testid="btn-close-manual-modal"
                onClick={() => setIsManualModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleManualTaskSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                {/* Room No */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room Number *</label>
                  <input
                    type="text"
                    id="manual-task-room-no"
                    data-testid="manual-task-room-no"
                    required
                    value={manualTaskForm.roomNo}
                    onChange={(e) => setManualTaskForm({ ...manualTaskForm, roomNo: e.target.value })}
                    placeholder="e.g. 103, 205"
                    className="w-full text-xs font-mono font-bold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  />
                </div>

                {/* Room Type */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room Category</label>
                  <select
                    id="manual-task-room-type"
                    value={manualTaskForm.roomType}
                    onChange={(e) => setManualTaskForm({ ...manualTaskForm, roomType: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 cursor-pointer"
                  >
                    <option value="Deluxe Room">Deluxe Room</option>
                    <option value="Deluxe King">Deluxe King</option>
                    <option value="Standard Twin">Standard Twin</option>
                    <option value="Standard Garden Room">Standard Garden Room</option>
                    <option value="Standard Room">Standard Room</option>
                    <option value="Suite">Suite</option>
                    <option value="Executive Suite">Executive Suite</option>
                    <option value="Executive King">Executive King</option>
                    <option value="Presidential Suite">Presidential Suite</option>
                    <option value="Penthouse Suite">Penthouse Suite</option>
                  </select>
                </div>

                {/* Floor */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Floor Level</label>
                  <select
                    id="manual-task-floor"
                    value={manualTaskForm.floor}
                    onChange={(e) => setManualTaskForm({ ...manualTaskForm, floor: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 cursor-pointer"
                  >
                    <option value="Ground Floor">Ground Floor</option>
                    <option value="1st Floor">1st Floor</option>
                    <option value="2nd Floor">2nd Floor</option>
                    <option value="3rd Floor">3rd Floor</option>
                    <option value="4th Floor">4th Floor</option>
                  </select>
                </div>

                {/* Cleaning Priority */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cleaning Priority</label>
                  <select
                    id="manual-task-priority"
                    value={manualTaskForm.priority}
                    onChange={(e) => setManualTaskForm({ ...manualTaskForm, priority: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 cursor-pointer"
                  >
                    <option value="Urgent / Guest Dissatisfaction">Urgent / Guest Dissatisfaction</option>
                    <option value="Urgent Checkout">Urgent Checkout</option>
                    <option value="High Priority Turnover">High Priority Turnover</option>
                    <option value="Routine / Standard">Routine / Standard</option>
                    <option value="Touch-up Service">Touch-up Service</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Cleaning Type */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cleaning Type</label>
                  <select
                    id="manual-task-cleaning-type"
                    value={manualTaskForm.cleaningType}
                    onChange={(e) => setManualTaskForm({ ...manualTaskForm, cleaningType: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 cursor-pointer"
                  >
                    <option value="Deep Clean">Deep Clean</option>
                    <option value="Turnover Clean">Turnover Clean</option>
                    <option value="Daily Make-Up">Daily Make-Up</option>
                    <option value="Touch-up Service">Touch-up Service</option>
                  </select>
                </div>

                {/* Attendant Assignment */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Assigned Attendant</label>
                  <select
                    id="manual-task-staff"
                    value={manualTaskForm.assignedTo}
                    onChange={(e) => setManualTaskForm({ ...manualTaskForm, assignedTo: e.target.value })}
                    className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 cursor-pointer"
                  >
                    {STAFF_MEMBERS.map((staff) => (
                      <option key={staff} value={staff}>
                        {staff}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Special Instructions / Defect Notes</label>
                <textarea
                  id="manual-task-notes"
                  rows={2}
                  value={manualTaskForm.notes}
                  onChange={(e) => setManualTaskForm({ ...manualTaskForm, notes: e.target.value })}
                  placeholder="e.g. Extra pillows requested, spill on carpet near balcony"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                />
              </div>

              {/* Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-submit-manual-task"
                  data-testid="btn-submit-manual-task"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Dispatch Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomCleaningModule;