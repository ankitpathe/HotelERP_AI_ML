import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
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
  Award
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * INITIAL 16 AUTHENTIC ROOMS DATASET (Across All 4 Floors)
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
    status: 'Dirty', // 'Clean' | 'Dirty' | 'In Progress' | 'Inspection' | 'Out of Order'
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
    startedAt: Date.now() - 14 * 60 * 1000 // 14 mins ago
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
    startedAt: Date.now() - 22 * 60 * 1000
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
  'All Floors',
  'Ground Floor',
  '1st Floor',
  '2nd Floor',
  '3rd Floor'
];

const STATUS_FILTERS = [
  { label: 'All Rooms', value: 'All' },
  { label: 'Dirty (Urgent)', value: 'Dirty' },
  { label: 'In-Progress', value: 'In Progress' },
  { label: 'Inspection', value: 'Inspection' },
  { label: 'Clean / Ready', value: 'Clean' },
  { label: 'Out of Order', value: 'Out of Order' }
];

export const RoomCleaningModule = () => {
  const navigate = useNavigate();
  const { notify, updateRoomCleaning } = useHotelContext();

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

  // Modals & 92vh Slide-Up Sheets State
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

  // Inspection Checklist Form State
  const [inspectionChecks, setInspectionChecks] = useState({
    linen: true,
    bathroom: true,
    minibar: true,
    appliances: true,
    surfaces: true,
    curtains: true
  });
  const [supervisorNotes, setSupervisorNotes] = useState('');

  // Maintenance Issue Form State (F9)
  const [maintenanceForm, setMaintenanceForm] = useState({
    category: 'Plumbing & Leakage',
    description: '',
    priority: 'Urgent - Immediate Fix Required',
    setOutOfOrder: true
  });

  // Persist Helper
  const persistRooms = (updated) => {
    setRooms(updated);
    try {
      localStorage.setItem('moliaan_erp_room_cleaning', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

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

  // Handlers for Room Action Buttons
  const handleStartCleaning = (room) => {
    setSelectedRoom(room);
    setAssignForm({
      staff: room.assignedTo || STAFF_MEMBERS[0],
      turnaround: '35 min (Standard)',
      priority: room.priority === 'Urgent' ? 'Urgent - High VIP Checkin' : 'Normal Turnover',
      notes: ''
    });
    setShowAssignModal(true);
  };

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

  const handleMarkCleanDirect = (room) => {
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
  };

  const handleOpenInspection = (room) => {
    setSelectedRoom(room);
    setInspectionChecks({
      linen: true,
      bathroom: true,
      minibar: true,
      appliances: true,
      surfaces: true,
      curtains: true
    });
    setSupervisorNotes('');
    setShowInspectionModal(true);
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
    notify?.(`Supervisory Inspection Passed: Room ${selectedRoom.roomNo} certified 100% Ready! 🏆`, 'success');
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

  const handleOpenMaintenance = (room = null) => {
    const target = room || selectedRoom || rooms[0];
    setSelectedRoom(target);
    setMaintenanceForm({
      category: 'Plumbing & Leakage',
      description: '',
      priority: 'Urgent - Immediate Fix Required',
      setOutOfOrder: true
    });
    setShowMaintenanceModal(true);
  };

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
    notify?.(`Maintenance Ticket Created: Room ${selectedRoom.roomNo} logged for ${maintenanceForm.category}. Flagged for Repairs & Fixes. 🛠️`, 'error');
    setShowMaintenanceModal(false);
  };

  // Keyboard Navigation: F9 for Maintenance
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F9') {
        e.preventDefault();
        handleOpenMaintenance();
      } else if (e.key === 'Escape') {
        setShowAssignModal(false);
        setShowInspectionModal(false);
        setShowMaintenanceModal(false);
        setShowRoomDetailModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRoom]);

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* =========================================================================
       * 1. DESKTOP WORKSTATION VIEW (>= 1024px)
       * Complete zero-scroll executive grid workstation preserved untouched
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f8fafc] -m-5 select-none antialiased">
        {/* Desktop Header */}
        <header className="h-[52px] bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight flex items-center gap-2">
                <span>Room Cleaning &amp; Housekeeping</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold">
                  ROOM TURNAROUND KDS
                </span>
              </h1>
              <p className="text-xs text-slate-500 leading-none">
                Real-time room status, cleaning timers, inspection checklists, and maintenance alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 select-none">
            <button
              type="button"
              onClick={() => handleOpenMaintenance()}
              className="h-9 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
            >
              <Wrench className="w-4 h-4" />
              <span>Report Damage (F9)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const dirtyRooms = rooms.filter((r) => r.status === 'Dirty');
                if (dirtyRooms.length === 0) {
                  notify?.('All rooms are clean or in progress! ✨', 'info');
                  return;
                }
                const updated = rooms.map((r) =>
                  r.status === 'Dirty' ? { ...r, status: 'In Progress', startedAt: Date.now() } : r
                );
                persistRooms(updated);
                notify?.(`Dispatched cleaning crew to ${dirtyRooms.length} dirty rooms! 🧹`, 'success');
              }}
              className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Dispatch All Dirty</span>
            </button>

            <button
              type="button"
              onClick={() => notify?.('Housekeeping daily turnaround audit report exported! 📄', 'success')}
              className="h-9 px-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-slate-50 shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export</span>
            </button>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-3 pb-2 gap-2.5">
          {/* Status KPI Grid (4 Cards Row) */}
          <div className="grid grid-cols-4 gap-2.5 flex-shrink-0">
            <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-emerald-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Ready / Clean Rooms</span>
                <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-emerald-950 font-mono tracking-tight">{metrics.readyClean} Rooms</p>
                <p className="text-[10px] text-emerald-700 font-medium">Released to Front Desk inventory</p>
              </div>
            </div>

            <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200 text-rose-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Dirty / Needs Cleaning</span>
                <div className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-rose-950 font-mono tracking-tight">{metrics.dirtyNeeded} Rooms</p>
                <p className="text-[10px] text-rose-600 font-medium">Checkout turnovers requiring crew</p>
              </div>
            </div>

            <div className="bg-blue-50/70 p-2.5 rounded-xl border border-blue-200 text-blue-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Cleaning In-Progress</span>
                <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-blue-950 font-mono tracking-tight">{metrics.inProgress} Rooms</p>
                <p className="text-[10px] text-blue-600 font-medium">Attendants actively servicing</p>
              </div>
            </div>

            <div className="bg-purple-50/70 p-2.5 rounded-xl border border-purple-200 text-purple-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Inspection Due</span>
                <div className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-purple-950 font-mono tracking-tight">{metrics.inspectionDue} Rooms</p>
                <p className="text-[10px] text-purple-600 font-medium">Supervisor audit checklist needed</p>
              </div>
            </div>
          </div>

          {/* Controls & Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-2.5 shadow-2xs flex items-center justify-between gap-3 flex-shrink-0">
            <div className="flex items-center gap-3">
              {/* Floor Switcher */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
                {FLOORS_LIST.map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setFloorFilter(fl)}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      floorFilter === fl ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {fl}
                  </button>
                ))}
              </div>

              {/* Status Chips */}
              <div className="flex items-center gap-1">
                {STATUS_FILTERS.map((sf) => (
                  <button
                    key={sf.value}
                    type="button"
                    onClick={() => setStatusFilter(sf.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      statusFilter === sf.value
                        ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Instant Search Bar */}
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search room #, guest, attendant..."
                className="w-full bg-slate-50 text-xs pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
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

          {/* Desktop Rooms Grid (Zero Scrollbar Distortion) */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 pr-1">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
              {filteredRooms.map((room) => (
                <div
                  key={room.roomNo}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-2.5 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header Row: Room No + Type + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-lg text-slate-900 tracking-tight leading-none">
                            Room {room.roomNo}
                          </span>
                          {room.priority === 'Urgent' && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 border border-rose-200">
                              Urgent
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          {room.roomType} • {room.floor}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0 ${
                          room.status === 'Clean'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : room.status === 'Dirty'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : room.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : room.status === 'Inspection'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            room.status === 'Clean'
                              ? 'bg-emerald-600'
                              : room.status === 'Dirty'
                              ? 'bg-rose-600'
                              : room.status === 'In Progress'
                              ? 'bg-blue-600 animate-pulse'
                              : room.status === 'Inspection'
                              ? 'bg-purple-600'
                              : 'bg-slate-600'
                          }`}
                        />
                        <span>{room.status}</span>
                      </span>
                    </div>

                    {/* Guest Occupancy & Checkout Strip */}
                    <div className="mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100 text-[11px] space-y-0.5">
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="text-slate-500">Occupancy:</span>
                        <span className="font-semibold text-slate-900 truncate">
                          {room.guest !== '-' ? room.guest : 'Vacant / Departed'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500 text-[10px]">
                        <span>Checkout:</span>
                        <span>{room.checkout}</span>
                      </div>
                    </div>

                    {/* Attendant & Timer Strip */}
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{room.assignedTo || 'Unassigned'}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{room.status === 'In Progress' ? '24m cleaning' : room.lastCleaned}</span>
                      </span>
                    </div>

                    {/* Maintenance Alert text if Out of Order */}
                    {room.maintenanceReason && (
                      <div className="mt-2 p-1.5 bg-rose-50 border border-rose-200 rounded-lg text-[10px] text-rose-700 font-semibold flex items-center gap-1">
                        <Wrench className="w-3 h-3 shrink-0" />
                        <span className="truncate">{room.maintenanceReason}</span>
                      </div>
                    )}
                  </div>

                  {/* Room Card Action Array */}
                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5">
                    {room.status === 'Dirty' ? (
                      <button
                        type="button"
                        onClick={() => handleStartCleaning(room)}
                        className="py-1.5 px-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Start Clean</span>
                      </button>
                    ) : room.status === 'In Progress' ? (
                      <button
                        type="button"
                        onClick={() => handleMarkCleanDirect(room)}
                        className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Mark Clean</span>
                      </button>
                    ) : room.status === 'Inspection' ? (
                      <button
                        type="button"
                        onClick={() => handleOpenInspection(room)}
                        className="py-1.5 px-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStartCleaning(room)}
                        className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3 text-slate-500" />
                        <span>Re-Clean</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenMaintenance(room)}
                      className="py-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Wrench className="w-3 h-3 text-rose-500" />
                      <span>Issue (F9)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Desktop Status Bar */}
          <footer className="p-2 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
            <span>
              Showing <b className="text-slate-800">{filteredRooms.length}</b> of <b className="text-slate-800">{rooms.length}</b> total hotel rooms
            </span>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-bold text-slate-700">F9</kbd>
                <span>Report Damage</span>
              </span>
              <span>|</span>
              <span>
                Turnaround Rate: <b className="text-emerald-700 font-bold">88% Clean</b>
              </span>
            </div>
          </footer>
        </main>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP HOUSEKEEPING VIEW (< 1024px)
       * Stacks vertically with zero horizontal scroll & direct action buttons
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8fafc] text-slate-900 select-none pb-20">
        {/* Standardized Mobile Hero Section - Zero Top Gap */}
        <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">Room Cleaning</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                  {metrics.dirtyNeeded} Dirty • {metrics.readyClean} Ready
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenMaintenance()}
              className="h-8 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <Wrench className="w-3.5 h-3.5 text-rose-600" />
              <span>Issue</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const dirtyRooms = rooms.filter((r) => r.status === 'Dirty');
                if (dirtyRooms.length === 0) {
                  notify?.('All rooms clean or in progress! ✨', 'info');
                  return;
                }
                const updated = rooms.map((r) =>
                  r.status === 'Dirty' ? { ...r, status: 'In Progress', startedAt: Date.now() } : r
                );
                persistRooms(updated);
                notify?.(`Dispatched cleaning crew to ${dirtyRooms.length} rooms! 🧹`, 'success');
              }}
              className="h-8 px-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Clean All</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-3 space-y-3">

          {/* 4 Status KPI Summary Cards (2x2 Grid) */}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
            <div className="bg-emerald-50/70 p-2 rounded-xl border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Ready / Clean</span>
              <p className="text-base font-bold text-emerald-950 font-mono mt-0.5">{metrics.readyClean} Rooms</p>
            </div>

            <div className="bg-rose-50/70 p-2 rounded-xl border border-rose-200">
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Dirty / Needed</span>
              <p className="text-base font-bold text-rose-950 font-mono mt-0.5">{metrics.dirtyNeeded} Rooms</p>
            </div>

            <div className="bg-blue-50/70 p-2 rounded-xl border border-blue-200">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Cleaning Now</span>
              <p className="text-base font-bold text-blue-950 font-mono mt-0.5">{metrics.inProgress} Rooms</p>
            </div>

            <div className="bg-purple-50/70 p-2 rounded-xl border border-purple-200">
              <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Inspection Due</span>
              <p className="text-base font-bold text-purple-950 font-mono mt-0.5">{metrics.inspectionDue} Rooms</p>
            </div>
          </div>

          {/* Instant Search Bar */}
          <div className="relative flex items-center w-full h-8.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search room #, guest, attendant..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Floor Switcher Strip (Horizontal Scroll, 0 X-overflow on page) */}
          <div className="overflow-x-auto no-scrollbar flex items-center gap-1.5 py-1">
            {FLOORS_LIST.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setFloorFilter(fl)}
                className={`h-7 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  floorFilter === fl
                    ? 'bg-blue-600 text-white shadow-2xs font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {fl}
              </button>
            ))}
          </div>

          {/* Status Quick Filter Pills (4 Grid Columns) */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-[11px] font-bold text-center">
            {[
              { label: 'All', val: 'All' },
              { label: 'Dirty', val: 'Dirty' },
              { label: 'Cleaning', val: 'In Progress' },
              { label: 'Ready', val: 'Clean' }
            ].map((f) => (
              <button
                key={f.val}
                type="button"
                onClick={() => setStatusFilter(f.val)}
                className={`py-1.5 px-1 rounded-lg transition-all cursor-pointer truncate ${
                  statusFilter === f.val
                    ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Room Cards Feed */}
        <div className="flex flex-col space-y-3 w-full max-w-full overflow-x-hidden">
          {filteredRooms.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
              <Sparkles className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-xs font-bold text-slate-700">No rooms matched your filters</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Try changing floor or status filters.</p>
            </div>
          ) : (
            filteredRooms.map((room) => (
              <div
                key={room.roomNo}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-3 transition-all hover:border-slate-300"
              >
                {/* Header: Room Number + Type + Status Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-base text-slate-900">
                        Room {room.roomNo}
                      </span>
                      {room.priority === 'Urgent' && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 border border-rose-200">
                          Urgent
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {room.roomType} • {room.floor}
                    </p>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0 ${
                      room.status === 'Clean'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : room.status === 'Dirty'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : room.status === 'In Progress'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : room.status === 'Inspection'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : 'bg-slate-100 text-slate-700 border border-slate-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        room.status === 'Clean'
                          ? 'bg-emerald-600'
                          : room.status === 'Dirty'
                          ? 'bg-rose-600'
                          : room.status === 'In Progress'
                          ? 'bg-blue-600 animate-pulse'
                          : room.status === 'Inspection'
                          ? 'bg-purple-600'
                          : 'bg-slate-600'
                      }`}
                    />
                    <span>{room.status}</span>
                  </span>
                </div>

                {/* Occupancy Info */}
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="text-slate-500">Guest:</span>
                    <span className="font-bold text-slate-900 truncate">
                      {room.guest !== '-' ? room.guest : 'Vacant / Ready Turnover'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span>Attendant:</span>
                    <span className="font-semibold text-slate-700 flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" />
                      <span>{room.assignedTo || 'Unassigned'}</span>
                    </span>
                  </div>
                </div>

                {/* Maintenance Note if applicable */}
                {room.maintenanceReason && (
                  <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-700 font-semibold flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                    <span className="truncate">{room.maintenanceReason}</span>
                  </div>
                )}

                {/* 4 Card Action Buttons in 2x2 Grid */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                  {room.status === 'Dirty' ? (
                    <button
                      type="button"
                      onClick={() => handleStartCleaning(room)}
                      className="h-8 px-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Start Cleaning</span>
                    </button>
                  ) : room.status === 'In Progress' ? (
                    <button
                      type="button"
                      onClick={() => handleMarkCleanDirect(room)}
                      className="h-8 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Mark Clean</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStartCleaning(room)}
                      className="h-8 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                      <span>Re-Clean</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenInspection(room)}
                    className="h-8 px-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                    <span>Inspect</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkCleanDirect(room)}
                    className="h-8 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Release Ready</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenMaintenance(room)}
                    className="h-8 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                  >
                    <Wrench className="w-3.5 h-3.5 text-rose-600" />
                    <span>Report (F9)</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* =========================================================================
       * MODAL 1: 92VH SLIDE-UP BOTTOM SHEET: ASSIGN ATTENDANT & START CLEANING
       * ========================================================================= */}
      {showAssignModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowAssignModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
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
       * MODAL 2: 92VH SLIDE-UP BOTTOM SHEET: SUPERVISOR INSPECTION CHECKLIST
       * ========================================================================= */}
      {showInspectionModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowInspectionModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold flex-shrink-0">
                  <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Room Inspection • Room {selectedRoom.roomNo}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Attendant: {selectedRoom.assignedTo || 'Sunita'} • Quality Audit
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
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-xs">Housekeeping Quality Standards</span>
                <button
                  type="button"
                  onClick={() =>
                    setInspectionChecks({
                      linen: true,
                      bathroom: true,
                      minibar: true,
                      appliances: true,
                      surfaces: true,
                      curtains: true
                    })
                  }
                  className="text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200 cursor-pointer"
                >
                  Check All
                </button>
              </div>

              {/* Checklist items */}
              <div className="space-y-2">
                {[
                  { key: 'linen', label: 'Clean bed linen changed, duvet smooth, 4 pillows dressed' },
                  { key: 'bathroom', label: 'Bathroom sanitized, fresh bath & hand towels, toiletries restocked' },
                  { key: 'minibar', label: 'Mini-bar checked, water bottles & coffee station replenished' },
                  { key: 'appliances', label: 'Air conditioner tested, Smart TV & remote operational' },
                  { key: 'surfaces', label: 'All surfaces dusted, mirrors streak-free, zero trash in bins' },
                  { key: 'curtains', label: 'Carpet vacuumed, balcony clean, zero room odor' }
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
                      className="w-4 h-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-slate-800">{item.label}</span>
                  </label>
                ))}
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Supervisor Inspection Notes</label>
                <textarea
                  value={supervisorNotes}
                  onChange={(e) => setSupervisorNotes(e.target.value)}
                  placeholder="e.g. Excellent setup, ready for VIP check-in at 2 PM"
                  className="w-full h-18 p-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none resize-none text-slate-800"
                />
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleFailInspection}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold flex-1 cursor-pointer transition-all text-xs"
                >
                  Needs Re-Cleaning
                </button>
                <button
                  type="button"
                  onClick={handlePassInspection}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Pass &amp; Release Ready</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: 92VH SLIDE-UP BOTTOM SHEET: REPORT DAMAGE / MAINTENANCE (F9)
       * ========================================================================= */}
      {showMaintenanceModal && selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowMaintenanceModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold flex-shrink-0">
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
                  className="w-full h-20 p-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500 outline-none resize-none text-slate-800"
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

              <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-bold text-rose-900 block">Take Room Out of Order</span>
                  <span className="text-[11px] text-rose-600">Prevents front desk from booking this room until fixed</span>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceForm.setOutOfOrder}
                  onChange={(e) => setMaintenanceForm({ ...maintenanceForm, setOutOfOrder: e.target.checked })}
                  className="w-4 h-4 text-rose-600 rounded border-rose-300 focus:ring-rose-500 cursor-pointer"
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
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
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
