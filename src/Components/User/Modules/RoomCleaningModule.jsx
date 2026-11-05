import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import MobileHeroSection from '../../Common/MobileHeroSection';
import {
  Sparkles,
  Bed,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Home,
  UserCheck,
  Check,
  X,
  User,
  Calendar,
  Layers,
  Eye,
  RefreshCw,
  Plus,
  SlidersHorizontal,
  ArrowRight,
  ArrowLeft,
  Wrench,
  Brush,
  ClipboardList,
  Play,
  RotateCcw,
  CheckCheck,
  Download,
  Printer,
  ShieldCheck,
  FileText,
  Info,
  Trash2,
  Users,
  Building,
  Minus,
  Search,
  FilterX,
  PhoneCall,
  Flame,
  Award,
  Package
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * INITIAL 16 AUTHENTIC ROOMS DATASET (Across All 4 Floors)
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
    assignedTo: 'Sunita',
    priority: 'Urgent',
    lastCleaned: '17 Sep 03:30 PM',
    startedAt: null
  },
  {
    roomNo: 'G02',
    roomType: 'Standard Garden Room',
    floor: 'Ground Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Clean',
    assignedTo: 'Ramesh',
    priority: 'Normal',
    lastCleaned: '18 Sep 09:15 AM',
    startedAt: null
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
    priority: 'Normal',
    lastCleaned: '17 Sep 10:00 AM',
    startedAt: Date.now() - 18 * 60 * 1000 // 18 mins in progress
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
    assignedTo: 'Sunita',
    priority: 'Urgent',
    lastCleaned: '17 Sep 02:30 PM',
    startedAt: null
  },
  {
    roomNo: '102',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    guest: 'Priya Sharma',
    checkinId: 'CHK-1024',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Clean',
    assignedTo: 'Ramesh',
    priority: 'Normal',
    lastCleaned: '18 Sep 10:15 AM',
    startedAt: null
  },
  {
    roomNo: '103',
    roomType: 'Suite',
    floor: '1st Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Dirty',
    assignedTo: 'Sunita',
    priority: 'Urgent',
    lastCleaned: '17 Sep 11:20 AM',
    startedAt: null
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
    priority: 'Normal',
    lastCleaned: '-',
    startedAt: Date.now() - 24 * 60 * 1000 // 24 mins in progress
  },
  {
    roomNo: '105',
    roomType: 'Standard Room',
    floor: '1st Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Clean',
    assignedTo: 'Ramesh',
    priority: 'Normal',
    lastCleaned: '18 Sep 09:45 AM',
    startedAt: null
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
    priority: 'Urgent',
    lastCleaned: '18 Sep 12:10 PM',
    startedAt: null
  },
  {
    roomNo: '202',
    roomType: 'Deluxe Room',
    floor: '2nd Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Dirty',
    assignedTo: 'Sunita',
    priority: 'Normal',
    lastCleaned: '17 Sep 04:30 PM',
    startedAt: null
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
    priority: 'Normal',
    lastCleaned: '18 Sep 11:05 AM',
    startedAt: null
  },
  {
    roomNo: '204',
    roomType: 'Deluxe Room',
    floor: '2nd Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'Out of Order',
    assignedTo: 'Ramesh',
    priority: 'Urgent',
    lastCleaned: '16 Sep 05:00 PM',
    startedAt: null,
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
    priority: 'Normal',
    lastCleaned: '18 Sep 10:50 AM',
    startedAt: null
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
    priority: 'Normal',
    lastCleaned: '18 Sep 08:30 AM',
    startedAt: null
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
    priority: 'Urgent',
    lastCleaned: '18 Sep 12:45 PM',
    startedAt: null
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
    priority: 'Urgent',
    lastCleaned: '17 Sep 06:10 PM',
    startedAt: null
  }
];

const STAFF_MEMBERS = [
  'Sunita',
  'Ramesh',
  'Pooja',
  'Suresh',
  'Anita',
  'Deepak'
];

