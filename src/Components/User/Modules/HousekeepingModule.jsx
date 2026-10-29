import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Sparkles,
  Bed,
  List,
  BarChart3,
  Search,
  FilterX,
  ChevronDown,
  Clock,
  AlertTriangle,
  CheckCircle2,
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
  Flame,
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
  TrendingUp,
  Award,
  ShieldCheck,
  FileSpreadsheet,
  FileText,
  Settings,
  Droplets,
  Shirt,
  Coffee,
  UploadCloud,
  Info,
  Trash2,
  UserPlus,
  Users,
  Building,
  Minus
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * INITIAL 10 ROOMS DATASET (Live Mutable State)
 * ========================================================================= */
const INITIAL_ROOMS_DATA = [
  {
    roomNo: '101',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    guest: 'Rahul Mehta',
    checkinId: 'CHK-1023',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Dirty', // 'Clean' | 'Dirty' | 'In Progress' | 'Inspection' | 'Out of Order'
    assignedTo: 'Sunita',
    lastCleaned: '17 Sep 02:30 PM'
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
    lastCleaned: '18 Sep 10:15 AM'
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
    lastCleaned: '17 Sep 11:20 AM'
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
    lastCleaned: '-'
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
    lastCleaned: '18 Sep 09:45 AM'
  },
  {
    roomNo: '201',
    roomType: 'Suite',
    floor: '2nd Floor',
    guest: 'Neha Gupta',
    checkinId: 'CHK-1026',
    checkout: '18 Sep 2026 11:00 AM',
    status: 'Inspection',
    assignedTo: 'Suresh',
    lastCleaned: '18 Sep 12:10 PM'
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
    lastCleaned: '17 Sep 04:30 PM'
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
    lastCleaned: '18 Sep 11:05 AM'
  },
  {
    roomNo: '204',
    roomType: 'Deluxe Room',
    floor: '2nd Floor',
    guest: '-',
    checkinId: null,
    checkout: '-',
    status: 'In Progress',
    assignedTo: 'Ramesh',
    lastCleaned: '-'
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
    lastCleaned: '18 Sep 10:50 AM'
  }
];

/* =========================================================================
 * INITIAL 10 HOUSEKEEPING TASKS DATASET
 * ========================================================================= */
const INITIAL_TASKS_DATA = [
  {
    id: 'TSK-101',
    roomNo: '101',
    taskType: 'Room Cleaning',
    staff: 'Sunita',
    priority: 'High',
    status: 'Pending',
    dueTime: '11:45 AM',
    estDuration: '35 min',
    notes: 'Turnover cleaning after checkout, change all linens'
  },
  {
    id: 'TSK-102',
    roomNo: '103',
    taskType: 'Deep Clean',
    staff: 'Sunita',
    priority: 'High',
    status: 'Pending',
    dueTime: '12:30 PM',
    estDuration: '45 min',
    notes: 'Balcony scrub and curtain dust, sanitization required'
  },
  {
    id: 'TSK-103',
    roomNo: '104',
    taskType: 'Dusting',
    staff: 'Pooja',
    priority: 'Medium',
    status: 'In Progress',
    dueTime: '12:00 PM',
    estDuration: '20 min',
    notes: 'Fresh towels, replace water bottles and empty dustbin'
  },
  {
    id: 'TSK-104',
    roomNo: '201',
    taskType: 'Bathroom Cleaning',
    staff: 'Suresh',
    priority: 'High',
    status: 'Pending',
    dueTime: '01:00 PM',
    estDuration: '15 min',
    notes: 'Executive suite pre-arrival supervisor check'
  },
  {
    id: 'TSK-105',
    roomNo: '202',
    taskType: 'Room Cleaning',
    staff: 'Sunita',
    priority: 'Medium',
    status: 'Pending',
    dueTime: '01:30 PM',
    estDuration: '35 min',
    notes: 'Linen change, vacuum carpet and clean bathroom'
  },
  {
    id: 'TSK-106',
    roomNo: '204',
    taskType: 'Bed Sheet Change',
    staff: 'Ramesh',
    priority: 'Medium',
    status: 'In Progress',
    dueTime: '02:00 PM',
    estDuration: '25 min',
    notes: 'Guest requested hypo-allergenic duvet and pillow covers'
  },
  {
    id: 'TSK-107',
    roomNo: '102',
    taskType: 'Towel Change',
    staff: 'Ramesh',
    priority: 'Low',
    status: 'Completed',
    dueTime: '10:15 AM',
    estDuration: '20 min',
    notes: 'Bed made, coffee bar restocked, bathroom tidied'
  },
  {
    id: 'TSK-108',
    roomNo: '105',
    taskType: 'Dusting',
    staff: 'Ramesh',
    priority: 'Low',
    status: 'Completed',
    dueTime: '09:45 AM',
    estDuration: '20 min',
    notes: 'Standard morning turnover and floor sweeping'
  },
  {
    id: 'TSK-109',
    roomNo: '203',
    taskType: 'Mini Bar Refill',
    staff: 'Pooja',
    priority: 'Medium',
    status: 'Completed',
    dueTime: '11:05 AM',
    estDuration: '15 min',
    notes: 'Curtains drawn, floor mats placed, complimentary water'
  },
  {
    id: 'TSK-110',
    roomNo: '205',
    taskType: 'Deep Clean',
    staff: 'Suresh',
    priority: 'Medium',
    status: 'Completed',
    dueTime: '10:50 AM',
    estDuration: '40 min',
    notes: 'Bathroom descaling, mattress flip, AC filter check'
  }
];

const STAFF_LIST = ['Sunita', 'Ramesh', 'Pooja', 'Neha', 'Suresh'];

/* =========================================================================
 * 7-DAY TURNAROUND VELOCITY DATASET (Visual SVG Chart)
 * ========================================================================= */
const VELOCITY_DATA = [
  { day: '12 Sep', avgTime: 26, roomsCleaned: 18, score: 97.5, x: 40, y: 35 },
  { day: '13 Sep', avgTime: 24, roomsCleaned: 22, score: 98.0, x: 125, y: 55 },
  { day: '14 Sep', avgTime: 25, roomsCleaned: 20, score: 98.2, x: 210, y: 45 },
  { day: '15 Sep', avgTime: 23, roomsCleaned: 24, score: 99.0, x: 295, y: 65 },
  { day: '16 Sep', avgTime: 21, roomsCleaned: 25, score: 98.8, x: 380, y: 85 },
  { day: '17 Sep', avgTime: 22, roomsCleaned: 21, score: 98.1, x: 465, y: 75 },
  { day: 'Today', avgTime: 22, roomsCleaned: 24, score: 98.4, x: 550, y: 75 },
];

/* =========================================================================
 * ATTENDANT PERFORMANCE AUDIT DATASET
 * ========================================================================= */