const FLOORS_LIST = [
  { label: 'All Floors', val: 'All Floors', keyHint: 'Alt+A' },
  { label: 'Ground', val: 'Ground Floor', keyHint: 'Alt+G' },
  { label: '1st', val: '1st Floor', keyHint: 'Alt+1' },
  { label: '2nd', val: '2nd Floor', keyHint: 'Alt+2' },
  { label: '3rd', val: '3rd Floor', keyHint: 'Alt+3' }
];

export const RoomCleaningModule = () => {
  const navigate = useNavigate();
  const { notify, updateRoomCleaning } = useHotelContext?.() || {};

  // Rooms Mutable State with localStorage persistence
  const [rooms, setRooms] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_room_cleaning');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ROOMS_DATA;
  });

  // Filters State
  const [floorFilter, setFloorFilter] = useState('All Floors');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Keyboard Focused Room Index
  const [focusedRoomIdx, setFocusedRoomIdx] = useState(0);

  // Modals & Slide-Up Sheets State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showRoomDetailModal, setShowRoomDetailModal] = useState(false);

  // Active Selected Room
  const [selectedRoom, setSelectedRoom] = useState(rooms[0] || null);

  // Assign Attendant Form State
  const [assignForm, setAssignForm] = useState({
    staff: STAFF_MEMBERS[0],
    turnaround: '35 min (Standard)',
    priority: 'Urgent - High VIP Checkin',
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

  // Persist Helper
  const persistRooms = useCallback((updated) => {
    setRooms(updated);
    try {
      localStorage.setItem('moliaan_erp_room_cleaning', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  }, []);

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
        const matchGuest = r.guest.toLowerCase().includes(q);
        const matchStaff = r.assignedTo.toLowerCase().includes(q);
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
      turnaround: '35 min (Standard)',
      priority: room.priority === 'Urgent' ? 'Urgent - High VIP Checkin' : 'Normal Turnover',
      notes: ''
    });
    setShowAssignModal(true);
  }, []);

  const handleConfirmAssignAndStart = (e) => {
    if (e) e.preventDefault();
    if (!selectedRoom) return;

    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: 'In Progress',
          assignedTo: assignForm.staff,
          priority: assignForm.priority.includes('Urgent') ? 'Urgent' : 'Normal',
          startedAt: Date.now()
        };
      }
      return r;
    });

    persistRooms(updated);
    notify?.(`Cleaning Started: Room ${selectedRoom.roomNo} assigned to ${assignForm.staff} (Timer Started ⏱️)`, 'info');
    setShowAssignModal(false);
  };

  const handleMarkCleanDirect = useCallback((room) => {
    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });

    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'Clean',
          lastCleaned: todayStr,
          startedAt: null
        };
      }
      return r;
    });

    persistRooms(updated);
    updateRoomCleaning?.(room.roomNo, 'Clean');
    notify?.(`Room ${room.roomNo} marked Clean & Ready! Released back to Front Desk inventory. ✨`, 'success');
  }, [rooms, persistRooms, updateRoomCleaning, notify]);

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
    setSupervisorNotes('');
    setShowInspectionModal(true);
  }, []);

  // STEP 4: INVENTORY DEDUCTION ON INSPECTION PASS
  const deductHousekeepingStock = () => {
    try {
      const raw = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_erp_inventory_items');
      if (raw) {
        let items = JSON.parse(raw);
        let updatedCount = 0;
        items = items.map((item) => {
          const nameLower = (item.name || '').toLowerCase();
          if (nameLower.includes('towel')) {
            item.currentStock = Math.max(0, (parseFloat(item.currentStock) || 0) - 2);
            updatedCount++;
          } else if (nameLower.includes('soap') || nameLower.includes('toilet') || nameLower.includes('amenit')) {
            item.currentStock = Math.max(0, (parseFloat(item.currentStock) || 0) - 2);
            updatedCount++;
          } else if (nameLower.includes('linen') || nameLower.includes('bed') || nameLower.includes('sheet')) {
            item.currentStock = Math.max(0, (parseFloat(item.currentStock) || 0) - 1);
            updatedCount++;
          }
          return item;
        });
        if (updatedCount > 0) {
          localStorage.setItem('moliaan_inventory_items', JSON.stringify(items));
          localStorage.setItem('moliaan_erp_inventory_items', JSON.stringify(items));
        }
      }
    } catch (e) {
      console.warn('Inventory sync error:', e);
    }
  };

  const handlePassInspection = () => {
    if (!selectedRoom) return;
    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });

    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: 'Clean',
          lastCleaned: todayStr,
          startedAt: null
        };
      }
      return r;
    });

    persistRooms(updated);
    updateRoomCleaning?.(selectedRoom.roomNo, 'Clean');

    if (deductLinenStock) {
      deductHousekeepingStock();
      notify?.(`Inspection Passed: Room ${selectedRoom.roomNo} released to Front Desk! Deducted 2 Towels, 2 Soaps, 1 Bedsheet from Stock. 🏆`, 'success');
    } else {
      notify?.(`Inspection Passed: Room ${selectedRoom.roomNo} certified Ready for guest check-in! 🏆`, 'success');
    }

    setShowInspectionModal(false);
  };

  const handleFailInspection = () => {
    if (!selectedRoom) return;
    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: 'Dirty',
          priority: 'Urgent'
        };
      }
      return r;
    });

    persistRooms(updated);
    notify?.(`Room ${selectedRoom.roomNo} flagged for re-cleaning: ${supervisorNotes || 'Supervisor checklist deficiency'}. ⚠️`, 'warning');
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

    const updated = rooms.map((r) => {
      if (r.roomNo === selectedRoom.roomNo) {
        return {
          ...r,
          status: maintenanceForm.setOutOfOrder ? 'Out of Order' : r.status,
          maintenanceReason: `${maintenanceForm.category}: ${maintenanceForm.description.trim()}`
        };
      }
      return r;
    });

    persistRooms(updated);
    notify?.(`Maintenance Alert: Room ${selectedRoom.roomNo} logged for ${maintenanceForm.category}. Flagged for Repairs & Fixes. 🛠️`, 'warning');
    setShowMaintenanceModal(false);
  };

  const handleResolveMaintenance = (room) => {
    const updated = rooms.map((r) => {
      if (r.roomNo === room.roomNo) {
        return {
          ...r,
          status: 'Clean',
          maintenanceReason: null
        };
      }
      return r;
    });
    persistRooms(updated);
    notify?.(`Maintenance Cleared: Room ${room.roomNo} repair completed and certified clean! ✨`, 'success');
  };

  const handleDispatchAllDirty = useCallback(() => {
    const dirtyRooms = rooms.filter((r) => r.status === 'Dirty');
    if (dirtyRooms.length === 0) {
      notify?.('All rooms are clean or in progress! ✨', 'info');
      return;
    }
    const updated = rooms.map((r) =>
      r.status === 'Dirty' ? { ...r, status: 'In Progress', startedAt: Date.now() } : r
    );
    persistRooms(updated);
    notify?.(`Dispatched cleaning crew to all ${dirtyRooms.length} dirty rooms! 🧹`, 'success');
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

    notify?.(`Housekeeping report exported successfully (${rooms.length} rooms)`, 'success');
  }, [rooms, notify]);

  // STEP 5: 100% MOUSE-FREE ERGONOMICS (Arrow keys, Enter, Space, F2, F4, F6, F9, Alt+A/G/1/2/3, Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);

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
        if (showRoomDetailModal) {
          setShowRoomDetailModal(false);
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          return;
        }
      }

      // Allow typing in text fields without triggering single-key navigation
      if (isInput) return;

      // Floor shortcuts: Alt+A, Alt+G, Alt+1, Alt+2, Alt+3
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setFloorFilter('All Floors');
        return;
      }
      if (e.altKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        setFloorFilter('Ground Floor');
        return;
      }
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        setFloorFilter('1st Floor');
        return;
      }
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        setFloorFilter('2nd Floor');
        return;
      }
      if (e.altKey && e.key === '3') {
        e.preventDefault();
        setFloorFilter('3rd Floor');
        return;
      }

      // Grid Navigation: Arrow Keys
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedRoomIdx((prev) => Math.min(filteredRooms.length - 1, prev + 1));
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedRoomIdx((prev) => Math.max(0, prev - 1));
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedRoomIdx((prev) => Math.min(filteredRooms.length - 1, prev + 4));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedRoomIdx((prev) => Math.max(0, prev - 4));
        return;
      }

      // Enter: Trigger Primary Action on Focused Room
      if (e.key === 'Enter') {
        if (showInspectionModal) {
          e.preventDefault();
          handlePassInspection();
          return;
        }
        if (!showAssignModal && !showInspectionModal && !showMaintenanceModal) {
          const currentRoom = filteredRooms[focusedRoomIdx];
          if (!currentRoom) return;
          e.preventDefault();
          if (currentRoom.status === 'Dirty') {
            handleStartCleaning(currentRoom);
          } else if (currentRoom.status === 'In Progress') {
            handleMarkCleanDirect(currentRoom);
          } else if (currentRoom.status === 'Inspection') {
            handleOpenInspection(currentRoom);
          } else if (currentRoom.status === 'Clean') {
            handleMarkCleanDirect(currentRoom);
          } else if (currentRoom.status === 'Out of Order') {
            handleResolveMaintenance(currentRoom);
          }
          return;
        }
      }

      // Space: Quick Attendant Assign for focused room
      if (e.key === ' ') {
        if (!showAssignModal && !showInspectionModal && !showMaintenanceModal) {
          e.preventDefault();
          const currentRoom = filteredRooms[focusedRoomIdx];
          if (currentRoom) handleStartCleaning(currentRoom);
          return;
        }
      }

      // In inspection modal: R to fail / re-clean
      if (showInspectionModal && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleFailInspection();
        return;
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
    showRoomDetailModal,
    searchQuery,
    handleStartCleaning,
    handleMarkCleanDirect,
    handleOpenInspection,
    handleOpenMaintenance,
    handleDispatchAllDirty,
    handleExportReport
  ]);

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* =========================================================================
       * 1. DESKTOP WORKSTATION VIEW (>= 1024px)
       * Complete zero-scroll executive grid workstation
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-full flex-1 overflow-hidden bg-[#f8fafc] select-none antialiased gap-2.5">
        {/* Desktop Header - STEP 1: Hero Action Bar & Unified Hotkeys */}
        <header className="h-12 flex items-center justify-between px-4 bg-white border border-slate-200/90 rounded-2xl shrink-0 z-20 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black text-slate-900 leading-tight tracking-tight">
                Room Cleaning &amp; Turnaround
              </h1>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-300 flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                {metrics.dirtyNeeded} ROOMS NEED CLEANING
              </span>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 select-none">
            {/* Assign Staff (F2) */}
            <button
              type="button"
              onClick={() => {
                const currentRoom = filteredRooms[focusedRoomIdx] || rooms[0];
                if (currentRoom) handleStartCleaning(currentRoom);
              }}
              className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              title="Assign Staff (Press F2)"
            >
              <UserCheck className="w-3.5 h-3.5 text-slate-600" />
              <span>Assign Staff</span>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                F2
              </span>
            </button>

            {/* Dispatch All Dirty (F4) */}
            <button
              type="button"
              onClick={handleDispatchAllDirty}
              className="h-8 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
              title="Dispatch All Dirty Rooms (Press F4)"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Dispatch All Dirty</span>
              <span className="text-[10px] font-mono font-bold bg-blue-700/80 text-blue-100 px-1.5 py-0.2 rounded border border-blue-400/40">
                F4
              </span>
            </button>

            {/* Report Maintenance (F9) - High-Contrast Amber / Orange */}
            <button
              type="button"
              onClick={() => {
                const currentRoom = filteredRooms[focusedRoomIdx] || rooms[0];
                handleOpenMaintenance(currentRoom);
              }}
              className="h-8 px-3 rounded-xl bg-orange-50 border border-orange-300 text-orange-800 hover:bg-orange-100 text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              title="Report Defect / Maintenance (Press F9)"
            >
              <Wrench className="w-3.5 h-3.5 text-orange-600" />
              <span>Report Maintenance</span>
              <span className="text-[10px] font-mono font-bold bg-orange-200/80 text-orange-900 px-1.5 py-0.2 rounded border border-orange-300">
                F9
              </span>
            </button>

            {/* Export Report (F6) */}
            <button
              type="button"
              onClick={handleExportReport}
              className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              title="Export Daily Housekeeping Report (Press F6)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Report</span>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                F6
              </span>
            </button>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-1 pb-2 gap-2.5">
          {/* STEP 2: HIGH-DENSITY METRIC BAR (Height 56px, Single Row of 5 Cards) */}
          <div className="grid grid-cols-5 gap-2.5 h-14 flex-shrink-0">
            {/* 1. Ready / Clean */}
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-1.5 rounded-xl flex items-center justify-between shadow-2xs">
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block font-mono">
                  Ready / Clean
                </span>
                <p className="text-[10px] text-emerald-700 font-medium">Released to Front Desk</p>
              </div>
              <span className="text-xl font-black font-mono tracking-tight text-emerald-950">
                {metrics.readyClean}
              </span>
            </div>

            {/* 2. Dirty (Needs Cleaning) */}
            <div className="bg-amber-50 border border-amber-300 text-amber-900 px-3 py-1.5 rounded-xl flex items-center justify-between shadow-2xs">
              <div>
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block font-mono">
                  Dirty (Needs Clean)
                </span>
                <p className="text-[10px] text-amber-700 font-medium">Turnover required</p>
              </div>
              <span className="text-xl font-black font-mono tracking-tight text-amber-950">
                {metrics.dirtyNeeded}
              </span>
            </div>

            {/* 3. In-Progress */}
            <div className="bg-indigo-50 border border-indigo-200 text-indigo-900 px-3 py-1.5 rounded-xl flex items-center justify-between shadow-2xs">
              <div>
                <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block font-mono">
                  In-Progress
                </span>
                <p className="text-[10px] text-indigo-700 font-medium">Attendants on duty</p>
              </div>
              <span className="text-xl font-black font-mono tracking-tight text-indigo-950">
                {metrics.inProgress}
              </span>
            </div>

            {/* 4. Inspection Due */}
            <div className="bg-sky-50 border border-sky-200 text-sky-900 px-3 py-1.5 rounded-xl flex items-center justify-between shadow-2xs">
              <div>
                <span className="text-[10px] font-bold text-sky-700 uppercase tracking-wider block font-mono">
                  Inspection Due
                </span>
                <p className="text-[10px] text-sky-700 font-medium">Supervisor check</p>
              </div>
              <span className="text-xl font-black font-mono tracking-tight text-sky-950">
                {metrics.inspectionDue}
              </span>
            </div>

            {/* 5. Out of Order */}
            <div className="bg-orange-50 border border-orange-300 text-orange-900 px-3 py-1.5 rounded-xl flex items-center justify-between shadow-2xs">
              <div>
                <span className="text-[10px] font-bold text-orange-800 uppercase tracking-wider block font-mono">
                  Out of Order
                </span>
                <p className="text-[10px] text-orange-700 font-medium">Maintenance hold</p>
              </div>
              <span className="text-xl font-black font-mono tracking-tight text-orange-950">
                {metrics.outOfOrder}
              </span>
            </div>
          </div>

          {/* STEP 2: CLEAN SINGLE-ROW FILTER TOOLBAR */}
          <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-2xs flex items-center justify-between gap-2.5 flex-shrink-0">
            {/* Left: Compact Floor Tabs */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs font-bold">
              {FLOORS_LIST.map((fl) => (
                <button
                  key={fl.val}
                  type="button"
                  onClick={() => setFloorFilter(fl.val)}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    floorFilter === fl.val
                      ? 'bg-white text-blue-700 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span>{fl.label}</span>
                  <span className="text-[9px] font-mono text-slate-400">{fl.keyHint}</span>
                </button>
              ))}
            </div>

            {/* Center: Status Pills */}
            <div className="flex items-center gap-1">
              {[
                { label: 'All', value: 'All', count: rooms.length },
                { label: 'Dirty', value: 'Dirty', count: metrics.dirtyNeeded },
                { label: 'In-Progress', value: 'In Progress', count: metrics.inProgress },
                { label: 'Inspection', value: 'Inspection', count: metrics.inspectionDue },
                { label: 'Clean', value: 'Clean', count: metrics.readyClean },
                { label: 'Out of Order', value: 'Out of Order', count: metrics.outOfOrder }
              ].map((sf) => (
                <button
                  key={sf.value}
                  type="button"
                  onClick={() => setStatusFilter(sf.value)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                    statusFilter === sf.value
                      ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{sf.label}</span>
                  <span className="text-[10px] font-mono opacity-80">[{sf.count}]</span>
                </button>
              ))}
            </div>

            {/* Right: Quick Search input */}
            <div className="relative w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search room #, guest, staff..."
                className="w-60 h-8 rounded-lg border border-slate-200 bg-slate-50 text-xs pl-8 pr-7 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* STEP 3: SAAS ROOM CARDS GRID WITH 4PX LEFT SEMANTIC INDICATORS */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 pr-1">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
              {filteredRooms.map((room, index) => {
                const isFocused = focusedRoomIdx === index;

                // 4px Semantic Bar color definition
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

                // Status Badge pill styles
                const statusPillStyle =
                  room.status === 'Dirty'
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : room.status === 'In Progress'
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                    : room.status === 'Inspection'
                    ? 'bg-sky-100 text-sky-900 border-sky-300'
                    : room.status === 'Clean'
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    : 'bg-orange-100 text-orange-900 border-orange-300';

                return (
                  <div
                    key={room.roomNo}
                    onClick={() => {
                      setFocusedRoomIdx(index);
                      setSelectedRoom(room);
                    }}
                    className={`relative bg-white rounded-xl border shadow-2xs transition-all p-3 flex flex-col justify-between min-h-[148px] overflow-hidden cursor-pointer ${
                      isFocused
                        ? 'ring-2 ring-indigo-600 border-indigo-600 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                    }`}
                  >
                    {/* 4px Left Semantic Accent Indicator */}
                    <div className={`w-1 absolute left-0 top-0 bottom-0 ${barColor}`} />

                    <div className="pl-1">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-black text-slate-900 leading-none">
                              Room {room.roomNo}
                            </span>
                            {room.priority === 'Urgent' && (
                              <span className="bg-rose-100 text-rose-800 border border-rose-300 text-[9px] font-black px-1.5 py-0.5 rounded animate-pulse">
                                Urgent
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">
                            {room.roomType} • {room.floor}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${statusPillStyle}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${barColor}`} />
                            <span>{room.status}</span>
                          </span>

                          {/* Quick Maintenance Flag Wrench Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenMaintenance(room);
                            }}
                            className="hover:bg-orange-100 text-slate-400 hover:text-orange-700 p-1 rounded-lg transition-colors cursor-pointer"
                            title="Report Maintenance Issue for this room"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Card Body: Occupancy & Staff Telemetry */}
                      <div className="mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px] space-y-0.5">
                        <div className="flex items-center justify-between text-slate-700">
                          <span className="text-slate-500">Guest:</span>
                          <span className="font-semibold text-slate-900 truncate">
                            {room.guest !== '-' ? room.guest : 'Vacant / Checked-Out'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-500 text-[10px]">
                          <span>Checkout:</span>
                          <span className="font-mono">{room.checkout}</span>
                        </div>
                      </div>

                      {/* Attendant & Live Cleaning Timer */}
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-semibold text-slate-800 text-[11px]">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{room.assignedTo ? `👤 ${room.assignedTo}` : 'Unassigned'}</span>
                        </span>

                        <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>
                            {room.status === 'In Progress'
                              ? '⏱ 18 min in progress'
                              : room.lastCleaned || 'Checked out 11:00 AM'}
                          </span>
                        </span>
                      </div>

                      {/* Maintenance reason banner if Out of Order */}
                      {room.maintenanceReason && (
                        <div className="mt-1.5 p-1 bg-orange-50 border border-orange-200 rounded text-[10px] text-orange-800 font-medium truncate flex items-center gap-1">
                          <Wrench className="w-3 h-3 shrink-0 text-orange-600" />
                          <span className="truncate">{room.maintenanceReason}</span>
                        </div>
                      )}
                    </div>

                    {/* Card Footer Action Buttons (Streamlined & Non-Red) */}
                    <div className="pt-2 border-t border-slate-100 pl-1 mt-2">
                      {room.status === 'Dirty' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartCleaning(room);
                          }}
                          className="w-full bg-slate-900 text-white hover:bg-slate-800 h-7 rounded-lg text-xs font-bold flex items-center justify-between px-2.5 shadow-2xs cursor-pointer active:scale-98 transition-all"
                        >
                          <div className="flex items-center gap-1.5">
                            <Play className="w-3 h-3 fill-white" />
                            <span>Start Cleaning</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1 py-0.2 rounded bg-slate-800 text-slate-300 font-bold border border-slate-700">
                            Enter
                          </kbd>
                        </button>
                      ) : room.status === 'In Progress' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkCleanDirect(room);
                          }}
                          className="w-full bg-indigo-600 text-white hover:bg-indigo-700 h-7 rounded-lg text-xs font-bold flex items-center justify-between px-2.5 shadow-xs cursor-pointer active:scale-98 transition-all"
                        >
                          <div className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Mark Cleaned</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1 py-0.2 rounded bg-indigo-700 text-indigo-100 font-bold border border-indigo-400/40">
                            Enter
                          </kbd>
                        </button>
                      ) : room.status === 'Inspection' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenInspection(room);
                          }}
                          className="w-full bg-sky-600 text-white hover:bg-sky-700 h-7 rounded-lg text-xs font-bold flex items-center justify-between px-2.5 shadow-xs cursor-pointer active:scale-98 transition-all"
                        >
                          <div className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Audit Checklist</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1 py-0.2 rounded bg-sky-700 text-sky-100 font-bold border border-sky-400/40">
                            Enter
                          </kbd>
                        </button>
                      ) : room.status === 'Clean' ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkCleanDirect(room);
                          }}
                          className="w-full bg-emerald-50 text-emerald-800 border border-emerald-300 h-7 rounded-lg text-xs font-bold flex items-center justify-between px-2.5 shadow-2xs hover:bg-emerald-100 cursor-pointer active:scale-98 transition-all"
                        >
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Release / View</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1 py-0.2 rounded bg-emerald-100 text-emerald-700 font-bold border border-emerald-300">
                            Enter
                          </kbd>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleResolveMaintenance(room);
                          }}
                          className="w-full bg-orange-600 text-white hover:bg-orange-700 h-7 rounded-lg text-xs font-bold flex items-center justify-between px-2.5 shadow-xs cursor-pointer active:scale-98 transition-all"
                        >
                          <div className="flex items-center gap-1.5">
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Resolve Fix</span>
                          </div>
                          <kbd className="text-[10px] font-mono px-1 py-0.2 rounded bg-orange-700 text-orange-100 font-bold border border-orange-400/40">
                            Enter
                          </kbd>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Status Bar & Keyboard Guide */}
          <footer className="p-2 border-t border-slate-200 bg-slate-50/90 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
            <span>
              Showing <b className="text-slate-800">{filteredRooms.length}</b> of <b className="text-slate-800">{rooms.length}</b> total hotel rooms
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
                <span className="text-orange-800 font-bold">Issue</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Alt+Floor</kbd>
                <span>Floor</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">↑/↓/←/→</kbd>
                <span>Navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Enter</kbd>
                <span>Action</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">Space</kbd>
                <span>Assign</span>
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
                <span>Report Issue (F9)</span>
              </button>
            </div>
          }
        />

        {/* Content Body */}
        <div className="p-3 space-y-3">
          {/* Status KPI Summary Cards (2x2 Grid) */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Ready / Clean</span>
              <p className="text-base font-bold text-emerald-950 font-mono mt-0.5">{metrics.readyClean} Rooms</p>
            </div>

            <div className="bg-amber-50 border border-amber-300 p-2 rounded-xl">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Dirty / Needed</span>
              <p className="text-base font-bold text-amber-950 font-mono mt-0.5">{metrics.dirtyNeeded} Rooms</p>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 p-2 rounded-xl">
              <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider block">In Progress</span>
              <p className="text-base font-bold text-indigo-950 font-mono mt-0.5">{metrics.inProgress} Rooms</p>
            </div>

            <div className="bg-sky-50 border border-sky-200 p-2 rounded-xl">
              <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block">Inspection Due</span>
              <p className="text-base font-bold text-sky-950 font-mono mt-0.5">{metrics.inspectionDue} Rooms</p>
            </div>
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
                          {room.priority === 'Urgent' && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
                              Urgent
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
                          {room.guest !== '-' ? room.guest : 'Vacant / Checked-Out'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span>Attendant:</span>
                        <span className="font-semibold text-slate-800">
                          {room.assignedTo ? `👤 ${room.assignedTo}` : 'Unassigned'}
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-2 border-t border-slate-100">
                      {room.status === 'Dirty' ? (
                        <button
                          type="button"
                          onClick={() => handleStartCleaning(room)}
                          className="w-full h-8 bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>Start Cleaning</span>
                        </button>
                      ) : room.status === 'In Progress' ? (
                        <button
                          type="button"
                          onClick={() => handleMarkCleanDirect(room)}
                          className="w-full h-8 bg-indigo-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Mark Cleaned</span>
                        </button>
                      ) : room.status === 'Inspection' ? (
                        <button
                          type="button"
                          onClick={() => handleOpenInspection(room)}
                          className="w-full h-8 bg-sky-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Audit Checklist</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkCleanDirect(room)}
                          className="w-full h-8 bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Release Ready</span>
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
       * STEP 4: FUNCTIONAL INSPECTION MODAL & LINEN CONSUMPTION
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
                    {selectedRoom.roomType} • Cleaned by {selectedRoom.assignedTo || 'Sunita'}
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
              {/* Room Telemetry Strip */}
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
                    Automatically deducts 2 Bath Towels, 2 Soaps, 1 Bed Sheet from Stock &amp; Inventory upon passing inspection.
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
                  onClick={handlePassInspection}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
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
                    options={[
                      'Urgent - High VIP Checkin',
                      'Normal Turnover',
                      'Low Priority Daily Service'
                    ]}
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
                  placeholder="e.g. Guest requested extra hypo-allergenic pillows, replace bathmat"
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
       * MODAL 3: REPORT DAMAGE / MAINTENANCE (F9) - High Contrast Amber / Orange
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
    </div>
  );
};

export default RoomCleaningModule;