const ATTENDANT_PERFORMANCE = [
  {
    name: 'Sunita',
    role: 'Morning Shift Lead',
    roomsDone: 7,
    target: 7,
    avgTime: '20 min',
    score: '99.2%',
    onTimeRate: '100%',
    badge: '★ Top Performer',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300'
  },
  {
    name: 'Pooja',
    role: 'Floor Attendant 2',
    roomsDone: 6,
    target: 6,
    avgTime: '21 min',
    score: '98.5%',
    onTimeRate: '100%',
    badge: 'On Target',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  {
    name: 'Ramesh',
    role: 'Floor Attendant 1',
    roomsDone: 6,
    target: 6,
    avgTime: '23 min',
    score: '97.8%',
    onTimeRate: '100%',
    badge: 'On Target',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  {
    name: 'Suresh',
    role: 'Evening Shift Lead',
    roomsDone: 5,
    target: 5,
    avgTime: '25 min',
    score: '98.0%',
    onTimeRate: '100%',
    badge: 'On Target',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  }
];

/* =========================================================================
 * QUICK TASK TEMPLATES
 * ========================================================================= */
const QUICK_TEMPLATES = [
  {
    id: 'room-cleaning',
    label: 'Room Cleaning',
    icon: Bed,
    title: 'Clean and prepare room for next guest',
    instructions: 'Change bed sheets, clean bathroom, dust furniture, vacuum floor, and restock amenities.',
    checklist: [
      { id: 1, text: 'Fitted bed sheet changed', done: false },
      { id: 2, text: 'Bathroom scrubbed & dried', done: false },
      { id: 3, text: 'Amenities restocked', done: false },
      { id: 4, text: 'Floor mopped / vacuumed', done: false }
    ],
    taskType: 'Room Cleaning'
  },
  {
    id: 'bed-sheet',
    label: 'Bed Sheet Change',
    icon: Layers,
    title: 'Change King Size Bed Linens & Duvet',
    instructions: 'Replace bed sheets, pillow covers, and duvet cover with freshly laundered hotel linen.',
    checklist: [
      { id: 1, text: 'Fitted sheet replaced', done: false },
      { id: 2, text: '4 pillow covers changed', done: false },
      { id: 3, text: 'Duvet cover tucked', done: false }
    ],
    taskType: 'Bed Sheet Change'
  },
  {
    id: 'bath-cleaning',
    label: 'Bathroom Cleaning',
    icon: Droplets,
    title: 'Deep Bathroom Sanitization & Towel Restock',
    instructions: 'Scrub shower tiles, descale toilet and sink, wipe glass mirror, replace bath & hand towels.',
    checklist: [
      { id: 1, text: 'Mirror polished', done: false },
      { id: 2, text: 'Shower enclosure sanitized', done: false },
      { id: 3, text: 'Fresh towel set hung', done: false },
      { id: 4, text: 'Toiletry kit placed', done: false }
    ],
    taskType: 'Bathroom Cleaning'
  },
  {
    id: 'dusting',
    label: 'Dusting',
    icon: Sparkles,
    title: 'Surface Dusting & Balcony Wipe-down',
    instructions: 'Wipe bedside tables, headboard, wardrobe, TV console, and sweep the private balcony.',
    checklist: [
      { id: 1, text: 'Bedside tables dusted', done: false },
      { id: 2, text: 'TV console wiped', done: false },
      { id: 3, text: 'Balcony swept', done: false }
    ],
    taskType: 'Dusting'
  },
  {
    id: 'towel-change',
    label: 'Towel Change',
    icon: Shirt,
    title: 'Fresh Bath Towels & Mat Replacement',
    instructions: 'Remove damp towels and place fresh embroidered bath towels, hand towels, and bath mat.',
    checklist: [
      { id: 1, text: '2 Bath towels replaced', done: false },
      { id: 2, text: '2 Hand towels replaced', done: false },
      { id: 3, text: 'Bath mat laid', done: false }
    ],
    taskType: 'Towel Change'
  },
  {
    id: 'minibar',
    label: 'Mini Bar Refill',
    icon: Coffee,
    title: 'Mini Bar Beverage & Snack Restocking',
    instructions: 'Check mini-fridge inventory, record consumption, and restock soft drinks, chips, and water bottles.',
    checklist: [
      { id: 1, text: 'Water bottles restocked', done: false },
      { id: 2, text: 'Soda & juices replenished', done: false },
      { id: 3, text: 'Consumption docket noted', done: false }
    ],
    taskType: 'Mini Bar Refill'
  }
];

/* =========================================================================
 * WEB AUDIO API ENTERPRISE SYNTHESIZER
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

/* =========================================================================
 * SELECT OPTIONS CONSTANTS (Avatars, Badges & Icons)
 * ========================================================================= */
const STAFF_SELECT_OPTIONS = [
  { value: 'Sunita', label: 'Sunita (Morning Shift Lead)', avatar: 'S' },
  { value: 'Ramesh', label: 'Ramesh (Floor Attendant 1)', avatar: 'R' },
  { value: 'Pooja', label: 'Pooja (Floor Attendant 2)', avatar: 'P' },
  { value: 'Neha', label: 'Neha (Afternoon Attendant)', avatar: 'N' },
  { value: 'Suresh', label: 'Suresh (Maintenance & Deep Clean)', avatar: 'S' }
];

const ADDITIONAL_STAFF_OPTIONS = [
  { value: 'None', label: 'None (Solo Attendant)' },
  ...STAFF_SELECT_OPTIONS
];

const PRIORITY_SELECT_OPTIONS = [
  { value: 'Urgent', label: 'Urgent Priority', badgeClass: 'bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'High', label: 'High Priority', badgeClass: 'bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'Medium', label: 'Medium Priority', badgeClass: 'bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'Low', label: 'Low Priority', badgeClass: 'bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-md' }
];

const STATUS_SELECT_OPTIONS = [
  { value: 'Pending', label: 'Pending', badgeClass: 'bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'In Progress', label: 'In Progress', badgeClass: 'bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'Completed', label: 'Completed', badgeClass: 'bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md' }
];

const TASK_TYPE_SELECT_OPTIONS = [
  { value: 'Room Cleaning', label: 'Room Cleaning' },
  { value: 'Bed Sheet Change', label: 'Bed Sheet Change' },
  { value: 'Bathroom Cleaning', label: 'Bathroom Cleaning' },
  { value: 'Dusting', label: 'Surface Dusting' },
  { value: 'Towel Change', label: 'Towel & Linen Replacement' },
  { value: 'Mini Bar Refill', label: 'Mini Bar Refill' },
  { value: 'Deep Clean', label: 'Deep Cleaning & Sanitization' },
  { value: 'Supervisor Inspection', label: 'Supervisor Inspection' }
];

const REPEAT_OPTIONS = [
  { value: 'Does not repeat', label: 'Does not repeat' },
  { value: 'Daily', label: 'Daily (Every Morning)' },
  { value: 'Weekly', label: 'Weekly Schedule' },
  { value: 'Every Checkout', label: 'Every Guest Checkout' }
];

const TIME_OPTIONS = [
  { value: '09:00 AM', label: '09:00 AM' },
  { value: '10:00 AM', label: '10:00 AM' },
  { value: '11:00 AM', label: '11:00 AM' },
  { value: '12:00 PM', label: '12:00 PM' },
  { value: '01:00 PM', label: '01:00 PM' },
  { value: '02:00 PM', label: '02:00 PM' },
  { value: '03:00 PM', label: '03:00 PM' },
  { value: '04:00 PM', label: '04:00 PM' },
  { value: '05:00 PM', label: '05:00 PM' },
  { value: '06:00 PM', label: '06:00 PM' }
];

const DURATION_OPTIONS = [
  { value: '15 min', label: '15 min' },
  { value: '20 min', label: '20 min' },
  { value: '25 min', label: '25 min' },
  { value: '30 min', label: '30 min' },
  { value: '40 min', label: '40 min' },
  { value: '45 min', label: '45 min' },
  { value: '60 min', label: '60 min' }
];

const COMPLETION_STATUS_OPTIONS = [
  {
    value: 'Completed',
    label: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold'
  },
  {
    value: 'In Progress',
    label: 'In Progress',
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200 font-semibold'
  },
  {
    value: 'Partially Completed',
    label: 'Partially Completed',
    badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200 font-semibold'
  }
];

const COMPLETION_TIME_OPTIONS = [
  { value: '11:00 AM', label: '11:00 AM' },
  { value: '11:15 AM', label: '11:15 AM' },
  { value: '11:25 AM', label: '11:25 AM' },
  { value: '11:30 AM', label: '11:30 AM' },
  { value: '12:00 PM', label: '12:00 PM' }
];

/* =========================================================================
 * BULK ASSIGN TASKS DATASET & OPTIONS
 * ========================================================================= */
const BULK_ASSIGN_DEFAULT_TASKS = [
  { id: 1, taskId: 'TSK-101', roomNo: '101', roomType: 'Deluxe Room', taskType: 'Room Cleaning', priority: 'High', staff: 'Sunita' },
  { id: 2, taskId: 'TSK-102', roomNo: '102', roomType: 'Deluxe Room', taskType: 'Bed Sheet Change', priority: 'Medium', staff: 'Ramesh' },
  { id: 3, taskId: 'TSK-103', roomNo: '103', roomType: 'Suite', taskType: 'Bathroom Cleaning', priority: 'Medium', staff: 'Pooja' },
  { id: 4, taskId: 'TSK-104', roomNo: '104', roomType: 'Deluxe Room', taskType: 'Dusting', priority: 'Low', staff: 'Neha' },
  { id: 5, taskId: 'TSK-105', roomNo: '105', roomType: 'Standard Room', taskType: 'Room Cleaning', priority: 'High', staff: 'Suresh' }
];

const BULK_STAFF_OPTIONS = [
  { value: 'Sunita', label: 'Sunita (HK-001)', code: 'HK-001', role: 'Housekeeping Staff', avatar: 'S', color: 'bg-teal-500' },
  { value: 'Ramesh', label: 'Ramesh (HK-002)', code: 'HK-002', role: 'Housekeeping Staff', avatar: 'R', color: 'bg-blue-500' },
  { value: 'Pooja', label: 'Pooja (HK-003)', code: 'HK-003', role: 'Housekeeping Staff', avatar: 'P', color: 'bg-purple-500' },
  { value: 'Neha', label: 'Neha (HK-004)', code: 'HK-004', role: 'Housekeeping Staff', avatar: 'N', color: 'bg-emerald-500' },
  { value: 'Suresh', label: 'Suresh (HK-005)', code: 'HK-005', role: 'Housekeeping Staff', avatar: 'S', color: 'bg-amber-500' }
];

const BULK_PRIORITY_OPTIONS = [
  { value: 'Keep Existing', label: 'Keep Existing' },
  { value: 'High', label: 'High Priority', badgeClass: 'bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'Medium', label: 'Medium Priority', badgeClass: 'bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'Low', label: 'Low Priority', badgeClass: 'bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md' },
  { value: 'Urgent', label: 'Urgent Priority', badgeClass: 'bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-md' }
];

/* =========================================================================
 * PRINT TASK LIST CONSTANTS & REPORT FORMATS
 * ========================================================================= */
const PRINT_REPORT_FORMATS = [
  'Task List (Detailed)',
  'Task List (Summary)',
  'Room Wise',
  'Staff Wise',
  'Task Type Wise'
];

const PRINT_DATE_OPTIONS = [
  '18 Sep 2026 - 18 Sep 2026',
  'Today (18 Sep 2026)',
  'Yesterday',
  'Last 7 Days',
  'This Month (Sep 2026)'
];

export const HousekeepingModule = () => {
  const { notify, hotelInfo } = useHotelContext();

  /* =========================================================================
   * 1. TOP VIEW CONTROLLER STATE: 'room-status' | 'task-list' | 'reports'
   * ========================================================================= */
  const [activeTab, setActiveTab] = useState('task-list'); // 'room-status' | 'task-list' | 'reports'
  const activeView = activeTab;
  const setActiveView = setActiveTab;

  // -------------------------------------------------------------------------
  // ROOM STATUS STATE
  // -------------------------------------------------------------------------
  const [rooms, setRooms] = useState(INITIAL_ROOMS_DATA);
  const [selectedRoomNo, setSelectedRoomNo] = useState('101');
  const [checkedRoomNos, setCheckedRoomNos] = useState([]);

  // Multi-Filter Bar States (Room Status)
  const [floorFilter, setFloorFilter] = useState('All Floors');
  const [roomTypeFilter, setRoomTypeFilter] = useState('All Room Types');
  const [cleanStatusFilter, setCleanStatusFilter] = useState('All Status');
  const [assignedStaffFilter, setAssignedStaffFilter] = useState('All Staff');
  const [searchQuery, setSearchQuery] = useState('');

  // -------------------------------------------------------------------------
  // TASK LIST STATE
  // -------------------------------------------------------------------------
  const [tasks, setTasks] = useState(INITIAL_TASKS_DATA);
  const [selectedTaskId, setSelectedTaskId] = useState('TSK-101');
  const [checkedTaskIds, setCheckedTaskIds] = useState([]);

  // Task Filter States
  const [taskStatusFilter, setTaskStatusFilter] = useState('All Statuses');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('All Priorities');
  const [taskStaffFilter, setTaskStaffFilter] = useState('All Attendants');
  const [taskTypeFilter, setTaskTypeFilter] = useState('All Task Types');
  const [taskSearchQuery, setTaskSearchQuery] = useState('');

  // -------------------------------------------------------------------------
  // REPORTS VIEW FILTER STATES
  // -------------------------------------------------------------------------
  const [reportDateRange, setReportDateRange] = useState('Today (18 Sep 2026)');
  const [reportFloorFilter, setReportFloorFilter] = useState('All Floors');
  const [reportStaffFilter, setReportStaffFilter] = useState('All Attendants');
  const [lastRefreshedAt, setLastRefreshedAt] = useState('Just Now');

  // -------------------------------------------------------------------------
  // MODALS STATE
  // -------------------------------------------------------------------------
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isAssignTaskOpen, setIsAssignTaskOpen] = useState(false);
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [showRoomDetailsModal, setShowRoomDetailsModal] = useState(false);

  // Print Task List Settings & Filter States (Alt + P)
  const [printDateRange, setPrintDateRange] = useState('18 Sep 2026 - 18 Sep 2026');
  const [printFloor, setPrintFloor] = useState('All Floors');
  const [printRoomType, setPrintRoomType] = useState('All Room Types');
  const [printTaskType, setPrintTaskType] = useState('All Task Types');
  const [printStatus, setPrintStatus] = useState('All Status');
  const [printAssignedTo, setPrintAssignedTo] = useState('All Staff');
  const [reportFormat, setReportFormat] = useState('Task List (Detailed)');
  const [pageOrientation, setPageOrientation] = useState('Portrait');
  const [includeOptions, setIncludeOptions] = useState({
    hotelLogo: true,
    filtersInfo: true,
    generatedDateTime: true,
    staffSignature: true,
    taskInstructions: true,
    photos: false
  });
  const [previewPage, setPreviewPage] = useState(1);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [printActiveSection, setPrintActiveSection] = useState('settings'); // 'filters' | 'settings' | 'preview'
  const [printSettingIdx, setPrintSettingIdx] = useState(0);

  // Bulk Assign Tasks State
  const [selectedTaskIds, setSelectedTaskIds] = useState([1, 2, 3, 4, 5]);
  const [bulkAssignForm, setBulkAssignForm] = useState({
    assignTo: 'Sunita',
    autoDistribute: false,
    scheduledDate: '2026-09-18',
    scheduledTime: '11:00 AM',
    priority: 'Keep Existing',
    commonInstructions: ''
  });
  const [bulkActiveSection, setBulkActiveSection] = useState('table'); // 'table' | 'form' | 'actions'
  const [bulkTableFocusRow, setBulkTableFocusRow] = useState(0);
  const [bulkFocusIndex, setBulkFocusIndex] = useState(0);

  // Assign Task Comprehensive Form State
  const [assignForm, setAssignForm] = useState({
    taskType: 'Room Cleaning',
    roomNo: '101',
    roomType: 'Deluxe Room',
    priority: 'High',
    date: '2026-09-18',
    time: '11:00 AM',
    duration: '30 min',
    assignedTo: 'Sunita',
    additionalStaff: 'None',
    status: 'Pending',
    repeat: 'Does not repeat',
    instructions: '',
    checklist: [
      { id: 1, text: 'Sanitize high-touch surfaces & door handles', done: false },
      { id: 2, text: 'Change bed sheets & pillow covers', done: false },
      { id: 3, text: 'Clean bathroom, replace bath towels & mat', done: false },
      { id: 4, text: 'Restock amenities & complimentary water', done: false }
    ],
    image: null
  });
  const [newAssignChecklistText, setNewAssignChecklistText] = useState('');
  const assignFileInputRef = useRef(null);

  // -------------------------------------------------------------------------
  // MARK AS COMPLETED MODAL STATE
  // -------------------------------------------------------------------------
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [completingTask, setCompletingTask] = useState(null);
  const [completionForm, setCompletionForm] = useState({
    date: '2026-09-18',
    time: '11:25 AM',
    status: 'Completed',
    notes: 'Room cleaned, bed sheets changed, bathroom cleaned, dusted and ready for next guest.',
    photo: null,
    notifyStaff: true
  });
  const [completeModalFocusIndex, setCompleteModalFocusIndex] = useState(0);
  const completeFileInputRef = useRef(null);
  const completeDateRef = useRef(null);
  const completeNotesRef = useRef(null);
  const completeCheckboxRef = useRef(null);

  // Add New Task Comprehensive Form State
  const [taskForm, setTaskForm] = useState({
    date: '2026-09-18',
    time: '11:00 AM',
    priority: 'Medium',
    status: 'Pending',
    taskType: 'Room Cleaning',
    roomType: 'Deluxe Room',
    roomNo: '101',
    assignedTo: '',
    title: '',
    instructions: '',
    checklist: [
      { id: 1, text: 'Change bed sheets and pillow cases', done: false },
      { id: 2, text: 'Clean and sanitize bathroom tiles and fixtures', done: false },
      { id: 3, text: 'Restock toiletries and complimentary water bottles', done: false }
    ],
    notes: '',
    image: null
  });
  const [newChecklistText, setNewChecklistText] = useState('');
  const fileInputRef = useRef(null);

  // Inspection Checklist State
  const [inspectionChecks, setInspectionChecks] = useState({
    linen: true,
    bathroom: true,
    minibar: true,
    flooring: true,
    electronics: true
  });

  // -------------------------------------------------------------------------
  // 2D SPATIAL ARROW KEY NAVIGATION STATE
  // -------------------------------------------------------------------------
  // Zones: 'ZONE_TABLE' | 'ZONE_SIDEBAR_ACTIONS'
  const [currentZone, setCurrentZone] = useState('ZONE_TABLE');
  const [tableRowIdx, setTableRowIdx] = useState(0);
  const [actionBtnIdx, setActionBtnIdx] = useState(0);

  const searchInputRef = useRef(null);
  const taskSearchInputRef = useRef(null);
  const roomRowsRef = useRef([]);
  const taskRowsRef = useRef([]);
  const reportRowsRef = useRef([]);

  /* =========================================================================
   * KPI METRIC COMPUTATIONS (Room Status)
   * ========================================================================= */
  const roomMetrics = useMemo(() => {
    const total = 27; // Total hotel inventory
    const clean = rooms.filter(r => r.status === 'Clean').length + 8;
    const dirty = rooms.filter(r => r.status === 'Dirty').length + 5;
    const inProgress = rooms.filter(r => r.status === 'In Progress').length + 3;
    const inspection = rooms.filter(r => r.status === 'Inspection').length + 1;
    const outOfOrder = rooms.filter(r => r.status === 'Out of Order').length;

    return {
      total,
      clean,
      dirty,
      inProgress,
      inspection,
      outOfOrder
    };
  }, [rooms]);

  /* =========================================================================
   * KPI METRIC COMPUTATIONS (Task List)
   * ========================================================================= */
  const taskMetrics = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter(t => t.status === 'Pending').length;
    const inProgress = tasks.filter(t => t.status === 'In Progress').length;
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const highPriority = tasks.filter(t => t.priority === 'High' || t.priority === 'Urgent').length;
    return {
      total,
      pending,
      inProgress,
      completed,
      highPriority
    };
  }, [tasks]);

  /* =========================================================================
   * ATTENDANT WORKLOAD METRICS (Live Distribution)
   * ========================================================================= */
  const attendantWorkload = useMemo(() => {
    return STAFF_LIST.map(st => {
      const staffTasks = tasks.filter(t => t.staff === st);
      const done = staffTasks.filter(t => t.status === 'Completed').length;
      const total = staffTasks.length;
      const active = staffTasks.filter(t => t.status !== 'Completed').length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        name: st,
        total,
        done,
        active,
        pct
      };
    });
  }, [tasks]);

  /* =========================================================================
   * FILTERED ROOMS LIST
   * ========================================================================= */
  const filteredRooms = useMemo(() => {
    return rooms.filter(r => {
      if (floorFilter !== 'All Floors' && r.floor !== floorFilter) return false;
      if (roomTypeFilter !== 'All Room Types' && r.roomType !== roomTypeFilter) return false;
      if (cleanStatusFilter !== 'All Status' && r.status !== cleanStatusFilter) return false;
      if (assignedStaffFilter !== 'All Staff' && r.assignedTo !== assignedStaffFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchRoom = r.roomNo.toLowerCase().includes(q);
        const matchGuest = r.guest.toLowerCase().includes(q);
        const matchStaff = r.assignedTo.toLowerCase().includes(q);
        if (!matchRoom && !matchGuest && !matchStaff) return false;
      }

      return true;
    });
  }, [rooms, floorFilter, roomTypeFilter, cleanStatusFilter, assignedStaffFilter, searchQuery]);

  /* =========================================================================
   * FILTERED TASKS LIST
   * ========================================================================= */
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (taskStatusFilter !== 'All Statuses' && t.status !== taskStatusFilter) return false;
      if (taskPriorityFilter !== 'All Priorities' && t.priority !== taskPriorityFilter) return false;
      if (taskStaffFilter !== 'All Attendants' && t.staff !== taskStaffFilter) return false;
      if (taskTypeFilter !== 'All Task Types' && t.taskType !== taskTypeFilter) return false;

      if (taskSearchQuery.trim()) {
        const q = taskSearchQuery.toLowerCase().trim();
        const matchId = t.id.toLowerCase().includes(q);
        const matchRoom = t.roomNo.toLowerCase().includes(q);
        const matchStaff = t.staff.toLowerCase().includes(q);
        const matchType = t.taskType.toLowerCase().includes(q);
        const matchNotes = t.notes.toLowerCase().includes(q);
        if (!matchId && !matchRoom && !matchStaff && !matchType && !matchNotes) return false;
      }

      return true;
    });
  }, [tasks, taskStatusFilter, taskPriorityFilter, taskStaffFilter, taskTypeFilter, taskSearchQuery]);

  // Selected Room Entity
  const selectedRoom = useMemo(() => {
    return rooms.find(r => r.roomNo === selectedRoomNo) || rooms[0];
  }, [rooms, selectedRoomNo]);

  // Selected Task Entity
  const selectedTask = useMemo(() => {
    return tasks.find(t => t.id === selectedTaskId) || tasks[0];
  }, [tasks, selectedTaskId]);

  // Bulk Assign Computed Values
  const bulkSelectedTasks = useMemo(() => {
    return BULK_ASSIGN_DEFAULT_TASKS.filter(t => selectedTaskIds.includes(t.id));
  }, [selectedTaskIds]);

  const bulkHighPriorityCount = useMemo(() => {
    return bulkSelectedTasks.filter(t => t.priority === 'High' || t.priority === 'Urgent').length;
  }, [bulkSelectedTasks]);

  const bulkMediumPriorityCount = useMemo(() => {
    return bulkSelectedTasks.filter(t => t.priority === 'Medium').length;
  }, [bulkSelectedTasks]);

  const bulkLowPriorityCount = useMemo(() => {
    return bulkSelectedTasks.filter(t => t.priority === 'Low').length;
  }, [bulkSelectedTasks]);

  const bulkTaskTypesCount = useMemo(() => {
    const counts = {};
    bulkSelectedTasks.forEach(t => {
      counts[t.taskType] = (counts[t.taskType] || 0) + 1;
    });
    return counts;
  }, [bulkSelectedTasks]);

  const selectedStaffObj = useMemo(() => {
    return (
      BULK_STAFF_OPTIONS.find(st => st.value === bulkAssignForm.assignTo) ||
      BULK_STAFF_OPTIONS[0]
    );
  }, [bulkAssignForm.assignTo]);

  // Printable Filtered Tasks for Live A4 Sheet
  const printableTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchFloor =
        printFloor === 'All Floors' ||
        (printFloor === '1st Floor' && t.roomNo.startsWith('1')) ||
        (printFloor === '2nd Floor' && t.roomNo.startsWith('2')) ||
        (printFloor === '3rd Floor' && t.roomNo.startsWith('3'));

      const roomObj = rooms.find(r => r.roomNo === t.roomNo);
      const matchRoomType =
        printRoomType === 'All Room Types' ||
        (roomObj && roomObj.roomType === printRoomType);

      const matchTaskType =
        printTaskType === 'All Task Types' || t.taskType === printTaskType;

      const matchStatus =
        printStatus === 'All Status' || t.status === printStatus;

      const matchStaff =
        printAssignedTo === 'All Staff' || t.staff === printAssignedTo;

      return matchFloor && matchRoomType && matchTaskType && matchStatus && matchStaff;
    });
  }, [tasks, rooms, printFloor, printRoomType, printTaskType, printStatus, printAssignedTo]);

  // Safe table row adjustment on list change
  useEffect(() => {
    if (activeTab === 'room-status') {
      if (filteredRooms[tableRowIdx]) {
        setSelectedRoomNo(filteredRooms[tableRowIdx].roomNo);
        roomRowsRef.current[tableRowIdx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (filteredRooms.length > 0) {
        setTableRowIdx(0);
        setSelectedRoomNo(filteredRooms[0].roomNo);
      }
    } else if (activeTab === 'task-list') {
      if (filteredTasks[tableRowIdx]) {
        setSelectedTaskId(filteredTasks[tableRowIdx].id);
        taskRowsRef.current[tableRowIdx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (filteredTasks.length > 0) {
        setTableRowIdx(0);
        setSelectedTaskId(filteredTasks[0].id);
      }
    } else {
      if (ATTENDANT_PERFORMANCE[tableRowIdx]) {
        reportRowsRef.current[tableRowIdx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [tableRowIdx, filteredRooms, filteredTasks, activeTab]);

  /* =========================================================================
   * ROOM STATUS ACTIONS
   * ========================================================================= */
  const handleToggleCheckAllRooms = () => {
    if (checkedRoomNos.length === filteredRooms.length) {
      setCheckedRoomNos([]);
    } else {
      setCheckedRoomNos(filteredRooms.map(r => r.roomNo));
    }
  };

  const handleToggleCheckRoom = (roomNo) => {
    setCheckedRoomNos(prev =>
      prev.includes(roomNo) ? prev.filter(r => r !== roomNo) : [...prev, roomNo]
    );
  };

  const handleUpdateRoomStatus = (newStatus, targetRoomNos = null) => {
    const targets = targetRoomNos || (checkedRoomNos.length > 0 ? checkedRoomNos : [selectedRoomNo]);

    setRooms(prev =>
      prev.map(r => {
        if (targets.includes(r.roomNo)) {
          return {
            ...r,
            status: newStatus,
            lastCleaned: newStatus === 'Clean' ? 'Today, Just Now' : r.lastCleaned
          };
        }
        return r;
      })
    );

    // Synchronize tasks: if room marked clean, complete its pending tasks
    if (newStatus === 'Clean') {
      setTasks(prev =>
        prev.map(t => (targets.includes(t.roomNo) ? { ...t, status: 'Completed' } : t))
      );
    }

    notify?.(
      `Room ${targets.join(', ')} marked as ${newStatus}!`,
      newStatus === 'Clean' ? 'success' : 'info'
    );
  };

  const handleAssignStaff = (roomNo, staffName) => {
    setRooms(prev =>
      prev.map(r => (r.roomNo === roomNo ? { ...r, assignedTo: staffName } : r))
    );
    setTasks(prev =>
      prev.map(t => (t.roomNo === roomNo && t.status !== 'Completed' ? { ...t, staff: staffName } : t))
    );
    notify?.(`Room ${roomNo} assigned to ${staffName}`, 'info');
  };

  /* =========================================================================
   * TASK LIST ACTIONS
   * ========================================================================= */
  const handleToggleCheckAllTasks = () => {
    if (checkedTaskIds.length === filteredTasks.length) {
      setCheckedTaskIds([]);
    } else {
      setCheckedTaskIds(filteredTasks.map(t => t.id));
    }
  };

  const handleToggleCheckTask = (id) => {
    setCheckedTaskIds(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const handleUpdateTaskStatus = (newStatus, targetIds = null) => {
    const targets = targetIds || (checkedTaskIds.length > 0 ? checkedTaskIds : [selectedTaskId]);

    setTasks(prev =>
      prev.map(t => {
        if (targets.includes(t.id)) {
          return { ...t, status: newStatus };
        }
        return t;
      })
    );

    // Synchronize with rooms
    const affectedRoomNos = tasks.filter(t => targets.includes(t.id)).map(t => t.roomNo);
    if (newStatus === 'Completed') {
      setRooms(prev =>
        prev.map(r =>
          affectedRoomNos.includes(r.roomNo) && (r.status === 'Dirty' || r.status === 'In Progress')
            ? { ...r, status: 'Inspection', lastCleaned: 'Today, Just Now' }
            : r
        )
      );
    } else if (newStatus === 'In Progress') {
      setRooms(prev =>
        prev.map(r =>
          affectedRoomNos.includes(r.roomNo) && r.status === 'Dirty'
            ? { ...r, status: 'In Progress' }
            : r
        )
      );
    }

    notify?.(`Task ${targets.join(', ')} marked as ${newStatus}!`, 'success');
  };

  const handleReassignTaskStaff = (taskId, newStaff) => {
    setTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, staff: newStaff } : t))
    );
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setRooms(prev =>
        prev.map(r => (r.roomNo === task.roomNo ? { ...r, assignedTo: newStaff } : r))
      );
    }
    notify?.(`Task ${taskId} reassigned to ${newStaff}`, 'info');
  };

  const handleToggleTaskPriority = (targetIds = null) => {
    const targets = targetIds || (checkedTaskIds.length > 0 ? checkedTaskIds : [selectedTaskId]);
    setTasks(prev =>
      prev.map(t => {
        if (targets.includes(t.id)) {
          return { ...t, priority: t.priority === 'High' || t.priority === 'Urgent' ? 'Medium' : 'High' };
        }
        return t;
      })
    );
    notify?.(`Priority updated for ${targets.length} task(s)!`, 'info');
  };

  /* =========================================================================
   * REPORTS VIEW ACTIONS: CSV EXPORT, PRINT, REFRESH
   * ========================================================================= */
  const handleExportCSV = () => {
    const headers = [
      'Room No',
      'Room Type',
      'Floor',
      'Guest',
      'Status',
      'Assigned To',
      'Last Cleaned',
      'Turnaround Time (min)',
      'Audit Score (%)'
    ];
    const rows = rooms.map((r, i) => [
      r.roomNo,
      r.roomType,
      r.floor,
      r.guest !== '-' ? r.guest : 'Vacant',
      r.status,
      r.assignedTo,
      r.lastCleaned,
      20 + (i % 5) * 2,
      (98 + (i % 3) * 0.7).toFixed(1)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `housekeeping_audit_report_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify?.('Exported Housekeeping Performance Report to CSV!', 'success');
  };

  const handlePrintReport = () => {
    notify?.('Opening print layout for Housekeeping Audit Report...', 'info');
    window.print();
  };

  const handleRefreshMetrics = () => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastRefreshedAt(now);
    notify?.(`Housekeeping metrics refreshed at ${now}`, 'info');
  };

  /* =========================================================================
   * QUICK TASK TEMPLATE APPLICATION
   * ========================================================================= */
  const handleApplyTemplate = (tpl) => {
    setTaskForm(prev => ({
      ...prev,
      title: tpl.title,
      instructions: tpl.instructions,
      checklist: tpl.checklist.map(item => ({ ...item })),
      taskType: tpl.taskType
    }));
    notify?.(`Applied "${tpl.label}" template`, 'info');
  };

  /* =========================================================================
   * CHECKLIST INTERACTIVE BUILDER HANDLERS
   * ========================================================================= */
  const handleAddChecklistItem = () => {
    if (!newChecklistText.trim()) return;
    setTaskForm(prev => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        { id: Date.now(), text: newChecklistText.trim(), done: false }
      ]
    }));
    setNewChecklistText('');
  };

  const handleToggleChecklistItem = (id) => {
    setTaskForm(prev => ({
      ...prev,
      checklist: prev.checklist.map(item =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    }));
  };

  const handleRemoveChecklistItem = (id) => {
    setTaskForm(prev => ({
      ...prev,
      checklist: prev.checklist.filter(item => item.id !== id)
    }));
  };

  /* =========================================================================
   * CREATE NEW TASK FORM SUBMISSION (F8)
   * ========================================================================= */
  const handleCreateTaskSubmit = (e) => {
    e?.preventDefault();

    const finalTitle = taskForm.title.trim() || `${taskForm.taskType} - Room ${taskForm.roomNo}`;
    const assignedStaff =
      taskForm.assignedTo && taskForm.assignedTo !== 'Select Staff'
        ? taskForm.assignedTo
        : 'Sunita';

    const newTaskId = `TSK-${Math.floor(100 + Math.random() * 900)}`;
    const newTask = {
      id: newTaskId,
      roomNo: taskForm.roomNo,
      taskType: taskForm.taskType,
      staff: assignedStaff,
      priority: taskForm.priority,
      status: taskForm.status,
      dueTime: taskForm.time || '11:00 AM',
      estDuration: '30 min',
      notes: `${finalTitle}${taskForm.instructions ? ` • ${taskForm.instructions}` : ''}`
    };

    setTasks(prev => [newTask, ...prev]);

    // Synchronize corresponding room
    setRooms(prev =>
      prev.map(r =>
        r.roomNo === taskForm.roomNo
          ? {
              ...r,
              assignedTo: assignedStaff,
              status: taskForm.status === 'Completed' ? 'Clean' : 'In Progress'
            }
          : r
      )
    );

    notify?.(`Task "${finalTitle}" created successfully for Room ${taskForm.roomNo}!`, 'success');
    setIsAddTaskModalOpen(false);

    // Reset Form
    setTaskForm({
      date: new Date().toISOString().slice(0, 10),
      time: '11:00 AM',
      priority: 'Medium',
      status: 'Pending',
      taskType: 'Room Cleaning',
      roomType: 'Deluxe Room',
      roomNo: '101',
      assignedTo: '',
      title: '',
      instructions: '',
      checklist: [
        { id: 1, text: 'Change bed sheets and pillow cases', done: false },
        { id: 2, text: 'Clean and sanitize bathroom tiles and fixtures', done: false },
        { id: 3, text: 'Restock toiletries and complimentary water bottles', done: false }
      ],
      notes: '',
      image: null
    });
  };

  /* =========================================================================
   * ADD NEW TASK MODAL CONTROLLER (F4 / N / F2 / Top Button)
   * ========================================================================= */
  const openAddTaskModal = (initialData = {}) => {
    const targetRoomNo =
      initialData.roomNo ||
      (activeTab === 'task-list' && selectedTask ? selectedTask.roomNo : selectedRoomNo) ||
      '101';
    const targetRoom = rooms.find(r => r.roomNo === targetRoomNo) || rooms[0];

    setTaskForm(prev => ({
      ...prev,
      date: initialData.date || new Date().toISOString().slice(0, 10),
      time: initialData.time || '11:00 AM',
      priority: initialData.priority || 'Medium',
      status: initialData.status || 'Pending',
      taskType: initialData.taskType || 'Room Cleaning',
      roomType: targetRoom?.roomType || 'Deluxe Room',
      roomNo: targetRoomNo,
      assignedTo: initialData.assignedTo || targetRoom?.assignedTo || '',
      title: initialData.title || '',
      instructions: initialData.instructions || '',
      checklist: initialData.checklist || [
        { id: 1, text: 'Change bed sheets and pillow cases', done: false },
        { id: 2, text: 'Clean and sanitize bathroom tiles and fixtures', done: false },
        { id: 3, text: 'Restock toiletries and complimentary water bottles', done: false }
      ],
      notes: initialData.notes || '',
      image: null
    }));
    setIsAddTaskModalOpen(true);
  };

  /* =========================================================================
   * ASSIGN TASK HANDLERS & MODAL CONTROLLERS (Alt + A)
   * ========================================================================= */
  const openAssignTaskModal = (initialData = {}) => {
    const targetRoomNo =
      initialData.roomNo ||
      (activeTab === 'task-list' && selectedTask ? selectedTask.roomNo : selectedRoomNo) ||
      '101';
    const targetRoom = rooms.find(r => r.roomNo === targetRoomNo) || rooms[0];
    const targetTask =
      activeTab === 'task-list'
        ? (selectedTask || filteredTasks[0] || tasks[0])
        : null;

    setAssignForm({
      taskType: initialData.taskType || targetTask?.taskType || 'Room Cleaning',
      roomNo: targetRoomNo,
      roomType: targetRoom?.roomType || 'Deluxe Room',
      priority: initialData.priority || targetTask?.priority || 'High',
      date: new Date().toISOString().slice(0, 10),
      time: targetTask?.dueTime || '11:00 AM',
      duration: targetTask?.estDuration || '30 min',
      assignedTo: initialData.assignedTo || targetTask?.staff || targetRoom?.assignedTo || 'Sunita',
      additionalStaff: 'None',
      status: targetTask?.status || 'Pending',
      repeat: 'Does not repeat',
      instructions: targetTask?.notes || '',
      checklist: [
        { id: 1, text: 'Sanitize high-touch surfaces & door handles', done: false },
        { id: 2, text: 'Change bed sheets & pillow covers', done: false },
        { id: 3, text: 'Clean bathroom, replace bath towels & mat', done: false },
        { id: 4, text: 'Restock amenities & complimentary water', done: false }
      ],
      image: null
    });
    setIsAssignTaskOpen(true);
  };

  const handleAssignRoomChange = (roomNo) => {
    const matchedRoom = rooms.find(r => r.roomNo === roomNo);
    setAssignForm(prev => ({
      ...prev,
      roomNo,
      roomType: matchedRoom ? matchedRoom.roomType : prev.roomType,
      assignedTo: matchedRoom?.assignedTo ? matchedRoom.assignedTo : prev.assignedTo
    }));
  };

  const handleToggleAssignChecklistItem = (id) => {
    setAssignForm(prev => ({
      ...prev,
      checklist: prev.checklist.map(item =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    }));
  };

  const handleAddAssignChecklistItem = () => {
    if (!newAssignChecklistText.trim()) return;
    setAssignForm(prev => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        { id: Date.now(), text: newAssignChecklistText.trim(), done: false }
      ]
    }));
    setNewAssignChecklistText('');
  };

  const handleRemoveAssignChecklistItem = (id) => {
    setAssignForm(prev => ({
      ...prev,
      checklist: prev.checklist.filter(item => item.id !== id)
    }));
  };

  const handleAssignTaskSubmit = (e) => {
    e?.preventDefault();
    if (!assignForm.taskType || !assignForm.roomNo || !assignForm.assignedTo) {
      notify?.('Please fill in required fields: Task, Room No., and Staff', 'error');
      return;
    }

    const newTaskId = `TSK-${Math.floor(100 + Math.random() * 900)}`;
    const newTask = {
      id: newTaskId,
      roomNo: assignForm.roomNo,
      taskType: assignForm.taskType,
      staff: assignForm.assignedTo,
      additionalStaff: assignForm.additionalStaff !== 'None' ? assignForm.additionalStaff : null,
      priority: assignForm.priority,
      status: assignForm.status,
      dueTime: assignForm.time || '11:00 AM',
      estDuration: assignForm.duration || '30 min',
      notes: `${assignForm.taskType} assigned to ${assignForm.assignedTo}${
        assignForm.instructions ? ` • ${assignForm.instructions}` : ''
      }`,
      checklist: assignForm.checklist,
      image: assignForm.image,
      repeat: assignForm.repeat,
      date: assignForm.date
    };

    setTasks(prev => [newTask, ...prev]);

    // Synchronize room
    setRooms(prev =>
      prev.map(r =>
        r.roomNo === assignForm.roomNo
          ? {
              ...r,
              assignedTo: assignForm.assignedTo,
              status:
                assignForm.status === 'Completed'
                  ? 'Clean'
                  : assignForm.status === 'In Progress'
                  ? 'In Progress'
                  : r.status
            }
          : r
      )
    );

    playEnterpriseAlert('order_alert');
    notify?.(
      `Task "${assignForm.taskType}" assigned to ${assignForm.assignedTo} for Room ${assignForm.roomNo}!`,
      'success'
    );
    setIsAssignTaskOpen(false);
  };

  /* =========================================================================
   * BULK ASSIGN TASKS CONTROLLERS (Alt + B)
   * ========================================================================= */
  const openBulkAssignModal = () => {
    setSelectedTaskIds([1, 2, 3, 4, 5]);
    setBulkAssignForm({
      assignTo: 'Sunita',
      autoDistribute: false,
      scheduledDate: new Date().toISOString().slice(0, 10),
      scheduledTime: '11:00 AM',
      priority: 'Keep Existing',
      commonInstructions: ''
    });
    setBulkActiveSection('table');
    setBulkTableFocusRow(0);
    setBulkFocusIndex(0);
    setIsBulkAssignOpen(true);
  };

  const handleToggleBulkTask = (id) => {
    setSelectedTaskIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleAllBulkTasks = () => {
    if (selectedTaskIds.length === BULK_ASSIGN_DEFAULT_TASKS.length) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(BULK_ASSIGN_DEFAULT_TASKS.map(t => t.id));
    }
  };

  const handleBulkAssignSubmit = (e) => {
    e?.preventDefault();
    if (selectedTaskIds.length === 0) {
      notify?.('Please select at least one task to assign.', 'error');
      return;
    }

    const assignedStaffName = bulkAssignForm.assignTo;
    const selectedTasksList = BULK_ASSIGN_DEFAULT_TASKS.filter(t => selectedTaskIds.includes(t.id));

    // Update tasks state
    setTasks(prev =>
      prev.map(t => {
        const match = selectedTasksList.find(b => b.taskId === t.id || b.roomNo === t.roomNo);
        if (match) {
          return {
            ...t,
            staff: assignedStaffName,
            assignedTo: assignedStaffName,
            date: bulkAssignForm.scheduledDate,
            dueTime: bulkAssignForm.scheduledTime,
            priority:
              bulkAssignForm.priority !== 'Keep Existing' ? bulkAssignForm.priority : t.priority,
            notes: bulkAssignForm.commonInstructions
              ? `${t.notes ? t.notes + ' • ' : ''}${bulkAssignForm.commonInstructions}`
              : t.notes
          };
        }
        return t;
      })
    );

    // Synchronize rooms status
    setRooms(prev =>
      prev.map(r => {
        const match = selectedTasksList.find(b => b.roomNo === r.roomNo);
        if (match) {
          return {
            ...r,
            assignedTo: assignedStaffName,
            status: r.status === 'Clean' ? 'Clean' : 'In Progress'
          };
        }
        return r;
      })
    );

    playEnterpriseAlert('order_alert');
    notify?.(
      `Successfully assigned ${selectedTaskIds.length} tasks to ${assignedStaffName}!`,
      'success'
    );
    setIsBulkAssignOpen(false);
  };

  /* =========================================================================
   * PRINT TASK LIST MODAL CONTROLLERS (Alt + P / F5)
   * ========================================================================= */
  const openPrintModal = () => {
    setIsPrintModalOpen(true);
    setPrintActiveSection('settings');
    setPrintSettingIdx(0);
    setPreviewPage(1);
    setPreviewZoom(100);
  };

  const handleToggleIncludeOption = (key) => {
    setIncludeOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrintTaskList = () => {
    playEnterpriseAlert('order_alert');
    notify?.('Opening print dialog for Housekeeping Task List...', 'info');
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleDownloadPDF = () => {
    playEnterpriseAlert('order_alert');
    notify?.('Housekeeping Task List PDF downloaded successfully!', 'success');
  };

  /* =========================================================================
   * MARK AS COMPLETED MODAL HANDLERS & CONTROLLERS (Alt + C / F5)
   * ========================================================================= */
  const openCompleteModal = (targetTask = null) => {
    const taskToComplete =
      targetTask ||
      selectedTask ||
      filteredTasks[0] ||
      tasks[0] ||
      INITIAL_TASKS_DATA[0];
    if (!taskToComplete) {
      notify?.('No task available to mark as completed', 'warning');
      return;
    }

    setCompletingTask(taskToComplete);
    setCompletionForm({
      date: new Date().toISOString().slice(0, 10),
      time: '11:25 AM',
      status: 'Completed',
      notes:
        taskToComplete.notes ||
        'Room cleaned, bed sheets changed, bathroom cleaned, dusted and ready for next guest.',
      photo: null,
      notifyStaff: true
    });
    setCompleteModalFocusIndex(0);
    setIsCompleteModalOpen(true);
  };

  const handleMarkAsCompletedSubmit = (e) => {
    e?.preventDefault();
    const task = completingTask || selectedTask;
    if (!task) return;

    const formattedTime = `${completionForm.date} ${completionForm.time}`;

    // 1. Update task in tasks registry
    setTasks(prev =>
      prev.map(t =>
        t.id === task.id
          ? {
              ...t,
              status: completionForm.status,
              completionTime: formattedTime,
              notes: completionForm.notes || t.notes,
              completedAt: 'Today, Just Now',
              photo: completionForm.photo
            }
          : t
      )
    );

    // 2. Synchronize room status if task is completed
    if (completionForm.status === 'Completed') {
      setRooms(prev =>
        prev.map(r =>
          r.roomNo === task.roomNo
            ? {
                ...r,
                status: 'Inspection',
                lastCleaned: 'Today, Just Now'
              }
            : r
        )
      );
    } else if (completionForm.status === 'In Progress') {
      setRooms(prev =>
        prev.map(r =>
          r.roomNo === task.roomNo && r.status === 'Dirty'
            ? { ...r, status: 'In Progress' }
            : r
        )
      );
    }

    // 3. Audio feedback
    playEnterpriseAlert('order_alert');

    // 4. Toast notification
    if (completionForm.notifyStaff) {
      notify?.(
        `Task ${task.id} (Room ${task.roomNo}) marked as ${completionForm.status}! Attendant ${task.staff} notified.`,
        'success'
      );
    } else {
      notify?.(
        `Task ${task.id} (Room ${task.roomNo}) marked as ${completionForm.status}!`,
        'success'
      );
    }

    // 5. Close modal
    setIsCompleteModalOpen(false);
  };

  // Focus synchronizer for modal keyboard navigation
  useEffect(() => {
    if (!isCompleteModalOpen) return;
    if (completeModalFocusIndex === 0) completeDateRef.current?.focus();
    else if (completeModalFocusIndex === 3) completeNotesRef.current?.focus();
    else if (completeModalFocusIndex === 5) completeCheckboxRef.current?.focus();
  }, [completeModalFocusIndex, isCompleteModalOpen]);

  /* =========================================================================
   * 100% MOUSE-FREE DETERMINISTIC 2D SPATIAL ARROW KEY ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 000. When Print Task List Modal is open (Alt + P / F5 / Esc)
      if (isPrintModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsPrintModalOpen(false);
          return;
        }
        if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P'))) {
          e.preventDefault();
          handlePrintTaskList();
          return;
        }
        if (printActiveSection === 'settings') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setPrintSettingIdx(prev => Math.min(12, prev + 1));
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            setPrintSettingIdx(prev => Math.max(0, prev - 1));
            return;
          }
          if (e.key === ' ' || e.code === 'Space') {
            e.preventDefault();
            if (printSettingIdx <= 4) {
              setReportFormat(PRINT_REPORT_FORMATS[printSettingIdx]);
            } else if (printSettingIdx === 5) {
              setPageOrientation('Portrait');
            } else if (printSettingIdx === 6) {
              setPageOrientation('Landscape');
            } else if (printSettingIdx === 7) {
              handleToggleIncludeOption('hotelLogo');
            } else if (printSettingIdx === 8) {
              handleToggleIncludeOption('filtersInfo');
            } else if (printSettingIdx === 9) {
              handleToggleIncludeOption('generatedDateTime');
            } else if (printSettingIdx === 10) {
              handleToggleIncludeOption('staffSignature');
            } else if (printSettingIdx === 11) {
              handleToggleIncludeOption('taskInstructions');
            } else if (printSettingIdx === 12) {
              handleToggleIncludeOption('photos');
            }
            return;
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setPrintActiveSection('preview');
            return;
          }
        } else if (printActiveSection === 'preview') {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setPrintActiveSection('settings');
            return;
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            handlePrintTaskList();
            return;
          }
        }
        return;
      }

      // 00. When Bulk Assign Modal is open
      if (isBulkAssignOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsBulkAssignOpen(false);
          return;
        }
        if (e.key === 'F8') {
          e.preventDefault();
          handleBulkAssignSubmit();
          return;
        }
        if (bulkActiveSection === 'table') {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (bulkTableFocusRow < 4) {
              setBulkTableFocusRow(prev => prev + 1);
            } else {
              setBulkActiveSection('form');
              setBulkFocusIndex(0);
            }
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            setBulkTableFocusRow(prev => Math.max(0, prev - 1));
            return;
          }
          if (e.key === ' ' || e.code === 'Space') {
            e.preventDefault();
            const targetId = BULK_ASSIGN_DEFAULT_TASKS[bulkTableFocusRow]?.id;
            if (targetId) {
              handleToggleBulkTask(targetId);
            }
            return;
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setBulkActiveSection('form');
            setBulkFocusIndex(0);
            return;
          }
        } else if (bulkActiveSection === 'form') {
          if (e.key === 'ArrowUp' && bulkFocusIndex === 0) {
            e.preventDefault();
            setBulkActiveSection('table');
            setBulkTableFocusRow(4);
            return;
          }
          if (e.key === 'ArrowLeft' && bulkFocusIndex === 0) {
            e.preventDefault();
            setBulkActiveSection('table');
            return;
          }
          if (e.key === 'ArrowRight' && bulkFocusIndex < 4) {
            e.preventDefault();
            setBulkFocusIndex(prev => prev + 1);
            return;
          }
          if (e.key === 'ArrowLeft' && bulkFocusIndex > 0) {
            e.preventDefault();
            setBulkFocusIndex(prev => prev - 1);
            return;
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (bulkFocusIndex <= 1) {
              setBulkFocusIndex(2);
            } else if (bulkFocusIndex <= 4) {
              setBulkActiveSection('actions');
            }
            return;
          }
          if ((e.key === ' ' || e.code === 'Space') && bulkFocusIndex === 1) {
            e.preventDefault();
            setBulkAssignForm(prev => ({ ...prev, autoDistribute: !prev.autoDistribute }));
            return;
          }
        } else if (bulkActiveSection === 'actions') {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            setBulkActiveSection('form');
            setBulkFocusIndex(4);
            return;
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            handleBulkAssignSubmit();
            return;
          }
        }
        return;
      }

      // 0A. When Mark as Completed Modal is open
      if (isCompleteModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsCompleteModalOpen(false);
          return;
        }
        if (e.key === 'F8') {
          e.preventDefault();
          handleMarkAsCompletedSubmit();
          return;
        }
        if (e.key === 'ArrowRight') {
          if (completeModalFocusIndex < 2) {
            e.preventDefault();
            setCompleteModalFocusIndex(prev => prev + 1);
          } else if (completeModalFocusIndex === 6) {
            e.preventDefault();
            setCompleteModalFocusIndex(7);
          }
          return;
        }
        if (e.key === 'ArrowLeft') {
          if (completeModalFocusIndex > 0 && completeModalFocusIndex <= 2) {
            e.preventDefault();
            setCompleteModalFocusIndex(prev => prev - 1);
          } else if (completeModalFocusIndex === 7) {
            e.preventDefault();
            setCompleteModalFocusIndex(6);
          }
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (completeModalFocusIndex <= 2) {
            setCompleteModalFocusIndex(3);
          } else if (completeModalFocusIndex === 3) {
            setCompleteModalFocusIndex(5);
          } else if (completeModalFocusIndex === 5) {
            setCompleteModalFocusIndex(7);
          }
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (completeModalFocusIndex >= 6) {
            setCompleteModalFocusIndex(5);
          } else if (completeModalFocusIndex === 5) {
            setCompleteModalFocusIndex(3);
          } else if (completeModalFocusIndex === 3) {
            setCompleteModalFocusIndex(0);
          }
          return;
        }
        if (e.key === ' ' || e.code === 'Space') {
          if (completeModalFocusIndex === 5) {
            e.preventDefault();
            setCompletionForm(prev => ({ ...prev, notifyStaff: !prev.notifyStaff }));
            return;
          }
        }
        if (e.key === 'Enter') {
          if (completeModalFocusIndex === 6) {
            e.preventDefault();
            setIsCompleteModalOpen(false);
            return;
          }
          if (completeModalFocusIndex === 7 || completeModalFocusIndex === 5) {
            e.preventDefault();
            handleMarkAsCompletedSubmit();
            return;
          }
        }
        return;
      }

      // 0B. When Assign Task Modal is open
      if (isAssignTaskOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsAssignTaskOpen(false);
          return;
        }
        if (e.key === 'F8') {
          e.preventDefault();
          handleAssignTaskSubmit();
          return;
        }
        return;
      }

      // 1. When Add New Task Modal is open
      if (isAddTaskModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsAddTaskModalOpen(false);
          return;
        }
        if (e.key === 'F8') {
          e.preventDefault();
          handleCreateTaskSubmit();
          return;
        }
        return;
      }

      // 2. When Details Modal is open
      if (showRoomDetailsModal) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowRoomDetailsModal(false);
          return;
        }
        return;
      }

      // 3. F7: Cycle Views between 'room-status' -> 'task-list' -> 'reports'
      if (e.key === 'F7') {
        e.preventDefault();
        setActiveTab(prev => {
          if (prev === 'room-status') return 'task-list';
          if (prev === 'task-list') return 'reports';
          return 'room-status';
        });
        setTableRowIdx(0);
        setCurrentZone('ZONE_TABLE');
        return;
      }

      // 4. In Task List view: F4 or N triggers Add New Task Modal
      if (activeTab === 'task-list') {
        if (e.key === 'F4') {
          e.preventDefault();
          openAddTaskModal();
          return;
        }
        if (
          (e.key === 'n' || e.key === 'N') &&
          e.target.tagName !== 'INPUT' &&
          e.target.tagName !== 'TEXTAREA' &&
          e.target.tagName !== 'SELECT'
        ) {
          e.preventDefault();
          openAddTaskModal();
          return;
        }
      }

      // 5. Global Hotkeys
      if ((e.altKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        openAssignTaskModal();
        return;
      }

      if ((e.altKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        openCompleteModal(selectedTask);
        return;
      }

      if ((e.altKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        openBulkAssignModal();
        return;
      }

      if ((e.altKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        openPrintModal();
        return;
      }

      if (e.key === 'F2') {
        e.preventDefault();
        openAddTaskModal({ roomNo: selectedRoomNo });
        return;
      }

      if (e.key === 'F3') {
        e.preventDefault();
        if (activeTab === 'room-status') {
          searchInputRef.current?.focus();
        } else if (activeTab === 'task-list') {
          taskSearchInputRef.current?.focus();
        }
        return;
      }

      // View-Specific F-Keys
      if (activeTab === 'room-status') {
        if (e.key === 'F4') {
          e.preventDefault();
          handleUpdateRoomStatus('Clean');
          return;
        }
        if (e.key === 'F5') {
          e.preventDefault();
          handleUpdateRoomStatus('Dirty');
          return;
        }
        if (e.key === 'F6') {
          e.preventDefault();
          handleUpdateRoomStatus('Inspection');
          return;
        }
      } else if (activeTab === 'task-list') {
        if (e.key === 'F5') {
          e.preventDefault();
          openCompleteModal(selectedTask);
          return;
        }
        if (e.key === 'F6') {
          e.preventDefault();
          handleToggleTaskPriority();
          return;
        }
      } else if (activeTab === 'reports') {
        if (e.key === 'F4') {
          e.preventDefault();
          handleExportCSV();
          return;
        }
        if (e.key === 'F5') {
          e.preventDefault();
          handleRefreshMetrics();
          return;
        }
      }

      // Input / Select typing bypass
      if (
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'SELECT' ||
        e.target.tagName === 'TEXTAREA'
      ) {
        return;
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_TABLE
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_TABLE') {
        const currentListLength =
          activeTab === 'room-status'
            ? filteredRooms.length
            : activeTab === 'task-list'
            ? filteredTasks.length
            : ATTENDANT_PERFORMANCE.length;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (tableRowIdx < currentListLength - 1) {
            setTableRowIdx(prev => prev + 1);
          }
          return;
        }

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (tableRowIdx > 0) {
            setTableRowIdx(prev => prev - 1);
          }
          return;
        }

        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setCurrentZone('ZONE_SIDEBAR_ACTIONS');
          setActionBtnIdx(0);
          return;
        }

        if (e.key === ' ' || e.code === 'Space') {
          e.preventDefault();
          if (activeTab === 'room-status') {
            if (filteredRooms[tableRowIdx]) {
              handleToggleCheckRoom(filteredRooms[tableRowIdx].roomNo);
            }
          } else if (activeTab === 'task-list') {
            if (filteredTasks[tableRowIdx]) {
              handleToggleCheckTask(filteredTasks[tableRowIdx].id);
            }
          }
          return;
        }

        if (e.key === 'Enter') {
          e.preventDefault();
          if (activeTab === 'room-status') {
            if (filteredRooms[tableRowIdx]) {
              const currentRoom = filteredRooms[tableRowIdx];
              if (currentRoom.status === 'Dirty') {
                handleUpdateRoomStatus('Clean', [currentRoom.roomNo]);
              } else if (currentRoom.status === 'Clean') {
                setShowRoomDetailsModal(true);
              } else {
                handleUpdateRoomStatus('Clean', [currentRoom.roomNo]);
              }
            }
          } else if (activeTab === 'task-list') {
            if (filteredTasks[tableRowIdx]) {
              const currentTask = filteredTasks[tableRowIdx];
              if (currentTask.status === 'Pending') {
                handleUpdateTaskStatus('In Progress', [currentTask.id]);
              } else if (currentTask.status === 'In Progress') {
                openCompleteModal(currentTask);
              } else {
                handleUpdateTaskStatus('Pending', [currentTask.id]);
              }
            }
          }
          return;
        }
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_SIDEBAR_ACTIONS
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_SIDEBAR_ACTIONS') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setCurrentZone('ZONE_TABLE');
          return;
        }

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActionBtnIdx(prev => Math.min(activeTab === 'task-list' ? 6 : 4, prev + 1));
          return;
        }

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActionBtnIdx(prev => Math.max(0, prev - 1));
          return;
        }

        if (e.key === 'Enter') {
          e.preventDefault();
          if (activeTab === 'room-status') {
            if (actionBtnIdx === 0) {
              openAddTaskModal({ roomNo: selectedRoomNo });
            } else if (actionBtnIdx === 1) {
              openAssignTaskModal();
            } else if (actionBtnIdx === 2) {
              handleUpdateRoomStatus('Clean');
            } else if (actionBtnIdx === 3) {
              handleUpdateRoomStatus('Dirty');
            } else if (actionBtnIdx === 4) {
              handleUpdateRoomStatus('Inspection');
            }
          } else if (activeTab === 'task-list') {
            if (actionBtnIdx === 0) {
              openAddTaskModal();
            } else if (actionBtnIdx === 1) {
              openAssignTaskModal();
            } else if (actionBtnIdx === 2) {
              handleUpdateTaskStatus('In Progress');
            } else if (actionBtnIdx === 3) {
              openCompleteModal(selectedTask);
            } else if (actionBtnIdx === 4) {
              handleToggleTaskPriority();
            } else if (actionBtnIdx === 5) {
              openBulkAssignModal();
            } else if (actionBtnIdx === 6) {
              openPrintModal();
            }
          } else {
            if (actionBtnIdx === 0) {
              handleExportCSV();
            } else if (actionBtnIdx === 1) {
              handlePrintReport();
            } else if (actionBtnIdx === 2) {
              handleRefreshMetrics();
            }
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    currentZone,
    tableRowIdx,
    actionBtnIdx,
    isAddTaskModalOpen,
    isAssignTaskOpen,
    isBulkAssignOpen,
    isPrintModalOpen,
    isCompleteModalOpen,
    completingTask,
    completionForm,
    completeModalFocusIndex,
    showRoomDetailsModal,
    selectedTaskIds,
    bulkAssignForm,
    bulkActiveSection,
    bulkTableFocusRow,
    bulkFocusIndex,
    printDateRange,
    printFloor,
    printRoomType,
    printTaskType,
    printStatus,
    printAssignedTo,
    reportFormat,
    pageOrientation,
    includeOptions,
    previewPage,
    previewZoom,
    printActiveSection,
    printSettingIdx,
    printableTasks,
    filteredRooms,
    filteredTasks,
    selectedRoomNo,
    selectedTaskId,
    selectedTask,
    checkedRoomNos,
    checkedTaskIds,
    searchQuery,
    cleanStatusFilter,
    taskSearchQuery,
    taskStatusFilter,
    taskForm,
    assignForm,
    rooms
  ]);

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between text-slate-800 bg-[#f1f5f9]">
      {/* =======================================================================
       * 1. TOP HEADER & VIEW TOGGLER RIBBON (Height: 48px)
       * ======================================================================= */}
      <header className="h-12 bg-white border-b border-slate-200/90 px-4 flex items-center justify-between shadow-2xs flex-shrink-0 z-10">
        {/* Left Title & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 leading-tight flex items-center gap-2">
              Housekeeping
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                F7 Cycle Views
              </span>
            </h1>
            <p className="text-xs text-slate-500 leading-none">
              {activeTab === 'room-status'
                ? 'Manage room cleaning status, assign staff, and track housekeeping activities'
                : activeTab === 'task-list'
                ? 'Active housekeeping tasks, attendant assignments, and work orders'
                : 'Turnaround velocity, staff audit scores, and room hygiene analytics'}
            </p>
          </div>
        </div>

        {/* Right Utility Buttons: [Bed] Room Status | [List] Task List | [BarChart3] Reports */}
        <div className="flex items-center gap-2">
          {/* Room Status Tab */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('room-status');
              setTableRowIdx(0);
              setCurrentZone('ZONE_TABLE');
            }}
            className={`font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'room-status'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bed className="w-3.5 h-3.5" />
            <span>Room Status</span>
          </button>

          {/* Task List Tab */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('task-list');
              setTableRowIdx(0);
              setCurrentZone('ZONE_TABLE');
            }}
            className={`font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'task-list'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Task List</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === 'task-list'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {tasks.filter(t => t.status !== 'Completed').length}
            </span>
          </button>

          {/* Reports Tab */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('reports');
              setTableRowIdx(0);
              setCurrentZone('ZONE_TABLE');
            }}
            className={`font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'reports'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Reports</span>
          </button>
        </div>
      </header>

      {/* =======================================================================
       * MAIN WORKSPACE CONTAINER
       * ======================================================================= */}
      <div className="flex-1 flex flex-col overflow-hidden my-2 min-h-0">
        {/* =====================================================================
         * VIEW 1: ROOM STATUS WORKSTATION
         * ===================================================================== */}
        {activeTab === 'room-status' && (
          <>
            {/* Filter Bar (Room Status) */}
            <div className="p-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center gap-2 text-xs flex-shrink-0 flex-wrap sm:flex-nowrap">
              {/* Floor */}
              <MoliaanSelect
                value={floorFilter}
                onChange={setFloorFilter}
                options={['All Floors', '1st Floor', '2nd Floor', '3rd Floor']}
                size="sm"
                className="w-32"
              />

              {/* Room Type */}
              <MoliaanSelect
                value={roomTypeFilter}
                onChange={setRoomTypeFilter}
                options={['All Room Types', 'Deluxe Room', 'Suite', 'Standard Room']}
                size="sm"
                className="w-36"
              />

              {/* Clean Status */}
              <MoliaanSelect
                value={cleanStatusFilter}
                onChange={setCleanStatusFilter}
                options={['All Status', 'Clean', 'Dirty', 'In Progress', 'Inspection', 'Out of Order']}
                size="sm"
                className="w-32"
              />

              {/* Assigned To */}
              <MoliaanSelect
                value={assignedStaffFilter}
                onChange={setAssignedStaffFilter}
                options={['All Staff', ...STAFF_LIST]}
                size="sm"
                className="w-36"
              />

              {/* Search Room Input */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Enter room no. or guest name... (F3)"
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs transition-all text-slate-800 placeholder-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Search Button */}
              <button
                type="button"
                onClick={() => notify?.(`Filtered ${filteredRooms.length} room(s)`, 'info')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 shadow-2xs cursor-pointer flex-shrink-0 transition-colors"
              >
                <span>Search</span>
              </button>

              {/* Clear Filters Button */}
              {(floorFilter !== 'All Floors' ||
                roomTypeFilter !== 'All Room Types' ||
                cleanStatusFilter !== 'All Status' ||
                assignedStaffFilter !== 'All Staff' ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setFloorFilter('All Floors');
                    setRoomTypeFilter('All Room Types');
                    setCleanStatusFilter('All Status');
                    setAssignedStaffFilter('All Staff');
                    setSearchQuery('');
                  }}
                  className="text-slate-600 hover:text-rose-600 px-2 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors border border-slate-200 bg-white"
                  title="Reset all filters"
                >
                  <FilterX className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5 KPI Status Cards (Clickable Quick-Filters) */}
            <div className="grid grid-cols-5 gap-2.5 mb-2 flex-shrink-0 text-xs">
              {/* 1. Clean */}
              <button
                type="button"
                onClick={() =>
                  setCleanStatusFilter(prev => (prev === 'Clean' ? 'All Status' : 'Clean'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  cleanStatusFilter === 'Clean'
                    ? 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-100/80 text-emerald-900 font-bold'
                    : 'bg-emerald-50/70 border-emerald-200 text-emerald-800 hover:bg-emerald-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-emerald-700">Clean</p>
                  <p className="text-xl font-bold tracking-tight text-emerald-950 mt-0.5">
                    {roomMetrics.clean}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Bed className="w-4 h-4" />
                </div>
              </button>

              {/* 2. Dirty */}
              <button
                type="button"
                onClick={() =>
                  setCleanStatusFilter(prev => (prev === 'Dirty' ? 'All Status' : 'Dirty'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  cleanStatusFilter === 'Dirty'
                    ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-100/80 text-amber-900 font-bold'
                    : 'bg-amber-50/70 border-amber-200 text-amber-800 hover:bg-amber-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-amber-700">Dirty</p>
                  <p className="text-xl font-bold tracking-tight text-amber-950 mt-0.5">
                    {roomMetrics.dirty}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Brush className="w-4 h-4" />
                </div>
              </button>

              {/* 3. In Progress */}
              <button
                type="button"
                onClick={() =>
                  setCleanStatusFilter(prev => (prev === 'In Progress' ? 'All Status' : 'In Progress'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  cleanStatusFilter === 'In Progress'
                    ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-100/80 text-blue-900 font-bold'
                    : 'bg-blue-50/70 border-blue-200 text-blue-800 hover:bg-blue-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-blue-700">In Progress</p>
                  <p className="text-xl font-bold tracking-tight text-blue-950 mt-0.5">
                    {roomMetrics.inProgress}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </button>

              {/* 4. Inspection */}
              <button
                type="button"
                onClick={() =>
                  setCleanStatusFilter(prev => (prev === 'Inspection' ? 'All Status' : 'Inspection'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  cleanStatusFilter === 'Inspection'
                    ? 'ring-2 ring-purple-500 border-purple-500 bg-purple-100/80 text-purple-900 font-bold'
                    : 'bg-purple-50/70 border-purple-200 text-purple-800 hover:bg-purple-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-purple-700">Inspection</p>
                  <p className="text-xl font-bold tracking-tight text-purple-950 mt-0.5">
                    {roomMetrics.inspection}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </button>

              {/* 5. Out of Order */}
              <button
                type="button"
                onClick={() =>
                  setCleanStatusFilter(prev => (prev === 'Out of Order' ? 'All Status' : 'Out of Order'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  cleanStatusFilter === 'Out of Order'
                    ? 'ring-2 ring-slate-500 border-slate-500 bg-slate-200 text-slate-900 font-bold'
                    : 'bg-slate-100/80 border-slate-200 text-slate-700 hover:bg-slate-200/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-600">Out of Order</p>
                  <p className="text-xl font-bold tracking-tight text-slate-900 mt-0.5">
                    {roomMetrics.outOfOrder}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <Wrench className="w-4 h-4" />
                </div>
              </button>
            </div>

            {/* Two-Column Workstation Layout */}
            <div className="flex-1 flex gap-3 overflow-hidden min-h-0">
              {/* Column 1: Rooms Registry Table (~76%) */}
              <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden min-w-0">
                {/* Table Header Strip */}
                <div className="px-4 py-2 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                      Rooms Registry
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      {filteredRooms.length} Rooms
                    </span>
                    {checkedRoomNos.length > 0 && (
                      <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        {checkedRoomNos.length} Selected
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium flex items-center gap-2">
                    <span>Use ↑↓ to navigate</span>
                    <span>•</span>
                    <span>Space to select</span>
                    <span>•</span>
                    <span>Enter to update</span>
                  </div>
                </div>

                {/* Table Component */}
                <div className="flex-1 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50/90 sticky top-0 z-10 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 select-none">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              filteredRooms.length > 0 &&
                              checkedRoomNos.length === filteredRooms.length
                            }
                            onChange={handleToggleCheckAllRooms}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-3 font-bold">Room</th>
                        <th className="py-2.5 px-3 font-bold">Room Type</th>
                        <th className="py-2.5 px-3 font-bold">Floor</th>
                        <th className="py-2.5 px-3 font-bold">Guest</th>
                        <th className="py-2.5 px-3 font-bold">Checkout</th>
                        <th className="py-2.5 px-3 font-bold">Status</th>
                        <th className="py-2.5 px-3 font-bold">Assigned To</th>
                        <th className="py-2.5 px-4 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRooms.map((room, idx) => {
                        const isFocused = currentZone === 'ZONE_TABLE' && tableRowIdx === idx;
                        const isSelected = selectedRoomNo === room.roomNo;
                        const isChecked = checkedRoomNos.includes(room.roomNo);

                        return (
                          <tr
                            key={room.roomNo}
                            ref={el => (roomRowsRef.current[idx] = el)}
                            onClick={() => {
                              setTableRowIdx(idx);
                              setSelectedRoomNo(room.roomNo);
                              setCurrentZone('ZONE_TABLE');
                            }}
                            className={`transition-colors cursor-pointer ${
                              isFocused
                                ? 'bg-blue-50/90 ring-2 ring-blue-600 ring-inset z-10'
                                : isChecked
                                ? 'bg-blue-50/40'
                                : isSelected
                                ? 'bg-slate-50/90'
                                : 'hover:bg-slate-50/60'
                            }`}
                          >
                            {/* Checkbox */}
                            <td
                              className="py-2.5 px-3 text-center"
                              onClick={e => {
                                e.stopPropagation();
                                handleToggleCheckRoom(room.roomNo);
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleCheckRoom(room.roomNo)}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                            </td>

                            {/* Room Number */}
                            <td className="py-2.5 px-3">
                              <span className="font-mono font-bold text-xs text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded">
                                Room {room.roomNo}
                              </span>
                            </td>

                            {/* Room Type */}
                            <td className="py-2.5 px-3 font-medium text-slate-700">
                              {room.roomType}
                            </td>

                            {/* Floor */}
                            <td className="py-2.5 px-3 text-slate-600">{room.floor}</td>

                            {/* Guest */}
                            <td className="py-2.5 px-3 font-medium text-slate-800">
                              {room.guest !== '-' ? (
                                <div className="flex items-center gap-1.5">
                                  <User className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{room.guest}</span>
                                </div>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </td>

                            {/* Checkout */}
                            <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">
                              {room.checkout}
                            </td>

                            {/* Status Badge */}
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                                  room.status === 'Clean'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : room.status === 'Dirty'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : room.status === 'In Progress'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : room.status === 'Inspection'
                                    ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                              >
                                {room.status === 'Clean' && <Check className="w-3 h-3" />}
                                {room.status === 'Dirty' && <Brush className="w-3 h-3" />}
                                {room.status === 'In Progress' && <Clock className="w-3 h-3" />}
                                {room.status === 'Inspection' && <AlertTriangle className="w-3 h-3" />}
                                {room.status}
                              </span>
                            </td>

                            {/* Assigned To Dropdown */}
                            <td className="py-2.5 px-3" onClick={e => e.stopPropagation()}>
                              <div className="w-32">
                                <MoliaanSelect
                                  value={room.assignedTo}
                                  onChange={val => handleAssignStaff(room.roomNo, val)}
                                  options={STAFF_LIST}
                                  size="sm"
                                />
                              </div>
                            </td>

                            {/* Actions Column */}
                            <td className="py-2.5 px-4 text-right">
                              {room.status === 'Dirty' ? (
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    handleUpdateRoomStatus('Clean', [room.roomNo]);
                                  }}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-2xs transition-colors cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Mark Clean</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    setSelectedRoomNo(room.roomNo);
                                    setShowRoomDetailsModal(true);
                                  }}
                                  className="text-blue-600 hover:text-blue-800 font-semibold text-[11px] hover:underline cursor-pointer inline-flex items-center gap-0.5"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Column 2: Operations Deck (~24%) */}
              <aside className="w-72 flex-shrink-0 flex flex-col gap-2.5 overflow-y-auto">
                {/* Card 1: Quick Actions */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                      <span>Quick Actions</span>
                    </h3>
                    <span className="text-[10px] text-slate-400 font-mono">F2-F6 / Alt+A</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {/* Add New Task (F2) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAddTaskModal({ roomNo: selectedRoomNo });
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 0
                          ? 'ring-2 ring-blue-600 bg-blue-600 text-white shadow-xs'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Task</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-blue-700/80 rounded text-[10px] font-mono">
                        F2
                      </kbd>
                    </button>

                    {/* Assign Task (Alt+A) */}
                    <button
                      type="button"
                      onClick={() => openAssignTaskModal()}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 1
                          ? 'ring-2 ring-blue-600 bg-blue-50 text-blue-800 border border-blue-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <UserPlus className="w-3.5 h-3.5 text-blue-600" />
                        <span>Assign Task</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        Alt+A
                      </kbd>
                    </button>

                    {/* Mark Clean (F4) */}
                    <button
                      type="button"
                      onClick={() => handleUpdateRoomStatus('Clean')}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 2
                          ? 'ring-2 ring-emerald-600 bg-emerald-50 text-emerald-800 border border-emerald-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Mark Room Clean</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        F4
                      </kbd>
                    </button>

                    {/* Mark Dirty (F5) */}
                    <button
                      type="button"
                      onClick={() => handleUpdateRoomStatus('Dirty')}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 3
                          ? 'ring-2 ring-amber-600 bg-amber-50 text-amber-800 border border-amber-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Brush className="w-3.5 h-3.5 text-amber-600" />
                        <span>Mark Room Dirty</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        F5
                      </kbd>
                    </button>

                    {/* Inspection Required (F6) */}
                    <button
                      type="button"
                      onClick={() => handleUpdateRoomStatus('Inspection')}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 4
                          ? 'ring-2 ring-purple-600 bg-purple-50 text-purple-800 border border-purple-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-purple-600" />
                        <span>Inspection Required</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        F6
                      </kbd>
                    </button>
                  </div>
                </div>

                {/* Card 2: Housekeeping Summary */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2.5">
                  <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                    Turnover Summary
                  </h3>

                  {/* Clean Ratio Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600">Clean Readiness</span>
                      <span className="text-emerald-700 font-mono">
                        {Math.round((roomMetrics.clean / roomMetrics.total) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        style={{
                          width: `${(roomMetrics.clean / roomMetrics.total) * 100}%`
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs pt-1 divide-y divide-slate-100">
                    <div className="flex justify-between py-0.5 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>Clean Rooms</span>
                      </span>
                      <span className="font-bold text-emerald-700 font-mono">
                        {roomMetrics.clean}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <span>Dirty Rooms</span>
                      </span>
                      <span className="font-bold text-amber-700 font-mono">
                        {roomMetrics.dirty}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        <span>In Progress</span>
                      </span>
                      <span className="font-bold text-blue-700 font-mono">
                        {roomMetrics.inProgress}
                      </span>
                    </div>
                    <div className="flex justify-between py-0.5 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span>Inspection</span>
                      </span>
                      <span className="font-bold text-rose-700 font-mono">
                        {roomMetrics.inspection}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card 3: Switch to Tasks Shortcut */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 rounded-xl border border-blue-200/90 shadow-2xs p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                      <List className="w-3.5 h-3.5 text-blue-600" />
                      <span>Active Task Roster</span>
                    </h3>
                    <span className="text-[10px] font-bold bg-blue-200/70 text-blue-800 px-2 py-0.5 rounded-full">
                      {tasks.filter(t => t.status !== 'Completed').length} Pending
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-700">
                    Switch to Task List view to manage attendant assignments and step-by-step cleaning schedules.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('task-list');
                      setTableRowIdx(0);
                    }}
                    className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-2xs flex items-center justify-center gap-1"
                  >
                    <span>Open Task List</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* =====================================================================
         * VIEW 2: TASK LIST WORKSTATION
         * ===================================================================== */}
        {activeTab === 'task-list' && (
          <>
            {/* Filter Bar (Task List) */}
            <div className="p-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center gap-2 text-xs flex-shrink-0 flex-wrap sm:flex-nowrap">
              {/* Task Status */}
              <MoliaanSelect
                value={taskStatusFilter}
                onChange={setTaskStatusFilter}
                options={['All Statuses', 'Pending', 'In Progress', 'Completed']}
                size="sm"
                className="w-32"
              />

              {/* Task Priority */}
              <MoliaanSelect
                value={taskPriorityFilter}
                onChange={setTaskPriorityFilter}
                options={[
                  { value: 'All Priorities', label: 'All Priorities' },
                  { value: 'High', label: 'High Priority' },
                  { value: 'Medium', label: 'Medium' },
                  { value: 'Low', label: 'Low' },
                ]}
                size="sm"
                className="w-32"
              />

              {/* Attendant Staff */}
              <MoliaanSelect
                value={taskStaffFilter}
                onChange={setTaskStaffFilter}
                options={['All Attendants', ...STAFF_LIST]}
                size="sm"
                className="w-36"
              />

              {/* Task Type */}
              <MoliaanSelect
                value={taskTypeFilter}
                onChange={setTaskTypeFilter}
                options={[
                  'All Task Types',
                  'Room Cleaning',
                  'Bed Sheet Change',
                  'Bathroom Cleaning',
                  'Dusting',
                  'Towel Change',
                  'Mini Bar Refill',
                  'Deep Clean',
                ]}
                size="sm"
                className="w-36"
              />

              {/* Search Task Input */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
                <input
                  ref={taskSearchInputRef}
                  type="text"
                  value={taskSearchQuery}
                  onChange={e => setTaskSearchQuery(e.target.value)}
                  placeholder="Search task ID, room, staff, or notes... (F3)"
                  className="w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs transition-all text-slate-800 placeholder-slate-400"
                />
                {taskSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setTaskSearchQuery('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Reset Task Filters */}
              {(taskStatusFilter !== 'All Statuses' ||
                taskPriorityFilter !== 'All Priorities' ||
                taskStaffFilter !== 'All Attendants' ||
                taskTypeFilter !== 'All Task Types' ||
                taskSearchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setTaskStatusFilter('All Statuses');
                    setTaskPriorityFilter('All Priorities');
                    setTaskStaffFilter('All Attendants');
                    setTaskTypeFilter('All Task Types');
                    setTaskSearchQuery('');
                  }}
                  className="text-slate-600 hover:text-rose-600 px-2 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors border border-slate-200 bg-white"
                  title="Reset all task filters"
                >
                  <FilterX className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Quick Add Task CTA */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAddTaskModal();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs cursor-pointer shrink-0 transition-colors ml-auto sm:ml-0"
                title="Create a new housekeeping task (F4 / N)"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Task</span>
              </button>
            </div>

            {/* 5 KPI Metric Status Cards for Tasks (Clickable Quick-Filters) */}
            <div className="grid grid-cols-5 gap-2.5 mb-2 flex-shrink-0 text-xs">
              {/* 1. Total Tasks */}
              <button
                type="button"
                onClick={() => setTaskStatusFilter('All Statuses')}
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  taskStatusFilter === 'All Statuses'
                    ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-50/90 text-blue-900 font-bold'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Total Tasks</p>
                  <p className="text-xl font-bold tracking-tight text-slate-900 mt-0.5">
                    {taskMetrics.total}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <List className="w-4 h-4" />
                </div>
              </button>

              {/* 2. Pending */}
              <button
                type="button"
                onClick={() =>
                  setTaskStatusFilter(prev => (prev === 'Pending' ? 'All Statuses' : 'Pending'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  taskStatusFilter === 'Pending'
                    ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-100/80 text-amber-900 font-bold'
                    : 'bg-amber-50/70 border-amber-200 text-amber-800 hover:bg-amber-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-amber-700">Pending</p>
                  <p className="text-xl font-bold tracking-tight text-amber-950 mt-0.5">
                    {taskMetrics.pending}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </button>

              {/* 3. In Progress */}
              <button
                type="button"
                onClick={() =>
                  setTaskStatusFilter(prev => (prev === 'In Progress' ? 'All Statuses' : 'In Progress'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  taskStatusFilter === 'In Progress'
                    ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-100/80 text-blue-900 font-bold'
                    : 'bg-blue-50/70 border-blue-200 text-blue-800 hover:bg-blue-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-blue-700">In Progress</p>
                  <p className="text-xl font-bold tracking-tight text-blue-950 mt-0.5">
                    {taskMetrics.inProgress}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Play className="w-4 h-4" />
                </div>
              </button>

              {/* 4. Completed */}
              <button
                type="button"
                onClick={() =>
                  setTaskStatusFilter(prev => (prev === 'Completed' ? 'All Statuses' : 'Completed'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  taskStatusFilter === 'Completed'
                    ? 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-100/80 text-emerald-900 font-bold'
                    : 'bg-emerald-50/70 border-emerald-200 text-emerald-800 hover:bg-emerald-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-emerald-700">Completed</p>
                  <p className="text-xl font-bold tracking-tight text-emerald-950 mt-0.5">
                    {taskMetrics.completed}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCheck className="w-4 h-4" />
                </div>
              </button>

              {/* 5. High Priority */}
              <button
                type="button"
                onClick={() =>
                  setTaskPriorityFilter(prev => (prev === 'High' ? 'All Priorities' : 'High'))
                }
                className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all shadow-2xs ${
                  taskPriorityFilter === 'High'
                    ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-100/80 text-rose-900 font-bold'
                    : 'bg-rose-50/70 border-rose-200 text-rose-800 hover:bg-rose-100/60'
                }`}
              >
                <div>
                  <p className="text-[10px] uppercase font-bold text-rose-700">High Priority</p>
                  <p className="text-xl font-bold tracking-tight text-rose-950 mt-0.5">
                    {taskMetrics.highPriority}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                  <Flame className="w-4 h-4" />
                </div>
              </button>
            </div>

            {/* Two-Column Workstation Layout for Task List */}
            <div className="flex-1 flex gap-3 overflow-hidden min-h-0">
              {/* Column 1: Tasks Registry Table (~75%) */}
              <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden min-w-0">
                {/* Table Header Strip */}
                <div className="px-4 py-2 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                      Housekeeping Task Roster
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      {filteredTasks.length} Tasks
                    </span>
                    {checkedTaskIds.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          {checkedTaskIds.length} Selected
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openBulkAssignModal();
                          }}
                          className="text-[10px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                        >
                          <Users className="w-3 h-3" />
                          <span>Bulk Assign</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium flex items-center gap-2">
                    <span>Use ↑↓ to navigate</span>
                    <span>•</span>
                    <span>Space to select</span>
                    <span>•</span>
                    <span>Enter to toggle status</span>
                  </div>
                </div>

                {/* Tasks Table */}
                <div className="flex-1 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50/90 sticky top-0 z-10 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 select-none">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              filteredTasks.length > 0 &&
                              checkedTaskIds.length === filteredTasks.length
                            }
                            onChange={handleToggleCheckAllTasks}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-3 font-bold">Task ID</th>
                        <th className="py-2.5 px-3 font-bold">Room</th>
                        <th className="py-2.5 px-3 font-bold">Task Type & Details</th>
                        <th className="py-2.5 px-3 font-bold">Priority</th>
                        <th className="py-2.5 px-3 font-bold">Attendant</th>
                        <th className="py-2.5 px-3 font-bold">Due Time</th>
                        <th className="py-2.5 px-3 font-bold">Status</th>
                        <th className="py-2.5 px-4 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTasks.map((task, idx) => {
                        const isFocused = currentZone === 'ZONE_TABLE' && tableRowIdx === idx;
                        const isSelected = selectedTaskId === task.id;
                        const isChecked = checkedTaskIds.includes(task.id);

                        return (
                          <tr
                            key={task.id}
                            ref={el => (taskRowsRef.current[idx] = el)}
                            onClick={() => {
                              setTableRowIdx(idx);
                              setSelectedTaskId(task.id);
                              setCurrentZone('ZONE_TABLE');
                            }}
                            className={`transition-colors cursor-pointer ${
                              isFocused
                                ? 'bg-blue-50/90 ring-2 ring-blue-600 ring-inset z-10'
                                : isChecked
                                ? 'bg-blue-50/40'
                                : isSelected
                                ? 'bg-slate-50/90'
                                : 'hover:bg-slate-50/60'
                            }`}
                          >
                            {/* Checkbox */}
                            <td
                              className="py-2.5 px-3 text-center"
                              onClick={e => {
                                e.stopPropagation();
                                handleToggleCheckTask(task.id);
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleCheckTask(task.id)}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                            </td>

                            {/* Task ID */}
                            <td className="py-2.5 px-3">
                              <span className="font-mono font-bold text-xs text-blue-700">
                                {task.id}
                              </span>
                            </td>

                            {/* Room */}
                            <td className="py-2.5 px-3">
                              <span className="font-mono font-bold text-xs text-slate-800 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                                Room {task.roomNo}
                              </span>
                            </td>

                            {/* Task Type & Notes */}
                            <td className="py-2.5 px-3 max-w-[240px]">
                              <p className="font-bold text-slate-800">{task.taskType}</p>
                              <p className="text-[11px] text-slate-500 truncate" title={task.notes}>
                                {task.notes}
                              </p>
                            </td>

                            {/* Priority */}
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  task.priority === 'High' || task.priority === 'Urgent'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : task.priority === 'Low'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {task.priority}
                              </span>
                            </td>

                            {/* Attendant Staff Dropdown */}
                            <td className="py-2.5 px-3" onClick={e => e.stopPropagation()}>
                              <div className="w-32">
                                <MoliaanSelect
                                  value={task.staff}
                                  onChange={val => handleReassignTaskStaff(task.id, val)}
                                  options={STAFF_LIST}
                                  size="sm"
                                />
                              </div>
                            </td>

                            {/* Due Time */}
                            <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">
                              <div>{task.dueTime}</div>
                              <div className="text-[10px] text-slate-400">Est: {task.estDuration}</div>
                            </td>

                            {/* Status */}
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                                  task.status === 'Completed'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : task.status === 'In Progress'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {task.status === 'Completed' && <Check className="w-3 h-3" />}
                                {task.status === 'In Progress' && <Clock className="w-3 h-3" />}
                                {task.status === 'Pending' && <AlertTriangle className="w-3 h-3" />}
                                {task.status}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="py-2.5 px-4 text-right">
                              {task.status === 'Pending' ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleUpdateTaskStatus('In Progress', [task.id]);
                                    }}
                                    className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[11px] shadow-2xs border border-blue-200 cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Play className="w-3 h-3" />
                                    <span>Start</span>
                                  </button>
                                  <button
                                    type="button"
                                    title="Mark as Completed (Alt+C)"
                                    onClick={e => {
                                      e.stopPropagation();
                                      openCompleteModal(task);
                                    }}
                                    className="p-1 hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 rounded-lg border border-transparent hover:border-emerald-200 cursor-pointer transition-all"
                                  >
                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  </button>
                                </div>
                              ) : task.status === 'In Progress' ? (
                                <button
                                  type="button"
                                  onClick={e => {
                                    e.stopPropagation();
                                    openCompleteModal(task);
                                  }}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-2xs cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                  <span>Complete</span>
                                </button>
                              ) : (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleUpdateTaskStatus('In Progress', [task.id]);
                                    }}
                                    className="text-slate-500 hover:text-slate-700 font-semibold text-[11px] cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Reopen</span>
                                  </button>
                                  <button
                                    type="button"
                                    title="View / Edit Completion Details"
                                    onClick={e => {
                                      e.stopPropagation();
                                      openCompleteModal(task);
                                    }}
                                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Column 2: Task Operations Deck (~25%) */}
              <aside className="w-72 flex-shrink-0 flex flex-col gap-2.5 overflow-y-auto">
                {/* Card 1: Task Actions */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                      <span>Task Controls</span>
                    </h3>
                    <span className="text-[10px] text-slate-400 font-mono">F4-F6 / Alt+A,B,P</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {/* Add New Task (F4 / N) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAddTaskModal();
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 0
                          ? 'ring-2 ring-blue-600 bg-blue-600 text-white shadow-xs'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Task</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-blue-700/80 rounded text-[10px] font-mono">
                        F4 / N
                      </kbd>
                    </button>

                    {/* Assign Task (Alt+A) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAssignTaskModal();
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 1
                          ? 'ring-2 ring-blue-600 bg-blue-50 text-blue-800 border border-blue-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <UserPlus className="w-3.5 h-3.5 text-blue-600" />
                        <span>Assign Task</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        Alt+A
                      </kbd>
                    </button>

                    {/* Start Selected Task */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateTaskStatus('In Progress');
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 2
                          ? 'ring-2 ring-blue-600 bg-blue-50 text-blue-800 border border-blue-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Play className="w-3.5 h-3.5 text-blue-600" />
                        <span>Start Selected Task</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        Enter
                      </kbd>
                    </button>

                    {/* Mark Completed (F5 / Alt+C) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCompleteModal(selectedTask);
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 3
                          ? 'ring-2 ring-emerald-600 bg-emerald-50 text-emerald-800 border border-emerald-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Mark as Completed</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        F5 / Alt+C
                      </kbd>
                    </button>

                    {/* Toggle Priority (F6) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleTaskPriority();
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 4
                          ? 'ring-2 ring-rose-600 bg-rose-50 text-rose-800 border border-rose-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Flame className="w-3.5 h-3.5 text-rose-600" />
                        <span>Toggle Priority</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        F6
                      </kbd>
                    </button>

                    {/* Bulk Assign (Alt+B) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openBulkAssignModal();
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 5
                          ? 'ring-2 ring-indigo-600 bg-indigo-50 text-indigo-800 border border-indigo-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Bulk Assign</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        Alt+B
                      </kbd>
                    </button>

                    {/* Print Task List (Alt+P) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPrintModal();
                      }}
                      className={`w-full py-2 px-3 rounded-lg font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        currentZone === 'ZONE_SIDEBAR_ACTIONS' && actionBtnIdx === 6
                          ? 'ring-2 ring-blue-600 bg-blue-50 text-blue-800 border border-blue-300'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Printer className="w-3.5 h-3.5 text-blue-600" />
                        <span>Print Task List</span>
                      </span>
                      <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-500">
                        Alt+P
                      </kbd>
                    </button>
                  </div>
                </div>

                {/* Card 2: Attendant Workload Distribution */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2.5">
                  <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>Attendant Workload</span>
                  </h3>

                  <div className="space-y-2.5 text-xs">
                    {attendantWorkload.map(att => (
                      <div key={att.name} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-800">{att.name}</span>
                          <span className="text-[11px] text-slate-500 font-mono">
                            {att.done}/{att.total} done ({att.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-300"
                            style={{ width: `${att.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card 3: Execution Metrics */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2">
                  <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                    Execution Metrics
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Avg Completion</p>
                      <p className="text-base font-bold text-slate-900 font-mono mt-0.5">24 min</p>
                    </div>
                    <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-200">
                      <p className="text-[10px] text-emerald-700 uppercase font-bold">On-Time Rate</p>
                      <p className="text-base font-bold text-emerald-800 font-mono mt-0.5">100%</p>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}

        {/* =====================================================================
         * VIEW 3: HOUSEKEEPING REPORTS WORKSTATION (1:1 Moliaan Luxury Layout)
         * ===================================================================== */}
        {activeTab === 'reports' && (
          <div className="flex-1 flex flex-col overflow-hidden min-h-0 space-y-2">
            {/* Reports Filter Ribbon & Quick Export CTAs */}
            <div className="p-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between text-xs flex-shrink-0 flex-wrap sm:flex-nowrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Date Range Selector */}
                <MoliaanSelect
                  value={reportDateRange}
                  onChange={setReportDateRange}
                  options={[
                    'Today (18 Sep 2026)',
                    'Yesterday',
                    'Last 7 Days',
                    'This Month (Sep 2026)',
                  ]}
                  size="sm"
                  className="w-44"
                />

                {/* Floor Filter */}
                <MoliaanSelect
                  value={reportFloorFilter}
                  onChange={setReportFloorFilter}
                  options={['All Floors', '1st Floor', '2nd Floor', '3rd Floor']}
                  size="sm"
                  className="w-32"
                />

                {/* Attendant Staff Filter */}
                <MoliaanSelect
                  value={reportStaffFilter}
                  onChange={setReportStaffFilter}
                  options={['All Attendants', ...STAFF_LIST]}
                  size="sm"
                  className="w-36"
                />

                <span className="text-[11px] text-slate-400 font-medium pl-1 hidden md:inline">
                  Updated: <strong className="text-slate-600">{lastRefreshedAt}</strong>
                </span>
              </div>

              {/* Right Export Actions */}
              <div className="flex items-center gap-1.5">
                {/* Refresh CTA */}
                <button
                  type="button"
                  onClick={handleRefreshMetrics}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  title="Refresh reports (F5)"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Refresh (F5)</span>
                </button>

                {/* Print CTA */}
                <button
                  type="button"
                  onClick={handlePrintReport}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  title="Print report"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Print</span>
                </button>

                {/* Export CSV CTA */}
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV (F4)</span>
                </button>
              </div>
            </div>

            {/* 4 Primary Performance KPI Cards */}
            <div className="grid grid-cols-4 gap-2.5 flex-shrink-0 text-xs">
              {/* Card 1: Turnaround Velocity */}
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">
                    Avg Turnaround Time
                  </p>
                  <p className="text-xl font-bold tracking-tight text-slate-900 font-mono mt-0.5">
                    22 min
                  </p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" />
                    <span>↓ 4m vs 26m Target</span>
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              {/* Card 2: Supervisor Audit Score */}
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">
                    Supervisor Audit Score
                  </p>
                  <p className="text-xl font-bold tracking-tight text-slate-900 font-mono mt-0.5">
                    98.4%
                  </p>
                  <p className="text-[10px] text-blue-600 font-semibold mt-0.5">
                    48 / 49 Passed first check
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              {/* Card 3: Total Clean Volume */}
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">
                    Rooms Cleaned Today
                  </p>
                  <p className="text-xl font-bold tracking-tight text-slate-900 font-mono mt-0.5">
                    24 Rooms
                  </p>
                  <p className="text-[10px] text-indigo-600 font-semibold mt-0.5">
                    18 Checkouts • 6 Stays
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                  <Bed className="w-5 h-5" />
                </div>
              </div>

              {/* Card 4: Staff Efficiency Rating */}
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-2.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">
                    Staff Efficiency Index
                  </p>
                  <p className="text-xl font-bold tracking-tight text-slate-900 font-mono mt-0.5">
                    4.9 / 5.0
                  </p>
                  <p className="text-[10px] text-amber-600 font-semibold mt-0.5 flex items-center gap-0.5">
                    <Award className="w-3 h-3" />
                    <span>Sunita lead performer</span>
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                  <Flame className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Main Dual-Panel Reports Workstation Layout */}
            <div className="flex-1 flex gap-3 overflow-hidden min-h-0">
              {/* Left Column: 7-Day Velocity SVG Chart + Attendant League Table (~65%) */}
              <div className="flex-[6.5] flex flex-col gap-2.5 overflow-hidden min-w-0">
                {/* Upper Card: 7-Day Velocity SVG Line & Area Visual Chart */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 flex flex-col justify-between flex-shrink-0">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <span className="font-bold text-xs text-slate-900">
                        Turnaround Velocity vs Target (Last 7 Days)
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-semibold">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-1 bg-blue-600 rounded-full" />
                        <span>Average Time (min)</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-0.5 border-t border-dashed border-slate-400" />
                        <span>Target: 25 min</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-slate-200 rounded-xs" />
                        <span>Volume Cleaned</span>
                      </span>
                    </div>
                  </div>

                  {/* SVG Responsive Chart Viewport */}
                  <div className="w-full pt-1">
                    <svg
                      viewBox="0 0 600 130"
                      className="w-full h-32 overflow-visible select-none"
                    >
                      <defs>
                        <linearGradient id="velocityGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Gridlines */}
                      <line x1="30" y1="20" x2="570" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="30" y1="50" x2="570" y2="50" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="30" y1="80" x2="570" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="30" y1="110" x2="570" y2="110" stroke="#e2e8f0" strokeWidth="1" />

                      {/* Target Dashed Line at 25 min (y = 45) */}
                      <line
                        x1="30"
                        y1="45"
                        x2="560"
                        y2="45"
                        stroke="#94a3b8"
                        strokeDasharray="4 4"
                        strokeWidth="1.2"
                      />

                      {/* Volume Background Bars */}
                      {VELOCITY_DATA.map(pt => (
                        <rect
                          key={`bar-${pt.day}`}
                          x={pt.x - 10}
                          y={110 - (pt.roomsCleaned / 30) * 55}
                          width="20"
                          height={(pt.roomsCleaned / 30) * 55}
                          rx="3"
                          fill="#f1f5f9"
                          stroke="#e2e8f0"
                          strokeWidth="0.5"
                        />
                      ))}

                      {/* Shaded Area Below Curve */}
                      <path
                        d="M 40 35 C 80 45, 90 55, 125 55 C 165 55, 175 45, 210 45 C 250 45, 260 65, 295 65 C 335 65, 345 85, 380 85 C 420 85, 430 75, 465 75 C 505 75, 520 75, 550 75 L 550 110 L 40 110 Z"
                        fill="url(#velocityGradient)"
                      />

                      {/* Smooth Cubic Bezier Line */}
                      <path
                        d="M 40 35 C 80 45, 90 55, 125 55 C 165 55, 175 45, 210 45 C 250 45, 260 65, 295 65 C 335 65, 345 85, 380 85 C 420 85, 430 75, 465 75 C 505 75, 520 75, 550 75"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />

                      {/* Node Points, Data Labels, and Day Markers */}
                      {VELOCITY_DATA.map(pt => (
                        <g key={pt.day} className="cursor-pointer">
                          {/* Circle Dot */}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4.5"
                            fill="#ffffff"
                            stroke="#2563eb"
                            strokeWidth="2"
                          />

                          {/* Data Value Label */}
                          <text
                            x={pt.x}
                            y={pt.y - 8}
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="bold"
                            fill="#1e293b"
                          >
                            {pt.avgTime}m
                          </text>

                          {/* Day Label */}
                          <text
                            x={pt.x}
                            y="124"
                            textAnchor="middle"
                            fontSize="9"
                            fill="#64748b"
                            fontWeight="600"
                          >
                            {pt.day}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

                {/* Lower Card: Attendant Performance & Efficiency League Table */}
                <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden min-h-0">
                  <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between flex-shrink-0 bg-slate-50/70">
                    <div className="flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                        Attendant Performance Audit League
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      4 Staff Members Active Today
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 sticky top-0 z-10 select-none">
                        <tr>
                          <th className="py-2 px-3 font-bold">Attendant</th>
                          <th className="py-2 px-3 font-bold">Shift & Role</th>
                          <th className="py-2 px-3 font-bold text-center">Rooms Done</th>
                          <th className="py-2 px-3 font-bold text-center">Avg Turnaround</th>
                          <th className="py-2 px-3 font-bold text-center">Audit Quality</th>
                          <th className="py-2 px-3 font-bold text-center">On-Time</th>
                          <th className="py-2 px-4 font-bold text-right">Rating Badge</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ATTENDANT_PERFORMANCE.map((staff, idx) => {
                          const isFocused =
                            currentZone === 'ZONE_TABLE' && tableRowIdx === idx;

                          return (
                            <tr
                              key={staff.name}
                              ref={el => (reportRowsRef.current[idx] = el)}
                              onClick={() => {
                                setTableRowIdx(idx);
                                setCurrentZone('ZONE_TABLE');
                              }}
                              className={`transition-colors cursor-pointer ${
                                isFocused
                                  ? 'bg-blue-50/90 ring-2 ring-blue-600 ring-inset'
                                  : 'hover:bg-slate-50/70'
                              }`}
                            >
                              {/* Attendant Name */}
                              <td className="py-2.5 px-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
                                    {staff.name.charAt(0)}
                                  </div>
                                  <span className="font-bold text-slate-900">{staff.name}</span>
                                </div>
                              </td>

                              {/* Shift & Role */}
                              <td className="py-2.5 px-3 text-slate-600 font-medium">
                                {staff.role}
                              </td>

                              {/* Rooms Done */}
                              <td className="py-2.5 px-3 text-center">
                                <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/80">
                                  {staff.roomsDone} / {staff.target}
                                </span>
                              </td>

                              {/* Avg Turnaround */}
                              <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-800">
                                {staff.avgTime}
                              </td>

                              {/* Audit Quality Score */}
                              <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-700">
                                {staff.score}
                              </td>

                              {/* On-Time Rate */}
                              <td className="py-2.5 px-3 text-center font-mono text-slate-700">
                                {staff.onTimeRate}
                              </td>

                              {/* Rating Badge */}
                              <td className="py-2.5 px-4 text-right">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border inline-block ${staff.badgeClass}`}
                                >
                                  {staff.badge}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Hygiene & Inspection Audit Breakdown (~35%) */}
              <aside className="flex-[3.5] flex flex-col gap-2.5 overflow-y-auto">
                {/* Card 1: Inspection Scores by Category */}
                <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2.5 flex-shrink-0">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Hygiene Quality Audit Scores</span>
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      Grade A+
                    </span>
                  </div>

                  {/* 5-Category Quality Audit Progress Bars */}
                  <div className="space-y-2 text-xs">
                    {[
                      { label: 'Fresh Linens & Bedding Quality', score: '99.5%', val: 99.5, color: 'bg-emerald-500' },
                      { label: 'Bathroom Sanitization & Dry Floors', score: '98.2%', val: 98.2, color: 'bg-blue-600' },
                      { label: 'Amenities & Mini-Bar Restocked', score: '100.0%', val: 100, color: 'bg-emerald-500' },
                      { label: 'Electronics & AC Keycard Check', score: '97.0%', val: 97, color: 'bg-indigo-600' },
                      { label: 'Room Fragrance & Air Purity', score: '98.0%', val: 98, color: 'bg-purple-600' }
                    ].map(cat => (
                      <div key={cat.label} className="space-y-0.5">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="font-medium text-slate-700">{cat.label}</span>
                          <span className="font-mono font-bold text-slate-900">{cat.score}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${cat.color} rounded-full transition-all duration-300`}
                            style={{ width: `${cat.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card 2: Live Turnaround Activity Stream */}
                <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 space-y-2 flex flex-col overflow-hidden min-h-[220px]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 flex-shrink-0">
                    <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      <span>Completed Audits Today</span>
                    </h3>
                    <span className="text-[10px] text-blue-600 font-mono font-bold">Live Stream</span>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
                    {[
                      { room: '102', attendant: 'Ramesh', time: '19m turnaround', score: '100%', tag: '10:15 AM' },
                      { room: '205', attendant: 'Suresh', time: '38m deep scrub', score: '99%', tag: '10:50 AM' },
                      { room: '203', attendant: 'Pooja', time: '14m touchup', score: '100%', tag: '11:05 AM' },
                      { room: '105', attendant: 'Ramesh', time: '18m morning refresh', score: '98%', tag: '09:45 AM' },
                      { room: '201', attendant: 'Suresh', time: '15m audit inspection', score: '100%', tag: '12:10 PM' }
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-between hover:bg-slate-100/70 transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-blue-700">Room {item.room}</span>
                            <span className="text-slate-400">•</span>
                            <span className="font-semibold text-slate-800">{item.attendant}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5">{item.time}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            {item.score}
                          </span>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.tag}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card 3: Managerial Turnaround Guidance Banner */}
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50/70 rounded-xl border border-emerald-200/90 shadow-2xs p-3 space-y-1.5 flex-shrink-0">
                  <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Peak Checkout Clean / Ready Synchronized</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-snug">
                    All 18 checkout rooms processed under the 25-minute SLA. Afternoon arrivals starting 01:00 PM have clean rooms guaranteed.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * PORTAL-MOUNTED ENTERPRISE MODALS (Mounted to document.body, z-[9999])
       * ========================================================================= */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            {/* 00. PRINT TASK LIST MODAL (Alt + P / F5) */}
            {isPrintModalOpen && (
              <div
                onClick={e => {
                  if (e.target === e.currentTarget) setIsPrintModalOpen(false);
                }}
                className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
              >
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150">
                  {/* Top Bar Header (Height: 56px) */}
                  <div className="h-14 px-5 bg-white border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-2xs">
                        <Printer className="w-5 h-5 stroke-[2.2]" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 leading-tight">
                          Print Task List
                        </h3>
                        <p className="text-xs text-slate-500 leading-none mt-0.5">
                          Generate and print housekeeping task list
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPrintModalOpen(false)}
                      className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* 6-Column Filter Strip using MoliaanSelect */}
                  <div className="grid grid-cols-7 gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs items-end flex-shrink-0">
                    {/* 1. Date Range */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Date Range</label>
                      <MoliaanSelect
                        value={printDateRange}
                        onChange={setPrintDateRange}
                        options={PRINT_DATE_OPTIONS}
                        icon={Calendar}
                        size="sm"
                      />
                    </div>

                    {/* 2. Floor */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Floor</label>
                      <MoliaanSelect
                        value={printFloor}
                        onChange={setPrintFloor}
                        options={['All Floors', '1st Floor', '2nd Floor', '3rd Floor']}
                        size="sm"
                      />
                    </div>

                    {/* 3. Room Type */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Room Type</label>
                      <MoliaanSelect
                        value={printRoomType}
                        onChange={setPrintRoomType}
                        options={['All Room Types', 'Deluxe Room', 'Suite', 'Standard Room', 'Executive Suite']}
                        size="sm"
                      />
                    </div>

                    {/* 4. Task Type */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Task Type</label>
                      <MoliaanSelect
                        value={printTaskType}
                        onChange={setPrintTaskType}
                        options={[
                          'All Task Types',
                          'Room Cleaning',
                          'Bed Sheet Change',
                          'Bathroom Cleaning',
                          'Dusting',
                          'Towel Change',
                          'Mini Bar Refill',
                          'Deep Clean'
                        ]}
                        size="sm"
                      />
                    </div>

                    {/* 5. Status */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Status</label>
                      <MoliaanSelect
                        value={printStatus}
                        onChange={setPrintStatus}
                        options={['All Status', 'Pending', 'In Progress', 'Completed']}
                        size="sm"
                      />
                    </div>

                    {/* 6. Assigned To */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Assigned To</label>
                      <MoliaanSelect
                        value={printAssignedTo}
                        onChange={setPrintAssignedTo}
                        options={['All Staff', ...STAFF_LIST]}
                        size="sm"
                      />
                    </div>

                    {/* 7. Preview Action */}
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewPage(1);
                          notify?.(`Filtered preview updated: ${printableTasks.length} matching tasks`, 'info');
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 px-3 rounded-xl flex items-center justify-center gap-1 shadow-2xs transition-colors cursor-pointer text-xs h-[30px]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                    </div>
                  </div>

                  {/* Main Workspace: Settings & Live Document Preview (~28% Left | ~72% Right) */}
                  <div className="flex-1 flex overflow-hidden min-h-0">
                    {/* Column 1: Print Settings Panel (~28% width) */}
                    <div className="w-72 flex-shrink-0 p-4 border-r border-slate-200 bg-white space-y-4 text-xs overflow-y-auto">
                      {/* Section: Report Format */}
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-2">
                          Report Format
                        </h4>
                        <div className="space-y-1.5">
                          {PRINT_REPORT_FORMATS.map((fmt) => (
                            <label
                              key={fmt}
                              className={`flex items-center gap-2 p-1.5 rounded-lg cursor-pointer transition-colors ${
                                reportFormat === fmt
                                  ? 'bg-blue-50/80 font-bold text-blue-900 border border-blue-200'
                                  : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                              }`}
                            >
                              <input
                                type="radio"
                                name="reportFormat"
                                checked={reportFormat === fmt}
                                onChange={() => setReportFormat(fmt)}
                                className="text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                              <span className="text-xs">{fmt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Section: Page Orientation */}
                      <div className="pt-2 border-t border-slate-100">
                        <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-2">
                          Page Orientation
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {/* Portrait */}
                          <div
                            onClick={() => setPageOrientation('Portrait')}
                            className={`p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                              pageOrientation === 'Portrait'
                                ? 'border-2 border-blue-600 bg-blue-50/50 text-blue-700 font-bold shadow-2xs'
                                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <FileText className={`w-5 h-5 ${pageOrientation === 'Portrait' ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className="text-xs">Portrait</span>
                          </div>

                          {/* Landscape */}
                          <div
                            onClick={() => setPageOrientation('Landscape')}
                            className={`p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                              pageOrientation === 'Landscape'
                                ? 'border-2 border-blue-600 bg-blue-50/50 text-blue-700 font-bold shadow-2xs'
                                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <FileSpreadsheet className={`w-5 h-5 ${pageOrientation === 'Landscape' ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className="text-xs">Landscape</span>
                          </div>
                        </div>
                      </div>

                      {/* Section: Include Options */}
                      <div className="pt-2 border-t border-slate-100">
                        <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-2">
                          Include Options
                        </h4>
                        <div className="space-y-1.5">
                          {[
                            { key: 'hotelLogo', label: 'Hotel Logo & Header' },
                            { key: 'filtersInfo', label: 'Filters Information' },
                            { key: 'generatedDateTime', label: 'Generated Date & Time' },
                            { key: 'staffSignature', label: 'Staff Signature Column' },
                            { key: 'taskInstructions', label: 'Task Instructions' },
                            { key: 'photos', label: 'Photos (If Available)' }
                          ].map(item => (
                            <label
                              key={item.key}
                              className="flex items-center gap-2 p-1 rounded hover:bg-slate-50 cursor-pointer text-slate-700 transition-colors"
                            >
                              <input
                                type="checkbox"
                                checked={includeOptions[item.key]}
                                onChange={() => handleToggleIncludeOption(item.key)}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                              <span className="font-medium text-xs">{item.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Live Document Sheet Preview (~72% width) */}
                    <div className="flex-1 bg-slate-100/70 p-4 flex flex-col justify-between overflow-hidden">
                      {/* Preview Toolbar */}
                      <div className="flex items-center justify-between pb-3 flex-shrink-0 text-xs">
                        {/* Pagination */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewPage(p => Math.max(1, p - 1))}
                            disabled={previewPage === 1}
                            className={`p-1.5 rounded-lg border border-slate-200 bg-white transition-colors ${
                              previewPage === 1
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-slate-700 hover:bg-slate-50 cursor-pointer'
                            }`}
                            title="Previous Page"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono font-bold text-slate-700 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs shadow-2xs">
                            {previewPage} / 2
                          </span>
                          <button
                            type="button"
                            onClick={() => setPreviewPage(p => Math.min(2, p + 1))}
                            disabled={previewPage === 2}
                            className={`p-1.5 rounded-lg border border-slate-200 bg-white transition-colors ${
                              previewPage === 2
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'text-slate-700 hover:bg-slate-50 cursor-pointer'
                            }`}
                            title="Next Page"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Zoom Controls */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewZoom(z => Math.max(70, z - 10))}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shadow-2xs transition-colors"
                            title="Zoom Out"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono font-bold text-slate-700 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs shadow-2xs min-w-[55px] text-center">
                            {previewZoom}%
                          </span>
                          <button
                            type="button"
                            onClick={() => setPreviewZoom(z => Math.min(130, z + 10))}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shadow-2xs transition-colors"
                            title="Zoom In"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Right Action Buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleDownloadPDF}
                            className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
                          >
                            <Download className="w-3.5 h-3.5 text-slate-500" />
                            <span>Download PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={handlePrintTaskList}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Print (F5)</span>
                          </button>
                        </div>
                      </div>

                      {/* Realistic Printable A4 Sheet Container */}
                      <div className="flex-1 overflow-y-auto flex justify-center p-2">
                        <div
                          style={{
                            transform: `scale(${previewZoom / 100})`,
                            transformOrigin: 'top center'
                          }}
                          className={`bg-white rounded-lg shadow-md border border-slate-300 p-6 w-full ${
                            pageOrientation === 'Landscape' ? 'max-w-[850px]' : 'max-w-[650px]'
                          } text-[10px] space-y-4 transition-all`}
                        >
                          {/* Sheet Header */}
                          <div className="flex items-start justify-between pb-3 border-b-2 border-slate-900">
                            {includeOptions.hotelLogo ? (
                              <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                                  <Building className="w-5 h-5" />
                                </div>
                                <div>
                                  <h2 className="text-sm font-extrabold text-slate-900 leading-tight">
                                    {hotelInfo?.name || 'ABC Grand Hotel'}
                                  </h2>
                                  <p className="text-[9px] text-slate-500">
                                    {hotelInfo?.address || 'Chhindwara, Madhya Pradesh'}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <h2 className="text-sm font-extrabold text-slate-900">
                                  {hotelInfo?.name || 'ABC Grand Hotel'}
                                </h2>
                              </div>
                            )}

                            <div className="text-right">
                              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                                Housekeeping Task List
                              </h3>
                              <p className="text-[9px] text-slate-600 font-medium mt-0.5">
                                Date: {printDateRange}
                              </p>
                              {includeOptions.generatedDateTime && (
                                <p className="text-[9px] text-slate-400">
                                  Generated On: 18 Sep 2026 04:28 PM
                                </p>
                              )}
                              <span className="text-[9px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold inline-block mt-0.5">
                                Page {previewPage} of 2
                              </span>
                            </div>
                          </div>

                          {/* Filter Info Strip */}
                          {includeOptions.filtersInfo && (
                            <div className="bg-slate-50 border border-slate-200/80 rounded px-3 py-1.5 text-[9px] text-slate-600 flex items-center justify-between">
                              <span>
                                Floor: <b>{printFloor}</b> • Room Type: <b>{printRoomType}</b> • Status: <b>{printStatus}</b>
                              </span>
                              <span>
                                Attendant: <b>{printAssignedTo}</b> • Format: <b>{reportFormat}</b>
                              </span>
                            </div>
                          )}

                          {/* Sheet Table */}
                          <div className="border border-slate-300 rounded overflow-hidden">
                            <table className="w-full text-left text-[9px] border-collapse">
                              <thead className="bg-slate-100 border-b border-slate-300 font-bold text-slate-700 uppercase">
                                <tr>
                                  <th className="p-1.5 w-6 text-center">#</th>
                                  <th className="p-1.5">Room</th>
                                  <th className="p-1.5">Room Type</th>
                                  <th className="p-1.5">Task Type</th>
                                  <th className="p-1.5">Assigned To</th>
                                  <th className="p-1.5">Priority</th>
                                  <th className="p-1.5">Scheduled</th>
                                  <th className="p-1.5">Status</th>
                                  <th className="p-1.5">Remarks</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {(previewPage === 1
                                  ? printableTasks.slice(0, 5)
                                  : printableTasks.slice(5, 10)
                                ).map((task, idx) => {
                                  const rowNumber = (previewPage - 1) * 5 + idx + 1;
                                  const targetRoom = rooms.find(r => r.roomNo === task.roomNo);

                                  return (
                                    <tr key={task.id} className="hover:bg-slate-50">
                                      <td className="p-1.5 text-center font-mono font-medium text-slate-500">
                                        {rowNumber}
                                      </td>
                                      <td className="p-1.5 font-bold font-mono text-slate-900">
                                        {task.roomNo}
                                      </td>
                                      <td className="p-1.5 text-slate-600">
                                        {targetRoom?.roomType || 'Deluxe Room'}
                                      </td>
                                      <td className="p-1.5 font-semibold text-slate-800">
                                        {task.taskType}
                                      </td>
                                      <td className="p-1.5 text-slate-700 font-medium">
                                        {task.staff}
                                      </td>
                                      <td className="p-1.5">
                                        <span
                                          className={`px-1.5 py-0.5 rounded font-bold text-[8px] uppercase tracking-wider inline-block ${
                                            task.priority === 'High' || task.priority === 'Urgent'
                                              ? 'bg-rose-100 text-rose-800'
                                              : task.priority === 'Medium'
                                              ? 'bg-amber-100 text-amber-800'
                                              : 'bg-emerald-100 text-emerald-800'
                                          }`}
                                        >
                                          {task.priority}
                                        </span>
                                      </td>
                                      <td className="p-1.5 font-mono text-slate-600">
                                        {task.dueTime}
                                      </td>
                                      <td className="p-1.5">
                                        <span
                                          className={`px-1.5 py-0.5 rounded font-bold text-[8px] uppercase tracking-wider inline-block ${
                                            task.status === 'Completed'
                                              ? 'bg-emerald-100 text-emerald-800'
                                              : task.status === 'In Progress'
                                              ? 'bg-blue-100 text-blue-800'
                                              : 'bg-amber-100 text-amber-800'
                                          }`}
                                        >
                                          {task.status}
                                        </span>
                                      </td>
                                      <td className="p-1.5 text-slate-500 text-[8.5px] truncate max-w-[120px]">
                                        {includeOptions.taskInstructions
                                          ? task.notes || 'Routine cleaning and readiness audit'
                                          : '-'}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>

                          {/* Sheet Footer (Sign-off Section) */}
                          {includeOptions.staffSignature && (
                            <div className="pt-4 mt-6 border-t border-slate-200 grid grid-cols-3 text-center text-[9px] text-slate-600 font-medium">
                              <div>Prepared By: __________________</div>
                              <div className="font-bold text-slate-800">Housekeeping Manager</div>
                              <div>Signature: __________________</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 0. BULK ASSIGN TASKS MODAL (Alt + B) */}
            {isBulkAssignOpen && (
              <div
                onClick={e => {
                  if (e.target === e.currentTarget) setIsBulkAssignOpen(false);
                }}
                className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
              >
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150">
                  {/* Modal Header (Height: 56px) */}
                  <div className="h-14 px-5 bg-white border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                        <Users className="w-5 h-5 stroke-[2.2]" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">
                          Bulk Assign Tasks
                        </h3>
                        <p className="text-xs text-slate-500 leading-none mt-0.5">
                          Assign multiple housekeeping tasks to staff members at once
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsBulkAssignOpen(false)}
                      className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Main Modal Body Grid (Two-Column Split Layout) */}
                  <form onSubmit={handleBulkAssignSubmit} className="flex-1 overflow-hidden flex flex-col">
                    <div className="grid grid-cols-12 gap-4 p-4 max-h-[calc(85vh-7rem)] overflow-y-auto text-xs">
                      {/* Left Column: Task Selection & Assignment Inputs (Col 1-7, ~58% width) */}
                      <div className="col-span-7 space-y-3.5 pr-1">
                        {/* Section 1: 1. Select Tasks */}
                        <div>
                          <div className="flex items-center justify-between pb-1">
                            <div>
                              <h4 className="font-bold text-xs text-slate-900">1. Select Tasks</h4>
                              <p className="text-[11px] text-slate-500">
                                Choose the tasks you want to assign
                              </p>
                            </div>
                            <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-semibold text-[11px]">
                              {selectedTaskIds.length} tasks selected
                            </span>
                          </div>

                          {/* Compact Multi-select Table */}
                          <div className="border border-slate-200 rounded-xl overflow-hidden mt-1.5 bg-white shadow-2xs">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[10px] uppercase tracking-wider select-none">
                                <tr>
                                  <th className="p-2 w-8 text-center">
                                    <input
                                      type="checkbox"
                                      checked={selectedTaskIds.length === BULK_ASSIGN_DEFAULT_TASKS.length}
                                      onChange={handleToggleAllBulkTasks}
                                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                  </th>
                                  <th className="p-2 w-8 text-center">#</th>
                                  <th className="p-2">Room No.</th>
                                  <th className="p-2">Room Type</th>
                                  <th className="p-2">Task Type</th>
                                  <th className="p-2 text-right">Priority</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {BULK_ASSIGN_DEFAULT_TASKS.map((task, idx) => {
                                  const isChecked = selectedTaskIds.includes(task.id);
                                  const isFocused =
                                    bulkActiveSection === 'table' && bulkTableFocusRow === idx;

                                  return (
                                    <tr
                                      key={task.id}
                                      onClick={() => handleToggleBulkTask(task.id)}
                                      className={`transition-colors cursor-pointer select-none ${
                                        isFocused
                                          ? 'bg-blue-50/80 ring-1 ring-inset ring-blue-400'
                                          : isChecked
                                          ? 'bg-blue-50/40 hover:bg-blue-50/60'
                                          : 'hover:bg-slate-50'
                                      }`}
                                    >
                                      <td className="p-2 text-center" onClick={e => e.stopPropagation()}>
                                        <input
                                          type="checkbox"
                                          checked={isChecked}
                                          onChange={() => handleToggleBulkTask(task.id)}
                                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                      </td>
                                      <td className="p-2 text-center font-mono font-medium text-slate-500">
                                        {task.id}
                                      </td>
                                      <td className="p-2 font-bold font-mono text-slate-900">
                                        {task.roomNo}
                                      </td>
                                      <td className="p-2 text-slate-600">{task.roomType}</td>
                                      <td className="p-2 font-medium text-slate-800">{task.taskType}</td>
                                      <td className="p-2 text-right">
                                        <span
                                          className={`px-2 py-0.5 rounded-md font-bold text-[10px] inline-block ${
                                            task.priority === 'High'
                                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                              : task.priority === 'Medium'
                                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          }`}
                                        >
                                          {task.priority}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Section 2: 2. Assignment Details */}
                        <div className="pt-2 border-t border-slate-100">
                          <div>
                            <h4 className="font-bold text-xs text-slate-900">2. Assignment Details</h4>
                            <p className="text-[11px] text-slate-500">
                              Select staff and set common details for all selected tasks
                            </p>
                          </div>

                          <div className="mt-2.5 space-y-3">
                            {/* Row A: Assign To & Auto-Distribute Checkbox */}
                            <div className="grid grid-cols-12 gap-3 items-end">
                              <div className="col-span-7">
                                <label className="font-bold text-slate-700 block mb-1">Assign To *</label>
                                <MoliaanSelect
                                  value={bulkAssignForm.assignTo}
                                  onChange={val =>
                                    setBulkAssignForm(prev => ({ ...prev, assignTo: val }))
                                  }
                                  options={BULK_STAFF_OPTIONS}
                                  icon={User}
                                  size="md"
                                />
                              </div>
                              <div className="col-span-5 pb-2">
                                <label className="flex items-start gap-2 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={bulkAssignForm.autoDistribute}
                                    onChange={e =>
                                      setBulkAssignForm(prev => ({
                                        ...prev,
                                        autoDistribute: e.target.checked
                                      }))
                                    }
                                    className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                  />
                                  <div>
                                    <span className="font-bold text-slate-800 text-xs block">
                                      Auto-Distribute
                                    </span>
                                    <span className="text-[10px] text-slate-500 leading-tight block">
                                      Automatically distribute tasks among selected staff
                                    </span>
                                  </div>
                                </label>
                              </div>
                            </div>

                            {/* Row B: Scheduled Date, Scheduled Time, Priority */}
                            <div className="grid grid-cols-3 gap-2.5">
                              {/* Scheduled Date */}
                              <div>
                                <label className="font-bold text-slate-700 block mb-1">
                                  Scheduled Date *
                                </label>
                                <div className="relative">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                                  <input
                                    type="date"
                                    value={bulkAssignForm.scheduledDate}
                                    onChange={e =>
                                      setBulkAssignForm(prev => ({
                                        ...prev,
                                        scheduledDate: e.target.value
                                      }))
                                    }
                                    className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-2 py-1.5 font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs text-xs"
                                  />
                                </div>
                              </div>

                              {/* Scheduled Time */}
                              <div>
                                <label className="font-bold text-slate-700 block mb-1">
                                  Scheduled Time *
                                </label>
                                <MoliaanSelect
                                  value={bulkAssignForm.scheduledTime}
                                  onChange={val =>
                                    setBulkAssignForm(prev => ({ ...prev, scheduledTime: val }))
                                  }
                                  options={TIME_OPTIONS}
                                  icon={Clock}
                                  size="md"
                                />
                              </div>

                              {/* Priority */}
                              <div>
                                <label className="font-bold text-slate-700 block mb-1">Priority</label>
                                <MoliaanSelect
                                  value={bulkAssignForm.priority}
                                  onChange={val =>
                                    setBulkAssignForm(prev => ({ ...prev, priority: val }))
                                  }
                                  options={BULK_PRIORITY_OPTIONS}
                                  size="md"
                                />
                              </div>
                            </div>

                            {/* Row C: Common Instructions (Optional) */}
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="font-bold text-slate-700">
                                  Common Instructions (Optional)
                                </label>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {bulkAssignForm.commonInstructions.length}/300
                                </span>
                              </div>
                              <textarea
                                rows={2}
                                maxLength={300}
                                value={bulkAssignForm.commonInstructions}
                                onChange={e =>
                                  setBulkAssignForm(prev => ({
                                    ...prev,
                                    commonInstructions: e.target.value
                                  }))
                                }
                                placeholder="e.g. Complete all tasks on time, ensure quality check, inform if any issue."
                                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-normal text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs placeholder-slate-400 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Preview & Summary Cards (Col 8-12, ~42% width) */}
                      <div className="col-span-5 space-y-3">
                        {/* Section 3: 3. Selected Staff Preview */}
                        <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3 shadow-2xs">
                          <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-2.5">
                            3. Selected Staff Preview
                          </h4>

                          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-9 h-9 rounded-full ${selectedStaffObj.color} text-white font-bold flex items-center justify-center text-sm shadow-xs`}
                              >
                                {selectedStaffObj.avatar}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 text-xs leading-tight">
                                  {selectedStaffObj.label}
                                </p>
                                <p className="text-[11px] text-slate-500 leading-none mt-0.5">
                                  {selectedStaffObj.role}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const currentIdx = BULK_STAFF_OPTIONS.findIndex(
                                  st => st.value === bulkAssignForm.assignTo
                                );
                                const nextStaff =
                                  BULK_STAFF_OPTIONS[(currentIdx + 1) % BULK_STAFF_OPTIONS.length];
                                setBulkAssignForm(prev => ({ ...prev, assignTo: nextStaff.value }));
                              }}
                              className="text-blue-600 font-semibold hover:underline text-xs cursor-pointer select-none"
                            >
                              Change
                            </button>
                          </div>

                          <div className="bg-blue-50/70 border border-blue-200 text-blue-700 p-2 rounded-lg text-[11px] flex items-center gap-1.5 mt-2.5 font-medium">
                            <Info className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>
                              {selectedTaskIds.length} tasks will be assigned to this staff member.
                            </span>
                          </div>
                        </div>

                        {/* Section 4: 4. Task Summary */}
                        <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3 shadow-2xs">
                          <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-2">
                            4. Task Summary
                          </h4>

                          <div className="space-y-1.5 text-xs">
                            <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                              <span className="flex items-center gap-1.5 text-slate-600">
                                <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
                                <span>Total Tasks</span>
                              </span>
                              <span className="font-bold text-slate-900 font-mono">
                                {selectedTaskIds.length}
                              </span>
                            </div>

                            <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                              <span className="flex items-center gap-1.5 text-slate-600">
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                                <span>High Priority</span>
                              </span>
                              <span className="font-bold text-rose-700 font-mono">
                                {bulkHighPriorityCount}
                              </span>
                            </div>

                            <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                              <span className="flex items-center gap-1.5 text-slate-600">
                                <Clock className="w-3.5 h-3.5 text-amber-500" />
                                <span>Medium Priority</span>
                              </span>
                              <span className="font-bold text-amber-700 font-mono">
                                {bulkMediumPriorityCount}
                              </span>
                            </div>

                            <div className="flex items-center justify-between py-1">
                              <span className="flex items-center gap-1.5 text-slate-600">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Low Priority</span>
                              </span>
                              <span className="font-bold text-emerald-700 font-mono">
                                {bulkLowPriorityCount}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Section 5: 5. Task Types */}
                        <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3 shadow-2xs">
                          <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-2">
                            5. Task Types
                          </h4>

                          <div className="space-y-1.5 text-xs">
                            {Object.keys(bulkTaskTypesCount).length > 0 ? (
                              Object.entries(bulkTaskTypesCount).map(([taskType, count]) => (
                                <div
                                  key={taskType}
                                  className="flex items-center justify-between py-1 border-b border-slate-200/60 last:border-b-0"
                                >
                                  <span className="flex items-center gap-1.5 text-slate-600">
                                    {taskType === 'Room Cleaning' && <Bed className="w-3.5 h-3.5 text-blue-600" />}
                                    {taskType === 'Bed Sheet Change' && <Layers className="w-3.5 h-3.5 text-purple-600" />}
                                    {taskType === 'Bathroom Cleaning' && <Brush className="w-3.5 h-3.5 text-teal-600" />}
                                    {taskType === 'Dusting' && <Sparkles className="w-3.5 h-3.5 text-amber-600" />}
                                    {taskType !== 'Room Cleaning' &&
                                      taskType !== 'Bed Sheet Change' &&
                                      taskType !== 'Bathroom Cleaning' &&
                                      taskType !== 'Dusting' && <ClipboardList className="w-3.5 h-3.5 text-slate-500" />}
                                    <span>{taskType}</span>
                                  </span>
                                  <span className="font-bold text-slate-800 font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                                    {count}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <p className="text-slate-400 text-center py-2 italic text-[11px]">
                                No tasks selected
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pinned Modal Footer Actions (Height: 52px) */}
                    <div className="h-14 px-5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 flex-shrink-0 rounded-b-2xl">
                      <button
                        type="button"
                        onClick={() => setIsBulkAssignOpen(false)}
                        className="border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-2xs"
                      >
                        ✕ Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={selectedTaskIds.length === 0}
                        className={`px-6 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
                          selectedTaskIds.length === 0
                            ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Assign {selectedTaskIds.length} Tasks (F8)</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* 1. MARK AS COMPLETED MODAL */}
            {isCompleteModalOpen && (
              <div
                onClick={e => {
                  if (e.target === e.currentTarget) setIsCompleteModalOpen(false);
                }}
                className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
              >
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150">
            {/* Modal Header (Height: 56px) */}
            <div className="h-14 px-5 bg-white border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-600 text-white rounded-lg p-2 flex items-center justify-center shadow-xs">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    Mark as Completed
                  </h3>
                  <p className="text-xs text-slate-500 leading-none mt-0.5">
                    Mark selected task(s) as completed and add completion details
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCompleteModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleMarkAsCompletedSubmit} className="p-5 text-xs">
              {/* Read-Only Task Summary Strip */}
              {(() => {
                const activeTask = completingTask || selectedTask || tasks[0];
                const targetRoom = rooms.find(r => r.roomNo === activeTask?.roomNo);
                const roomType = targetRoom?.roomType || 'Deluxe Room';
                const staffCode =
                  activeTask?.staff === 'Sunita'
                    ? 'HK-001'
                    : activeTask?.staff === 'Ramesh'
                    ? 'HK-002'
                    : activeTask?.staff === 'Pooja'
                    ? 'HK-003'
                    : activeTask?.staff === 'Neha'
                    ? 'HK-004'
                    : 'HK-005';

                return (
                  <div className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3 mb-4 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                          Room No.
                        </span>
                        <span className="font-bold text-slate-800 font-mono text-xs">
                          {activeTask?.roomNo}
                        </span>
                      </div>
                    </div>

                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                        Room Type
                      </span>
                      <span className="text-slate-600 font-medium">
                        {roomType}
                      </span>
                    </div>

                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                        Task Type
                      </span>
                      <span className="font-semibold text-emerald-600">
                        {activeTask?.taskType}
                      </span>
                    </div>

                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                        Assigned To
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activeTask?.staff} ({staffCode})
                      </span>
                    </div>

                    <div className="border-l border-slate-200 pl-3">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                        Scheduled Time
                      </span>
                      <span className="text-slate-600 font-mono">
                        18 Sep 2026 {activeTask?.dueTime}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-4">
                {/* -------------------------------------------------------------
                 * ROW 1: Actual Completion Time & Status (2 Columns)
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-2 gap-3.5">
                  {/* Field 1: Actual Completion Time * */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Actual Completion Time *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                        <input
                          ref={completeDateRef}
                          type="date"
                          value={completionForm.date}
                          onChange={e =>
                            setCompletionForm(prev => ({ ...prev, date: e.target.value }))
                          }
                          className={`w-full bg-white border rounded-xl pl-8 pr-2 py-1.5 font-medium text-slate-800 outline-none shadow-2xs text-xs transition-all ${
                            completeModalFocusIndex === 0
                              ? 'border-blue-600 ring-2 ring-blue-100'
                              : 'border-slate-200'
                          }`}
                        />
                      </div>
                      <MoliaanSelect
                        value={completionForm.time}
                        onChange={val => setCompletionForm(prev => ({ ...prev, time: val }))}
                        options={COMPLETION_TIME_OPTIONS}
                        icon={Clock}
                        size="md"
                        className={completeModalFocusIndex === 1 ? 'ring-2 ring-blue-100 rounded-xl' : ''}
                      />
                    </div>
                  </div>

                  {/* Field 2: Status * */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Status *</label>
                    <MoliaanSelect
                      value={completionForm.status}
                      onChange={val => setCompletionForm(prev => ({ ...prev, status: val }))}
                      options={COMPLETION_STATUS_OPTIONS}
                      icon={Check}
                      size="md"
                      className={completeModalFocusIndex === 2 ? 'ring-2 ring-blue-100 rounded-xl' : ''}
                    />
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 2: Completion Notes (Optional)
                 * ------------------------------------------------------------- */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Completion Notes (Optional)
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {completionForm.notes.length}/500
                    </span>
                  </div>
                  <textarea
                    ref={completeNotesRef}
                    rows={3}
                    maxLength={500}
                    value={completionForm.notes}
                    onChange={e =>
                      setCompletionForm(prev => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Room cleaned, bed sheets changed, bathroom cleaned, dusted and ready for next guest."
                    className={`w-full h-20 text-xs rounded-xl border p-2.5 outline-none text-slate-800 placeholder-slate-400 shadow-2xs resize-none transition-all ${
                      completeModalFocusIndex === 3
                        ? 'border-blue-600 ring-2 ring-blue-100'
                        : 'border-slate-200'
                    }`}
                  />
                </div>

                {/* -------------------------------------------------------------
                 * ROW 3: Photos (Optional) & Guidelines (2 Columns)
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-2 gap-3.5">
                  {/* Left: Photos Upload Dropzone */}
                  <div
                    onClick={() => completeFileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-3.5 flex items-center justify-center gap-3 bg-slate-50/40 cursor-pointer transition-all"
                  >
                    <UploadCloud className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="text-left text-xs truncate">
                      {completionForm.photo ? (
                        <p className="font-bold text-emerald-700 flex items-center gap-1 truncate">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Attached: {completionForm.photo}</span>
                        </p>
                      ) : (
                        <p className="text-slate-600 font-medium truncate">
                          Drag & drop images here or{' '}
                          <span className="text-blue-600 font-semibold underline">
                            Choose File
                          </span>
                        </p>
                      )}
                    </div>
                    <input
                      ref={completeFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCompletionForm(prev => ({ ...prev, photo: file.name }));
                          notify?.(`Attached completion photo: ${file.name}`, 'info');
                        }
                      }}
                    />
                  </div>

                  {/* Right: Supported Formats Card */}
                  <div className="bg-slate-50/60 border border-slate-200/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-600">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800">
                        Supported Formats: JPG, PNG, WEBP (Max 5 MB)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        You can upload before/after photos for reference.
                      </p>
                    </div>
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 4: Notification Checkbox
                 * ------------------------------------------------------------- */}
                <div className="flex items-center gap-2 mt-2 text-xs font-medium text-slate-700">
                  <label
                    className={`flex items-center gap-2 cursor-pointer p-1 rounded-lg transition-all ${
                      completeModalFocusIndex === 5 ? 'ring-2 ring-blue-500 bg-blue-50/40' : ''
                    }`}
                  >
                    <input
                      ref={completeCheckboxRef}
                      type="checkbox"
                      checked={completionForm.notifyStaff}
                      onChange={e =>
                        setCompletionForm(prev => ({ ...prev, notifyStaff: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer w-4 h-4"
                    />
                    <span>Notify assigned staff about completion</span>
                  </label>
                </div>
              </div>

              {/* Pinned Modal Footer Actions (Height: 52px) */}
              <div className="flex items-center justify-end gap-2.5 px-4 py-3 bg-slate-50 border-t border-slate-200 rounded-b-2xl mt-5">
                <span className="text-[11px] text-slate-500 font-medium mr-auto">
                  Press <kbd className="px-1.5 py-0.5 bg-slate-200/80 rounded font-mono text-[10px] text-slate-700">Esc</kbd> to cancel, <kbd className="px-1.5 py-0.5 bg-slate-200/80 rounded font-mono text-[10px] text-slate-700">F8</kbd> to mark completed
                </span>
                <button
                  type="button"
                  onClick={() => setIsCompleteModalOpen(false)}
                  className={`border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                    completeModalFocusIndex === 6 ? 'ring-2 ring-slate-400 bg-slate-100' : ''
                  }`}
                >
                  ✕ Cancel
                </button>
                <button
                  type="submit"
                  className={`bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer ${
                    completeModalFocusIndex === 7 ? 'ring-2 ring-blue-400 ring-offset-1' : ''
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Mark as Completed (F8)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

            {/* 2. ASSIGN TASK MODAL */}
            {isAssignTaskOpen && (
              <div
                onClick={e => {
                  if (e.target === e.currentTarget) setIsAssignTaskOpen(false);
                }}
                className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
              >
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150">
            {/* Modal Header (Height: 56px) */}
            <div className="h-14 px-5 bg-white border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-2xs">
                  <UserPlus className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-tight">Assign Task</h3>
                  <p className="text-xs text-slate-500 leading-none mt-0.5">
                    Assign selected task to housekeeping staff
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAssignTaskOpen(false)}
                className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Content */}
            <form onSubmit={handleAssignTaskSubmit} className="flex-1 overflow-y-auto divide-y divide-slate-100 text-xs">
              <div className="p-5 space-y-4">
                {/* -------------------------------------------------------------
                 * ROW 1: Task, Room No., Room Type (Read-Only)
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-12 gap-3.5">
                  {/* Field 1: Task * */}
                  <div className="col-span-4">
                    <label className="font-bold text-slate-700 block mb-1">Task *</label>
                    <MoliaanSelect
                      value={assignForm.taskType}
                      onChange={val => setAssignForm(prev => ({ ...prev, taskType: val }))}
                      options={TASK_TYPE_SELECT_OPTIONS}
                      icon={Brush}
                      size="md"
                    />
                  </div>

                  {/* Field 2: Room No. * */}
                  <div className="col-span-4">
                    <label className="font-bold text-slate-700 block mb-1">Room No. *</label>
                    <MoliaanSelect
                      value={assignForm.roomNo}
                      onChange={handleAssignRoomChange}
                      options={rooms.map(r => ({
                        value: r.roomNo,
                        label: `Room ${r.roomNo} (${r.roomType})`
                      }))}
                      icon={Home}
                      size="md"
                    />
                  </div>

                  {/* Field 3: Room Type (Read-Only) */}
                  <div className="col-span-4">
                    <label className="font-bold text-slate-700 block mb-1">Room Type</label>
                    <div className="relative">
                      <Bed className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="text"
                        readOnly
                        value={assignForm.roomType}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-600 font-semibold rounded-xl text-xs pl-8 pr-3 py-2 cursor-not-allowed select-none shadow-2xs"
                      />
                    </div>
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 2: Priority, Scheduled Date & Time, Expected Duration
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-12 gap-3.5 pt-1">
                  {/* Field 1: Priority * */}
                  <div className="col-span-4">
                    <label className="font-bold text-slate-700 block mb-1">Priority *</label>
                    <MoliaanSelect
                      value={assignForm.priority}
                      onChange={val => setAssignForm(prev => ({ ...prev, priority: val }))}
                      options={PRIORITY_SELECT_OPTIONS}
                      size="md"
                    />
                  </div>

                  {/* Field 2: Scheduled Date & Time * */}
                  <div className="col-span-5">
                    <label className="font-bold text-slate-700 block mb-1">
                      Scheduled Date & Time *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                        <input
                          type="date"
                          value={assignForm.date}
                          onChange={e => setAssignForm(prev => ({ ...prev, date: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-2 py-1.5 font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs text-xs"
                        />
                      </div>
                      <MoliaanSelect
                        value={assignForm.time}
                        onChange={val => setAssignForm(prev => ({ ...prev, time: val }))}
                        options={TIME_OPTIONS}
                        icon={Clock}
                        size="md"
                      />
                    </div>
                  </div>

                  {/* Field 3: Expected Duration */}
                  <div className="col-span-3">
                    <label className="font-bold text-slate-700 block mb-1">Expected Duration</label>
                    <MoliaanSelect
                      value={assignForm.duration}
                      onChange={val => setAssignForm(prev => ({ ...prev, duration: val }))}
                      options={DURATION_OPTIONS}
                      icon={Clock}
                      size="md"
                    />
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 3: Assign To, Additional Staff
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-2 gap-3.5 pt-1">
                  {/* Field 1: Assign To * */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Assign To *</label>
                    <MoliaanSelect
                      value={assignForm.assignedTo}
                      onChange={val => setAssignForm(prev => ({ ...prev, assignedTo: val }))}
                      options={STAFF_SELECT_OPTIONS}
                      icon={User}
                      size="md"
                    />
                  </div>

                  {/* Field 2: Additional Staff (Optional) */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Additional Staff (Optional)
                    </label>
                    <MoliaanSelect
                      value={assignForm.additionalStaff}
                      onChange={val => setAssignForm(prev => ({ ...prev, additionalStaff: val }))}
                      options={ADDITIONAL_STAFF_OPTIONS}
                      icon={Users}
                      size="md"
                    />
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 4: Status, Repeat Task
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-2 gap-3.5 pt-1">
                  {/* Field 1: Status */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Status</label>
                    <MoliaanSelect
                      value={assignForm.status}
                      onChange={val => setAssignForm(prev => ({ ...prev, status: val }))}
                      options={STATUS_SELECT_OPTIONS}
                      size="md"
                    />
                  </div>

                  {/* Field 2: Repeat Task */}
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Repeat Task</label>
                    <MoliaanSelect
                      value={assignForm.repeat}
                      onChange={val => setAssignForm(prev => ({ ...prev, repeat: val }))}
                      options={REPEAT_OPTIONS}
                      icon={RotateCcw}
                      size="md"
                    />
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 5: Task Instructions & Interactive Checklist
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-2 gap-3.5 pt-1">
                  {/* Instructions */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-bold text-slate-700">Task Instructions (Optional)</label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {assignForm.instructions.length}/500
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      maxLength={500}
                      value={assignForm.instructions}
                      onChange={e => setAssignForm(prev => ({ ...prev, instructions: e.target.value }))}
                      placeholder="Special instructions, priority cleaning areas, or guest preferences..."
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-normal text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs placeholder-slate-400 text-xs resize-none"
                    />
                  </div>

                  {/* Interactive Checklist */}
                  <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/80 mb-2">
                        <span className="font-bold text-slate-800 text-[11px] flex items-center gap-1.5">
                          <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
                          <span>
                            Task Checklist ({assignForm.checklist.filter(c => c.done).length}/
                            {assignForm.checklist.length})
                          </span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Auto-assigned</span>
                      </div>

                      <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                        {assignForm.checklist.map(item => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-1.5 bg-white rounded-lg border border-slate-200 text-[11px]"
                          >
                            <label className="flex items-center gap-2 cursor-pointer truncate flex-1">
                              <input
                                type="checkbox"
                                checked={item.done}
                                onChange={() => handleToggleAssignChecklistItem(item.id)}
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                              <span
                                className={`truncate ${
                                  item.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                                }`}
                              >
                                {item.text}
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() => handleRemoveAssignChecklistItem(item.id)}
                              className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer ml-1"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2">
                      <input
                        type="text"
                        value={newAssignChecklistText}
                        onChange={e => setNewAssignChecklistText(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddAssignChecklistItem();
                          }
                        }}
                        placeholder="Add checklist step..."
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddAssignChecklistItem}
                        className="border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold py-1 px-2.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* -------------------------------------------------------------
                 * ROW 6: Image Attachment & Guidelines
                 * ------------------------------------------------------------- */}
                <div className="grid grid-cols-2 gap-3.5 pt-1">
                  {/* Left: Attachment Dropzone */}
                  <div
                    onClick={() => assignFileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-3 text-center flex items-center justify-center gap-3 bg-slate-50/40 cursor-pointer transition-all"
                  >
                    <UploadCloud className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="text-left text-xs truncate">
                      {assignForm.image ? (
                        <p className="font-bold text-emerald-700 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span className="truncate">Attached: {assignForm.image}</span>
                        </p>
                      ) : (
                        <p className="text-slate-600 font-medium">
                          Drag & drop image here or{' '}
                          <span className="text-blue-600 font-semibold underline">
                            Choose File
                          </span>
                        </p>
                      )}
                    </div>
                    <input
                      ref={assignFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setAssignForm(prev => ({ ...prev, image: file.name }));
                          notify?.(`Attached file: ${file.name}`, 'info');
                        }
                      }}
                    />
                  </div>

                  {/* Right: Info Card */}
                  <div className="bg-slate-50/60 border border-slate-200/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-600">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800">
                        Supported Formats: JPG, PNG, WEBP (Max 5 MB)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Attach room condition photos or special guest arrangement references.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer (Height: 52px) */}
              <div className="h-14 px-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between flex-shrink-0">
                <span className="text-[11px] text-slate-500 font-medium">
                  Press <kbd className="px-1.5 py-0.5 bg-slate-200/80 rounded font-mono text-[10px] text-slate-700">Esc</kbd> to cancel, <kbd className="px-1.5 py-0.5 bg-slate-200/80 rounded font-mono text-[10px] text-slate-700">F8</kbd> to assign
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAssignTaskOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs transition-all cursor-pointer shadow-2xs"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Assign Task (F8)</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

            {/* 3. ADD NEW TASK MODAL */}
            {isAddTaskModalOpen && (
              <div
                onClick={e => {
                  if (e.target === e.currentTarget) setIsAddTaskModalOpen(false);
                }}
                className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
              >
          <div className="max-w-4xl w-full max-h-[92vh] bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header (Height: 56px) */}
            <div className="h-14 px-5 border-b border-slate-200/80 flex items-center justify-between flex-shrink-0 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-tight">Add New Task</h3>
                  <p className="text-xs text-slate-500 leading-none mt-0.5">
                    Create a new housekeeping task and assign it to staff
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Content */}
            <form onSubmit={handleCreateTaskSubmit} className="flex-1 overflow-y-auto divide-y divide-slate-100 text-xs">
              {/* -----------------------------------------------------------------
               * SECTION 1: Task Scheduling & Allocation Strip (4 Cols x 2 Rows)
               * ----------------------------------------------------------------- */}
              <div className="grid grid-cols-4 gap-3 p-4 bg-slate-50/50 border-b border-slate-200/80 text-xs">
                {/* Row 1: Field 1 - Task Date */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Task Date *</label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                    <input
                      type="date"
                      value={taskForm.date}
                      onChange={e => setTaskForm({ ...taskForm, date: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-2.5 py-1.5 font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                    />
                  </div>
                </div>

                {/* Row 1: Field 2 - Scheduled Time */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Scheduled Time (Optional)</label>
                  <div className="relative">
                    <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={taskForm.time}
                      onChange={e => setTaskForm({ ...taskForm, time: e.target.value })}
                      placeholder="11:00 AM"
                      className="w-full bg-white border border-slate-300 rounded-lg pl-8 pr-2.5 py-1.5 font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                    />
                  </div>
                </div>

                {/* Row 1: Field 3 - Priority */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Priority *</label>
                  <MoliaanSelect
                    value={taskForm.priority}
                    onChange={val => setTaskForm({ ...taskForm, priority: val })}
                    options={[
                      { value: 'Low', label: 'Low Priority' },
                      { value: 'Medium', label: 'Medium Priority' },
                      { value: 'High', label: 'High Priority' },
                      { value: 'Urgent', label: 'Urgent Priority' },
                    ]}
                    size="md"
                  />
                </div>

                {/* Row 1: Field 4 - Status */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Status *</label>
                  <MoliaanSelect
                    value={taskForm.status}
                    onChange={val => setTaskForm({ ...taskForm, status: val })}
                    options={['Pending', 'In Progress', 'Completed']}
                    size="md"
                  />
                </div>

                {/* Row 2: Field 5 - Task Type */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Task Type *</label>
                  <MoliaanSelect
                    value={taskForm.taskType}
                    onChange={val => setTaskForm({ ...taskForm, taskType: val })}
                    options={[
                      'Room Cleaning',
                      'Bed Sheet Change',
                      'Bathroom Cleaning',
                      'Dusting',
                      'Towel Change',
                      'Mini Bar Refill',
                      'Deep Clean',
                    ]}
                    icon={Brush}
                    size="md"
                  />
                </div>

                {/* Row 2: Field 6 - Room Type */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room Type *</label>
                  <MoliaanSelect
                    value={taskForm.roomType}
                    onChange={val => setTaskForm({ ...taskForm, roomType: val })}
                    options={['Deluxe Room', 'Suite', 'Standard Room', 'Executive Suite']}
                    icon={Bed}
                    size="md"
                  />
                </div>

                {/* Row 2: Field 7 - Room No. */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room No. *</label>
                  <MoliaanSelect
                    value={taskForm.roomNo}
                    onChange={val => {
                      const targetRoom = rooms.find(r => r.roomNo === val);
                      setTaskForm({
                        ...taskForm,
                        roomNo: val,
                        roomType: targetRoom ? targetRoom.roomType : taskForm.roomType,
                        assignedTo: targetRoom ? targetRoom.assignedTo : taskForm.assignedTo
                      });
                    }}
                    options={rooms.map(r => ({
                      value: r.roomNo,
                      label: `Room ${r.roomNo} (${r.roomType})`
                    }))}
                    icon={Home}
                    size="md"
                  />
                </div>

                {/* Row 2: Field 8 - Assigned To */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Assigned To *</label>
                  <MoliaanSelect
                    value={taskForm.assignedTo}
                    onChange={val => setTaskForm({ ...taskForm, assignedTo: val })}
                    options={[
                      { value: '', label: 'Select Staff' },
                      ...STAFF_LIST.map(st => ({ value: st, label: st }))
                    ]}
                    placeholder="Select Staff"
                    icon={User}
                    size="md"
                  />
                </div>
              </div>

              {/* -----------------------------------------------------------------
               * SECTION 2: Task Details & Quick Task Templates (Cols 8 & 4)
               * ----------------------------------------------------------------- */}
              <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-200/80">
                {/* Left Column: Task Details (8 Cols) */}
                <div className="col-span-8 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>Task Details</span>
                  </div>

                  {/* Title */}
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Title / Short Description *
                    </label>
                    <input
                      type="text"
                      value={taskForm.title}
                      onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                      placeholder="e.g. Clean and prepare room for next guest"
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs placeholder-slate-400"
                    />
                  </div>

                  {/* Instructions */}
                  <div className="relative">
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-semibold text-slate-700">
                        Detailed Instructions (Optional)
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {taskForm.instructions.length}/500
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={taskForm.instructions}
                      onChange={e => setTaskForm({ ...taskForm, instructions: e.target.value })}
                      placeholder="e.g. Change bed sheets, clean bathroom, dust furniture, restock amenities etc."
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-normal text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs placeholder-slate-400"
                    />
                  </div>
                </div>

                {/* Right Column: Quick Task Templates (4 Cols) */}
                <div className="col-span-4 bg-slate-50/70 border border-slate-200 rounded-xl p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 mb-2">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                        <ClipboardList className="w-3.5 h-3.5 text-blue-600" />
                        <span>Quick Task Templates</span>
                      </div>
                      <span className="text-blue-600 font-semibold text-[10px] select-none">
                        Click to use
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {QUICK_TEMPLATES.map(tpl => {
                        const Icon = tpl.icon;
                        const isMatch = taskForm.taskType === tpl.taskType;

                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => handleApplyTemplate(tpl)}
                            className={`p-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-all text-left cursor-pointer ${
                              isMatch
                                ? 'bg-blue-50 border-blue-400 text-blue-800 shadow-2xs font-bold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                            <span className="truncate">{tpl.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 mt-2 italic">
                    ⓘ Pre-fills title, checklist and instructions automatically.
                  </p>
                </div>
              </div>

              {/* -----------------------------------------------------------------
               * SECTION 3: Additional Options (Checklist, Notes, Image Upload)
               * ----------------------------------------------------------------- */}
              <div className="p-4 space-y-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Settings className="w-4 h-4 text-slate-600" />
                  <span>Additional Options</span>
                </div>

                {/* Row A: Checklist & Notes (2 Columns) */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Left: Custom Checklist */}
                  <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                    <label className="font-bold text-slate-800 block text-[11px]">
                      Custom Checklist (Optional)
                    </label>

                    {/* Active Checklist Items */}
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {taskForm.checklist.map(item => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-1.5 bg-white rounded-lg border border-slate-200 text-[11px]"
                        >
                          <label className="flex items-center gap-2 cursor-pointer truncate flex-1">
                            <input
                              type="checkbox"
                              checked={item.done}
                              onChange={() => handleToggleChecklistItem(item.id)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <span
                              className={`truncate ${
                                item.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                              }`}
                            >
                              {item.text}
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemoveChecklistItem(item.id)}
                            className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Item Field */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newChecklistText}
                        onChange={e => setNewChecklistText(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddChecklistItem();
                          }
                        }}
                        placeholder="Add step or item..."
                        className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddChecklistItem}
                        className="border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold py-1 px-3 rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Notes */}
                  <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-bold text-slate-800 block text-[11px]">
                          Notes (Optional)
                        </label>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {taskForm.notes.length}/300
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={300}
                        value={taskForm.notes}
                        onChange={e => setTaskForm({ ...taskForm, notes: e.target.value })}
                        placeholder="Any additional notes or instructions for supervisor..."
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 font-normal text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs placeholder-slate-400 text-xs"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 pt-1">
                      Internal operational remarks visible only to housekeeping attendants.
                    </p>
                  </div>
                </div>

                {/* Row B: Attach Image & Guide (2 Columns) */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Left: Attach Image Dropzone */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-3 text-center flex items-center justify-center gap-3 bg-slate-50/40 cursor-pointer transition-all"
                  >
                    <UploadCloud className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    <div className="text-left text-xs">
                      {taskForm.image ? (
                        <p className="font-bold text-emerald-700 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Attached: {taskForm.image}</span>
                        </p>
                      ) : (
                        <p className="text-slate-600 font-medium">
                          Drag & drop image here or{' '}
                          <span className="text-blue-600 font-semibold underline">
                            Choose File
                          </span>
                        </p>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setTaskForm(prev => ({ ...prev, image: file.name }));
                          notify?.(`Attached image: ${file.name}`, 'info');
                        }
                      }}
                    />
                  </div>

                  {/* Right: Supported Formats Info Box */}
                  <div className="bg-slate-50/60 border border-slate-200/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-600">
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800">
                        Supported Formats: JPG, PNG, WEBP (Max 5 MB)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        You can upload room images or reference photos for special guest requests.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions (Height: 52px) */}
              <div className="h-14 px-5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs transition-all cursor-pointer shadow-2xs"
                >
                  ✕ Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Create Task (F8)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

            {/* 4. ROOM DETAILS / INSPECTION CHECKLIST MODAL */}
            {showRoomDetailsModal && selectedRoom && (
              <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
                <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold font-mono">
                        {selectedRoom.roomNo}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Room {selectedRoom.roomNo} Inspection & Details
                        </h3>
                        <p className="text-xs text-slate-500">
                          {selectedRoom.roomType} • {selectedRoom.floor}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRoomDetailsModal(false)}
                      className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Assigned Staff</p>
                        <p className="font-bold text-slate-800 mt-0.5">{selectedRoom.assignedTo}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Last Cleaned</p>
                        <p className="font-bold text-slate-800 mt-0.5">{selectedRoom.lastCleaned}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Current Guest</p>
                        <p className="font-bold text-slate-800 mt-0.5">{selectedRoom.guest}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Checkout</p>
                        <p className="font-mono font-bold text-slate-800 mt-0.5">{selectedRoom.checkout}</p>
                      </div>
                    </div>

                    {/* Checklist */}
                    <div>
                      <p className="font-bold text-slate-800 mb-2 uppercase text-[11px] tracking-wider">
                        Quality Audit Checklist
                      </p>
                      <div className="space-y-1.5">
                        {[
                          { key: 'linen', label: 'Fresh Linens, Pillows & Mattress Protector Fitted' },
                          { key: 'bathroom', label: 'Bathroom Sanitized, Dry Floor, Mirrors Spotless' },
                          { key: 'minibar', label: 'Complimentary Water Bottles & Tea Kits Restocked' },
                          { key: 'flooring', label: 'Carpet Vacuumed & Hard Floors Mopped' },
                          { key: 'electronics', label: 'Split AC, TV Remote & Keycard Switch Operational' }
                        ].map(item => (
                          <label
                            key={item.key}
                            className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200 transition-all"
                          >
                            <input
                              type="checkbox"
                              checked={inspectionChecks[item.key]}
                              onChange={e =>
                                setInspectionChecks(prev => ({ ...prev, [item.key]: e.target.checked }))
                              }
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <span className="text-slate-700 font-medium">{item.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setShowRoomDetailsModal(false)}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
                      >
                        Close (Esc)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleUpdateRoomStatus('Clean', [selectedRoom.roomNo]);
                          setShowRoomDetailsModal(false);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-1 cursor-pointer shadow-xs"
                      >
                        Mark Inspection Passed
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
};

export default HousekeepingModule;
